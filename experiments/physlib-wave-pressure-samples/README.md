# Physlib × WaveLib: calibrated pressure-sample energy

The signal metric `WaveLib.Metrics.sampleEnergy` is a sum of squared real samples, not a physical energy by itself. This opt-in adapter supplies a **conditional calibration model**: a rectangular-held pressure trace, known constant area and a positive specific acoustic impedance, with intensity modeled as pressure² / impedance.

The actual Physlib `DimPressure`, `DimArea` and `DimEnergy` types establish the complete dimensional calculation. Duration and specific impedance are local dimension-tagged abbreviations on Physlib's existing `Dimensionful (WithDim … ℝ)` carrier. Exact dimension algebra proves the calibrated energy has energy dimensions, and the resulting reading is identically the same physical quantity under every native unit choice.

Under nonnegative hold duration and positive impedance, a WaveLib peak certificate gives the exact upper envelope
[
E \le \frac{A\,\Delta t}{Z} N B^2.
]
The two-sample trace (1 Pa, 2 Pa), area 1 m², held for 1 s each, gives 5/2 J with impedance 2 Pa·s/m and 5/4 J with impedance 4 Pa·s/m. Lean checks both exact numerical readings. Pressure squared alone cannot fix a physical energy measurement.

The result does not claim that an arbitrary pressure trace represents a progressive acoustic wave, nor does it establish general radiated energy, a safety property, or hardware performance.

## Verified source-only experiment

[Lean adapter](PressureSamplesNarrow.lean) · [verification receipt](CHECKS.md) · [exact donor hashes](physlib-dependencies.tsv) · [axiom reports](axioms.log) · [fresh replay](replay.log).

The WaveLib dependency is the separately held **import-only migration** [60ab149b](https://github.com/Svyable/WaveLib/tree/60ab149b8f000994fbf85bd3a2528895d0dff7fc), preserving all ten definition bytes. It replaces the blanket public Mathlib import with five explicit public imports. The original WaveLib main import stalled in this resource-constrained direct check; it has not been verified for this combined client. Removing a blanket public import may affect downstream clients that accidentally relied on it. This experiment is not a full WaveLib regression check or a request to merge that migration.

The proposed Lake project pins historical Physlib and the held WaveLib migration. Actual verification was direct source compilation against the existing matched Mathlib cache; **Lake resolution and the combined Lake build have not been run**. No external donor code is vendored here and neither native library gains a new dependency.

Intended reproduction in a fresh writable checkout:
```sh
lake update
lake exe cache get
lake build PressureSamplesNarrow
lake env lean -DwarningAsError=true PressureSamplesNarrow.lean
lake env leanchecker -v PressureSamplesNarrow
```
These planned commands are not additional completed verification.
