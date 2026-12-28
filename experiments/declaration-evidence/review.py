#!/usr/bin/env python3
"""Capture named compiled evidence from one exact clean trusted Lake checkout."""
import argparse
import json
from pathlib import Path
import re
from adapter import capture, run

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("recipe")
    p.add_argument("side", choices=("before", "after"))
    p.add_argument("checkout")
    p.add_argument("output")
    args = p.parse_args()
    recipe = json.loads(Path(args.recipe).read_text())
    if recipe.get("schema") != "review-recipe/v1":
        raise SystemExit("unsupported recipe schema")
    pin = recipe[args.side]
    root = Path(args.checkout).resolve()
    revision = pin["revision"]
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise SystemExit("recipe requires a full exact commit SHA")
    if Path(run(["git", "rev-parse", "--show-toplevel"], root)).resolve() != root:
        raise SystemExit("checkout must be its Git worktree root")
    def check():
        if run(["git", "rev-parse", "HEAD"], root) != revision:
            raise RuntimeError("checkout revision does not match recipe")
        if run(["git", "status", "--porcelain", "--untracked-files=no"], root):
            raise RuntimeError("tracked source is dirty")
    output = Path(args.output).resolve()
    if output.is_relative_to(root):
        raise SystemExit("write evidence outside the target worktree")
    check()
    packet = capture(["lake", "env"], root, revision, recipe["module"], recipe["targets"],
                     expected_version=pin["lean"])
    check()
    # A matching revision and tracked tree are not proof of artifact freshness.
    packet["recipe"] = recipe["name"]
    packet["checkoutEvidence"] = "exact HEAD and clean tracked tree before/after; built artifact freshness not certified"
    output.write_text(json.dumps(packet, sort_keys=True, indent=2) + "\n")
    print([(d["name"], d["status"], d.get("axioms"), d.get("unresolved")) for d in packet["declarations"]])

if __name__ == "__main__":
    main()
