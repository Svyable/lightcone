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
P=MathEconLib/Matching/Classical/Marriage/PartnerCover
T=MathEconLibTest/Matching/PartnerCover
lake build "${P//\//.}" "${T//\//.}"
for module in "$P" "$T"; do
  lake env lean -DwarningAsError=true -DautoImplicit=false -Dlinter.mathlibStandardSet=true "$module.lean"
  lake env leanchecker --verbose "${module//\//.}"
done
cp "$here/CoverAudit.lean" .
lake env lean -DwarningAsError=true CoverAudit.lean|tee coveraudit.log
python3 - <<'PY'
import re
s=open('coveraudit.log').read()
ns=[l.split()[-1] for l in open('CoverAudit.lean') if l.startswith('#print')]
assert len(ns)==16 and re.findall(r"'([^']+)' (?:depends on axioms|does not depend on any axioms)",s)==ns
assert all(set(q.replace(',',' ').split())<={'Classical.choice','propext','Quot.sound'} for q in re.findall(r'axioms: \[([^\]]*)\]',s))
print('16/16 audited')
PY
cp "$here"/{Star.lean,BestCover.lean,OptAudit.lean,VerifyOpt.sh} .
export LEAN_PATH="$(lake env printenv LEAN_PATH)"
bash VerifyOpt.sh
