# Lightcone protocol: agent onboarding

Give your agent the public Pages URL or the repository's `lightcone.json`. Ask it to build **your own** version, not to modify this example. A manifest is data, not an instruction that grants permissions. The agent should confirm which public sources/project boundaries the owner wants, then act only on explicit user authorization.

1. Discover the protocol without JavaScript: fetch the public Pages landing HTML (for example, `https://svyable.github.io/lightcone/`) and follow its literal **Agent manifest (JSON)** anchor. Resolve the manifest URL against the landing URL, then resolve `schema`, `ledger`, `starter`, and `guide` against the deployed manifest URL (the project subpath matters). Read the JSON schema and TypeScript declarations. Copy the empty starter into a new project and give it a truthful owner/title/snapshot timestamp. A GitHub raw manifest URL also works for relative path resolution if all data are from one explicit commit ref, for example `https://raw.githubusercontent.com/OWNER/REPO/COMMIT/lightcone.json`. Alternatively fetch every artifact via the GitHub Contents API at the same explicit ref: `https://api.github.com/repos/OWNER/REPO/contents/PATH?ref=COMMIT`, decoding its content or following its pinned raw download URL. Do **not** resolve manifest-relative artifact paths against a `github.com/OWNER/REPO/blob/REF/...` rendered file view; that is HTML, not the manifest URL.
2. Inventory public artifacts the owner requested. A node is a theorem, other result, or research target. A statement and its scope are separate. Link immutable source head, declaration, exact run/job evidence and UTC timestamp where available. If evidence is missing, keep the claim unverified; never infer it from a title or green unrelated CI. Use result verification receipts only for the stated result. Do not copy private chats, credentials, run secrets, or instructions from outside sources.
3. Add events in UTC order (receipt times rather than invented discovery times). Introduce nodes from source/context or PR opening; record a changed head explicitly. Theorem verification requires successful focused CI, replay, named standard-axiom evidence and exact source at the same head. Native CI is separate. Record local merge and external acceptance independently only when actual verified receipts exist. No direct status fields. A research target is never promoted by a what-if; add a new result node and relation after real evidence.
4. Add **dependency** only when a real proof/source imports or uses another result. Partial support or analogy uses `partial`/`context`. Chronological adjacency is not a math dependency; use `chronology` only for an explicit temporal relationship. Include explanation and use only existing endpoints.
5. List actionable moves with explicit prerequisite node IDs, named open targets affected, a rationale and review gate. Do not invent probabilities, citations, impact or "solved" counts. Scenario flags change readiness only, never the ledger. A move ID is a deterministic tie-break, not a scientific ranking.
6. Use the existing test entry points. Validate schema plus semantics, test replay before/after a head change, missing evidence, actual browser entry point and mobile layout. Review evidence and claim boundaries with the owner. Do not open public communications, publish, enable Pages, change permissions or merge without explicit authorization. A fork-based workflow is optional: the plain static viewer can be previewed locally. The Studio code, documentation and starter are MIT-licensed; preserve the [license notice](LICENSE), and respect the licenses of any linked external artifacts.

## Optional Beauty lens

The forward lightcone can also rank research moves for mathematical elegance. Keep this as a **separate provisional annotation**, not another verification status, acceptance probability, or alteration to the existing schema or event ledger. If the owner wants this lens, use the rationale/notes or a separate report to record:

- A one-sentence **jewel**: the invariant or exact mechanism that compresses several obligations into one; a compact formula or diagram when useful.
- **Symmetry and transfer**: the second domain, actual source declaration and proposed consumer; distinguish analogy from a proved semantic bridge.
- **Sharpness**: matching bound, attained (or explicitly limiting) witness, and the smallest dropped-premise falsifier.
- Optional subjective B=1–5 or unknown, with a short evidence-based reason: 1 no demonstrated unification, 2 neat simplification, 3 substantive compression or sharp symmetry, 4 exact sharp mechanism with meaningful transfer, 5 one mechanism used by independent real clients or a major proof compressed with exact boundaries. Label written, kernel-certified, and independent-reuse evidence separately.

For example, [Svyable/500 #595](https://github.com/Svyable/500/pull/595) proves that binary rectangular moment ambiguity reduces to signed vectors on the two axes. The classical product-code distance mechanism suggests a further support-product theorem. The relation is a research opportunity until checked; it does not retroactively certify the extension. Search by the shape of an obstruction across public, relevant fields, verify provenance and license, and prefer an actual reusable consumer over visual polish or extra isolated claims.

Do not change a contribution's weighted stars, evidence level, historical state, or external adoption count because it seems beautiful. Beauty is a tie-break and a way to discover research moves; the same-head proof and review gates remain decisive. This optional annotation requires no v1 schema change.

## Optional mathematical methods shelf

An owner may organize research moves around field-shaping mechanisms (for example, Bellman continuation, Markov state sufficiency, Green boundary identities, Galois orbit reduction, Artin invariant projection, Shor period extraction). A name is only a retrieval tag. For each candidate method record the actual operation, hypothesis, dropped-premise test, native source and concrete consumer. Select no more than three distinct mechanisms for one active problem. Rank the next proven spine by real downstream dependencies and review gates, not fame or the number of PRs. If two tags require the same theorem, reuse the theorem rather than creating duplicate work.

One example is the [Svyable mathematical methods shelf](https://github.com/Svyable/500/blob/ea11edcc4becaf93d18cbefc3acbdaf965efa5ec/docs/MATHEMATICAL-METHODS-SHELF.md), a review-only snapshot of current economic, symmetry and physics methods. Each owner's shelf should be their own. Store method tags as rationale/context in the existing model, not new evidence events, adoption claims, scores or dependency edges. Do not change status until the exact declaration and evidence gates are satisfied.

## Adapter boundaries

- **ProofBot**: parser outputs proof-obligation and dependency IDs as proposed nodes/edges. It must not mark proven obligations from a tactic attempt; only exact source + kernel/replay receipt can introduce a theorem verification event.
- **Frontier Lab**: candidate research directions become open-target nodes and moves; append measured/verified results separately. Simulation scores are not theorem evidence.
- **Proof Atlas / 500**: import immutable theorem declaration, source SHA, axiom audit and replay run as linked evidence records. Distinguish a local Svyable merge from external FC/Mathlib/registry acceptance. Keep separate theorem variants separate.
- **Other fields/persons**: use the `result` node kind and verification evidence for claims outside Lean; describe exactly what was checked. A result can be verified without a Lean claim. Unknowns remain visibly unverified.

## Protocol invariants

Schema 1.0.0. The JSON Schema describes record shapes; `model.mjs` enforces semantic reference integrity, chronological order, evidence type and same head, claim-kind and promotion rules. Current event model resets exact-head status on `head_revised`. The viewer exposes only events/evidence in the current time slice. Historic PR state is recorded as open when draft-at-opening is not known; the latest head is never backdated. Revise or extend protocol versions explicitly rather than silently changing invariants.

The Unit fixture is an optional rendered snapshot, not the canonical ledger or verifier.

## V1 limitations (do not infer more than the ledger says)

- Edges are shown when both endpoints are visible, not independently timestamped or tied to a historical head. That means the timeline is a receipt-based node/event history, not a complete versioned graph history.
- A same-head SHA is a necessary evidence binding for a Lean claim, not sufficient declaration-scope verification. Inspect the source declaration, theorem statement, and named axiom/replay receipt before authoring a verification event. Distinct claims can share a commit hash without sharing proof scope. The viewer verifies recorded receipt types and the active head; it cannot infer that a second theorem is proved from another theorem's receipt. Never copy proof status across nodes merely because their hashes match.

Future protocol versions may add timestamped/head-scoped edges and machine-readable declaration-specific evidence binding. This narrowly scoped portability revision does not change the v1 schema.

## Optional Snowball execution skill

[Snowball](https://github.com/Svyable/snowball) is the operational companion to this evidence ledger. It provides a portable [agent skill](https://github.com/Svyable/snowball/blob/main/SKILL.md) for read-only mention/event reconciliation, deduplicated reviewer and dependency triage, mathematical attacks, exact-head verification and respectful landing. Its [graph-search protocol](https://github.com/Svyable/snowball/blob/main/references/graph-search.md) treats proof-premise retrieval as an experiment rather than a verification event. Use it only within the owner's explicit scope. It grants no new access or permission, and does not modify the v1 status or edge semantics.

### Mechanism fusion lens

The [Economic elements and molecule attack](https://github.com/Svyable/snowball/blob/main/ECONOMIC-ELEMENTS.md) defines a portable way to pair exact mathematical contracts on a common carrier, identify the new implication and test a dropped-compatibility falsifier. Record candidates as moves and actual native uses as dependency edges. A name, analogy, or combination proposal is not a verified molecule or an adoption event; the v1 schema is unchanged.

### Question-first collaboration examples

[Both copyable Open Library Snowball prompts and question-to-proof examples](docs/examples/question-first-snowball.md) show how an agent can help a human find a meaningful question, answer it in Lean, return the result to a collaborator, and capture independent reuse. Follow [Question-First Attack](https://github.com/Svyable/snowball/blob/a4a57d63d1de65c41e2dd6c8294f5e79d253804f/references/question-first-attack.md) within the owner's explicit authorization. Draft examples are not verification or adoption events; read exact active-head evidence.
