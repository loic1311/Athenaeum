"""Private, restartable offline PDF index. Requires Python 3.11+, SQLite FTS5 and Poppler."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tempfile
from contextlib import closing

REPO = Path(__file__).resolve().parents[2]


def connect(path):
    path = path.resolve()
    if path.is_relative_to(REPO):
        raise ValueError("Bewaar de index buiten de repository")
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.executescript("""
        PRAGMA foreign_keys=ON;
        CREATE TABLE IF NOT EXISTS documents(
          sha256 TEXT PRIMARY KEY, bytes INTEGER NOT NULL, pages INTEGER,
          state TEXT NOT NULL DEFAULT 'pending', error TEXT);
        CREATE TABLE IF NOT EXISTS locations(
          path TEXT PRIMARY KEY, stamp TEXT NOT NULL, sha256 TEXT REFERENCES documents);
        CREATE INDEX IF NOT EXISTS by_hash ON locations(sha256);
        CREATE TABLE IF NOT EXISTS pages(
          id INTEGER PRIMARY KEY, sha256 TEXT REFERENCES documents, pdf_page INTEGER, characters INTEGER,
          UNIQUE(sha256, pdf_page));
        CREATE TABLE IF NOT EXISTS page_checks(
          page_id INTEGER PRIMARY KEY REFERENCES pages(id), reviewer TEXT NOT NULL,
          reason TEXT NOT NULL, checked_at TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE VIRTUAL TABLE IF NOT EXISTS page_text USING fts5(body);
        CREATE TABLE IF NOT EXISTS alternative_text(
          page_id INTEGER PRIMARY KEY REFERENCES pages(id), method TEXT NOT NULL, original TEXT NOT NULL);
    """)
    return db


def stamp(path):
    s = path.stat()
    return f"{s.st_dev}/{s.st_ino}/{s.st_size}/{s.st_mtime_ns}/{s.st_ctime_ns}"


def register(db, path, verify=False):
    key, before = str(path), stamp(path)
    known = db.execute("SELECT sha256 FROM locations WHERE path=? AND stamp=?", (key, before)).fetchone()
    if known and not verify:
        return known[0]
    with path.open('rb') as source:
        digest = hashlib.file_digest(source, 'sha256').hexdigest()
    if stamp(path) != before:
        raise OSError("Bestand gewijzigd tijdens hashcontrole")
    with db:
        db.execute("INSERT OR IGNORE INTO documents(sha256,bytes) VALUES(?,?)",
                   (digest, path.stat().st_size))
        db.execute("INSERT OR REPLACE INTO locations VALUES(?,?,?)", (key, before, digest))
    return digest


def poppler(*args):
    return subprocess.run(args, capture_output=True, check=True, timeout=180,
                          env={**os.environ, "LC_ALL": "C"}).stdout.decode("utf-8", "replace")


def page_batches(path, count, done, batch_size):
    def read(start, end):
        raw = poppler("pdftotext", "-enc", "UTF-8", "-f", str(start), "-l", str(end), str(path), "-")
        pages = raw.split("\f")
        if len(pages) != end - start + 2 or pages[-1]:
            raise ValueError(f"Ongeldige PDF-paginagrenzen {start}–{end}")
        return pages[:-1]

    missing = []
    first = 1
    while first <= count:
        if first in done:
            first += 1
            continue
        last = first
        while last < count and last - first + 1 < batch_size and last + 1 not in done:
            last += 1
        pending = range(first, last + 1)
        try:
            yield [(page, body.strip()) for page, body in zip(pending, read(first, last), strict=True)]
        except (ValueError, subprocess.SubprocessError):
            try:
                yield alternate_batch(path, pending, count)
            except ValueError:
                bodies = []
                for page in pending:
                    try:
                        bodies.append((page, read(page, page)[0].strip()))
                    except (ValueError, subprocess.SubprocessError):
                        missing.append(page)
                if bodies:
                    yield bodies
        first = last + 1
    if missing:
        detail = ", ".join(map(str, missing[:12]))
        raise ValueError(f"{len(missing)} fysieke PDF-pagina's niet leesbaar: {detail}")


def alternate_batch(path, pending, count):
    try:
        import fitz
    except ImportError as exc:
        raise ValueError("PyMuPDF ontbreekt") from exc
    format_error = getattr(getattr(fitz, "mupdf", None), "FzErrorBase", RuntimeError)
    try:
        with fitz.open(path) as pdf:
            if len(pdf) != count:
                raise ValueError("Extractiemethoden geven verschillend paginatal")
            return [(page, pdf[page-1].get_text(sort=True).strip()) for page in pending]
    except (RuntimeError, format_error) as exc:
        raise ValueError("PyMuPDF kan de paginaboom niet lezen") from exc


def extract(db, path, digest, batch_size=1):
    doc = db.execute("SELECT * FROM documents WHERE sha256=?", (digest,)).fetchone()
    if doc['state'] in ('extracted', 'check'):
        return
    original = db.execute("SELECT stamp FROM locations WHERE path=? AND sha256=?",
                          (str(path), digest)).fetchone()[0]
    try:
        count = doc['pages']
        if not count:
            match = re.search(r"^Pages:\s+(\d+)", poppler("pdfinfo", str(path)), re.M)
            if not match or not (count := int(match[1])):
                raise ValueError("Geen paginatal")
        with db:
            db.execute("UPDATE documents SET pages=?,state='partial',error=NULL WHERE sha256=?",
                       (count, digest))
        done = {r[0] for r in db.execute("SELECT pdf_page FROM pages WHERE sha256=?", (digest,))}
        for batch in page_batches(path, count, done, batch_size):
            if stamp(path) != original:
                raise OSError("Bestand gewijzigd tijdens extractie")
            with db:
                for page, body in batch:
                    row = db.execute("INSERT INTO pages(sha256,pdf_page,characters) VALUES(?,?,?)",
                                     (digest, page, len(body)))
                    db.execute("INSERT INTO page_text(rowid,body) VALUES(?,?)", (row.lastrowid, body))
                if stamp(path) != original:
                    raise OSError("Bestand gewijzigd tijdens extractie")
        minimum = db.execute("SELECT min(characters) FROM pages WHERE sha256=?", (digest,)).fetchone()[0]
        with db:
            db.execute("UPDATE documents SET state=? WHERE sha256=?",
                       ("check" if minimum < 30 else "extracted", digest))
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        with db:
            db.execute("UPDATE documents SET state='failed',error=? WHERE sha256=?",
                       (type(exc).__name__, digest))
        raise


def scan(db, root, extract_text=False, verify=False, skip_failed=False):
    if root.is_symlink():
        raise ValueError("Kies een echt bestand of echte map")
    root = root.resolve(strict=True)
    if root.is_relative_to(REPO) or not (root.is_dir() or root.is_file() and root.suffix.lower() == ".pdf"):
        raise ValueError("Kies een privémap of PDF buiten de repository")
    failures = 0

    def inaccessible(exc):
        nonlocal failures
        print(exc, file=sys.stderr)
        failures += 1

    def ingest(path):
        try:
            digest = register(db, path, verify)
            failed = skip_failed and db.execute(
                "SELECT state FROM documents WHERE sha256=?", (digest,)).fetchone()[0] == "failed"
            if extract_text and not failed:
                extract(db, path, digest, batch_size=32)
        except (OSError, ValueError, subprocess.SubprocessError) as exc:
            inaccessible(f"{path}: {exc}")

    if root.is_file():
        ingest(root)
    else:
        for folder, dirs, names in os.walk(root, onerror=inaccessible):
            dirs[:] = [d for d in dirs if (Path(folder) / d).resolve() != REPO]
            for name in sorted(names):
                path = Path(folder) / name
                if path.suffix.lower() == '.pdf' and not path.is_symlink() and path.is_file():
                    ingest(path)
    return failures


def flagged(db, digest):
    return [dict(row) for row in db.execute("""
        SELECT p.pdf_page,p.characters FROM pages p LEFT JOIN page_checks c ON c.page_id=p.id
        WHERE p.sha256=? AND p.characters<30 AND c.page_id IS NULL ORDER BY p.pdf_page
    """, (digest,))]


def accept_page(db, digest, page, reviewer, reason):
    if not reviewer.strip() or not reason.strip():
        raise ValueError("Vermeld controleur en motivering")
    with db:
        result = db.execute("""
            INSERT INTO page_checks(page_id,reviewer,reason)
            SELECT p.id,?,? FROM pages p JOIN documents d USING(sha256)
            WHERE p.sha256=? AND p.pdf_page=? AND p.characters<30 AND d.state='check'
        """, (reviewer, reason, digest, page))
        if result.rowcount != 1:
            raise ValueError("Geen te controleren pagina")
        if not flagged(db, digest):
            db.execute("UPDATE documents SET state='extracted' WHERE sha256=?", (digest,))


def retry_page(db, path, page, method, language):
    path = path.resolve(strict=True)
    if path.is_relative_to(REPO):
        raise ValueError("Kies een privédocument buiten de repository")
    digest = register(db, path)
    original_stamp = stamp(path)
    row = db.execute("""
        SELECT p.id,t.body FROM pages p JOIN page_text t ON p.id=t.rowid
        WHERE p.sha256=? AND p.pdf_page=?
    """, (digest,page)).fetchone()
    if row is None:
        raise ValueError("Indexeer deze pagina eerst")
    if method == "ocr":
        with tempfile.TemporaryDirectory() as tmp:
            image = str(Path(tmp) / "page")
            poppler("pdftoppm", "-r", "240", "-f", str(page), "-l", str(page),
                    "-singlefile", "-png", str(path), image)
            body = poppler("tesseract", image + ".png", "stdout", "-l", language).strip()
    else:
        import fitz
        with fitz.open(path) as pdf:
            body = pdf[page-1].get_text(sort=True).strip()
    if len(body) < 30 or stamp(path) != original_stamp:
        raise ValueError("Geen bruikbare tekst of bestand gewijzigd")
    with db:
        db.execute("INSERT OR IGNORE INTO alternative_text VALUES(?,?,?)",
                   (row["id"], method, row["body"]))
        db.execute("UPDATE alternative_text SET method=? WHERE page_id=?", (method,row["id"]))
        db.execute("UPDATE page_text SET body=? WHERE rowid=?", (body,row["id"]))
        db.execute("UPDATE pages SET characters=? WHERE id=?", (len(body),row["id"]))
        db.execute("DELETE FROM page_checks WHERE page_id=?", (row["id"],))
        # A document with an OCR replacement still needs a text-quality review.
        db.execute("UPDATE documents SET state='check' WHERE sha256=? AND state='extracted'", (digest,))


def manifest(db):
    return [dict(row) for row in db.execute("""
        SELECT d.*, (SELECT count(*) FROM locations l WHERE l.sha256=d.sha256) AS knownPaths,
        (SELECT count(*) FROM pages p WHERE p.sha256=d.sha256) AS indexedPages
        FROM documents d ORDER BY d.sha256
    """)]


def search(db, query, limit=None):
    if not query.strip():
        raise ValueError("Zoekterm ontbreekt")
    phrase = '"' + query.replace('"', '""') + '"'
    for row in db.execute("""
        SELECT p.sha256,p.pdf_page,snippet(page_text,0,'[',']',' … ',18) AS fragment
        FROM page_text JOIN pages p ON p.rowid=page_text.rowid
        WHERE page_text MATCH ? ORDER BY rank LIMIT ?
    """, (phrase, -1 if limit is None else limit)):
        yield dict(row)


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=Path)
    sub = parser.add_subparsers(dest="action", required=True)
    job = sub.add_parser("scan")
    job.add_argument("directory", type=Path)
    job.add_argument("--extract", action='store_true')
    job.add_argument("--verify", action='store_true')
    job.add_argument("--skip-failed", action='store_true', help="Laat eerder mislukte versies staan voor gerichte hercontrole")
    check = sub.add_parser("accept-page", help="Bevestig een handmatig nagekeken korte pagina")
    check.add_argument("sha256")
    check.add_argument("page", type=int)
    check.add_argument("reviewer")
    check.add_argument("reason")
    sub.add_parser("flagged").add_argument("sha256")
    retry = sub.add_parser("retry-page")
    retry.add_argument("file", type=Path)
    retry.add_argument("page", type=int)
    retry.add_argument("--method", choices=("ocr","mupdf"), default="ocr")
    retry.add_argument("--language", default="eng")
    sub.add_parser("manifest")
    sub.add_parser("search").add_argument("phrase")
    args = parser.parse_args()
    with closing(connect(args.database)) as db:
        if args.action == "scan":
            return int(bool(scan(db, args.directory, args.extract, args.verify,args.skip_failed)))
        if args.action == "retry-page":
            retry_page(db,args.file,args.page,args.method,args.language)
        elif args.action == "accept-page":
            accept_page(db, args.sha256, args.page, args.reviewer, args.reason)
        elif args.action == "flagged":
            print(json.dumps(flagged(db, args.sha256)))
        elif args.action == "search":
            for hit in search(db, args.phrase):
                print(json.dumps(hit, ensure_ascii=False))
        else:
            print(json.dumps(manifest(db), indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
