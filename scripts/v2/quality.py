"""Private diagnostics for short PDF pages and corrupted text encodings."""
import argparse
from collections import Counter, defaultdict
from contextlib import closing
import hashlib
from pathlib import Path
import re

import bibliotheca as lib
import register


PRIVATE = register.PRIVATE
CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]")
GREEK = re.compile(r"[\u0370-\u03ff\u1f00-\u1fff]")


def classify(original, alternate, minimum_gray, images, drawings):
    if not original.strip() and not alternate.strip() and minimum_gray >= 250:
        return "visually-blank"
    if len(alternate.strip()) >= 80 and len(alternate) >= 3 * max(1, len(original)):
        return "parser-difference"
    if not alternate.strip() and images:
        return "image-without-text"
    if len(alternate.strip()) < 30 and (drawings or images):
        return "figure-or-table"
    return "short-text-or-incomplete"


def inspect_pdf(path, samples):
    import fitz
    start = lib.stamp(path)
    format_error = getattr(getattr(fitz, "mupdf", None), "FzErrorBase", RuntimeError)
    with fitz.open(path) as pdf:
        result = {}
        for page_number, original in samples.items():
            try:
                page = pdf[page_number - 1]
                alternate = page.get_text(sort=True).strip()
                pix = page.get_pixmap(matrix=fitz.Matrix(.5, .5), colorspace=fitz.csGRAY, alpha=False)
            except (RuntimeError, ValueError, format_error):
                result[page_number] = {"category":"render-failed"}
                continue
            try:
                images = len(page.get_image_info())
                drawings = len(page.get_drawings())
            except (RuntimeError, ValueError, format_error):
                images = drawings = 0
            minimum_gray = min(pix.samples)
            result[page_number] = {
                "category":classify(original, alternate, minimum_gray, images, drawings),
                "textCharacters":len(original), "alternativeCharacters":len(alternate),
                "minimumGray":minimum_gray, "images":images, "drawings":drawings,
                "pdfLabel":page.get_label() or None,
                "alternateGreekCharacters":len(GREEK.findall(alternate)),
            }
    if lib.stamp(path) != start:
        raise OSError("PDF gewijzigd tijdens diagnose")
    return result


def build_report(db, folder):
    selected = defaultdict(dict)
    for row in db.execute("""SELECT p.sha256,p.pdf_page,t.body
        FROM pages p JOIN page_text t ON t.rowid=p.id WHERE p.characters < 30"""):
        selected[row["sha256"]][row["pdf_page"]] = row["body"]
    reports = register.read(folder / "tekstkwaliteit.json", {}).get("shortPages", {})
    paths = defaultdict(list)
    for row in db.execute("SELECT * FROM locations"):
        paths[row["sha256"]].append((Path(row["path"]),row["stamp"]))
    for digest, samples in selected.items():
        previous = reports.setdefault(digest,{})
        pending = {n:s for n,s in samples.items()
                   if previous.get(str(n), {}).get("category", "pdf-required") in {"pdf-required","render-failed"}}
        if not pending:
            continue
        for path, stamp in paths[digest]:
            try:
                if path.is_file() and not path.is_symlink() and lib.stamp(path) == stamp:
                    previous.update({str(n):info for n,info in inspect_pdf(path,pending).items()})
                    break
            except (OSError, RuntimeError, ValueError, ImportError):
                continue
    short_report = {digest:{str(n):reports.get(digest,{}).get(str(n),{"category":"pdf-required"})
                            for n in pages} for digest,pages in selected.items()}
    text_report = {}
    for row in db.execute("""SELECT p.sha256,p.pdf_page,t.body,a.original
        FROM pages p JOIN page_text t ON p.id=t.rowid LEFT JOIN alternative_text a ON p.id=a.page_id
       """):
        pua = PRIVATE.findall(row["body"])
        prior = PRIVATE.findall(row["original"] or "")
        replacement = row["body"].count("\ufffd")
        controls = CONTROL.findall(row["body"])
        if not (pua or replacement or prior or controls):
            continue
        doc = text_report.setdefault(row["sha256"],{"pages":{},"characters":Counter()})
        doc["pages"][row["pdf_page"]] = {"privateUse":len(pua),"replacement":replacement,"controls":len(controls),
                                      "originalPrivateUse":len(prior),"greek":len(GREEK.findall(row["body"]))}
        doc["characters"].update(f"U+{ord(char):04X}" for char in pua)
    reviewed = db.execute("""SELECT count(*) FROM page_checks c JOIN pages p ON p.id=c.page_id
                              WHERE p.characters < 30""").fetchone()[0]
    summary = Counter(info["category"] for pages in short_report.values() for info in pages.values())
    result = {"shortPages":short_report,"encoding":text_report,"summary":summary,"reviewedShortPages":reviewed}
    register.save(folder / "tekstkwaliteit.json",result)
    return result


def translate_map(characters):
    mapping = {}
    for source, target in characters.items():
        if len(source) != 1 or not PRIVATE.fullmatch(source) or not re.fullmatch(r"[A-Za-z0-9]",target):
            raise ValueError("Alleen gecontroleerde omzettingen van PUA naar één ASCII-letter of cijfer")
        mapping[ord(source)] = target
    return mapping


def normalize(db, approvals):
    count = 0
    for digest, rule in approvals.items():
        if not re.fullmatch(r"[a-f0-9]{64}", digest) or not rule.get("evidence") or not rule.get("reviewer"):
            raise ValueError("Versie, controleur en vergelijking met de gedrukte pagina vereist")
        mapping = translate_map(rule["characters"])
        method = "pua-map:" + hashlib.sha256(repr(sorted(mapping.items())).encode()).hexdigest()[:12]
        rows = db.execute("""SELECT p.id,t.body FROM pages p JOIN page_text t ON p.id=t.rowid
                            LEFT JOIN alternative_text a ON p.id=a.page_id
                            WHERE p.sha256=? AND a.page_id IS NULL ORDER BY p.pdf_page""", (digest,)).fetchall()
        with db:
            changed = 0
            for row in rows:
                text = row["body"].translate(mapping)
                if text == row["body"]:
                    continue
                db.execute("INSERT INTO alternative_text VALUES(?,?,?)",(row["id"],method,row["body"]))
                db.execute("UPDATE page_text SET body=? WHERE rowid=?",(text,row["id"]))
                changed += 1
            if changed:
                db.execute("UPDATE documents SET state='check' WHERE sha256=? AND state='extracted'", (digest,))
            count += changed
    return count


def main():
    lib.os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work",type=Path)
    parser.add_argument("--approved-map",type=Path)
    args = parser.parse_args()
    with closing(lib.connect(args.work / "index.sqlite")) as db:
        if args.approved_map:
            print("Aangepaste tekstlagen:",normalize(db, register.read(args.approved_map,{})))
        print(dict(build_report(db,args.work)["summary"]))


if __name__ == "__main__":
    main()
