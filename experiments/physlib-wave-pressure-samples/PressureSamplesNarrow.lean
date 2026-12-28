-- SPDX-License-Identifier: 0BSD
import Physlib.Units.WithDim.Pressure
import Physlib.Units.WithDim.Area
import Physlib.Units.WithDim.Energy
import WaveLib.Seed.Metrics
import Mathlib.Tactic.Abel
import Mathlib.Tactic.Ring
import Mathlib.Tactic.NormNum

/-!
# Calibrated pressure-sample energy in native dimensional units

A finite pressure trace describes a prescribed rectangular-held measurement.
The constant area, duration per sample and specific acoustic impedance
calibrate a conditional energy proxy using the plane progressive-wave
relation intensity = pressure² / impedance. This model does not assert that
an arbitrary pressure trace represents a progressive acoustic wave or that
the proxy measures true radiated energy in general.
-/

noncomputable section
namespace Lightcone.PressureSamples

open Dimension Dimensionful CarriesDimension LTMCTUnitChoices NNReal
open WaveLib.Metrics

abbrev pDim := M𝓭 * L𝓭⁻¹ * T𝓭⁻¹ * T𝓭⁻¹
abbrev aDim := L𝓭 * L𝓭
abbrev zDim := M𝓭 * L𝓭⁻¹ * L𝓭⁻¹ * T𝓭⁻¹
abbrev eDim := M𝓭 * L𝓭 * L𝓭 * T𝓭⁻¹ * T𝓭⁻¹

/-- Local tag for a duration expressed in native Physlib dimensionful units. -/
abbrev Duration := Dimensionful (WithDim T𝓭 ℝ)

/-- Specific acoustic impedance, not electrical impedance. SI is Pa·s/m. -/
abbrev SpecificImpedance := Dimensionful (WithDim zDim ℝ)

/-- Reading of a native dimensionful real quantity. -/
def readReal {d : Dimension LTMCTDimensionBase}
    (u : LTMCTUnitChoices) (x : Dimensionful (WithDim d ℝ)) : ℝ := (x u).val

/-- Reading of nonnegative native dimensionful data (area). -/
def readNN {d : Dimension LTMCTDimensionBase}
    (u : LTMCTUnitChoices) (x : Dimensionful (WithDim d ℝ≥0)) : ℝ := (x u).val

theorem readReal_scale {d : Dimension LTMCTDimensionBase}
    (u v : LTMCTUnitChoices) (x : Dimensionful (WithDim d ℝ)) :
    readReal v x = (u.dimScale v d : ℝ) * readReal u x := by
  unfold readReal
  rw [x.2 u v, WithDim.smul_val_units]
  rfl

theorem readNN_scale {d : Dimension LTMCTDimensionBase}
    (u v : LTMCTUnitChoices) (x : Dimensionful (WithDim d ℝ≥0)) :
    readNN v x = (u.dimScale v d : ℝ) * readNN u x := by
  unfold readNN
  rw [x.2 u v, WithDim.smul_val_units, smul_eq_mul, NNReal.coe_mul]
  rfl

theorem readReal_self {d : Dimension LTMCTDimensionBase}
    (u : LTMCTUnitChoices) (r : ℝ) :
    readReal u (toDimensionful u (⟨r⟩ : WithDim d ℝ)) = r := by
  simp [readReal]

theorem readNN_self {d : Dimension LTMCTDimensionBase}
    (u : LTMCTUnitChoices) (r : ℝ≥0) :
    readNN u (toDimensionful u (⟨r⟩ : WithDim d ℝ≥0)) = (r : ℝ) := by
  simp [readNN]

/-- The physical dimensions, including the impedance denominator, really cancel to energy. -/
theorem calibration_dimension : aDim * T𝓭 * pDim * pDim * zDim⁻¹ = eDim := by
  unfold aDim pDim zDim eDim
  apply Dimension.ext
  intro b
  simp only [Dimension.mul_exponent, Dimension.inv_exponent]
  abel

/-- WaveLib squared samples scale quadratically under numerical unit changes. -/
theorem sampleEnergy_scale {N : ℕ} (x : Fin N → ℝ) (r : ℝ) :
    sampleEnergy (fun i => r * x i) = r ^ 2 * sampleEnergy x := by
  unfold sampleEnergy
  simp only [mul_pow, Finset.mul_sum]

/-- The calibrated model's numerical energy in the selected unit system. -/
def calibratedRead {N : ℕ} (u : LTMCTUnitChoices) (p : Fin N → DimPressure)
    (A : DimArea) (dt : Duration) (Z : SpecificImpedance) : ℝ :=
  readNN u A * readReal u dt / readReal u Z *
    sampleEnergy (fun i => readReal u (p i))

theorem calibratedRead_scale {N : ℕ} (u v : LTMCTUnitChoices)
    (p : Fin N → DimPressure) (A : DimArea) (dt : Duration) (Z : SpecificImpedance) :
    calibratedRead v p A dt Z = (u.dimScale v eDim : ℝ) * calibratedRead u p A dt Z := by
  have hd : (u.dimScale v eDim : ℝ) =
      (u.dimScale v aDim : ℝ) * (u.dimScale v T𝓭 : ℝ) *
      (u.dimScale v pDim : ℝ) ^ 2 / (u.dimScale v zDim : ℝ) := by
    rw [← calibration_dimension]
    simp only [map_mul, map_inv, NNReal.coe_mul, NNReal.coe_inv, div_eq_mul_inv]
    ring
  unfold calibratedRead
  rw [readNN_scale u v A, readReal_scale u v dt, readReal_scale u v Z]
  have hp : (fun i => readReal v (p i)) =
      fun i => (u.dimScale v pDim : ℝ) * readReal u (p i) := by
    funext i
    exact readReal_scale u v (p i)
  rw [hp, sampleEnergy_scale, hd]
  simp only [div_eq_mul_inv, mul_inv_rev]
  ring

/-- A native Physlib physical energy obtained from the explicitly calibrated model. -/
def calibratedEnergy {N : ℕ} (p : Fin N → DimPressure) (A : DimArea)
    (dt : Duration) (Z : SpecificImpedance) : DimEnergy :=
  toDimensionful SI ⟨calibratedRead SI p A dt Z⟩

/-- The same native energy is returned in every choice of physical units. -/
theorem calibratedEnergy_read {N : ℕ} (u : LTMCTUnitChoices)
    (p : Fin N → DimPressure) (A : DimArea) (dt : Duration) (Z : SpecificImpedance) :
    readReal u (calibratedEnergy p A dt Z) = calibratedRead u p A dt Z := by
  rw [readReal_scale SI u]
  change (SI.dimScale u eDim : ℝ) * readReal SI (calibratedEnergy p A dt Z) = _
  rw [calibratedEnergy, readReal_self, ← calibratedRead_scale]

/-- Positive calibration produces a nonnegative physical energy reading. -/
theorem calibratedEnergy_nonneg {N : ℕ} (u : LTMCTUnitChoices)
    (p : Fin N → DimPressure) (A : DimArea) (dt : Duration) (Z : SpecificImpedance)
    (hdt : 0 ≤ readReal u dt) (hZ : 0 < readReal u Z) :
    0 ≤ readReal u (calibratedEnergy p A dt Z) := by
  rw [calibratedEnergy_read, calibratedRead]
  exact mul_nonneg (div_nonneg (mul_nonneg (NNReal.coe_nonneg _) hdt) hZ.le)
    (Finset.sum_nonneg fun i _ => sq_nonneg (readReal u (p i)))

/-- A WaveLib peak certificate controls the physically calibrated energy. -/
theorem calibratedEnergy_peak {N : ℕ} (u : LTMCTUnitChoices)
    (p : Fin N → DimPressure) (A : DimArea) (dt : Duration) (Z : SpecificImpedance)
    (hdt : 0 ≤ readReal u dt) (hZ : 0 < readReal u Z)
    (B : ℝ) (hpeak : peakWithin (fun i => readReal u (p i)) B) :
    readReal u (calibratedEnergy p A dt Z) ≤
      readNN u A * readReal u dt / readReal u Z * ((N : ℝ) * B ^ 2) := by
  rw [calibratedEnergy_read, calibratedRead]
  apply mul_le_mul_of_nonneg_left _
    (div_nonneg (mul_nonneg (NNReal.coe_nonneg _) hdt) hZ.le)
  unfold sampleEnergy
  calc
    _ ≤ ∑ _i : Fin N, B ^ 2 := Finset.sum_le_sum fun i _ => by
      rw [← sq_abs]
      exact pow_le_pow_left₀ (abs_nonneg _) (hpeak i) 2
    _ = _ := by simp

/-- Two sample values in pascals, using actual native pressure quantities. -/
def trace (i : Fin 2) : DimPressure :=
  toDimensionful SI ⟨if i = 0 then 1 else 2⟩

/-- One-second rectangular hold, and constant specific impedance. -/
def oneSecond : Duration := toDimensionful SI ⟨1⟩
def impedance (z : ℝ) : SpecificImpedance := toDimensionful SI ⟨z⟩

/-- Identical pressure traces, area and duration but different positive
impedance calibrations give distinct energy. Pressure squared alone is not
a physical energy measurement. -/
theorem impedance_matters :
    readReal SI (calibratedEnergy trace DimArea.squareMeter oneSecond (impedance 2)) = 5/2 ∧
    readReal SI (calibratedEnergy trace DimArea.squareMeter oneSecond (impedance 4)) = 5/4 := by
  simp only [calibratedEnergy_read, calibratedRead, trace, oneSecond, impedance,
    DimArea.squareMeter, readReal_self, readNN_self, sampleEnergy, Fin.sum_univ_succ]
  norm_num

#print axioms calibration_dimension
#print axioms sampleEnergy_scale
#print axioms calibratedRead_scale
#print axioms calibratedEnergy_read
#print axioms calibratedEnergy_nonneg
#print axioms calibratedEnergy_peak
#print axioms impedance_matters
end Lightcone.PressureSamples
