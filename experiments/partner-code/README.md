# How many partners must a stable matching report?

In a finite marriage market retain a set S of men. Suppose every woman has at most one possible omitted partner across **all** stable matchings. A list of retained partners, including outside options, identifies the full outcome. For any valid menus Aᵢ,

$$|\mathrm{Stable}| \le \prod_{i\in S}|A_i|.$$

For each woman, Lone Wolf fixes whether she is matched. The record identifies any retained partner. Otherwise the hypothesis singles out her omitted partner. This reconstructs the inverse partial equivalence. Applying the product bound now costs no factor for omitted men. In particular any one man can be erased. A default woman encodes the outside option because each man's matched status is also fixed. For nonempty sides of sizes m and w this gives

$$|\mathrm{Stable}| \le w^{m-1}.$$

The [existing count](https://github.com/matheconlib/matheconlib/blob/8532720f9c94542cc0f921f96a712f0512816049/MathEconLib/Matching/Classical/Marriage/CountingBounds.lean) gives (w+1)^m. In Georges Khater's two-by-two market the old bound is 9, the new bound is 2 and precisely two outcomes occur. Both leave the same empty record after erasing both men. This refutes replacing the cross-outcome condition by ordinary within-outcome matching feasibility. No claim of global tightness for general m,w or of priority.

[PartnerCode.lean](PartnerCode.lean) gives the three native theorems. [Sharp.lean](Sharp.lean) supplies both controls. Run `bash verify.sh` with Lean 4.36.0 and Git. It checks out MEL 8532720 in a temporary directory and builds just the prerequisites. New modules are warning-fatal. Imported Choice.Induced can emit an existing reducibility warning. The application uses the actual matching API, with no GLn import. Independent Apache-2.0 refinement inspired by [CardLE.of_fibers and CardLE.pi](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/Combinatorics/CardBound.lean), combined with MEL's LoneWolf. Credit to Georges Khater and the MathEconLib preference and matching contributors. AI-assisted research experiment. No upstream adoption implied.

Next test whether a computable graph from acceptable partners yields a useful vertex cover S without enumerating stable outcomes.
