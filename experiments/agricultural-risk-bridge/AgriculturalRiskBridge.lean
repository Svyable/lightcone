-- SPDX-License-Identifier: 0BSD
module

public import AgriLib.Risk
public import MathEconLib.Probability.FinDist.Expect
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum

/-!
# Agricultural scenario risk through native finite distributions

An optional adapter between AgriLib's weighted agricultural risk definitions and
MathEconLib's finite-distribution interface. The common Lean/Mathlib pin permits real
imports. The probability-zero boundary is essential: a zero expected shortage certifies
adequacy on the support of the law, not every modeled scenario.

All quantities below are illustrative, not empirical crop forecasts or lending advice.
-/

@[expose] public section

noncomputable section

open scoped BigOperators
open MathEconLib.Probability

namespace AgriculturalRiskBridge

variable {S : Type*} [Fintype S]

/-- AgriLib's weighted return is exactly native expectation under a finite law. -/
theorem meanReturn_eq_expect (d : FinDist S) (outcome : S → ℝ) :
    AgriLib.Risk.meanReturn d.pmf outcome = d.expect outcome := by
  rw [d.expect_eq_sum]
  simp only [AgriLib.Risk.meanReturn, smul_eq_mul]

/-- The native expected squared centered return is AgriLib's variance. -/
theorem returnVariance_eq_expect (d : FinDist S) (outcome : S → ℝ) :
    AgriLib.Risk.returnVariance d.pmf outcome =
      d.expect (fun s => (outcome s - d.expect outcome) ^ 2) := by
  change AgriLib.Risk.meanReturn d.pmf
    (fun s => (outcome s - AgriLib.Risk.meanReturn d.pmf outcome)^2) = _
  rw [meanReturn_eq_expect, meanReturn_eq_expect]

/-- The expected positive target deficit is expressed without a second probability carrier. -/
theorem downsideExposure_eq_expect (d : FinDist S) (outcome : S → ℝ) (target : ℝ) :
    AgriLib.Risk.downsideExposure d.pmf outcome target =
      d.expect (fun s => max 0 (target - outcome s)) :=
  meanReturn_eq_expect d _

/-- The probability of a strictly missed target is the native expected indicator. -/
theorem shortageProbability_eq_expect (d : FinDist S) (outcome : S → ℝ) (target : ℝ) :
    AgriLib.Risk.shortageProbability d.pmf outcome target =
      d.expect (fun s => if outcome s < target then 1 else 0) := by
  classical
  rw [d.expect_eq_sum]
  unfold AgriLib.Risk.shortageProbability
  apply Finset.sum_congr rfl
  intro s _
  split_ifs <;> simp [smul_eq_mul]

/-- Scheduled debt-service default is an expected indicator with the actual scenario debt. -/
theorem defaultProbability_eq_expect (d : FinDist S) (cash debt : S → ℝ) :
    AgriLib.Risk.defaultProbability d.pmf cash debt =
      d.expect (fun s => if cash s < debt s then 1 else 0) := by
  classical
  rw [d.expect_eq_sum]
  unfold AgriLib.Risk.defaultProbability
  apply Finset.sum_congr rfl
  intro s _
  split_ifs <;> simp [smul_eq_mul]

/-- A nonnegative finite-law loss has zero expectation exactly on its positive-mass support. -/
theorem expect_zero_iff_support (d : FinDist S) (loss : S → ℝ) (hl : ∀ s, 0 ≤ loss s) :
    d.expect loss = 0 ↔ ∀ s ∈ d.support, loss s = 0 := by
  classical
  rw [d.expect_eq_sum]
  simp only [smul_eq_mul]
  rw [Finset.sum_eq_zero_iff_of_nonneg (fun s _ => mul_nonneg (d.nonneg s) (hl s))]
  simp only [Finset.mem_univ, true_implies, FinDist.support, Finset.mem_filter, true_and]
  constructor
  · intro h s hp
    exact (mul_eq_zero.mp (h s)).resolve_left hp.ne'
  · intro h s
    by_cases hp : 0 < d.pmf s
    · simp [h s hp]
    · have hz : d.pmf s = 0 := le_antisymm (le_of_not_gt hp) (d.nonneg s)
      rw [hz, zero_mul]

/-- Zero expected agricultural shortage is equivalent to meeting the target on support. -/
theorem downside_zero_iff_support (d : FinDist S) (outcome : S → ℝ) (target : ℝ) :
    AgriLib.Risk.downsideExposure d.pmf outcome target = 0 ↔
      ∀ s ∈ d.support, target ≤ outcome s := by
  rw [downsideExposure_eq_expect, expect_zero_iff_support d _ (fun s => le_max_left _ _)]
  constructor
  · intro h s hs
    have hzero := h s hs
    have hb := le_max_right 0 (target - outcome s)
    linarith
  · intro h s hs
    exact max_eq_left (sub_nonpos.mpr (h s hs))

/-- Zero target-miss probability has the same exact support boundary. -/
theorem shortageProbability_zero_iff_support (d : FinDist S) (outcome : S → ℝ) (target : ℝ) :
    AgriLib.Risk.shortageProbability d.pmf outcome target = 0 ↔
      ∀ s ∈ d.support, target ≤ outcome s := by
  classical
  rw [shortageProbability_eq_expect, expect_zero_iff_support d _
    (fun s => by split_ifs <;> norm_num)]
  constructor
  · intro h s hs
    have he := h s hs
    by_contra hb
    simp [lt_of_not_ge hb] at he
  · intro h s hs
    simp [not_lt_of_ge (h s hs)]

/-- Zero default probability certifies debt service on support, not outside it. -/
theorem defaultProbability_zero_iff_support (d : FinDist S) (cash debt : S → ℝ) :
    AgriLib.Risk.defaultProbability d.pmf cash debt = 0 ↔
      ∀ s ∈ d.support, debt s ≤ cash s := by
  classical
  rw [defaultProbability_eq_expect, expect_zero_iff_support d _
    (fun s => by split_ifs <;> norm_num)]
  constructor
  · intro h s hs
    have he := h s hs
    by_contra hb
    simp [lt_of_not_ge hb] at he
  · intro h s hs
    simp [not_lt_of_ge (h s hs)]

/-- The two risk statistics agree on exactly when shortage risk vanishes. -/
theorem downside_zero_iff_shortageProbability_zero
    (d : FinDist S) (outcome : S → ℝ) (target : ℝ) :
    AgriLib.Risk.downsideExposure d.pmf outcome target = 0 ↔
      AgriLib.Risk.shortageProbability d.pmf outcome target = 0 := by
  rw [downside_zero_iff_support, shortageProbability_zero_iff_support]

/-- Full support upgrades zero expected downside to universal modeled adequacy. -/
theorem downside_zero_iff_all_of_positive (d : FinDist S) (outcome : S → ℝ)
    (target : ℝ) (hp : ∀ s, 0 < d.pmf s) :
    AgriLib.Risk.downsideExposure d.pmf outcome target = 0 ↔
      ∀ s, target ≤ outcome s := by
  rw [downside_zero_iff_support]
  constructor
  · intro h s
    apply h s
    simpa [FinDist.support] using hp s
  · intro h s _
    exact h s

/-- Two equally plausible harvest scenarios, measured in abstract crop-mass units. -/
def harvest (s : Fin 2) : ℝ := if s = 0 then 6 else 0

/-- Full support makes the loss of bad harvest visible: mean 3, variance 9,
expected target deficit 5/2 and target-miss probability 1/2. -/
theorem equal_harvest_risk :
    let d : FinDist (Fin 2) := FinDist.uniform
    AgriLib.Risk.meanReturn d.pmf harvest = 3 ∧
      AgriLib.Risk.returnVariance d.pmf harvest = 9 ∧
      AgriLib.Risk.downsideExposure d.pmf harvest 5 = 5/2 ∧
      AgriLib.Risk.shortageProbability d.pmf harvest 5 = 1/2 := by
  norm_num [AgriLib.Risk.meanReturn, AgriLib.Risk.returnVariance,
    AgriLib.Risk.downsideExposure, AgriLib.Risk.shortageProbability,
    harvest, Fin.sum_univ_two]

/-- A bad harvest remains a modeled physical scenario even when assigned zero probability.
Its expected deficit and default probability can be zero without universal coverage. -/
theorem zero_mass_bad_harvest :
    let d : FinDist (Fin 2) := FinDist.pure 0
    AgriLib.Risk.downsideExposure d.pmf harvest 5 = 0 ∧
      AgriLib.Risk.shortageProbability d.pmf harvest 5 = 0 ∧
      AgriLib.Risk.defaultProbability d.pmf harvest (fun _ => 5) = 0 ∧
      ¬ (∀ s, (5 : ℝ) ≤ harvest s) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [downsideExposure_eq_expect, FinDist.expect_pure]
    norm_num [harvest]
  · rw [shortageProbability_eq_expect, FinDist.expect_pure]
    norm_num [harvest]
  · rw [defaultProbability_eq_expect, FinDist.expect_pure]
    norm_num [harvest]
  · intro h
    have hb := h (1 : Fin 2)
    norm_num [harvest] at hb

end AgriculturalRiskBridge

