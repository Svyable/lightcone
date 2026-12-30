-- SPDX-License-Identifier: 0BSD
import AgriLib.ReportCover
import TokenLib.Semantics.ReportDecoder

/-!
# The least number of crop labels for two simultaneous guarantees

Scenarios have integer yields in a fixed unit. Decoding may understate by
a and overstate by b. Independently we impose a real cap c on four times
the downside hidden per unit mass. The tighter spread limit decides both.
Only the optional experiment imports both sources.
-/
set_option autoImplicit false
namespace ReportRecovery
open AgriLib.Risk Finset

variable {S B : Type*} (x : S → ℤ) (r : S → B) (a b : ℕ)

/-- No rounding of a floating-point representation is part of this cast. -/
theorem decoder_spread :
    (∃ d : B → ℤ, ∀ i, x i - a ≤ d (r i) ∧ d (r i) ≤ x i + b) ↔
    ∀ i j, r i = r j → (x j : ℝ) - x i ≤ (a : ℝ) + b := by
  rw [TokenLib.ReportDecoder.spread_iff]
  simp only [← Int.cast_natCast (R := ℝ), ← Int.cast_add, ← Int.cast_sub, Int.cast_le]

variable [Fintype S] [Fintype B] [DecidableEq B]

/-- With a fixed report, every threshold and every nonnegative weighting
are essential quantifiers. This includes the zero mass case. -/
theorem decoder_iff_downside :
    (∃ d : B → ℤ, ∀ i, x i - a ≤ d (r i) ∧ d (r i) ≤ x i + b) ↔
    ∀ w : S → ℝ, (∀ i, 0 ≤ w i) → ∀ t : ℝ,
      4 * (downsideExposure w (fun i => (x i : ℝ)) t -
        pooledDownside w (fun i => (x i : ℝ)) t r) ≤ ((a : ℝ) + b) * ∑ i, w i :=
  (decoder_spread x r a b).trans (report_spread_iff _ r _).symm

def Meets (c : ℝ) : Prop :=
  (∃ d : B → ℤ, ∀ i, x i - a ≤ d (r i) ∧ d (r i) ≤ x i + b) ∧
  ∀ w : S → ℝ, (∀ i, 0 ≤ w i) → ∀ t : ℝ,
    4 * (downsideExposure w (fun i => (x i : ℝ)) t -
      pooledDownside w (fun i => (x i : ℝ)) t r) ≤ c * ∑ i, w i

theorem meets_iff (c : ℝ) :
    Meets x r a b c ↔
      ∀ i j, r i = r j → (x j : ℝ) - x i ≤ min ((a : ℝ) + b) c := by
  unfold Meets
  rw [decoder_spread, report_spread_iff]
  exact ⟨fun h i j e => le_min (h.1 i j e) (h.2 i j e),
    fun h => ⟨fun i j e => (le_min_iff.mp (h i j e)).1,
      fun i j e => (le_min_iff.mp (h i j e)).2⟩⟩

/-- A single chosen report and a packing certify optimality against all
finite rival alphabets. Only labels actually used are charged. -/
theorem minimum_joint [DecidableEq S] (c : ℝ) (hc : 0 ≤ c) :
    ∃ (p : Finset S) (q : S → S),
      Meets x q a b c ∧ (univ.image q).card = p.card ∧
      (∀ i ∈ p, ∀ j ∈ p, (x i : ℝ) ≤ x j + min ((a : ℝ) + b) c →
        (x j : ℝ) ≤ x i + min ((a : ℝ) + b) c → i = j) ∧
      ∀ (T : Type*) [Fintype T] [DecidableEq T] (s : S → T),
        Meets x s a b c → p.card ≤ (univ.image s).card := by
  have hd : 0 ≤ min ((a : ℝ) + b) c :=
    le_min (add_nonneg (Nat.cast_nonneg _) (Nat.cast_nonneg _)) hc
  obtain ⟨p, q, eq, hq, sep⟩ := minimum_report (fun i => (x i : ℝ)) hd
  refine ⟨p, q, (meets_iff x q a b c).mpr hq, eq, sep, ?_⟩
  intro T _ _ s hs
  exact packing_lower (fun i => (x i : ℝ)) p sep s ((meets_iff x s a b c).mp hs)

end ReportRecovery
