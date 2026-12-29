-- SPDX-License-Identifier: Apache-2.0
import Probe
import Mathlib.Data.Fintype.Basic
open Finset symmDiff
namespace Probe
variable {α : Type*} [DecidableEq α] {A : Finset (Finset α)}

/-- Fault patterns with the same installed readings as a reference pattern. -/
def cell (A : Finset (Finset α)) (I x : Finset α) :=
  A.filter fun y => y ∩ I = x ∩ I

/-- Extra sensors working in one cell work simultaneously in all cells. -/
theorem reads_cell_iff (ha : Affine A) {x : Finset α} (hx : x ∈ A) (I R : Finset α) :
    Reads (cell A I x) R ↔ Reads A (I ∪ R) := by
  constructor
  · intro h u hu v hv he
    have agree : ∀ b ∈ I ∪ R, b ∈ u ↔ b ∈ v := by
      intro b hb
      simpa [hb] using Finset.ext_iff.mp he b
    have ht : (u ∆ v) ∆ x ∈ cell A I x := by
      refine mem_filter.mpr ⟨ha u hu v hv x hx, ?_⟩
      ext b
      by_cases hb : b ∈ I
      · simp [mem_symmDiff, agree b (mem_union_left _ hb)]
      · simp [hb]
    have eq : (u ∆ v) ∆ x = x := by
      apply h ht (mem_filter.mpr ⟨hx, rfl⟩)
      ext b
      by_cases hb : b ∈ R
      · simp [mem_symmDiff, agree b (mem_union_right _ hb)]
      · simp [hb]
    ext b
    have := Finset.ext_iff.mp eq b
    simp only [mem_symmDiff] at this
    grind
  · intro u i hi j hj he
    obtain ⟨hi', ei⟩ := mem_filter.mp hi
    obtain ⟨hj', ej⟩ := mem_filter.mp hj
    apply u hi' hj'
    change i ∩ R = j ∩ R at he
    change i ∩ (I ∪ R) = j ∩ (I ∪ R)
    rw [inter_union_distrib_left, inter_union_distrib_left, ei, ej, he]

/-- Minimum retrofit count, using only candidate sites P. -/
theorem retrofit (ha : Affine A) {x : Finset α} (hx : x ∈ A) {I P : Finset α}
    (available : Reads A (I ∪ P)) :
    ∃ Q ⊆ P, Reads A (I ∪ Q) ∧ 2 ^ #Q = #(cell A I x) ∧
      ∀ R, Reads A (I ∪ R) → #Q ≤ #R := by
  have hc : Affine (cell A I x) := by
    intro i hi j hj k hk
    obtain ⟨hi', ei⟩ := mem_filter.mp hi
    obtain ⟨hj', ej⟩ := mem_filter.mp hj
    obtain ⟨hk', ek⟩ := mem_filter.mp hk
    refine mem_filter.mpr ⟨ha i hi' j hj' k hk', ?_⟩
    ext b
    have e := Finset.ext_iff.mp ei b
    have f := Finset.ext_iff.mp ej b
    have g := Finset.ext_iff.mp ek b
    simp only [mem_inter, mem_symmDiff] at *
    grind
  obtain ⟨Q, sub, h, size, best⟩ := exact_probes hc ⟨x, mem_filter.mpr ⟨hx, rfl⟩⟩
    ((reads_cell_iff ha hx I P).mpr available)
  exact ⟨Q, sub, (reads_cell_iff ha hx I Q).mp h, size,
    fun R hr => best R ((reads_cell_iff ha hx I R).mpr hr)⟩

/-- With at most one fault, four alternatives need all three probes.
The two-bit counting lower bound alone is insufficient. -/
theorem single_fault (R : Finset (Fin 3)) :
    Reads {∅, {0}, {1}, {2}} R ↔ R = univ := by
  constructor
  · intro h
    have need (i : Fin 3) : i ∈ R := by
      have hi : ({i} : Finset (Fin 3)) ∈ ({∅, {0}, {1}, {2}} : Finset (Finset (Fin 3))) := by
        revert i
        decide
      by_contra hn
      have e : ({i} : Finset (Fin 3)) = ∅ := by
        apply h hi (by simp)
        ext j
        simp
        grind
      simp at e
    exact eq_univ_of_forall need
  · rintro rfl x _ y _ h
    simpa using h

end Probe
