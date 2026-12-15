import json
from pathlib import Path
import tempfile
import unittest
import sqlite3

import bank


class TestBank(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.files = [Path(folder.name)/f"{i}.json" for i in (0, 1)]
        self.db = bank.connect(":memory:")
        self.addCleanup(self.db.close)
        for i in (0, 1):
            self.write(i, str(i))
        bank.sync(self.db, self.files)

    def write(self, index, prefix):
        self.files[index].write_text(json.dumps(dict(id=str(index), version="1", questions=[
            dict(id=prefix+str(i), exam=i>=3, version="1", type="case", knows=["abc","xyz"], level=2)
            for i in range(5)])))

    def test_seek(self):
        self.assertEqual(len(bank.page(self.db,"0",skill="abc")),3)
        self.assertEqual(len(bank.page(self.db,"1",exam=True)),2)
        self.assertEqual(bank.page(self.db,"0",after="01",size=1)[0]["id"],"02")
        self.assertFalse(bank.page(self.db,"0",skill="missing"))
        with self.assertRaises(ValueError):
            bank.page(self.db,"0",size=-1)

    def test_incremental(self):
        before = self.db.total_changes
        bank.sync(self.db,self.files)
        self.assertEqual(before,self.db.total_changes)
        self.write(0,"new")
        bank.sync(self.db,self.files[:1])
        self.assertFalse(bank.page(self.db,"1"))
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM binding").fetchone()[0],10)

    def test_rollback(self):
        self.write(1,"0")
        with self.assertRaises(sqlite3.IntegrityError):
            bank.sync(self.db,self.files)
        self.assertEqual(len(bank.page(self.db,"1")),3)


if __name__=="__main__":
    unittest.main()
