# Reusable research luck: a seven-day Lightcone pilot

Inspired by [Soleio's luck framework, MIT, pinned a6c7cf65](https://github.com/soleio/luck/blob/a6c7cf6592e6600b2b015f419a8e0339b0b6d89c/luck.md). This is an original operational adaptation of its useful themes, not installation of its agent instructions, acceptance of a physical force of luck, or a new probability model. The existing [methods shelf](https://github.com/Svyable/500/blob/ea11edcc4becaf93d18cbefc3acbdaf965efa5ec/docs/MATHEMATICAL-METHODS-SHELF.md) remains the source for mechanism-level search tags.

**Goal:** increase the rate at which a verified proof creates useful, independently maintained downstream work. A higher count of speculative PRs, agent runs, or generated lemmas is not success by itself.

## Seven checks on a research move

| Test | Actual action | Evidence |
| --- | --- | --- |
| Capacity to sustain | Keep approved review/CI gates ahead of new work; one owner per exact target; stop duplicate or exhausted attempts. | Outstanding blockers, completed vs started candidates, actual check runtime when available. |
| Connection to demand | A maintainer request, known caller, or independently valuable theorem justifies priority. | Link the actual request or client source, not an inferred endorsement. |
| Easy reconstruction | Preserve native definitions and minimize imports; supply an exact theorem/module, pinned toolchain and small public-import regression. | Clean reproduction result, proof replay and no new dependency unless necessary. |
| Next use | Name one next theorem that can consume the current result; prefer core lemma to repeated application. | Actual dependency on a declaration, or clearly marked proposed consumer. |
| Circulation | Give reviewers concise evidence; respond to actionable feedback, honor existing review scope, credit donors. | Verified review, repair, merge or independently authored caller, with timestamps and head. |
| Integration | Search one distant field for the invariant and one primary-source route; prove the type/normalization bridge before generalizing. | Distinct real clients and exact shared import; record failed boundary control. |
| Timing | Check current upstream branch, exact open proof and owner, native version, competing work and dependency readiness. | Source pin, live gate, not stale badges or another duplicate PR. |

The seven checks are questions to improve decisions, not seven extra approvals or scores. A failed check suggests the smallest repair. Avoid making the checklist itself a new publication burden.

## Discovery with correlated routes

If the success events of k genuinely independent searches have probabilities p_i, then

    P(at least one succeeds) = 1 - ∏(1 - p_i).

That identity requires independence and known probabilities. Two agents reading the same source and applying the same tactic may fail together; the formula does not apply to them. Never estimate p_i from a handful of PRs or equate a stated proof with acceptance. Prefer a distinct invariant, source family, or obstruction mechanism over duplicate agents. The search goal is a verified statement, a decisive falsifier, or an exact missing interface.

## Pilot protocol

Period: Dec 27, 2026 09:00 CT through Jan 3, 2027 09:00 CT. Review at the next existing Lightcone report. Keep current scan schedules and existing proof, beauty, human-review, consent and scope gates intact.

- **Focused route:** use the ranked methods shelf to prioritize the one verified spine that unlocks the most actual clients. Protect reviewed branches and existing owners. Do not flood a maintainer with parallel proof variants.
- **Exploratory route:** use the existing wild-source scout's underused and distant source searches, at most one best distinct donor candidate per scan. Before serious build effort, run a counterexample or a type-fidelity check. No additional agent or scan quota.
- **Integration route:** require a small source adapter and a real consuming declaration; if two cases use the same lemma, share the native interface. Keep independent reuse separate from one's own stacked children.
- **Review loop:** action only the explicitly authorized repair; send reviewers only concise, accurate evidence under repository policy. Let the maintainer decide whether the abstraction is worth keeping.
- **Measurement:** use the current Lightcone event receipts and private scan ledger; this document does not alter the public schema, proof status, score rubric, or adoption counts.

## Measure, without gaming

At the first daily report use a small table with yesterday's observed counts (unknown is allowed). Record each event's exact source or review link and date, no speculative metrics.

1. Distinct source-checked donor candidates and actual independent routes tested. Deduplicate by statement, source and owner.
2. Candidate proofs or falsifiers achieving exact scope and replay gates. Count each theorem once.
3. Actual independently authored consumers, verified reviewer-provided reuse evidence, actual upstream merges; keep these three categories separate. Do not count a self-authored adapter, reviewer praise alone, local merge or registered manuscript as independent use.
4. Open actionable reviewer requests, resolved requests, and elapsed time from request to verified repair when observable. Elapsed time is not reviewer-hours or agent-hours.
5. Clean reproducibility cost (observed CI wall time or named dependency/module count), and any competing proofs avoided or replaced. Leave unknown cost and unavailable data marked unknown; never infer human time from review timestamps.
6. Candidate backlog and repeatedly failed/deferred routes; note when a stop was a successful falsification rather than wasted proof effort.

Record a pre-pilot reference from the prior seven days where the same evidence exists. Compare comparable outcomes and denominators only. There is no randomized control, and delayed merges, holidays and changing reviewer availability confound the comparison. Do not claim this method caused growth. Record the number of observed unique reviewer-requested moves used as a denominator, not a guessed probability.

**Keep / adjust / retire on Jan 3.** Keep only checks that avoided measurable duplicate work, improved a verified reproduction or repair, or produced a real consumer not identified by the prior process. If the seven-day evidence is too sparse, say so. If the extra process adds overhead without a useful decision, delete the extra gate. Never increase PR volume just to improve a counter.

## Existing signals to use as regression examples

- [MEL #1451](https://github.com/matheconlib/matheconlib/pull/1451): Bo's independently authored draft uses three merged Markov results; not yet downstream merged.
- [MEL #1433 review](https://github.com/matheconlib/matheconlib/pull/1433#pullrequestreview-6521941309): reviewer independently checked a common netting bridge to #1151 and recommends preserving the approved leaf. This is actual reuse evidence, not a request to churn approved code.
- [Atlas #608](https://github.com/Svyable/500/pull/608) → [#610](https://github.com/Svyable/500/pull/610): verified invariant-projector to arithmetic-Frobenius local-factor bridge. Both held fork drafts; neither is original full conjecture closure or upstream adoption.
- Counterexamples: a denser dependency graph can also transmit breaking changes; redundant agents can add review and maintenance cost. Higher integration or throughput is not automatically higher resilience.

Svyable's research luck is the ability to find, verify, and make the next useful mathematical step easier for someone else. Optimize real circulation, not a new label.
