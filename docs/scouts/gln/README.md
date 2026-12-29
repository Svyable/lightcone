# What information is enough?

[Ranked matrix](frontier.csv) · [Direct imports](imports.csv) · [Coverage](coverage.csv) · [Revision ledger](revisions.txt) · [Snowball controls](https://github.com/Svyable/snowball/blob/88d923db9f592cee635bced67b8a13c0c6b436a0/references/fibre-transfer.md)

29 December 2026. Three experiments passed focused Lean checks. LibLib #29 and Lightcone #34 have merged. Erdős 460 #360 is a draft finite reduction. No evidence of independent adoption is claimed. The other 97 records describe questions, including 3 native reuse routes and 7 that require substantive model bridges.

## What passed

| Experiment | Exact source | Focused checks | Native checks |
|---|---|---|---|
| [LibLib #29](https://github.com/Svyable/LibLib/pull/29) | [43441c4](https://github.com/Svyable/LibLib/blob/43441c4a6f5d029bfb93ab6df6e280f84916c2f9/LibLib/PromotionSummary.lean) | [Registry](https://github.com/Svyable/LibLib/actions/runs/52544851626) | [Public registry](https://github.com/Svyable/LibLib/actions/runs/52544851679) |
| [Lightcone #34](https://github.com/Svyable/lightcone/pull/34) | [526ec75](https://github.com/Svyable/lightcone/blob/526ec7587703e2e74e5dab936c96eb6b605874a7/experiments/probes/Retrofit.lean) | [Affine sensors](https://github.com/Svyable/lightcone/actions/runs/52546233691) | [Studio](https://github.com/Svyable/lightcone/actions/runs/52546233472) |

See [the threshold and blocker update](same-endpoint.md) for the new Erdős 460 proof, the updated LibLib integration checks, the two merge receipts and separate computational follow-up. The table above preserves the two original experiment heads.

### Late evidence and information partitions

Let $K(u)$ contain the distinct cross-library edges in observation log $u$ for which a compiled direct type or body observation matches both endpoint locks. Let $H$ be the existing LibLib promotion predicate with evidence $X$ and receipts $R$.

$$
K(u)=K(v) \iff \forall w,X,R,e,\quad H(X,R,u+\!+w,e)\leftrightarrow H(X,R,v+\!+w,e).
$$

Equality means membership equality. Appending logs unions the keys. Conversely, choose one differing edge and supply a synthetic complete evidence bundle for it. This separates the two logs even if their current approvals are identical. The result concerns recoverable decisions under this policy. It gives no minimal byte count or issuer authentication. [Native tests](https://github.com/Svyable/LibLib/blob/43441c4a6f5d029bfb93ab6df6e280f84916c2f9/LibLibTest/PromotionSummary.lean) use the irrigation fixture with synthetic compiled-use records. Independent Std implementation inspired by the donor definition Determines. Local verification covered 116 named declarations across the repository, 9 added, and 7 module replays, 2 added.

### Restricted sensor placement and affine sets

For a nonempty family $A$ closed under ternary XOR, suppose installed probes $I$ and accessible candidates $P$ together separate the patterns. For any $x\in A$, the minimum number of **additional** probes satisfies

$$
2^{k^*}=|\{y\in A:y\cap I=x\cap I\}|.
$$

Translate any ambiguous pair into the reference cell and use the restricted halving argument there. The selected probes serve every reading simultaneously. For three channels with even parity, one installed and one additional sensor suffice. Without closure, the all-off pattern and three singletons need all three sensors. [Proof and assumptions](https://github.com/Svyable/lightcone/tree/526ec7587703e2e74e5dab936c96eb6b605874a7/experiments/probes). The adaptation credits the original halving proof under Apache-2.0. Local and hosted checks cover 8 public names and both module replays in Lean 4.36.0. No WaveLib API integration is claimed. This experiment uses Mathlib Finset directly.

## Search boundary and review decisions

The [donor](https://github.com/constantterm/gln/tree/9924a353b78b2920c20fdf585ae0e302d6206451) was inspected using recursive Git tree listings per top-level directory and selected raw files. All 15 subtrees together contained 129,496 Lean paths. Root challenge material is tracked separately. The focused scan read 97 of 767 ForMathlib files plus 14 GaussianModel files. It extracted 2,522 line-based declaration headers, including 2,262 theorem or lemma candidates. These counts exclude many modifiers and can include local declarations. They are neither elaborated signatures nor proof receipts.

[Imports](imports.csv) records 170 module edges, 130 inside the sample. Follow Entropy/Basic to Entropy/Uniform to Probability/Uniform to Combinatorics/Setoid. The last module imports Compatibility02/Lemmas, a direct dependency of 19 sampled files. The LibLib implementation avoids that dependency entirely. In the deeper branch FlagCalculus/Bounds imports Sums. Its ambient World, Constants and Gauss parameters are substantive obligations. A distance estimate there cannot be applied to arbitrary finite economic experiments without a compatible model.

The [challenge](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Challenge.lean) contains placeholders by design. The [MIT verification page](https://math.mit.edu/~drew/gln/) concerns a particular challenge export. Neither its verdict nor a theorem keyword is used to certify any matrix row. No full donor build was attempted. No status transfers across revisions.

Each matrix row links the exact donor line. Headers are excerpts with whitespace normalized, omitting surrounding variables, instances and namespaces. The source controls. ID 1 is a definition. The other selected headers are theorems with hypotheses, inspected at source only. Stress tests are proposed edge cases unless covered by the linked proofs. Lean names in open rows are proposals. The Mathlib screen counted matching final name components by a lexical scan of the pinned checkout. A zero is inconclusive. Names such as pi are especially noisy.

**First 50.** IDs 1–50 precede the expansion. Removed three proposed general ports from the work queue across the two passes. IDs 11 and 31 can use native [finite fibre counting](https://github.com/leanprover-community/mathlib4/blob/b60beec4da3caadc60dce0e92e279887952fc5a5/Mathlib/Algebra/Order/BigOperators/Group/Finset.lean) and [injection bounds](https://github.com/leanprover-community/mathlib4/blob/b60beec4da3caadc60dce0e92e279887952fc5a5/Mathlib/Data/Finset/Card.lean). ID 32 was corrected to an alphabet-size obstruction to complete polynomial coverage. ID 7 needs a binary event and a visible erasure flag. ID 28 requires distinct square classes and closure. ID 69 in the expansion calls the native theorem directly. Keep the application questions.

**Ranking.** Score equals twice significance plus reuse plus feasibility plus five times client evidence. The first three are provisional editorial judgments from 1 (narrow, specialized or difficult) through 3 (strong, broad or accessible). Client evidence is 0 for a planned client, 1 for a checked client here, 2 reserved for independently documented adoption. Ties use original ID. No counts imply priority or maintainer interest.

## Next checks with named destinations

1. **Atlas 460.** The finite joint loss theorem now bounds simultaneous deficits. The remaining step is to beat the charge uniformly across growing scales. The [FC file](https://github.com/google-deepmind/formal-conjectures/blob/b3f74032089e6fd903462c297f4f5ce28d00cfb9/FormalConjectures/ErdosProblems/460.lean) proves roughSum_eq while parts i–iii have placeholders at this pin. Likewise [650](https://github.com/google-deepmind/formal-conjectures/blob/b3f74032089e6fd903462c297f4f5ce28d00cfb9/FormalConjectures/ErdosProblems/650.lean) needs a theorem about actual windows. None of the counting leads settles it.
2. **FormalChem.** Check whether the [isotope model](https://github.com/Svyable/FormalChem/blob/3c3e60299b12af005aab0eb51773dff7f870401e/FormalChem.lean) exposes exchangeable sites. The type count bound needs an invariant observable. Position-sensitive fragments are a negative control.
3. **MEL.** In [CountingBounds](https://github.com/matheconlib/matheconlib/blob/8532720f9c94542cc0f921f96a712f0512816049/MathEconLib/Matching/Classical/Marriage/CountingBounds.lean), obtain a genuinely smaller maximum completion count before proposing a refinement. In [RedundantSignal](https://github.com/matheconlib/matheconlib/blob/8532720f9c94542cc0f921f96a712f0512816049/MathEconLib/ContractTheory/RedundantSignal.lean), pass from uniform frequencies to arbitrary FinDist weights before claiming a general entropy price.
4. **Physlib.** The [module index](https://github.com/Svyable/Physlib/blob/c998a537b81322e35af78a2465f0e9de2b4d6252/Physlib.lean) is a starting point. Compare real transpose and complex adjoint conventions before transferring occupation operators.

The accompanying Apache license applies to donor excerpts. This research note was prepared with AI assistance. See the [revision ledger](revisions.txt) for destination and dependency snapshots.
