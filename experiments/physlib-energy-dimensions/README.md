# Physlib × EnergyLib: dimensional storage certificates

This opt-in experiment makes EnergyLib's ideal finite-storage feasibility criterion a caller of the actual Physlib dimensional-energy type, `DimEnergy`. It is intentionally separate from the dependency graphs of either library.

**Result.** Feasibility in any one unit system is equivalent to feasibility in every Physlib unit system. Both the state recurrence and capacity inequalities scale by the same strictly positive energy conversion. The native kWh conversion is an equivalence and the scalar prefix-capacity certificate therefore decides the existence of a genuine physical energy trajectory.

The existing three-period schedule `(+2, -5, +3)` kWh attains capacity 5 kWh and initial energy 3 kWh, and no smaller dimensional capacity is feasible. The theorem concerns an ideal prescribed signed-net model with neither power limits nor losses, not an engineering safety assessment.

## Source and verification

- [Original Lean adapter](EnergyUnits.lean)
- [Verification receipt](CHECKS.md)
- [Exact donor module hashes](physlib-dependencies.tsv)
- [Nine named axiom reports](axioms.log) and [independent replay log](replay.log)

The experiment was checked against exact source modules at Lean 4.36.0. No external source is copied into this repository. Physlib is Apache-2.0; original dimensional definitions credit Joseph Tooby-Smith. EnergyLib uses 0BSD. See [receipt](CHECKS.md) for exact pins and limitations.

## Optional reproducibility project

The Lake file pins the dependency versions used for the successful direct module verification. **Lake dependency resolution and the combined Lake build have not been run**. In a fresh writable checkout with dependencies available, the intended commands are:

```sh
lake update
lake exe cache get
lake build EnergyUnits
lake env lean -DwarningAsError=true EnergyUnits.lean
lake env leanchecker -v EnergyUnits
```

These are planned commands, not a second verification receipt. The historical Physlib pin is necessary for the shared Lean 4.36.0/Mathlib release; current Physlib master is not asserted compatible. EnergyLib is pinned to the held module migration, not assumed merged. No new dependency on Physlib is introduced into EnergyLib or vice versa.
