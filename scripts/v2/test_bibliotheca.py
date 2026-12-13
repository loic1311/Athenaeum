import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import bibliotheca as lib
import parts


class LibraryTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.src = self.root / "pdf"
        self.src.mkdir()
        self.pdf = self.src / "test.pdf"
        shutil.copyfile(lib.REPO / "docs/ATHENAEUM_INSTALLATIE_GIDS.pdf", self.pdf)
        self.db = lib.connect(self.root / "data.sqlite")
        self.addCleanup(self.db.close)

    def test_binary_parts_validate_before_install(self):
        try:
            import fitz
        except ImportError:
            self.skipTest("PyMuPDF is optioneel")
        source=self.pdf.read_bytes()
        transfer=self.root/"parts"
        dest=self.root/"received"
        info=parts.split(self.pdf,transfer,6000)
        manifest=transfer/(info["sha256"]+".json")
        self.assertEqual(info["pageRanges"],[[1,2]])
        self.assertGreater(len(info["parts"]),1)
        with self.assertRaises(ValueError):
            parts.join(manifest,dest,{})
        expected={"one":info["sha256"]}
        first=transfer/info["parts"][0]["file"]
        raw=first.read_bytes()
        first.write_bytes(b"bad")
        with self.assertRaises(ValueError):
            parts.join(manifest,dest,expected)
        self.assertFalse(list(dest.iterdir()))
        first.write_bytes(raw)
        self.assertEqual(parts.join(manifest,dest,expected).read_bytes(),source)
        self.assertEqual(parts.join(manifest,dest,expected).read_bytes(),source)
        record=parts.pages(self.pdf,transfer)
        self.assertEqual(record["sha256"],info["sha256"])
        block=record["pageRanges"][0]
        self.assertEqual((block["first"],block["last"]),(1,2))
        self.assertEqual(parts.digest(transfer/block["file"]),block["sha256"])

    def test_duplicates_and_cache(self):
        shutil.copyfile(self.pdf, self.src / "tweede.PDF")
        self.assertEqual(lib.scan(self.db, self.src, True), 0)
        doc, = lib.manifest(self.db)
        self.assertEqual((doc["knownPaths"],doc["indexedPages"],doc["state"]), (2,2,"extracted"))
        with patch.object(lib,"poppler",side_effect=AssertionError), patch.object(lib.hashlib,"file_digest",side_effect=AssertionError):
            lib.scan(self.db, self.src, True)
        self.db.execute("VACUUM")
        self.assertEqual(next(lib.search(self.db,"Installatie"))["pdf_page"],1)

    def test_interrupted_extraction_resumes(self):
        digest = lib.register(self.db, self.pdf)
        with patch.object(lib, "poppler", side_effect=["Pages: 2", "eerste "*10+"\f", KeyboardInterrupt]):
            with self.assertRaises(KeyboardInterrupt):
                lib.extract(self.db, self.pdf, digest)
        self.assertEqual(lib.manifest(self.db)[0]["state"],"partial")
        with patch.object(lib, "poppler", return_value="\f") as run:
            lib.extract(self.db, self.pdf, digest)
            self.assertEqual(run.call_count,1)
            self.assertIn("2",run.call_args.args)
        self.assertEqual(lib.manifest(self.db)[0]["state"],"check")
        self.assertEqual(len(list(lib.search(self.db,"eerste"))),1)
        self.assertEqual(lib.flagged(self.db,digest),[{"pdf_page":2,"characters":0}])
        with self.assertRaises(ValueError):
            lib.accept_page(self.db,digest,1,"test","test")
        lib.accept_page(self.db,digest,2,"test","Blanco keerzijde in testbestand")
        self.assertEqual(lib.manifest(self.db)[0]["state"],"extracted")

    def test_replacement_retains_old_version_and_isolates_errors(self):
        lib.scan(self.db,self.src)
        self.pdf.write_bytes(b"not a pdf")
        with patch("sys.stderr"):
            self.assertEqual(lib.scan(self.db,self.src,True),1)
        self.assertEqual({d["state"] for d in lib.manifest(self.db)},{"pending","failed"})

    def test_missing_physical_page_isolated_and_not_indexed_as_blank(self):
        other = self.src / "valid.pdf"
        shutil.copyfile(self.pdf, other)
        self.pdf.write_bytes(b"corrupt")
        def fake_extract(*args):
            if args[0] == "pdfinfo":
                return "Pages: 2"
            if str(other) in args:
                return "First healthy page of the fixture.\fSecond healthy page of the fixture.\f"
            if args[args.index("-f")+1] == "1" and args[args.index("-l")+1] == "1":
                return "Readable first page.\f"
            return ""
        with patch.object(lib,"poppler",side_effect=fake_extract), patch.object(lib,"alternate_batch",side_effect=ValueError), patch("sys.stderr"):
            self.assertEqual(lib.scan(self.db,self.src,True),1)
            self.assertEqual(lib.scan(self.db,self.src,True,skip_failed=True),0)
        states = {d["state"]:d["indexedPages"] for d in lib.manifest(self.db)}
        self.assertEqual(states,{"failed":1,"extracted":2})

    def test_failed_page_does_not_block_later_pages_and_resumes_only_gaps(self):
        digest = lib.register(self.db, self.pdf)
        def fake_extract(*args):
            if args[0] == "pdfinfo":
                return "Pages: 3"
            first, last = (int(args[args.index(opt)+1]) for opt in ("-f", "-l"))
            return f"Leesbare fysieke pagina {first}.\f" if first == last and first != 2 else ""
        with patch.object(lib, "poppler", side_effect=fake_extract), patch.object(lib, "alternate_batch", side_effect=ValueError):
            with self.assertRaisesRegex(ValueError, "niet leesbaar: 2"):
                lib.extract(self.db, self.pdf, digest, batch_size=32)
        self.assertEqual(self.db.execute("SELECT pdf_page FROM pages ORDER BY pdf_page").fetchall()[1][0], 3)
        with patch.object(lib, "poppler", return_value="Herstelde pagina met genoeg tekst.\f") as run:
            self.assertEqual(lib.scan(self.db, self.pdf, True, verify=True), 0)
            self.assertEqual(run.call_count, 1)
            self.assertEqual(run.call_args.args[run.call_args.args.index("-f")+1], "2")
        self.assertEqual(lib.manifest(self.db)[0]["indexedPages"], 3)
        self.assertEqual(len(list(lib.search(self.db, "fysieke", limit=1))), 1)

    def test_no_index_in_repository_or_symlink_import(self):
        with self.assertRaises(ValueError):
            lib.connect(lib.REPO/"unsafe.sqlite")
        (self.src / "link.pdf").symlink_to(self.pdf)
        lib.scan(self.db,self.src)
        self.assertEqual(lib.manifest(self.db)[0]["knownPaths"],1)


if __name__ == "__main__":
    unittest.main()
