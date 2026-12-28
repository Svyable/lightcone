/-
Copyright (c) 2026 Sven Hardy Benson.
SPDX-License-Identifier: 0BSD
-/
module

public import MathEconLibExamples.GameTheory.EdmondsMarginalOrders
public import Mathlib.Combinatorics.Hall.Finite
public import Mathlib.Data.Fintype.Powerset
import Mathlib.Tactic

/-!
# Shapley capacity entitlements and exact universally accessible slot repair

Neighbourhood coverage counts accessible resources, not maximum matching rank.
The native Shapley/Edmonds submodular capacity theorem controls coalition
entitlements; Hall's theorem converts coalition deficits into actual additional
distinct service slots. No claims about stable assignment or empirical fairness.
-/

@[expose] public noncomputable section

namespace FairHall

open Finset MathEconLib.Probability
open MathEconLib.Examples.MarginalOrders MathEconLib.Examples.EdmondsMarginalOrders

variable {I B : Type*} [Fintype I] [DecidableEq I] [DecidableEq B]

/-- The capacity game counts distinct slots accessible to at least one group member. -/
def coverage (N : I → Finset B) (S : Finset I) : ℝ :=
  (S.biUnion N).card

omit [Fintype I] [DecidableEq I] in
theorem coverage_empty (N : I → Finset B) : coverage N ∅ = 0 := by
  simp [coverage]

omit [Fintype I] in
theorem coverage_submodular (N : I → Finset B) (S T : Finset I) :
    coverage N (S ∪ T) + coverage N (S ∩ T) ≤ coverage N S + coverage N T := by
  have hi : (S ∩ T).biUnion N ⊆ S.biUnion N ∩ T.biUnion N := by
    intro b hb
    obtain ⟨i,hi,hb'⟩ := mem_biUnion.mp hb
    exact mem_inter.mpr ⟨mem_biUnion.mpr ⟨i,(mem_inter.mp hi).1,hb'⟩,
      mem_biUnion.mpr ⟨i,(mem_inter.mp hi).2,hb'⟩⟩
  unfold coverage
  rw [union_biUnion]
  exact_mod_cast (Nat.add_le_add_left (card_le_card hi) ((S.biUnion N) ∪ (T.biUnion N)).card).trans_eq
    (card_union_add_card_inter _ _)

/-- The native Shapley/Edmonds bridge gives a real coalition upper bound on
capacity entitlements for any arrival lottery, including uniform Shapley. -/
theorem coalition_entitlement_le (N : I → Finset B) (d : FinDist (OrderOf I))
    (S : Finset I) :
    ∑ i ∈ S, expectedMarginal (coverage N) d i ≤ coverage N S :=
  (expectedMarginal_mem_base (coverage N) (coverage_empty N)
    (coverage_submodular N) d).1 S

/-- The maximum Hall deficit is the number of universally accessible additional
slots needed before service to every client becomes possible. -/
def requiredExtra (N : I → Finset B) : ℕ :=
  (univ : Finset (Finset I)).sup (fun S ↦ S.card - (S.biUnion N).card)

def leftSlot (k : ℕ) : B ↪ B ⊕ Fin k :=
  ⟨Sum.inl, fun _ _ h ↦ Sum.inl.inj h⟩

def rightSlot (k : ℕ) : Fin k ↪ B ⊕ Fin k :=
  ⟨Sum.inr, fun _ _ h ↦ Sum.inr.inj h⟩

omit [Fintype I] [DecidableEq I] [DecidableEq B] in
@[local simp] private theorem leftSlot_apply (k : ℕ) (b : B) :
    leftSlot k b = Sum.inl b := rfl

omit [Fintype I] [DecidableEq I] [DecidableEq B] in
@[local simp] private theorem rightSlot_apply (k : ℕ) (z : Fin k) :
    (rightSlot k : Fin k ↪ B ⊕ Fin k) z = Sum.inr z := rfl

/-- Every client can use the new universal slots, as well as its old menu. -/
def extendedMenu (N : I → Finset B) (k : ℕ) (i : I) : Finset (B ⊕ Fin k) :=
  (N i).map (leftSlot k) ∪ univ.map (rightSlot k)

omit [Fintype I] [DecidableEq I] in
/-- Every nonempty coalition gains exactly k distinct new accessible slots. -/
theorem extended_union (N : I → Finset B) (k : ℕ) {S : Finset I}
    (hS : S.Nonempty) :
    S.biUnion (extendedMenu N k) =
      (S.biUnion N).map (leftSlot k) ∪ univ.map (rightSlot k) := by
  ext b
  rcases b with b | b
  · simp [extendedMenu, mem_biUnion]
  · simp [extendedMenu, mem_biUnion]
    exact hS

omit [Fintype I] [DecidableEq I] in
theorem extended_card (N : I → Finset B) (k : ℕ) {S : Finset I}
    (hS : S.Nonempty) :
    (S.biUnion (extendedMenu N k)).card = (S.biUnion N).card + k := by
  rw [extended_union N k hS, card_union_of_disjoint]
  · simp
  · rw [disjoint_left]
    intro a ha hb
    obtain ⟨b,_,rfl⟩ := mem_map.mp ha
    obtain ⟨z,_,hz⟩ := mem_map.mp hb
    change Sum.inr z = Sum.inl b at hz
    cases hz

omit [DecidableEq I] in
/-- Physical repair is exactly the largest coalitional cardinality deficit,
using Mathlib's actual finite Hall existence equivalence. -/
theorem extension_iff (N : I → Finset B) (k : ℕ) :
    (∃ f : I → B ⊕ Fin k, Function.Injective f ∧ ∀ i, f i ∈ extendedMenu N k i) ↔
      requiredExtra N ≤ k := by
  rw [← all_card_le_biUnion_card_iff_existsInjective']
  unfold requiredExtra
  rw [Finset.sup_le_iff]
  simp only [mem_univ, true_implies]
  constructor
  · intro h S
    rcases S.eq_empty_or_nonempty with rfl | hs
    · simp
    · have he := h S
      rw [extended_card N k hs] at he
      omega
  · intro h S
    rcases S.eq_empty_or_nonempty with rfl | hs
    · simp
    · rw [extended_card N k hs]
      have he := h S
      omega

/-- A coalition deficit is at most the sum of positive singleton entitlement
shortfalls in that coalition. -/
theorem coalition_deficit_bound (N : I → Finset B) (d : FinDist (OrderOf I))
    (S : Finset I) :
    ((S.card - (S.biUnion N).card : ℕ) : ℝ) ≤
      ∑ i ∈ S, max 0 (1 - expectedMarginal (coverage N) d i) := by
  have hcap := coalition_entitlement_le N d S
  have hshort := sum_le_sum (s := S) (fun i _ ↦
    le_max_right 0 (1 - expectedMarginal (coverage N) d i))
  rw [sum_sub_distrib] at hshort
  simp only [sum_const, nsmul_eq_mul, mul_one] at hshort
  by_cases h : (S.biUnion N).card ≤ S.card
  · rw [Nat.cast_sub h]
    change ∑ i ∈ S, expectedMarginal (coverage N) d i ≤ ((S.biUnion N).card : ℝ) at hcap
    linarith only [hcap, hshort]
  · have hz : S.card - (S.biUnion N).card = 0 := Nat.sub_eq_zero_of_le (by omega)
    rw [hz, Nat.cast_zero]
    exact sum_nonneg fun i _ ↦ le_max_left _ _

/-- The worst Hall deficit is bounded by aggregate positive Shapley/arrival-order
shortfalls, even though a fair share need not itself be one whole service. -/
theorem aggregate_deficit_bound (N : I → Finset B) (d : FinDist (OrderOf I)) :
    (requiredExtra N : ℝ) ≤ ∑ i, max 0 (1 - expectedMarginal (coverage N) d i) := by
  let f := fun S : Finset I ↦ S.card - (S.biUnion N).card
  obtain ⟨S, hS, hm⟩ := exists_max_image (univ : Finset (Finset I)) f univ_nonempty
  have he : requiredExtra N = f S :=
    le_antisymm (Finset.sup_le_iff.mpr hm) (Finset.le_sup hS)
  rw [he]
  apply (coalition_deficit_bound N d S).trans
  exact sum_le_sum_of_subset_of_nonneg (subset_univ S) fun i _ _ ↦ le_max_left _ _

/-- A reserve of at least the aggregate positive shortfall is a sufficient
integer service-slot budget for actual one-to-one allocation. -/
theorem reserve_sufficient (N : I → Finset B) (d : FinDist (OrderOf I)) {k : ℕ}
    (h : ∑ i, max 0 (1 - expectedMarginal (coverage N) d i) ≤ k) :
    ∃ f : I → B ⊕ Fin k, Function.Injective f ∧ ∀ i, f i ∈ extendedMenu N k i :=
  (extension_iff N k).mpr (by exact_mod_cast (aggregate_deficit_bound N d).trans h)

/-- Two clients, two distinct slots; client zero has limited access. -/
def demoMenu (i : Fin 2) : Finset (Fin 2) :=
  if i = 0 then {0} else univ

def demoOrder0 : OrderOf (Fin 2) := Equiv.refl _
def demoOrder1 : OrderOf (Fin 2) := Equiv.swap 0 1

def demoLottery : FinDist (OrderOf (Fin 2)) :=
  FinDist.mixture ⟨1/2, by norm_num, by norm_num⟩
    (FinDist.pure demoOrder0) (FinDist.pure demoOrder1)

theorem demo_prior0 : prior (fun j ↦ (demoOrder0 j).val) univ 0 = ∅ := by decide
theorem demo_prior1 : prior (fun j ↦ (demoOrder1 j).val) univ 0 = {1} := by decide

/-- Client zero's Shapley share is exactly half a slot, despite feasible full service. -/
theorem demo_half_share : expectedMarginal (coverage demoMenu) demoLottery 0 = 1/2 := by
  unfold expectedMarginal demoLottery
  rw [FinDist.expect_mixture, FinDist.expect_pure, FinDist.expect_pure]
  simp [pay, demo_prior0, demo_prior1, coverage, demoMenu, Finset.biUnion_insert]

theorem demo_no_extra : requiredExtra demoMenu = 0 := by
  have h := (extension_iff demoMenu 0).mp
    ⟨fun i ↦ Sum.inl i, fun _ _ h ↦ Sum.inl.inj h, fun i ↦ by
      fin_cases i <;> simp [extendedMenu, demoMenu]⟩
  omega

/-- Shortfall of a fair capacity entitlement is not necessary for a physical
repair: the example needs zero added slots while one client has share < 1. -/
theorem demo_converse_fails :
    requiredExtra demoMenu = 0 ∧
      expectedMarginal (coverage demoMenu) demoLottery 0 < 1 := by
  rw [demo_no_extra, demo_half_share]
  norm_num

end FairHall
