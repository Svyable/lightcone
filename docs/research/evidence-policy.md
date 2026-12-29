# When one issuer backs both endpoints

[LibLib's irrigation fixture](https://github.com/Svyable/LibLib/blob/f348bc6c5d80c2e411ba8eba0bd98b8c422abb0d/LibLibTest/Irrigation.lean) records a Lightcone pump theorem using an EnergyLib storage theorem. Both bundles cite the same reporting issuer. Check the pair as required endpoints. Losing that issuer removes both bundles in the fixture. The proof describes the ledger, and says nothing about physical independence or the truth of either theorem.

[Policy source](https://github.com/Svyable/LibLib/blob/f348bc6c5d80c2e411ba8eba0bd98b8c422abb0d/LibLib/Policy.lean) · [Regression](https://github.com/Svyable/LibLib/blob/f348bc6c5d80c2e411ba8eba0bd98b8c422abb0d/LibLibTest/Policy.lean) · [Exact revision workflow](https://github.com/Svyable/LibLib/actions/runs/52554061512)

| Decision | Lost issuers allowed | Can the evidence gate fail? |
|---|---:|---|
| Both irrigation endpoints required | 0 | No |
| Both irrigation endpoints required | 1 | Yes |
| Synthetic fallback pair | 2 | No |
| Synthetic fallback pair | 3 | Yes |

In the synthetic test the build sets are {a,b} and {c,d}. Both audits and both replays use {x,y,z}. Removing x,y,z breaks both alternatives more cheaply than removing a,b,c,d. The irrigation endpoints themselves serve different roles.

For a new evidence map, record the grouping rule, policy, exact artifacts and loss witness alongside the run. Preserve required edges even if two repositories share a maintainer. Keep the [donor union bound](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/Combinatorics/CardBound.lean#L18) as context. The proof dependency is LibLib.FailureDomains. Check with Lean 4.36.0 and `bash checks/verify.sh` in LibLib. No ledger promotions or site deployment are implied.

Prepared with OpenAI Codex assistance.
