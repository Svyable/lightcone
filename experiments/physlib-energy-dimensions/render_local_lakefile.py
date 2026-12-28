#!/usr/bin/env python3
# SPDX-License-Identifier: 0BSD
"""Render an isolated local-path Lakefile, checking exact clean Git source pins.

No cloning, downloads, package modifications, or cache writes happen here.
Send stdout to lakefile.toml in a fresh optional experiment workspace.
"""
import argparse
import json
from pathlib import Path
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--shared-packages", required=True, type=Path,
                    help="existing Lean 4.36 Mathlib/transitive package directory")
parser.add_argument("--physlib", required=True, type=Path)
parser.add_argument("--energy", required=True, type=Path)
args = parser.parse_args()

receipt = json.loads(Path(__file__).with_name("lake-resolution.json").read_text())
entries = {e["name"]: e for e in receipt["resolvedPackages"]}
paths = {
    n: (args.physlib if n == "Physlib" else
        args.energy if n == "EnergyLib" else args.shared_packages / n).resolve()
    for n in receipt["rootRequireOrder"]
}
for n, path in paths.items():
    actual = subprocess.check_output(
        ["git", "-C", str(path), "rev-parse", "HEAD"], text=True).strip()
    dirty = subprocess.check_output(
        ["git", "-C", str(path), "status", "--porcelain"], text=True).strip()
    if actual != entries[n]["gitRevision"] or dirty:
        parser.error(f"{n}: required clean exact Git checkout {entries[n]['gitRevision']}")

prefix = """# SPDX-License-Identifier: 0BSD
name = "PhyslibEnergyBridge"
defaultTargets = ["EnergyUnits"]

"""
suffix = """[[lean_lib]]
name = "EnergyUnits"
[lean_lib.leanOptions]
warningAsError = true
autoImplicit = false
relaxedAutoImplicit = false
"""
parts = [prefix]
for n, path in paths.items():
    parts.append("[[require]]\nname = " + json.dumps(n) + "\n")
    scope = entries[n]["scope"]
    if scope:
        parts.append("scope = " + json.dumps(scope) + "\n")
    parts.append("path = " + json.dumps(str(path)) + "\n\n")
parts.append(suffix)
print("".join(parts), end="")
