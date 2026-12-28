# Compiled declaration evidence (experimental, held)

Optional tool for reviewing exact revisions; complements Mathlib's text-based
declaration diff ([#26878](https://github.com/leanprover-community/mathlib4/pull/26878))
and meta-status extension ([#44414](https://github.com/leanprover-community/mathlib4/pull/44414)).
No replacement of these tools, kernel checking, human review or proof-integrity gates.

From a clean built Lake checkout of the revision being examined, with Lean
v4.38.0-rc2, invoke:

```sh
lake env lean --run /path/to/Capture.lean "$(git rev-parse HEAD)" "$(cat lean-toolchain)" Module.Name Fully.Qualified.theorem > capture.json
python3 /path/to/diff.py before.json after.json
python3 /path/to/diff.py --markdown before.json after.json
```

Capture checks compiled imported declarations using private data when available.
Type key ignores binder names and metadata, keeps de Bruijn structure, universe
parameter order and binder kinds. It is not a definitional-equality or
implication test. Constant lists are direct occurrences, not transitive usage,
and their module origins are recorded. Axes of evidence remain separate:
types, bodies, transitive axioms and unresolved axiom dependencies. Null body
means unavailable or no body (not an empty proof dependency list). Reverse edges
are only direct references from declarations in the named imported module, not
all downstream users. Missing declarations are not loaded in that environment,
not globally proven deleted. Different schema, module or toolchain does not
compare. Git SHA/toolchain are labels supplied by the CLI; the pinned workflow
checks the actual checkout and uses its toolchain. Reports are not signatures.

The fixture checks actual compiled modules including binder renaming, type
change, proof substitution, addition/removal, mention vs caller, and missing
or mismatched evidence. The real native Mathlib trial compares #47847's
historical base 28937b8d against exact head 268e193e; this is not the current
main tip. The workflow builds just the named module, not all Mathlib; no CI
status or independent replay is claimed until observed. All external actions
are out of scope. No automatic approval.

Reviewer-facing comparison: [REVIEWER-NOTE.md](REVIEWER-NOTE.md). Reproduce the compiled fixture with `bash demo.sh`.

Portable pinned recipe runner: [CONTRIBUTE.md](CONTRIBUTE.md).
