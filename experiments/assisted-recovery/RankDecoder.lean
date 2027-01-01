/-
Copyright (c) 2026 Sven Hardy Benson. All rights reserved.
Released under the MIT license as described in the Lightcone repository.
Authors: Sven Hardy Benson
-/
import SupportPacking
import Mathlib.Data.Finset.Max
import Mathlib.Tactic.Linarith

/-!
# An explicit optimal list of estimates from a sorted record

With d guaranteed good readings, retain one-based ranks d, 2d, ... .
Replace each retained value y by the q equal-cell midpoints of [y-ε,y+ε].
An informed sender can always select one of these estimates. This is an
explicit finite codebook on sorted inputs. The sorting step and executable
arithmetic on machine numbers are outside the Lean statement.
-/

namespace AssistedRecovery.RankDecoder

open FormalChem.Foundations.OutlierRecovery

variable {n d q k M : ℕ} {ε B x a : ℝ} {z : Fin n → ℝ}

/-- The (j+1)d-th observation in one-based notation. -/
def rankIndex (hd : 0 < d) (j : Fin (n / d)) : Fin n :=
  ⟨(j.val + 1) * d - 1, by
    have hi := (Nat.mul_le_mul_right d j.isLt).trans (Nat.div_mul_le_self n d)
    have hp := Nat.mul_pos (Nat.succ_pos j.val) hd
    change (j.val + 1) * d ≤ n at hi
    exact lt_of_lt_of_le (Nat.sub_lt hp (by decide : 0 < 1)) hi⟩

/-- Some retained rank lies between the extreme compatible readings, even with ties. -/
theorem rank_hit (hd : 0 < d) (hz : Monotone z)
    (S : Finset (Fin n)) (hc : d ≤ S.card) (hg : ∀ i ∈ S, |z i - x| ≤ ε) :
    ∃ j : Fin (n / d), |z (rankIndex hd j) - x| ≤ ε := by
  have hs : S.Nonempty := Finset.card_pos.mp (hd.trans_le hc)
  let lo := S.min' hs
  let hi := S.max' hs
  have hspan : lo.val + d ≤ hi.val + 1 := by
    by_contra hn
    have hcard : (Finset.range (d - 1)).card < S.card := by
      rw [Finset.card_range]
      omega
    have bounds (i : Fin n) (h : i ∈ S) : lo.val ≤ i.val ∧ i.val ≤ hi.val :=
      ⟨S.min'_le i h, S.le_max' i h⟩
    obtain ⟨i, h, j, h', hne, heq⟩ :=
      Finset.exists_ne_map_eq_of_card_lt_of_maps_to hcard (f := fun i : Fin n => i.val - lo.val)
        (fun i hi' => Finset.mem_range.mpr (by
          change i.val - lo.val < d - 1
          have := bounds i hi'
          omega))
    change i.val - lo.val = j.val - lo.val at heq
    have h1 := bounds i h
    have h2 := bounds j h'
    exact hne (Fin.ext (by omega))
  have hlo := (Nat.div_lt_iff_lt_mul hd).mp (Nat.lt_succ_self (lo.val / d))
  change lo.val < (lo.val / d + 1) * d at hlo
  have hhi : (lo.val / d + 1) * d ≤ hi.val + 1 := by
    rw [Nat.succ_mul]
    exact (Nat.add_le_add_right (Nat.div_mul_le_self _ _) d).trans hspan
  have hj : lo.val / d < n / d := (Nat.le_div_iff_mul_le hd).mpr (hhi.trans hi.isLt)
  let j : Fin (n / d) := ⟨lo.val / d, hj⟩
  have h1 : lo ≤ rankIndex hd j := by
    change lo.val ≤ (lo.val / d + 1) * d - 1
    omega
  have h2 : rankIndex hd j ≤ hi := by
    change (lo.val / d + 1) * d - 1 ≤ hi.val
    omega
  have h3 := abs_le.mp (hg lo (S.min'_mem hs))
  have h4 := abs_le.mp (hg hi (S.max'_mem hs))
  exact ⟨j, abs_le.mpr ⟨by linarith [hz h1], by linarith [hz h2]⟩⟩

private theorem midpoint (hq : 0 < q) (ha : a ≤ x)
    (hb : x ≤ a + 2 * (q : ℝ) * B) :
    ∃ i : Fin q, |a + (2 * (i.val : ℝ) + 1) * B - x| ≤ B := by
  induction q with
  | zero => omega
  | succ q ih =>
    rw [Nat.cast_succ] at hb
    by_cases h : a + 2 * (q : ℝ) * B ≤ x
    · refine ⟨⟨q, Nat.lt_succ_self _⟩, ?_⟩
      change |a + (2 * (q : ℝ) + 1) * B - x| ≤ B
      exact abs_le.mpr ⟨by linarith, by linarith⟩
    · have hq' : 0 < q := by
        by_contra! hq0
        rw [show q = 0 by omega] at h
        simp [ha] at h
      obtain ⟨i, hi⟩ := ih hq' (le_of_not_ge h)
      exact ⟨i.castSucc, hi⟩

/-- Each message consists of a retained rank and a cell index. -/
noncomputable def estimate (hd : 0 < d) (z : Fin n → ℝ) (ε : ℝ)
    (label : Fin (n / d) × Fin q) : ℝ :=
  z (rankIndex hd label.1) - ε + (2 * (label.2.val : ℝ) + 1) * (ε / (q : ℝ))

/-- The explicit list has at most M entries. It attains the optimum proved by
`AssistedRecovery.isLeast_repeated` for the count-budget model. -/
theorem codebook (hk : k < n) (hm : n / (n - k) ≤ M) (hε : 0 ≤ ε)
    (hz : Monotone z) (hc : corrupted (repeated n ε) (atMost k) x z) :
    let r := n / (n - k)
    let cells := M / r
    r * cells ≤ M ∧ ∃ label : Fin r × Fin cells,
      |estimate (Nat.sub_pos_of_lt hk) z ε label - x| ≤ ε / (cells : ℝ) := by
  let r := n / (n - k)
  let cells := M / r
  have hd := Nat.sub_pos_of_lt hk
  have hr : 0 < r := Nat.div_pos (Nat.sub_le _ _) hd
  have hq : 0 < cells := Nat.div_pos hm hr
  obtain ⟨S, hs, hg⟩ := (support_iff hε z x).mp hc
  obtain ⟨j, hj⟩ := rank_hit hd hz S hs hg
  have hp : (0 : ℝ) < cells := Nat.cast_pos.mpr hq
  have he := mul_div_cancel₀ ε hp.ne'
  have hy := abs_le.mp hj
  obtain ⟨i, hi⟩ := midpoint (B := ε / (cells : ℝ)) (x := x)
    (a := z (rankIndex hd j) - ε) hq (by linarith) (by linarith)
  exact ⟨Nat.mul_div_le _ _, (j, i), hi⟩

end AssistedRecovery.RankDecoder

#print axioms AssistedRecovery.RankDecoder.rank_hit
#print axioms AssistedRecovery.RankDecoder.codebook
