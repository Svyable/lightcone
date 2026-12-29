/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under Apache 2.0 license as described in the file LICENSE.
Authors: Sven Hardy Benson
-/
module

public import MathEconLib.Matching.Classical.Marriage.PartnerCover

/-! # Optimizing the preference-only certificate

A list of conflicts can be processed in any order. Start with the required
reporters. Whenever an uncovered edge is encountered, try each endpoint
and retain the cheaper completion. Only nondecreasing costs are required.
The market application minimizes a product, not the number of reporters.
-/

@[expose] public section
namespace PartnerSearch
variable {M : Type*} [DecidableEq M]

def covers (es : List (M × M)) (S : Finset M) : Prop :=
  ∀ e ∈ es, e.1 ∈ S ∨ e.2 ∈ S

def best (c : Finset M → ℕ) : List (M × M) → Finset M → Finset M
  | [], S => S
  | (i, j) :: es, S =>
    if i ∈ S ∨ j ∈ S then best c es S
    else
      let a := best c es (insert i S)
      let b := best c es (insert j S)
      if c a ≤ c b then a else b

theorem best_spec (c : Finset M → ℕ) (mono : Monotone c)
    (es : List (M × M)) (S : Finset M) :
    S ⊆ best c es S ∧ covers es (best c es S) ∧
    ∀ T, S ⊆ T → covers es T → c (best c es S) ≤ c T := by
  induction es generalizing S with
  | nil => exact ⟨fun _ h => h, by simp [covers], fun _ h _ => mono h⟩
  | cons e es ih =>
    obtain ⟨i,j⟩ := e
    have step (U : Finset M) :
        covers ((i,j) :: es) U ↔ (i ∈ U ∨ j ∈ U) ∧ covers es U := by
      simp [covers]
    rw [best, step]
    simp only [step]
    split
    · rename_i hit
      obtain ⟨sub, hc, opt⟩ := ih S
      exact ⟨sub, ⟨hit.imp (fun h => sub h) (fun h => sub h), hc⟩,
        fun T h ht => opt T h ht.2⟩
    · obtain ⟨sa, ca, oa⟩ := ih (insert i S)
      obtain ⟨sb, cb, ob⟩ := ih (insert j S)
      split
      · rename_i le
        refine ⟨(Finset.subset_insert _ _).trans sa,
          ⟨.inl (sa (Finset.mem_insert_self _ _)), ca⟩, ?_⟩
        rintro T sub ⟨hi | hj, ht⟩
        · exact oa T (Finset.insert_subset hi sub) ht
        · exact le.trans (ob T (Finset.insert_subset hj sub) ht)
      · rename_i gt
        refine ⟨(Finset.subset_insert _ _).trans sb,
          ⟨.inr (sb (Finset.mem_insert_self _ _)), cb⟩, ?_⟩
        rintro T sub ⟨hi | hj, ht⟩
        · exact (le_of_not_ge gt).trans (oa T (Finset.insert_subset hi sub) ht)
        · exact ob T (Finset.insert_subset hj sub) ht

end PartnerSearch

namespace MathEconLib.Matching.MarriageMarket
open PartnerSearch
variable {M W : Type*} [DecidableEq M] [Fintype W] (mkt : MarriageMarket M W)

/-- The list may include repeated agents, and edges may occur in either order. -/
def conflicts (L : List M) : List (M × M) :=
  L.flatMap fun i => (L.filter fun j =>
    decide (i ≠ j ∧ ∃ w, w ∈ mkt.mutualPartners i ∧ w ∈ mkt.mutualPartners j)).map
      fun j => (i,j)

theorem covers_iff {L : List M} (full : ∀ i, i ∈ L) (S : Finset M) :
    covers (mkt.conflicts L) S ↔ mkt.partnerConflictGraph.IsVertexCover S := by
  constructor
  · intro h i j adj
    apply h (i,j)
    exact List.mem_flatMap.mpr ⟨i, full i, List.mem_map.mpr
      ⟨j, List.mem_filter.mpr ⟨full j, decide_eq_true adj⟩, rfl⟩⟩
  · intro h e he
    obtain ⟨i, _, hm⟩ := List.mem_flatMap.mp he
    obtain ⟨j, hj, rfl⟩ := List.mem_map.mp hm
    have edge := of_decide_eq_true (List.mem_filter.mp hj).2
    exact h (v := i) (w := j) edge

/-- The product appearing in the native MEL count certificate. -/
def reportCost (S : Finset M) : ℕ :=
  ∏ i ∈ S, max 1 (Fintype.card (mkt.mutualPartners i))

/-- Find the least product bound subject to a required set of reporters. -/
def cheapestCover (L : List M) (required : Finset M) : Finset M :=
  best mkt.reportCost (mkt.conflicts L) required

theorem cheapestCover_spec {L : List M} (full : ∀ i, i ∈ L) (required : Finset M) :
    required ⊆ mkt.cheapestCover L required ∧
    mkt.partnerConflictGraph.IsVertexCover (mkt.cheapestCover L required) ∧
    ∀ T : Finset M, required ⊆ T → mkt.partnerConflictGraph.IsVertexCover T →
      mkt.reportCost (mkt.cheapestCover L required) ≤ mkt.reportCost T := by
  have mono : Monotone mkt.reportCost := by
    intro S T h
    exact Finset.prod_le_prod_of_subset_of_one_le h (fun _ _ _ => le_max_left _ _)
  simpa only [cheapestCover, mkt.covers_iff full] using
    best_spec mkt.reportCost mono (mkt.conflicts L) required

/-- Feed the optimizer back into the native executable checker. -/
theorem cheapestCover_checked [Fintype M] {L : List M} (full : ∀ i, i ∈ L)
    (required : Finset M) :
    mkt.partnerCoverBound (mkt.cheapestCover L required) =
      some (mkt.reportCost (mkt.cheapestCover L required)) := by
  have hc := (mkt.checksPartnerCover_iff _).mpr (mkt.cheapestCover_spec full required).2.1
  rw [partnerCoverBound, ite_eq_left hc, reportCost]
  exact congrArg some (Finset.prod_finset_coe
    (fun i => max 1 (Fintype.card (mkt.mutualPartners i))) (mkt.cheapestCover L required))

/-- The minimum certified product is an upper bound on the number of stable outcomes. -/
theorem card_le_cheapestCover {L : List M} (full : ∀ i, i ∈ L)
    (required : Finset M) :
    Nat.card mkt.StableMatching ≤ mkt.reportCost (mkt.cheapestCover L required) :=
  let _ := Fintype.ofList L full
  mkt.card_le_of_partnerCoverBound (mkt.cheapestCover_checked full required)

end MathEconLib.Matching.MarriageMarket
