/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under Apache 2.0 license as described in the file LICENSE.
Authors: Sven Hardy Benson
-/
import MathEconLib.Matching.Classical.Marriage.PartnerCover
import Mathlib.Combinatorics.SimpleGraph.Acyclic
import Mathlib.Data.Fintype.Sum

/-! # Stable matching reports with an acyclic residual graph -/

namespace PartnerForest
open SimpleGraph

/-- A nonempty finite asymmetric relation with no dead ends forces a cycle
in every undirected graph supporting it. Choose one edge per active vertex. -/
theorem forces_cycle {V : Type*} [Finite V] {G : SimpleGraph V}
    (R : V → V → Prop) (edge : ∀ {x y}, R x y → G.Adj x y)
    (asym : ∀ {x y}, R x y → R y x → False)
    (step : ∀ {x y}, R x y → ∃ z, R y z)
    {a b} (h : R a b) : ¬ G.IsAcyclic := by
  intro hg
  let D : Set V := {x | ∃ y, R x y}
  have : Nonempty D := ⟨⟨a,b,h⟩⟩
  have next' (x : D) : ∃ y : D, R x.val y.val := by
    obtain ⟨y,hxy⟩ := x.property
    exact ⟨⟨y,step hxy⟩,hxy⟩
  choose f hf using next'
  let H := G.induce D
  let e : D → H.edgeSet := fun x => ⟨s(x, f x), H.mem_edgeSet.mpr (induce_adj.mpr (edge (hf x)))⟩
  have inj : Function.Injective e := by
    intro x y he
    have eq : s(x,f x) = s(y,f y) := congrArg Subtype.val he
    rcases Sym2.eq_iff.mp eq with h'|⟨h1,h2⟩
    · exact h'.1
    · have hr := hf y
      rw [← h1, ← h2] at hr
      exact (asym (hf x) hr).elim
  have le := Nat.card_le_card_of_injective e inj
  rw [Nat.card_coe_set_eq H.edgeSet] at le
  have lt : H.edgeSet.ncard + 1 ≤ Nat.card D := (hg.induce D).ncard_edgeSet_add_one_le_card
  omega

/-- Leaf elimination certificate. Tied ranks are allowed. -/
theorem acyclic_of_rank {V : Type*} (G : SimpleGraph V) (r : V → ℕ)
    (h : ∀ x y z, G.Adj x y → G.Adj x z → r x ≤ r y → r x ≤ r z → y = z) :
    G.IsAcyclic := by
  classical
  intro v c hc
  obtain ⟨x,hx,least⟩ := Finset.exists_min_image c.support.toFinset r
    ⟨v,List.mem_toFinset.mpr c.start_mem_support⟩
  have hm := List.mem_toFinset.mp hx
  let p := c.rotate x hm
  have hp : p.IsCycle := hc.rotate hm
  have le (i : ℕ) : r x ≤ r (p.getVert i) :=
    least _ (List.mem_toFinset.mpr ((c.mem_support_rotate_iff x hm).mp (p.getVert_mem_support i)))
  exact hp.snd_ne_penultimate (h x p.snd p.penultimate (Walk.adj_snd hp.not_nil)
    (Walk.adj_penultimate hp.not_nil).symm (le 1) (le (p.length - 1)))

end PartnerForest

namespace MathEconLib.Matching.MarriageMarket

variable {M W : Type*} (mkt : MarriageMarket M W)

/-- Unreported mutually acceptable edges, in either direction. -/
def residualAdj (S : Set M) (Q : Set (M × W)) : M ⊕ W → M ⊕ W → Prop
  | .inl i, .inr w | .inr w, .inl i => i ∉ S ∧ (i,w) ∉ Q ∧ w ∈ mkt.mutualPartners i
  | _, _ => False

/-- Delete the stars of full reporters and individual queried pairs. -/
def residual (S : Set M) (Q : Set (M × W)) : SimpleGraph (M ⊕ W) where
  Adj := mkt.residualAdj S Q
  symm := ⟨by intro x y; cases x <;> cases y <;> exact id⟩
  loopless := ⟨by intro x; cases x <;> exact id⟩

/-- A cover is the depth-one case. Any additional pair probes are harmless. -/
theorem residual_of_cover {S : Set M} (h : mkt.partnerConflictGraph.IsVertexCover S)
    (Q : Set (M × W)) : (mkt.residual S Q).IsAcyclic := by
  apply PartnerForest.acyclic_of_rank _ (Sum.elim (fun _ => 1) (fun _ => 0))
  intro x y z hy hz hxy hxz
  cases x <;> cases y <;> cases z <;>
    simp [residual, residualAdj] at hy hz hxy hxz ⊢
  by_contra ne
  exact (h ⟨ne, _, hy.2.2, hz.2.2⟩).elim hy.1 hz.1

namespace StableMatching
variable {mkt} [Finite M] [Finite W]

/-- Orient the symmetric difference by matching. -/
def move (μ ν : mkt.StableMatching) : M ⊕ W → M ⊕ W → Prop
  | .inl i, .inr w => μ.matching i = some w ∧ ν.matching i ≠ some w
  | .inr w, .inl i => ν.matching i = some w ∧ μ.matching i ≠ some w
  | _, _ => False

theorem move_next (μ ν : mkt.StableMatching) {x y} (h : μ.move ν x y) :
    ∃ z, μ.move ν y z := by
  cases x <;> cases y <;> simp only [move] at h
  · rename_i i w
    cases e : ν.matching.symm w with
    | none =>
      have hn := (mkt.eq_none_symm_iff_of_stable μ.isStable ν.isStable w).mpr e
      exact absurd ((μ.matching.eq_some_iff.mpr h.1).symm.trans hn) (by simp)
    | some j =>
      refine ⟨.inl j, ν.matching.eq_some_iff.mp e, fun eq => ?_⟩
      have ji := Option.some.inj ((μ.matching.eq_some_iff.mpr eq).symm.trans
        (μ.matching.eq_some_iff.mpr h.1))
      subst j
      exact h.2 (ν.matching.eq_some_iff.mp e)
  · rename_i w i
    cases e : μ.matching i with
    | none =>
      have hn := (mkt.eq_none_iff_of_stable μ.isStable ν.isStable i).mp e
      exact absurd (h.1.symm.trans hn) (by simp)
    | some v =>
      refine ⟨.inr v, e, fun eq => ?_⟩
      exact h.2 (e.trans (eq.symm.trans h.1))

/-- The joint report separates stable outcomes whenever the residual graph is a forest. -/
theorem eq_of_forest {S : Set M} {Q : Set (M × W)} (hg : (mkt.residual S Q).IsAcyclic)
    {μ ν : mkt.StableMatching} (ha : ∀ i ∈ S, μ.matching i = ν.matching i)
    (hb : ∀ i w, (i,w) ∈ Q → (μ.matching i = some w ↔ ν.matching i = some w)) :
    μ = ν := by
  let _ := Fintype.ofFinite M
  let _ := Fintype.ofFinite W
  have edge : ∀ {x y}, μ.move ν x y → (mkt.residual S Q).Adj x y := by
    intro x y h
    cases x <;> cases y <;> simp only [move] at h
    · exact ⟨fun hi => h.2 ((ha _ hi).symm.trans h.1),
        fun he => h.2 ((hb _ _ he).mp h.1), μ.mem_mutualPartners h.1⟩
    · exact ⟨fun hi => h.2 ((ha _ hi).trans h.1),
        fun he => h.2 ((hb _ _ he).mpr h.1), ν.mem_mutualPartners h.1⟩
  have asym : ∀ {x y}, μ.move ν x y → μ.move ν y x → False := by
    intro x y h k
    cases x <;> cases y <;> simp only [move] at h k <;> first | contradiction | exact h.2 k.1
  apply ext mkt
  apply PEquiv.ext
  intro i
  cases e : μ.matching i with
  | none => exact ((mkt.eq_none_iff_of_stable μ.isStable ν.isStable i).mp e).symm
  | some w =>
    by_contra h
    exact PartnerForest.forces_cycle _ edge asym (move_next μ ν)
      (a := .inl i) (b := .inr w) ⟨e, Ne.symm h⟩ hg

/-- Each pair costs one bit. A full reporter costs at most one mutual menu. -/
theorem card_le_forest {S : Set M} [Fintype S] {Q : Set (M × W)}
    (hg : (mkt.residual S Q).IsAcyclic) :
    Nat.card mkt.StableMatching ≤ (∏ i : S, max 1 (Nat.card (mkt.mutualPartners i))) *
      2 ^ Nat.card Q := by
  classical
  let R (i : S) := Set.range fun μ : mkt.StableMatching => μ.matching i.val
  let code : mkt.StableMatching → (∀ i : S, R i) × (Q → Bool) :=
    fun μ => (fun i => ⟨_, μ, rfl⟩, fun e => decide (μ.matching e.val.1 = some e.val.2))
  have inj : Function.Injective code := by
    intro μ ν h
    apply eq_of_forest hg
    · intro i hi
      exact congrArg Subtype.val (congrFun (congrArg Prod.fst h) ⟨i,hi⟩)
    · intro i w he
      have hb := congrFun (congrArg Prod.snd h) ⟨(i,w),he⟩
      simpa [code] using hb
  have bound := Nat.card_le_card_of_injective code inj
  rw [Nat.card_prod, Nat.card_fun, Nat.card_pi, show Nat.card Bool = 2 by simp] at bound
  exact bound.trans (Nat.mul_le_mul_right _ (Finset.prod_le_prod fun i _ =>
    card_partner_range_le mkt i.val))

theorem card_le_bits {Q : Set (M × W)} (hg : (mkt.residual ∅ Q).IsAcyclic) :
    Nat.card mkt.StableMatching ≤ 2 ^ Nat.card Q := by
  classical
  simpa using card_le_forest hg

end StableMatching
end MathEconLib.Matching.MarriageMarket

namespace MathEconLib.Matching.MarriageMarket

variable {M W : Type*} [Fintype M] [Fintype W] [DecidableEq M] [DecidableEq W]
  (mkt : MarriageMarket M W)

instance decidableResidual (S : Finset M) (Q : Finset (M × W)) :
    DecidableRel (mkt.residual S Q).Adj := by
  intro a b
  cases a <;> cases b <;> simp only [residual, residualAdj, Finset.mem_coe] <;> infer_instance

/-- Inspect preferences, a reporting plan and ranks only. -/
def checksForest (S : Finset M) (Q : Finset (M × W)) (r : M ⊕ W → ℕ) : Bool :=
  decide (∀ x y z, (mkt.residual S Q).Adj x y → (mkt.residual S Q).Adj x z →
    r x ≤ r y → r x ≤ r z → y = z)

theorem forest_of_check {S : Finset M} {Q : Finset (M × W)} {r : M ⊕ W → ℕ}
    (h : mkt.checksForest S Q r = true) : (mkt.residual S Q).IsAcyclic :=
  PartnerForest.acyclic_of_rank _ r (of_decide_eq_true h)

end MathEconLib.Matching.MarriageMarket
