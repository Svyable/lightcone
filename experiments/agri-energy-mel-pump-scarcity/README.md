# Joint irrigation water and energy scarcity certificate

Optional native AgriLib × EnergyLib × MathEconLib experiment. No core dependency changes. Fixed pump density/gravity/head/efficiency; rate (k_i) is calculated with AgriLib's `pumpEnergy` and EnergyLib's `joulesToKwh`. Assume physically positive parameters, consistent units, nonnegative irrigation need, nonnegative water and energy budgets, and positive externally calibrated quadratic shortage penalties. No engineering design, empirically calibrated agronomy, market-equilibrium or investment advice.

For delivered volume `x_i`, cap `n_i`, energy rate `k_i`, positive weight `η_i`, define the native MEL quadratic cost of unmet needs `L(x)=Σ_i η_i(n_i−x_i)²`. Feasible means `0 ≤ x_i ≤ n_i`, `Σ_i x_i ≤ W`, `Σ_i k_i x_i ≤ E`. Given nonnegative prices `p,q`, the candidate is `x*_i=max(0,n_i−(p+q k_i)/(2η_i))`. **Check both budgets and complementary slackness separately**: `p(W−Σ_i x*_i)=q(E−Σ_i k_i x*_i)=0`. The experiment certifies supplied prices; it does not prove arbitrary multiplier existence.

With these checks satisfied, Lean proves the quantitative gap
```
L(y) - L(x*) >= sum_i η_i (y_i - x*_i)^2
               + p (W - sum_i y_i) + q (E - sum_i k_i y_i)
```
for every feasible comparison plan (y). Positive weights give uniqueness. Changing the budgets to (W',E') permits improvement no greater than (p(W'-W)+q(E'-E)). This is a supporting bound, not an assertion of finite linear welfare changes.

Example: dimensionally illustrative exact rates (1,2), needs (4,5), penalties (1,1), water cap 4, electrical cap 6. Prices (2,2) certify delivery (2,2) attains the unique optimum. Delivery (0,4) meets the water cap but requires 8 kWh; ignoring electricity can make a plan infeasible. The numerical pump parameters were chosen for arithmetic, not proposed equipment values.

## Verification

See `verification.json`. Locally compiled warning-fatal with exact Lean 4.36.0 and shared Mathlib cache; 21/21 named declarations use only standard axioms; independent target kernel replay passed. No hosted CI, broad full-dependency replay or fresh Lake clone/build is claimed. The optional package pins native sources; run `lake update`, `lake build PumpScarcityBridge`, `lake env lean Audit.lean` from this directory to independently reproduce with Lake.

Native economic API: [QuadraticKnapsack](https://github.com/matheconlib/matheconlib/blob/c4b8d5674cfe2186e4783210e0c020e6f38fd546/MathEconLib/ForMathlib/Optimization/QuadraticKnapsack.lean), including its Brucker (1984) and Almgren–Chriss (2001) references. MEL's [#1635](https://github.com/matheconlib/matheconlib/pull/1635) addresses a single resource irrigation budget; this experiment is a distinct two-resource supporting certificate. No novelty claim. Code 0BSD; original prose CC0; dependency licenses remain their own. AI-assisted.
