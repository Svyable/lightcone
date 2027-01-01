import CurveTests
import RankDecoder
import Interactive

/-! Joint replay root. Compare three information structures on the same record. -/

open AssistedRecovery AssistedRecovery.StateOnly FormalChem.Foundations.OutlierRecovery

-- At most one replacement among three unit-tolerance readings.
-- One reply bit alone has no value.
example : IsLeast (blindError (corrupted (repeated 3 1) (atMost 1)) 2) 1 := by
  have h := isLeast_blind_atMost (n := 3) (k := 1) zero_le_one (by decide) 1
  norm_num at h
  exact h

-- One bit of feedback makes the very same reply bit valuable.
example : IsLeast (feedbackError (corrupted (repeated 3 1) (atMost 1)) 2 2) (2/3) := by
  have h := isLeast_feedback_atMost (n := 3) (k := 1) (m := 1) (l := 1)
    (by decide) (by decide) zero_le_one (by decide)
  norm_num at h ⊢
  exact h

-- Full knowledge of the record makes the bit even more useful.
example : IsLeast (reportError (n := 3) (atMost 1) 1 1) (1/2) := by
  have h := isLeast_repeated (n := 3) (k := 1) (m := 1) (by decide) (by decide) zero_le_one
  norm_num at h ⊢
  exact h

-- Two exact readings, one replacement. Full access allows exact recovery
-- with one reply bit. Any finite hint followed by any finite reply fails.
example (L M : ℕ) : (0 : ℝ) ∈ reportError (n := 2) (atMost 1) 0 1 ∧
    feedbackError (corrupted (repeated 2 0) (atMost 1)) L M = ∅ :=
  ⟨repeated_upper (n := 2) (k := 1) (m := 1) le_rfl le_rfl (by decide),
    feedback_empty_atMost (n := 2) (k := 1) le_rfl (by decide) L M⟩

-- Four terminal transcripts allow 1/3 even when the speaker can change at each node.
example : IsLeast (Interactive.interactiveError (corrupted (repeated 3 1) (atMost 1)) 4)
    (1/3) := by
  have h := Interactive.isLeast_interactive_atMost (n := 3) (k := 1) (m := 3)
    (by decide) zero_le_one (by decide)
  norm_num at h ⊢
  exact h

-- No bound on the number of turns is needed for the negative result.
example (T : ℕ) : Interactive.interactiveError (corrupted (repeated 2 0) (atMost 1)) T = ∅ :=
  Interactive.interactive_empty_atMost (n := 2) (k := 1) le_rfl (by decide) T

-- Audited public statements of the sender-information extension.
#print axioms AssistedRecovery.StateOnly.mem_blindError_iff
#print axioms AssistedRecovery.StateOnly.palette_bound
#print axioms AssistedRecovery.StateOnly.stripe_gap
#print axioms AssistedRecovery.StateOnly.moduloLabel_bound
#print axioms AssistedRecovery.StateOnly.blind_nonneg
#print axioms AssistedRecovery.StateOnly.one_label
#print axioms AssistedRecovery.StateOnly.isLeast_blindError
#print axioms AssistedRecovery.StateOnly.blind_empty
#print axioms AssistedRecovery.StateOnly.packs_two_iff
#print axioms AssistedRecovery.StateOnly.shared_iff
#print axioms AssistedRecovery.StateOnly.blind_empty_of_packs
#print axioms AssistedRecovery.StateOnly.isLeast_blind_of_intersection
#print axioms AssistedRecovery.StateOnly.packs_two_atMost
#print axioms AssistedRecovery.StateOnly.isLeast_blind_atMost
#print axioms AssistedRecovery.StateOnly.blind_empty_atMost
#print axioms AssistedRecovery.StateOnly.record_separation
#print axioms AssistedRecovery.StateOnly.mem_feedback_iff
#print axioms AssistedRecovery.StateOnly.feedback_lower
#print axioms AssistedRecovery.StateOnly.feedback_upper
#print axioms AssistedRecovery.StateOnly.isLeast_feedbackError
#print axioms AssistedRecovery.StateOnly.isLeast_feedback_of_intersection
#print axioms AssistedRecovery.StateOnly.isLeast_feedback_atMost
#print axioms AssistedRecovery.StateOnly.one_hint
#print axioms AssistedRecovery.StateOnly.table_simulation
#print axioms AssistedRecovery.StateOnly.feedback_empty_of_packs
#print axioms AssistedRecovery.StateOnly.feedback_empty_atMost
#print axioms AssistedRecovery.StateOnly.interval_capacity
#print axioms AssistedRecovery.StateOnly.reallocate_hints
#print axioms AssistedRecovery.StateOnly.windows_of_intersection
#print axioms AssistedRecovery.Interactive.slots_bounds
#print axioms AssistedRecovery.Interactive.interactive_lower
#print axioms AssistedRecovery.Interactive.isLeast_interactive
#print axioms AssistedRecovery.Interactive.isLeast_interactive_atMost
#print axioms AssistedRecovery.Interactive.interactive_empty
#print axioms AssistedRecovery.Interactive.interactive_empty_atMost
