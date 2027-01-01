import Examples
import SupportPacking

open AssistedRecovery FormalChem.Foundations.OutlierRecovery

-- With eight sensors and five possible replacements, two disjoint good triples fit.
-- A third label cannot improve precision. A fourth label halves the radius.
example : reportError (n := 8) (atMost 5) 1 0 = ∅ :=
  report_empty (packs_atMost (n := 8) (k := 5) (by decide)).1 (by decide) zero_le_one

example : IsLeast (reportError (n := 8) (atMost 5) 1 1) 1 := by
  have h := isLeast_repeated (n := 8) (k := 5) (m := 1) (by decide) (by decide) zero_le_one
  norm_num at h
  exact h

example : IsLeast (reportError (n := 8) (atMost 5) 1 2) 1 := by
  have h := isLeast_repeated (n := 8) (k := 5) (m := 2) (by decide) (by decide) zero_le_one
  norm_num at h
  exact h

example : IsLeast (reportError (n := 8) (atMost 5) 1 3) (1/2) := by
  have h := isLeast_repeated (n := 8) (k := 5) (m := 3) (by decide) (by decide) zero_le_one
  norm_num at h ⊢
  exact h

-- If all readings may be replaced, arbitrarily many finite labels still fail.
example (m : ℕ) : reportError (n := 8) (atMost 8) 0 m = ∅ :=
  all_corrupt le_rfl le_rfl

-- A single replacement and two exact readings are recoverable with one bit,
-- but erasing both readings defeats every finite report alphabet.
example (m : ℕ) (B : ℝ) :
    (0 : ℝ) ∈ reportError (n := 2) (atMost 1) 0 1 ∧
    B ∉ assisted (erased (repeated 2 0) Finset.univ) id m := by
  constructor
  · exact repeated_upper (n := 2) (k := 1) (m := 1) le_rfl le_rfl (by decide)
  · have hp : Packs (n := 2) (· = Finset.univ) (m + 2) :=
      ⟨fun _ => Finset.univ, fun _ => rfl, fun _ _ _ a _ => Finset.mem_univ a⟩
    have he := report_empty (m := m) hp (Nat.lt_succ_self _) (ε := 0) le_rfl
    change B ∉ reportError (n := 2) (· = Finset.univ) 0 m
    rw [he]
    exact fun h => h
#print axioms AssistedRecovery.report_upper
#print axioms AssistedRecovery.report_obstruction
#print axioms AssistedRecovery.report_empty
#print axioms AssistedRecovery.isLeast_reportError
#print axioms AssistedRecovery.packs_atMost
#print axioms AssistedRecovery.isLeast_repeated
#print axioms AssistedRecovery.all_corrupt
