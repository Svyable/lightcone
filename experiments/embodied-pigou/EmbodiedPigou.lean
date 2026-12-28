/-
Copyright (c) 2026 Sven Hardy Benson.
SPDX-License-Identifier: 0BSD
-/
module

public import MathEconLib.Competition.Pigou
public import MathEconLibExamples.Macroeconomics.LeontiefCaps
import Mathlib.Tactic

/-!
# Embodied Pigouvian prices on final demand

The existing Leontief resource-price pullback supplies the rates. The new
consumer uses native SupportingPrice/Pigou with nonlinear aggregate damage,
rather than re-proving the existing linear charge-bill identity.
-/

@[expose] public noncomputable section

namespace EmbodiedPigou

open Matrix MathEconLibExamples.Leontief
open MathEconLib.Competition
open scoped BigOperators

variable {I : Type*} [Fintype I] [DecidableEq I]

/-- Embodied direct plus upstream emissions per unit of final demand. -/
def rate (A : Matrix I I ℝ) (g : I → ℝ) : I → ℝ :=
  g ᵥ* (1 - A)⁻¹

/-- Total physical emissions in the unique exact gross-output plan. -/
def emissions (A : Matrix I I ℝ) (g d : I → ℝ) : ℝ :=
  g ⬝ᵥ ((1 - A)⁻¹ *ᵥ d)

theorem emissions_eq_rate (A : Matrix I I ℝ) (g d : I → ℝ) :
    emissions A g d = rate A g ⬝ᵥ d := by
  unfold emissions rate
  rw [dotProduct_mulVec]

theorem rate_nonneg {A : Matrix I I ℝ} {g : I → ℝ}
    (ha : ∀ i j, 0 ≤ A i j) (hp : Productive A) (hg : 0 ≤ g) :
    0 ≤ rate A g := by
  intro i
  exact Finset.sum_nonneg fun j _ ↦ mul_nonneg (hg j) ((inverse_iff ha).mp hp |>.2 j i)

/-- The final-demand problem retains the existing native menu/choice/price API. -/
def finalProblem (A : Matrix I I ℝ) (g : I → ℝ) (benefit : I → ℝ → ℝ)
    (damage : ℝ → ℝ) : SupportingPrice.Problem I (fun _ ↦ ℝ) ℝ where
  feasible _ := Set.Ici 0
  benefit := benefit
  contribution i x := rate A g i * x
  damage := damage

theorem aggregate_eq_emissions (A : Matrix I I ℝ) (g d : I → ℝ)
    (benefit : I → ℝ → ℝ) (damage : ℝ → ℝ) :
    (finalProblem A g benefit damage).aggregate d = emissions A g d := by
  rw [emissions_eq_rate]
  rfl

theorem welfare_eq (A : Matrix I I ℝ) (g d : I → ℝ) (benefit : I → ℝ → ℝ)
    (damage : ℝ → ℝ) :
    (finalProblem A g benefit damage).welfare d =
      (∑ i, benefit i (d i)) - damage (emissions A g d) := by
  unfold SupportingPrice.Problem.welfare
  rw [aggregate_eq_emissions]
  rfl

/-- For fixed demand, the unique exact production plan minimizes nonnegative emissions
among plans that meet demand with free disposal. -/
theorem emissions_le_cover {A : Matrix I I ℝ} {g d x : I → ℝ}
    (ha : ∀ i j, 0 ≤ A i j) (hp : Productive A) (hg : 0 ≤ g)
    (hx : d ≤ (1 - A) *ᵥ x) :
    emissions A g d ≤ g ⬝ᵥ x := by
  have hbalance : (1-A) *ᵥ ((1-A)⁻¹ *ᵥ d) = d := by
    rw [mulVec_mulVec, mul_nonsing_inv _ ((isUnit_iff_isUnit_det _).mp
      ((inverse_iff ha).mp hp).1), one_mulVec]
  exact Finset.sum_le_sum fun i _ ↦ mul_le_mul_of_nonneg_left
    (compare_plans ha hp (hbalance.le.trans hx) i) (hg i)

/-- Supporting Pigou damage at embodied emissions gives welfare-optimal final demand
when each sector optimizes at its embodied per-unit charge. -/
theorem embodied_price_support {A : Matrix I I ℝ} {g d : I → ℝ}
    {benefit : I → ℝ → ℝ} {damage : ℝ → ℝ} {τ : ℝ}
    (ha : ∀ i j, 0 ≤ A i j) (hp : Productive A) (hg : 0 ≤ g)
    (hresponse : ∀ i, 0 ≤ d i ∧ IsMaxOn
      (fun x ↦ benefit i x - (τ * rate A g i) * x) (Set.Ici 0) (d i))
    (hs : (Pigou.Problem.mk benefit damage).SupportsDamageAt τ (emissions A g d)) :
    d ∈ (finalProblem A g benefit damage).welfareMaximizers := by
  apply SupportingPrice.Problem.mem_welfareMaximizers_of_isPriceResponse
    (p := Pigou.charge τ) (S := Set.Ici 0)
  · apply SupportingPrice.Problem.isPriceResponse_iff.mpr
    intro i
    have hi := hresponse i
    refine ⟨hi.1, ?_⟩
    simpa [finalProblem, Pigou.charge_apply, mul_assoc] using hi.2
  · intro a ha'
    exact Finset.sum_nonneg fun i _ ↦ mul_nonneg (rate_nonneg ha hp hg i) (ha' i)
  · rw [aggregate_eq_emissions]
    exact hs

/-- Specialize existing Pigou's supporting-damage statement to a nonnegative incremental
emissions bill; a positive support price and a strict upstream increment imply strict
understatement of damage by the direct-only calculation. -/
theorem strict_understatement {A : Matrix I I ℝ} {g d : I → ℝ}
    {benefit : I → ℝ → ℝ} {damage : ℝ → ℝ} {τ : ℝ}
    (ha : ∀ i j, 0 ≤ A i j) (hp : Productive A) (hg : 0 ≤ g) (hd : 0 ≤ d)
    (hτ : 0 < τ) (hup : 0 < g ⬝ᵥ (A *ᵥ ((1 - A)⁻¹ *ᵥ d)))
    (hs : (Pigou.Problem.mk benefit damage).SupportsDamageAt τ (g ⬝ᵥ d)) :
    damage (g ⬝ᵥ d) < damage (emissions A g d) := by
  have hz : 0 ≤ emissions A g d := by
    rw [emissions_eq_rate]
    exact Finset.sum_nonneg fun i _ ↦ mul_nonneg (rate_nonneg ha hp hg i) (hd i)
  let B : Matrix Unit I ℝ := fun _ i ↦ g i
  have h := congrFun (embodied_split ha hp B d) ()
  rw [← mulVec_mulVec] at h
  have hsplit : emissions A g d = g ⬝ᵥ d + g ⬝ᵥ (A *ᵥ ((1-A)⁻¹ *ᵥ d)) := by
    simpa [emissions, Matrix.mulVec, B] using h
  have hh := Pigou.Problem.supportsDamageAt_iff.mp hs _ hz
  have hdiff : 0 < emissions A g d - g ⬝ᵥ d := by linarith
  linarith [mul_pos hτ hdiff]

/-- Two-sector production: downstream output requires one unit of upstream production. -/
def demoA : Matrix (Fin 2) (Fin 2) ℝ := !![0,1; 0,0]
def demoG : Fin 2 → ℝ := ![1,0]
def demoD : Fin 2 → ℝ := ![0,1]

theorem demo_nonneg : ∀ i j, 0 ≤ demoA i j := by
  intro i j
  fin_cases i <;> fin_cases j <;> norm_num [demoA]

theorem demo_productive : Productive demoA := by
  refine ⟨![2,1], ?_, ?_⟩
  · intro i
    fin_cases i <;> norm_num
  · intro i
    fin_cases i <;> norm_num [demoA, mulVec, dotProduct, Fin.sum_univ_two]

theorem demo_gross : (1 - demoA)⁻¹ *ᵥ demoD = ![1,1] := by
  symm
  apply (output_iff demo_nonneg demo_productive _ _).mp
  funext i
  fin_cases i <;> norm_num [demoA, demoD, mulVec, dotProduct, Fin.sum_univ_two]

/-- Final-demand-only accounting reports zero despite positive embodied emissions. -/
theorem demo_undercount : demoG ⬝ᵥ demoD = 0 ∧ emissions demoA demoG demoD = 1 := by
  rw [emissions, demo_gross]
  norm_num [demoG, demoD, dotProduct, Fin.sum_univ_two]

/-- The downstream final good pays the upstream emissions rate even though its own
production has zero direct intensity. -/
theorem demo_downstream_rate : demoG 1 = 0 ∧ rate demoA demoG 1 = 1 := by
  refine ⟨by norm_num [demoG], ?_⟩
  have h := (emissions_eq_rate demoA demoG demoD).symm.trans demo_undercount.2
  simpa [demoD, dotProduct, Fin.sum_univ_two] using h

/-- Nonlinear damage is evaluated at total embodied emissions, not direct-only output. -/
theorem demo_quadratic_damage :
    (demoG ⬝ᵥ demoD)^2 = 0 ∧ (emissions demoA demoG demoD)^2 = 1 := by
  rw [demo_undercount.1, demo_undercount.2]
  norm_num

theorem demo_quadratic_support :
    (Pigou.Problem.mk (fun (_ : Fin 2) (_ : ℝ) ↦ 0) (fun z ↦ z^2)).SupportsDamageAt
      2 (emissions demoA demoG demoD) := by
  rw [demo_undercount.2, Pigou.Problem.supportsDamageAt_iff]
  intro T _
  change (1:ℝ)^2 + 2*(T-1) ≤ T^2
  nlinarith [sq_nonneg (T-1)]

end EmbodiedPigou
