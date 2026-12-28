-- SPDX-License-Identifier: 0BSD
import AgriLib.GrainCapacity
import EnergyLib.Storage.PrefixCapacity

/-! Optional client. Measure charge above reserve in stored kWh. Split signed
increments into positive inflows and outflows. No leakage or curtailment. -/
namespace GrainEnergy
open AgriLib.SeasonsStorage EnergyLib.Storage

noncomputable def idealRows (net : ℕ → ℝ) : ℕ → ℕ → List (ℝ × ℝ × ℝ)
  | _, 0 => []
  | k, n+1 => (1, max 0 (net k), max 0 (-net k)) :: idealRows net (k+1) n

theorem positive (net : ℕ → ℝ) (k n : ℕ) :
    ∀ x ∈ idealRows net k n, 0 < x.1 := by
  induction n generalizing k with
  | zero => simp [idealRows]
  | succ n ih =>
    intro x hx
    rw [idealRows, List.mem_cons] at hx
    rcases hx with rfl | ht
    · exact zero_lt_one
    · exact ih (k+1) x ht

theorem boundaries (net : ℕ → ℝ) (k n : ℕ) (C s : ℝ) :
    fitsStore C (idealRows net k n) (s + cumEnergy net k) ↔
      ∀ j, k ≤ j → j ≤ k+n → 0 ≤ s + cumEnergy net j ∧ s + cumEnergy net j ≤ C := by
  induction n generalizing k with
  | zero =>
    simp only [idealRows, fitsStore, coversSchedule, peakStock, Nat.add_zero]
    exact ⟨fun h j hj hj' => by rwa [le_antisymm hj' hj], fun h => h k le_rfl le_rfl⟩
  | succ n ih =>
    have step : stockAfterFlow (s + cumEnergy net k) 1 (max 0 (net k)) (max 0 (-net k)) =
        s + cumEnergy net (k+1) := by
      rw [stockAfterFlow, retainedStock, mul_one, prefix_succ]
      rcases le_total 0 (net k) with h | h
      · rw [max_eq_right h, max_eq_left (neg_nonpos.mpr h)]
        ring
      · rw [max_eq_left h, max_eq_right (neg_nonneg.mpr h)]
        ring
    rw [idealRows, fitsStore, coversSchedule, peakStock, max_le_iff, step]
    constructor
    · rintro ⟨⟨hl,ht⟩,hu,hm⟩ j hj hj'
      by_cases he : j = k
      · subst j; exact ⟨hl,hu⟩
      exact (ih (k+1)).mp ⟨ht,hm⟩ j (by omega) (by omega)
    · intro h
      have t := (ih (k+1)).mpr (fun j hj hj' => h j (by omega) (by omega))
      have a := h k le_rfl (by omega)
      exact ⟨⟨a.1,t.1⟩,a.2,t.2⟩

theorem battery_iff (net : ℕ → ℝ) (n : ℕ) (C s : ℝ) :
    fitsStore C (idealRows net 0 n) s ↔ ∃ state, Feasible n 0 C s net state := by
  rw [exists_feasible_iff]
  simpa using boundaries net 0 n C s

theorem interval_iff (net : ℕ → ℝ) (n : ℕ) (C s : ℝ) :
    (openingReserve (idealRows net 0 n) ≤ s ∧ s ≤ openingCeiling C (idealRows net 0 n)) ↔
      0 ≤ s + minPrefix n net ∧ s + maxPrefix n net ≤ C :=
  (fitsStore_iff _ (positive net 0 n) C s).symm.trans
    ((battery_iff net n C s).trans (fixed_initial_iff n 0 C s net))

theorem capacity_eq (net : ℕ → ℝ) (n : ℕ) :
    peakStock (idealRows net 0 n) (openingReserve (idealRows net 0 n)) =
      requiredCapacity n 0 net := by
  have h := minimum_store _ (positive net 0 n)
  apply le_antisymm
  · obtain ⟨s,hs⟩ := (free_initial_iff n 0 _ net).mpr le_rfl
    exact h.2 ⟨s,(battery_iff net n _ s).mpr hs⟩
  · obtain ⟨s,hs⟩ := h.1
    exact (free_initial_iff n 0 _ net).mp ⟨s,(battery_iff net n _ s).mp hs⟩

end GrainEnergy
#print axioms GrainEnergy.idealRows
#print axioms GrainEnergy.positive
#print axioms GrainEnergy.boundaries
#print axioms GrainEnergy.battery_iff
#print axioms GrainEnergy.capacity_eq
#print axioms GrainEnergy.interval_iff
