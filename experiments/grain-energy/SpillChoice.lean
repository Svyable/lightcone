-- SPDX-License-Identifier: 0BSD
import GrainEnergy
import AgriLib.SurplusSales
import EnergyLib.Storage.SpillCapacity
import MathEconLib.Choice.Maximizers

/-! A lossless stored-energy schedule. Only positive net inflow can be
spilled in EnergyLib. AgriLib permits more general removals. The optimum
of the larger set is realized in the smaller set by clipping. -/

namespace GrainEnergy
open AgriLib.SeasonsStorage EnergyLib.Storage MathEconLib MathEconLib.Preferences

theorem unitRows (net : ℕ → ℝ) (k n : ℕ) :
    ∀ x ∈ idealRows net k n, x.1 ≤ 1 := by
  induction n generalizing k with
  | zero => simp [idealRows]
  | succ n ih =>
    intro x hx
    rw [idealRows, List.mem_cons] at hx
    rcases hx with rfl | ht
    · exact le_rfl
    · exact ih (k+1) x ht

private theorem flow (s z : ℝ) :
    stockAfterFlow s 1 (max 0 z) (max 0 (-z)) = s + z := by
  unfold stockAfterFlow retainedStock
  rcases le_total 0 z with h | h
  · rw [max_eq_right h, max_eq_left (neg_nonpos.mpr h)]
    ring
  · rw [max_eq_left h, max_eq_right (neg_nonneg.mpr h)]
    ring

theorem asRemoval {n : ℕ} {C s : ℝ} {net spill state : ℕ → ℝ}
    (h : SpillFeasible n 0 C s net spill state) :
    removalPlan C (idealRows net 0 n) s (cumEnergy spill n) := by
  suffices aux : ∀ m k, k + m = n → removalPlan C (idealRows net k m)
      (state k) (cumEnergy spill n - cumEnergy spill k) by
    simpa [h.1] using aux n 0 (by omega)
  intro m
  induction m with
  | zero =>
    intro k hk
    have hb := h.2.2.2 k (by omega)
    rw [idealRows, removalPlan]
    exact ⟨hb.1,hb.2,by rw [show k = n by omega,sub_self]⟩
  | succ m ih =>
    intro k hk
    have hb := h.2.2.2 k (by omega)
    have hs := h.2.1 k (by omega)
    have hn := (h.2.2.1 k (by omega)).1
    rw [idealRows, removalPlan, flow]
    refine ⟨hb.1,hb.2,_,_,by exact hs.le.trans (sub_le_self _ hn),ih (k+1) (by omega),?_⟩
    rw [prefix_succ]
    linarith

/-- Every admissible removal path lies below the clipped battery path. -/
theorem clip_bounds (net : ℕ → ℝ) (C o : ℝ) (k n : ℕ) {s q : ℝ}
    (h : removalPlan C (idealRows net k n) s q)
    (hs : s ≤ spillState net C o k) (hc : spillState net C o k ≤ C) :
    ∀ j, k ≤ j → j ≤ k+n → 0 ≤ spillState net C o j ∧ spillState net C o j ≤ C := by
  induction n generalizing k s q with
  | zero =>
    intro j hj hj'
    rw [show j = k by omega]
    exact ⟨(removalPlan_bounds _ h).1.trans hs,hc⟩
  | succ n ih =>
    intro j hj hj'
    rw [idealRows,removalPlan,flow] at h
    obtain ⟨hn,_,y,p,hy,ht,_⟩ := h
    by_cases he : j = k
    · subst j; exact ⟨hn.trans hs,hc⟩
    have hb : y ≤ spillState net C o (k+1) := by
      rw [spillState_clip]
      exact le_min (removalPlan_bounds _ ht).2.1 (by linarith)
    exact ih (k+1) ht hb (by rw [spillState_clip]; exact min_le_left _ _) j
      (by omega) (by omega)

theorem clip_realizes {net : ℕ → ℝ} {C s q : ℝ} {n : ℕ}
    (h : removalPlan C (idealRows net 0 n) s q) :
    SpillFeasible n 0 C s net (greedySpill net (C-s)) (spillState net C (C-s)) := by
  have hi : spillState net C (C-s) 0 = s := by simp [spillState,runningHigh]
  have hc := (removalPlan_bounds _ h).2.1
  refine ⟨hi, fun k _ => spillState_succ _ _ _ k,
    fun k _ => greedySpill_bounds _ (sub_nonneg.mpr hc) k, ?_⟩
  intro j hj
  exact clip_bounds net C (C-s) 0 n h hi.ge (hi.le.trans hc) j (Nat.zero_le _) (by omega)

theorem drawdown_eq (net : ℕ → ℝ) (n : ℕ) :
    removalCapacity (idealRows net 0 n) = maxDrawdown net n := by
  have h := least_removal_capacity _ (positive net 0 n)
  apply le_antisymm
  · obtain ⟨s,spill,state,hp⟩ := (spill_capacity_iff n 0 (maxDrawdown net n) net).mpr
      (by rw [zero_add])
    exact h.2 ⟨s,_,asRemoval hp⟩
  · obtain ⟨s,q,hp⟩ := h.1
    simpa using (spill_capacity_iff n 0 _ net).mp ⟨s,_,_,clip_realizes hp⟩

theorem total_eq (net : ℕ → ℝ) (C o : ℝ) (n : ℕ) :
    overflowTotal C (idealRows net 0 n) (C-o) = cumEnergy (greedySpill net o) n := by
  suffices aux : ∀ m k, k + m = n →
      overflowTotal C (idealRows net k m) (spillState net C o k) =
        cumEnergy (greedySpill net o) n - cumEnergy (greedySpill net o) k by
    simpa [spillState,runningHigh] using aux n 0 (by omega)
  intro m
  induction m with
  | zero =>
    intro k hk
    rw [idealRows,overflowTotal,show k = n by omega,sub_self]
  | succ m ih =>
    intro k hk
    rw [idealRows,overflowTotal,flow,← spillState_clip,ih (k+1) (by omega),prefix_succ]
    have he : storageCapacityExcess (spillState net C o k + net k) C =
        greedySpill net o k := by
      unfold storageCapacityExcess spillState greedySpill
      rw [prefix_succ]
      congr 1
      ring
    rw [he]
    ring

/-- Menu of total spilled and unrecovered stored-energy units. -/
def menu (net : ℕ → ℝ) (n : ℕ) (C s K : ℝ) : Set (ℝ × ℝ) :=
  {a | (∃ spill state, SpillFeasible n 0 C s net spill state ∧ cumEnergy spill n = a.1) ∧
    0 ≤ a.2 ∧ a.2 ≤ a.1 ∧ a.1 - a.2 ≤ K}

theorem economic_choice {net : ℕ → ℝ} {n : ℕ} {C s c p K : ℝ}
    (hf : ∃ spill state, SpillFeasible n 0 C s net spill state)
    (hc : 0 ≤ c) (hp : 0 ≤ p) (hk : 0 ≤ K) :
    let q := cumEnergy (greedySpill net (C-s)) n
    (q,stockShortfall K q) ∈ Choice.maximizers
      (Preference.ofUtility (fun a : ℝ × ℝ => -(c*a.1+p*a.2))) (menu net n C s K) := by
  obtain ⟨spill,state,h⟩ := hf
  have ha := asRemoval h
  have hg := clip_realizes ha
  obtain ⟨hl,hs,hcap⟩ := removalPlan_necessary _ (positive net 0 n) ha
  have hq := least_removal _ (positive net 0 n) (unitRows net 0 n) hl hs hcap
  have he := total_eq net C (C-s) n
  rw [sub_sub_cancel] at he
  rw [he] at hq
  have hn := (removalPlan_bounds _ hq.1).2.2
  dsimp only
  rw [Choice.mem_maximizers_ofUtility]
  constructor
  · exact ⟨⟨_,_,hg,rfl⟩,le_max_left _ _,max_le hn (sub_le_self _ hk),
      sub_le_comm.mp (le_max_right _ _)⟩
  · rintro ⟨z,d⟩ ⟨⟨sp,st,hsp,hz⟩,hd,hdz,hk'⟩
    change -(c*z+p*d) ≤ _
    apply neg_le_neg
    change cumEnergy sp n = z at hz
    have hz' : removalPlan C (idealRows net 0 n) s z := hz ▸ asRemoval hsp
    exact (least_bill hk hc hp hq).2 ⟨z,d,⟨hz',hd,hdz,hk'⟩,rfl⟩

end GrainEnergy
#print axioms GrainEnergy.unitRows
#print axioms GrainEnergy.asRemoval
#print axioms GrainEnergy.clip_bounds
#print axioms GrainEnergy.clip_realizes
#print axioms GrainEnergy.drawdown_eq
#print axioms GrainEnergy.total_eq
#print axioms GrainEnergy.menu
#print axioms GrainEnergy.economic_choice

namespace GrainEnergy
open AgriLib.SeasonsStorage MathEconLib MathEconLib.Preferences

/-- The sale-maximizing and waste-minimizing pair is a MEL choice on the
full feasible grain menu, including voluntary removal. -/
theorem grain_choice {xs : List (ℝ × ℝ × ℝ)} {C s L U K price fee : ℝ}
    (hl : IsLeast {z | removalPlan C xs s z} L)
    (hu : IsGreatest {z | removalPlan C xs s z} U)
    (hk : 0 ≤ K) (hp : 0 ≤ price) (hf : 0 ≤ fee) :
    (min K U + stockShortfall K L, stockShortfall K L) ∈ Choice.maximizers
      (Preference.ofUtility (fun a : ℝ × ℝ => price*(a.1-a.2)-fee*a.2))
      {a | routedPlan C K xs s a.1 a.2} := by
  rw [Choice.mem_maximizers_ofUtility]
  refine ⟨sale_and_discard hl hu hk,?_⟩
  rintro ⟨q,d⟩ h
  change price*(q-d)-fee*d ≤ price*(min K U + stockShortfall K L - stockShortfall K L) -
    fee*stockShortfall K L
  rw [add_sub_cancel_right]
  exact (sale_value hl hu hk hp hf).2 ⟨q,d,h,rfl⟩

end GrainEnergy
#print axioms GrainEnergy.grain_choice
