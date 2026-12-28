import Lean
namespace ReviewFixture
theorem proofA (n : Nat) : n = n := rfl
theorem proofB (n : Nat) : n = n := rfl
theorem target (n : Nat) : n = n := proofA n
theorem gone : True := True.intro
theorem strengthened (n : Nat) : n = n := rfl
theorem actualCaller (n : Nat) : n = n := target n
/-- A mere textual mention: ReviewFixture.target. -/
theorem mereMention : True := True.intro
end ReviewFixture
