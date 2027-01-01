/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under the MIT license as described in the Lightcone repository.
Authors: Sven Hardy Benson
-/
import Contingent
import Mathlib.Data.Fintype.Prod

/-!
# A transcript budget for fully interactive scalar recovery

A deterministic binary tree allows either side to speak after any history.
The cost is the number of leaves of the whole tree, including unused branches.
At budget T ≥ 2 the sharp radius is ε/(T−1). An all-forward tree attains it.
-/

namespace AssistedRecovery.Interactive

open AssistedRecovery.StateOnly
open FormalChem.Foundations.WorstCaseRecovery
open FormalChem.Foundations.OutlierRecovery

/-- A leaf returns a record-dependent estimate. At internal nodes, exactly
one side sends a bit using its own information and the history so far. -/
inductive Protocol (Z : Type*) where
  | done (g : Z → ℝ)
  | send (test : ℝ → Bool) (left right : Protocol Z)
  | ask (test : Z → Bool) (left right : Protocol Z)

variable {Z : Type*} {R : ℝ → Z → Prop} {ε B : ℝ} {m : ℕ}

/-- Result of the conversation. -/
def estimate : Protocol Z → ℝ → Z → ℝ
  | .done g, _, z => g z
  | .send f p q, x, z => if f x then estimate p x z else estimate q x z
  | .ask f p q, x, z => if f z then estimate p x z else estimate q x z

/-- Total number of terminal transcripts. -/
def leaves : Protocol Z → ℕ
  | .done _ => 1
  | .send _ p q => leaves p + leaves q
  | .ask _ p q => leaves p + leaves q

/-- Number of slots sufficient after fixing a record. At a decoder node,
the record already determines the branch, so the two sides may reuse slots. -/
def slots : Protocol Z → ℕ
  | .done _ => 1
  | .send _ p q => slots p + slots q
  | .ask _ p q => max (slots p) (slots q)

private def tag : Protocol Z → ℝ → Z → ℕ
  | .done _, _, _ => 0
  | .send f p q, x, z => if f x then tag p x z else slots p + tag q x z
  | .ask f p q, x, z => if f z then tag p x z else tag q x z

theorem slots_bounds (p : Protocol Z) : 0 < slots p ∧ slots p ≤ leaves p := by
  induction p with
  | done => exact ⟨Nat.zero_lt_one, le_rfl⟩
  | send _ _ _ ih ik => simp only [slots, leaves]; omega
  | ask _ _ _ ih ik => simp only [slots, leaves]; omega

private theorem tag_lt (p : Protocol Z) (x : ℝ) (z : Z) : tag p x z < slots p := by
  induction p with
  | done => exact Nat.zero_lt_one
  | send f a b ih ik =>
    simp only [tag, slots]
    split <;> omega
  | ask f a b ih ik =>
    simp only [tag, slots]
    split <;> omega

private theorem same_tag (p : Protocol Z) (z : Z) (x y : ℝ)
    (h : tag p x z = tag p y z) : estimate p x z = estimate p y z := by
  induction p with
  | done => rfl
  | send f a b ih ik =>
    have hx := tag_lt a x z
    have hy := tag_lt a y z
    simp only [tag] at h
    simp only [estimate]
    by_cases h₁ : f x = true
    · rw [ite_eq_left h₁] at h ⊢
      by_cases h₂ : f y = true
      · rw [ite_eq_left h₂] at h ⊢
        exact ih h
      · rw [ite_eq_right h₂] at h
        omega
    · rw [ite_eq_right h₁] at h ⊢
      by_cases h₂ : f y = true
      · rw [ite_eq_left h₂] at h
        omega
      · rw [ite_eq_right h₂] at h ⊢
        exact ik (by omega)
  | ask f a b ih ik =>
    simp only [tag] at h
    simp only [estimate]
    by_cases ht : f z = true
    · rw [ite_eq_left ht, ite_eq_left ht] at h ⊢
      exact ih h
    · rw [ite_eq_right ht, ite_eq_right ht] at h ⊢
      exact ik h

/-- If no slot was saved, every tag depends only on the sender's input.
A single decoder node anywhere in the tree would save at least one slot. -/
private theorem static_tag (p : Protocol Z) (he : slots p = leaves p)
    (x : ℝ) (z w : Z) : tag p x z = tag p x w := by
  induction p with
  | done => rfl
  | send f a b ih ik =>
    have ha := slots_bounds a
    have hb := slots_bounds b
    simp only [slots, leaves] at he
    simp only [tag, ih (by omega), ik (by omega)]
  | ask f a b ih ik =>
    have ha := slots_bounds a
    have hb := slots_bounds b
    simp only [slots, leaves] at he
    omega

/-- Allowed error with a cap on the total number of leaves, with adaptive
choice of speaker and no separate bound on the number of turns. -/
def interactiveError (R : ℝ → Z → Prop) (T : ℕ) : Set ℝ :=
  {B | ∃ p : Protocol Z, leaves p ≤ T ∧ ∀ x z, R x z → |estimate p x z - x| ≤ B}

/-- A decoder branch costs a slot on each fixed record. If there is no
such loss, the sliding-color obstruction applies across all records. -/
theorem interactive_lower (hm : 0 < m) (he : 0 ≤ ε) (hw : richWindows R ε)
    (hb : B ∈ interactiveError R (m + 1)) : ε ≤ (m : ℝ) * B := by
  obtain ⟨p, hsize, h⟩ := hb
  obtain ⟨z, hz⟩ := hw 0
  have hB : 0 ≤ B := (abs_nonneg _).trans (h 0 z (hz 0 le_rfl (by linarith)))
  have near (w : Z) (x y : ℝ) (hx : R x w) (hy : R y w)
      (ht : tag p x w = tag p y w) : y - x ≤ 2 * B := by
    have h₁ := (abs_le.mp (h x w hx)).2
    rw [same_tag p w x y ht] at h₁
    linarith [(abs_le.mp (h y w hy)).1]
  have hslots := (slots_bounds p).2
  by_cases hs : slots p ≤ m
  · cases m with
    | zero => omega
    | succ k =>
      let c : ℝ → Fin (k + 1) := fun x => ⟨tag p x z, (tag_lt p x z).trans_le hs⟩
      have hc : Fits c B 0 (0 + 2 * ε) := by
        intro x y hx hxy hy hh
        exact near z x y (hz x hx (hxy.trans hy)) (hz y (hx.trans hxy) hy) (congrArg Fin.val hh)
      rw [Nat.cast_succ]
      exact interval_capacity hc hB
  · have heq : slots p = leaves p := by omega
    let c : ℝ → Fin (m + 1) := fun x => ⟨tag p x z, (tag_lt p x z).trans_le (hslots.trans hsize)⟩
    apply palette_bound hm hB c
    intro x y hxy hd hc
    obtain ⟨w, hw'⟩ := hw x
    apply near w x y (hw' x le_rfl (by linarith)) (hw' y hxy (by linarith))
    rw [static_tag p heq x w z, static_tag p heq y w z]
    exact congrArg Fin.val hc

/-- Realize any one-way labeling by a binary decision tree. This construction
charges leaves. It makes no claim about the depth of this particular tree. -/
private theorem encode (m : ℕ) (c : ℝ → Fin (m + 1)) (g : Z → Fin (m + 1) → ℝ) :
    ∃ p : Protocol Z, leaves p = m + 1 ∧ ∀ x z, estimate p x z = g z (c x) := by
  induction m with
  | zero =>
    refine ⟨.done (fun z => g z 0), rfl, fun x z => ?_⟩
    have hv : c x = 0 := Fin.ext (by omega)
    change g z 0 = g z (c x)
    rw [hv]
  | succ m ih =>
    let d : ℝ → Fin (m + 1) := fun x => ⟨(c x).val - 1, by omega⟩
    obtain ⟨q, hq, h⟩ := ih d (fun z i => g z i.succ)
    refine ⟨.send (fun x => decide ((c x).val = 0)) (.done (fun z => g z 0)) q, ?_, ?_⟩
    · simp only [leaves, hq]
      omega
    · intro x z
      by_cases hx : (c x).val = 0
      · have hv : c x = 0 := Fin.ext hx
        simp [estimate, hv]
      · have hv : (d x).succ = c x := by
          apply Fin.ext
          change (c x).val - 1 + 1 = (c x).val
          omega
        simp [estimate, hx, h, hv]

/-- A budget of T ≥ 2 leaves has the same minimax error as T forward labels,
even if the speaker and the next bit adapt to the whole preceding conversation. -/
theorem isLeast_interactive (hm : 0 < m) (he : 0 ≤ ε)
    (hr : ε ∈ recoveryError R id) (hw : richWindows R ε) :
    IsLeast (interactiveError R (m + 1)) (ε / (m : ℝ)) := by
  have hpair (x y : ℝ) : (∃ z, R x z ∧ R y z) ↔ |y - x| ≤ 2 * ε := by
    constructor
    · rintro ⟨z, hx, hy⟩
      have a : y - x ≤ 2 * ε := mem_recoveryError_iff.mp hr x y z hx hy
      have b : x - y ≤ 2 * ε := mem_recoveryError_iff.mp hr y x z hy hx
      exact abs_le.mpr ⟨by linarith, a⟩
    · intro h
      have hd := abs_le.mp h
      rcases le_total x y with hxy | hyx
      · obtain ⟨z, hz⟩ := hw x
        exact ⟨z, hz x le_rfl (by linarith), hz y hxy (by linarith)⟩
      · obtain ⟨z, hz⟩ := hw y
        exact ⟨z, hz x hyx (by linarith), hz y le_rfl (by linarith)⟩
  constructor
  · obtain ⟨c, g, h⟩ := (isLeast_blindError hm he hpair).1
    obtain ⟨p, hp, hpg⟩ := encode m c g
    refine ⟨p, hp.le, fun x z hx => ?_⟩
    rw [hpg]
    exact h x z hx
  · intro B hb
    apply (div_le_iff₀ (Nat.cast_pos.mpr hm : (0 : ℝ) < m)).mpr
    rw [mul_comm]
    exact interactive_lower hm he hw hb

/-- Sharp interactive bound with fewer than half arbitrary replacements. -/
theorem isLeast_interactive_atMost {n k : ℕ} (hm : 0 < m) (he : 0 ≤ ε) (hk : 2 * k < n) :
    IsLeast (interactiveError (corrupted (repeated n ε) (atMost k)) (m + 1))
      (ε / (m : ℝ)) := by
  obtain ⟨hr, hw⟩ := windows_of_intersection (n := n) (F := atMost k) he
    ⟨∅, by simp [atMost]⟩ (fun h => hk.not_ge (packs_two_atMost.mp h))
  exact isLeast_interactive hm he hr hw

/-- The sender can precompute all its decisions in a finite tree. This table
is used only to show impossibility, without a quantitative size guarantee. -/
private theorem precompute (p : Protocol Z) :
    ∃ (A : Type) (_ : Fintype A) (c : ℝ → A),
      ∀ x y, c x = c y → ∀ z, estimate p x z = estimate p y z := by
  induction p with
  | done g => exact ⟨Fin 1, inferInstance, fun _ => 0, fun _ _ _ _ => rfl⟩
  | send f a b ih ik =>
    obtain ⟨A, ia, u, hu⟩ := ih
    obtain ⟨D, id', v, hv⟩ := ik
    refine ⟨Bool × A × D, inferInstance, fun x => (f x, u x, v x), ?_⟩
    intro x y h z
    change (f x, u x, v x) = (f y, u y, v y) at h
    simp only [Prod.mk.injEq] at h
    simp only [estimate, h.1, hu x y h.2.1 z, hv x y h.2.2 z]
  | ask f a b ih ik =>
    obtain ⟨A, ia, u, hu⟩ := ih
    obtain ⟨D, id', v, hv⟩ := ik
    refine ⟨A × D, inferInstance, fun x => (u x, v x), ?_⟩
    intro x y h z
    change (u x, v x) = (u y, v y) at h
    simp only [Prod.mk.injEq] at h
    simp only [estimate, hu x y h.1 z, hv x y h.2 z]

/-- If every pair can share a record then every finite tree fails, even
with arbitrarily many alternations between the two parties. -/
theorem interactive_empty (hs : ∀ x y, ∃ z, R x z ∧ R y z) (T : ℕ) :
    interactiveError R T = ∅ := by
  apply Set.eq_empty_of_forall_notMem
  rintro B ⟨p, _, h⟩
  obtain ⟨A, ia, c, hc⟩ := precompute p
  let e := Fintype.equivFin A
  have hb : B ∈ blindError R (Fintype.card A) := by
    refine mem_blindError_iff.mpr ⟨fun x => e (c x), ?_⟩
    rintro x y ⟨z, hx, hy⟩ heq
    have hu := (abs_le.mp (h x z hx)).2
    rw [hc x y (e.injective heq) z] at hu
    linarith [(abs_le.mp (h y z hy)).1]
  cases hn : Fintype.card A with
  | zero =>
    rw [hn] at hb
    obtain ⟨f, _⟩ := hb
    exact Fin.elim0 (f 0)
  | succ k =>
    rw [hn, blind_empty hs k] at hb
    exact hb

/-- Interaction cannot overcome the loss of a strict good majority. -/
theorem interactive_empty_atMost {n k : ℕ} (he : 0 ≤ ε) (hk : n ≤ 2 * k) (T : ℕ) :
    interactiveError (corrupted (repeated n ε) (atMost k)) T = ∅ := by
  apply interactive_empty
  intro x y
  exact (shared_iff (n := n) (F := atMost k) he ⟨∅, by simp [atMost]⟩ x y).mpr (Or.inr (packs_two_atMost.mpr hk))

end AssistedRecovery.Interactive
