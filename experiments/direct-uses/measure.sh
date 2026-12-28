#!/usr/bin/env bash
set -euo pipefail
tool=../ci-tools/scripts/pr_summary/dumpReasonableDecls.lean
mkdir -p measurements
git rev-parse HEAD > measurements/mathlib.sha
lean --version > measurements/lean.txt
cp "$tool" original.lean
git -C ../ci-tools apply ../experiments/direct-uses/MathlibDirectUses.patch
run() {
  local label=$1 script=$2
  shift 2
  /usr/bin/time -f 'elapsed=%e rss_kib=%M' -o "measurements/$label.time" \
    lake env lean --run "$script" --out-dir "$label" --out "$label/names.txt" "$@" Mathlib
  cat "measurements/$label.time"
}
run baseline original.lean
run patched "$tool" --uses-of MonovaryOn.symm measurements/uses.jsonl
for f in names.txt api.jsonl imports.json; do
  cmp "baseline/$f" "patched/$f"
  sha256sum "baseline/$f" | tee -a measurements/hashes
done
python3 - <<'PY' | tee measurements/result.txt
import json
from pathlib import Path
rows=list(map(json.loads,open("measurements/uses.jsonl")))
names=[r['caller'] for r in rows]
assert names == sorted(set(names)) and len(names)>0
assert all(r['target']=='MonovaryOn.symm' and (r['type'] or r['body']) for r in rows)
print("declarations",sum(1 for _ in open('baseline/names.txt')))
print("modules",sum('mod' in json.loads(line) for line in open('baseline/api.jsonl')))
print("callers",len(rows),"type",sum(r['type'] for r in rows),"body",sum(bool(r['body']) for r in rows))
print('identical names, API, imports')
PY
cat measurements/uses.jsonl | head -10 || true
