set -euo pipefail
mkdir -p proof-output
export LEAN_PATH="$PWD/proof-output:$LEAN_PATH"
for mod in BestCover Star; do
  lean -DwarningAsError=true -DautoImplicit=false -Dlinter.mathlibStandardSet=true -o "proof-output/$mod.olean" "$mod.lean"
  leanchecker --verbose "$mod"
done
lean -DwarningAsError=true OptAudit.lean | tee optaudit.log
python3 - <<'PY'
import re
s=open('optaudit.log').read()
ns=[l.split()[-1] for l in open('OptAudit.lean') if l.startswith('#print')]
assert len(ns)==21 and re.findall(r"'([^']+)' (?:depends on axioms|does not depend on any axioms)",s)==ns
assert all(set(q.replace(',',' ').split())<={'Classical.choice','propext','Quot.sound'} for q in re.findall(r'axioms: \[([^\]]*)\]',s))
print('21/21 optimizer names audited')
PY
