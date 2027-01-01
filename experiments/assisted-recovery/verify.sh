#!/usr/bin/env bash
# Standalone cross-library experiment. No changes to the two donor repositories.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
python3 "$here/rank_decoder.py" --test
python3 "$here/blind_recovery.py"
python3 "$here/feedback.py"
python3 "$here/interactive.py"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
cp "$here"/*.lean "$here"/{lakefile.toml,lake-manifest.json,lean-toolchain} .
while IFS=$'\t' read -r repo rev file digest; do
  mkdir -p "$(dirname "$file")"
  if [[ -n ${DONOR_DIR:-} ]]; then
    cp "$DONOR_DIR/$file" "$file"
  else
    curl -fsSL --retry 3 --max-time 60 "https://raw.githubusercontent.com/$repo/$rev/$file" -o "$file"
  fi
  echo "$digest  $file" | sha256sum --check -
done < "$here/donors.tsv"
if grep -nE '\b(sorry|admit|native_decide|axiom|unsafe|implemented_by|extern|csimp)\b' \
    *.lean FormalChem/Foundations/*.lean MathEconLib/Econometrics/{,Identification/}*.lean; then exit 1; fi
if [[ ${1:-} != --prepared ]]; then
  mapfile -t deps < <(find . -name '*.lean' -exec cat {} + | awk '/^(public )?import Mathlib\./ {print $NF}' | sort -u)
  lake exe cache get "${deps[@]}"
  test "$(git -C .lake/packages/mathlib rev-parse HEAD)" = fc4f59e577feb1a4956671bc04ac18aaaf8cd842
  export LEAN_PATH="$(lake env printenv LEAN_PATH)"
fi
lean --version | grep -F 'version 4.36.0,'
export LEAN_NUM_THREADS="${LEAN_NUM_THREADS:-2}"
out="$tmp/proof-build"
mkdir -p "$out"
export LEAN_PATH="$out:$LEAN_PATH"
build() {
  echo "Building $1"
  mkdir -p "$out/$(dirname "$1")"
  lean -DwarningAsError=true -R . -o "$out/$1.olean" "$1.lean"
}
mel=MathEconLib/Econometrics/Identification/RobustIdentification
chem=FormalChem/Foundations/RobustSlope
{
  build MathEconLib/Econometrics/Identification
  build "$mel"
  for name in WorstCaseRecovery OutlierRecovery RobustSpacing RobustSlope; do
    build "FormalChem/Foundations/$name"
  done
  for name in CoreAudit AssistedRecovery Examples SupportPacking CurveTests RankDecoder StateOnly Feedback Contingent Interactive ReportAudit; do
    build "$name"
  done
} | tee build.log
python3 - <<'PY'
import re
from pathlib import Path
names = set()
for path in [*Path("FormalChem").rglob("*.lean"), *Path("MathEconLib").rglob("*.lean"),
             Path("AssistedRecovery.lean"), Path("SupportPacking.lean"), Path("RankDecoder.lean"),
             Path("StateOnly.lean"), Path("Feedback.lean"), Path("Contingent.lean"),
             Path("Interactive.lean")]:
    if path.stem in {"Identification", "WorstCaseRecovery"}:
        continue
    src = path.read_text()
    ns = re.search(r"^namespace (\S+)", src, re.M)[1]
    names.update(ns+"."+n for n in re.findall(r"^theorem (\S+)", src, re.M))
rows = re.findall(r"'([^']+)' depends on axioms: \[([^\]]*)\]", Path("build.log").read_text())
assert len(names) == len(rows) == 80 and {n for n, _ in rows} == names
for n, axioms in rows:
    assert set(map(str.strip, axioms.split(","))) <= {"propext","Classical.choice","Quot.sound"}, n
print("All 80 named theorem audits passed")
PY
leanchecker --fresh -v ReportAudit
echo 'Fresh kernel replay passed'

# The original donor and all baseline objects remain untouched throughout.
# Only shadow the donor in a new LEAN_PATH for each negative control.
negative() {
  local module=$1 client=$2 symbol=$3 action=$4
  local alt="$tmp/negative-$symbol"
  mkdir -p "$alt/$(dirname "$module")"
  # Lean picks a search root for an entire top-level namespace. Keep every sibling.
  cp -R "$out/${module%%/*}/." "$alt/${module%%/*}/"
  python3 - "$module.lean" "$alt/$module.lean" "$symbol" "$action" <<'PY'
from pathlib import Path
import sys
p, dest, name, action = sys.argv[1:]
s = Path(p).read_text()
decl = "theorem "+name+" "
assert s.count(decl) == 1
if action == "hide":
    s = s.replace(decl, "private "+decl)
else:
    a = s.rindex("/--", 0, s.index(decl))
    b = s.index("\nend ", s.index(decl))
    assert s[a:b].count("theorem ") == 1
    s = s[:a]+s[b:]
Path(dest).write_text(s)
PY
  lean -DwarningAsError=true -R "$alt" -o "$alt/$module.olean" "$alt/$module.lean"
  if LEAN_PATH="$alt:$LEAN_PATH" lean -DwarningAsError=true -R . "$client.lean" >"$alt/negative.log" 2>&1; then
    echo "Unexpected success without $symbol" >&2
    exit 1
  fi
  cat "$alt/negative.log"
  grep -iE "unknown (identifier|constant).*($symbol)" "$alt/negative.log" >/dev/null
  lean -DwarningAsError=true -R . "$client.lean" >/dev/null
  echo "PASS $action $symbol, $client rejected then restored"
}
negative "$mel" AssistedRecovery exists_refined_estimator_iff_of_ordConnected hide
negative "$mel" Examples isLeast_refined_error_of_identifiedSet_eq_Icc delete
negative "$chem" Examples clean_iff_runs delete
