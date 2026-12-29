# One allocation tests every tail threshold

[AgriLib #16](https://github.com/Svyable/AgriLib/pull/16) · [Lean](https://github.com/Svyable/AgriLib/blob/e7efaf8b9b31e550de4cd53da90cb15265eff13d/AgriLib/TailCertificate.lean) · [Tests](https://github.com/Svyable/AgriLib/blob/e7efaf8b9b31e550de4cd53da90cb15265eff13d/AgriLibTest/TailCertificate.lean) · [Snowball method](https://github.com/Svyable/Snowball/blob/c29f16ef260b8ecae92ae076aa4d6e4e9a1847b1/references/fractional-tail.md)

## A056

Given finite losses x and weights w, take any allocation with
$0\le q_i\le w_i$ and $\sum q_i=\tau>0$. The allocation yields a bound at every threshold.

$$
\frac{\sum_i q_i x_i}{\tau}\le F(t)
=t+\frac{\sum_i w_i(x_i-t)_+}{\tau}.
$$

Equality holds exactly when the allocation takes all mass above t and none below it.
The two implications impose no restriction at a tie. Each individual slack is nonnegative
by $q_i(x_i-t)\le w_i(x_i-t)_+$. Their sum vanishes exactly when each vanishes.
Given one equality witness u, a threshold t minimizes F if and only if the same allocation
passes those two implications at t. This tests every minimizer without choosing an order
for tied scenarios. The theorem assumes the witness. Construction remains open in this module.

For normalized weights and $0<\tau\le1$, proportional allocation $q_i=\tau w_i$
proves A056. Equal probability losses of 2 and 8 tonnes illustrate three boundaries.

| Tail mass | Check | Result |
|---|---|---|
| 3/4 | Take 1/4 at 2 and 1/2 at 8 | Unique threshold 2, value 6. No whole event works. |
| 1/2 | Take only the larger loss | Every threshold in [2,8] works by the criterion. |
| 2 | Evaluate at zero | 2.5 is below the mean 5. |

The first and third rows and constant-loss equality have dedicated Lean regressions.
The middle row is an implication on paper. The arithmetic oracle in Snowball checks
50,949 small allocation/threshold pairs.

## Evidence and provenance

The [uniform event estimate](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/Probability/Uniform.lean#L154)
inspired the pointwise charging step. Mathlib already has Markov's inequality
(`mul_meas_ge_le_integral_of_nonneg`). Here the finite equality cases use
`Finset.sum_eq_sum_iff_of_le` and the native AgriLib objective. This is an
independent formalization of complementary slackness for the Rockafellar–Uryasev
objective. No claim of priority. Following [LibLib's distinction](https://github.com/Svyable/LibLib/blob/91075afc2e02b334677638f996bbaa91192081aa/LibLib/ConsumerLock.lean),
record gln as context only. There is no compiled dependency on gln.

Run `bash verify.sh` with Git, Python and Lean 4.36.0 available through elan.
The clean fetch script was syntax checked. Local results used a pinned cache,
direct warning-fatal Lean invocations, named audits and leanchecker. See [receipts](receipt.txt).
CI builds all modules. Its seed audits do not substitute for the local checks on the seven new results.

## Frontier review

[matrix.tsv](matrix.tsv) and [donors.tsv](donors.tsv) join on stable ID.
Run `python3 check_matrix.py` for the offline checks. Pass a gln checkout path to check donor blobs and declaration lines too.
The [earlier survey](https://github.com/Svyable/lightcone/blob/e840c6cf6480e4e4c090815cc428129720758a26/docs/research/gln-frontier.md)
supplied the first two waves. IDs 1–50 include a replacement at 29 after rejecting
a square-class transfer to Erdős 460. Distinct integers 2 and 8 can have the same
square class. IDs 51–100 expand the search. ID 101 is a separate fractional-tail
application of the source behind 99. It leaves the strict shortage event question intact.

We rechecked the Git blobs of 767 ForMathlib files plus 14 each from AbcConjecture,
GaussianModel and Results, 110,585 lines in all. The deeper files were selected by
name for inequalities, entropy, bounds and related mechanisms. The 1,759 import
edges and 10,936 lexical headers cover only this sample. Reachability stops at
unread files. Every matrix link matched an indexed name and line. The body marker
records a nearby assignment token only. Comments, implicit context and visibility
can defeat lexical scans. Neither a header nor an import proves a claim.
See [MIT](https://math.mit.edu/~drew/gln/) separately for the challenge checks.

The score is 3 times significance plus 2 times reuse plus 2 times feasibility
(each 1–5), plus 5 times implementation stage (0 proposal, 1 draft, 2 matching
Lightcone implementation on main). These are editorial choices. Stage 2 at ID 28
records [the sensor experiment](../probes/README.md), with no WaveLib adoption implied.
Unreviewed external use earns no bonus. Native hit counts are lexical leads at the
[survey pins](pins.json). The last column repeats the search on selected Mathlib header
forms. Zero hits do not establish novelty.

* 39 and 84 already have native building blocks. Test feasibility coupling and
  label erasure before proposing additional API.
* 51 can use Mathlib's Birkhoff decomposition. Seek an actual consumer of unitary
  marginals before adding a lottery adapter.
* 70 needs commuting projections. The lines of slopes ±1/2 defeat the unrestricted bound.
* 99 needs a closed event for nonzero equality. At exactly the margin AgriLib's strict
  shortage comparison excludes the scenario.

No FC conjecture status changes follow. Prepared with OpenAI Codex assistance.
