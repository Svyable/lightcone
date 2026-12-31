-- SPDX-License-Identifier: 0BSD
import FraudLib.CountConsistency
import TokenLib.Semantics.ReportDecoder

/-!
# How much of a sample total survives rounding?

For a fixed sample size, integer range and positive scale, a single decoder
sees only the displayed integer k. Its worst-case error is certified by the
two attainable endpoint totals of each accepted report. Unreachable reports
impose no constraints. The samples are mathematical witnesses only.
-/
set_option autoImplicit false
namespace ReportRecovery.Rounded
open FraudLib

variable (n scale lo hi : Nat)

/-- The strict upper midpoint is excluded. -/
def upper (k : Nat) : Nat :=
  min (n * hi) (((2 * k + 1) * n - 1) / (2 * scale))

theorem bounds (k s : Nat) (hn : 0 < n) (hd : 0 < scale) :
    n * lo ≤ s ∧ s ≤ n * hi ∧ HalfUpMatches n scale k s ↔
      minimumTotal n scale k lo ≤ s ∧ s ≤ upper n scale hi k := by
  have h : 0 < (2*k+1)*n := Nat.mul_pos (by omega) hn
  unfold upper HalfUpMatches
  rw [minimumTotal_le_iff _ _ _ _ _ hd, Nat.le_min,
    Nat.le_div_iff_mul_le (by omega : 0 < 2 * scale), Nat.mul_comm s (2 * scale)]
  omega

/-- Under the declared half-up model the compatible totals form a closed
integer interval. Every total in it has a bounded sample witness. -/
theorem attain (k s : Nat) (hn : 0 < n) (hd : 0 < scale) (hl : lo ≤ hi) :
    (∃ xs, BoundedSample n lo hi xs ∧ HalfUpMatches n scale k xs.sum ∧ xs.sum = s) ↔
      minimumTotal n scale k lo ≤ s ∧ s ≤ upper n scale hi k := by
  rw [← bounds n scale lo hi k s hn hd]
  constructor
  · rintro ⟨xs, ⟨he,hs⟩, hr, rfl⟩
    have h := sum_bounds lo hi xs hs
    rw [he] at h
    exact ⟨h.1, h.2, hr⟩
  · rintro ⟨h1,h2,hr⟩
    obtain ⟨hx,he⟩ := sampleFor_correct lo hi n s hl ⟨h1,h2⟩
    exact ⟨_, hx, he.symm ▸ hr, he⟩

/-- The allowed error may vary by displayed value. The state contains the
display as well as the latent sample. Only the display reaches the decoder. -/
theorem error_iff (hn : 0 < n) (hd : 0 < scale) (hl : lo ≤ hi) (e : Nat → Nat) :
    (∃ d : Nat → Int, ∀ k xs, BoundedSample n lo hi xs → HalfUpMatches n scale k xs.sum →
      (xs.sum : Int) - e k ≤ d k ∧ d k ≤ (xs.sum : Int) + e k) ↔
    ∀ k, checkReport n scale k lo hi = true →
      upper n scale hi k - minimumTotal n scale k lo ≤ 2 * e k := by
  let ok (w : Nat × List Nat) (k : Nat) :=
    w.1 = k ∧ BoundedSample n lo hi w.2 ∧ HalfUpMatches n scale k w.2.sum
  have crit := TokenLib.ReportDecoder.interval_iff ok
    (fun w => (w.2.sum : Int) - e w.1) (fun w => (w.2.sum : Int) + e w.1)
  have edge := attain n scale lo hi
  constructor
  · rintro ⟨d,h⟩ k hk
    obtain ⟨xs, hx, hr⟩ := (checkReport_eq_true_iff _ _ _ _ _).mp hk
    obtain ⟨h1,h2⟩ := (edge k xs.sum hn hd hl).mp ⟨xs,hx,hr,rfl⟩
    have he := Nat.le_trans h1 h2
    obtain ⟨u, hu, ru, eu⟩ := (edge k _ hn hd hl).mpr ⟨he,Nat.le_refl _⟩
    obtain ⟨l, hL, rl, el⟩ := (edge k _ hn hd hl).mpr ⟨Nat.le_refl _,he⟩
    have up := h k u hu ru
    have dn := h k l hL rl
    omega
  · intro h
    suffices cond : ∀ k u v, ok u k → ok v k →
        (u.2.sum : Int) - e u.1 ≤ (v.2.sum : Int) + e v.1 by
      obtain ⟨d,hf⟩ := crit.mpr cond
      exact ⟨d, fun k xs hx hr => hf (k,xs) k ⟨rfl,hx,hr⟩⟩
    rintro k ⟨i,xs⟩ ⟨j,ys⟩ ⟨hi',hx,hr⟩ ⟨hj,hy,hs⟩
    change i = k at hi'
    change j = k at hj
    subst i
    subst j
    change (xs.sum : Int) - e k ≤ (ys.sum : Int) + e k
    have up := (edge k xs.sum hn hd hl).mp ⟨xs,hx,hr,rfl⟩
    have dn := (edge k ys.sum hn hd hl).mp ⟨ys,hy,hs,rfl⟩
    have cap := h k ((checkReport_eq_true_iff _ _ _ _ _).mpr ⟨xs,hx,hr⟩)
    omega

end ReportRecovery.Rounded
