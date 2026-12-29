# Frankl equality evidence record

[Lean proof](https://github.com/Svyable/500/blob/bfb7b4b88f2c7adf43c78122f8ddd9c219ebebc1/research/frankl-residual/Frontier.lean) · [Kernel job](https://github.com/Svyable/500/actions/runs/52546096213) · [Open target](https://github.com/google-deepmind/formal-conjectures/blob/5428d8b6dacbc7b18abb878fea80989a572c3e66/FormalConjectures/Wikipedia/UnionClosed.lean)

Compare the [toggle injection](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/Combinatorics/SymmDiffClosed.lean) in anonymous constantterm/gln and the zero slices in [Christopher D. Long, Theorem 1](https://hexagonmath.org/pdf/2612.06645v1). The code is an independent refinement. The donor uses symmetric difference. Union can collapse distinct rows.

## What the kernel checks

- `extract` preserves the odd part of family size along a sequence of zero restrictions. The final nonempty face remains union closed and no frequency exceeds half.
- `collision` gives two distinct rows for each fixed union operand when the off-diagonal count exceeds a quarter.
- `boundary` checks the four-row equality case.
- `dyadic_of_local_separation` needs a balanced point with local injections on every low non-power-of-two face. The operand may vary with the second point.

## What remains open

Rule out a non-power-of-two terminal face. Either all frequencies there are strictly below half or every balanced point has a quarter-threshold violation. The first would refute Frankl directly. The second needs a new argument. Register neither as resolved. A future certificate should provide the actual face, row count, point frequencies and collision witnesses, or prove this configuration impossible.

The Atlas job builds on Mathlib. The local abbreviation agrees with the FC definition. Full FC integration and upstream adoption remain separate checks.
