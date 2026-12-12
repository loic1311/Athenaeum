import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import bibliotheca as lib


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
        with patch.object(lib, "poppler", side_effect=["Pages: 2", "eerste "*10, KeyboardInterrupt]):
            with self.assertRaises(KeyboardInterrupt):
                lib.extract(self.db, self.pdf, digest)
        self.assertEqual(lib.manifest(self.db)[0]["state"],"partial")
        with patch.object(lib, "poppler", return_value="") as run:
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

    def test_no_index_in_repository_or_symlink_import(self):
        with self.assertRaises(ValueError):
            lib.connect(lib.REPO/"unsafe.sqlite")
        (self.src / "link.pdf").symlink_to(self.pdf)
        lib.scan(self.db,self.src)
        self.assertEqual(lib.manifest(self.db)[0]["knownPaths"],1)


if __name__ == "__main__":
    unittest.main()
