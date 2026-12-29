/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under Apache 2.0 license as described in the file LICENSE.
Authors: Sven Hardy Benson
-/
module

public import BestCover

/-! # Fewer reports can give a strictly worse count bound

The center accepts both women. Each leaf accepts only its corresponding woman.
Both women accept all men. The cover consisting of the center alone gives two.
The two leaves give one. No stable outcome is listed or computed.
-/

@[expose] public section
namespace Star
open MathEconLib.Matching

def men (i : Fin 3) : Option (Fin 2) → Fin 3
  | none => if i = 0 then 0 else 1
  | some j => if i = 0 then (if j = 0 then 2 else 1)
              else if i.val = j.val + 1 then 2 else 0

def women : Option (Fin 3) → Fin 4
  | none => 0
  | some i => i.succ

theorem men_inj : ∀ i, Function.Injective (men i) := by decide
theorem women_inj : Function.Injective women := by decide

def market : MarriageMarket (Fin 3) (Fin 2) where
  prefM i := LinearOrder.lift' _ (men_inj i)
  prefW _ := LinearOrder.lift' _ women_inj

theorem empty_rejected : market.partnerCoverBound ∅ = none := by decide
theorem center : market.partnerCoverBound {0} = some 2 := by decide
theorem leaves : market.partnerCoverBound {1,2} = some 1 := by decide
theorem chooses_leaves : market.cheapestCover [0,1,2] ∅ = {1,2} := by decide
theorem cost : market.reportCost (market.cheapestCover [0,1,2] ∅) = 1 := by decide

/-- The optimized certificate, combined with MEL existence, forces uniqueness. -/
theorem unique_stable : Nat.card market.StableMatching = 1 := by
  have full : ∀ i : Fin 3, i ∈ [0,1,2] := by decide
  have h := market.card_le_cheapestCover full ∅
  rw [cost] at h
  have : Nonempty market.StableMatching := ⟨⊥⟩
  exact Nat.le_antisymm h Nat.card_pos

end Star
