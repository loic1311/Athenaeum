"""Generate and serve a private Bibliotheca register using the existing SQLite index."""
import argparse
import mimetypes
from collections import Counter, defaultdict
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import parse_qs, urlsplit

import bibliotheca as lib
import bank

WEB = lib.REPO / "v2" / "bibliotheca"
PRIVATE = re.compile(r"[\ue000-\uf8ff\U000f0000-\U000ffffd\U00100000-\U0010fffd]")
WORD = re.compile(r"[^\W_]+(?:[’'-][^\W_]+)*", re.UNICODE)


def read(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def save(path, data):
    temporary = path.with_suffix(".tmp")
    # Some malformed PDF bookmarks contain lone UTF-16 surrogate code units.
    # Escape only those units and retain readable Unicode elsewhere in the JSON.
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n",
                         encoding="utf-8", errors="backslashreplace")
    temporary.replace(path)


def supplement(db, folder):
    try:
        import fitz
    except ImportError:
        return
    format_error = getattr(getattr(fitz, "mupdf", None), "FzErrorBase", RuntimeError)
    path = folder / "pdf-structuur.json"
    structures = read(path, {})
    for row in db.execute("SELECT path,sha256,stamp FROM locations"):
        source = Path(row["path"])
        if row["sha256"] in structures or not source.is_file() or source.is_symlink():
            continue
        if lib.stamp(source) != row["stamp"]:
            continue
        try:
            with fitz.open(source) as pdf:
                if pdf.needs_pass:
                    continue
                structure = {
                    "embeddedTitle": pdf.metadata.get("title"),
                    "embeddedAuthor": pdf.metadata.get("author"),
                    "labels": pdf.get_page_labels(),
                    "contents": [{"level":level, "title":title, "pdfPage":page}
                                 for level, title, page in pdf.get_toc() if 1 <= page <= len(pdf)],
                    "repaired": pdf.is_repaired,
                }
            if lib.stamp(source) == row["stamp"]:
                structures[row["sha256"]] = structure
        except (OSError, RuntimeError, ValueError, format_error):
            continue
    save(path, structures)


ISBN = re.compile(r"\bISBN(?:-1[03])?\s*:?\s*((?:97[89][ -]?)?(?:[0-9][ -]?){9}[0-9Xx])\b",re.I)


def isbn_candidates(text):
    for match in ISBN.finditer(text):
        value = re.sub(r"[ -]", "", match[1]).upper()
        if len(value) == 13:
            valid = value.isdecimal() and sum(int(c) * (1 if i % 2 == 0 else 3)
                                              for i,c in enumerate(value)) % 10 == 0
            stem = value
        elif len(value) == 10:
            valid = sum((10-i) * (10 if c == "X" else int(c))
                        for i,c in enumerate(value)) % 11 == 0
            stem = "978" + value[:9]
            check = -sum(int(c) * (1 if i % 2 == 0 else 3) for i,c in enumerate(stem)) % 10
            stem += str(check)
        else:
            continue
        if valid:
            yield stem


def build(db, folder):
    inventory = {item["id"]: item for item in read(folder / "drive-inventaris.json", [])}
    dossier = read(folder / "edities.json", {})
    duplicates = read(folder / "dubbels.json", [])
    drive_hashes = {file_id: group["sha256"] for group in duplicates for file_id in group["ids"]}
    for file_id, checksum in read(folder / "drive-checksums.json", {}).items():
        if file_id not in inventory or not re.fullmatch(r"[a-f0-9]{64}", checksum):
            raise ValueError("Drive-hash zonder bekend inventarisitem of geldige SHA-256")
        drive_hashes[file_id] = checksum
    structure = read(folder / "pdf-structuur.json", {})
    quality = read(folder / "tekstkwaliteit.json", {}).get("shortPages", {})
    isbn_by_hash = defaultdict(set)
    for row in db.execute("""SELECT p.sha256,t.body FROM pages p JOIN page_text t ON p.id=t.rowid
                             WHERE p.pdf_page <= 12"""):
        isbn_by_hash[row["sha256"]].update(isbn_candidates(row["body"]))
    documents = lib.manifest(db)
    known = {doc["sha256"]: doc for doc in documents}
    inferred = defaultdict(list)
    by_hash = defaultdict(list)
    local_titles = defaultdict(set)
    by_name = defaultdict(list)
    for row in inventory.values():
        by_name[row["title"].casefold()].append(row)
    for row in db.execute("SELECT path,sha256 FROM locations ORDER BY path"):
        name = Path(row["path"]).name
        digest = row["sha256"]
        local_titles[digest].add(name)
        named = inventory.get(Path(name).stem)
        candidates = [named] if named else by_name[name.casefold()]
        matches = [item for item in candidates if item["bytes"] == known[digest]["bytes"]]
        for item in matches:
            file_id = item["id"]
            expected = drive_hashes.get(file_id)
            if (expected is not None and expected != digest) or (len(matches) > 1 and expected != digest):
                continue
            if digest not in inferred[file_id]:
                inferred[file_id].append(digest)
    for file_id, digest in drive_hashes.items():
        if digest in known and file_id in inventory and inventory[file_id]["bytes"] == known[digest]["bytes"]:
            inferred[file_id] = [digest]
    queue = []
    for item in inventory.values():
        hashes = inferred[item["id"]]
        if len(hashes) == 1:
            by_hash[hashes[0]].append(item["id"])
        queue.append({**item, "sha256":hashes[0] if len(hashes) == 1 else None,
                      "driveSha256":drive_hashes.get(item["id"]),
                      "state":known[hashes[0]]["state"] if len(hashes) == 1 else "pending",
                      "match":("drive-sha256" if item["id"] in drive_hashes else "id-of-naam-en-omvang") if len(hashes) == 1 else
                              "ambigu" if hashes else "wacht-op-lokaal-bestand"})
    counts = defaultdict(Counter)
    for row in db.execute("SELECT p.sha256,t.body FROM pages p JOIN page_text t ON p.id=t.rowid"):
        body = row["body"]
        counts[row["sha256"]].update(words=sum(1 for _ in WORD.finditer(body)),
                                     characters=len(body), replacement=body.count("\ufffd"), private_chars=len(PRIVATE.findall(body)))
    chapters = []
    for doc in documents:
        digest = doc["sha256"]
        data = dossier.get(digest, {})
        for chapter in data.get("chapters", []):
            evidence = chapter.get("evidence", "")
            first, last = chapter["pdfPage"], chapter.get("pdfEnd", chapter["pdfPage"])
            if not evidence or not 1 <= first <= last <= (doc["pages"] or 0):
                raise ValueError(f"Ongeldig hoofdstukbereik: {chapter['id']}")
            review = chapter.get("reading")
            if review is not None:
                required = ("extent", "argument", "method", "comparison", "limit", "editor", "revision")
                if (not all(isinstance(review.get(k),str) and review[k].strip() for k in required)
                        or review.get("scope") not in {"passages", "chapter"}
                        or (review["scope"]=="chapter" and (chapter.get("missingPrintedPages")
                            or not all(review.get(k) is True for k in ("notes", "conclusion", "fullText"))))):
                    raise ValueError(f"Ongeldige leesverantwoording: {chapter['id']}")
            chapters.append({**chapter, "sha256":digest, "edition":data["title"],
                             "year":data["year"], "claims":chapter.get("claims", [])})
    save(folder / "hoofdstukken.json", chapters)
    flags = {doc["sha256"]: lib.flagged(db, doc["sha256"]) for doc in documents}
    alternatives = defaultdict(list)
    for row in db.execute("""SELECT p.sha256, p.pdf_page, a.method
        FROM alternative_text a JOIN pages p ON p.id=a.page_id ORDER BY p.pdf_page"""):
        alternatives[row["sha256"]].append({"pdf_page":row["pdf_page"],"method":row["method"]})
    for doc in documents:
        digest = doc["sha256"]
        doc["flaggedPages"] = [page["pdf_page"] for page in flags[digest] + alternatives[digest]]
    save(folder / "manifest.json", documents)
    course = folder / "les.private.json"
    lesson_files = [course] if course.is_file() else []
    routes = []
    for path in [*lesson_files, *sorted(folder.glob("les-*.private.json"))]:
        slug = path.name[4:-13] if path != course else ""
        if path != course:
            if not re.fullmatch("[a-z0-9][a-z0-9_-]*", slug):
                raise ValueError("Ongeldige lescode")
            lesson_files.append(path)
        lesson = read(path, {})
        routes.append({"id":lesson["id"], "slug":slug, "title":lesson["title"]})
    matrix = json.loads(subprocess.run(
        ["node", str(lib.REPO / "scripts/v2/audit.mjs"), str(folder / "manifest.json"),
         str(folder / "hoofdstukken.json"), *map(str, lesson_files)], check=True, stdout=subprocess.PIPE).stdout)
    save(folder / "dekking.json", matrix)
    matrix_rows = defaultdict(list)
    for row in matrix["rows"]:
        matrix_rows[row["sha256"]].append(row)
    register = []
    for doc in documents:
        digest = doc["sha256"]
        metadata = dossier.get(digest, {})
        files = [inventory[id_] for id_ in by_hash[digest]]
        embedded = structure.get(digest, {})
        metrics = counts[digest]
        short = [{**page, "diagnostic":quality.get(digest,{}).get(str(page["pdf_page"]))}
                 for page in flags[digest]]
        problems = []
        if short:
            problems.append(f"{len(short)} korte of lege pagina’s. Controleer op scans, platen of blanco pagina’s.")
        if alternatives[digest]:
            problems.append(f"{len(alternatives[digest])} alternatieve extracties. Controleer de nieuwe tekst tegen het origineel.")
        if doc["error"]:
            problems.append(doc["error"])
        if metrics["replacement"]:
            problems.append(f"{metrics['replacement']} vervangingstekens in de tekstlaag.")
        if metrics["private_chars"]:
            problems.append(f"{metrics['private_chars']} tekens uit het Unicode-privégebruikgebied. Vergelijk met de PDF.")
        if embedded.get("repaired"):
            problems.append("De alternatieve PDF-lezer meldde herstel van de bestandsstructuur.")
        problems.extend(metadata.get("problems", []))
        linked = matrix_rows[digest]
        milestones = ["identified"]
        if doc["pages"] and doc["indexedPages"] == doc["pages"]:
            milestones.append("extracted")
        if metadata.get("verifiedFrom"):
            milestones.append("bibliography")
        if any(c.get("reading") for c in metadata.get("chapters", [])):
            milestones.append("consulted")
        stages = {row["stage"] for row in linked}
        if stages & {"analysed","integrated","validated","revision"}:
            milestones.append("analysed")
        if stages & {"integrated","validated","revision"}:
            milestones.append("integrated")
        if "validated" in stages:
            milestones.append("validated")
        register.append({**doc, **embedded, **metadata, "sha256":digest, "driveIds":by_hash[digest],
                         "title":metadata.get("title") or (files[0]["title"] if files else sorted(local_titles[digest] or {digest})[0]),
                         "words":metrics["words"], "tokens":(metrics["characters"] + 3)//4,
                         "shortPages":short, "problems":problems, "milestones":milestones,
                         "isbnCandidates":sorted(isbn_by_hash[digest]),
                         "coverage":linked, "exactCopies":max(doc["knownPaths"],len(files))-1})
    confirmed = {item["id"] for item in queue if item["sha256"]}
    for item in queue:
        if item["id"] not in confirmed:
            metadata = dossier.get(item["id"], {})
            register.append({**item, **metadata, "driveIds":[item["id"]], "milestones":["identified"],
                             "problems":[item.get("issue") or "Wacht op lokaal PDF-bestand"], "coverage":[]})
    names = defaultdict(set)
    for entry in register:
        normalized = " ".join(WORD.findall(entry["title"].casefold().split(" (z-library")[0].removesuffix(".pdf")))
        names[normalized].add(entry.get("sha256") or entry["driveIds"][0])
    for entry in register:
        normalized = " ".join(WORD.findall(entry["title"].casefold().split(" (z-library")[0].removesuffix(".pdf")))
        entry["possibleDuplicates"] = max(0, len(names[normalized])-1)
    identifiers = defaultdict(set)
    for entry in register:
        for isbn in entry.get("isbnCandidates",[]):
            identifiers[isbn].add(entry["sha256"])
    for entry in register:
        entry["editionCandidates"] = sorted({other for isbn in entry.get("isbnCandidates",[])
                                             for other in identifiers[isbn] if other != entry["sha256"]})
    result = {"entries":register, "queue":queue, "pilot":matrix["pilot"], "course":bool(matrix["evidence"])}
    result["courses"] = routes
    if lesson_files or (folder / 'vragen.sqlite').exists():
        with closing(bank.connect(folder / "vragen.sqlite")) as questions_db:
            bank.sync(questions_db, lesson_files)
    for route in routes:
        subprocess.run(["node", str(lib.REPO / "scripts/v2/package.mjs"), str(folder), route["slug"]], check=True)
    save(folder / "register.json", result)
    return result


def district_data(folder):
    """Only derived catalogue metadata. No chapter bodies or personal records."""
    register = read(folder / "register.json", {})
    books = []
    for entry in register.get("entries", []):
        chapters = entry.get("chapters", [])
        books.append(dict(title=entry["title"], sha=entry.get("sha256"),
                          authors=entry.get("authors") or [], fields=entry.get("fields") or [],
                          count=len(chapters), claims=sum(len(c.get("claims", [])) for c in chapters),
                          gaps=sorted({n for c in chapters for n in c.get("missingPrintedPages", [])}),
                          status={"check":"Leesbaarheid controleren","extracted":"Tekst geïndexeerd",
                                  "failed":"Extractiefout"}.get(entry.get("state"),"Te controleren")))
    courses = []
    for route in register.get("courses", []):
        slug = route["slug"]
        if slug and not re.fullmatch("[a-z0-9][a-z0-9_-]*",slug):
            continue
        suffix = "-" + slug if slug else ""
        lesson = read(folder / ("les" + suffix + ".private.json"), {})
        if lesson.get("id") != route["id"]:
            continue
        courses.append(dict(id=route["id"], title=route["title"], slug=slug,
                            year=lesson.get("axisYear"), period=lesson.get("period",""),
                            exams=sum(bool(q.get("exam")) for q in lesson["questions"]),
                            questions=len(lesson["questions"]), version=lesson["version"],
                            goals=sum(len(u.get("components", [])) for u in lesson["units"])))
    config=read(folder / "wijk.private.json", {})
    for course in courses:
        course["year"]=config.get("years", {}).get(course["id"],course["year"])
    queue = register.get("queue", [])
    return dict(courses=courses,books=books,register=True,discovery=config.get("discovery"),
                indexed=sum(i["state"] in ("check","extracted") for i in queue),total=len(queue))


def app_paths():
    # Only the existing offline manifest can grant access. Never expose a filesystem root.
    script=(lib.REPO / "sw-assets.js").read_text(encoding="utf-8")
    config=json.loads(script.split("self.learningAssets = ",1)[1].strip().rstrip(";"))
    return {"/app/"+urlsplit(s).path[2:] for group in ("initial","all","extra","district")
            for s in config.get(group,[]) if s.startswith("./") and ".." not in s} | {"/app/sw.js","/app/sw-assets.js"}


def serve(db, folder, port):
    allowed=app_paths()
    routes = {r["slug"] for r in read(folder / "register.json", {}).get("courses", [])}
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.headers.get("Host") != f"127.0.0.1:{self.server.server_port}":
                self.send_error(403)
                return
            url = urlsplit(self.path)
            if url.path in allowed:
                rel=url.path[5:]
                if not rel or rel.endswith("/"):
                    rel+="index.html"
                path=(lib.REPO / rel).resolve()
                if not path.is_relative_to(lib.REPO) or not path.is_file():
                    self.send_error(404)
                    return
                body=path.read_bytes()
                mime=("text/javascript" if path.suffix in (".mjs",".js") else
                      mimetypes.guess_type(str(path))[0] or "application/octet-stream")
                self.send_response(200)
                self.send_header("Content-Type",mime)
                self.send_header("X-Content-Type-Options","nosniff")
                self.send_header("Content-Security-Policy","frame-ancestors 'none'; base-uri 'self'")
                self.send_header("Referrer-Policy","no-referrer")
                self.send_header("Content-Length",str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            if url.path == "/wijk-data":
                body = json.dumps(district_data(folder), ensure_ascii=True).encode("utf-8")
                mime = "application/json"
            elif url.path == "/register.json":
                body = (folder / "register.json").read_bytes()
                mime = "application/json"
            elif url.path == "/paideia":
                slug = parse_qs(url.query).get("les", [""])[0]
                if slug and (not re.fullmatch("[a-z0-9][a-z0-9_-]*", slug) or slug not in routes):
                    self.send_error(404)
                    return
                path = folder / ("paideia" + ("-" + slug if slug else "") + ".private.html")
                if not path.is_file() or path.is_symlink():
                    self.send_error(404)
                    return
                body = path.read_bytes()
                mime = "text/html"
            elif url.path == "/zoeken":
                query = parse_qs(url.query).get("q", [""])[0].strip()
                uri = (folder / "index.sqlite").as_uri() + "?mode=ro"
                with closing(lib.sqlite3.connect(uri, uri=True)) as reader:
                    reader.row_factory = lib.sqlite3.Row
                    hits = list(lib.search(reader, query, limit=60)) if query else []
                body = json.dumps(hits, ensure_ascii=False).encode("utf-8")
                mime = "application/json"
            elif url.path in {"/", "/register.js", "/register.css", "/athenaeum.css"}:
                assets = {"/":"index.html", "/register.js":"register.js", "/register.css":"register.css"}
                path = WEB / assets[url.path] if url.path in assets else lib.REPO / "academy/style.css"
                body = path.read_bytes()
                mime = {"html":"text/html","js":"text/javascript","css":"text/css"}[path.suffix[1:]]
            else:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", mime + "; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Cross-Origin-Resource-Policy", "same-origin")
            if url.path == "/paideia":
                self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'")
            else:
                self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'none'")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *_):
            pass

    with ThreadingHTTPServer(("127.0.0.1", port), Handler) as server:
        print(f"Bibliotheca op http://127.0.0.1:{server.server_port}", flush=True)
        server.serve_forever()


def main():
    lib.os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    sub = parser.add_subparsers(dest="action", required=True)
    job = sub.add_parser("import")
    job.add_argument("source", type=Path, help="Lokale PDF of map met offline PDF-bestanden")
    job.add_argument("--defer-register", action="store_true", help="Werk alleen SQLite bij. Voer nadien build uit.")
    job.add_argument("--verify", action="store_true", help="Herbereken ook hashes van bekende bestanden")
    job.add_argument("--skip-failed", action="store_true")
    sub.add_parser("build")
    sub.add_parser("serve").add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    folder = args.work.resolve()
    with closing(lib.connect(folder / "index.sqlite")) as db:
        if args.action == "import":
            failures = lib.scan(db, args.source, extract_text=True, verify=args.verify, skip_failed=args.skip_failed)
            if not args.defer_register:
                supplement(db, folder)
                build(db, folder)
            return int(bool(failures))
        if args.action == "build":
            supplement(db, folder)
            build(db, folder)
        else:
            if not (folder / "register.json").exists():
                build(db, folder)
            serve(db, folder, args.port)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
