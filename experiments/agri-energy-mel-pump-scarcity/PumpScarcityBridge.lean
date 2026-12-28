/-
Copyright (c) 2026 Sven Hardy Benson.
SPDX-License-Identifier: 0BSD
-/
module

public import AgriLib.WaterIrrigation
public import EnergyLib.Foundations.Units
public import MathEconLib.ForMathlib.Optimization.QuadraticKnapsack
import Mathlib.Tactic

/-!
# Joint water and energy scarcity certificate

An idealized, finite irrigation allocation with fixed per-field pump parameters.
The two resource multipliers are supplied certificates, not empirical prices or
a general strong-duality theorem. The actual engineering definitions supply
joules and kWh; quadratic penalty rates are externally chosen positive numbers.
-/

@[expose] public noncomputable section

namespace PumpScarcityBridge

open scoped BigOperators

variable {ι : Type*} [Fintype ι]

/-- Native idealized pump energy expressed in kWh. -/
def pumpKwh (density gravity volume head efficiency : ℝ) : ℝ :=
  EnergyLib.Foundations.Units.joulesToKwh
    (AgriLib.WaterIrrigation.pumpEnergy density gravity volume head efficiency)

/-- Each fixed-head fixed-efficiency pump has a constant energy rate. -/
theorem pumpKwh_linear (d g x h e : ℝ) :
    pumpKwh d g x h e = pumpKwh d g 1 h e * x := by
  unfold pumpKwh EnergyLib.Foundations.Units.joulesToKwh
    AgriLib.WaterIrrigation.pumpEnergy
  ring

theorem pumpRate_pos {d g h e : ℝ} (hd : 0 < d) (hg : 0 < g)
    (hh : 0 < h) (he : 0 < e) : 0 < pumpKwh d g 1 h e := by
  unfold pumpKwh EnergyLib.Foundations.Units.joulesToKwh
    AgriLib.WaterIrrigation.pumpEnergy
  positivity

/-- Aggregate physical pumping energy is exactly the linear energy ledger. -/
theorem totalPumpKwh (d g : ℝ) (head efficiency x : ι → ℝ) :
    (∑ i, pumpKwh d g (x i) (head i) (efficiency i)) =
      ∑ i, pumpKwh d g 1 (head i) (efficiency i) * x i := by
  exact Finset.sum_congr rfl fun i _ ↦ pumpKwh_linear _ _ _ _ _

/-- Native MEL quadratic cost applied to the actual unmet irrigation amounts. -/
def loss (η need x : ι → ℝ) : ℝ :=
  QuadraticKnapsack.cost η (fun i ↦ need i - x i)

/-- Water and energy are separate hard constraints. -/
def feasible (need k : ι → ℝ) (W E : ℝ) (x : ι → ℝ) : Prop :=
  (∀ i, 0 ≤ x i) ∧ (∀ i, x i ≤ need i) ∧
    (∑ i, x i) ≤ W ∧ (∑ i, k i * x i) ≤ E

/-- Allocation at nonnegative water and electricity scarcity prices. -/
def atPrices (η need k : ι → ℝ) (p q : ℝ) : ι → ℝ :=
  fun i ↦ max 0 (need i - (p + q * k i) / (2 * η i))

omit [Fintype ι] in
theorem atPrices_nonneg (η need k : ι → ℝ) (p q : ℝ) (i : ι) :
    0 ≤ atPrices η need k p q i := le_max_left _ _

omit [Fintype ι] in
theorem atPrices_le_need {η need k : ι → ℝ} {p q : ℝ}
    (hη : ∀ i, 0 < η i) (hn : ∀ i, 0 ≤ need i) (hk : ∀ i, 0 ≤ k i)
    (hp : 0 ≤ p) (hq : 0 ≤ q) (i : ι) :
    atPrices η need k p q i ≤ need i := by
  unfold atPrices
  exact max_le (hn i) (sub_le_self _ (div_nonneg (add_nonneg hp
    (mul_nonneg hq (hk i))) (mul_nonneg (by norm_num) (hη i).le)))

omit [Fintype ι] in
/-- The residual of stationarity is nonnegative against every nonnegative comparison
allocation. At zero delivery, stationarity is one-sided. -/
theorem stationarity_nonneg {η need k y : ι → ℝ} {p q : ℝ}
    (hη : ∀ i, 0 < η i) (hy : ∀ i, 0 ≤ y i) (i : ι) :
    0 ≤ (2 * η i * (need i - atPrices η need k p q i) - p - q*k i) *
      (atPrices η need k p q i - y i) := by
  unfold atPrices
  by_cases h : 0 ≤ need i - (p + q * k i) / (2 * η i)
  · rw [max_eq_right h]
    have heq : 2 * η i * (need i - (need i - (p + q * k i) / (2 * η i))) -
        p - q * k i = 0 := by
      field_simp [(hη i).ne']
      ring
    rw [heq, zero_mul]
  · rw [max_eq_left (le_of_not_ge h)]
    have hj : need i * (2 * η i) ≤ p + q*k i :=
      (le_div_iff₀ (mul_pos (by norm_num) (hη i))).mp (by linarith)
    exact mul_nonneg_of_nonpos_of_nonpos (by nlinarith) (by linarith [hy i])

/-- Exact loss ledger with two physical resource prices and the stationarity residual. -/
theorem loss_gap (η need k x y : ι → ℝ) (p q : ℝ) :
    loss η need y - loss η need x =
      (∑ i, η i * (y i - x i)^2) +
      p * ((∑ i, x i) - ∑ i, y i) +
      q * ((∑ i, k i*x i) - ∑ i, k i*y i) +
      ∑ i, (2*η i*(need i-x i)-p-q*k i)*(x i-y i) := by
  unfold loss QuadraticKnapsack.cost
  rw [← Finset.sum_sub_distrib, ← Finset.sum_sub_distrib,
    ← Finset.sum_sub_distrib, Finset.mul_sum, Finset.mul_sum,
    ← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun i _ ↦ by ring

/-- A feasible price response with complementary slackness is globally optimal for every
comparison schedule satisfying both resource budgets. It gives a quantitative loss gap. -/
theorem certified_loss_gap {η need k y : ι → ℝ} {p q W E : ℝ}
    (hη : ∀ i, 0 < η i)
    (hy : feasible need k W E y)
    (hw : p * (W - ∑ i, atPrices η need k p q i) = 0)
    (he : q * (E - ∑ i, k i * atPrices η need k p q i) = 0) :
    (∑ i, η i * (y i - atPrices η need k p q i)^2) +
      p * (W - ∑ i, y i) + q * (E - ∑ i, k i*y i) ≤
      loss η need y - loss η need (atPrices η need k p q) := by
  rw [loss_gap η need k _ y p q]
  have hstation : 0 ≤ ∑ i, (2*η i*(need i-atPrices η need k p q i)-p-q*k i)*
      (atPrices η need k p q i-y i) :=
    Finset.sum_nonneg fun i _ ↦ stationarity_nonneg hη hy.1 i
  nlinarith only [hstation, hw, he]

/-- The same certificate gives a supporting lower bound at *changed* water and energy
budgets, even when only one of them is relaxed. -/
theorem changed_budget_certificate {η need k y : ι → ℝ} {p q W E W' E' : ℝ}
    (hη : ∀ i, 0 < η i) (hp : 0 ≤ p) (hq : 0 ≤ q)
    (hy : feasible need k W' E' y)
    (hw : p * (W - ∑ i, atPrices η need k p q i) = 0)
    (he : q * (E - ∑ i, k i * atPrices η need k p q i) = 0) :
    loss η need (atPrices η need k p q) - loss η need y ≤
      p*(W'-W) + q*(E'-E) := by
  have hgap := loss_gap η need k (atPrices η need k p q) y p q
  have hstation : 0 ≤ ∑ i, (2*η i*(need i-atPrices η need k p q i)-p-q*k i)*
      (atPrices η need k p q i-y i) :=
    Finset.sum_nonneg fun i _ ↦ stationarity_nonneg hη hy.1 i
  have hsq : 0 ≤ ∑ i, η i * (y i - atPrices η need k p q i)^2 :=
    Finset.sum_nonneg fun i _ ↦ mul_nonneg (hη i).le (sq_nonneg _)
  have hwater := mul_nonneg hp (sub_nonneg.mpr hy.2.2.1)
  have henergy := mul_nonneg hq (sub_nonneg.mpr hy.2.2.2)
  nlinarith only [hgap, hstation, hsq, hw, he, hwater, henergy]

/-- With positive penalty rates, the certified schedule is the unique optimum. -/
theorem certified_strict_optimum {η need k y : ι → ℝ} {p q W E : ℝ}
    (hη : ∀ i, 0 < η i) (hp : 0 ≤ p) (hq : 0 ≤ q)
    (hy : feasible need k W E y)
    (hw : p * (W - ∑ i, atPrices η need k p q i) = 0)
    (he : q * (E - ∑ i, k i * atPrices η need k p q i) = 0)
    (hne : y ≠ atPrices η need k p q) :
    loss η need (atPrices η need k p q) < loss η need y := by
  have hgap := certified_loss_gap hη hy hw he
  have hwater := mul_nonneg hp (sub_nonneg.mpr hy.2.2.1)
  have henergy := mul_nonneg hq (sub_nonneg.mpr hy.2.2.2)
  obtain ⟨i, hi⟩ := Function.ne_iff.mp hne
  have hsq : 0 < ∑ i, η i * (y i - atPrices η need k p q i)^2 :=
    Finset.sum_pos' (fun i _ ↦ mul_nonneg (hη i).le (sq_nonneg _))
      ⟨i, Finset.mem_univ i, mul_pos (hη i) (sq_pos_of_ne_zero (sub_ne_zero.mpr hi))⟩
  linarith

/-- Hypothetical fixed positive pump parameters, chosen only for exact arithmetic. -/
def demoRate (i : Fin 2) : ℝ :=
  pumpKwh 3600000 1 1 (if i = 0 then 1 else 2) 1

def demoNeed (i : Fin 2) : ℝ := if i = 0 then 4 else 5

theorem demo_rate : demoRate 0 = 1 ∧ demoRate 1 = 2 := by
  norm_num [demoRate, pumpKwh, EnergyLib.Foundations.Units.joulesToKwh,
    AgriLib.WaterIrrigation.pumpEnergy]

theorem demo_prices : atPrices (fun _ ↦ 1) demoNeed demoRate 2 2 = fun _ ↦ 2 := by
  funext i
  fin_cases i <;> norm_num [atPrices, demoNeed, demo_rate.1, demo_rate.2]

theorem demo_feasible : feasible demoNeed demoRate 4 6 (fun _ ↦ 2) := by
  refine ⟨fun _ ↦ by norm_num, fun i ↦ ?_, ?_, ?_⟩
  · fin_cases i <;> norm_num [demoNeed]
  · norm_num [Fin.sum_univ_two]
  · norm_num [Fin.sum_univ_two, demo_rate.1, demo_rate.2]

theorem demo_optimal (y : Fin 2 → ℝ) (hy : feasible demoNeed demoRate 4 6 y) :
    loss (fun _ ↦ 1) demoNeed (fun _ ↦ 2) ≤ loss (fun _ ↦ 1) demoNeed y := by
  have h := certified_loss_gap (η := fun _ : Fin 2 ↦ 1) (p := 2) (q := 2)
    (fun _ ↦ by norm_num) hy
    (by rw [demo_prices]; norm_num [Fin.sum_univ_two])
    (by rw [demo_prices]; norm_num [Fin.sum_univ_two, demo_rate.1, demo_rate.2])
  rw [demo_prices] at h
  have hs : 0 ≤ ∑ i : Fin 2, (1 : ℝ) * (y i - 2)^2 :=
    Finset.sum_nonneg fun _ _ ↦ by positivity
  have hw := hy.2.2.1
  have he := hy.2.2.2
  linarith

/-- Ignoring the energy constraint can propose a schedule within the water cap but above
available kWh. -/
theorem demo_water_only_falsifier :
    (∑ i : Fin 2, (if i = 0 then 0 else 4 : ℝ)) ≤ 4 ∧
    6 < ∑ i : Fin 2, demoRate i * (if i = 0 then 0 else 4 : ℝ) := by
  norm_num [Fin.sum_univ_two, demo_rate.1, demo_rate.2]

end PumpScarcityBridge
