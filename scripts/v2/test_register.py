import json
from pathlib import Path
import shutil
import tempfile
import unittest

import bibliotheca as lib
import register


class RegisterTest(unittest.TestCase):
    def test_only_public_runtime_paths_are_allowed(self):
        actual = register.app_paths()
        self.assertIn("/app/index.html", actual)
        self.assertIn("/app/v2/wijk/scene.mjs", actual)
        for key in ["index.sqlite", "wijk-data", "register.json", "les.private.json", "AGENTS.md", "../"]:
            self.assertNotIn("/app/" + key, actual)
        self.assertFalse(any("private" in key or ".." in key for key in actual))

    def test_local_district_uses_metadata_and_preserves_partial_coverage(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            register.save(root / "register.json", {
                "entries":[{"title":"Test", "state":"check", "chapters":[
                    {"missingPrintedPages":[4,5],"claims":[{"claim":"never copy this"}]}]}],
                "queue":[{"state":"check"},{"state":"failed"}],
                "courses":[{"slug":"","id":"a","title":"A"},{"slug":"../bad","id":"b"}]
            })
            lesson = {"version":"1.0", "id":"a", "questions":[{"answer":"never copy this"}],
                      "units":[{"components":["A","B"]}]}
            register.save(root / "les.private.json", lesson)
            register.save(root / "wijk.private.json", {"years":{"a":-47}})
            out = register.district_data(root)
            self.assertEqual((out["indexed"],out["total"]),(1,2))
            self.assertEqual(out["books"][0]["gaps"],[4,5])
            self.assertEqual(out["books"][0]["claims"],1)
            self.assertEqual(len(out["courses"]),1)
            self.assertEqual(out["courses"][0]["goals"],2)
            self.assertEqual(out["courses"][0]["year"],-47)
            self.assertNotIn("never copy this",json.dumps(out))
    def test_bookmark_with_unpaired_surrogate_roundtrips(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "meta.json"
            record = {"title":"Grieks α en beschadigd \ud800"}
            register.save(path,record)
            self.assertEqual(register.read(path,{}),record)
            self.assertIn("α",path.read_text(encoding="utf-8"))

    def test_drive_sha_matches_renamed_copy_and_rejects_same_size_wrong_bytes(self):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp)
            source = work / "renamed.pdf"
            source.write_bytes(b"fixture")
            register.save(work / "drive-inventaris.json", [
                {"id":"id1","title":"different.pdf","bytes":7},
                {"id":"id2","title":source.name,"bytes":7},
            ])
            with lib.closing(lib.connect(work / "index.sqlite")) as db:
                lib.scan(db, source)
                digest = lib.manifest(db)[0]["sha256"]
                register.save(work / "drive-checksums.json", {"id1":digest, "id2":"f"*64})
                matched, rejected = register.build(db,work)["queue"]
                self.assertEqual((matched["match"],matched["sha256"]),("drive-sha256",digest))
                self.assertEqual((rejected["state"],rejected["sha256"]),("pending",None))

    def test_import_register_search_and_reimport(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            inputs = directory / "pdf"
            inputs.mkdir()
            source = inputs / "sample.pdf"
            shutil.copyfile(lib.REPO / "docs/ATHENAEUM_INSTALLATIE_GIDS.pdf", source)
            register.save(directory / "drive-inventaris.json", [
                {"id":"id1","title":"sample.pdf","bytes":source.stat().st_size,"issue":None},
                {"id":"id2","title":"pending.pdf","bytes":1,"issue":None},
            ])
            db_path = directory / "index.sqlite"
            with lib.closing(lib.connect(db_path)) as db:
                self.assertEqual(lib.scan(db, inputs, True), 0)
                digest = lib.manifest(db)[0]["sha256"]
                register.save(directory / "edities.json", {digest:{
                    "title":"Proefeditie", "authors":["Proefauteur"], "verifiedFrom":"fixture",
                    "year":2026, "edition":"Proefdruk", "chapters":[{
                        "id":"a","title":"Installatie","author":"Proefauteur","pdfPage":1,"pdfEnd":2,
                        "printedPages":"i–ii","evidence":"fixture","claims":[],
                    }],
                }})
                snapshot = register.build(db, directory)
                entry = snapshot["entries"][0]
                self.assertEqual(entry["driveIds"], ["id1"])
                self.assertEqual(entry["indexedPages"], 2)
                self.assertGreater(entry["words"], 0)
                self.assertEqual(entry["milestones"], ["identified","extracted","bibliography"])
                self.assertEqual(entry["coverage"][0]["stage"], "open")
                self.assertEqual(next(lib.search(db, "Installatie"))["pdf_page"], 1)
                self.assertEqual(snapshot["queue"][1]["state"],"pending")
                # A second local filename for identical bytes keeps the edition and its chapter.
                shutil.copyfile(source, inputs / "renamed.pdf")
                self.assertEqual(lib.scan(db, inputs, True), 0)
                refreshed = register.build(db, directory)
                self.assertEqual(refreshed["entries"][0]["exactCopies"],1)
                self.assertEqual(refreshed["entries"][0]["chapters"],entry["chapters"])
                dossier = register.read(directory / "edities.json", {})
                chapter = dossier[digest]["chapters"][0]
                chapter["reading"] = dict.fromkeys(("extent", "argument", "method", "comparison",
                                                  "limit", "editor", "revision"), "fixture")
                chapter["reading"]["scope"] = "chapter"
                register.save(directory / "edities.json", dossier)
                with self.assertRaises(ValueError):
                    register.build(db,directory)
                chapter["reading"]["scope"] = "passages"
                register.save(directory / "edities.json", dossier)
                updated = register.build(db,directory)["entries"][0]
                self.assertIn("consulted", updated["milestones"])
                self.assertNotIn("analysed", updated["milestones"])
                # Different bytes under a previously registered name remain a separate version.
                source.write_bytes(b"second version")
                self.assertEqual(lib.scan(db, inputs), 0)
                self.assertEqual(len(lib.manifest(db)),2)
                self.assertEqual(json.loads((directory / "hoofdstukken.json").read_text())[0]["id"],"a")


if __name__ == "__main__":
    unittest.main()
