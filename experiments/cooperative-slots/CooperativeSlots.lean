/-
Copyright (c) 2026 Sven Hardy Benson.
SPDX-License-Identifier: 0BSD
-/
module

public import MathEconLib.Matching.Classical.Marriage.Basic
public import MathEconLib.Matching.Classical.Marriage.RankPreferences
import Mathlib.Tactic

/-!
# Voluntary cooperative service allocation via replicated slots

A facility's identical-priority slots implement a finite capacity, but their
strict artificial tie-break can generate internal slot envy. This adapter
separates cross-facility service blocks (vacancy or priority displacement)
from those internal blocks, using the native MarriageMarket and PEquiv.
No empirical claim about cooperative governance.
-/

@[expose] public noncomputable section

namespace CooperativeSlots

open MathEconLib.Matching

variable {R F : Type*} {q : F → ℕ}

/-- A slot belongs to a facility, with exactly its declared capacity many slots. -/
abbrev Slot (q : F → ℕ) := Σ f, Fin (q f)

/-- Forget only the artificial slot identifier, retaining voluntary unmatched status. -/
def facility (μ : R ≃. Slot q) (r : R) : Option F := (μ r).map Sigma.fst

def served (μ : R ≃. Slot q) (f : F) : Set R :=
  {r | ∃ i : Fin (q f), μ r = some ⟨f,i⟩}

def occupied (μ : R ≃. Slot q) (f : F) : Set (Fin (q f)) :=
  {i | (μ.symm ⟨f,i⟩).isSome}

theorem served_iff_facility (μ : R ≃. Slot q) (f : F) (r : R) :
    r ∈ served μ f ↔ facility μ r = some f := by
  constructor
  · rintro ⟨i,hi⟩
    simp [facility, hi]
  · intro h
    cases he : μ r with
    | none => simp [facility, he] at h
    | some w =>
      rcases w with ⟨g,i⟩
      have hg : g = f := by simpa [facility, he] using h
      subst g
      exact ⟨i, he⟩

/-- The actual native partial matching gives a bijection between clients served
at one facility and occupied slots of that facility. -/
noncomputable def occupancyEquiv (μ : R ≃. Slot q) (f : F) :
    (served μ f) ≃ (occupied μ f) := by
  classical
  let k : (served μ f) → (occupied μ f) := fun r =>
    ⟨Classical.choose r.property, by
      have h := μ.eq_some_iff.mpr (Classical.choose_spec r.property)
      simp [occupied, h]⟩
  have hk (r : served μ f) : μ r.1 = some ⟨f,(k r).1⟩ :=
    Classical.choose_spec r.property
  refine Equiv.ofBijective k ⟨?_, ?_⟩
  · intro a b h
    apply Subtype.ext
    have hab := congrArg Subtype.val h
    have ha := μ.eq_some_iff.mpr (hk a)
    have hb := μ.eq_some_iff.mpr (hk b)
    rw [hab] at ha
    exact Option.some.inj (ha.symm.trans hb)
  · intro i
    have hi : (μ.symm ⟨f,i.1⟩).isSome := i.property
    let r := (μ.symm ⟨f,i.1⟩).get hi
    have hr := (Option.some_get hi).symm
    let a : served μ f := ⟨r, ⟨i.1, μ.eq_some_iff.mp hr⟩⟩
    refine ⟨a, Subtype.ext ?_⟩
    have h := Option.some.inj ((hk a).symm.trans (μ.eq_some_iff.mp hr))
    exact eq_of_heq (Sigma.mk.inj_iff.mp h).2

theorem served_count (μ : R ≃. Slot q) (f : F) :
    (served μ f).ncard = (occupied μ f).ncard :=
  Set.ncard_congr' (occupancyEquiv μ f)

theorem capacity_bound (μ : R ≃. Slot q) (f : F) :
    (served μ f).ncard ≤ q f := by
  rw [served_count]
  simpa using (Set.ncard_le_card (occupied μ f))

/-- Strictly unused capacity is exactly the existence of a genuinely vacant slot. -/
theorem vacancy_iff (μ : R ≃. Slot q) (f : F) :
    (served μ f).ncard < q f ↔ ∃ i : Fin (q f), μ.symm ⟨f,i⟩ = none := by
  rw [served_count]
  constructor
  · intro h
    by_contra! hn
    have hall : occupied μ f = Set.univ := by
      ext i
      simp only [occupied, Set.mem_ofPred_eq, Set.mem_univ, iff_true]
      exact Option.isSome_iff_ne_none.mpr (hn i)
    simp [hall] at h
  · rintro ⟨i,hi⟩
    have hn : occupied μ f ≠ Set.univ := by
      intro he
      have hmem : i ∈ occupied μ f := he.symm ▸ Set.mem_univ i
      simp [occupied, hi] at hmem
    simpa using (Set.ncard_lt_card hn)

/-- A facility can admit a client either into a vacant acceptable slot, or by
displacing a currently served lower-priority client. -/
def CanAdmit (priority : F → Option R → R → Prop)
    (μ : R ≃. Slot q) (r : R) (f : F) : Prop :=
  ((served μ f).ncard < q f ∧ priority f none r) ∨
    ∃ r' ∈ served μ f, priority f (some r') r

theorem canAdmit_iff_slot (priority : F → Option R → R → Prop)
    (μ : R ≃. Slot q) (r : R) (f : F) :
    CanAdmit priority μ r f ↔
      ∃ i : Fin (q f), priority f (μ.symm ⟨f,i⟩) r := by
  constructor
  · rintro (⟨hvac,hp⟩ | ⟨r',⟨i,hi⟩,hp⟩)
    · obtain ⟨i,hi⟩ := (vacancy_iff μ f).mp hvac
      exact ⟨i, hi.symm ▸ hp⟩
    · exact ⟨i, (μ.eq_some_iff.mpr hi).symm ▸ hp⟩
  · rintro ⟨i,hi⟩
    cases he : μ.symm ⟨f,i⟩ with
    | none =>
      exact Or.inl ⟨(vacancy_iff μ f).mpr ⟨i,he⟩, he ▸ hi⟩
    | some r' =>
      exact Or.inr ⟨r', ⟨i, μ.eq_some_iff.mp he⟩, he ▸ hi⟩

/-- Clients genuinely desire a *different* facility and its admission rule would
accept them. The cross-facility condition removes artificial within-facility
tie-break preferences. -/
def FacilityBlock (wants : R → Option F → F → Prop)
    (priority : F → Option R → R → Prop) (μ : R ≃. Slot q) (r : R) (f : F) : Prop :=
  facility μ r ≠ some f ∧ wants r (facility μ r) f ∧ CanAdmit priority μ r f

/-- Resident rankings across different facilities are clone-independent, and
the same facility priority applies to every one of its slots. -/
def Coherent (mkt : MarriageMarket R (Slot q))
    (wants : R → Option F → F → Prop) (priority : F → Option R → R → Prop) : Prop :=
  (∀ r o f (i : Fin (q f)), o.map Sigma.fst ≠ some f →
    (mkt.ltM r o (some ⟨f,i⟩) ↔ wants r (o.map Sigma.fst) f)) ∧
  ∀ f (i : Fin (q f)) o r, mkt.ltW ⟨f,i⟩ o (some r) ↔ priority f o r

/-- Exact quotient of native cross-facility blocking pairs to actual capacity
and priority conditions. -/
theorem facilityBlock_iff (mkt : MarriageMarket R (Slot q))
    (wants : R → Option F → F → Prop) (priority : F → Option R → R → Prop)
    (hc : Coherent mkt wants priority) (μ : R ≃. Slot q) (r : R) (f : F) :
    FacilityBlock wants priority μ r f ↔
      facility μ r ≠ some f ∧ ∃ i : Fin (q f), mkt.IsBlockingPair μ r ⟨f,i⟩ := by
  rw [FacilityBlock, canAdmit_iff_slot]
  constructor
  · rintro ⟨hcross, hw, i, hp⟩
    exact ⟨hcross,i,(hc.1 r (μ r) f i hcross).mpr hw,
      (hc.2 f i (μ.symm ⟨f,i⟩) r).mpr hp⟩
  · rintro ⟨hcross,i,hm,hs⟩
    exact ⟨hcross,(hc.1 r (μ r) f i hcross).mp hm,i,
      (hc.2 f i (μ.symm ⟨f,i⟩) r).mp hs⟩

/-- Native stability is exactly voluntary participation, no facility-level block,
and no purely internal artificial-slot block. -/
theorem stable_iff_facility_and_internal (mkt : MarriageMarket R (Slot q))
    (wants : R → Option F → F → Prop) (priority : F → Option R → R → Prop)
    (hc : Coherent mkt wants priority) (μ : R ≃. Slot q) :
    mkt.IsStableMatching μ ↔ mkt.IndividuallyRational μ ∧
      (∀ r f, ¬ FacilityBlock wants priority μ r f) ∧
      (∀ r w, facility μ r = some w.1 → ¬mkt.IsBlockingPair μ r w) := by
  rw [MarriageMarket.IsStableMatching, mkt.unblocked_iff_no_blockingPair]
  constructor
  · rintro ⟨hir,hu⟩
    refine ⟨hir,fun r f hb ↦ ?_, fun r w _ ↦ hu r w⟩
    obtain ⟨_,i,hi⟩ := (facilityBlock_iff mkt wants priority hc μ r f).mp hb
    exact hu r ⟨f,i⟩ hi
  · rintro ⟨hir,hcross,hinternal⟩
    refine ⟨hir,fun r w hw ↦ ?_⟩
    rcases w with ⟨f,i⟩
    by_cases he : facility μ r = some f
    · exact hinternal r ⟨f,i⟩ he hw
    · exact hcross r f ((facilityBlock_iff mkt wants priority hc μ r f).mpr ⟨he,i,hw⟩)

/-- A stable slot allocation respects every capacity, every native voluntary
participation option and every cross-facility admission constraint. -/
theorem stable_service_certificate (mkt : MarriageMarket R (Slot q))
    (wants : R → Option F → F → Prop) (priority : F → Option R → R → Prop)
    (hc : Coherent mkt wants priority) {μ : R ≃. Slot q}
    (hm : mkt.IsStableMatching μ) :
    (∀ f, (served μ f).ncard ≤ q f) ∧ mkt.IndividuallyRational μ ∧
      ∀ r f, ¬ FacilityBlock wants priority μ r f := by
  exact ⟨capacity_bound μ,
    ((stable_iff_facility_and_internal mkt wants priority hc μ).mp hm).1,
    ((stable_iff_facility_and_internal mkt wants priority hc μ).mp hm).2.1⟩

/-- Two clients, one capacity-two facility. Both prefer slot zero, which gives
client zero priority over client one. A swapped assignment creates internal
slot envy while both clients already receive their same facility. -/
def demoSlots : Fin 2 ≃ Slot (fun (_ : Unit) => 2) where
  toFun i := ⟨(),i⟩
  invFun s := s.2
  left_inv _ := rfl
  right_inv s := by rcases s with ⟨⟨⟩,i⟩; rfl

def demoMarket : MarriageMarket (Fin 2) (Slot (fun (_ : Unit) => 2)) :=
  (MarriageMarket.RankProfile.toMarriageMarket
    ⟨fun _ : Fin 2 => Equiv.refl (Fin 2), fun _ : Fin 2 => Equiv.refl (Fin 2)⟩).relabel
      (Equiv.refl _) demoSlots

def demoMatch : Fin 2 ≃. Slot (fun (_ : Unit) => 2) :=
  ((Equiv.swap (0 : Fin 2) 1).trans demoSlots).toPEquiv

theorem demo_inverse_zero : demoMatch.symm ⟨(),0⟩ = some 1 := by
  apply demoMatch.eq_some_iff.mpr
  norm_num [demoMatch, demoSlots, Equiv.swap_apply_def]

theorem demo_inverse_one : demoMatch.symm ⟨(),1⟩ = some 0 := by
  apply demoMatch.eq_some_iff.mpr
  norm_num [demoMatch, demoSlots, Equiv.swap_apply_def]

theorem demo_facility (r : Fin 2) : facility demoMatch r = some () := rfl

/-- This artificial slot-level blocking pair cannot be inferred from the
projected one-facility allocation alone. -/
theorem demo_internal_block :
    demoMarket.IsBlockingPair demoMatch 0 ⟨(),0⟩ := by
  change demoMarket.ltM 0 (demoMatch 0) (some ⟨(),0⟩) ∧
    demoMarket.ltW ⟨(),0⟩ (demoMatch.symm ⟨(),0⟩) (some 0)
  constructor
  · norm_num [demoMarket, demoMatch, demoSlots, Equiv.swap_apply_def, MarriageMarket.RankProfile.rank]
  · rw [demo_inverse_zero]
    norm_num [demoMarket, demoSlots, MarriageMarket.RankProfile.rank]

theorem demo_no_facility_block (wants : Fin 2 → Option Unit → Unit → Prop)
    (priority : Unit → Option (Fin 2) → Fin 2 → Prop) :
    ∀ r f, ¬FacilityBlock wants priority demoMatch r f := by
  intro r f
  cases f
  simp [FacilityBlock,demo_facility]

/-- The two clients voluntarily accept their assigned slots. -/
theorem demo_individuallyRational : demoMarket.IndividuallyRational demoMatch := by
  constructor
  · intro r
    fin_cases r <;> norm_num [MarriageMarket.IndividuallyRationalForM, demoMarket, demoMatch,
      demoSlots, Equiv.toPEquiv_symm, Equiv.swap_apply_def, MarriageMarket.RankProfile.rank]
  · rintro ⟨⟨⟩,i⟩
    fin_cases i <;> norm_num [MarriageMarket.IndividuallyRationalForW, demo_inverse_zero,
      demo_inverse_one, demoMarket, demoSlots, MarriageMarket.RankProfile.rank]

/-- A single facility wants function (remaining unmatched vs served), with the
native common slot-zero priority extended unchanged across both clones. -/
def demoWants (_ : Fin 2) (old : Option Unit) (_ : Unit) : Prop := old = none

def demoPriority (_ : Unit) (old : Option (Fin 2)) (r : Fin 2) : Prop :=
  demoMarket.ltW ⟨(),0⟩ old (some r)

theorem demo_coherent : Coherent demoMarket demoWants demoPriority := by
  constructor
  · intro r o f i h
    cases f
    cases o with
    | none =>
      simp only [Option.map_none, demoWants, eq_self, iff_true]
      fin_cases r <;> fin_cases i <;> norm_num [demoMarket, demoSlots,
        MarriageMarket.RankProfile.rank]
    | some w =>
      rcases w with ⟨⟨⟩,j⟩
      simp at h
  · intro f i o r
    cases f
    rfl

/-- Even with coherent priorities and voluntary participation, quotient stability
alone cannot exclude a native within-facility blocking pair. -/
theorem demo_projection_not_stable :
    demoMarket.IndividuallyRational demoMatch ∧
      (∀ r f, ¬FacilityBlock demoWants demoPriority demoMatch r f) ∧
      ¬demoMarket.IsStableMatching demoMatch := by
  refine ⟨demo_individuallyRational, demo_no_facility_block _ _, fun h ↦ ?_⟩
  exact h.2.1 0 ⟨(),0⟩ demo_internal_block

end CooperativeSlots
