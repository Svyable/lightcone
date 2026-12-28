# State-priced recapitalization and bilateral transfer frictions

Molecule 78: finite-state Modigliani–Miller-style value accounting × Coase participation. This is deliberately a one-period, fixed operating payoff, common linear valuation, complete financial market, quasilinear present-value model. It does not establish the empirical corporate theorem, endogenous state-price equilibrium, tax neutrality, limited-liability repayment, credit availability, legal enforceability or utility/risk neutrality outside this assumed model.

For positive state prices p and gross cash-flow gains a,b, a nonnegative marketed claim t costs the first party p·t and delivers fraction η to the second. Their present-value participation conditions are p·(a−t)≥0 and p·(b+ηt)≥0. The new bridge invokes the actual native bilateral bargaining model on these priced gains.

- **Frictionless value invariance:** p·(a−t)+p·(b+t)=p·(a+b). The aggregate market-priced operating payoff is unchanged by a pure payout split.
- **Exact real friction loss:** combined value equals p·(a+b)−(1−η)p·t.
- **Participation:** with positive state prices and nonempty finite states, a nonnegative contingent claim exists iff p·a≥0 and p·b+η(p·a)≥0. Every nonnegative cash value can be delivered by a nonnegative constant claim; complete-market spanning gives an actual portfolio delivering that claim.
- **Minimum loss:** when 0<η≤1 and participation is feasible, a claim of value max(0,−(p·b)/η) attains minimum friction loss.
- **Native market foundation:** given linear delivery and costs, no arbitrage and surjective delivery, the positive state-price vector is unique by Raphael Coelho's existing complete-market theorem. The new statement adds the exact delivered-portfolio transfer test to that uniqueness.

Independent two-state example: p=(1/2,1/2), a=(0,8), b=(−6,0). Present-value gains are 4 and −3. The exact feasibility threshold is η≥3/4. At η=3/4 a constant claim of 4 attains participation, priced friction loss 1. But there is no nonnegative statewise transfer satisfying both parties even at η=1: the first state has no payer gain while the recipient has shortfall 6. Aggregate present-value compensation must not be confused with unfunded spot-state liquidity.

## Provenance and verification

- [Native PositiveValuation](https://github.com/matheconlib/matheconlib/blob/c4b8d5674cfe2186e4783210e0c020e6f38fd546/MathEconLib/ForMathlib/Analysis/Convex/PositiveValuation.lean) and Stiemke module on main by Raphael Coelho; exact source unchanged in the held fork dependency.
- [Native BilateralBargaining #1717](https://github.com/matheconlib/matheconlib/pull/1717), held unmerged `2ae29f77b9d5fe6b71832a7d72e5749d55eb4e97`. The adapter invokes its scalar participation and attained minimum-loss theorems rather than duplicate them.
- Historical intellectual lineage: Modigliani and Miller (1958), *The Cost of Capital, Corporation Finance and the Theory of Investment*; Coase (1960), *The Problem of Social Cost*. No originality or general corporate theorem claim.
- Warning-fatal direct Lean compilation of actual source, 18 named standard-only declaration audits and independent target-only kernel replay passed. See `verification.json`. No fresh combined Lake resolve/build, whole transitive replay, or hosted CI asserted.
- Optional package: `lake update && lake build CapitalTransfer && lake env lean Audit.lean`. Native sources not vendored; retain their own licenses. Original adapter 0BSD, original prose CC0. AI-assisted.
