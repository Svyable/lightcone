-- SPDX-License-Identifier: 0BSD
import Harvest
import Rounded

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

end ReportRecovery.Controls
