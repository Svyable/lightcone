#!/usr/bin/env bash
# Build isolated, identically named fixture modules and compare their compiled evidence.
set -euo pipefail
cd "$(dirname "$0")"
lean --version
for side in before after; do
  (cd fixtures/"$side" && lean -DwarningAsError=true -o ReviewFixture.olean ReviewFixture.lean)
  LEAN_PATH="$PWD/fixtures/$side" lean -DwarningAsError=true --run Capture.lean "fixture-$side" "$(cat lean-toolchain)" ReviewFixture ReviewFixture.target ReviewFixture.gone ReviewFixture.added ReviewFixture.strengthened ReviewFixture.proofA ReviewFixture.proofB > "$side.json" || { cat "$side.json"; exit 1; }
done
python3 test.py before.json after.json
python3 diff.py before.json after.json > diff.json
python3 diff.py --markdown before.json after.json > diff.md
cat diff.md
