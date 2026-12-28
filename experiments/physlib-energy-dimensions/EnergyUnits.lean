-- SPDX-License-Identifier: 0BSD
import Physlib.Units.WithDim.Energy
import EnergyLib.Foundations.Units
import EnergyLib.Storage.PrefixCapacity

/-!
# An opt-in Physlib / EnergyLib storage bridge

Physlib 7d983883c51c3b2519026b9fff4a1d9d6bc44ad2 (Apache-2.0, Joseph Tooby-Smith)
supplies the actual dimensional energy carrier. EnergyLib #2
fb75282f4e6dfb4475e4a4faa1429d9eb987a134 supplies the finite ideal signed-net
storage model. Both use Lean 4.36.0 and Mathlib fc4f59e5. This experiment does
not imply compatibility with Physlib's newer master.

The model is a prescribed, lossless, unconstrained-rate schedule; this is not
a battery safety or efficiency certificate. No library depends on the other.
-/

noncomputable section
namespace Lightcone.EnergyUnits

open Dimensionful CarriesDimension LTMCTUnitChoices
open EnergyLib.Storage
open EnergyLib.Foundations.Units

/-- Read an actual dimensional energy in the supplied unit choice. -/
def reading (u : LTMCTUnitChoices) (e : DimEnergy) : ℝ := (e u).val

/-- Lift a signed real joule amount to the native dimensional energy carrier. -/
def ofJoules (j : ℝ) : DimEnergy := toDimensionful SI ⟨j⟩

/-- Lift a signed kWh amount, using the native SI scale. -/
def ofKwh (k : ℝ) : DimEnergy := ofJoules (3600000 * k)

/-- A native physical energy expressed numerically in kWh. -/
def kwh (e : DimEnergy) : ℝ := joulesToKwh (reading SI e)

theorem ofJoules_SI (j : ℝ) : reading SI (ofJoules j) = j := by
  simp [reading, ofJoules]

theorem ofKwh_SI (k : ℝ) : reading SI (ofKwh k) = 3600000 * k := by
  rw [ofKwh, ofJoules_SI]

theorem one_joule : ofJoules 1 = DimEnergy.joule := rfl

theorem one_kwh : ofKwh 1 = DimEnergy.kilowattHour := by
  simp [ofKwh, ofJoules, DimEnergy.kilowattHour]

theorem kwh_ofKwh (k : ℝ) : kwh (ofKwh k) = k := by
  rw [kwh, ofKwh_SI]
  unfold joulesToKwh
  ring

theorem ofKwh_kwh (e : DimEnergy) : ofKwh (kwh e) = e := by
  unfold ofKwh ofJoules
  apply (toDimensionful SI).symm.injective
  rw [Equiv.symm_apply_apply]
  apply WithDim.ext
  change 3600000 * kwh e = reading SI e
  unfold kwh joulesToKwh
  ring

/-- The exact same positive scalar converts every energy quantity at once. -/
theorem reading_scale (u v : LTMCTUnitChoices) (e : DimEnergy) :
    reading v e = (u.dimScale v (dim (WithDim
      (Dimension.M𝓭 * Dimension.L𝓭 * Dimension.L𝓭 *
        Dimension.T𝓭⁻¹ * Dimension.T𝓭⁻¹) ℝ)) : ℝ) * reading u e := by
  unfold reading
  rw [e.2 u v, WithDim.smul_val_units]
  rfl

/-- Scalar storage feasibility is unchanged by a common positive unit rescaling. -/
theorem feasible_scale_iff (n : ℕ) (reserve capacity initial : ℝ)
    (net state : ℕ → ℝ) (d : ℝ) (hd : 0 < d) :
    Feasible n (d * reserve) (d * capacity) (d * initial)
      (fun t => d * net t) (fun t => d * state t) ↔
    Feasible n reserve capacity initial net state := by
  constructor
  · intro h
    refine ⟨mul_left_cancel₀ hd.ne' h.1, ?_, ?_⟩
    · intro k hk
      apply mul_left_cancel₀ hd.ne'
      rw [mul_add]
      exact h.2.1 k hk
    · intro k hk
      exact ⟨(mul_le_mul_iff_right₀ hd).mp (h.2.2 k hk).1,
        (mul_le_mul_iff_right₀ hd).mp (h.2.2 k hk).2⟩
  · intro h
    refine ⟨congrArg (fun x => d * x) h.1, ?_, ?_⟩
    · intro k hk
      change d * state (k + 1) = d * state k + d * net k
      rw [h.2.1 k hk, mul_add]
    · intro k hk
      exact ⟨(mul_le_mul_iff_right₀ hd).mpr (h.2.2 k hk).1,
        (mul_le_mul_iff_right₀ hd).mpr (h.2.2 k hk).2⟩

/-- Feasibility of a physical energy trajectory, checked in every unit choice. -/
def PhysicalFeasible (n : ℕ) (reserve capacity initial : DimEnergy)
    (net state : ℕ → DimEnergy) : Prop :=
  ∀ u, Feasible n (reading u reserve) (reading u capacity) (reading u initial)
    (fun t => reading u (net t)) (fun t => reading u (state t))

/-- Any single unit choice is a complete verification of the physical trajectory. -/
theorem physical_iff_reading (n : ℕ) (reserve capacity initial : DimEnergy)
    (net state : ℕ → DimEnergy) (u : LTMCTUnitChoices) :
    PhysicalFeasible n reserve capacity initial net state ↔
    Feasible n (reading u reserve) (reading u capacity) (reading u initial)
      (fun t => reading u (net t)) (fun t => reading u (state t)) := by
  constructor
  · intro h
    exact h u
  · intro h v
    simp only [reading_scale u v]
    apply (feasible_scale_iff _ _ _ _ _ _ _ _).mpr h
    exact_mod_cast LTMCTUnitChoices.dimScale_pos u v _

/-- The scalar kWh ledger is equivalent to the native physical feasibility certificate. -/
theorem physical_kwh_iff (n : ℕ) (reserve capacity initial : ℝ)
    (net state : ℕ → ℝ) :
    PhysicalFeasible n (ofKwh reserve) (ofKwh capacity) (ofKwh initial)
      (fun t => ofKwh (net t)) (fun t => ofKwh (state t)) ↔
    Feasible n reserve capacity initial net state := by
  rw [physical_iff_reading _ _ _ _ _ _ SI]
  simp only [ofKwh_SI]
  exact feasible_scale_iff _ _ _ _ _ _ _ (by norm_num)

/-- Native arbitrary dimensional energies admit a feasible physical trajectory
exactly when EnergyLib's scalar required-capacity certificate fits in kWh. -/
theorem physical_free_initial_iff (n : ℕ) (reserve capacity : DimEnergy)
    (net : ℕ → DimEnergy) :
    (∃ initial state, PhysicalFeasible n reserve capacity initial net state) ↔
      requiredCapacity n (kwh reserve) (fun t => kwh (net t)) ≤ kwh capacity := by
  rw [← free_initial_iff]
  constructor
  · rintro ⟨initial, state, h⟩
    refine ⟨kwh initial, fun t => kwh (state t), ?_⟩
    apply (physical_kwh_iff _ _ _ _ _ _).mp
    simpa only [ofKwh_kwh] using h
  · rintro ⟨initial, state, h⟩
    refine ⟨ofKwh initial, fun t => ofKwh (state t), ?_⟩
    have ht := (physical_kwh_iff _ _ _ _ _ _).mpr h
    simpa only [ofKwh_kwh] using ht

/-- EnergyLib's actual three-period example lifts to dimensional energies,
requiring 5 kWh and initial energy 3 kWh. -/
theorem example_physical :
    ∃ state, PhysicalFeasible 3 (ofKwh 0) (ofKwh 5) (ofKwh 3)
      (fun t => ofKwh (exampleNet t)) state := by
  obtain ⟨s, hs⟩ := example_feasible
  exact ⟨fun t => ofKwh (s t), (physical_kwh_iff _ _ _ _ _ _).mpr hs⟩

/-- Even arbitrary native physical states cannot squeeze this schedule into less than
five kWh, regardless of which units were used to certify the trajectory. -/
theorem example_lower (C : DimEnergy)
    (h : ∃ initial state, PhysicalFeasible 3 (ofKwh 0) C initial
      (fun t => ofKwh (exampleNet t)) state) : 5 ≤ kwh C := by
  obtain ⟨initial, state, hs⟩ := h
  apply example_capacity_lower
  refine ⟨kwh initial, fun t => kwh (state t), ?_⟩
  apply (physical_kwh_iff _ _ _ _ _ _).mp
  simpa only [ofKwh_kwh] using hs

#print axioms one_kwh
#print axioms ofKwh_kwh
#print axioms reading_scale
#print axioms feasible_scale_iff
#print axioms physical_iff_reading
#print axioms physical_kwh_iff
#print axioms physical_free_initial_iff
#print axioms example_physical
#print axioms example_lower

end Lightcone.EnergyUnits
