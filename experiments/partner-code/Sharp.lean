-- SPDX-License-Identifier: Apache-2.0
module
public import PartnerCode
public import MathEconLibExamples.Matching.DistributiveMarriage

@[expose] public section
namespace MathEconLibExamples.Matching.DistributiveMarriage
open MathEconLib.Matching.MarriageMarket

/-- Erasing both coordinates loses information even though the matched sets agree. -/
theorem erase_both_fails :
    ¬ Function.Injective (fun μ : market.StableMatching =>
      fun i : (∅ : Set (Fin 2)) => μ.matching i.val) := by
  intro inj
  have e : menBest = womenBest := inj (funext fun i => False.elim i.property)
  have ne : menBest.matching 0 ≠ womenBest.matching 0 := by decide
  exact ne (congrArg (fun μ : market.StableMatching => μ.matching 0) e)

/-- The erased-coordinate bound is attained. -/
theorem two_stable : Nat.card market.StableMatching = 2 := by
  apply Nat.le_antisymm
  · simpa using StableMatching.card_le_erase_one market 0 0
  · let pick : Bool → market.StableMatching := fun b => if b then menBest else womenBest
    have inj : Function.Injective pick := by
      intro i j h
      have e := congrArg (fun μ : market.StableMatching => μ.matching 0) h
      cases i <;> cases j <;> first | rfl | exact absurd e (by decide)
    simpa using Nat.card_le_card_of_injective pick inj

end MathEconLibExamples.Matching.DistributiveMarriage
