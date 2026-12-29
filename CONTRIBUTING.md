# Contribute to Lightcone

Lightcone is an evidence map and a collection of working instruments. Its library task boards point to real definitions, proposed proofs, reproductions and implementation work. You can contribute without Lean; a clean falsifier, documentation repair, source audit, or browser regression is valuable on its own.

[Choose a contribution](https://svyable.github.io/lightcone/libs/contribute/) · [Practitioner Field Desk](https://svyable.github.io/lightcone/libs/field/) · [Research-library cohort](https://svyable.github.io/lightcone/elements/cohort/) · [Snowball method guide](https://github.com/Svyable/snowball/blob/main/CONTRIBUTING.md)

## Pick one good task

| Destination | Actual task surface | Useful first contribution |
|---|---|---|
| Agriculture | [AgriLib tasks](https://svyable.github.io/AgriLib/tasks/) | Review a food/stock model's units and edge case; prove one proposed finite certificate. |
| Signals | [WaveLib tasks](https://svyable.github.io/WaveLib/tasks/) | Reproduce one exact arithmetic example and test a violated amplitude budget; prove a recurrence or filter property. |
| Power | [EnergyLib tasks](https://svyable.github.io/EnergyLib/tasks/) | Exercise a reserve or network calculator's boundary; verify a storage or dispatch theorem. |
| Semantic interfaces | [TokenLib contribution guide](https://svyable.github.io/TokenLib/contribute.html) | Clarify an example and falsifier; distinguish a semantic label from a tokenizer ID. |
| Repository evidence | [LibLib contribution guide](https://svyable.github.io/LibLib/contribute.html) | Validate one repository's canonical URL and exact evidence receipt, or reproduce a directory bug. |
| Research interoperability | [Lightcone research cohort](https://svyable.github.io/lightcone/elements/cohort/) | Read an actual native module and find a typed consumer, or report that the proposed bridge does not match. |
| Evidence diagnostics | [FraudLib](https://svyable.github.io/FraudLib/) | Use synthetic tables only to verify an inconsistency certificate; never infer fraud or change original records. |

The catalogues are inventories of proposed work, not exclusive reservations or promises that a task is still open. A suggested contribution can remain a useful test or negative result even when the proof itself is already under review.

## Claim first, then work

Search the owning repository's source, issues, open and closed pull requests (including drafts), and research branches by **task ID, declaration and model scope**, not just title. If a proof is already being developed, offer a counterexample, source audit, or independent review instead of starting a competing branch. Use one existing discussion where possible. For substantial work, propose your scope before making a broad change. A claim is advisory coordination, not ownership, an exclusive reservation, or authorization to publish elsewhere.

Record the destination and exact base commit, target statement or user-facing behavior, expected client, closest existing result, and one distinguishing test. If the same work is already underway, stop and coordinate. A separate checker of the original author's exact proof is legitimate; an overlapping second implementation needs a reason. Don't rename tasks to multiply contribution counts, force-push someone else's branch, or open one issue per catalogue row.

## Evidence standards

- **Model and proof:** state all hypotheses, actual declaration names, source and dependency/toolchain pins, expected use, and a sharp example or falsifier. Prefer native APIs and optional cross-library adapters; no unnecessary new core dependency.
- **Verification:** use the project's own build and tests, direct warning-fatal checking, named standard-only axiom audit (normally `propext`, `Classical.choice`, `Quot.sound`), and independent fresh kernel replay for the proof and its client. No sorry, admit or custom axiom. Link the exact run or local instructions/log; say what did not run. See [Snowball's verification checklist](https://github.com/Svyable/snowball/blob/main/references/verification.md).
- **Docs and instruments:** cite the exact theorem and model scope; specify test input, expected and observed output, and tool/browser version. Check mobile/keyboard and refusal controls when relevant. A calculator test, a numerical search, and a source-level proof are different evidence.
- **Data and provenance:** record the canonical repository, immutable revision and source link; preserve third-party licenses and scholarly credit. Don't include private conversation, credentials, personal data, or claims that a simulated result is observed reality. Disclose substantial AI assistance.
- **Status:** a proposed statement, a kernel-checked declaration, exact-head green CI, a held branch, a merge, and an independently used downstream result are all separate. A local merge is not an upstream acceptance. Cite the actual evidence, not the desired status.

## Send a reviewable contribution

For Lightcone itself, follow [README](README.md) to run the static viewer. The JSON/model checks use Node 22 and no installed packages.

```sh
node --test tests/model.test.mjs
node scripts/publish-docs.mjs --out /tmp/lightcone-contrib-site
node scripts/publish-docs.mjs --check --out /tmp/lightcone-contrib-site
LIGHTCONE_PUBLIC_ROOT=/tmp/lightcone-contrib-site node scripts/serve.mjs
```

Use a fresh empty output path on each run. Open the preview at localhost:4173, select the actual changed route, and report what you checked. If a JavaScript/CSS asset changes, keep its browser URL content-versioned when the route uses versioned assets. A green Pages job alone does not show that new controls work in a real browser.

Keep the PR small; include this review packet in your own words:

```text
Task / affected behavior:
Nearest existing work and source:
Exact difference (one example or falsifier):
Revision and files:
Commands / observed outputs (or pending checks):
Model limits, provenance, AI assistance:
Review question:
```

Volunteer a review or a negative finding if that's the best next move. The goal is a contribution that someone else can understand, reproduce and extend.
