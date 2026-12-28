# Verification receipt

The actual single Lake package resolved AgriLib, WaveLib and EnergyLib with one Mathlib pin (fc4f59e577feb1a4956671bc04ac18aaaf8cd842), Lean 4.36.0. A partial local cache was reused and completed from the official Mathlib cache; no hosted CI run was started.

The initially merged Energy PrefixCapacity source is legacy non-`module`: a module client produced the real error `cannot import non-module EnergyLib.Storage.PrefixCapacity from module`. A temporary legacy client did not complete within the bounded local wait. The published single-file migration 7d317968162754851bcf97e0fe983de24638e4c4 preserves all proof bodies and exposes the existing declarations; blob 2335cf1fb480e729c0425ddc72d1fe4774c08816. It replaces only the deprecated Real import and adds module/public exposure. Its first local build succeeded (6,371 jobs), then the actual tri-library proof compiled (18,261 jobs).

- `lake env lean -DwarningAsError=true .lake/packages/EnergyLib/EnergyLib/Storage/PrefixCapacity.lean`: exit 0.
- `lake env lean -DwarningAsError=true IrrigationPumpBridge.lean`: exit 0.
- `lake env lean -DwarningAsError=true Audit.lean`: exit 0. All 21 named declarations (16 new bridge theorems and five existing Energy endpoints) report exactly [propext, Classical.choice, Quot.sound].
- `lake env leanchecker --verbose EnergyLib.Storage.PrefixCapacity`: exit 0, printed `replaying EnergyLib.Storage.PrefixCapacity`.
- `lake env leanchecker --verbose IrrigationPumpBridge`: exit 0, printed `replaying IrrigationPumpBridge`. Separate kernel replay process completed after slow local import/replay.

These checks used the temporary migrated Energy source, then its Git blob was verified byte-identical to the published commit. The temporary file was restored and that commit checked out cleanly, the exact Lake lock was updated, all four dependency heads checked, and `lake build IrrigationPumpBridge` rerun with exit 0 (18,261 jobs). No proof bytes changed after warning-fatal source checking, audit and independent replay.

SHA256 of checked bridge source: `42b4291d463ea705454f0b6046d1c50b76bb400ea511b88567838d21b3ada8ed`

SHA256 of public Audit.lean: `c7ff23f6c06f6659898e1a7b3b16ac7e8415f30678de4726c9dca2082adc0e6e`

This is local exact-source verification with actual dependency checkout and kernel replay, not an external upstream merge, full independent prover, or hosted CI.
