/-
Released under Apache 2.0 license as described in the file LICENSE.
Independent refinement of Georges Khater's CountingBounds using LoneWolf.
Inspired by ForMathlib/Combinatorics/CardBound.lean in constantterm/gln
at 9924a353b78b2920c20fdf585ae0e302d6206451 (Apache-2.0).
-/
module

public import MathEconLib.Matching.Classical.Marriage.CountingBounds
public import MathEconLib.Matching.Classical.Marriage.LoneWolf

@[expose] public section

namespace MathEconLib.Matching.MarriageMarket.StableMatching
variable {M W : Type*} [Finite M] [Finite W] (mkt : MarriageMarket M W)

/-- Record only the men in S. Each woman must have at most one possible
stable partner outside S, across all stable outcomes. -/
theorem partnerCode_injective (S : Set M)
    (separate : ∀ (μ ν : mkt.StableMatching) (i j : M) (w : W),
      i ∉ S → j ∉ S → μ.matching i = some w → ν.matching j = some w → i = j) :
    Function.Injective (fun μ : mkt.StableMatching => fun i : S => μ.matching i.val) := by
  intro μ ν agree
  apply ext mkt
  apply PEquiv.symm_injective
  apply PEquiv.ext
  intro w
  cases hu : μ.matching.symm w with
  | none => exact ((mkt.eq_none_symm_iff_of_stable μ.isStable ν.isStable w).mp hu).symm
  | some i =>
    have hi := μ.matching.eq_some_iff.mp hu
    by_cases h : i ∈ S
    · exact (ν.matching.eq_some_iff.mpr ((congrFun agree ⟨i, h⟩).symm.trans hi)).symm
    cases hv : ν.matching.symm w with
    | none =>
      have hn := (mkt.eq_none_symm_iff_of_stable μ.isStable ν.isStable w).mpr hv
      exact absurd (hu.symm.trans hn) (by simp)
    | some j =>
      have hj := ν.matching.eq_some_iff.mp hv
      by_cases hjS : j ∈ S
      · exact hu.symm.trans (μ.matching.eq_some_iff.mpr ((congrFun agree ⟨j, hjS⟩).trans hj))
      exact congrArg some (separate μ ν i j w h hjS hi hj)

/-- Heterogeneous menus may include the outside option. The decoder
needs no factor for any omitted man. -/
theorem card_le_partnerCode (S : Set M) [Fintype S] (menu : S → Set (Option W))
    (valid : ∀ (μ : mkt.StableMatching) (i : S), μ.matching i.val ∈ menu i)
    (separate : ∀ (μ ν : mkt.StableMatching) (i j : M) (w : W),
      i ∉ S → j ∉ S → μ.matching i = some w → ν.matching j = some w → i = j) :
    Nat.card mkt.StableMatching ≤ ∏ i : S, Nat.card (menu i) := by
  let code : mkt.StableMatching → ∀ i : S, menu i :=
    fun μ i => ⟨_, valid μ i⟩
  have inj : Function.Injective code := by
    intro μ ν h
    exact partnerCode_injective mkt S separate (funext fun i => congrArg Subtype.val (congrFun h i))
  rw [← Nat.card_pi]
  exact Nat.card_le_card_of_injective code inj

/-- One arbitrary man can always be omitted. A fixed default represents
unmatched men because their status cannot change across stable outcomes. -/
theorem card_le_erase_one [Fintype M] [Fintype W] (x : M) (w : W) :
    Nat.card mkt.StableMatching ≤ Fintype.card W ^ (Fintype.card M - 1) := by
  classical
  let S : Set M := {i | i ≠ x}
  let code : mkt.StableMatching → S → W := fun μ i => (μ.matching i.val).getD w
  have inj : Function.Injective code := by
    intro μ ν h
    apply partnerCode_injective mkt S (by
      intro _ _ i j _ hi hj _ _
      simp [S] at hi hj
      exact hi.trans hj.symm)
    funext i
    have hs := mkt.eq_none_iff_of_stable μ.isStable ν.isStable i.val
    have he : (μ.matching i.val).getD w = (ν.matching i.val).getD w := congrFun h i
    cases h₁ : μ.matching i.val <;> cases h₂ : ν.matching i.val <;>
      simp_all only [Option.getD_some, reduceCtorEq, iff_false,
        iff_true, not_true_eq_false]
  have size : Fintype.card S = Fintype.card M - 1 := by
    change Fintype.card {i : M // ¬ i = x} = _
    rw [Fintype.card_subtype_compl (fun i => i = x)]
    simp
  have bound :=
    Nat.card_le_card_of_injective code inj
  rw [Nat.card_fun, Nat.card_eq_fintype_card (α := W), Nat.card_eq_fintype_card (α := S), size] at bound
  exact bound

end MathEconLib.Matching.MarriageMarket.StableMatching
