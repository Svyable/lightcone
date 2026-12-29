# Verify the partner-cover certificate

[Design #1980](https://github.com/matheconlib/matheconlib/issues/1980) · [Draft #1982](https://github.com/matheconlib/matheconlib/pull/1982)

Run `bash verify.sh` with Lean 4.36.0 and Git. The script checks the revision file against the actual checkout, builds the matching prerequisites, treats warnings as errors on both new modules, runs independent module replays and checks all 16 names against the standard axiom list. The upstream PR workflow also checks integration with main. An existing warning in Choice.Induced can appear while building prerequisites.

In the three-by-two example the old assignment count is 27. The preference graph has one edge. Reporter 0 covers it and returns a certified bound of two. Reporting men 0 and 2 also returns two, since man 2 has no mutually acceptable partners. Reporting only man 2 returns none and the two stable outcomes give that reporter identical assignments.

The procedure checks a supplied cover. It does not search over stable outcomes. No claim of minimality is needed. Source attribution and model assumptions appear in the upstream module. AI-assisted.
