/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under Apache 2.0 license as described in the file LICENSE.
Authors: Sven Hardy Benson
-/
import Forest
import MathEconLibExamples.Matching.DistributiveMarriage

/-! # A tight bit and a strict improvement over all vertex covers -/

open MathEconLib.Matching MarriageMarket
namespace MathEconLibExamples.Matching.DistributiveMarriage

def pathRank : Fin 2 ⊕ Fin 2 → ℕ
  | .inl i => i.val
  | .inr w => 2 * w.val

theorem one_bit : market.checksForest ∅ {(0,0)} pathRank = true := by decide

theorem zero_bits_fail : menBest.matching 0 ≠ womenBest.matching 0 := by decide

/-- One query attains the counting bound in the MEL square. -/
theorem tight : Nat.card market.StableMatching = 2 := by
  apply Nat.le_antisymm
  · have hg := market.forest_of_check one_bit
    rw [Finset.coe_empty, Finset.coe_singleton] at hg
    simpa using StableMatching.card_le_bits hg
  · let pick : Bool → market.StableMatching := fun b => if b then menBest else womenBest
    have inj : Function.Injective pick := by
      intro i j h
      have e := congrArg (fun μ : market.StableMatching => μ.matching 0) h
      cases i <;> cases j <;> first | rfl | exact absurd e (by decide)
    simpa using Nat.card_le_card_of_injective pick inj

end MathEconLibExamples.Matching.DistributiveMarriage

namespace FiveVertexPath

def men (i : Fin 2) : Option (Fin 3) → Fin 4
  | none => 1
  | some j => if j = 1 then 3 else if j.val = 2 * i.val then 2 else 0

def women : Option (Fin 2) → Fin 3
  | none => 0
  | some i => i.succ

theorem men_inj : ∀ i, Function.Injective (men i) := by decide
theorem women_inj : Function.Injective women := by decide

def market : MarriageMarket (Fin 2) (Fin 3) where
  prefM i := LinearOrder.lift' _ (men_inj i)
  prefW _ := LinearOrder.lift' _ women_inj

def rank : Fin 2 ⊕ Fin 3 → ℕ
  | .inl _ => 1
  | .inr w => if w = 1 then 2 else 0

theorem no_questions : market.checksForest ∅ ∅ rank = true := by decide

theorem cover_floor : ∀ S : Finset (Fin 2), market.partnerCoverBound S ≠ some 0 ∧
    market.partnerCoverBound S ≠ some 1 := by decide

theorem best_cover_attained : market.partnerCoverBound {0} = some 2 := by decide

theorem unique_stable : Nat.card market.StableMatching = 1 := by
  have : Nonempty market.StableMatching := ⟨⊥⟩
  apply Nat.le_antisymm _ Nat.card_pos
  have hg := market.forest_of_check no_questions
  rw [Finset.coe_empty, Finset.coe_empty] at hg
  simpa using StableMatching.card_le_bits hg

end FiveVertexPath
