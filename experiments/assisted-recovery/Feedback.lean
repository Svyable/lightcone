/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under the MIT license as described in the Lightcone repository.
Authors: Sven Hardy Benson
-/
import StateOnly
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Data.Fintype.Card

/-!
# One round of finite feedback in scalar recovery

A decoder sees a record and sends one of L hints. The sender knows the true
level and only this hint about the record, then returns one of M labels.
If the record alone permits error ε and every interval of length 2ε is
compatible with some record, the exact minimax radius is Lε/(ML−1) for
L,M ≥ 2. No encoder or decoder is assumed continuous, measurable or ordered.
-/

namespace AssistedRecovery.StateOnly

open FormalChem.Foundations.WorstCaseRecovery
open FormalChem.Foundations.OutlierRecovery

variable {Z : Type*} {R : ℝ → Z → Prop} {m l L M : ℕ} {ε B : ℝ}

/-- One deterministic hint before the single answer. The decoder already knows its hint. -/
def feedbackError (R : ℝ → Z → Prop) (L M : ℕ) : Set ℝ :=
  {B | ∃ (h : Z → Fin L) (c : Fin L → ℝ → Fin M) (g : Z → Fin M → ℝ),
    ∀ x z, R x z → |g z (c (h z) x) - x| ≤ B}

/-- Eliminate the decoder while retaining the sender's information restriction. -/
theorem mem_feedback_iff :
    B ∈ feedbackError R L M ↔ ∃ (h : Z → Fin L) (c : Fin L → ℝ → Fin M),
      ∀ z x y, R x z → R y z → c (h z) x = c (h z) y → y - x ≤ 2 * B := by
  constructor
  · rintro ⟨h, c, g, hg⟩
    refine ⟨h, c, fun z x y hx hy eq => ?_⟩
    have h₁ := abs_le.mp (hg x z hx)
    rw [eq] at h₁
    linarith [(abs_le.mp (hg y z hy)).1]
  · rintro ⟨h, c, hc⟩
    let S : ℝ → Z × Fin M → Prop := fun x p => R x p.1 ∧ c (h p.1) x = p.2
    have ht : B ∈ recoveryError S id := by
      rw [mem_recoveryError_iff]
      exact fun x y p hx hy => hc p.1 x y hx.1 hy.1 (hx.2.trans hy.2.symm)
    obtain ⟨g, hg⟩ := ht
    exact ⟨h, c, fun z i => g (z, i), fun x z hz => hg x (z, c (h z) x) ⟨hz, rfl⟩⟩

/-- Equal labels within the given interval have distance at most twice the radius. -/
def Fits (c : ℝ → Fin M) (B a b : ℝ) : Prop :=
  ∀ x y, a ≤ x → x ≤ y → y ≤ b → c x = c y → y - x ≤ 2 * B

/-- An arithmetic progression using all labels, with the first point isolated. -/
private theorem exhaustive_grid {a b s : ℝ} {c : ℝ → Fin (m + 1)}
    (hc : Fits c B a b) (hb : 0 ≤ B) (hs : 2 * B < s)
    (hw : a + (m : ℝ) * s ≤ b) (color : Fin (m + 1)) :
    ∃ x, a ≤ x ∧ x ≤ a + (m : ℝ) * s ∧ (x = a ∨ a + s ≤ x) ∧ c x = color := by
  have hp : 0 < s := by linarith
  let p : Fin (m + 1) → ℝ := fun i => a + (i.val : ℝ) * s
  have hlo (i) : a ≤ p i :=
    le_add_of_nonneg_right (mul_nonneg (Nat.cast_nonneg _) hp.le)
  have hhi (i : Fin (m + 1)) : p i ≤ a + (m : ℝ) * s := by
    unfold p
    linarith [mul_le_mul_of_nonneg_right ((Nat.cast_le (α := ℝ)).mpr i.is_le) hp.le]
  have hn (i j : Fin (m + 1)) (hij : i < j) : c (p i) ≠ c (p j) := by
    have h := (Nat.cast_le (α := ℝ)).mpr (Nat.succ_le_of_lt hij)
    rw [Nat.cast_succ] at h
    have d : p i + s ≤ p j := by
      unfold p
      linarith [mul_le_mul_of_nonneg_right h hp.le]
    intro he
    have hu := hc _ _ (hlo i) (by linarith) ((hhi j).trans hw) he
    linarith
  have hi : Function.Injective (fun i => c (p i)) := by
    intro i j hij
    rcases lt_trichotomy i j with h | h | h
    · exact (hn i j h hij).elim
    · exact h
    · exact (hn j i h hij.symm).elim
  let : Finite (Fin (m + 1)) := Finite.intro (Equiv.refl _)
  obtain ⟨i, hi'⟩ := Finite.surjective_of_injective hi color
  refine ⟨p i, hlo i, hhi i, ?_, hi'⟩
  by_cases h : i.val = 0
  · exact Or.inl (by simp [p, h])
  · have ht : (1 : ℝ) ≤ i.val := by exact_mod_cast (show 1 ≤ i.val by omega)
    right
    unfold p
    linarith [mul_le_mul_of_nonneg_right ht hp.le]

/-- A single window already requires enough labels to cover its length. -/
theorem interval_capacity {a : ℝ} {c : ℝ → Fin (m + 1)}
    (hc : Fits c B a (a + 2 * ε)) (hb : 0 ≤ B) : ε ≤ (m + 1 : ℝ) * B := by
  by_contra! h
  let s := 2 * ε / (m + 1 : ℝ)
  have hp : 0 < (m + 1 : ℝ) := by positivity
  have hs : 2 * B < s := (lt_div_iff₀ hp).mpr (by linarith)
  have he : (m + 1 : ℝ) * s = 2 * ε := mul_div_cancel₀ _ hp.ne'
  obtain ⟨x, hx, hy, _, eq⟩ :=
    exhaustive_grid hc hb hs (by linarith) (c (a + 2 * ε))
  have hu := hc _ _ hx (by linarith) le_rfl eq
  linarith

/-- Two nearby windows with the same hint must use the same coloring. -/
private theorem shared_hint {a b : ℝ} {c : ℝ → Fin (m + 1)}
    (hm : 0 < m) (hB : 0 ≤ B) (ha : Fits c B a (a + 2 * ε))
    (hb : Fits c B b (b + 2 * ε)) (hab : a ≤ b)
    (hnear : b - a < 2 * (ε - (m : ℝ) * B)) :
    b - a ≤ 2 * ((m + 1 : ℝ) * B - ε) := by
  by_contra! hfar
  have hp : 0 < (m : ℝ) := Nat.cast_pos.mpr hm
  have h1 : (1 : ℝ) ≤ m := by exact_mod_cast (show 1 ≤ m from hm)
  have h2 := mul_le_mul_of_nonneg_right h1 hB
  have hcap := interval_capacity ha hB
  have hsmall : b - a < 2 * B := by linarith
  let s := (b + 2 * ε - a) / (m + 1 : ℝ)
  have hm' : 0 < (m + 1 : ℝ) := by positivity
  have hs : 2 * B < s := (lt_div_iff₀ hm').mpr (by linarith)
  have he : (m + 1 : ℝ) * s = b + 2 * ε - a := mul_div_cancel₀ _ hm'.ne'
  obtain ⟨x, hx, hx', hx0, eq⟩ :=
    exhaustive_grid ha hB hs (by linarith) (c (b + 2 * ε))
  have hx0' : x = a := by
    rcases hx0 with h | h
    · exact h
    · have hu := hb x (b + 2 * ε) (by linarith) (by linarith) le_rfl eq
      linarith
  subst x
  let t := (a + 2 * ε - b) / (m : ℝ)
  have ht : 2 * B < t := (lt_div_iff₀ hp).mpr (by linarith)
  have ht' : (m : ℝ) * t = a + 2 * ε - b := mul_div_cancel₀ _ hp.ne'
  obtain ⟨y, hy, hy', _, eq'⟩ := exhaustive_grid hb hB ht (by linarith) (c a)
  have hl := ha a y le_rfl (by linarith) (by linarith) eq'.symm
  have hr := hb y (b + 2 * ε) hy (by linarith) le_rfl (eq'.trans eq)
  linarith

/-- Every interval of the given length has a common record for all its levels. -/
def richWindows (R : ℝ → Z → Prop) (ε : ℝ) : Prop :=
  ∀ a : ℝ, ∃ z, ∀ x, a ≤ x → x ≤ a + 2 * ε → R x z

/-- A finite hint must leave positive slack relative to the fully informed bound.
The number of hints multiplies exactly the slack it can use. -/
theorem feedback_lower (hm : 0 < m) (hl : 0 < l) (he : 0 ≤ ε)
    (hw : richWindows R ε) (hc : B ∈ feedbackError R (l + 1) (m + 1)) :
    B ≤ (l + 1 : ℝ) * ((m + 1 : ℝ) * B - ε) := by
  obtain ⟨z, hz⟩ := Classical.axiomOfChoice hw
  have hB : 0 ≤ B := by
    obtain ⟨h, c, g, hg⟩ := hc
    exact (abs_nonneg _).trans (hg 0 (z 0) (hz 0 0 le_rfl (by linarith)))
  obtain ⟨h, c, hh⟩ := mem_feedback_iff.mp hc
  let f := fun a => h (z a)
  have fit (a : ℝ) : Fits (c (f a)) B a (a + 2 * ε) :=
    fun x y hx hxy hy => hh (z a) x y (hz a x hx (hxy.trans hy))
      (hz a y (hx.trans hxy) hy)
  let w := (m + 1 : ℝ) * B - ε
  have hw' : 0 ≤ w := sub_nonneg.mpr (interval_capacity (fit 0) hB)
  by_contra! hn
  change (l + 1 : ℝ) * w < B at hn
  let t := ((l : ℝ) * w + (B - w)) / 2
  have ht : t < ε - (m : ℝ) * B := by
    have hdef : w = (m + 1 : ℝ) * B - ε := rfl
    unfold t
    linarith only [hdef, hn]
  have hp : t ≤ (l : ℝ) * w := by
    refine palette_bound hl hw' f ?_
    intro a b hab hnear heq
    have hb := fit b
    rw [← heq] at hb
    exact shared_hint hm hB (fit a) hb hab (by linarith only [ht, hnear])
  unfold t at hp
  linarith only [hp, hn]

/-- Any two equally labeled levels in one aligned block of M cells are within
one cell width. The block is closed on the left and open on the right. -/
private theorem block_bound {x y : ℝ} {i : ℤ} (hp : 0 < B)
    (hx : (i : ℝ) * (2 * B) ≤ x) (hy : y < ((i : ℝ) + (m + 1 : ℝ)) * (2 * B))
    (hc : moduloLabel m B x = moduloLabel m B y) : y - x ≤ 2 * B := by
  have hd : 0 < 2 * B := by positivity
  let a := ⌊x / (2 * B)⌋
  let b := ⌊y / (2 * B)⌋
  have h₁ : i ≤ a := Int.le_floor.mpr ((le_div_iff₀ hd).mpr hx)
  have h₂ : b < i + ((m : ℤ) + 1) := by
    apply Int.floor_lt.mpr
    rw [Int.cast_add, Int.cast_add, Int.cast_natCast, Int.cast_one]
    exact (div_lt_iff₀ hd).mpr hy
  have h₃ : b ≤ a := by
    by_contra! h
    have hg := stripe_gap (m := m) hc h
    omega
  have hv : (b : ℝ) ≤ a := by exact_mod_cast h₃
  have h₄ : (a : ℝ) * (2 * B) ≤ x := (le_div_iff₀ hd).mp (Int.floor_le _)
  have h₅ : y < ((b : ℝ) + 1) * (2 * B) := (div_lt_iff₀ hd).mp (Int.lt_floor_add_one _)
  linarith only [h₄, h₅, mul_le_mul_of_nonneg_right hv hd.le]

/-- The hint is the fine grid index of the left endpoint, modulo L.
Only the hint is passed to the sender. The sender uses it to shift the
ordinary periodic quantizer. -/
theorem feedback_upper (hB : 0 < B) (hr : ε ∈ recoveryError R id)
    (hslack : B ≤ (l + 1 : ℝ) * ((m + 1 : ℝ) * B - ε)) :
    B ∈ feedbackError R (l + 1) (m + 1) := by
  obtain ⟨u, hu⟩ := hr
  have hl : 0 < (l + 1 : ℝ) := by positivity
  let w := 2 * B / (l + 1 : ℝ)
  have hw : 0 < w := by unfold w; positivity
  have hw' : (l + 1 : ℝ) * w = 2 * B := mul_div_cancel₀ _ hl.ne'
  have hs : w ≤ 2 * ((m + 1 : ℝ) * B - ε) := by
    apply (div_le_iff₀ hl).mpr
    linarith only [hslack]
  let k := fun z => ⌊(u z - ε) / w⌋
  let h := fun z => stripe l (k z)
  let shift := fun j : Fin (l + 1) => (j.val : ℝ) * w
  refine mem_feedback_iff.mpr ⟨h, fun j x => moduloLabel m B (x - shift j), ?_⟩
  intro z x y hx hy hc
  let p : ℤ := (l : ℤ) + 1
  let i := k z / p
  have hp : 0 < p := by unfold p; omega
  have hk : ((h z).val : ℤ) + ((l : ℤ) + 1) * i = k z := by
    change ((k z % p).toNat : ℤ) + p * (k z / p) = k z
    rw [Int.toNat_of_nonneg (Int.emod_nonneg _ hp.ne')]
    exact Int.emod_add_mul_ediv _ _
  have hk' : ((h z).val : ℝ) + (l + 1 : ℝ) * (i : ℝ) = (k z : ℝ) := by
    exact_mod_cast hk
  have halign : shift (h z) + (i : ℝ) * (2 * B) = (k z : ℝ) * w := by
    unfold shift
    rw [← hk', ← hw']
    ring
  have hlo : (k z : ℝ) * w ≤ u z - ε := (le_div_iff₀ hw).mp (Int.floor_le _)
  have hhi : u z - ε < ((k z : ℝ) + 1) * w := (div_lt_iff₀ hw).mp (Int.lt_floor_add_one _)
  have hux : |u z - x| ≤ ε := hu x z hx
  have huy : |u z - y| ≤ ε := hu y z hy
  have hx' : (i : ℝ) * (2 * B) ≤ x - shift (h z) := by
    linarith only [halign, hlo, (abs_le.mp hux).2]
  have hy' : y - shift (h z) < ((i : ℝ) + (m + 1 : ℝ)) * (2 * B) := by
    linarith only [halign, hhi, hs, (abs_le.mp huy).1]
  linarith only [block_bound hB hx' hy' hc]

/-- Sharp price of one feedback message. The record-alone bound gives the
protocol, and the complete windows give the converse. -/
theorem isLeast_feedbackError (hm : 0 < m) (hl : 0 < l) (he : 0 ≤ ε)
    (hr : ε ∈ recoveryError R id) (hw : richWindows R ε) :
    IsLeast (feedbackError R (l + 1) (m + 1))
      (((l : ℝ) + 1) * ε / (((l : ℝ) + 1) * ((m : ℝ) + 1) - 1)) := by
  have hd : 0 < ((l : ℝ) + 1) * ((m : ℝ) + 1) - 1 := by
    have h₁ := (Nat.cast_pos.mpr hl : (0 : ℝ) < l)
    have h₂ := (Nat.cast_pos.mpr hm : (0 : ℝ) < m)
    linarith only [h₁, h₂, mul_pos h₁ h₂]
  constructor
  · rcases he.eq_or_lt with h | h
    · subst ε
      rw [mul_zero, zero_div]
      exact mem_feedback_iff.mpr ⟨fun _ => 0, fun _ _ => 0,
        fun z x y hx hy _ => mem_recoveryError_iff.mp hr x y z hx hy⟩
    apply feedback_upper (by positivity) hr
    have hv := div_mul_cancel₀ (((l : ℝ) + 1) * ε) hd.ne'
    linarith only [hv]
  · intro B h
    apply (div_le_iff₀ hd).mpr
    linarith only [feedback_lower hm hl he hw h]

variable {n k : ℕ} {F : Finset (Fin n) → Prop}

/-- The array model gives the two premises needed for both feedback and
arbitrary interactive conversations. -/
theorem windows_of_intersection (he : 0 ≤ ε) (hF : ∃ E, F E) (hp : ¬ Packs F 2) :
    ε ∈ recoveryError (corrupted (repeated n ε) F) id ∧
      richWindows (corrupted (repeated n ε) F) ε := by
  constructor
  · rw [mem_recoveryError_iff]
    intro x y z hx hy
    rcases (shared_iff he hF x y).mp ⟨z, hx, hy⟩ with h | h
    · exact (abs_le.mp h).2
    · exact (hp h).elim
  · intro a
    obtain ⟨S, hS⟩ := hF
    let z : Fin n → ℝ := fun _ => a + ε
    refine ⟨z, fun x hx hy => ⟨z, ?_, S, hS, fun _ _ => rfl⟩⟩
    intro i
    dsimp only [z]
    exact abs_le.mpr ⟨by linarith, by linarith⟩

/-- The exact feedback formula holds for every nonempty family of
pairwise-intersecting good supports, with no symmetry requirement. -/
theorem isLeast_feedback_of_intersection (hm : 0 < m) (hl : 0 < l) (he : 0 ≤ ε)
    (hF : ∃ E, F E) (hp : ¬ Packs F 2) :
    IsLeast (feedbackError (corrupted (repeated n ε) F) (l + 1) (m + 1))
      (((l : ℝ) + 1) * ε / (((l : ℝ) + 1) * ((m : ℝ) + 1) - 1)) := by
  obtain ⟨hr, hw⟩ := windows_of_intersection he hF hp
  exact isLeast_feedbackError hm hl he hr hw

/-- The number of replacements does not affect the price below half. -/
theorem isLeast_feedback_atMost (hm : 0 < m) (hl : 0 < l) (he : 0 ≤ ε)
    (hk : 2 * k < n) :
    IsLeast (feedbackError (corrupted (repeated n ε) (atMost k)) (l + 1) (m + 1))
      (((l : ℝ) + 1) * ε / (((l : ℝ) + 1) * ((m : ℝ) + 1) - 1)) :=
  isLeast_feedback_of_intersection hm hl he ⟨∅, by simp [atMost]⟩
    (fun h => hk.not_ge (packs_two_atMost.mp h))

end AssistedRecovery.StateOnly
