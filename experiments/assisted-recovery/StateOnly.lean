/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under the MIT license as described in the Lightcone repository.
Authors: Sven Hardy Benson
-/
import SupportPacking
import Mathlib.Data.Fintype.Card
import Mathlib.Algebra.Order.Floor.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# When the sender cannot see the record

The sender observes a real level x and sends one label. Only the decoder sees
the realized record. There are no regularity constraints on either map.

Two levels are confusable when they can produce one common record. If all
distances up to 2ε are confusable and all larger distances are distinguishable,
the optimal error with M ≥ 2 labels is ε/(M−1). The lower bound uses overlapping
finite cliques, without a measure or a continuity hypothesis. The upper bound
uses a periodically repeated half-open partition of the real line.
-/

namespace AssistedRecovery.StateOnly

open FormalChem.Foundations.WorstCaseRecovery

variable {Z : Type*} {R : ℝ → Z → Prop} {M m : ℕ} {B ε : ℝ}

/-- The encoder has no access to the observed record. -/
def blindError (R : ℝ → Z → Prop) (M : ℕ) : Set ℝ :=
  {B | ∃ (c : ℝ → Fin M) (g : Z → Fin M → ℝ), ∀ x z, R x z → |g z (c x) - x| ≤ B}

/-- Common records determine the conflicts any acceptable labeling must avoid. -/
theorem mem_blindError_iff :
    B ∈ blindError R M ↔ ∃ c : ℝ → Fin M, ∀ x y, (∃ z, R x z ∧ R y z) →
      c x = c y → y - x ≤ 2 * B := by
  constructor
  · rintro ⟨c, g, hg⟩
    refine ⟨c, ?_⟩
    rintro x y ⟨z, hx, hy⟩ he
    have h := abs_le.mp (hg x z hx)
    rw [he] at h
    linarith [(abs_le.mp (hg y z hy)).1]
  · rintro ⟨c, hc⟩
    let S : ℝ → Z × Fin M → Prop := fun x p => R x p.1 ∧ c x = p.2
    have h : B ∈ recoveryError S id := by
      rw [mem_recoveryError_iff]
      exact fun x y p hx hy => hc x y ⟨p.1, hx.1, hy.1⟩ (hx.2.trans hy.2.symm)
    obtain ⟨g, hg⟩ := h
    exact ⟨c, fun z i => g (z, i), fun x z hz => hg x (z, c x) ⟨hz, rfl⟩⟩

/-- An encoder cannot separate all distances in a sufficiently wide band.
A translated arithmetic progression exhausts the palette. Slightly moving its
first vertex therefore leaves its color fixed, which propagates by induction. -/
theorem palette_bound (hm : 0 < m) (hB : 0 ≤ B) (c : ℝ → Fin (m + 1))
    (hc : ∀ x y : ℝ, x ≤ y → y - x ≤ 2 * ε → c x = c y → y - x ≤ 2 * B) :
    ε ≤ (m : ℝ) * B := by
  by_contra! hlt
  have hm' : (0 : ℝ) < m := Nat.cast_pos.mpr hm
  let d := 2 * ε / (m : ℝ)
  have hd : 2 * B < d := (lt_div_iff₀ hm').mpr (by linarith)
  have hp : 0 < d := by linarith
  have he : (m : ℝ) * d = 2 * ε := mul_div_cancel₀ _ hm'.ne'
  have htop : d ≤ 2 * ε := by
    have hm1 : (1 : ℝ) ≤ m := by exact_mod_cast hm
    linarith [mul_le_mul_of_nonneg_right hm1 hp.le]
  let pt (x : ℝ) (i : Fin (m + 1)) := x + (i.val : ℝ) * d
  have below (x : ℝ) (i : Fin (m + 1)) : x ≤ pt x i :=
    le_add_of_nonneg_right (mul_nonneg (Nat.cast_nonneg _) hp.le)
  have above (x : ℝ) (i : Fin (m + 1)) : pt x i ≤ x + 2 * ε := by
    have hi := (Nat.cast_le (α := ℝ)).mpr i.is_le
    unfold pt
    linarith [mul_le_mul_of_nonneg_right hi hp.le]
  have gap (x : ℝ) (i j : Fin (m + 1)) (hij : i < j) : pt x i + d ≤ pt x j := by
    have hi := (Nat.cast_le (α := ℝ)).mpr (Nat.succ_le_of_lt hij)
    rw [Nat.cast_succ] at hi
    unfold pt
    linarith [mul_le_mul_of_nonneg_right hi hp.le]
  have diff (x : ℝ) (i j : Fin (m + 1)) (hij : i < j) : c (pt x i) ≠ c (pt x j) := by
    intro eq
    have h := gap x i j hij
    have u := hc _ _ (by linarith : pt x i ≤ pt x j)
      (by linarith [below x i, above x j]) eq
    linarith
  have local_eq (x s : ℝ) (hs : 0 ≤ s) (hs' : s < d - 2 * B) : c (x + s) = c x := by
    have hi : Function.Injective (fun i => c (pt x i)) := by
      intro i j hij
      rcases lt_trichotomy i j with h | h | h
      · exact (diff x i j h hij).elim
      · exact h
      · exact (diff x j i h hij.symm).elim
    let : Finite (Fin (m + 1)) := Finite.intro (Equiv.refl _)
    obtain ⟨i, heq⟩ := Finite.surjective_of_injective hi (c (x + s))
    change c (pt x i) = c (x + s) at heq
    by_cases h0 : i = 0
    · subst i
      simpa [pt] using heq.symm
    have hg := gap x 0 i (lt_of_le_of_ne (Fin.zero_le i) (Ne.symm h0))
    have hb := below x 0
    have hu := hc (x+s) (pt x i) (by linarith) (by linarith [above x i]) heq.symm
    linarith
  obtain ⟨n, hn⟩ := exists_nat_gt (d / (d - 2 * B))
  have hd' : 0 < d - 2 * B := by linarith
  have hn' : (0 : ℝ) < n := (div_pos hp hd').trans hn
  let s := d / (n : ℝ)
  have hs : 0 ≤ s := (div_pos hp hn').le
  have hs' : s < d - 2 * B := (div_lt_iff₀ hn').mpr (by
    rw [mul_comm]
    exact (div_lt_iff₀ hd').mp hn)
  have hstep (a : ℕ) : c ((a : ℝ) * s) = c 0 := by
    induction a with
    | zero => simp
    | succ a ih =>
      rw [Nat.cast_succ, add_mul, one_mul, local_eq _ _ hs hs', ih]
  have hf := hstep n
  rw [show (n : ℝ) * s = d from mul_div_cancel₀ _ hn'.ne'] at hf
  have hf' := hc 0 d hp.le (by linarith) hf.symm
  linarith

/-- An integer residue, including for negative inputs. -/
def stripe (m : ℕ) (i : ℤ) : Fin (m + 1) :=
  ⟨(i % ((m : ℤ) + 1)).toNat, by
    have hp : (0 : ℤ) < (m : ℤ) + 1 := by omega
    have h := Int.emod_lt_of_pos i hp
    omega⟩

/-- Two distinct indices with the same label differ by at least one period. -/
theorem stripe_gap {i j : ℤ} (h : stripe m i = stripe m j) (hlt : i < j) :
    i + ((m : ℤ) + 1) ≤ j := by
  let p : ℤ := (m : ℤ) + 1
  have hp : 0 < p := by unfold p; omega
  have he := congrArg Fin.val h
  change (i % p).toNat = (j % p).toNat at he
  have hr : i % p = j % p := by
    have hi := Int.emod_nonneg i hp.ne'
    have hj := Int.emod_nonneg j hp.ne'
    omega
  have hi := Int.emod_add_mul_ediv i p
  have hj := Int.emod_add_mul_ediv j p
  have hq : i / p + 1 ≤ j / p := by
    by_contra! ht
    have hu : j / p ≤ i / p := by omega
    linarith only [hr, hi, hj, hlt, mul_le_mul_of_nonneg_left hu hp.le]
  change i + p ≤ j
  linarith only [hr, hi, hj, mul_le_mul_of_nonneg_left hq hp.le]

/-- Periodic half-open cells of width 2B. The remainder is Euclidean even for negative levels. -/
noncomputable def moduloLabel (m : ℕ) (B x : ℝ) : Fin (m + 1) :=
  stripe m ⌊x / (2 * B)⌋

/-- The repeated cell labels separate every conflict. Equality at distance 2ε is allowed
for common records, so strictness at the open end of each quantization cell matters. -/
theorem moduloLabel_bound (hB : 0 < B) (he : ε ≤ (m : ℝ) * B) {x y : ℝ}
    (hd : y - x ≤ 2 * ε) (hc : moduloLabel m B x = moduloLabel m B y) :
    y - x ≤ 2 * B := by
  let i := ⌊x / (2 * B)⌋
  let j := ⌊y / (2 * B)⌋
  have hp : 0 < 2 * B := by positivity
  have hx : (i : ℝ) * (2 * B) ≤ x := (le_div_iff₀ hp).mp (Int.floor_le _)
  have hx' : x < ((i : ℝ) + 1) * (2 * B) := (div_lt_iff₀ hp).mp (Int.lt_floor_add_one _)
  have hy : (j : ℝ) * (2 * B) ≤ y := (le_div_iff₀ hp).mp (Int.floor_le _)
  have hy' : y < ((j : ℝ) + 1) * (2 * B) := (div_lt_iff₀ hp).mp (Int.lt_floor_add_one _)
  rcases le_or_gt j i with h | h
  · have hv : (j : ℝ) ≤ i := by exact_mod_cast h
    linarith only [hx, hy', mul_le_mul_of_nonneg_right hv hp.le]
  · have hsep := stripe_gap (m := m) hc h
    have hv : (i : ℝ) + ((m : ℝ) + 1) ≤ j := by exact_mod_cast hsep
    linarith only [hd, he, hx', hy, mul_le_mul_of_nonneg_right hv hp.le]

/-- A relation in which equal levels can produce a record always forces nonnegative error. -/
theorem blind_nonneg (hne : ∃ x z, R x z) (hb : B ∈ blindError R M) : 0 ≤ B := by
  obtain ⟨x, z, hz⟩ := hne
  obtain ⟨c, g, hg⟩ := hb
  exact (abs_nonneg _).trans (hg x z hz)

/-- Exactly one label never reduces the radius. -/
theorem one_label (he : 0 ≤ ε)
    (hs : ∀ x y, (∃ z, R x z ∧ R y z) ↔ |y - x| ≤ 2 * ε) :
    IsLeast (blindError R 1) ε := by
  constructor
  · refine mem_blindError_iff.mpr ⟨fun _ => 0, fun x y hz _ => ?_⟩
    exact (abs_le.mp ((hs x y).mp hz)).2
  · intro B hB
    obtain ⟨c, hc⟩ := mem_blindError_iff.mp hB
    have hz := (hs 0 (2 * ε)).mpr (by rw [sub_zero, abs_of_nonneg (by positivity)])
    have h := hc 0 _ hz (Subsingleton.elim _ _)
    linarith

/-- With m+1 ≥ 2 labels the exact optimum is ε/m. The sender can be arbitrary,
including nonmeasurable maps. One bit therefore buys no strict improvement. -/
theorem isLeast_blindError (hm : 0 < m) (he : 0 ≤ ε)
    (hs : ∀ x y, (∃ z, R x z ∧ R y z) ↔ |y - x| ≤ 2 * ε) :
    IsLeast (blindError R (m + 1)) (ε / (m : ℝ)) := by
  have hm' : (0 : ℝ) < m := Nat.cast_pos.mpr hm
  constructor
  · rcases he.eq_or_lt with he0 | hp
    · subst ε
      rw [zero_div]
      exact mem_blindError_iff.mpr ⟨fun _ => 0, fun x y hz _ =>
        (abs_le.mp ((hs x y).mp hz)).2⟩
    refine mem_blindError_iff.mpr ⟨moduloLabel m (ε / m), fun x y hz hxy => ?_⟩
    exact moduloLabel_bound (div_pos hp hm') (le_of_eq (mul_div_cancel₀ _ hm'.ne').symm)
      (abs_le.mp ((hs x y).mp hz)).2 hxy
  · intro B hB
    obtain ⟨z, hz, _⟩ := (hs 0 0).mpr (by simp [he])
    have hb := blind_nonneg ⟨0, z, hz⟩ hB
    obtain ⟨c, hc⟩ := mem_blindError_iff.mp hB
    refine (div_le_iff₀ hm').mpr ?_
    rw [mul_comm]
    apply palette_bound hm hb c
    intro x y hxy hd
    exact hc x y ((hs x y).mpr (by rwa [abs_of_nonneg (sub_nonneg.mpr hxy)]))

/-- If every pair can share a record, no finite alphabet controls an unbounded target. -/
theorem blind_empty (hs : ∀ x y, ∃ z, R x z ∧ R y z) (m : ℕ) :
    blindError R (m + 1) = ∅ := by
  apply Set.eq_empty_of_forall_notMem
  intro B hB
  obtain ⟨z, hz, _⟩ := hs 0 0
  have hb := blind_nonneg ⟨0, z, hz⟩ hB
  obtain ⟨c, hc⟩ := mem_blindError_iff.mp hB
  by_cases hm : 0 < m
  · have h := palette_bound (ε := (m : ℝ) * B + 1) hm hb c
      (fun x y _ _ => hc x y (hs x y))
    linarith
  · have h0 : m = 0 := by omega
    subst m
    have h := hc 0 (2 * B + 1) (hs _ _) (Fin.ext (by omega))
    linarith

/-! ## Repeated readings with unknown outlier positions -/

open FormalChem.Foundations.OutlierRecovery

variable {n k : ℕ} {F : Finset (Fin n) → Prop}

/-- A packing of size two is precisely a pair of allowed masks covering the array. -/
theorem packs_two_iff :
    Packs F 2 ↔ ∃ S T, F S ∧ F T ∧ ∀ a, a ∉ S → a ∈ T := by
  constructor
  · rintro ⟨E, hE, hd⟩
    exact ⟨E 0, E 1, hE 0, hE 1, hd 0 1 (by decide)⟩
  · rintro ⟨S, T, hS, hT, h⟩
    refine ⟨fun i => if i.val = 0 then S else T, fun i => ?_, ?_⟩
    · change F (if i.val = 0 then S else T)
      split <;> assumption
    · intro i j hij
      have hi : i.val = 0 := by omega
      have hj : j.val ≠ 0 := by omega
      simpa [hi, hj] using h

/-- A far-apart pair needs disjoint good supports. A nearby pair can always
share the constant midpoint record. -/
theorem shared_iff (he : 0 ≤ ε) (hF : ∃ E, F E) (x y : ℝ) :
    (∃ z, corrupted (repeated n ε) F x z ∧ corrupted (repeated n ε) F y z) ↔
      |y - x| ≤ 2 * ε ∨ Packs F 2 := by
  constructor
  · rintro ⟨z, ⟨u, hu, S, hS, hzu⟩, v, hv, T, hT, hzv⟩
    by_cases h : |y - x| ≤ 2 * ε
    · exact Or.inl h
    refine Or.inr (packs_two_iff.mpr ⟨S, T, hS, hT, fun a ha => ?_⟩)
    by_contra ha'
    have h₁ := abs_le.mp (hu a)
    have h₂ := abs_le.mp (hv a)
    have heq := (hzu a ha).symm.trans (hzv a ha')
    exact h (abs_le.mpr ⟨by linarith, by linarith⟩)
  · rintro (h | hp)
    · obtain ⟨S, hS⟩ := hF
      let z : Fin n → ℝ := fun _ => (x + y) / 2
      have hd := abs_le.mp h
      have hx : repeated n ε x z := by
        intro i
        dsimp only [z]
        exact abs_le.mpr ⟨by linarith, by linarith⟩
      have hy : repeated n ε y z := by
        intro i
        dsimp only [z]
        exact abs_le.mpr ⟨by linarith, by linarith⟩
      exact ⟨z, ⟨z, hx, S, hS, fun _ _ => rfl⟩, z, hy, S, hS, fun _ _ => rfl⟩
    · obtain ⟨S, T, hS, hT, h⟩ := packs_two_iff.mp hp
      refine ⟨fun i => if i ∈ S then y else x, ?_, ?_⟩
      · exact ⟨fun _ => x, fun _ => by simpa using he, S, hS, fun i hi => by simp [hi]⟩
      · refine ⟨fun _ => y, fun _ => by simpa using he, T, hT, fun i hi => ?_⟩
        have hs : i ∈ S := by by_contra hn; exact hi (h i hn)
        simp [hs]

/-- Two disjoint good supports destroy every finite guarantee with a state-only sender. -/
theorem blind_empty_of_packs (he : 0 ≤ ε) (hp : Packs F 2) (m : ℕ) :
    blindError (corrupted (repeated n ε) F) (m + 1) = ∅ := by
  have hf : ∃ S, F S := by
    obtain ⟨E, hE, _⟩ := hp
    exact ⟨E 0, hE 0⟩
  exact blind_empty (fun x y => (shared_iff he hf x y).mpr (Or.inr hp)) m

/-- A pairwise-intersecting family of possible good supports has a sharp finite radius.
This includes the no-message case m=0, where the single available label is constant. -/
theorem isLeast_blind_of_intersection (he : 0 ≤ ε) (hF : ∃ E, F E)
    (hp : ¬ Packs F 2) (m : ℕ) :
    IsLeast (blindError (corrupted (repeated n ε) F) (m + 1))
      (ε / ((max 1 m : ℕ) : ℝ)) := by
  have hs (x y : ℝ) : (∃ z, corrupted (repeated n ε) F x z ∧
      corrupted (repeated n ε) F y z) ↔ |y - x| ≤ 2 * ε := by
    rw [shared_iff he hF, or_iff_left hp]
  cases m with
  | zero => simpa using one_label he hs
  | succ m =>
    rw [max_eq_right (Nat.succ_pos m)]
    exact isLeast_blindError (Nat.succ_pos m) he hs

/-- The sharp threshold for a uniform replacement budget, allowing k ≥ n. -/
theorem packs_two_atMost :
    Packs (n := n) (atMost k) 2 ↔ n ≤ 2 * k := by
  rw [packs_two_iff]
  constructor
  · rintro ⟨S, T, hS, hT, h⟩
    have hs : Sᶜ ⊆ T := fun a ha => h a (Finset.mem_compl.mp ha)
    have hc := Finset.card_le_card hs
    rw [Finset.card_compl, Fintype.card_fin] at hc
    unfold atMost at hS hT
    omega
  · intro h
    obtain ⟨S, _, hs⟩ := Finset.le_card_iff_exists_subset_card.mp
      (min_le_right k (Finset.univ : Finset (Fin n)).card)
    rw [Finset.card_univ, Fintype.card_fin] at hs
    refine ⟨S, Sᶜ, ?_, ?_, fun _ => Finset.mem_compl.mpr⟩
    · unfold atMost
      omega
    · unfold atMost
      rw [Finset.card_compl, Fintype.card_fin]
      omega

/-- With a strict majority of good readings, the radius is ε/max(1,M−1). -/
theorem isLeast_blind_atMost (he : 0 ≤ ε) (hk : 2 * k < n) (m : ℕ) :
    IsLeast (blindError (corrupted (repeated n ε) (atMost k)) (m + 1))
      (ε / ((max 1 m : ℕ) : ℝ)) :=
  isLeast_blind_of_intersection he ⟨∅, by simp [atMost]⟩
    (fun h => hk.not_ge (packs_two_atMost.mp h)) m

/-- Below or at the majority boundary even an arbitrarily large finite message fails. -/
theorem blind_empty_atMost (he : 0 ≤ ε) (hk : n ≤ 2 * k) (m : ℕ) :
    blindError (corrupted (repeated n ε) (atMost k)) (m + 1) = ∅ :=
  blind_empty_of_packs he (packs_two_atMost.mpr hk) m

/-- The same M labels suffice with access to the record and fail without it,
for every count budget on the far side of the majority threshold satisfying
the sharp label inequality. -/
theorem record_separation (he : 0 ≤ ε) (hk : n ≤ 2 * k)
    (hm : n < (m + 2) * (n - k)) :
    ε ∈ assisted (corrupted (repeated n ε) (atMost k)) id m ∧
    blindError (corrupted (repeated n ε) (atMost k)) (m + 1) = ∅ :=
  ⟨repeated_upper he le_rfl hm, blind_empty_atMost he hk m⟩

end AssistedRecovery.StateOnly
