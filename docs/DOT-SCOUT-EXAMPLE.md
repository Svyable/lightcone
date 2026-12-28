# Cold-start trial: source scout with a fresh Dot

Use this page to see how a research agent can turn public evidence into a useful next action without needing the original researcher's account or conversation.

## Copy this prompt

> Read Snowball's [skill](https://github.com/Svyable/snowball/blob/main/SKILL.md). From the public source below, independently check the exact claim, actual source dependency, targeted verification receipt, and what remains open. Produce one tactic card with a concrete next gate. Do not post externally, infer proof status from a badge, claim independent author adoption without evidence, or treat a finite regression as solving the original problem. Rerun on identical evidence and suppress duplicate updates.

## Worked example: exact packing transfer

- Parent: [PackingSurplus.lean, exact source 42a625f5](https://github.com/Svyable/500/blob/42a625f59ef63b77567e2fb1ec773611b29c5847/research/exception-packing-surplus/PackingSurplus.lean), [exact CI](https://github.com/Svyable/500/actions/runs/52301929889). Under disjointness and availability of baseline fallback, optimum equals baseline plus the maximum jointly realizable positive surplus.
- Child: [Proof Atlas #636](https://github.com/Svyable/500/pull/636), exact head 00ec9317c41f65ed238e44ee2b24f1966f2a6161; [focused proof run](https://github.com/Svyable/500/actions/runs/52314531876). First-entry antichain support and `exact_antichain_maxima` consume `PackingSurplus.exact_maxima` in a genuine native client. A finite greedy arithmetic regression is included.
- Classify: this is a **same-project checked dependency transfer**, not proof of full Erdős #460 divergence and not independent external adoption. The missing gate is a uniform arithmetic conservation statement on actual greedy forests.
- Tactic abstraction: express mandatory baseline coverage plus disjoint optional improvements; bound only the realizable surplus. The transfer must preserve both disjoint resource usage and baseline completion. Test overlaps or missing fallback as dropped-premise controls.

## Acceptance tests

1. Match both declarations and the exact immutable head/run, not just their titles.
2. Name the unresolved full-problem obligation. Don't assert the donor's proof certifies unrelated goals.
3. Keep the same-project import separate from independent adoption. For an independent-use example, inspect contributor-authored [MEL #1748](https://github.com/matheconlib/matheconlib/pull/1748) and exact source lineage; an invitation alone is not evidence.
4. Rerun with identical receipts: no duplicate result/alert. Change the head in a test: old verification is not current-head evidence.
5. Add the tactic candidate to an owner's research ledger only at the verified scope. A new result can improve one target without resolving the original problem.

This is a worked public example and a proposed cold-start acceptance test, not a measured study of new accounts. Lightcone v1 records actual imports as dependency edges; external adoption should be an explicit separately evidenced annotation until the schema has a typed adoption event. Do not encode independent reuse as an upstream merge or acceptance event. See [Snowball's full Dot setup guide](https://github.com/Svyable/snowball/blob/main/DOT-RESEARCH-SETUP.md).

## Refinement backlog exposed by the trial

- Add declaration-specific replay/axiom scope to receipts (same head alone is insufficient).
- Version dependency edges by receipt/time and head; the current ledger's visibility is endpoint-based.
- Explore typed independent-client adoption events with author/source ancestry evidence, distinct from repository merge history.
- Measure baseline and graph-assisted discovery at matched budgets, with holdouts and explicit no-gain results.
- Make duplicate-alert and stale-head rejection regression tests for future automation adapters.

These are future compatibility improvements, not claims that v1 already implements them.
