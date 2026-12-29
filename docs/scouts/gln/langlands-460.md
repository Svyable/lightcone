# Which GLₙ estimates reach a fixed endpoint?

Source screen at [constantterm/gln 9924a35](https://github.com/constantterm/gln/tree/9924a353b78b2920c20fdf585ae0e302d6206451). These are source readings. The donor dependency chains have not been replayed here. Links below distinguish definitions from files with proof terms. The Lean development for #460 imports no GLₙ axioms or code.

## The useful estimate

[Automorphic.Fourth.Large.additive](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/GaussianModel/RankTwo/Automorphic/FourthMoment/LargeSieve/BesselAdditiveLargeSieve.lean) proves a finite Bessel bound for separated frequencies on an integer box. Its rank-one specialization applies to our actual residue rows. For a finite set of primes p ≤ P, take the nonzero fractions a/p with 1 ≤ a < p. Any two distinct fractions have circular separation at least 1/P² by cross multiplication, also across the wrap. For d in [1,H] take the single integer coordinate d. Thus L=max(2H+1,P²) meets both strict box and separation tests.

Write e(t)=exp(2πit). For **one integer n**, let b_d be any complex weights, possibly chosen after seeing n. Finite character orthogonality gives

    E = Σ_p Σ_d b_d (1[p divides n−d] − 1/p)
      = Σ_p Σ_{1≤a<p} e(−an/p)/p · Σ_d b_d e(ad/p).

Cauchy–Schwarz and the donor Bessel estimate give the written corollary

    |E|² ≤ C L (Σ_p (p−1)/p²) (Σ_d |b_d|²).

The translation phases have absolute value one. The endpoint stays fixed throughout. The zero frequency was removed before applying the theorem, since all moduli share it. A common band and common weights are essential here. A p-dependent slot condition needs partitioning or a new estimate.

**Scale test.** For b_d=1/d on H/2 < d ≤ H and primes H/2 < p ≤ H, the right-hand side is of order H/log H using PNT. The entire mass before sieving is only of constant order. Even the bound one would need for a constant fraction of a 1/log H shell is out of reach of this direct application. This diagnoses a loss in the estimate, without excluding more structured uses.

[Lean scale check](https://github.com/Svyable/erdos-460/blob/01a94c2fc65e79141a31862a14f01b4bd0b34054/research/threshold-owners/Ceiling.lean) gives a finite obstruction without using PNT. Write E(p)=(p−1)/p². For 2≤p≤H one has 2H E(p)≥1. Hence for two distinct moduli p,q the coefficient H²(E(p)+E(q)) is already at least H. Cauchy–Schwarz now puts the square of the entire mass below this two-row allowance for any rational weights on H coordinates. The donor proof chooses a constant greater than one. This only diagnoses the blanket H² scale. Using a sparse family with better actual spacing or arithmetic information before Cauchy–Schwarz could change the conclusion.

## What to transfer next

[Hybrid.pull and gallagher](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/GaussianModel/SteinbergRankThree/Automorphic/LargeSieve/Hybrid/GallagherLemma.lean) control repetitions by the squared weights in a fibre, and combine local Bessel bounds with frequency clustering. For an owner observed through several slots, assign the owner first and keep the square sum within that owner. The pull lemma requires a previously proved base Bessel inequality. It cannot correct charges on targets which already failed the presieve.

[Divisor switching](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/GaussianModel/SteinbergRankThree/Automorphic/LargeSieve/DivisorSwitching/Main.lean) uses number-field test functions. The corresponding elementary switch in #460 is n−d=pm with gcd(m,W)=1. The unsolved task is cancellation across moduli for these restricted cofactors while retaining the same n. [The finite-ring Kloosterman lemma](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/GaussianModel/RankTwo/Lattices/Spectral/Kloosterman.lean) needs a primitive character, a product constraint and unit invariance. A moving interval of cofactors does not automatically have this invariance.

## Statements that need a bridge

* [Quadratic NormBound](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/NumberTheory/LargeSieve/Quadratic/Proof/Defs.lean) defines a Jacobi-symbol estimate. The [Mellin proof](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/NumberTheory/LargeSieve/Quadratic/Mellin.lean) gives an integral representation. A quadratic character vanishes on multiples of its modulus. A Jacobi sum and our additive detection of zero residues are different tests.
* [Prime counting](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/NumberTheory/PrimeNumberTheorem/Theorems.lean) proves a global limit. The difference of two asymptotic estimates of size n/log n need not resolve a window of length n^ε.
* [Grand](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Results/Clauses/LFunctions/GrandRiemannHypothesis/Statement.lean) packages several automorphic assertions. [The proof assembly](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Results/Clauses/LFunctions/GrandRiemannHypothesis/Main.lean) supplies a proof term for this package. [Another layer](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Results/AllFields/SatoTate/GrandRiemannTheorem.lean) takes local Langlands data as a hypothesis. A declaration in Challenge.lean alone is insufficient evidence either way. Specializing and identifying the classical zeta function, checking all assumptions and replaying the source would be separate tasks.

Even granting a Chebyshev error O(√n log² n), differencing endpoints gives a useful relative error only for windows much longer than √n log² n. The [long-band bound](https://github.com/Svyable/erdos-460/blob/b8239c46c9c78dba60356739499300e62af9ea51/research/RoughLongBand.md) caps the total rough mass for d ≥ n^ε for each fixed ε > 0. A successful application must reach arbitrarily small powers or attack greedy selection directly.

## Regression for a proposed transfer

[The wheel obstruction](https://github.com/Svyable/erdos-460/blob/01a94c2fc65e79141a31862a14f01b4bd0b34054/research/threshold-owners/Obstruction.md) tests several fixed wheels simultaneously. In this score, charging already removed offsets produces an unbounded loss even after deduplicating slots. This example concerns the specified score, and leaves adaptive interval selection and growing wheels open.

## Verification

[Exact-head run](https://github.com/Svyable/erdos-460/actions/runs/52574274023) at 01a94c2fc65e79141a31862a14f01b4bd0b34054 compiled the #460 project with warnings fatal, independently replayed eleven modules and checked 59 public names. The new results are Erdos460.WheelTest.blind and Erdos460.WheelTest.blanket_cost. [Snowball controls](https://github.com/Svyable/snowball/blob/6d942781431130ee22187a055a9a02c7843bd4e2/references/threshold-ablation.md) document the test procedure.
