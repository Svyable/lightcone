# Cooperative service allocation via replicated slots

Molecule 49: capacity-constrained voluntary service choice × the existing Gale–Shapley-style native `MarriageMarket`. A facility f with capacity q(f) has slots indexed by Fin(q(f)). The underlying allocation is Mathlib/MEL's actual partial equivalence PEquiv.

**Verified:** an exact bijection connects clients served at each facility and its occupied slots. Therefore occupancy never exceeds the facility capacity, and strict unused capacity is equivalent to a genuinely vacant slot. A facility can accept a new client exactly if it has an acceptable vacancy or a currently served lower-priority client it would prefer to replace.

Under explicit coherence assumptions (the client's preferences between different facilities agree across slot labels, and all clones of a facility share the same priority order), a projected facility block is equivalent to a native cross-facility blocking pair. Native stability is exactly:

1. Native individual rationality for both populations (the outside option is respected).
2. No cross-facility blocking based on actual capacity and priority.
3. No artificial within-facility blocking.

This is a precise projection of the native stable allocation, not a second matching implementation or a proof of general existence. There is no Hall coverage claim, stable-set invariance claim, or empirical governance assertion.

**Why the third condition matters:** The concrete two-client, capacity-two, single-facility model uses the actual native rank profile and matching. Both clients prefer slot zero; both slots give client zero higher priority. The swapped matching is individually rational, satisfies coherent facility preferences and priorities, and has no facility-level blocking pair because each client already receives the same facility. But client zero and slot zero form a genuine native blocking pair. The projected allocation alone cannot certify the artificial slot order.

The intellectual lineage is voluntary collective service provision (Elinor Ostrom, *Governing the Commons*, 1990), capacity and stable matching (Gale and Shapley, *College Admissions and the Stability of Marriage*, 1962). The verified mathematics uses the existing MEL definitions and proofs in `Marriage.Basic`, `Marriage.Preferences`, `RankPreferences` and `PEquiv`; no priority/novelty claim.

## Verification

The original draft checkpoint is superseded by this verified source. Twelve exact native main module sources compiled; one existing warning appears in the unchanged `Choice.Induced.singletonPreference` class definition (line 460), so the native closure was built under its ordinary warning policy. The new source compiled without warnings under `-DwarningAsError=true`. All 29 named audits use only standard axioms (or none). Independent target-only kernel replay passed.

See `verification.json`. No hosted CI, fresh Lake solve/build, or broad transitive fresh replay was run. Optional local package reproduction with the exact pins: `lake update && lake build CooperativeSlots && lake env lean Audit.lean`. Dependency source is not vendored; native source keeps its license. Original adapter 0BSD, original prose CC0. AI-assisted.
