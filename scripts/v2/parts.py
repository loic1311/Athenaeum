"""Private transfer of large publications. Requires PyMuPDF for page inspection."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[2]
CHUNK = 1024 * 1024


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def private(path):
    path = path.resolve()
    if path.is_relative_to(ROOT):
        raise ValueError("Kies een privémap buiten de repository")
    return path


def split(source, destination, size=192 * CHUNK):
    import fitz
    source = private(source)
    destination = private(destination)
    if size < 1:
        raise ValueError("Ongeldige deelgrootte")
    original = digest(source)
    with fitz.open(source) as pdf:
        if not pdf.is_pdf or pdf.needs_pass or not len(pdf):
            raise ValueError("Toegankelijke PDF vereist")
        pages = len(pdf)
        labels = pdf.get_page_labels()
    destination.mkdir(parents=True, exist_ok=True)
    # Binary blocks preserve bookmarks, fonts, image streams and the original hash.
    # A byte range has no reliable page range. Keep a separate physical page map.
    record = {"sha256":original,"bytes":source.stat().st_size,"title":source.name,
              "pdfPages":pages,"labels":labels,"parts":[],"pageRanges":[]}
    with source.open("rb") as stream:
        while stream.tell() < record["bytes"]:
            index = len(record["parts"])+1
            name = f"{original}-{index:04d}.zip"
            target = destination/name
            start = stream.tell()
            sha = hashlib.sha256()
            with zipfile.ZipFile(target,"x",compression=zipfile.ZIP_STORED) as archive:
                with archive.open("block","w") as out:
                    while stream.tell()-start < size:
                        data = stream.read(min(CHUNK,size-stream.tell()+start))
                        if not data:
                            break
                        sha.update(data)
                        out.write(data)
            if stream.tell()==start:
                raise ValueError("Bron gewijzigd")
            record["parts"].append({"file":name,"start":start,"end":stream.tell(),
                                    "blockSha256":sha.hexdigest(),"zipSha256":digest(target)})
    if digest(source)!=original:
        raise ValueError("Bron gewijzigd")
    for start in range(1,pages+1,32):
        record["pageRanges"].append([start,min(pages,start+31)])
    with (destination/(original+".json")).open("x",encoding="utf-8") as out:
        json.dump(record,out,indent=2)
    return record


def pages(source, destination, limit=192*CHUNK):
    """Optional page derivatives for inspection only. No rasterisation."""
    import fitz
    source, destination = private(source), private(destination)
    original = digest(source)
    destination.mkdir(parents=True, exist_ok=True)
    records = []
    with fitz.open(source) as pdf:
        if not pdf.is_pdf or pdf.needs_pass or not len(pdf):
            raise ValueError("Toegankelijke PDF vereist")

        def write(first, last):
            name = f"{original}-{first}-{last}.pdf"
            with fitz.open() as part:
                part.insert_pdf(pdf, from_page=first-1, to_page=last-1)
                data = part.tobytes()
            if len(data)>limit:
                if last==first:
                    raise ValueError("Eén pagina te groot. Gebruik split.")
                del data
                mid = (first+last)//2
                write(first, mid)
                write(mid+1, last)
                return
            with (destination/name).open("xb") as out:
                out.write(data)
            records.append(dict(first=first,last=last,file=name,sha256=hashlib.sha256(data).hexdigest()))

        for n in range(1,len(pdf)+1,32):
            write(n,min(n+31,len(pdf)))
        record = dict(sha256=original,title=source.name,labels=pdf.get_page_labels(),
                      pdfPages=len(pdf),pageRanges=records)
    if digest(source)!=original:
        raise ValueError("Bron gewijzigd")
    with (destination/(original+".pages.json")).open("x",encoding="utf-8") as out:
        json.dump(record,out,indent=2)
    return record


def join(manifest, destination, checksums):
    manifest = private(manifest)
    record = json.loads(manifest.read_text(encoding="utf-8"))
    expected = record["sha256"]
    if len(expected)!=64 or any(c not in "0123456789abcdef" for c in expected) or expected not in checksums.values():
        raise ValueError("Origineel ontbreekt in de bevestigde Drive-hashes")
    destination = private(destination)
    destination.mkdir(parents=True,exist_ok=True)
    target = destination/(expected+".pdf")
    if target.exists():
        if target.is_file() and not target.is_symlink() and digest(target)==expected:
            return target
        raise ValueError("Bestaand bestand wijkt af")
    with tempfile.TemporaryDirectory(dir=destination) as tmp:
        assembled = Path(tmp)/"assembled"
        with assembled.open("xb") as out:
            for index,part in enumerate(record["parts"],1):
                name = f"{expected}-{index:04d}.zip"
                path = manifest.parent/name
                if part["file"]!=name or path.is_symlink() or part["start"]!=out.tell() or digest(path)!=part["zipSha256"]:
                    raise ValueError("Deel ontbreekt, is gewijzigd of staat verkeerd")
                sha = hashlib.sha256()
                with zipfile.ZipFile(path) as archive, archive.open("block") as stream:
                    while data:=stream.read(CHUNK):
                        if out.tell()+len(data)>part["end"] or out.tell()+len(data)>record["bytes"]:
                            raise ValueError("Onverwachte blokgrootte")
                        sha.update(data)
                        out.write(data)
                if out.tell()!=part["end"] or sha.hexdigest()!=part["blockSha256"]:
                    raise ValueError("Ongeldig blok")
        if digest(assembled)!=expected or assembled.stat().st_size!=record["bytes"]:
            raise ValueError("Afwijkende eindhash")
        os.link(assembled,target)
    return target


if __name__=="__main__":
    os.umask(0o077)
    parser=argparse.ArgumentParser(description=__doc__)
    commands=parser.add_subparsers(dest="action",required=True)
    for action in ("split","pages","join"):
        sub=commands.add_parser(action)
        sub.add_argument("source",type=Path)
        sub.add_argument("destination",type=Path)
        if action=="join":
            sub.add_argument("checksums",type=Path)
    args=parser.parse_args()
    if args.action=="pages":
        print(pages(args.source,args.destination)["sha256"])
    elif args.action=="split":
        print(split(args.source,args.destination)["sha256"])
    else:
        print(join(args.source,args.destination,json.loads(args.checksums.read_text(encoding="utf-8"))))
