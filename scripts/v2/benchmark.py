"""Synthetic local benchmark. Each size runs in a new process and a temporary directory."""
import json
from pathlib import Path
import resource
import subprocess
import sys
import tempfile
import time
import bank


def records(n):
    for i in range(100):
        yield dict(id=f"test-{n:07}-{i:03}", version="1", exam=i % 2, level=1+i % 5,
                   type="synthetic", family=f"family-{i%4}", knows=[f"s{n}-{i%7}", f"x{n}-{i%5}"],
                   prompt="Synthetic test " + str(i), model="m"*220, feedback="f"*100,
                   criteria=["a", "b", "c"], refs=["s1", "s2"])


def measure(size):
    assert size > 0 and size % 100 == 0
    with tempfile.TemporaryDirectory() as folder:
        start = time.perf_counter()
        path = Path(folder)/"test.sqlite"
        db = bank.connect(path)
        with db:
            for n in range(size//100):
                bank.ingest(db, str(n), records(n))
        db.close()
        built = time.perf_counter()
        db = bank.sqlite3.connect(path)
        assert len(bank.page(db, str(n))) == 20
        first = time.perf_counter()
        timings = []
        for i in range(300):
            key = str((i*7919) % (size//100))
            t = time.perf_counter()
            rows = bank.page(db, key, i % 2)
            elapsed = time.perf_counter()-t
            assert len(rows)==20 and all(q["exam"]==i%2 for q in rows)
            timings.append(elapsed*1000)
        assert db.execute("SELECT count(*) FROM binding").fetchone()[0]==size*2
        db.close()
        print(json.dumps(dict(synthetic=size, bytes=path.stat().st_size,
              build_s=round(built-start,3), first_ms=round((first-built)*1000,3),
              p50_ms=round(sorted(timings)[149],3), p95_ms=round(sorted(timings)[284],3),
              linux_peak_KiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)),flush=True)


if __name__=="__main__":
    if len(sys.argv)>1:
        measure(int(sys.argv[1]))
    else:
        for count in (10000,100000,1000000):
            subprocess.run([sys.executable,__file__,str(count)],check=True)
