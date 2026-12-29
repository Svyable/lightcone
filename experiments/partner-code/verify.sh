#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
git init -q
pin=8532720f9c94542cc0f921f96a712f0512816049
git fetch --depth=1 https://github.com/matheconlib/matheconlib.git "$pin"
git checkout --detach FETCH_HEAD
test "$(git rev-parse HEAD)" = "$pin"
cp "$here"/*.lean .
read -ra modules < "$here/mods"
lake exe cache get "${modules[@]}"
test "$(git -C .lake/packages/mathlib rev-parse HEAD)" = fc4f59e577feb1a4956671bc04ac18aaaf8cd842
lake build MathEconLib.Matching.Classical.Marriage.CountingBounds MathEconLib.Matching.Classical.Marriage.LoneWolf MathEconLibExamples.Matching.DistributiveMarriage
mkdir proof-build
export LEAN_PATH="$(lake env printenv LEAN_PATH):$PWD/proof-build"
for m in PartnerCode Sharp; do
  lean -DwarningAsError=true -o "proof-build/$m.olean" "$m.lean"
  leanchecker --verbose "$m"
done
lean -DwarningAsError=true Audit.lean | tee audit
python3 - <<'PY'
import re,pathlib
names=[s.split()[-1] for s in pathlib.Path('Audit.lean').read_text().splitlines() if s.startswith('#print axioms')]
entries=re.findall(r"'([^']+)' depends on axioms: \[([^\]]*)\]",pathlib.Path('audit').read_text())
assert len(names)==5 and [n for n,_ in entries]==names
assert all(set(a.replace(',',' ').split()) <= {'propext','Classical.choice','Quot.sound'} for _,a in entries)
PY
