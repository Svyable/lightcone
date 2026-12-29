# Counting stable matchings by cutting cycles

A registrar can request complete partner reports from men in $S$ and yes/no
answers about the pairs in $Q$. Form the bipartite graph of mutually acceptable
pairs using preferences alone. Delete the edges incident to $S$ and the pairs in
$Q$. If the residual graph is a forest, the answers identify the stable matching.

For a finite strict one-to-one MEL marriage market with outside options, write
$A_i$ for the mutually acceptable partners of man $i$. Then

$$
|\mathrm{Stable}| \le
\left(\prod_{i\in S}\max(1,|A_i|)\right) 2^{|Q|}.
$$

An empty reporting set proves uniqueness when the original graph is a forest,
using MEL existence. Any vertex cover of the men's conflict graph leaves each
woman with at most one neighbor, which is a special case of the forest test.

## Why the certificate works

Orient edges unique to the first outcome from men to women, and those unique
to the second from women to men. Lone Wolf fixes participation on each side,
so every arrival has a departure. Agreement puts all arrows in the residual
graph. Choosing one outgoing arrow per active vertex gives distinct undirected
edges because the orientation is asymmetric. A nonempty induced forest has
strictly fewer edges than vertices. This proves equality without searching
the stable lattice or choosing a stable reference outcome.

In Forest.lean, use checksForest with two finite sets and a rank function.
Each vertex may have at most one neighbor of equal or higher rank. A cycle
would violate this at its lowest vertex. Use forest_of_check, then
StableMatching.eq_of_forest or StableMatching.card_le_forest.
The checker uses only the input market and certificate. Its direct triple
test is cubic in the number of vertices with constant-time adjacency and rank.
The count theorem bounds information capacity. It makes no optimality claim
for a fixed preference profile.

## Two regression markets

* In MEL's two-by-two square a single diagonal query leaves a path. The two
  existing stable outcomes disagree there. The count is exactly two.
* On the path with menus $\{0,1\}$ and $\{1,2\}$ both men compete for woman 1.
  Every valid cover costs at least two and a singleton costs two. The forest
  test gives exactly one stable outcome with zero reports.

## Reproduction and credit

Run `bash experiments/partner-forest/verify.sh` with Lean 4.36.0, Lake, Git
and Python 3. The script verifies the MEL and Mathlib revisions, compiles
both files with warnings fatal, replays each with leanchecker and checks
the named axiom lists. The rank and market tests use kernel reduction.

Independent extension of [Lightcone #35](https://github.com/Svyable/lightcone/pull/35)
and [MEL #1982](https://github.com/matheconlib/MathEconLib/pull/1982).
The dependency is a [pinned fork commit](https://github.com/Svyable/MathEconLib/tree/0d41bca0eedc1e65165af5bd169c0321403a8408).
Credit to Scott Duke Kominers, Georges Khater and MEL contributors for the
matching infrastructure, counting results and distributive example, and to
Mathlib's SimpleGraph authors for the forest edge bound. Apache 2.0.
