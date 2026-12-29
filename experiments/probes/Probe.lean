/-
SPDX-License-Identifier: Apache-2.0
Inspired by constantterm/gln (9924a353b78b2920c20fdf585ae0e302d6206451),
ForMathlib/Combinatorics/SymmDiffClosed.lean (Apache-2.0).
Adapted halving argument. Changes include ternary closure, restricted probes,
translation of conflicting pairs, the converse counting bound and exact optimality.
-/
import Mathlib.Data.Finset.SymmDiff
import Mathlib.Data.Finset.Powerset

open Finset symmDiff

namespace Probe
variable {α : Type*} [DecidableEq α]

/-- A sensor bank distinguishes the given family of active-channel sets. -/
def Reads (A : Finset (Finset α)) (P : Finset α) : Prop :=
  Set.InjOn (fun x => x ∩ P) (A : Set (Finset α))

theorem capacity {A : Finset (Finset α)} {P : Finset α} (h : Reads A P) :
    #A ≤ 2 ^ #P := by
  rw [← card_powerset]
  exact card_le_card_of_injOn _ (fun x _ => mem_powerset.mpr inter_subset_right) h

/-- Closure under ternary XOR allows a fixed background of active channels. -/
def Affine (A : Finset (Finset α)) : Prop :=
  ∀ x ∈ A, ∀ y ∈ A, ∀ z ∈ A, (x ∆ y) ∆ z ∈ A

private theorem compress (A : Finset (Finset α)) (P : Finset α)
    (ha : Affine A) (hn : A.Nonempty) (hp : Reads A P) :
    ∃ Q ⊆ P, Reads A Q ∧ 2 ^ #Q ≤ #A := by
  induction A using Finset.strongInduction with
  | _ A ih =>
    by_cases trivial : ∀ x ∈ A, ∀ y ∈ A, x = y
    · exact ⟨∅, empty_subset _, fun x hx y hy _ => trivial x hx y hy, by
        simpa using card_pos.mpr hn⟩
    push Not at trivial
    obtain ⟨x, hx, y, hy, hxy⟩ := trivial
    have diff : x ∩ P ≠ y ∩ P := fun e => hxy (hp hx hy e)
    obtain ⟨a, pa, u, hu, au, v, hv, av⟩ :
        ∃ a ∈ P, ∃ u ∈ A, a ∉ u ∧ ∃ v ∈ A, a ∈ v := by
      by_contra fail
      apply diff
      ext a
      grind
    let B := A.filter (a ∉ ·)
    let C := A.filter (a ∈ ·)
    let flip := fun z => (z ∆ u) ∆ v
    have mem : ∀ z ∈ A, flip z ∈ A := fun z hz => ha z hz u hu v hv
    have half : #B ≤ #C := by
      apply card_le_card_of_injOn flip _ ((symmDiff_left_injective v).comp
        (symmDiff_left_injective u)).injOn
      intro z hz
      obtain ⟨h, off⟩ := mem_filter.mp hz
      exact mem_filter.mpr ⟨mem z h, by simp [flip, mem_symmDiff, off, au, av]⟩
    have sub : B ⊂ A := filter_ssubset.mpr ⟨v, hv, by simpa⟩
    have ab : Affine B := by
      intro i hi j hj k hk
      simp only [B, mem_filter] at *
      exact ⟨ha i hi.1 j hj.1 k hk.1, by simp [mem_symmDiff, hi.2, hj.2, hk.2]⟩
    obtain ⟨R, hr, read, size⟩ := ih B sub ab ⟨u, mem_filter.mpr ⟨hu, au⟩⟩
      (fun _ hi _ hj => hp (sub.1 hi) (sub.1 hj))
    refine ⟨insert a R, insert_subset pa hr, ?_, ?_⟩
    · intro i hi j hj e
      have same : ∀ b ∈ insert a R, b ∈ i ↔ b ∈ j := by
        intro b hb
        have he := Finset.ext_iff.mp e b
        simpa [hb] using he
      have status := same a (mem_insert_self _ _)
      by_cases ai : a ∈ i
      · have aj := status.mp ai
        apply ((symmDiff_left_injective v).comp (symmDiff_left_injective u))
        apply read (mem_filter.mpr ⟨mem i hi, by simp [flip, mem_symmDiff, ai, au, av]⟩)
          (mem_filter.mpr ⟨mem j hj, by simp [flip, mem_symmDiff, aj, au, av]⟩)
        ext b
        by_cases hb : b ∈ R
        · simp [flip, mem_symmDiff, same b (mem_insert_of_mem hb)]
        · simp [hb]
      · apply read (mem_filter.mpr ⟨hi, ai⟩) (mem_filter.mpr ⟨hj, mt status.mpr ai⟩)
        ext b
        by_cases hb : b ∈ R
        · simp [same b (mem_insert_of_mem hb)]
        · simp [hb]
    · have total : #C + #B = #A := card_filter_add_card_filter_not _
      have h := Nat.pow_le_pow_right (n := 2) (by decide) (card_insert_le a R)
      rw [pow_succ] at h
      omega

theorem exact_probes {A : Finset (Finset α)} {P : Finset α}
    (ha : Affine A) (hn : A.Nonempty) (hp : Reads A P) :
    ∃ Q ⊆ P, Reads A Q ∧ 2 ^ #Q = #A ∧ ∀ R, Reads A R → #Q ≤ #R := by
  obtain ⟨Q, hq, read, small⟩ := compress A P ha hn hp
  exact ⟨Q, hq, read, le_antisymm small (capacity read), fun _ hr =>
    (Nat.pow_le_pow_iff_right (by decide : 1 < 2)).mp (small.trans (capacity hr))⟩
end Probe
