# One clock at one endpoint

29 December 2026 · [Matrix ID 2](frontier.csv) · [Lean source](https://github.com/Svyable/erdos-460/tree/e5401aee779de76ae179358f172bccf5b6cd9151/research/threshold-owners) · [Exact source workflow](https://github.com/Svyable/erdos-460/actions/runs/52558664483)

## Follow-up on the six-slot score

[Lean counterexample](https://github.com/Svyable/erdos-460/blob/01a94c2fc65e79141a31862a14f01b4bd0b34054/research/threshold-owners/Blind.lean) · [Proof and definitions](https://github.com/Svyable/erdos-460/blob/01a94c2fc65e79141a31862a14f01b4bd0b34054/research/threshold-owners/Obstruction.md) · [GLₙ transfer audit](langlands-460.md) · [Dedicated run](https://github.com/Svyable/erdos-460/actions/runs/52574274023)

For every bound Z on the wheel cutoff, every natural B and every lower limit N, there is one n≥N and one prefix x<n with forced reciprocal mass above B, yet the deduplicated score is below −B for every z≤Z at once. The score uses exact rational weights. The rounded finite experiment below remains reproducible. Its success on one sample cannot justify a uniform estimate. Adaptive cuts and growing wheels remain open. This gives no bounded subsequence for #460.

## Earlier receipts

[LibLib #29](https://github.com/Svyable/LibLib/pull/29) merged at [7ee0926](https://github.com/Svyable/LibLib/commit/7ee0926233825350554fc3dfd0023a0dfaeb732f). After integrating failure domains from #30, the [verification run](https://github.com/Svyable/LibLib/actions/runs/52553338313) and [registry checks](https://github.com/Svyable/LibLib/actions/runs/52553338294) passed on 0299d571. The merge tree matches that revision. The combined run covered 126 named audits and nine module replays.

[Lightcone #34](https://github.com/Svyable/lightcone/pull/34) merged at [adbbf41](https://github.com/Svyable/lightcone/commit/adbbf411e6db2b0b3b4af92d4402efda18a244d9). The probe files and dedicated workflow are identical to the checked PR head. The merge also contains #35's distinct matching experiment.

[Erdős 460 #360](https://github.com/Svyable/erdos-460/pull/360) remains a finite research result. Eight modules including two native dependencies replayed. The 31 public definitions and theorems in the new files passed named axiom checks. No Comparator or conjecture acceptance is inferred.

## Transfer

The [donor gap](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/Combinatorics/CardBound.lean) uses a monotone sequence and finitely many threshold locations. In the anchored scan, a prime has one actual acquisition time. For a self-rough comparison its first possible occurrence is the first residue. The first version uses selected targets through a switch c and rough targets after c. Charge a prime at its acquisition time if acquired by c and at its first residue otherwise. Tests against the relevant frozen prefix are essential.

A band suffering a new loss must contain one of those times. With Cᵢₚ the local weight threatened by p, the total loss is at most the sum over p of the **maximum** Cᵢₚ over bands. If demand exceeds this bill plus all drought caps, one cap must fail. This is conditional on the explicit finite comparison. At 73 a later open target excludes a possible owner through a different factor.

### Removing the ordering restriction

[Mixed.lean](https://github.com/Svyable/erdos-460/blob/e5401aee779de76ae179358f172bccf5b6cd9151/research/threshold-owners/Mixed.lean) proves a stronger charging criterion. Each offset can ask independently for greedy selection or self-roughness. All targets need only pass selected marks through the left cut. Use the actual acquisition time for every prime. If a target was rejected, use a prime shared with an earlier selected owner. If it was selected but fails a rough query, it is itself the owner of a small divisor. Its first residue was rejected. Both cases give an acquisition in the target band. The predicate Risk in this version includes both possibilities, so prices must be recomputed.

At n=43 the fixed choice of prime 5 fails, since it defeats roughness at 8 and greedy selection at 38 in separate bands. That example does **not** refute the existence of a consistent choice. For offset 8 use 7 owned at 1, then for 38 use 5 owned at 18. The independent mixed check exhausted all criterion assignments on the selected test grids for n from 2 to 18, totaling 74,414 systems.

[Snowball ablation](https://github.com/Svyable/snowball/blob/173022df6b16b9cfb6e85ad6cf7304e4779dd13d/references/threshold-ablation.md) showed why this needs a second mechanism. The later-target exclusion has no effect on fully prefix-tested rough targets.

## A sharp row price

For targets coprime to six in translated coordinates, sieve out every p with 7p ≤ d dividing n−d. Any remaining nonrough target has p ≤ d < 7p. On a fixed label p, the cofactors (n−d)/p can occupy only classes 1 and 5 modulo six, without repetition in that interval. The two possible targets are at least 2p apart. Thus across the entire union of bands that label costs at most

$$
1/p + 1/(3p)=4/(3p).
$$

See [Wheel.lean](https://github.com/Svyable/erdos-460/blob/e5401aee779de76ae179358f172bccf5b6cd9151/research/threshold-owners/Wheel.lean) for the integer-weight version. At n=40 and p=5 the offsets 5 and 15 attain the bound. The endpoint 35 breaks it if included. No statement that many labels can simultaneously attain their individual maxima follows.

## What the computation suggests next

[Run the diagnostic](wheel-test.py) with Python 3. It uses offsets 211 through 3000, the 100 consecutive endpoints starting at 10¹⁵, and integer weights floor(10⁸/d). These are deterministic test inputs. For z ≤ 29, the extra fixed wheel of primes through z changes no target supply here because 7z < 211. It changes which possible hits are billed.

Write n = mp + r with 0 ≤ r < p. Any charge must occur at d = r + kp, 1 ≤ k ≤ 6. A necessary test is gcd(m−k,W)=1 for W the product of primes through z. The diagnostic sums just these slot prices without testing the remaining larger factors of the cofactor. It also computes the flat 4/(3p) price on the very same labels with nonempty slot lists. Both prices can overcount an offset via multiple primes. The slot computation is a separate arithmetic experiment outside the Lean proof.

| z | Positive net, flat price | Positive net, slot price | Minimum slot net divided by 10⁸ |
|---:|---:|---:|---:|
| 3 | 0 | 98 | −0.00019588 |
| 5 | 0 | 100 | 0.06157416 |
| 7 | 0 | 100 | 0.09041793 |
| 11 | 0 | 100 | 0.10973965 |
| 13 | 0 | 100 | 0.13633317 |
| 29 | 0 | 100 | 0.16380294 |

For every endpoint in the sample the actual rounded rough mass was at least 0.19645056. A separate offset-first enumeration reproduced all four reported quantities at z=5 on all 100 endpoints. The negative control matters more than the percentage. At the product of all primes through 3000 and the next two endpoints, the entire interval has zero rough mass. Indeed each offset d exceeds the shift h by at least two and a prime dividing d−h also divides n−d. These fixed bands cannot prove divergence.

The next question is whether one can bound the combined slot charges relative to presieved supply on enough growing bands beyond such initial obstructions. Per-prime sharpness alone leaves that question open.
