"""Check rankings and donor joins. Optional argument points at a pinned gln checkout."""
import csv
import hashlib
import json
from pathlib import Path
import sys

base = Path(__file__).parent
def rows(name):
    with (base / name).open(encoding="utf-8") as inp:
        return list(csv.DictReader(inp, delimiter="\t"))

matrix = rows("matrix.tsv")
sources = rows("donors.tsv")
assert len(matrix) == len(sources) == 101
index = {int(r["id"]): r for r in sources}
assert set(index) == {int(r["id"]) for r in matrix} == set(range(1, 102))
repo, pin = json.loads((base / "pins.json").read_text())["gln"]
previous = 100
for rank, row in enumerate(matrix, 1):
    source = index[int(row["id"])]
    assert all(row.values()) and int(row["rank"]) == rank
    score = sum(k * int(row[field]) for k, field in
                [(3, "significance"), (2, "reuse"), (2, "feasibility"), (5, "implementation")])
    assert score == int(row["score"]) <= previous
    previous = score
    path = source["module"].replace(".", "/") + ".lean"
    line = int(source["line"])
    assert row["donor"] == f"https://github.com/{repo}/blob/{pin}/{path}#L{line}"
    if len(sys.argv) == 2:
        data = (Path(sys.argv[1]) / path).read_bytes()
        blob = b"blob " + str(len(data)).encode() + b"\0" + data
        assert hashlib.sha1(blob).hexdigest() == source["git_blob"]
        assert row["mechanism"] in data.decode().splitlines()[line-1], row["id"]
print("101 rows verified" + (" including donor blobs and lines" if len(sys.argv) == 2 else ""))
