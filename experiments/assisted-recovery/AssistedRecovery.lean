module

public import FormalChem.Foundations.OutlierRecovery
public import MathEconLib.Econometrics.Identification.RobustIdentification
import Mathlib.Data.Fintype.Card
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Scalar recovery with an informed extra report

A sender sees both state and realised record and sends one of `m+1` labels.
If every compatible target set is an interval, the report divides the optimal
absolute error by the alphabet size. For arbitrary outliers, compatibility can
be disconnected. For repeated readings we compute the exact message threshold
for restoring the uncorrupted tolerance.

This file consumes the two libraries in a separate client. Neither host library
requires a dependency on the other.
-/

@[expose] public section

namespace AssistedRecovery

open FormalChem.Foundations.WorstCaseRecovery
open FormalChem.Foundations.OutlierRecovery
open MathEconLib.Identification

variable {Θ Z : Type*} {R : Θ → Z → Prop} {τ : Θ → ℝ} {B : ℝ}

/-- An informed report can use the record as well as the state. -/
def assisted (R : Θ → Z → Prop) (τ : Θ → ℝ) (m : ℕ) : Set ℝ :=
  {B | ∃ (q : Θ × Z → Fin (m + 1)) (g : Z → Fin (m + 1) → ℝ),
    ∀ p : Θ × Z, R p.1 p.2 → |g p.2 (q p) - τ p.1| ≤ B}

/-- The targets consistent with a record are the identified set for the model
whose admissible points are state-record pairs. -/
theorem compatible_eq (R : Θ → Z → Prop) (τ : Θ → ℝ) (z : Z) :
    identifiedSet {p : Θ × Z | R p.1 p.2} Prod.snd (fun p => τ p.1) z =
      {t | ∃ θ, R θ z ∧ τ θ = t} := by
  ext t
  rw [mem_identifiedSet]
  constructor
  · rintro ⟨⟨θ, y⟩, h, rfl, he⟩
    exact ⟨θ, h, he⟩
  · rintro ⟨θ, h, he⟩
    exact ⟨(θ, z), h, rfl, he⟩

/-- An exact scaling law for arbitrary records with interval-valued targets. -/
theorem assisted_iff_of_intervals (m : ℕ) (hB : 0 ≤ B)
    (hc : ∀ z, {t | ∃ θ, R θ z ∧ τ θ = t}.OrdConnected) :
    B ∈ assisted R τ m ↔ (m + 1 : ℝ) * B ∈ recoveryError R τ := by
  have hint : ∀ z, (identifiedSet {p : Θ × Z | R p.1 p.2} Prod.snd
      (fun p => τ p.1) z).OrdConnected := by
    intro z
    rw [compatible_eq]
    exact hc z
  refine (exists_refined_estimator_iff_of_ordConnected _ _ _ hint hB m).trans ?_
  rw [mem_recoveryError_iff]
  simp only [compatible_eq, Set.mem_ofPred_eq, mul_assoc]
  constructor
  · intro h θ θ' z hz hz'
    exact h z _ ⟨θ, hz, rfl⟩ _ ⟨θ', hz', rfl⟩
  · rintro h z _ ⟨θ, hz, rfl⟩ _ ⟨θ', hz', rfl⟩
    exact h θ θ' z hz hz'

variable {n k m : ℕ} {ε : ℝ}

/-- Repeated measurements of one unknown real level with bounded good readings. -/
def repeated (n : ℕ) (ε : ℝ) (x : ℝ) (u : Fin n → ℝ) : Prop :=
  ∀ i, |u i - x| ≤ ε

/-- Each compatible level has at least `n-k` witnesses. -/
theorem support_iff (hε : 0 ≤ ε) (z : Fin n → ℝ) (x : ℝ) :
    corrupted (repeated n ε) (atMost k) x z ↔
      ∃ S : Finset (Fin n), n - k ≤ S.card ∧ ∀ i ∈ S, |z i - x| ≤ ε := by
  constructor
  · rintro ⟨u, hu, E, hE, he⟩
    refine ⟨Eᶜ, ?_, fun i hi => ?_⟩
    · rw [Finset.card_compl, Fintype.card_fin]
      exact Nat.sub_le_sub_left hE n
    · rw [he i (Finset.mem_compl.mp hi)]
      exact hu i
  · rintro ⟨S, hs, hg⟩
    refine ⟨fun i => if i ∈ S then z i else x, ?_, Sᶜ, ?_, ?_⟩
    · intro i
      by_cases hi : i ∈ S
      · simpa [hi] using hg i hi
      · simpa [hi] using hε
    · unfold atMost
      rw [Finset.card_compl, Fintype.card_fin]
      omega
    · intro i hi
      have h : i ∈ S := by simpa using hi
      simp [h]

private theorem count_supports {d : ℕ} (S : Fin m → Finset (Fin n))
    (hc : ∀ i, d ≤ (S i).card) (hs : ∀ i j, i < j → Disjoint (S i) (S j)) :
    m * d ≤ n := by
  have partial_count (a : ℕ) (ha : a ≤ m) :
      ∃ U : Finset (Fin n), a * d ≤ U.card ∧
        ∀ j : Fin m, a ≤ j.val → Disjoint U (S j) := by
    induction a with
    | zero => exact ⟨∅, by simp, fun _ _ => by simp⟩
    | succ a ih =>
      obtain ⟨U, hu, hd⟩ := ih (by omega)
      let i : Fin m := ⟨a, ha⟩
      refine ⟨U ∪ S i, ?_, fun j hj => ?_⟩
      · rw [Finset.card_union_of_disjoint (hd i le_rfl), Nat.succ_mul]
        exact Nat.add_le_add hu (hc i)
      · exact Finset.disjoint_union_left.mpr ⟨hd j (by omega), hs i j hj⟩
  obtain ⟨U, hu, _⟩ := partial_count m le_rfl
  exact hu.trans (by simpa using Finset.card_le_univ U)

/-- Sufficient labels for clean accuracy. No restriction on the magnitudes of outliers. -/
theorem repeated_upper (hε : 0 ≤ ε) (hb : ε ≤ B) (h : n < (m + 2) * (n - k)) :
    B ∈ assisted (corrupted (repeated n ε) (atMost k)) id m := by
  let R := corrupted (repeated n ε) (atMost k)
  apply (exists_refined_estimator_iff_identifiedSet {p : ℝ × (Fin n → ℝ) | R p.1 p.2}
    Prod.snd (fun p => id p.1) (hε.trans hb) m).mpr
  intro z t ht hsep
  have hR (i : Fin (m + 2)) : R (t i) z := by
    obtain ⟨⟨a, u⟩, hu, he, ha⟩ := mem_identifiedSet.mp (ht i)
    change u = z at he
    change a = t i at ha
    subst u a
    exact hu
  obtain ⟨S, hS⟩ := Classical.axiomOfChoice fun i => (support_iff hε z (t i)).mp (hR i)
  apply h.not_ge
  refine count_supports S (fun i => (hS i).1) fun i j hij => ?_
  apply Finset.disjoint_left.mpr
  intro a ha ha'
  linarith [(abs_le.mp ((hS i).2 a ha)).2, (abs_le.mp ((hS j).2 a ha')).1,
    hsep i j hij]

/-- With too few labels there are arbitrarily far apart compatible levels.
An adversary can place disjoint constant blocks in a single record. -/
theorem repeated_lower (hε : 0 ≤ ε) (hB : 0 ≤ B)
    (hm : B ∈ assisted (corrupted (repeated n ε) (atMost k)) id m) :
    n < (m + 2) * (n - k) := by
  by_contra! hn
  let d := n - k
  let t : Fin (m + 2) → ℝ := fun i => i.val * (2 * B + 1)
  let z : Fin n → ℝ := fun j => (j.val / d : ℕ) * (2 * B + 1)
  let R := corrupted (repeated n ε) (atMost k)
  have ht (i : Fin (m + 2)) : R (t i) z := by
    apply (support_iff hε z (t i)).mpr
    have hb := (Nat.mul_le_mul_right d i.isLt).trans hn
    rw [Nat.succ_mul] at hb
    let f : Fin d → Fin n := fun j => ⟨i.val * d + j.val, by omega⟩
    have hf : Function.Injective f := by
      intro a b he
      have he' : i.val * d + a.val = i.val * d + b.val := congrArg Fin.val he
      exact Fin.ext (Nat.add_left_cancel he')
    refine ⟨Finset.univ.image f, ?_, ?_⟩
    · rw [Finset.card_image_of_injective _ hf, Finset.card_fin]
    · intro a ha
      obtain ⟨j, _, rfl⟩ := Finset.mem_image.mp ha
      have hj : (f j).val / d = i.val := by
        have hd : 0 < d := Nat.zero_lt_of_lt j.isLt
        apply le_antisymm
        · apply Nat.le_of_lt_succ
          rw [Nat.div_lt_iff_lt_mul hd, Nat.succ_mul]
          exact Nat.add_lt_add_left j.isLt _
        · exact (Nat.le_div_iff_mul_le hd).mpr (Nat.le_add_right _ _)
      simpa [z, t, hj] using hε
  have h := (exists_refined_estimator_iff_identifiedSet {p : ℝ × (Fin n → ℝ) | R p.1 p.2}
    Prod.snd (fun p => id p.1) hB m).mp hm
  apply h z t (fun i => mem_identifiedSet.mpr ⟨(t i, z), ht i, rfl, rfl⟩)
  intro i j hij
  have hg := (Nat.cast_le (α := ℝ)).mpr (Nat.succ_le_of_lt hij)
  rw [Nat.cast_succ] at hg
  have hm' := mul_le_mul_of_nonneg_right hg (show 0 ≤ 2 * B + 1 by positivity)
  unfold t
  linarith

/-- The exact threshold for restoring the clean tolerance using `m+1` labels.
It also characterizes the existence of *any* finite error guarantee. -/
theorem repeated_iff (hε : 0 ≤ ε) (hb : ε ≤ B) :
    B ∈ assisted (corrupted (repeated n ε) (atMost k)) id m ↔
      n < (m + 2) * (n - k) :=
  ⟨repeated_lower hε (hε.trans hb), repeated_upper hε hb⟩

end AssistedRecovery
