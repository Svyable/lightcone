-- SPDX-License-Identifier: 0BSD
module

public import AgriLib.SoilCrops
public import Chemlib.Foundations.StoichiometricSystemClass
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Open-system nutrient inventory under conserved internal transfers

A thin bridge from Chemlib's native signed stoichiometric changes and conserved weights to
AgriLib's scalar nutrient balance. Imports, exported material and leaching are explicitly
external vectors. Internal redistributions are accounted for exactly once, via the native
conservation law; a conversion within the chosen compartments is not added again as an
external mineralization term.

The identity is algebraic. Physical inventories, feasible extents, nonnegative external flows,
units and the validity of the supplied conservation weights require separate evidence. The
two-compartment example is a mathematical nutrient transfer, not a chemical recipe.
-/

@[expose] public section

noncomputable section

open Matrix
open scoped BigOperators
open Chemlib.Foundations Chemlib.Foundations.Stoichiometry

namespace NutrientMassBridge

variable {M S R : Type*} [Fintype S] [Fintype R] [StoichiometricSystem M S R]

/-- One discrete ledger update: native internal extents plus imports, minus exports and leaching. -/
def update (m : M) (state : S → ℝ) (extent : R → ℝ)
    (imports exports leached : S → ℝ) : S → ℝ :=
  state + StoichiometricSystem.change m extent + imports - exports - leached

/-- The actual scalar AgriLib nutrient balance is the weighted open-system ledger.
The internal change contributes zero under Chemlib's conserved-weight premise. -/
theorem weighted_update_eq_balance (m : M) (w state : S → ℝ) (extent : R → ℝ)
    (imports exports leached : S → ℝ)
    (hw : w ∈ conservationSubspace (castReal (StoichiometricSystem.ν m))) :
    dotProduct w (update m state extent imports exports leached) =
      AgriLib.SoilCrops.nutrientBalance
        (dotProduct w state) (dotProduct w imports) 0
        (dotProduct w exports) (dotProduct w leached) := by
  unfold update AgriLib.SoilCrops.nutrientBalance
  simp only [dotProduct_add, dotProduct_sub, StoichiometricSystem.conserved m hw extent, add_zero]

/-- Without external fluxes the total conserved nutrient amount is unchanged. -/
theorem closed_update_conserved (m : M) (w state : S → ℝ) (extent : R → ℝ)
    (hw : w ∈ conservationSubspace (castReal (StoichiometricSystem.ν m))) :
    dotProduct w (update m state extent 0 0 0) = dotProduct w state := by
  rw [weighted_update_eq_balance m w state extent 0 0 0 hw]
  simp [AgriLib.SoilCrops.nutrientBalance]

/-- The residual change from opening to closing inventory is exactly net external nutrient flux. -/
theorem weighted_update_change (m : M) (w state : S → ℝ) (extent : R → ℝ)
    (imports exports leached : S → ℝ)
    (hw : w ∈ conservationSubspace (castReal (StoichiometricSystem.ν m))) :
    dotProduct w (update m state extent imports exports leached) - dotProduct w state =
      dotProduct w imports - dotProduct w exports - dotProduct w leached := by
  rw [weighted_update_eq_balance m w state extent imports exports leached hw]
  unfold AgriLib.SoilCrops.nutrientBalance
  ring

/-- Actual nonnegative compartment inventories and nonnegative weights give nonnegative
weighted nutrient mass. The linear update alone does not enforce physical nonnegativity. -/
theorem weighted_inventory_nonneg (w state : S → ℝ)
    (hw : ∀ s, 0 ≤ w s) (hs : ∀ s, 0 ≤ state s) :
    0 ≤ dotProduct w state := by
  unfold dotProduct
  exact Finset.sum_nonneg (fun s _ => mul_nonneg (hw s) (hs s))

/-- Positive weights and nonnegative compartment amounts make zero total equivalent
to all compartments being empty. -/
theorem weighted_inventory_zero_iff (w state : S → ℝ)
    (hw : ∀ s, 0 < w s) (hs : ∀ s, 0 ≤ state s) :
    dotProduct w state = 0 ↔ ∀ s, state s = 0 := by
  unfold dotProduct
  rw [Finset.sum_eq_zero_iff_of_nonneg (fun s _ => mul_nonneg (le_of_lt (hw s)) (hs s))]
  simp only [Finset.mem_univ, true_implies]
  constructor
  · intro h s
    exact (mul_eq_zero.mp (h s)).resolve_left (hw s).ne'
  · intro h s
    rw [h s, mul_zero]

/-- Telescoping balance of an arbitrary finite actual state trace satisfying native updates. -/
theorem trace_weighted_balance (m : M) (w : S → ℝ) (state : ℕ → S → ℝ)
    (extent : ℕ → R → ℝ) (imports exports leached : ℕ → S → ℝ)
    (n : ℕ) (hw : w ∈ conservationSubspace (castReal (StoichiometricSystem.ν m)))
    (hstep : ∀ t < n, state (t+1) =
      update m (state t) (extent t) (imports t) (exports t) (leached t)) :
    dotProduct w (state n) = dotProduct w (state 0) +
      ∑ t ∈ Finset.range n,
        (dotProduct w (imports t) - dotProduct w (exports t) - dotProduct w (leached t)) := by
  induction n with
  | zero => simp
  | succ n ih =>
      have hp : ∀ t < n, state (t+1) =
          update m (state t) (extent t) (imports t) (exports t) (leached t) :=
        fun t ht => hstep t (Nat.lt_trans ht (Nat.lt_succ_self n))
      rw [hstep n (Nat.lt_succ_self n), weighted_update_eq_balance m w _ _ _ _ _ hw,
        ih hp, Finset.sum_range_succ]
      unfold AgriLib.SoilCrops.nutrientBalance
      ring

/-- If a trace is physically nonnegative and the weighted total is zero at a boundary,
positive conserved weights exclude hidden positive compartment inventory. -/
theorem trace_zero_inventory_iff (m : M) (w : S → ℝ) (state : ℕ → S → ℝ)
    (extent : ℕ → R → ℝ) (imports exports leached : ℕ → S → ℝ)
    (n : ℕ) (hw : w ∈ conservationSubspace (castReal (StoichiometricSystem.ν m)))
    (hwpos : ∀ s, 0 < w s) (hphys : ∀ s, 0 ≤ state n s)
    (hstep : ∀ t < n, state (t+1) =
      update m (state t) (extent t) (imports t) (exports t) (leached t)) :
    dotProduct w (state 0) +
      (∑ t ∈ Finset.range n,
        (dotProduct w (imports t) - dotProduct w (exports t) - dotProduct w (leached t))) = 0
        ↔ ∀ s, state n s = 0 := by
  rw [← trace_weighted_balance m w state extent imports exports leached n hw hstep]
  exact weighted_inventory_zero_iff w (state n) hwpos hphys

/-! ## Two-compartment abstract nutrient transfer -/

/-- Distinct native model instance for a single conservative internal transfer. -/
inductive TransferModel where
  | transfer

/-- One unit is moved from compartment zero to compartment one. -/
def transferMatrix : Matrix (Fin 2) Unit ℤ :=
  fun i _ => if i = 0 then -1 else 1

instance : StoichiometricSystem TransferModel (Fin 2) Unit where
  ν _ := transferMatrix
  change _ v := (castReal transferMatrix).mulVec v
  balance _ _ := rfl

/-- Both compartments represent the same conserved nutrient in identical units. -/
def weights (_ : Fin 2) : ℝ := 1

/-- Opening inventory is two units in compartment zero. -/
def opening (i : Fin 2) : ℝ := if i = 0 then 2 else 0

/-- Half a unit of external removal from compartment one. -/
def halfRemoval (i : Fin 2) : ℝ := if i = 1 then 1/2 else 0

theorem transfer_weights_conserved :
    weights ∈ conservationSubspace
      (castReal (StoichiometricSystem.ν TransferModel.transfer)) := by
  rw [mem_conservationSubspace_iff]
  intro r
  cases r
  norm_num [weights, transferMatrix, StoichiometricSystem.ν, Matrix.col,
    dotProduct, Fin.sum_univ_two]

/-- The closed one-unit transfer has two nonnegative closing amounts of one each. -/
theorem closed_transfer_state :
    let s := update TransferModel.transfer opening (fun _ => 1) 0 0 0
    s 0 = 1 ∧ s 1 = 1 := by
  norm_num [update, opening, transferMatrix, StoichiometricSystem.change, Matrix.mulVec,
    dotProduct]

/-- A closed transfer conserves exactly two abstract units. -/
theorem closed_transfer_total :
    dotProduct weights (update TransferModel.transfer opening (fun _ => 1) 0 0 0) = 2 := by
  rw [closed_update_conserved TransferModel.transfer weights opening (fun _ => 1)
    transfer_weights_conserved]
  norm_num [weights, opening, dotProduct, Fin.sum_univ_two]

/-- The same native conservative transfer with an external removal half has
nonnegative end state (1,1/2) and exact total 3/2, not the closed total 2. -/
theorem open_transfer_half :
    let s := update TransferModel.transfer opening (fun _ => 1) 0 halfRemoval 0
    s 0 = 1 ∧ s 1 = 1/2 ∧ dotProduct weights s = 3/2 := by
  have htotal := weighted_update_eq_balance TransferModel.transfer weights opening
    (fun _ => 1) 0 halfRemoval 0 transfer_weights_conserved
  have hval : dotProduct weights
      (update TransferModel.transfer opening (fun _ => 1) 0 halfRemoval 0) = 3/2 := by
    rw [htotal]
    norm_num [AgriLib.SoilCrops.nutrientBalance, weights, opening, halfRemoval,
      dotProduct, Fin.sum_univ_two]
  refine ⟨?_, ?_, hval⟩ <;>
    norm_num [update, opening, halfRemoval, transferMatrix, StoichiometricSystem.change,
      Matrix.mulVec, dotProduct]

/-- Dropping physical nonnegativity lets signed amounts cancel in a weighted total. -/
theorem signed_inventory_falsifier :
    let state : Fin 2 → ℝ := fun i => if i = 0 then 1 else -1
    dotProduct weights state = 0 ∧ state 0 ≠ 0 := by
  norm_num [weights, dotProduct, Fin.sum_univ_two]

end NutrientMassBridge
