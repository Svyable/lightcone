# Opt-in native Physlib–EnergyLib energy units bridge

- Original bridge source: `EnergyUnits.lean`, SHA256 3157eac0f87c727088036d6c10580f5e09512df6da917eb06206b5a28d1b7bca.
- Physlib historical source [7d983883](https://github.com/leanprover-community/physlib/tree/7d983883c51c3b2519026b9fff4a1d9d6bc44ad2), Apache-2.0, native `DimEnergy`, `DimEnergy.joule`, `DimEnergy.kilowattHour` by Joseph Tooby-Smith. The isolated local verification's temporary dependency directory (not included here) contained the exact 14-module transitive Physlib closure, byte-verified against the upstream Git blobs. It is not an original bridge contribution or to be vendored into either library.
- [EnergyLib held module migration #2](https://github.com/Svyable/EnergyLib/pull/2) exact fb75282f4e6dfb4475e4a4faa1429d9eb987a134; `Storage/PrefixCapacity.lean` blob 2335cf1fb480e729c0425ddc72d1fe4774c08816, `Foundations/Units.lean` blob 3a8d0b371a2379c6630da0bd4c2f8faa8c745a7e. Both local source blobs verified. EnergyLib 0BSD.
- Lean 4.36.0 and shared Mathlib fc4f59e577feb1a4956671bc04ac18aaaf8cd842. This is historic-pin coexistence, not a current Physlib master compatibility statement.
- The 14 Physlib modules independently compiled locally using the shared verified Mathlib cache. Original bridge compiled with `lean -DwarningAsError=true -DautoImplicit=false -DrelaxedAutoImplicit=false -o build/EnergyUnits.olean EnergyUnits.lean` (native Lean exit 0); nine named audit reports only propext, Classical.choice, Quot.sound. Admission token scan outside comments passed.
- The planned isolated Lake manifest is supplied for reproducibility; no network fetch or Lake resolution was performed by this experiment. The actual verified path was direct compilation of the pinned dependencies under the shared cache.

## Scope

Any one unit choice is a complete feasibility certificate for the prescribed ideal signed-net storage schedule, because the actual dimensionful quantities all rescale by one strictly positive energy factor. Reading in kWh is an equivalence of physical energy values, with the factor 3,600,000 J fixed by Physlib. The native EnergyLib minimum capacity and attainability theorem is therefore a physical certificate, not merely a scalar calculation. The exact three-step schedule +2, −5, +3 kWh lifts with capacity 5 kWh and initial energy 3 kWh. No smaller dimensional capacity satisfies the actual recurrence in any unit system.

No power limits, charge efficiency, leakage, safety, stochastic or operational claims. Existing libraries and upstream branches unchanged. The isolated Lake pin does not guarantee new-master compatibility.

Fresh independent `leanchecker -v EnergyUnits` replay exited 0 (recorded in replay.log).
