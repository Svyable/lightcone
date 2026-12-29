# Verify the partner-cover certificate

[Design #1980](https://github.com/matheconlib/matheconlib/issues/1980) · [Draft #1982](https://github.com/matheconlib/matheconlib/pull/1982)

Run `bash verify.sh` with Lean 4.36.0 and Git. The script checks the revision file against the actual checkout, builds the matching prerequisites, treats warnings as errors on both new modules, runs independent module replays and checks all 16 names against the standard axiom list. The upstream PR workflow also checks integration with main. An existing warning in Choice.Induced can appear while building prerequisites.

In the three-by-two example the old assignment count is 27. The preference graph has one edge. Reporter 0 covers it and returns a certified bound of two. Reporting men 0 and 2 also returns two, since man 2 has no mutually acceptable partners. Reporting only man 2 returns none and the two stable outcomes give that reporter identical assignments.

The procedure checks a supplied cover. It does not search over stable outcomes. No claim of minimality is needed. Source attribution and model assumptions appear in the upstream module. AI-assisted.

## Which cover is best?

[BestCover.lean](BestCover.lean) proves optimality for any monotone cost on a finite set of reporters. For an uncovered edge at least one endpoint is required. Compare the optimal completions after inserting each endpoint. At the empty edge list, monotonicity proves there is no benefit from adding further reporters. Repeated edges and arbitrary initial reporters are allowed. The resulting search is exponential in the worst case.

The native market application takes any list containing every man. It constructs edges from mutual acceptability only. It proves that the chosen reporters include every required reporter, cover all edges and minimize the product among all such covers. MEL's executable checker accepts the result, so the count of stable matchings is at most this minimum. There is no assertion of a smallest distinguishing set among all encodings.

[Star.lean](Star.lean) gives a three-by-two market. One center reporter certifies two, two leaves certify one and no reporters fail the graph test. Lean proves the algorithm chooses the leaves and exactly one stable outcome exists. It uses MEL existence without computing a matching. [Snowball](https://github.com/Svyable/snowball/blob/053a05b277d6b10a97393b65814b1aa767935a5a/references/partner-optimization.md) includes an independent Python implementation with a different tie policy.

The search modules stay in Lightcone to keep the upstream interface focused. The verification script separately replays both and audits 21 names. All four Lean modules use Apache-2.0 terms as in the MEL checkout.
