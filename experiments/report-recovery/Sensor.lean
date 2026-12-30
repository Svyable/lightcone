-- SPDX-License-Identifier: 0BSD
import MathEconLib.Econometrics.Identification
import WaveLib.Seed.DecisionCompression
import TokenLib.Semantics.ReportDecoder

/-!
# Which sensor reports identify a target?

An admissible model here is a state paired with an allowed reading.
One state can produce several readings, and some readings are infeasible.
The model is deterministic conditional on the pair. No noise prior is used.
-/
set_option autoImplicit false
namespace ReportRecovery.Sensor
open MathEconLib.Identification

variable {X R Y : Type*}

/-- A single total decoder is equivalent to point identification on every
reachable reading. A nonempty target supplies values for unused readings. -/
theorem feasible_iff [Nonempty Y] (ok : X → R → Prop) (t : X → Y) :
    (∀ r, (∃ x, ok x r) →
      IsPointIdentified {z : X × R | ok z.1 z.2} Prod.snd (fun z => t z.1) r) ↔
    ∃ d : R → Y, ∀ x r, ok x r → d r = t x := by
  have step := WaveLib.Experiment.factor_iff
    (fun z : X × R => ok z.1 z.2) Prod.snd (fun z => t z.1)
  constructor
  · intro h
    suffices refineOn : WaveLib.Experiment.RefinesOn
        (fun z : X × R => ok z.1 z.2) Prod.snd (fun z => t z.1) by
      obtain ⟨d,hd⟩ := step.mp refineOn
      exact ⟨d, fun x r hx => hd (x,r) hx⟩
    intro z hz w hw eq
    obtain ⟨_,_,_,same⟩ := isPointIdentified_iff.mp (h z.2 ⟨z.1,hz⟩)
    exact (same z hz rfl).trans (same w hw eq.symm).symm
  · rintro ⟨d,hd⟩ r ⟨x,hx⟩
    have refinement := step.mpr ⟨d, fun z => hd z.1 z.2⟩
    exact isPointIdentified_iff.mpr
      ⟨(x,r), hx, rfl, fun z hz eq => refinement z hz (x,r) hx eq⟩

/-- Each state has its own closed reading band. An empty band imposes
no restriction. An endpoint shared by two bands is a possible reading. -/
theorem bands_iff (lo hi t : X → ℤ) (a b : ℕ) :
    (∃ d : ℤ → ℤ, ∀ x r, lo x ≤ r ∧ r ≤ hi x →
      t x - a ≤ d r ∧ d r ≤ t x + b) ↔
    ∀ x y, max (lo x) (lo y) ≤ min (hi x) (hi y) → t x - t y ≤ (a : ℤ) + b := by
  rw [TokenLib.ReportDecoder.interval_iff
    (fun x r => lo x ≤ r ∧ r ≤ hi x) (fun x => t x - a) (fun x => t x + b)]
  constructor
  · intro h x y overlap
    have := h (max (lo x) (lo y)) x y (by omega) (by omega)
    omega
  · intro h r x y hx hy
    have := h x y (by omega)
    omega

/-- A closed-band instrument identifies an integer target exactly when
states with intersecting bands have the same target. -/
theorem identifies_iff (lo hi t : X → ℤ) :
    (∀ r, (∃ x, lo x ≤ r ∧ r ≤ hi x) →
      IsPointIdentified {z : X × ℤ | lo z.1 ≤ z.2 ∧ z.2 ≤ hi z.1}
        Prod.snd (fun z => t z.1) r) ↔
    ∀ x y, max (lo x) (lo y) ≤ min (hi x) (hi y) → t x = t y := by
  rw [feasible_iff (fun x r => lo x ≤ r ∧ r ≤ hi x) t]
  have zero := bands_iff lo hi t 0 0
  constructor
  · rintro ⟨d,hd⟩ x y h
    have both := zero.mp ⟨d, fun z r hr => by have := hd z r hr; omega⟩
    have := both x y h
    have := both y x (by omega)
    omega
  · intro h
    obtain ⟨d,hd⟩ := zero.mpr (fun x y overlap => by rw [h x y overlap]; omega)
    exact ⟨d, fun x r hr => by have := hd x r hr; omega⟩

end ReportRecovery.Sensor
