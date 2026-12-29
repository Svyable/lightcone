# Elements-first source inventory

The [static inventory](index.html) is a pinned, searchable foundation for the proposed
100-molecule research program across MEL, AgriLib, EnergyLib, WaveLib and TokenLib. LibLib is directory/leaderboard infrastructure, not a research-molecule participant.
It is **not** a claim that 600 molecules have been proved. FraudLib is a separate,
lower-priority evidence project. Snowball and Lightcone organize shared method and
evidence rather than duplicating the library-level counts.

## Snapshot construction

The December 29 snapshot is derived from public immutable repository APIs:

- Reuse the existing 23 editorial MEL atoms, then inspect representative native
  declarations in the actual pinned main source. No namesake theory is asserted
  from a representative declaration.
- Read the three native task manifests; verify all 300 named seed definition
  headers against the exact Lean source blobs. Preserve the original task ID,
  statement, source module and open status. An audit of a definition is never
  evidence of the proposed theorem's closure.
- Read TokenLib's 100 proposed labels from its dictionary; separately inspect
  the actual typed semantic token and positional-weight API.
- Inspect LibLib's native exact evidence register. Discovered repositories are
  not proof declarations or elements.
- Check source receipts against observed successful workflow head metadata.
  When the upstream receipt explicitly names a source-equivalent head, use the
  actual verified workflow revision and matching proof-source blob. Preserve
  the original reported revision separately.
- Curate a small set of theorem and mechanism leaves from actual source. A source
  presence row with no matched receipt is intentionally conservative; it does
  not say the theorem is unproved elsewhere.

The refreshed data has 587 inventory rows: 300 seeded definitions and 55 other
named type/definition audits, 95 distinct named theorem receipts, 34 source-only
or editorial-source records and 103 proposed records (100 semantic labels and
three editorial mechanisms without a matched native declaration).
These counts are **not molecule counts**. Of 587 inventory rows, 550 belong to research libraries (336 definition/type audits and 77 named theorem receipts). The other 37 are verification infrastructure (19 definition/type audits and 18 named theorem receipts), shown separately and excluded from competitive research totals. Current source revision and exact proof
revision are separate keys. One older EnergyLib prefix-capacity receipt does not
match the current source blob, and one bridge workflow was inaccessible during
the metadata scan; neither is counted as a current named proof from that basis.

## Validation

Offline: `node --test docs/elements/inventory/inventory.test.mjs`.
Tests reject duplicate declarations, stale source/receipt blobs, false proof labels,
definition-based task closure and failed receipt metadata. Browser tests exercise
the published entry route, search, filters, exact links and mobile viewport.
No network request is needed to browse the catalog after loading these static files.

Opt-in public pin recheck:

```sh
node scripts/verify-elements-pins.mjs --network
node scripts/verify-elements-pins.mjs --network --runs
```

The first checks raw pinned file bytes using Git blob hashing, source header lines,
the task/label manifests and the reused MEL taxonomy. The second additionally
verifies public workflow head and conclusion metadata. Neither authenticates
issuers or independently runs Lean. A missing source or receipt fails the check;
it is not silently upgraded to a proof. Source licenses and original native
receipt links are recorded at immutable revisions.

This snapshot is authored under Lightcone's existing repository license. Source
and documentation rights remain with their respective libraries; the inventory
does not relicense third-party dependencies.

## Consumer-lock refresh

LibLib #6 merged at `19b85658b073a6f99905844583985d642839d965`. The 23 new native core declarations (11 definitions/types, 12 theorems) have source blob `4820e1606c0b933d64f4a70a7a8c0671fa9a2e6f`, identical to exact proven head `2a0acc7af76a6d900ff01e1e7e1c757cf9cf9008` with 107 named standard-axiom audits and five target-module independent replays. The 41 added audit entries include tests; synthetic test declarations do not become native elements. The actual irrigation source is checked, but compiled-use export remains unavailable. No rank, score or compiled-reuse credit is changed.

## Additive research source refresh

Native merged-source snapshots are additive: old source revision/manifest pins remain frozen, including TokenLib's founding 100 proposed labels (its current dictionary has 103, not 103 proof elements). Every new declaration must be represented by an exact source header and named audit under its immutable proof revision; the merged source blob is matched. Added 86 reusable native declarations, 29 definition/type audits and 57 theorem receipts: EnergyLib CarbonShift/HeatPump (32), AgriLib LossyRouteInventory (14), TokenLib support/interaction (40). Four concrete Energy native regression examples and all test-module/donor-only audit names are excluded from new element totals. No new proposed semantic label or seed theorem closure is inherited from a definition audit. LibLib's directory infrastructure remains separate and unchanged.
