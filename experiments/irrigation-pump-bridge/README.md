# Irrigation pump / storage bridge (opt-in)

This standalone Lake project imports three independent libraries and one shared Mathlib revision. It is intentionally separate from Lightcone's default build and does not create any dependency among the three libraries.

## Mathematical contract

For equal-duration periods with prescribed nonnegative rational withdrawals `d t` and nonnegative filter initialization `q₀`, use WaveLib's native recurrence:
$
q_{t+1}=\alpha q_t+(1-\alpha)d_t,\qquad 0\le\alpha<1.
$
Pump `q (t+1)` in period `t`. AgriLib's actual `waterBalance` becomes EnergyLib's ideal additive storage relation with volume (not electricity) as the conserved quantity. The exact prefix ledger is
$
S_k=\frac{\alpha}{1-\alpha}(q_0-q_k).
$
Free initial storage is feasible exactly when every pair of boundary samples satisfies
$
R+\frac{\alpha}{1-\alpha}(q_i-q_j)\le C.
$
For nonnegative alpha this is equivalently the attained range criterion `C ≥ R + α/(1−α)(max q−min q)`. Fixed initialization uses the existing EnergyLib criterion. A feasible tank returns to its initial volume iff the filter state returns, whenever α>0; for α=0 the net increment is zero irrespective of filter initialization.

With demands (0,2), alpha=1/2, filter initial value 4/3, pumped volumes are (2/3,4/3) and the empty tank trajectory can be (0,2/3,0). The exact minimum capacity is 2/3 at zero reserve. Total pumping stays 2, peak pumping falls from 2 to 4/3. Zero filter initialization instead creates a one-unit cumulative deficit and cannot be cyclic for any capacity or initial tank volume. AgriLib's pump energy API is linear in volume at fixed density, gravity, head and efficiency; positive constant energy-per-volume gives the same peak ratio. No hydraulics, tariff savings, empirical performance, or intersample guarantees are claimed.

## Reproduce

Run in this directory (Lean 4.36.0, with the generated lake-manifest.json):
```sh
lake exe cache get
lake build IrrigationPumpBridge
lake env lean -DwarningAsError=true IrrigationPumpBridge.lean
lake env lean -DwarningAsError=true Audit.lean
lake env leanchecker --verbose EnergyLib.Storage.PrefixCapacity
lake env leanchecker --verbose IrrigationPumpBridge
```
The committed Lake manifest pins every dependency once. The imported Energy storage source initially used the legacy non-module format; the exact held migration dep exposes the same statements and unchanged proof bodies as a Lean public module. Its parent is merged Energy main 585f02340fe1698cf24f9a85205bc6ff47aa418a. The held bridge already uses the immutable migration commit. Integrating the migration into EnergyLib main remains a separate review; no other library needs to adopt any cross-library dependency.

See [verification receipt](CHECKS.md) for the actual local build, public audits, and independent kernel replay.

## Provenance and boundaries

AgriLib: c9a9690ac1c3abdc998851524cf5875a167c35a3, `AgriLib.WaterIrrigation`; WaveLib: d28b7c228f3ec8c65e482c5456e779162ec277b0, `WaveLib.OnePole` (same OnePole/lakefile/toolchain blobs as merged 01585648cfcd1df403df8785074768a14a1a42fd); EnergyLib: 7d317968162754851bcf97e0fe983de24638e4c4, `EnergyLib.Storage.PrefixCapacity`. Shared Mathlib: fc4f59e577feb1a4956671bc04ac18aaaf8cd842. This bridge does not copy any library code. Original Lean source is [0BSD](LICENSE-0BSD); original prose is dedicated under [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode). The root Lightcone license is unchanged. Dependencies retain their own legal terms. The route uses generic additive storage math on volume, not a battery model or safety assessment.
