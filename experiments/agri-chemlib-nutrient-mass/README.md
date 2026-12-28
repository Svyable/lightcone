<!-- SPDX-License-Identifier: CC0-1.0 -->
# AgriLib × Chemlib: exact open-system nutrient inventory

This isolated optional adapter uses the actual merged AgriLib scalar nutrient balance and the native Chemlib species-change and conservation interface. It does not add a dependency to any library's main package and does not introduce a competing conservation structure. FormalChem 0.10.0 uses the pinned Chemlib v0.33.1 dependency; we import the narrow Chemlib modules rather than all FormalChem.

## The mechanism

Let a compartment state be a vector of quantities of the same conserved nutrient, with appropriate nonnegative conversion weights (w). Chemlib supplies the signed internal change `change m v` from a native stoichiometric system. For explicit external import, export and leaching vectors,

```
closing = opening + change m v + imports - exports - leached
```

When `w` is in the native conservation subspace, `dotProduct w (change m v) = 0`. Thus the weighted actual update is exactly AgriLib's `nutrientBalance` with the internal/mineralization contribution set to zero:

```
weightedClosing - weightedOpening
  = weightedImports - weightedExports - weightedLeached
```

Internal transformations already included in the native change cannot be counted a second time as external mineralization. The trace theorem telescopes this identity over any finite sequence satisfying the actual update relation. Nonnegative weights and actual nonnegative state imply nonnegative inventory; strictly positive weights are required for zero total to exclude hidden positive inventory in every compartment.

This is algebraic accounting, not a proof of chemical feasibility, soil biology, attainable transfer rates, agronomic response, or valid empirical coefficients. The compartment state, units, external flows and the conservation premise must be justified in an application. No operational chemical process is specified.

## Exact illustrative control

Two abstract cells each hold a single species of conserved nutrient in equal units. The opening vector is (2,0), and one unit transfers internally from cell 0 to cell 1 with native signed integer column (−1,+1). The checked closed state is (1,1), total 2. Removing half a unit externally from the receiving cell yields (1,1/2), total 3/2. Internal conservation is intact; a claim of closed total 2 would omit a real ledger term. The signed vector (1,−1) gives zero weighted sum despite nonzero inventory, illustrating why nonnegativity matters.

## Immutable native dependencies

- [AgriLib.SoilCrops](https://github.com/Svyable/AgriLib/blob/c9a9690ac1c3abdc998851524cf5875a167c35a3/AgriLib/SoilCrops.lean), 0BSD, exact source Git blob `0362a7ab708ef49d1b1ef0d833063eff59f68305`.
- [Chemlib Stoichiometry](https://github.com/FormalChem/chemlib/blob/7bf6c287fbfe9ef87839f99b2bacd54941943cee/Chemlib/Foundations/Stoichiometry.lean) and [StoichiometricSystemClass](https://github.com/FormalChem/chemlib/blob/7bf6c287fbfe9ef87839f99b2bacd54941943cee/Chemlib/Foundations/StoichiometricSystemClass.lean), Apache-2.0, exact blobs `de44a7f5f80416ef451ffaa68bab2154b3b01281` and `c277b25ea5829b6c699ab99086a87879208c182f`. FormalChem's [dependency configuration](https://github.com/FormalChem/FormalChem/blob/1a355a93e469f271d230b3289f8fc8bc3443cdbe/lakefile.toml) pins this Chemlib release.
- Lean 4.36.0 and Mathlib `fc4f59e577feb1a4956671bc04ac18aaaf8cd842` (Apache-2.0), shared by both native libraries.

Original adapter code 0BSD; original prose CC0. Dependency licenses and provenance are retained. No dependency source is copied into this experiment.

## Reproduce locally

From this isolated experiment with its pinned Lean toolchain:

```sh
lake update
lake exe cache get Mathlib.Basic.Real.Basic Mathlib.Algebra.Order.BigOperators.Group.Finset Mathlib.Data.Matrix.ColumnRowPartitioned Mathlib.LinearAlgebra.Matrix.Rank Mathlib.Analysis.Calculus.Deriv.Mul Mathlib.Analysis.Calculus.MeanValue Mathlib.Topology.Algebra.Module.ModuleTopology Mathlib.Data.Finset.Lattice.Fold Mathlib.Data.Fintype.Basic Mathlib.Tactic.Linarith Mathlib.Tactic.NormNum Mathlib.Tactic.Ring
lake build NutrientMassBridge
lake env lean -DwarningAsError=true -DautoImplicit=false Audit.lean
lake env leanchecker -v NutrientMassBridge
```

Actual local verification compiled the exact native Chemlib Stoichiometry and StoichiometricSystemClass, AgriLib.SoilCrops and this adapter directly with warnings as errors, without building either entire library. Named declaration axioms and independent native/adapter kernel replays passed. The standalone package recipe is provided for reproduction; a fresh Lake build of that recipe, hosted CI and full transitive `--fresh` replay were not run. See [verification.json](verification.json).
