#!/usr/bin/env bash
# SPDX-License-Identifier: 0BSD
# Run with the AgriLib Lake environment on PATH and LEAN_PATH.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
: "${AGRI_ROOT:?}" "${TOKEN_ROOT:?}" "${FRAUD_ROOT:?}" "${WAVE_ROOT:?}" "${MEL_ROOT:?}"
lean --version | grep -F 'version 4.36.0,'
build="$(mktemp -d)"
trap 'rm -rf "$build"' EXIT
cd "$build"
# Stage just eight donor files, never their compiled outputs.
while read -r repo blob file; do
  case "$repo" in
    AgriLib) src="$AGRI_ROOT" ;;
    TokenLib) src="$TOKEN_ROOT" ;;
    FraudLib) src="$FRAUD_ROOT" ;;
    WaveLib) src="$WAVE_ROOT" ;;
    MEL) src="$MEL_ROOT" ;;
    *) exit 1 ;;
  esac
  test "$(git hash-object "$src/$file")" = "$blob"
  mkdir -p "$(dirname "$file")"
  cp "$src/$file" "$file"
done < "$here/donors.tsv"
cp "$here"/*.lean .
export LEAN_PATH="$build:${LEAN_PATH:-}"
python3 "$here/falsify.py"
if grep -Enr --include='*.lean' '\b(sorry|admit|native_decide|sorryAx)\b|^[[:space:]]*axiom[[:space:]]' .; then exit 1; fi
for file in TokenLib/Semantics/ReportDecoder FraudLib/CountConsistency AgriLib/{Risk,DownsideReport,ReportSpread,ReportCover} WaveLib/Seed/DecisionCompression MathEconLib/Econometrics/Identification Harvest Rounded Sensor Controls; do
  lean -DwarningAsError=true -o "$file.olean" "$file.lean"
done
lean -DwarningAsError=true Audit.lean | tee audit.log
python3 - <<'PY'
from pathlib import Path
import re
names=[x.split()[-1] for x in Path("Audit.lean").read_text().splitlines() if x.startswith("#print axioms ")]
records=Path("audit.log").read_text().splitlines()
assert len(names)==len(set(names))==29 and len(records)==len(names)+17
for name,line in zip(names,records):
    m=re.fullmatch(r"'([^']+)' (?:depends on axioms: \[([^\]]*)\]|does not depend on any axioms)",line)
    assert m and m[1]==name and (not m[2] or set(m[2].split(", ")) <= {"propext","Classical.choice","Quot.sound"}),line
uses=records[len(names):]
assert len(set(uses))==17 and all(x.startswith("body ") for x in uses)
print("29 named standard-only audits and 17 direct proof-body references")
PY
for mod in TokenLib.Semantics.ReportDecoder FraudLib.CountConsistency AgriLib.{Risk,DownsideReport,ReportSpread,ReportCover} WaveLib.Seed.DecisionCompression MathEconLib.Econometrics.Identification Harvest Rounded Sensor Controls; do
  leanchecker --verbose "$mod"
done

# Replay the entire dependency closure of all three clients in one fresh environment.
leanchecker --fresh --verbose Controls
