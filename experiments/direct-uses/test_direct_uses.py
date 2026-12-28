"""Optional Lean integration test. Run under lake env from a project with ImportGraph."""

import json
import os
from pathlib import Path
import subprocess

import unittest
from tempfile import TemporaryDirectory

DUMPER = Path(__file__).resolve().parents[2] / "scripts/pr_summary/dumpReasonableDecls.lean"


@unittest.skipUnless(os.environ.get("TEST_LEAN_DUMP") == "1",
                     "needs a built Lean project with ImportGraph")
class TestDirectUses(unittest.TestCase):
    def test_direct_uses(self) -> None:
        with TemporaryDirectory() as work:
            check_direct_uses(Path(work))


def check_direct_uses(tmp_path: Path) -> None:
    source = tmp_path / "UsageProbe.lean"
    source.write_text("""module
public section
namespace UsageProbe
def Goal : Prop := True
def bodyOnly : Prop := Goal
theorem typeOnly : Goal := True.intro
def Other.Goal : Prop := True
-- Goal in a comment is not a direct reference.
def other : Prop := Other.Goal
private def hidden : Prop := Goal
end UsageProbe
""", encoding="utf-8")
    env = os.environ.copy()
    env["LEAN_PATH"] = str(tmp_path) + os.pathsep + env.get("LEAN_PATH", "")
    subprocess.run(["lean", "-R", str(tmp_path), "-o", str(source.with_suffix(".olean")),
                    str(source)], check=True, env=env)
    output = tmp_path / "uses.jsonl"
    cmd = ["lean", "--run", str(DUMPER), "--uses-of"]
    target = "UsageProbe.Goal"
    subprocess.run([*cmd, target, str(output), "UsageProbe"], check=True, env=env)
    rows = [json.loads(line) for line in output.read_text(encoding="utf-8").split("\n") if line]
    assert rows == [
        {"target": target, "caller": "UsageProbe.bodyOnly", "type": False, "body": True},
        {"target": target, "caller": "UsageProbe.typeOnly", "type": True, "body": False},
    ]
    missing = tmp_path / "missing.jsonl"
    result = subprocess.run([*cmd, "UsageProbe.unknown", str(missing), "UsageProbe"],
                            env=env, capture_output=True, text=True)
    assert result.returncode != 0
    assert "unknown or out-of-scope" in result.stderr
    assert not missing.exists()
