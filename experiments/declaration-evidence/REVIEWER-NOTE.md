# Evidence that a declaration-name diff cannot show

**Optional reviewer aid · actual Mathlib data · not a second review policy**

Mathlib's existing [compiled declaration report on #47847](https://github.com/leanprover-community/mathlib4/pull/47847#issuecomment-8103866877) correctly identifies **+1, −0** at historical reference `28937b8d` and proposed head `268e193e`. Keep that output. The extra question is whether declarations whose names survive have changed, and what compiled evidence supports an addition.

## 1. Actual before/after, same pinned Mathlib revisions

| Declaration (namespace MeasureTheory) | Existing name report | Compiled evidence |
|---|---|---|
| `tvDist_eq_sum_abs_measureReal_singleton` | +1 | Before: not loaded. After: loaded in TotalVariation.Basic; **21 direct type constants, 208 direct body constants**, standard three axioms, **0 unresolved**. |
| `tvDist_eq_integral_abs_rnDeriv_add_singularPart` | No name change | Both loaded; same structural type key, same direct type/body references and module origin; no axiom delta, 0 unresolved on both sides. |

Three actual body references on the new result: `ENNReal.toReal_mono`, `Finset.sum_insert`, `MeasureTheory.tvDist_restrict_add_compl`, with their module origins in the JSON. Neither direct caller set changed inside the selected module; no unavailable body rows there. This is not a claim of no downstream callers elsewhere.

Additional real-use check: [#47849 candidate](https://github.com/Svyable/mathlib4/tree/4faa4f15d42db0b5739e40a8d079a1a6f51662a9) ConditionalProduct at exact `4faa4f15`: existence, first/second marginals and a.e. agreement all loaded, each with the standard three axioms and zero unresolved. This is a **single-head capture**, not a before/after comparison.

[Native builds/capture receipts and downloadable JSON/Markdown](https://github.com/Svyable/lightcone/actions/runs/52197403128): two 6,288-job TV builds, one 3,842-job coupling build, all exit 0. This is the historical CI reference, not current upstream main. Independent kernel replay was not part of this tool test.

## 2. Small reproducible controls

From this directory, with the pinned Lean toolchain and Python 3:

```sh
bash demo.sh
```

| Same-name change (compiled fixture) | Name-only result | Evidence expected and asserted by regression |
|---|---|---|
| `strengthened (n : Nat)` gains `(_h : n > 0)` | No change | Structural type key changed; reviewer inspects the new premise. |
| `target` proof changes from `proofA n` to `proofB n`, binder renamed | No change | Same type key; body dependency removed proofA, added proofB. |
| Direct reverse edge `target → proofA` becomes `target → proofB` | No change | One removed and one added body caller edge for the selected targets. |
| Comment mentions `target` | No change | No false caller edge from the comment; actual compiled caller retained. |

The fixture also tests additions/removals and rejects mismatched toolchains or incomplete target selections as comparable evidence.

## 3. What a reviewer should (and should not) infer

Structural keys ignore binder names and universe parameter spellings; they do not decide definitional equality, implication, or whether a changed theorem is stronger. Constant references can arise from elaboration or instance synthesis; they are not semantic indispensability. Direct callers are only from the named compiled module. Missing bodies and unresolved axiom traversals remain explicit; missing names are not globally proven deleted. A matching receipt is not a proof approval, source-freshness attestation, or replacement for kernel replay/human review. No review-time savings have been measured.

[MathEconLib #1620](https://github.com/matheconlib/matheconlib/pull/1620) is the existing opt-in review-tool proposal (checked at `e4b708f5`, Lean 4.36). Its Lake target, multi-module scope and receipt checking are useful; this separate Lightcone experiment tests Lean 4.38 compatibility, explicit unresolved axiom coverage, dependency module origins, and real Mathlib pins. **Do not open a competing Mathlib proposal or duplicate that MEL effort.** Reuse the established name/import report, and inspect this supplementary evidence only when the review question calls for it.
