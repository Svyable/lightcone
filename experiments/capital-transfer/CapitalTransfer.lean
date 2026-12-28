/-
Copyright (c) 2026 Sven Hardy Benson.
SPDX-License-Identifier: 0BSD
-/
module

public import MathEconLib.ForMathlib.Analysis.Convex.PositiveValuation
public import MathEconLib.Competition.BilateralBargaining
import Mathlib.Tactic

/-!
# State-priced recapitalization and transfer frictions

Finite one-period complete-market price accounting, with quasilinear individual
participation in present-value units. No claim of an empirical capital-structure
irrelevance theorem, endogenous pricing, borrowing limits or risk-neutrality
outside this specified valuation model.
-/

@[expose] public noncomputable section

namespace CapitalTransfer
open MathEconLib.Competition.BilateralBargaining
open scoped BigOperators
variable {Ω : Type*} [Fintype Ω]

/-- Present-value participation when a nonnegative marketed claim is transferred.
A fraction η reaches the recipient. -/
def ClaimIR (p : Ω → ℝ) (η : ℝ) (a b t : Ω → ℝ) : Prop :=
  0 ≤ t ∧ 0 ≤ p ⬝ᵥ (a-t) ∧ 0 ≤ p ⬝ᵥ (b+η • t)

/-- A common positive valuation translates nonnegative claims into the actual
native scalar bilateral bargaining condition. -/
theorem claimIR_iff {p a b t : Ω → ℝ} {η : ℝ} (hp : 0 ≤ p) :
    ClaimIR p η a b t ↔ 0 ≤ t ∧ LeftIR η (p ⬝ᵥ a) (p ⬝ᵥ b) (p ⬝ᵥ t) := by
  unfold ClaimIR LeftIR
  rw [dotProduct_sub, dotProduct_add, dotProduct_smul, smul_eq_mul]
  constructor
  · rintro ⟨ht, ha, hb⟩
    exact ⟨ht, Finset.sum_nonneg fun i _ ↦ mul_nonneg (hp i) (ht i), ha, hb⟩
  · rintro ⟨ht, _, ha, hb⟩
    exact ⟨ht, ha, hb⟩

/-- When at least one positively priced state exists, nonnegative cash claims can
deliver every nonnegative present value (using a constant payoff). -/
theorem exists_nonneg_claim_value [Nonempty Ω] {p : Ω → ℝ} (hp : ∀ i, 0 < p i)
    {v : ℝ} (hv : 0 ≤ v) : ∃ t : Ω → ℝ, 0 ≤ t ∧ p ⬝ᵥ t = v := by
  have hs : 0 < ∑ i, p i := Finset.sum_pos (fun i _ ↦ hp i) Finset.univ_nonempty
  refine ⟨fun _ ↦ v / (∑ i, p i), fun _ ↦ div_nonneg hv hs.le, ?_⟩
  unfold dotProduct
  rw [← Finset.sum_mul]
  field_simp

/-- Nonnegative claim transfers implement exactly the native scalar
participation conditions. -/
theorem exists_claimIR_iff [Nonempty Ω] {p a b : Ω → ℝ} {η : ℝ}
    (hp : ∀ i, 0 < p i) (hη : 0 ≤ η) :
    (∃ t, ClaimIR p η a b t) ↔
      0 ≤ p ⬝ᵥ a ∧ 0 ≤ p ⬝ᵥ b + η*(p ⬝ᵥ a) := by
  rw [← left_exists_iff hη]
  constructor
  · rintro ⟨t, ht⟩
    exact ⟨p ⬝ᵥ t, ((claimIR_iff (fun i ↦ (hp i).le)).mp ht).2⟩
  · rintro ⟨v, hv⟩
    obtain ⟨t, ht, he⟩ := exists_nonneg_claim_value hp hv.1
    exact ⟨t, (claimIR_iff (fun i ↦ (hp i).le)).mpr ⟨ht, he.symm ▸ hv⟩⟩

/-- Frictionless transfers leave combined economic value unchanged, while real
loss of a fraction of the transfer produces the exact priced wedge. -/
theorem payout_wedge (p a b t : Ω → ℝ) (η : ℝ) :
    (p ⬝ᵥ (a-t)) + (p ⬝ᵥ (b+η • t)) =
      p ⬝ᵥ (a+b) - (1-η)*(p ⬝ᵥ t) := by
  rw [dotProduct_sub, dotProduct_add, dotProduct_smul, smul_eq_mul, dotProduct_add]
  ring

/-- Any pure zero-sum payout reallocation preserves aggregate state-priced value. -/
theorem recapitalization_value (p a b t : Ω → ℝ) :
    (p ⬝ᵥ (a-t)) + (p ⬝ᵥ (b+t)) = p ⬝ᵥ (a+b) := by
  have h := payout_wedge p a b t 1
  simp only [one_smul, sub_self, zero_mul, sub_zero] at h
  exact h

/-- The least priced loss from compensation is actually attained, under the same
positive-rate and feasibility hypotheses as the native bilateral model. -/
theorem least_priced_loss [Nonempty Ω] {p a b : Ω → ℝ} {η : ℝ}
    (hp : ∀ i, 0 < p i) (hη : 0 < η) (hη1 : η ≤ 1)
    (h : ∃ t, ClaimIR p η a b t) :
    ∃ t, ClaimIR p η a b t ∧
      p ⬝ᵥ t = max 0 (-(p ⬝ᵥ b) / η) ∧
      ∀ z, ClaimIR p η a b z →
        (1-η)*(p ⬝ᵥ t) ≤ (1-η)*(p ⬝ᵥ z) := by
  obtain ⟨u, hu⟩ := h
  have hir := ((claimIR_iff (fun i ↦ (hp i).le)).mp hu).2
  have hm := left_minimum_loss hη hη1 ⟨_, hir⟩
  obtain ⟨t, ht, htval⟩ := exists_nonneg_claim_value hp
    (le_max_left 0 (-(p ⬝ᵥ b) / η))
  refine ⟨t, (claimIR_iff (fun i ↦ (hp i).le)).mpr ⟨ht, htval.symm ▸ hm.1⟩,
    htval, fun z hz ↦ ?_⟩
  have hz' := ((claimIR_iff (fun i ↦ (hp i).le)).mp hz).2
  rw [htval]
  linarith only [hm.2 _ hz']

/-- The underlying native complete-market theorem fixes a unique positive state
price vector. With spanning of all claims, the Coase threshold also holds for
actual delivered portfolios, not merely abstract cash amounts. -/
theorem complete_market_transfer {V : Type*} [AddCommGroup V] [Module ℝ V]
    [Nonempty Ω] (cost : V →ₗ[ℝ] ℝ) (delivery : V →ₗ[ℝ] (Ω → ℝ))
    (hna : ∀ z, cost z ≤ 0 → 0 ≤ delivery z → cost z = 0 ∧ delivery z = 0)
    (hcomplete : Function.Surjective delivery) (a b : Ω → ℝ) {η : ℝ}
    (hη : 0 ≤ η) :
    ∃! p : Ω → ℝ, (∀ i, 0 < p i) ∧ (∀ z, cost z = p ⬝ᵥ delivery z) ∧
      ((∃ z, ClaimIR p η a b (delivery z)) ↔
        0 ≤ p ⬝ᵥ a ∧ 0 ≤ p ⬝ᵥ b + η*(p ⬝ᵥ a)) := by
  obtain ⟨p, hp, huniq⟩ :=
    (cost.existsUnique_pos_dotProduct_comp_iff delivery hna).mpr hcomplete
  refine ⟨p, ⟨hp.1, hp.2, ?_⟩, fun q hq ↦ huniq q ⟨hq.1, hq.2.1⟩⟩
  rw [← exists_claimIR_iff hp.1 hη]
  constructor
  · rintro ⟨z, hz⟩
    exact ⟨delivery z, hz⟩
  · rintro ⟨t, ht⟩
    obtain ⟨z, rfl⟩ := hcomplete t
    exact ⟨z, ht⟩

/-- Statewise participation is stronger than positive present-value participation.
A transfer can cross a market's states, not assume an unfunded spot payment. -/
def SpotIR (η : ℝ) (a b t : Ω → ℝ) : Prop :=
  0 ≤ t ∧ 0 ≤ a-t ∧ 0 ≤ b+η • t

theorem spot_implies_claimIR {p a b t : Ω → ℝ} {η : ℝ}
    (hp : 0 ≤ p) (h : SpotIR η a b t) : ClaimIR p η a b t :=
  ⟨h.1, Finset.sum_nonneg fun i _ ↦ mul_nonneg (hp i) (h.2.1 i),
    Finset.sum_nonneg fun i _ ↦ mul_nonneg (hp i) (h.2.2 i)⟩

/-- Two-state hypothetical gross cash-flow gains and normalized positive prices. -/
def demoP : Fin 2 → ℝ := ![1/2, 1/2]
def demoA : Fin 2 → ℝ := ![0,8]
def demoB : Fin 2 → ℝ := ![-6,0]

theorem demo_price_pos : ∀ i, 0 < demoP i := by
  intro i
  fin_cases i <;> norm_num [demoP]

theorem demo_values : demoP ⬝ᵥ demoA = 4 ∧ demoP ⬝ᵥ demoB = -3 := by
  norm_num [demoP, demoA, demoB, dotProduct, Fin.sum_univ_two]

theorem demo_threshold {η : ℝ} (hη : 0 ≤ η) :
    (∃ t, ClaimIR demoP η demoA demoB t) ↔ 3/4 ≤ η := by
  rw [exists_claimIR_iff demo_price_pos hη, demo_values.1, demo_values.2]
  constructor
  · intro h
    linarith only [h.2]
  · intro h
    exact ⟨by norm_num, by linarith⟩

theorem demo_at_threshold :
    ClaimIR demoP (3/4) demoA demoB (fun _ ↦ 4) ∧
      (1- (3/4:ℝ))*(demoP ⬝ᵥ (fun _ ↦ 4)) = 1 := by
  rw [claimIR_iff (fun i ↦ (demo_price_pos i).le)]
  norm_num [LeftIR, demo_values.1, demo_values.2, demoP, demoA, demoB, dotProduct, Fin.sum_univ_two]
  intro _
  norm_num

/-- Even frictionless transfers cannot satisfy spot-state participation in this
example; the first state has no payer gain to fund the recipient's deficit. -/
theorem demo_no_spot : ¬ ∃ t, SpotIR 1 demoA demoB t := by
  rintro ⟨t, ht, ha, hb⟩
  have h0 := ht 0
  have h1 := ha 0
  have h2 := hb 0
  norm_num [demoA, demoB, Pi.sub_apply, Pi.add_apply, Pi.smul_apply] at h1 h2
  linarith

end CapitalTransfer
