#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
pin="$(cat "$here/revision")"
[[ "$pin" =~ ^[0-9a-f]{40}$ ]]
git init -q
git fetch --depth=1 https://github.com/Svyable/MathEconLib.git "$pin"
git checkout --detach FETCH_HEAD
test "$(git rev-parse HEAD)" = "$pin"
echo "MEL checkout $(git rev-parse HEAD)"
read -ra modules < "$here/modules"
lake exe cache get "${modules[@]}"
test "$(git -C .lake/packages/mathlib rev-parse HEAD)" = fc4f59e577feb1a4956671bc04ac18aaaf8cd842
lake build MathEconLib.Matching.Classical.Marriage.PartnerCover MathEconLibExamples.Matching.DistributiveMarriage
cp "$here"/{Forest,Markets,Audit}.lean .
mkdir -p proof-output
paths="$(lake env printenv LEAN_PATH)"
export LEAN_PATH="$PWD/proof-output:$paths"
for m in Forest Markets; do
  lean -DwarningAsError=true -o "proof-output/$m.olean" "$m.lean"
  leanchecker --verbose "$m"
done
lean -DwarningAsError=true Audit.lean | tee audit.log
python3 - <<'PY'
import re
s=open('audit.log').read()
ns=[l.split()[-1] for l in open('Audit.lean') if l.startswith('#print')]
assert ns and re.findall(r"'([^']+)' (?:depends on axioms|does not depend on any axioms)",s)==ns
assert all(set(q.replace(',',' ').split())<={'Classical.choice','propext','Quot.sound'} for q in re.findall(r'axioms: \[([^\]]*)\]',s))
print(f'{len(ns)} names audited')
PY
