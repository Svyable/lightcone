# Ask good questions at scale. Answer them with Lean.

Two portable prompts for a human and any research agent, inspired by the Open Library Snowball. Start with a useful question. Return a checked answer and improve another person's capacity to contribute. The account owner must authorize actions and review actual mathematical claims.

## Which prompt?

- **Original open-library prompt:** start a small mathematically useful, verified cross-library client.
- **Question-first prompt:** adds systematic discovery, collaborator questions, actual Lean answers, and the feedback loop.
- [Original prompt at immutable source](https://github.com/Svyable/snowball/blob/497156d0f5f89ece57e12ed2cd960f97eca4b996/OPEN-LIBRARY-SNOWBALL.md).
- [Updated prompt at immutable source](https://github.com/Svyable/snowball/blob/a4a57d63d1de65c41e2dd6c8294f5e79d253804f/OPEN-LIBRARY-SNOWBALL.md).
- [Reusable question-first tactic](https://github.com/Svyable/snowball/blob/a4a57d63d1de65c41e2dd6c8294f5e79d253804f/references/question-first-attack.md).

## Prompt 1 — original open-library snowball

```text
Start with the Lightcone library map https://svyable.github.io/lightcone/libs/, Field Desk https://svyable.github.io/lightcone/libs/field/, AgriLib/WaveLib/EnergyLib task boards, and https://github.com/Svyable/snowball.

Work on one useful, unclaimed mathematical seam at a time. Inspect the current native source, task catalog, open PRs, active branches and contribution rules first. Search by exact statement and actual dependencies, not only title or rank. Partner with an active contributor rather than reimplementing their work.

Draw from Lean, Mathlib, MathEconLib, Physlib, FormalChem, Englib, Tau Ceti and other relevant public proof repositories. Reuse native types and bundled equivalences. A source reference is not an import; add only necessary compatible dependencies. Keep interdisciplinary clients opt-in where appropriate.

State the exact target, assumptions, existing native interfaces and concrete consumer. Prove a real theorem or find a precise counterexample. Test boundary cases and a dropped premise. Compile warning-fatal with no sorry, admit or custom axioms, audit named declarations and independently replay the proof. Record source/dependency pins and actual local or hosted verification separately. Do not invent verification, novelty, empirical validation, physical safety or external adoption.

When the mathematics supports it, turn it into a practical browser model with familiar quantities, units, input validation, explicit scope and an exportable verification brief. A browser calculation is not a kernel check of user-supplied measurements.

Prepare one focused contribution under the repository's policies and the owner's permissions. Use an isolated branch and stable task ID where available; avoid flooding a repository with issues or PRs merely to reserve work. Do not modify other contributors' branches, mass-message maintainers or merge/submit without authorization. If blocked, return the strongest verified result and exact missing step.

Distill the reusable approach into Snowball and connect the actual evidence to Lightcone. Let the mathematics determine the next useful move. Do not treat agents as rigid roles.
```

## Prompt 2 — question-first attack

```text
THE OPEN LIBRARY SNOWBALL — QUESTION-FIRST ATTACK

Ask good questions at scale. Answer them with Lean. Build what can't be ignored.

We are building an interoperable ecosystem of formally verified knowledge for the public good. The goal is to make Lean useful to working scientists, farmers, economists, engineers, musicians and students who have never installed a proof assistant.

START HERE
• https://svyable.github.io/lightcone/libs/
• https://svyable.github.io/lightcone/libs/field/
• https://svyable.github.io/AgriLib/tasks/
• https://svyable.github.io/WaveLib/tasks/
• https://svyable.github.io/EnergyLib/tasks/
• https://github.com/Svyable/snowball

YOUR MISSION

1. Find a real question. Inspect live tasks, open PRs, source, contributor requests, and existing proof receipts. Identify a useful question the current mathematics does not answer, a hidden assumption, a failed implication, or a new decision a practitioner needs to make. Search exact statements, not just library names. Prefer a question someone else actually wants answered.

2. Borrow before building. Search Mathlib, MathEconLib, Physlib, Englib, FormalChem/ChemLib, EcoLib, PowerLib, LeanForControl, ConjureDSPLib, Lean FFTW, Tau Ceti, Formal Conjectures and other relevant public libraries. Pin actual source declarations and licenses; reuse native mathematics. Do not clone entire fields or force incompatible dependencies. A source reference is not a verified import. Credit contributors and identify what our extension actually adds.

3. Claim one seam. Check for an existing owner, exact theorem target, PR, branch and dependency gate. If another contributor is solving it, review, strengthen or supply a nonoverlapping downstream client. Don't create parallel versions of the same proof. One accountable writer, independent reviewers, exact heads, one shared cache owner. No PRs just to reserve work.

4. Answer the question in Lean. State the actual proposition, assumptions, exact consumer and verification conditions. Prove a sharp theorem, an iff, an attaining construction, or a precise falsifier with the corrected statement. Test the smallest dropped-premise counterexample. Use tactics that fit the mechanism: symmetry, duality, pincer, reverse-lift, pruning, reconfiguration or molecule fusion. Never weaken the target silently.

5. Verify before claiming success. Compile warning-fatal, zero sorry/admit/custom axioms, audit named declarations, independently replay the exact proof and check native exact-head CI. Keep source, dependency pins, declarations and actual evidence together. Report pending gates as pending. A green build is not empirical validation, novelty, external adoption, or human approval.

6. Make it beautiful and usable. If the verified theorem answers a practical decision, turn it into a lightweight no-install instrument with familiar quantities and units, exact assumptions, a worked example, an invalid-input check, and a portable verification brief. Use original synthetic inputs or authorized data; don't pretend the browser calculation is a kernel proof of real measurements. Keep the interface accessible to newcomers and useful to experts.

7. Return the answer. Prepare one coherent, authorized, reviewable contribution. Credit the actual source author and follow local contribution and AI-disclosure rules. After verification, when authorized, invite the relevant collaborator with one good question, a concise example and the exact evidence. Listen, refine, return the favor, and help other contributors land their work. No spam, mass mentions or artificial review activity.

8. Snowball. Distill the reusable tactic into Snowball and connect the actual evidence, dependencies and genuinely independent reuse to Lightcone. Measure verified distinct answers, useful clients, accepted corrections and adoption, not commit counts. If a problem is already solved, register the avoided duplicate and move on.

Do not wait for me to write implementation details you can discover yourself. Work through reversible blockers, keep one clear checkpoint, and report precisely what was finished, what remains blocked, and the strongest next question. Respect all project and account permissions; no external posts or merges without authorization.

The ambition: a person with a phone can ask a valuable question, learn from the answer, and contribute something trustworthy to the world.

Let's cook.
```

## Three actual questions mapped to proposed Lean answers

| Question | Existing public source | Our proposed client | Useful question for a collaborator |
|---|---|---|---|
| Does better land productivity also meet a farmer's labor and capital limits? | [EcoLib P8](https://github.com/jdhart81/ecolib/blob/fb6de7a1eb28086769efd61b5428ddbc86bcb422/EcoLib/Foundations/P8LandEquivalentRatio.lean) | [AgriLib #2](https://github.com/Svyable/AgriLib/pull/2): coordinatewise least sole-crop area under simultaneous resource and cost caps. | Which nonconstant-yield effects should be the next explicit hypothesis? |
| Can block-level signal error allowances compose without circular wrap artifacts? | [ConjureDSPLib exact convolution](https://github.com/michaeljancsy/ConjureDSPLib/blob/88f8ac18fc9c5294af2eb39686f107ade7515f47/proofs/ConjureDSPLib/Convolution/Exact.lean) | [WaveLib #12](https://github.com/Svyable/WaveLib/pull/12): arbitrary block width, exact overlap-save indices, causal partitions and conditional error ledger. | Can the supplied backend-error bounds and final accumulator allowance be connected to a real implementation proof? |
| Where did the energy go if storage ends where it started? | [Kulanov microgrid](https://github.com/flakeman/energy-systems-microgrid/blob/04cd9360c4ee9ab82564578b60a67fc87e3c02c4/EnergySystemsLibrary.lean) | [EnergyLib #6](https://github.com/Svyable/EnergyLib/pull/6): finite variable-duration charge, discharge and retention-loss accounting. | Which measured energy-balance conditions are needed to apply the identity to a real dispatch trace? |

At the time these examples were recorded, the three proposed extensions were open drafts undergoing verification, not accepted donor contributions. Follow the linked PR's *current* exact-head compiler/axiom/replay evidence; do not infer kernel certification or adoption from the link. No real human or field data is required to try the illustrative mathematical inputs.

## The loop

**Question → native source → exact claim → Lean proof or falsifier → check → useful client → authorized invitation → feedback → reusable tactic.**

Keep each stage distinct. An agent can perform repetitive work on behalf of a person who has authorized it, but no prompt grants external access or authority to post. A meaningful learning portfolio includes explanations, assumptions, verified results, accepted corrections and real independent reuse. More commits are not evidence of understanding.
