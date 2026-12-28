<!-- SPDX-License-Identifier: CC0-1.0 -->
# AgriLib × MathEconLib: agricultural scenario-risk bridge

An isolated optional integration experiment. Neither AgriLib nor Lightcone's main package acquires a new dependency. The bridge imports the actual merged definitions on compatible, immutable dependency pins. No alternative finite-probability carrier is introduced.

## Exact results

The five AgriLib weighted-statistic definitions (mean return, return variance, expected target shortfall, strict shortage probability, and default probability) agree with native MathEconLib finite-law expectations. For a nonnegative loss, zero expectation holds **if and only if** loss vanishes on the positive-mass support of the law. Thus expected agricultural downside, target-miss probability and debt default probability vanish exactly when the corresponding threshold is covered on support. If every modeled scenario has strictly positive probability, zero downside is equivalent to universal threshold coverage; otherwise it is not.

Two illustrative scenarios with harvest amounts 6 and 0, target 5: equal probabilities yield mean 3, variance 9, expected deficit 5/2 and miss probability 1/2. A point mass on harvest 6 gives zero downside, shortage and default probabilities although the modeled zero-harvest state still violates the target. The default example supposes crop is sold at one illustrative currency unit per crop-mass unit, with scheduled debt service 5 and no other cash flows; no claim that physical harvest itself is money. This distinguishes a probabilistic certificate from a robust all-scenario promise.

These are algebraic model results with hypothetical quantities, no empirical forecast, nutrition, credit or agricultural recommendation. This extends A051/A053/A057 through actual library interoperability; the seed task status and other source files are unchanged.

## Immutable dependencies

- [AgriLib.Risk](https://github.com/Svyable/AgriLib/blob/c9a9690ac1c3abdc998851524cf5875a167c35a3/AgriLib/Risk.lean), 0BSD; exact Git blob `322ac9d15df928ac3ee02940d4bdf538d4a9c03e`.
- [MathEconLib FinDist.Basic](https://github.com/matheconlib/matheconlib/blob/c4b8d5674cfe2186e4783210e0c020e6f38fd546/MathEconLib/Probability/FinDist/Basic.lean) and [FinDist.Expect](https://github.com/matheconlib/matheconlib/blob/c4b8d5674cfe2186e4783210e0c020e6f38fd546/MathEconLib/Probability/FinDist/Expect.lean), Apache-2.0; exact blobs `36bc6d6a90286e559d55967aff466b1f803e8685` and `5ae3a165ab86b3583a4bea978e75c2b74f3325b3`.
- Lean 4.36.0 and Mathlib `fc4f59e577feb1a4956671bc04ac18aaaf8cd842` (Apache-2.0).

Original adapter code 0BSD; documentation CC0. Dependency licenses and provenance are retained; no dependency source is vendored.

## Reproduce

With the specified Lean toolchain, from this experiment:

```sh
lake update
lake exe cache get Mathlib.Basic.Real.Basic Mathlib.Algebra.Order.BigOperators.Group.Finset Mathlib.Data.Finset.Lattice.Fold Mathlib.Data.Fintype.Basic Mathlib.Analysis.Convex.StdSimplex Mathlib.Algebra.BigOperators.Expect Mathlib.Algebra.Order.Monovary Mathlib.Algebra.Order.BigOperators.Ring.Finset Mathlib.Tactic.Linarith Mathlib.Tactic.NormNum
lake build AgriculturalRiskBridge
lake env lean -DwarningAsError=true -DautoImplicit=false Audit.lean
lake env leanchecker -v AgriculturalRiskBridge
```

The actual local verification used the exact pinned Agri source, already cached native Mathlib and unchanged exact MEL FinDist dependency build, and direct Lean compilation with warnings as errors and auto-implicit disabled. This avoids unnecessary hosted CI or rebuilding a broad dependency graph. The versioned package recipe is provided for independent reproduction; a fresh Lake download/build itself has not been run. See verification.json for the specific local check receipts.
