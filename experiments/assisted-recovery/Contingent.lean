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

end AssistedRecovery.StateOnly
