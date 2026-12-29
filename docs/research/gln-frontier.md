# GLn source audit and the A053 application

This research note records a source survey and one separately checked application. It makes no change to the verification ledger.

## Scope

At [constantterm/gln 9924a35](https://github.com/constantterm/gln/tree/9924a353b78b2920c20fdf585ae0e302d6206451) the audit read all 767 Lean files under ForMathlib plus 14 selected files in each of GaussianModel, AbcConjecture and Results. The sampled files were checked against Git blob IDs. Import edges are module-level. No donor build was run. [MIT tracks independent verification](https://math.mit.edu/~drew/gln/) of the author's challenge separately.

The [ranked matrix](gln-matrix.tsv) gives each proposal a donor line, application, proof obligation, boundary test and suggested declaration. A suffix match flags possible overlap. Zero hits cannot establish novelty, especially for aliases and generated additive lemmas. Scores are editorial priorities, calculated as three times significance plus twice reuse plus twice feasibility, with five points for an actual draft. A draft is distinct from downstream adoption.

## One checked application

[AgriLib #15](https://github.com/Svyable/AgriLib/pull/15) uses native weighted downside exposure. Pairing labels with a below-target flag refines their fibres. In each fibre b the pooled estimate discards exactly min(D_b,U_b), where D_b and U_b are weighted deficit and surplus. The flag eliminates cancellation at the specified target. Equal weights on 0 and 4 at target 2 give 1 before pooling, 0 after pooling and 1 after refinement.

[Source](https://github.com/Svyable/AgriLib/blob/c06aae5b3f1458f086483887fc88c982abc79173/AgriLib/DownsideReport.lean) and [examples](https://github.com/Svyable/AgriLib/blob/c06aae5b3f1458f086483887fc88c982abc79173/AgriLibTest/DownsideReport.lean) passed local warning-fatal builds and module replay. Fresh replay of the test import closure passed. Seven named theorem checks used only standard axioms. [CI run for the draft](https://github.com/Svyable/AgriLib/actions/runs/52545663483).

The conceptual sources are gln's ker_pair and FibreResampling. The actual grouping dependency is Mathlib's Finset.sum_fiberwise. No donor theorem was imported. This distinction matters for every future ledger edge.

## Reasons to hold a port

- The square-class filter in ForMathlib/Combinatorics/SymmDiffClosed.lean requires closure and distinct classes. Neither follows merely from the greedy blocker definition in Erdős #460. The values 2 and 8 already represent the same square class.
- The star-algebra spectral sum exchange requires the test function to vanish at zero. A constant test on rectangular factors counts different dimensions.
- The CAT projection inequality needs commuting restrictions. Nearly parallel lines through the origin give small individual errors for a point near both, while the intersection can be far away.
- A positive-part payoff under a signal is a candidate for MathEconLib.Probability.FinDist. First compare native conditional expectation and support semantics, including null reports, before proposing any upstream interface.

## Follow-up on universal reports

[AgriLib #15 at bd7d153](https://github.com/Svyable/AgriLib/blob/bd7d153609b9fdf970557def7aa4934caa6c34b2/AgriLib/DownsideReport.lean) gives an exact label count for any target interval of positive width. Within each positive-weight report cell, the clipped yield must be constant. Sending that clipped yield achieves the minimum number of used labels. Weighted net deficits still require cell weights and weighted yield sums. A code alone cannot reconstruct those totals.

The source link is conceptual. The new Lean proof combines AgriLib cancellation with Mathlib finite sums and image cardinality. It imports no gln module. A useful regression checks the endpoints of [0,4] and its midpoint on the same pooled report. Equal weights on yields 0 and 4 pass both endpoints and lose one unit at 2.

Before promoting a survey row, check for stronger merged work. [Lightcone #34](https://github.com/Svyable/lightcone/pull/34) already treats the affine sensor case including installed readings. [LibLib #29](https://github.com/Svyable/LibLib/pull/29) identifies the observation information needed for future promotion queries. Keep proof revisions, merge evidence and downstream use in separate fields.

## A053 · Robust error for one report

[AgriLib.Risk.report_spread_iff](https://github.com/Svyable/AgriLib/blob/513ea93e4a279fbca2b6036d8bca17eb53d57dc7/AgriLib/ReportSpread.lean) extends the interval test to a uniform additive error over all real targets and all nonnegative weights. For unit mass, the worst error is one quarter of the largest within-label spread on a nonempty scenario set. Grouping yields 0 and 4 loses one unit at the midpoint with equal weights. Isolating the endpoints of the full sample still fails if an interior label groups 1 and 3, which alone can lose half a unit.

Keep a separate record for the donor partition idea, the imported AgriLib cancellation identity and the two-point lower-bound witness. The proof uses no Langlands assumption. For the next client, ask how many labels enforce error ε. On sorted real yields, test a greedy cover by intervals of width 4ε against a packing of points more than 4ε apart. Recheck the argument before imposing forbidden pairings or label costs.
