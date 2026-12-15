import tempfile
import unittest
from contextlib import closing
from pathlib import Path

import bibliotheca as lib
import quality
import register


class QualityTest(unittest.TestCase):
    def test_blank_image_and_parser_are_different(self):
        self.assertEqual(quality.classify("", "", 255, 0, 0), "visually-blank")
        self.assertEqual(quality.classify("", "", 0, 1, 0), "image-without-text")
        self.assertEqual(quality.classify("Map", "Map", 0, 1, 0), "figure-or-table")
        self.assertEqual(quality.classify("x", "Recovered "*10, 0, 1, 0), "parser-difference")
        self.assertEqual(quality.classify("faint text", "", 255, 0, 0), "short-text-or-incomplete")

    def test_pua_repair_is_bound_to_version_and_preserves_original(self):
        with tempfile.TemporaryDirectory() as work, closing(lib.connect(Path(work)/"index.sqlite")) as db:
            sha = "a"*64
            body = "Test \uf731 Ελληνικά æ"
            with db:
                db.execute("INSERT INTO documents VALUES (?,10,1,'extracted',NULL)", (sha,))
                cur = db.execute("INSERT INTO pages(sha256,pdf_page,characters) VALUES(?,1,?)",(sha,len(body)))
                db.execute("INSERT INTO page_text(rowid,body) VALUES(?,?)",(cur.lastrowid,body))
            rule = {"reviewer":"Fixture","evidence":"Rendered glyph","characters":{"\uf731":"1"}}
            self.assertEqual(quality.normalize(db,{"b"*64:rule}),0)
            self.assertEqual(quality.normalize(db,{sha:rule}),1)
            self.assertEqual(quality.normalize(db,{sha:rule}),0)
            self.assertEqual(db.execute("SELECT original FROM alternative_text").fetchone()[0],body)
            self.assertEqual(db.execute("SELECT body FROM page_text").fetchone()[0],"Test 1 Ελληνικά æ")
            with self.assertRaises(ValueError):
                quality.translate_map({"α":"a"})

    def test_text_diagnostics_preserve_input_and_report_control_codes(self):
        with tempfile.TemporaryDirectory() as work, closing(lib.connect(Path(work)/"index.sqlite")) as db:
            sha = "a"*64
            body = "Tekst \x00 \ufffd \uf731"
            with db:
                db.execute("INSERT INTO documents VALUES (?,10,1,'check',NULL)", (sha,))
                cur = db.execute("INSERT INTO pages(sha256,pdf_page,characters) VALUES(?,1,?)",(sha,len(body)))
                db.execute("INSERT INTO page_text(rowid,body) VALUES(?,?)",(cur.lastrowid,body))
            report=quality.build_report(db, Path(work))
            self.assertEqual(report["summary"],{"pdf-required":1})
            self.assertEqual(report["encoding"][sha]["pages"][1],
                             {"privateUse":1,"replacement":1,"controls":1,"originalPrivateUse":0,"greek":0})
            self.assertEqual(db.execute("SELECT body FROM page_text").fetchone()[0],body)

    def test_isbn_candidates_require_checksum(self):
        self.assertEqual(list(register.isbn_candidates("ISBN 0-521-25603-8; ISBN 9780521256032")),
                         ["9780521256032","9780521256032"])
        self.assertFalse(list(register.isbn_candidates("ISBN 9780521256033")))


if __name__ == "__main__":
    unittest.main()
