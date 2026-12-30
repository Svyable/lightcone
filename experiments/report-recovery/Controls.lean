-- SPDX-License-Identifier: 0BSD
import Harvest
import Rounded
import Sensor

namespace ReportRecovery.Controls

/-- One label fits two consecutive yields with a one-sided allowance.
The exact same label fails under a zero risk cap or a zero decoding budget. -/
theorem two_harvests :
    let x : Bool → ℤ := fun b => if b then 1 else 0
    let r : Bool → Unit := fun _ => ()
    Meets x r 1 0 1 ∧ ¬ Meets x r 1 0 0 ∧ ¬ Meets x r 0 0 1 := by
  intro x r
  simp only [meets_iff]
  refine ⟨?_, fun h => ?_, fun h => ?_⟩
  · intro i j _
    cases i <;> cases j <;> norm_num [x]
  · have := h false true trivial
    norm_num [x] at this
  · have := h false true trivial
    norm_num [x] at this

/-- Three synthetic sample totals survive the same integer report. -/
theorem three_totals (s : ℕ) :
    (∃ xs, FraudLib.BoundedSample 3 0 2 xs ∧ FraudLib.HalfUpMatches 3 1 1 xs.sum ∧
      xs.sum = s) ↔ 2 ≤ s ∧ s ≤ 4 :=
  Rounded.attain 3 1 0 2 1 s (by decide) (by decide) (by decide)

/-- A strict upper midpoint and zero-scale rejection. -/
theorem boundary :
    Rounded.upper 2 1 3 1 = 2 ∧
    ¬ FraudLib.HalfUpMatches 2 1 1 3 ∧
    FraudLib.checkReport 3 0 1 0 2 = false ∧
    FraudLib.checkReport 3 10 11 0 5 = false := by decide

theorem no_exact_total :
    ¬ ∃ d : ℕ → ℤ, ∀ k xs, FraudLib.BoundedSample 3 0 2 xs →
      FraudLib.HalfUpMatches 3 1 k xs.sum →
      (xs.sum : ℤ) - (0 : ℕ) ≤ d k ∧ d k ≤ (xs.sum : ℤ) + (0 : ℕ) := by
  intro h
  have hp := (Rounded.error_iff 3 1 0 2 (by decide) (by decide) (by decide)
    (fun _ => 0)).mp h 1 (by decide)
  exact (by decide : ¬ Rounded.upper 3 1 2 1 - FraudLib.minimumTotal 3 1 1 0 ≤ 2 * 0) hp

/-- Bands [-1,1] and [1,3] touch. Moving the second lower endpoint to
two changes exact identification while preserving both targets. -/
theorem touching (k : ℤ) (hk : 1 ≤ k) (hk' : k ≤ 3) :
    (∀ r, (∃ x : Bool, (if x then k else (-1 : ℤ)) ≤ r ∧
        r ≤ (if x then (3 : ℤ) else 1)) →
      MathEconLib.Identification.IsPointIdentified
        {z : Bool × ℤ | (if z.1 then k else -1) ≤ z.2 ∧ z.2 ≤ (if z.1 then 3 else 1)}
        Prod.snd (fun z => if z.1 then (1 : ℤ) else 0) r) ↔ 1 < k := by
  rw [Sensor.identifies_iff (fun x : Bool => if x then k else -1)
    (fun x => if x then 3 else 1) (fun x => if x then 1 else 0)]
  constructor
  · intro h
    have sep := h false true
    simp only [Bool.false_eq_true, ite_false, ite_true] at sep
    omega
  · intro h x y overlap
    cases x <;> cases y <;> simp_all <;> omega

/-- An unreachable reading has no identified value, even for a constant target. -/
theorem missed :
    ¬ MathEconLib.Identification.IsPointIdentified Set.univ
      (fun _ : Unit => false) (fun _ => (0 : ℤ)) true := by
  rw [MathEconLib.Identification.isPointIdentified_iff]
  simp

/-- If the codomain is empty, no total map can fill an unused label. -/
theorem empty_target :
    (∀ r : Unit, (∃ _x : Empty, False) →
      MathEconLib.Identification.IsPointIdentified (∅ : Set (Empty × Unit))
        Prod.snd Prod.fst r) ∧ ¬ Nonempty (Unit → Empty) := by
  exact ⟨fun _ h => h.elim (fun x => nomatch x), fun ⟨d⟩ => nomatch d ()⟩

end ReportRecovery.Controls
