# When another report category buys no precision

Eight instruments measure the same unknown real value. At least three readings are within one unit of it. Five readings can be arbitrarily wrong, with unknown locations. A source that sees both the true value and the record sends one of M labels to the estimator.

| Labels M | Best uniform absolute error |
| ---: | ---: |
| 1 | No finite guarantee |
| 2 | 1 |
| 3 | 1 |
| 4 | 1/2 |
| 5 | 1/2 |
| 6 | 1/3 |

The third label can be useless even though the fourth halves the error. When every compatible target set is an interval, a fully informed report divides the best finite error by M.

## What if the sender can only see a hint?

With three readings and at most one replacement, one unit of tolerance and two reply labels, the optimal errors are **1** with no hint, **2/3** with a binary hint and **1/2** with full access to the record. [The feedback theorem](Feedback.md) covers arbitrary finite alphabet sizes and gives the impossibility result at the majority boundary.

At a fixed budget T ≥ 2 of terminal transcripts, a binary conversation with either side speaking after any history has sharp error **ε/(T−1)** when a strict good majority is guaranteed. An all-forward protocol attains this error. See [the tree proof](Interactive.lean) and [finite tests](interactive.py).

## General result for a fully informed sender

Specify any family of allowed bad masks on a finite set of instruments. A *good support* is the complement of an allowed mask. Write r for the largest number of pairwise disjoint good supports. Assume a nonempty family of nonempty supports. Each good reading differs from the unknown real level by at most ε ≥ 0.

* If M < r, no finite uniform error is possible.
* If M ≥ r, the exact attainable minimum is **ε / floor(M/r)**.
* With k arbitrary replacements among n readings and k < n, **r = floor(n/(n−k))**. If all readings may be replaced, every finite alphabet fails, including when ε = 0.

The Lean encoding takes M = m + 1. The two arbitrary-family statements use a witness packing of size r and the impossibility of one of size r + 1. The numerical-budget case proves both premises. A completely bad mask can be reused arbitrarily often in the definition of a packing, so it is excluded by the finite upper premise.

### Why the steps occur

For a fixed record, the MathEconLib criterion turns impossibility at error B into M+1 compatible levels separated by more than 2B. Write q = floor(M/r). When q ≥ 1 and B = ε/q, keeping every q-th level would produce r+1 levels more than 2ε apart. No good instrument can support two such levels. This contradicts maximality of the packing.

Conversely, take r disjoint good supports. If 0 ≤ B < ε/q, put M+1 levels on an arithmetic progression of spacing 2ε/q. Group them in blocks of q+1 consecutive levels. There are at most r blocks. On each assigned support, the block's midpoint is within ε of every level of that block. This constructs a single ambiguous record defeating M messages. Below the threshold, use one level per support with arbitrarily large gaps. The formalization includes zero noise, touching closed intervals and the all-corrupt case.

The sender is fully informed and can condition on the realized record. The results give deterministic existence guarantees with unrestricted encoders. They do not imply an implementable sensor protocol for a sender who cannot observe the truth, or incentive compatibility, measurability, stochastic risk bounds or a law about experimental chemistry.

## Inspect and reproduce

* [AssistedRecovery.lean](AssistedRecovery.lean) identifies compatible levels, proves interval scaling and counts labels for returning to the good-reading tolerance.
* [SupportPacking.lean](SupportPacking.lean) proves the sharp family theorem in `isLeast_reportError`, with `report_empty`, `packs_atMost`, `isLeast_repeated` and `all_corrupt`.
* [CurveTests.lean](CurveTests.lean) includes the eight-instrument example and the failure of double erasure equivalence with extra information. Two exact readings, one possible replacement and one informed bit permit exact recovery. With both readings erased, no finite number of labels guarantees finite error.
* [support_recovery.py](support_recovery.py) independently covers unions of real intervals using exact rational arithmetic. Run `python3 support_recovery.py` for the finite controls. These include every nonempty family of nonempty good supports through four instruments, specified reading grids and one to nine labels. The script checks additional cyclic and Fano configurations. Finite controls cannot establish unboundedness.
* Run `bash verify.sh` with elan, Git, curl, Python 3.10+ and GNU coreutils. It downloads six source leaves into a temporary directory, checks SHA-256, elaborates them on the common Lean 4.36.0 and Mathlib revision, checks all 80 named theorems in the proposed modules, runs 20 Lean examples and replays the environment from an empty kernel. A local mirror of the six source files may be selected by setting DONOR_DIR to its absolute path. The optional `--prepared` flag requires the pinned Lean and Mathlib environment already on PATH and LEAN_PATH.
* Three temporary controls check source dependence. Making the MEL interval theorem private should break the unchanged interval client. Deleting the final MEL interval optimum should break the single-interval test. Deleting FormalChem's final `clean_iff_runs` theorem should break the unchanged endpoint regression tests. Each original client must pass again when restored. The first control hides an export while retaining internal use. These checks do not establish mathematical indispensability, outside adoption or independent authorship.

## Provenance and limits

The exact source revisions and byte hashes are in [donors.tsv](donors.tsv). The [MathEconLib fork](https://github.com/Svyable/matheconlib/pull/388) supplies Tetsuya Kaji's identification interface and the new finite-message criterion. The [FormalChem fork](https://github.com/Svyable/FormalChem/pull/3) supplies scalar recovery, corruption and slope design. Both are Apache-2.0. Their original files, licenses and credits stay in their repositories. Chemical sources are re-elaborated here under the economics toolchain. Their [native 4.37.1 check](https://github.com/Svyable/FormalChem/actions/runs/53090655070) is separate. Neither library takes a dependency on the other.

The related [integer report experiment](https://github.com/Svyable/lightcone/tree/873ef8549fbf31536d9ca2cea56da706e480a244/experiments/report-recovery) treats exact decoding and integer bands. This client studies arbitrary bad masks, a real target and finite supplemental information. It is an AI-assisted same-owner experiment. No claim of publication priority, independent adoption, upstream acceptance or ranking credit is made. No Lightcone ledger entry is added.


## Explicit estimates from a sorted record

[RankDecoder.lean](RankDecoder.lean) constructs the candidate list for a sender who knows the record and the true value. With d = n−k guaranteed good readings and M ≥ r, retain one-based ranks d, 2d, …, rd from the sorted readings. At least d values lie in the closed interval centered at the truth with radius ε. These occupy consecutive positions in the sorted list, including ties. One of the retained readings must therefore fall in that interval.

Split each retained reading's uncertainty interval into floor(M/r) equal cells. Their midpoints form an explicit list of at most M estimates. The theorem `AssistedRecovery.RankDecoder.codebook` proves its size bound and coverage at the minimax radius. Sorting is a hypothesis in Lean. The [rational implementation](rank_decoder.py) handles sorting explicitly.

```sh
python3 rank_decoder.py --bad 5 --labels 4 --truth 3 -- -9 -9 -9 2 2 2 30 43
python3 rank_decoder.py --test
```

Here labels 1–4 select −19/2, −17/2, 3/2 and 5/2. Label 4 attains an error of 1/2. The finite tests cover entire compatible intervals including shared endpoints. They check the implementation separately from the mathematical proof.
