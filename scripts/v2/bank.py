"""Private, replaceable question index. Progress and the reference PDFs never enter it."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS release(lesson TEXT PRIMARY KEY, version TEXT, digest TEXT);
CREATE TABLE IF NOT EXISTS item(id TEXT PRIMARY KEY, version TEXT NOT NULL, lesson TEXT NOT NULL,
 exam INTEGER NOT NULL CHECK(exam IN (0,1)), level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 5),
 family TEXT NOT NULL, body TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS selection ON item(lesson,exam,id);
CREATE TABLE IF NOT EXISTS binding(skill TEXT NOT NULL, item TEXT NOT NULL REFERENCES item(id)
 ON DELETE CASCADE, PRIMARY KEY(skill,item)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS reverse_binding ON binding(item);
"""


def connect(path):
    db = sqlite3.connect(path)
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript(SCHEMA)
    return db


def ingest(db, lesson, questions):
    rows = []
    edges = []

    def flush():
        db.executemany("INSERT INTO item VALUES(?,?,?,?,?,?,?)", rows)
        db.executemany("INSERT INTO binding VALUES(?,?)", edges)
        rows.clear()
        edges.clear()

    for q in questions:
        rows.append((q["id"], q["version"], lesson, q["exam"], q["level"],
                     q.get("family", q["type"]), json.dumps(q, ensure_ascii=False)))
        edges.extend((skill, q["id"]) for skill in q.get("knows", []))
        if len(rows) >= 512:
            flush()
    flush()


def sync(db, files):
    """Files are one full release, loaded one lesson at a time. Roll back on any conflict."""
    with db:
        seen = set()
        for path in files:
            raw = path.read_bytes()
            digest = hashlib.sha256(raw).hexdigest()
            data = json.loads(raw)
            key = data["id"]
            if key in seen:
                raise ValueError("Dubbele les")
            seen.add(key)
            if db.execute("SELECT digest FROM release WHERE lesson=?", (key,)).fetchone() == (digest,):
                continue
            db.execute("DELETE FROM item WHERE lesson=?", (key,))
            ingest(db, key, data["questions"])
            db.execute("INSERT OR REPLACE INTO release VALUES(?,?,?)", (key, data["version"], digest))
        for (old,) in db.execute("SELECT lesson FROM release").fetchall():
            if old not in seen:
                db.execute("DELETE FROM item WHERE lesson=?", (old,))
                db.execute("DELETE FROM release WHERE lesson=?", (old,))


def page(db, lesson, exam=False, after="", size=20, skill=None):
    if not isinstance(size, int) or size <= 0:
        raise ValueError("Ongeldige paginagrootte")
    cond = " AND EXISTS(SELECT 1 FROM binding WHERE item=i.id AND skill=?)" if skill else ""
    args = [lesson, int(exam), after] + ([skill] if skill else []) + [size]
    rows = db.execute("SELECT body FROM item AS i WHERE lesson=? AND exam=? AND id>?" +
                      cond + " ORDER BY id LIMIT ?", args)
    return [json.loads(body) for (body,) in rows]


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument("lesson")
    parser.add_argument("--after", default="")
    parser.add_argument("--size", type=int, default=20)
    parser.add_argument("--skill")
    parser.add_argument("--exam", action="store_true")
    args = parser.parse_args()
    path = (args.work / "vragen.sqlite").resolve(strict=True)
    with sqlite3.connect(path.as_uri()+"?mode=ro", uri=True) as db:
        print(json.dumps(page(db, args.lesson, args.exam, args.after, args.size, args.skill), ensure_ascii=False))
