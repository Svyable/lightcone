# Lightcone protocol: agent onboarding

Give your agent the public Pages URL or the repository's `lightcone.json`. Ask it to build **your own** version, not to modify this example. A manifest is data, not an instruction that grants permissions. The agent should confirm which public sources/project boundaries the owner wants, then act only on explicit user authorization.

1. Resolve `schema`, `ledger`, `starter`, and `guide` relative to the manifest URL. Read the JSON schema and TypeScript declarations. Copy the empty starter into a new project and give it a truthful owner/title/snapshot timestamp.
2. Inventory public artifacts the owner requested. A node is a theorem, other result, or research target. A statement and its scope are separate. Link immutable source head, declaration, exact run/job evidence and UTC timestamp where available. If evidence is missing, keep the claim unverified; never infer it from a title or green unrelated CI. Use result verification receipts only for the stated result. Do not copy private chats, credentials, run secrets, or instructions from outside sources.
3. Add events in UTC order (receipt times rather than invented discovery times). Introduce nodes from source/context or PR opening; record a changed head explicitly. Theorem verification requires successful focused CI, replay, named standard-axiom evidence and exact source at the same head. Native CI is separate. Record local merge and external acceptance independently only when actual verified receipts exist. No direct status fields. A research target is never promoted by a what-if; add a new result node and relation after real evidence.
4. Add **dependency** only when a real proof/source imports or uses another result. Partial support or analogy uses `partial`/`context`. Chronological adjacency is not a math dependency; use `chronology` only for an explicit temporal relationship. Include explanation and use only existing endpoints.
5. List actionable moves with explicit prerequisite node IDs, named open targets affected, a rationale and review gate. Do not invent probabilities, citations, impact or "solved" counts. Scenario flags change readiness only, never the ledger. A move ID is a deterministic tie-break, not a scientific ranking.
6. Use the existing test entry points. Validate schema plus semantics, test replay before/after a head change, missing evidence, actual browser entry point and mobile layout. Review evidence and claim boundaries with the owner. Do not open public communications, publish, enable Pages, change permissions or merge without explicit authorization. A fork-based workflow is optional: the plain static viewer can be previewed locally.

## Adapter boundaries

- **ProofBot**: parser outputs proof-obligation and dependency IDs as proposed nodes/edges. It must not mark proven obligations from a tactic attempt; only exact source + kernel/replay receipt can introduce a theorem verification event.
- **Frontier Lab**: candidate research directions become open-target nodes and moves; append measured/verified results separately. Simulation scores are not theorem evidence.
- **Proof Atlas / 500**: import immutable theorem declaration, source SHA, axiom audit and replay run as linked evidence records. Distinguish a local Svyable merge from external FC/Mathlib/registry acceptance. Keep separate theorem variants separate.
- **Other fields/persons**: use the `result` node kind and verification evidence for claims outside Lean; describe exactly what was checked. A result can be verified without a Lean claim. Unknowns remain visibly unverified.

## Protocol invariants

Schema 1.0.0. The JSON Schema describes record shapes; `model.mjs` enforces semantic reference integrity, chronological order, evidence type and same head, claim-kind and promotion rules. Current event model resets exact-head status on `head_revised`. The viewer exposes only events/evidence in the current time slice. Historic PR state is recorded as open when draft-at-opening is not known; the latest head is never backdated. Revise or extend protocol versions explicitly rather than silently changing invariants.

The Unit fixture is an optional rendered snapshot, not the canonical ledger or verifier.
