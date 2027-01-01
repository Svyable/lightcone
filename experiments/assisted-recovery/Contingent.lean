/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under the MIT license as described in the Lightcone repository.
Authors: Sven Hardy Benson
-/
import Feedback
import Mathlib.Data.Fintype.Pi
import Mathlib.Data.Fintype.EquivFin

/-! # A finite reply table cannot rescue disjoint supports -/

namespace AssistedRecovery.StateOnly

open FormalChem.Foundations.OutlierRecovery

variable {Z : Type*} {R : ℝ → Z → Prop} {L M n k : ℕ} {ε : ℝ}
  {F : Finset (Fin n) → Prop}

/-- A one-symbol hint carries no information. -/
theorem one_hint (R : ℝ → Z → Prop) (M : ℕ) :
    feedbackError R 1 M = blindError R M := by
  ext B
  constructor
  · rintro ⟨h, c, g, hg⟩
    refine ⟨c 0, g, fun x z hx => ?_⟩
    have hh : h z = 0 := Fin.ext (by omega)
    simpa only [hh] using hg x z hx
  · rintro ⟨c, g, hg⟩
    exact ⟨fun _ => 0, fun _ => c, g, hg⟩

/-- A sender without a hint can send the table of replies to all possible
hints. This simulation works for any scalar observation relation. -/
theorem table_simulation :
    feedbackError R L M ⊆ blindError R (Fintype.card (Fin L → Fin M)) := by
  rintro B ⟨h, c, g, hg⟩
  let e := Fintype.equivFin (Fin L → Fin M)
  refine ⟨fun x => e (fun j => c j x), fun z t => g z (e.symm t (h z)), ?_⟩
  intro x z hx
  simpa only [Equiv.symm_apply_apply] using hg x z hx

/-- When two allowed good supports are disjoint, even a finite feedback
message followed by an arbitrarily large finite reply gives no finite bound. -/
theorem feedback_empty_of_packs (he : 0 ≤ ε) (hp : Packs F 2) (L M : ℕ) :
    feedbackError (corrupted (repeated n ε) F) L M = ∅ := by
  apply Set.eq_empty_of_forall_notMem
  intro B h
  have ht := table_simulation h
  cases hc : Fintype.card (Fin L → Fin M) with
  | zero =>
    rw [hc] at ht
    obtain ⟨c, _⟩ := ht
    exact Fin.elim0 (c 0)
  | succ m =>
    rw [hc, blind_empty_of_packs he hp m] at ht
    exact ht

/-- The majority threshold is unchanged by any finite amount of feedback
in the one-round model. -/
theorem feedback_empty_atMost (he : 0 ≤ ε) (hk : n ≤ 2 * k) (L M : ℕ) :
    feedbackError (corrupted (repeated n ε) (atMost k)) L M = ∅ :=
  feedback_empty_of_packs he (packs_two_atMost.mpr hk) L M


/-- At a fixed number of possible transcripts, sending all symbols forward
has exactly 1/L times the sharp error of an L-hint protocol. The protocols
compared have L·M and M forward labels respectively. -/
theorem reallocate_hints {l m : ℕ} (hm : 0 < m) (hl : 0 < l)
    (he : 0 ≤ ε) (hF : ∃ E, F E) (hp : ¬ Packs F 2) :
    ∃ b, IsLeast (blindError (corrupted (repeated n ε) F) ((l + 1) * (m + 1))) b ∧
      IsLeast (feedbackError (corrupted (repeated n ε) F) (l + 1) (m + 1))
        (((l : ℝ) + 1) * b) := by
  let t := (l + 1) * m + l
  have ht : 1 ≤ t := by unfold t; omega
  have hcount : (l + 1) * (m + 1) = t + 1 := by
    rw [Nat.mul_succ]
    exact (Nat.add_assoc _ _ _).symm
  have hcast : ((l : ℝ) + 1) * ((m : ℝ) + 1) - 1 = (t : ℝ) := by
    unfold t
    rw [Nat.cast_add, Nat.cast_mul, Nat.cast_add, Nat.cast_one]
    ring
  refine ⟨ε / (t : ℝ), ?_, ?_⟩
  · rw [hcount]
    have h := isLeast_blind_of_intersection he hF hp t
    rw [max_eq_right ht] at h
    exact h
  · have h := isLeast_feedback_of_intersection hm hl he hF hp
    rw [hcast, mul_div_assoc] at h
    exact h

end AssistedRecovery.StateOnly
