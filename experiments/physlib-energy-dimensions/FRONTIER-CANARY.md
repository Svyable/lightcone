# Historical combined Lake baseline and current Physlib canary

## Verified baseline: actual mixed-package Lake build

The prior direct-Lean-only receipt on `387511e6` is now supplemented by a **genuine locally resolved Lake build** of the unchanged original adapter (blob `74fa9475`). All eleven package checkouts were exact and clean after the build. Actual official historical Physlib and held EnergyLib Git source checkouts were fetched without duplicate Mathlib downloads; all nine Mathlib/transitive source and artifact packages were reused from the established exact cache.

- `lake --keep-toolchain --no-cache update` succeeded with explicit absolute **local path overrides** and no HTTPS fetch permitted during resolution. EnergyLib lacks a committed dependency manifest; every actual transitive checkout was nevertheless independently pinned and verified. Lake reverse-require priority means list outer Physlib/EnergyLib first, then Mathlib and transitive local paths. The portable renderer reproduces the exact successful local Lakefile byte for byte. Initial wrong ordering attempted to fetch inherited Cli and was stopped by the HTTPS prohibition; reordering fixed it.
- The twelve shared direct Mathlib imports were tested with `lake --no-cache --no-build build +<modules>`: all up to date, **6,368 jobs**.
- `lake --no-cache --fail-fast build EnergyUnits`: **6,406 jobs successfully completed**, including 14 native Physlib modules, 2 native EnergyLib modules, and the original warning-fatal adapter. Nine named axiom reports, standard only.
- `lake env leanchecker -v EnergyUnits`: independent target replay, exit 0.

See [resolved lock and evidence](lake-resolution.json), [actual build log](lake-build.txt) and [replay log](lake-replay.txt). The public receipt replaces private absolute paths by portable package roles, and records the SHA256 of the actual Lake manifest and configuration. It is not a generated network-only lock file.

The original git-based Lakefile is unchanged. A fresh **clean network-only** resolution of that recipe was not performed. We did not rebuild the full Physlib or EnergyLib umbrella, run full fresh transitive kernel replay, or start hosted CI.

### Local reproduction

In an isolated working directory with the original `EnergyUnits.lean` and `lean-toolchain`, fetch exact historical Physlib `7d983883c51c3b2519026b9fff4a1d9d6bc44ad2` and EnergyLib `fb75282f4e6dfb4475e4a4faa1429d9eb987a134` source checkouts. Provide an existing exact Lean 4.36 toolchain and Mathlib cache meeting all recorded pins. From this isolated directory:

```sh
python /path/to/render_local_lakefile.py \
  --shared-packages /path/to/exact-4.36-packages \
  --physlib /path/to/historical-physlib-checkout \
  --energy /path/to/exact-energy-checkout > lakefile.toml
export MATHLIB_NO_CACHE_ON_UPDATE=1
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=protocol.https.allow GIT_CONFIG_VALUE_0=never
lake --keep-toolchain --no-cache update
lake --no-cache --no-build build +Mathlib.Tactic
lake --no-cache --fail-fast build EnergyUnits
lake env leanchecker -v EnergyUnits
```

Renderer checks exact clean git commits; it only prints metadata and never clones or edits dependencies. It will refuse source drift. Do not use a shared cache if the no-build probe signals stale imports. This procedure has historical local-path evidence, not a proof of future toolchain interoperability.

## Frontier plan: current Physlib, not yet run

Current official Physlib HEAD at the check: [f79323bc](https://github.com/leanprover-community/physlib/tree/f79323bc21514ec27a5cb6aaebcf93b1109a7286), Lean **4.37.1**, Mathlib **58f6e1abecd1dd1ec62c854c5c1d0aa266502bcf**. All nine exact Mathlib/transitive package revisions change relative to the verified 4.36.0 lock; never mix old oleans with the new environment. The full current lock is recorded in the receipt.

Of the historical bridge's 14 actual native Physlib source files, 13 have byte-identical current blobs; `Physlib/Units/WithDim/Basic.lean` adds exactly two imports (`Batteries.Linter.Basic` and `Batteries.Linter.Misc`). No theorem or definition in that file's text otherwise changed. This is promising source-level evidence but **not** proof of elaboration compatibility after Mathlib and compiler changes.

Next canary, once storage/compute are explicitly available:

1. Obtain a single isolated official Lean 4.37.1 toolchain and exact current Mathlib/transitive lock from current Physlib. Verify all Git revisions.
2. Fetch current exact Physlib source and same exact held EnergyLib source as above. Leave EnergyLib's actual 4.36 toolchain and Mathlib requirement unchanged in its own repo. The optional workspace alone declares current 4.37.1 and overrides its dependency resolution to the new exact lock for the cross-version experiment.
3. Download official cache for only the actual target imports (including the broad native EnergyLib `Mathlib.Tactic` and added Batteries lint imports). Verify available space; stop rather than duplicate a full cache.
4. Render a new isolated local configuration with all eleven exact local checkouts (current Physlib and 4.37 pins). Resolve once with no download hooks. Check no-build shared imports. Build only `EnergyUnits`, preserve warning-fatal and exact named standard-only audits. Report any actual elaboration failure, do not mutate core or upstream pins. Then independent target replay; only on success may that exact current canary be called verified.

**Resource gate:** prior full official 4.36 package+cache tree measured 7.3 GiB and toolchain 3.1 GiB; available scratch at decision ~8 GiB. A second full current install plausibly exceeds 10 GiB before work overhead. A selective target cache might still need roughly 4–6 GiB plus 3+ GiB toolchain (estimate, not measured), because the given source imports broad Mathlib.Tactic. Use separate storage or wait until prior exact-cache lanes complete and explicitly authorize cleanup. No 4.37.1 binary/cache download or installation was started.

Dependencies remain their own licenses; no native source copies in this receipt. Original prose CC0; renderer 0BSD.
