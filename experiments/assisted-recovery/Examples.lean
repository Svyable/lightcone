import CoreAudit
import FormalChem.Foundations.RobustSlope
import MathEconLib.Econometrics.Identification.RobustIdentification
import AssistedRecovery
import Mathlib.Tactic.NormNum

open FormalChem.Foundations.RobustSlope
open FormalChem.Foundations.OutlierRecovery
open MathEconLib.Identification
open AssistedRecovery

namespace RecoveryTests

-- Examples on a unit span with error one and one arbitrary outlier.
def positiveCoefficients : Set (ℝ × ℝ) := {p | 0 < p.1 ∧ 0 < p.2}

theorem positive_domain (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    (a, b) ∈ positiveCoefficients := ⟨ha, hb⟩

example : (2 : ℝ) ∉ designError 5 1 positiveCoefficients 0 1 1 := by
  have h := clean_iff_runs (n := 5) (k := 1) positive_domain
    (show (0 : ℝ) < 1 by norm_num) (show (0 : ℝ) < 1 by norm_num)
  norm_num at h
  exact h

example : (2 : ℝ) ∈ designError 6 1 positiveCoefficients 0 1 1 := by
  have h := clean_iff_runs (n := 6) (k := 1) positive_domain
    (show (0 : ℝ) < 1 by norm_num) (show (0 : ℝ) < 1 by norm_num)
  norm_num at h
  exact h

example : IsLeast (designError 4 1 positiveCoefficients 0 1 1) 6 := by
  have h := isLeast_designError (n := 4) (k := 1) positive_domain
    (show (0 : ℝ) < 1 by norm_num) (show (0 : ℝ) < 1 by norm_num) (by decide)
  norm_num [FormalChem.Foundations.RobustSpacing.steps] at h
  exact h

-- No finite guarantee with two readings and one replacement. One bit restores exact recovery.
example (B : ℝ) (hB : 0 ≤ B) :
    B ∉ assisted (corrupted (repeated 2 0) (atMost 1)) id 0 := by
  rw [repeated_iff le_rfl hB]
  decide

example : (0 : ℝ) ∈ assisted (corrupted (repeated 2 0) (atMost 1)) id 1 := by
  rw [repeated_iff le_rfl le_rfl]
  decide

-- The sharp threshold is strict. Three labels are required with one good reading in three.
example : (1 : ℝ) ∉ assisted (corrupted (repeated 3 1) (atMost 2)) id 1 := by
  rw [repeated_iff zero_le_one le_rfl]
  decide

example : (1 : ℝ) ∈ assisted (corrupted (repeated 3 1) (atMost 2)) id 2 := by
  rw [repeated_iff zero_le_one le_rfl]
  decide

-- One bit on the unit interval.
example : IsLeast {r : ℝ | ∃ (q : ℝ → Fin 2) (g : Fin 2 → ℝ),
    ∀ x ∈ Set.Icc (0 : ℝ) 1, (fun _ : ℝ => ()) x = () → |g (q x) - id x| ≤ r} (1/4) := by
  have hi : identifiedSet (Set.Icc (0 : ℝ) 1) (fun _ => ()) id () = Set.Icc 0 1 := by
    ext x
    simp [mem_identifiedSet]
  have h := isLeast_refined_error_of_identifiedSet_eq_Icc _ _ _ _ zero_le_one hi 1
  norm_num at h ⊢
  exact h

end RecoveryTests
#print axioms AssistedRecovery.compatible_eq
#print axioms AssistedRecovery.assisted_iff_of_intervals
#print axioms AssistedRecovery.support_iff
#print axioms AssistedRecovery.repeated_upper
#print axioms AssistedRecovery.repeated_lower
#print axioms AssistedRecovery.repeated_iff
