#!/usr/bin/env python3
"""Version-gated capture adapter. Never infer compatibility from a major/minor prefix."""
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
SUPPORTED = ("4.36.0", "4.38.0-rc2")

def run(command, cwd, env=None):
    result = subprocess.run(command, cwd=cwd, env=env, text=True, capture_output=True, check=False)
    if result.returncode:
        raise RuntimeError(f"command failed ({result.returncode}): {command[0]}\n{result.stdout}\n{result.stderr}")
    return result.stdout.strip()

def version(prefix, cwd, env=None):
    stdout = run([*prefix, "lean", "--version"], cwd, env)
    m = re.search(r"\bversion ([^, ]+)", stdout)
    if not m or m.group(1) not in SUPPORTED:
        raise RuntimeError(f"unsupported Lean version: {stdout}; tested adapters: {SUPPORTED}")
    return m.group(1)

def once(source, old, new):
    if source.count(old) != 1:
        raise RuntimeError("version adapter no longer matches capture source")
    return source.replace(old, new)

def source_for(v):
    src = (HERE / "Capture.lean").read_text()
    if v == "4.38.0-rc2":
        return src
    if v != "4.36.0":
        raise RuntimeError(f"unsupported Lean version: {v}")
    src = once(src, '  | .lit (.byteArrayVal b) => j "bytes" #[toJson (b.data.map UInt8.toNat)]\n', "")
    src = once(src, "collectAxiomsCore name : CoreM CollectedAxioms", "collectAxioms name : CoreM (Array Name)")
    src = once(src, '("axioms", names ax.axioms), ("unresolved", names ax.unresolved),\n    ("axiomCoverage", toJson "native-unresolved-list")',
               '("axioms", names ax), ("unresolved", Json.null),\n    ("axiomCoverage", toJson "legacy-collector-unresolved-unknown")')
    return src

def capture(prefix, cwd, revision, module, targets, env=None, expected_version=None):
    v = version(prefix, cwd, env)
    if expected_version is not None and v != expected_version:
        raise RuntimeError(f"recipe requires {expected_version}, checkout uses {v}")
    with tempfile.TemporaryDirectory(prefix="lean-review-evidence-") as tmp:
        source = Path(tmp) / "Capture.lean"
        source.write_text(source_for(v))
        raw = run([*prefix, "lean", "-DwarningAsError=true", "--run", str(source),
                   revision, v, module, *targets], cwd, env)
    packet = json.loads(raw)
    if packet["revision"] != revision or packet["toolchain"] != v or packet["module"] != module:
        raise RuntimeError("capture identity mismatch")
    return packet

if __name__ == "__main__":
    # Used by the local compiled fixture, which has no independent git revision per side.
    import sys
    revision, module, *targets = sys.argv[1:]
    print(json.dumps(capture([], Path.cwd(), revision, module, targets, os.environ.copy()),
                     sort_keys=True, indent=2))
