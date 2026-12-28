/-
Copyright (c) 2026 Sven Hardy Benson.
SPDX-License-Identifier: 0BSD
-/
module

public import AgriLib.WaterIrrigation
public import WaveLib.OnePole
public import EnergyLib.Storage.PrefixCapacity

/-!
# Irrigation pump smoothing and exact ideal tank capacity

An opt-in integration of three libraries, without a dependency in any of them.
All periods have the same duration. The tank is lossless and the withdrawals
are prescribed nonnegative volumes. Rational filter samples are cast to the
real-valued water-balance API. EnergyLib's additive storage certificate is
used on the volume ledger (not a claim that water volume is electrical energy).
No pump hydraulics, intersample constraints, tariffs, or empirical savings are modeled.
-/

@[expose] public section

namespace Lightcone.IrrigationPumpBridge

open AgriLib.WaterIrrigation EnergyLib.Storage

noncomputable section

/-- The native one-pole filter, with unit DC gain. -/
def q (α : ℚ) (d : ℕ → ℚ) (q₀ : ℚ) : ℕ → ℚ :=
  WaveLib.onePole α (fun t => (1 - α) * d t) q₀

/-- Pumped volume in period t advances the filter to sample t+1. -/
def net (α : ℚ) (d : ℕ → ℚ) (q₀ : ℚ) (t : ℕ) : ℝ :=
  (q α d q₀ (t + 1) : ℝ) - (d t : ℝ)

/-- The actual filter step, with no extra mathematical model. -/
theorem q_succ (α : ℚ) (d : ℕ → ℚ) (q₀ : ℚ) (t : ℕ) :
    q α d q₀ (t + 1) = α * q α d q₀ t + (1 - α) * d t :=
  WaveLib.onePole_succ _ _ _ _

/-- With nonnegative demands and initialization, every pumped volume is nonnegative. -/
theorem q_nonneg {α q₀ : ℚ} {d : ℕ → ℚ} (hα : 0 ≤ α) (hα' : α ≤ 1)
    (h₀ : 0 ≤ q₀) (hd : ∀ t, 0 ≤ d t) (t : ℕ) : 0 ≤ q α d q₀ t := by
  induction t with
  | zero => exact h₀
  | succ t ih =>
    rw [q_succ]
    exact add_nonneg (mul_nonneg hα ih) (mul_nonneg (sub_nonneg.mpr hα') (hd t))

/-- One-period mismatch is a discrete difference of the filtered state. -/
theorem net_eq {α q₀ : ℚ} (hα : α < 1) (d : ℕ → ℚ) (t : ℕ) :
    net α d q₀ t =
      ((α : ℝ) / (1 - (α : ℝ))) * ((q α d q₀ t : ℝ) - (q α d q₀ (t + 1) : ℝ)) := by
  have hs : (q α d q₀ (t + 1) : ℝ) =
      (α : ℝ) * (q α d q₀ t : ℝ) + (1 - (α : ℝ)) * (d t : ℝ) := by
    exact_mod_cast q_succ α d q₀ t
  have h : (α : ℝ) < 1 := by exact_mod_cast hα
  unfold net
  rw [hs]
  field_simp [ne_of_gt (sub_pos.mpr h)]
  ring

/-- Exact cumulative tank mismatch at every boundary, including the initial zero. -/
theorem prefix_eq {α q₀ : ℚ} (hα : α < 1) (d : ℕ → ℚ) (k : ℕ) :
    cumEnergy (net α d q₀) k =
      ((α : ℝ) / (1 - (α : ℝ))) * ((q₀ : ℝ) - (q α d q₀ k : ℝ)) := by
  induction k with
  | zero => simp [q]
  | succ k ih =>
    rw [prefix_succ, ih, net_eq hα d k]
    ring

/-- AgriLib water-balance feasibility for the actual filter-driven tank. -/
def TankFeasible (n : ℕ) (reserve capacity initial : ℝ)
    (α : ℚ) (d : ℕ → ℚ) (q₀ : ℚ) (state : ℕ → ℝ) : Prop :=
  state 0 = initial ∧
    (∀ t < n, state (t + 1) =
      waterBalance (state t) (q α d q₀ (t + 1) : ℝ) 0 (d t : ℝ) 0 0) ∧
    (∀ t ≤ n, reserve ≤ state t ∧ state t ≤ capacity)

/-- The water API and storage API have precisely the same ideal volume ledger. -/
theorem tank_iff_storage (n : ℕ) (reserve capacity initial : ℝ)
    (α : ℚ) (d : ℕ → ℚ) (q₀ : ℚ) (state : ℕ → ℝ) :
    TankFeasible n reserve capacity initial α d q₀ state ↔
      Feasible n reserve capacity initial (net α d q₀) state := by
  unfold TankFeasible Feasible waterBalance net
  simp only [add_zero, sub_zero]
  constructor <;> rintro ⟨h₀, hstep, hbounds⟩ <;>
    refine ⟨h₀, ?_, hbounds⟩ <;> intro t ht <;> rw [hstep t ht] <;> ring

/-- Exact attained capacity from all pairs of boundary filter samples.
This pairwise form avoids any new extrema or storage representation. -/
theorem free_tank_iff {α q₀ : ℚ} (hα : α < 1) (d : ℕ → ℚ)
    (n : ℕ) (reserve capacity : ℝ) :
    (∃ initial state, TankFeasible n reserve capacity initial α d q₀ state) ↔
      ∀ i ≤ n, ∀ j ≤ n, reserve +
        ((α : ℝ) / (1 - (α : ℝ))) * ((q α d q₀ i : ℝ) - (q α d q₀ j : ℝ)) ≤ capacity := by
  simp only [tank_iff_storage, free_initial_iff]
  constructor
  · intro h i hi j hj
    have hmin := (prefix_mem_interval (net α d q₀) hi).1
    have hmax := (prefix_mem_interval (net α d q₀) hj).2
    rw [prefix_eq hα d i] at hmin
    rw [prefix_eq hα d j] at hmax
    unfold requiredCapacity at h
    linarith only [h, hmin, hmax]
  · intro h
    obtain ⟨i, hi, hei⟩ := minPrefix_attained n (net α d q₀)
    obtain ⟨j, hj, hej⟩ := maxPrefix_attained n (net α d q₀)
    have hh := h i hi j hj
    unfold requiredCapacity
    rw [← hei, ← hej, prefix_eq hα d i, prefix_eq hα d j]
    linarith only [hh]

/-- Fixed initialization uses the native attained-prefix criterion. -/
theorem fixed_tank_iff (α q₀ : ℚ) (d : ℕ → ℚ) (n : ℕ) (reserve capacity initial : ℝ) :
    (∃ state, TankFeasible n reserve capacity initial α d q₀ state) ↔
      reserve ≤ initial + minPrefix n (net α d q₀) ∧
        initial + maxPrefix n (net α d q₀) ≤ capacity := by
  simp only [tank_iff_storage, fixed_initial_iff]

/-- A positive filter coefficient requires exact filter-state return for cyclic water storage. -/
theorem cyclic_tank_iff {α q₀ : ℚ} {d : ℕ → ℚ} {n : ℕ}
    {reserve capacity initial : ℝ} {state : ℕ → ℝ} (hα : 0 < α) (hα' : α < 1)
    (h : TankFeasible n reserve capacity initial α d q₀ state) :
    state n = state 0 ↔ q α d q₀ n = q₀ := by
  rw [cyclic_iff ((tank_iff_storage n reserve capacity initial α d q₀ state).mp h),
    prefix_eq hα' d n]
  have hp : 0 < (α : ℝ) := by exact_mod_cast hα
  have hlt : (α : ℝ) < 1 := by exact_mod_cast hα'
  have hn : ((α : ℝ) / (1 - (α : ℝ))) ≠ 0 := ne_of_gt (div_pos hp (sub_pos.mpr hlt))
  rw [mul_eq_zero]
  simp only [hn, false_or, sub_eq_zero]
  exact ⟨fun he => by exact_mod_cast he.symm, fun he => by exact_mod_cast he.symm⟩

/-- No filtering at alpha zero implies cyclic storage regardless of filter initialization. -/
theorem zero_alpha_cyclic {q₀ : ℚ} {d : ℕ → ℚ} {n : ℕ}
    {reserve capacity initial : ℝ} {state : ℕ → ℝ}
    (h : TankFeasible n reserve capacity initial 0 d q₀ state) : state n = state 0 := by
  apply (cyclic_iff ((tank_iff_storage n reserve capacity initial 0 d q₀ state).mp h)).mpr
  rw [prefix_eq (by norm_num) d n]
  norm_num

/-- Constant density, gravity, head and positive efficiency imply a linear
translation from volume to modeled pump energy. -/
theorem energy_linear (density gravity head efficiency volume : ℝ) :
    pumpEnergy density gravity volume head efficiency =
      (density * gravity * head / efficiency) * volume := by
  unfold pumpEnergy
  ring

/-- First withdrawal zero, second two; later periods irrelevant. -/
def demand (t : ℕ) : ℚ := if t = 1 then 2 else 0

theorem example_samples :
    q (1/2) demand (4/3) 1 = 2/3 ∧ q (1/2) demand (4/3) 2 = 4/3 := by
  norm_num [q, WaveLib.onePole, demand]

/-- Actual capacity exactly two thirds, using the native free-initial criterion. -/
theorem example_capacity (C : ℝ) :
    (∃ initial state, TankFeasible 2 0 C initial (1/2) demand (4/3) state) ↔ 2/3 ≤ C := by
  rw [free_tank_iff (by norm_num)]
  constructor
  · intro h
    have hh := h 0 (by omega) 1 (by omega)
    norm_num [q, WaveLib.onePole, demand] at hh
    linarith
  · intro h i hi j hj
    interval_cases i <;> interval_cases j <;>
      norm_num [q, WaveLib.onePole, demand] <;> linarith

/-- At that capacity, opening empty is feasible and cyclic. -/
theorem example_empty_cyclic :
    ∃ state, TankFeasible 2 0 (2/3) 0 (1/2) demand (4/3) state ∧ state 2 = state 0 := by
  have he : ∃ state, Feasible 2 0 (2/3) 0 (net (1/2) demand (4/3)) state := by
    apply (exists_feasible_iff 2 0 (2/3) 0 _).mpr
    intro k hk
    interval_cases k <;> norm_num [prefix_eq (by norm_num : (1/2 : ℚ) < 1), q, WaveLib.onePole, demand]
  obtain ⟨state, hs⟩ := he
  have ht := (tank_iff_storage 2 0 (2/3) 0 (1/2) demand (4/3) state).mpr hs
  refine ⟨state, ht, (cyclic_tank_iff (by norm_num) (by norm_num) ht).mpr ?_⟩
  exact example_samples.2

/-- Peak volume drops from 2 to 4/3, with total volume still 2.
For positive constant energy-per-volume, the same ratio holds for peak energy. -/
theorem example_peak_and_total :
    max (q (1/2) demand (4/3) 1) (q (1/2) demand (4/3) 2) =
      (2/3) * max (demand 0) (demand 1) ∧
    q (1/2) demand (4/3) 1 + q (1/2) demand (4/3) 2 = demand 0 + demand 1 := by
  norm_num [q, WaveLib.onePole, demand]

/-- Zero filter initialization loses one unit over these two periods. -/
theorem example_zero_init_deficit :
    cumEnergy (net (1/2) demand 0) 2 = -1 := by
  norm_num [prefix_eq (by norm_num : (1/2 : ℚ) < 1), q, WaveLib.onePole, demand]

/-- No capacity and no opening tank volume can make the zero-initialized
two-period filter schedule cyclic. -/
theorem example_zero_init_not_cyclic (C x : ℝ) (state : ℕ → ℝ)
    (h : TankFeasible 2 0 C x (1/2) demand 0 state) : state 2 ≠ state 0 := by
  intro he
  have hz := (cyclic_iff ((tank_iff_storage 2 0 C x (1/2) demand 0 state).mp h)).mp he
  rw [example_zero_init_deficit] at hz
  norm_num at hz

end
end Lightcone.IrrigationPumpBridge
