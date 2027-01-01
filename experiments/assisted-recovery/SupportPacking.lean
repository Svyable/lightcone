module

public import AssistedRecovery
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity

/-!
# A staircase for the price of reliable information

The possible sets of good readings need not have the same size or obey any
independence assumption. Let r be the maximum size of a packing of disjoint
good sets. With M informed messages, finite worst-case error is possible iff
M ≥ r. Its exact minimum then equals ε / ⌊M/r⌋.

The upper bound extracts every q-th point from an impossible list of M+1
separated targets. The converse plants a common record for a long arithmetic
progression of targets by grouping them into blocks of q+1. The strict gap is
important because the tolerances are closed.
-/

@[expose] public section

namespace AssistedRecovery

open FormalChem.Foundations.OutlierRecovery
open MathEconLib.Identification

variable {n m r q : ℕ} {ε B : ℝ} {F : Finset (Fin n) → Prop}

/-- A packing consists of allowed bad masks whose good complements are pairwise disjoint. -/
def Packs (F : Finset (Fin n) → Prop) (r : ℕ) : Prop :=
  ∃ E : Fin r → Finset (Fin n), (∀ i, F (E i)) ∧
    ∀ i j, i < j → ∀ a, a ∉ E i → a ∈ E j

/-- A decoder is allowed to exploit the known family of masks, without seeing the actual mask. -/
def reportError (F : Finset (Fin n) → Prop) (ε : ℝ) (m : ℕ) : Set ℝ :=
  assisted (corrupted (repeated n ε) F) id m

private theorem chain_gap {t : Fin (m + 2) → ℝ}
    (hs : ∀ i j, i < j → t i + B < t j - B)
    (a l : ℕ) (ha : a < m + 2) (hl : a + l + 1 < m + 2) :
    t ⟨a, ha⟩ + 2 * ((l : ℝ) + 1) * B < t ⟨a + l + 1, hl⟩ := by
  induction l with
  | zero =>
    have h := hs ⟨a, ha⟩ ⟨a + 0 + 1, hl⟩ (Nat.lt_succ_self _)
    simp only [Nat.cast_zero, zero_add]
    linarith
  | succ l ih =>
    have ht : a + l + 1 < m + 2 := by omega
    have h := hs ⟨a + l + 1, ht⟩ ⟨a + (l + 1) + 1, hl⟩ (Nat.lt_succ_self _)
    rw [Nat.cast_succ]
    linarith [ih ht]

/-- Each q labels per disjoint good set buy a factor q in precision. -/
theorem report_upper (hmax : ¬ Packs F (r + 1)) (hq : 0 < q) (hm : r * q ≤ m + 1)
    (hB : 0 ≤ B) (he : ε ≤ (q : ℝ) * B) : B ∈ reportError F ε m := by
  let R := corrupted (repeated n ε) F
  apply (exists_refined_estimator_iff_identifiedSet {p : ℝ × (Fin n → ℝ) | R p.1 p.2}
    Prod.snd (fun p => id p.1) hB m).mpr
  intro z t ht hsep
  let ix : Fin (r + 1) → Fin (m + 2) := fun i =>
    ⟨i.val * q, Nat.lt_succ_of_le ((Nat.mul_le_mul_right q i.is_le).trans hm)⟩
  have good (i : Fin (r + 1)) : ∃ E, F E ∧ ∀ a ∉ E, |z a - t (ix i)| ≤ ε := by
    obtain ⟨⟨x, y⟩, hy, hyz, hx⟩ := mem_identifiedSet.mp (ht (ix i))
    change y = z at hyz
    change x = t (ix i) at hx
    subst y x
    obtain ⟨u, hu, E, hE, hu'⟩ := hy
    refine ⟨E, hE, fun a ha => ?_⟩
    have hz : z a = u a := hu' a ha
    rw [hz]
    exact hu a
  obtain ⟨E, hE⟩ := Classical.axiomOfChoice good
  refine hmax ⟨E, fun i => (hE i).1, fun i j hij a hi => ?_⟩
  by_contra hj
  have hle : (ix i).val + q ≤ (ix j).val := by
    change i.val * q + q ≤ j.val * q
    rw [← Nat.succ_mul]
    exact Nat.mul_le_mul_right _ hij
  have hgap : t (ix i) + 2 * (q : ℝ) * B < t (ix j) := by
    obtain ⟨l, hl⟩ : ∃ l, (ix j).val = (ix i).val + l + 1 :=
      ⟨(ix j).val - (ix i).val - 1, by omega⟩
    have hlt : (ix i).val + l + 1 < m + 2 := hl ▸ (ix j).isLt
    have hx := chain_gap hsep _ l (ix i).isLt hlt
    have hj' : (⟨(ix i).val + l + 1, hlt⟩ : Fin (m + 2)) = ix j := Fin.ext hl.symm
    rw [hj'] at hx
    have hq' : (q : ℝ) ≤ l + 1 := by
      rw [← Nat.cast_succ, Nat.cast_le]
      omega
    linarith [mul_le_mul_of_nonneg_right hq' hB]
  linarith [(abs_le.mp ((hE i).2 a hi)).2, (abs_le.mp ((hE j).2 a hj)).1]

private theorem tag_exists (hp : Packs F r) (hr : 0 < r) :
    ∃ (E : Fin r → Finset (Fin n)) (tag : Fin n → Fin r),
      (∀ i, F (E i)) ∧ ∀ i a, a ∉ E i → tag a = i := by
  classical
  obtain ⟨E, hE, hd⟩ := hp
  have ht (a : Fin n) : ∃ j : Fin r, ∀ i, a ∉ E i → j = i := by
    by_cases h : ∃ i, a ∉ E i
    · obtain ⟨j, hj⟩ := h
      refine ⟨j, fun i hi => ?_⟩
      rcases lt_trichotomy i j with hlt | he | hgt
      · exact (hj (hd i j hlt a hi)).elim
      · exact he.symm
      · exact (hi (hd j i hgt a hj)).elim
    · exact ⟨⟨0, hr⟩, fun i hi => (h ⟨i, hi⟩).elim⟩
  obtain ⟨tag, htag⟩ := Classical.axiomOfChoice ht
  exact ⟨E, tag, hE, fun i a => htag a i⟩

/-- An explicit obstruction. One record is compatible with M+1 levels at spacing δ.
Each disjoint good set carries up to q+1 of them. This includes q = 0. -/
theorem report_obstruction (hp : Packs F r) (hm : m + 1 < r * (q + 1))
    (hε : 0 ≤ ε) (hB : 0 ≤ B) {δ : ℝ} (hg : 2 * B < δ) (he : (q : ℝ) * δ ≤ 2 * ε) :
    B ∉ reportError F ε m := by
  intro hc
  have hr : 0 < r := Nat.pos_of_ne_zero (by intro hz; simp [hz] at hm)
  obtain ⟨E, tag, hE, htag⟩ := tag_exists hp hr
  let R := corrupted (repeated n ε) F
  let t : Fin (m + 2) → ℝ := fun i => (i.val : ℝ) * δ
  let z : Fin n → ℝ := fun a => (((tag a).val * (q + 1) : ℕ) : ℝ) * δ + ε
  have hd : 0 ≤ δ := by linarith
  have ht (i : Fin (m + 2)) : R (t i) z := by
    let b : Fin r := ⟨i.val / (q + 1),
      (Nat.div_lt_iff_lt_mul (Nat.succ_pos q)).mpr (lt_of_le_of_lt i.is_le hm)⟩
    have hlo : b.val * (q + 1) ≤ i.val := Nat.div_mul_le_self _ _
    have hhi : i.val ≤ b.val * (q + 1) + q := by
      have hlt := (Nat.div_lt_iff_lt_mul (Nat.succ_pos q)).mp
        (show i.val / (q + 1) < b.val + 1 from Nat.lt_succ_self _)
      rw [Nat.succ_mul] at hlt
      exact Nat.le_of_lt_succ hlt
    have hz (a : Fin n) (ha : a ∉ E b) : |z a - t i| ≤ ε := by
      have lo := mul_le_mul_of_nonneg_right ((Nat.cast_le (α := ℝ)).mpr hlo) hd
      have hi := (Nat.cast_le (α := ℝ)).mpr hhi
      rw [Nat.cast_add] at hi
      dsimp only [z, t]
      rw [htag b a ha]
      exact abs_le.mpr ⟨by linarith [mul_le_mul_of_nonneg_right hi hd], by linarith⟩
    refine ⟨fun a => if a ∈ E b then t i else z a, ?_, E b, hE b, ?_⟩
    · intro a
      by_cases ha : a ∈ E b
      · simpa [ha] using hε
      · simpa [ha] using hz a ha
    · intro a ha
      simp [ha]
  have h := (exists_refined_estimator_iff_identifiedSet {p : ℝ × (Fin n → ℝ) | R p.1 p.2}
    Prod.snd (fun p => id p.1) hB m).mp hc
  apply h z t (fun i => mem_identifiedSet.mpr ⟨(t i, z), ht i, rfl, rfl⟩)
  intro i j hij
  have hij' := (Nat.cast_le (α := ℝ)).mpr (Nat.succ_le_of_lt hij)
  rw [Nat.cast_succ] at hij'
  dsimp only [t]
  linarith [mul_le_mul_of_nonneg_right hij' hd]

private theorem report_nonneg (hp : Packs F r) (hr : 0 < r) (hε : 0 ≤ ε)
    (hc : B ∈ reportError F ε m) : 0 ≤ B := by
  obtain ⟨E, hE, _⟩ := hp
  obtain ⟨f, g, h⟩ := hc
  exact (abs_nonneg _).trans (h (0, fun _ => 0)
    ⟨fun _ => 0, fun _ => by simpa using hε, _, hE ⟨0, hr⟩, fun _ _ => rfl⟩)

/-- No finite error, even for noiseless good readings, below the packing threshold. -/
theorem report_empty (hp : Packs F r) (hm : m + 1 < r) (hε : 0 ≤ ε) :
    reportError F ε m = ∅ := by
  apply Set.eq_empty_of_forall_notMem
  intro B hc
  have hb := report_nonneg hp (by omega) hε hc
  exact report_obstruction (q := 0) (m := m) hp (by simpa using hm) hε hb
    (δ := 2 * B + 1) (by linarith) (by simp; linarith) hc

/-- Sharp minimax error for every nonempty finite packing number and sufficient alphabet.
The division in the denominator is natural-number division. -/
theorem isLeast_reportError (hp : Packs F r) (hmax : ¬ Packs F (r + 1))
    (hr : 0 < r) (hm : r ≤ m + 1) (hε : 0 ≤ ε) :
    IsLeast (reportError F ε m) (ε / (((m + 1) / r : ℕ) : ℝ)) := by
  let q := (m + 1) / r
  have hq : 0 < q := Nat.div_pos hm hr
  have hq' : (0 : ℝ) < q := Nat.cast_pos.mpr hq
  have hlo : r * q ≤ m + 1 := Nat.mul_div_le _ _
  have hhi : m + 1 < r * (q + 1) := by
    rw [Nat.mul_comm]
    exact (Nat.div_lt_iff_lt_mul hr).mp (Nat.lt_succ_self q)
  change IsLeast _ (ε / (q : ℝ))
  constructor
  · apply report_upper hmax hq hlo (div_nonneg hε hq'.le)
    exact le_of_eq (mul_div_cancel₀ ε hq'.ne').symm
  · intro B hc
    have hb := report_nonneg hp hr hε hc
    apply le_of_not_gt
    intro hlt
    exact report_obstruction hp hhi hε hb (δ := 2 * (ε / (q : ℝ)))
      (by linarith) (by linarith [mul_div_cancel₀ ε hq'.ne']) hc

/-! ## A numerical corruption budget

Recover the packing number from two zero-noise criteria. -/

variable {k : ℕ}

/-- A uniform count budget has packing number ⌊n/(n-k)⌋ when at least one reading is good. -/
theorem packs_atMost (hk : k < n) :
    Packs (n := n) (atMost k) (n / (n - k)) ∧ ¬ Packs (n := n) (atMost k) (n / (n - k) + 1) := by
  let r := n / (n - k)
  have hd : 0 < n - k := by omega
  have hr : 0 < r := Nat.div_pos (Nat.sub_le _ _) hd
  change Packs (n := n) (atMost k) r ∧ ¬ Packs (n := n) (atMost k) (r + 1)
  constructor
  · by_cases hr1 : r = 1
    · rw [hr1]
      refine ⟨fun _ => ∅, fun _ => by simp [atMost], ?_⟩
      intro i j hij
      omega
    by_contra h
    have hx : ¬ Packs (n := n) (atMost k) (r - 2 + 1 + 1) := by
      rwa [show r - 2 + 1 + 1 = r by omega]
    have hc := report_upper (m := r - 2) (q := 1) (ε := 0) hx (by decide)
      (by simp) (B := 0) le_rfl (by simp)
    have hn := repeated_lower (n := n) (k := k) (m := r - 2) (ε := 0) (B := 0) le_rfl le_rfl hc
    rw [show r - 2 + 2 = r by omega] at hn
    exact hn.not_ge (Nat.div_mul_le_self n (n - k))
  · intro hp
    have hh := report_empty (m := r - 1) hp (by omega) (ε := 0) le_rfl
    have hlt : n < (r - 1 + 2) * (n - k) := by
      rw [show r - 1 + 2 = r + 1 by omega]
      exact (Nat.div_lt_iff_lt_mul hd).mp (Nat.lt_succ_self r)
    have h : (0 : ℝ) ∈ reportError (n := n) (atMost k) 0 (r - 1) :=
      repeated_upper (k := k) (m := r - 1) le_rfl le_rfl hlt
    rw [hh] at h
    exact h

/-- The complete error curve for a known upper bound on the number of replacements. -/
theorem isLeast_repeated (hk : k < n) (hm : n / (n - k) ≤ m + 1) (hε : 0 ≤ ε) :
    IsLeast (assisted (corrupted (repeated n ε) (atMost k)) id m)
      (ε / (((m + 1) / (n / (n - k)) : ℕ) : ℝ)) :=
  isLeast_reportError (packs_atMost hk).1 (packs_atMost hk).2
    (Nat.div_pos (Nat.sub_le _ _) (by omega)) hm hε

/-- If all readings can be replaced then no finite alphabet guarantees finite error. -/
theorem all_corrupt (hk : n ≤ k) (hε : 0 ≤ ε) :
    assisted (corrupted (repeated n ε) (atMost k)) id m = ∅ := by
  have hp : Packs (n := n) (atMost k) (m + 2) := by
    refine ⟨fun _ => Finset.univ, fun _ => ?_, fun _ _ _ a _ => Finset.mem_univ a⟩
    simpa [atMost] using hk
  exact report_empty hp (Nat.lt_succ_self _) hε

end AssistedRecovery
