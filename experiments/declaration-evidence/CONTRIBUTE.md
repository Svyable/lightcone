# Contributor kit: one evidence question, two exact revisions

Start small. Choose a named theorem and one actual caller, then record the precise question you want reviewed. The included [TV recipe](recipes/mathlib-47847.json) asks whether the new finite singleton formula directly references the older restriction-add-complement theorem (and whether the existing integral identity changed). This is evidence of a compiled reference, not mathematical indispensability.

## Run a recipe

1. Prepare **two trusted, separately built, clean Git worktrees** at the full SHAs in the recipe. Use each checkout's committed dependency manifest and toolchain. Never run `lake update` on a historic receipt. The runner does not fetch, build, commit, open PRs, or write to the target worktree's tracked source. Lake may use its ordinary local build/configuration caches.
2. From this kit (Python 3.10+ and the checkout's Lake/Lean installed), run:

```sh
python3 review.py recipes/mathlib-47847.json before /path/to/base-worktree /tmp/before.json
python3 review.py recipes/mathlib-47847.json after /path/to/head-worktree /tmp/after.json
python3 diff.py --markdown /tmp/before.json /tmp/after.json
```

Use any other repository by copying a recipe and setting its module, fully qualified targets, question, exact full revisions and Lean versions. Repository labels are informational; the runner verifies the local Git HEAD and clean tracked source, not remote ownership. It expects already-built compiled artifacts and cannot attest cache freshness. It does not install arbitrary toolchains or run an untrusted recipe command. Only use trusted code and build in isolated worktrees; no public write or credential is required.

## Compatibility and review boundary

- **4.38.0-rc2:** exact structural type / reference / caller evidence and native unresolved-axiom list.
- **4.36.0:** separate adapter for the legacy axiom collector; the unresolved status is JSON null and explicitly unknown, **never interpreted as zero**. The same structural/reference fixture runs on both. Other versions reject explicitly, not guessed compatible.
- A recipe's expected toolchain must match the detected executable precisely. Different toolchains do not compare; any caller search is restricted to the named module and any missing body remains visible. No claims of definitional equality or proof correctness, no automated approval.
- [The existing MEL #1620](https://github.com/matheconlib/matheconlib/pull/1620) is the opt-in upstream proposal. This is a portable experiment, not a competing proposal. Preserve existing Mathlib name/import summaries. See [the measured reviewer comparison](REVIEWER-NOTE.md).

The opt-in workflow in this held branch has read-only GitHub contents scope, no secret inputs and non-persistent checkout credentials. It builds the exact public Mathlib refs in its own isolated runner, then exercises the same runner above. Local reproduction of only the synthetic fixture is `bash demo.sh` (use the chosen supported toolchain).
