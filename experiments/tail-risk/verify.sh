#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git init -q "$tmp"
cd "$tmp"
pin=e7efaf8b9b31e550de4cd53da90cb15265eff13d
git fetch --depth=1 https://github.com/Svyable/AgriLib.git "$pin"
git checkout -q --detach FETCH_HEAD
test "$(git rev-parse HEAD)" = "$pin"
test "$(git write-tree)" = 499bdada0b4b8f9fc6b78c79a2c4ff7614456065
mapfile -t mods < <(sed -nE 's/^(public )?import (Mathlib[.][[:alnum:]_.]+)$/\2/p' AgriLib/Risk.lean AgriLib{,Test}/TailCertificate.lean | sort -u)
lake exe cache get "${mods[@]}"
lake build AgriLibTest.TailCertificate
for m in AgriLib.TailCertificate AgriLibTest.TailCertificate; do
  lake env lean -DwarningAsError=true "${m//.//}.lean"
  lake env leanchecker -v "$m"
done
lake env lean -DwarningAsError=true "$here/Audit.lean" | tee report
python3 - "$here/Audit.lean" <<'PY'
import re,sys
text=open('report').read()
names=re.findall(r'^#print axioms (\S+)',open(sys.argv[1]).read(),re.M)
assert len(set(names))==7
for name in names:
    m=re.search(re.escape("'"+name+"' depends on axioms: [")+r'([^\]]*)\]',text)
    assert m and set(m[1].split(', ')) <= {'propext','Classical.choice','Quot.sound'},name
PY
lake env leanchecker --fresh AgriLibTest.TailCertificate
