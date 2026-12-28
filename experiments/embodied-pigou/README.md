# Embodied Pigouvian prices

Molecule 39: native MathEconLib Pigou × Leontief. The existing held Leontief resource-price pullback (#1455) already proves the linear bill and split, so this experiment does not reimplement them. Instead, it makes the rates actual contributions to Michel Hua's native SupportingPrice problem, permitting nonlinear aggregate damage.

For a nonnegative productive input-output matrix A, nonnegative direct intensity vector g, and nonnegative final demand d, the unique exact output is Ld where L=(I−A)⁻¹. Embodied intensity r=gᵀL. The physical total gᵀLd equals the aggregate sum of final-demand-specific intensity times demand. Among nonnegative free-disposal plans covering fixed d, the exact plan minimizes emissions.

If τ supports damage D at the actual total E=gᵀLd, and each final sector maximizes its private benefit less τ r_i times its final-demand quantity on nonnegative quantities, the resulting profile maximizes total private benefit less D(E). This directly consumes native Pigou and SupportingPrice; no assumption of affine damage or claim of existence of a price-supported equilibrium. Strongly nonnegative physical premises are explicit. The exact plan is not a calibrated real economy.

An upstream-only emitter with two sectors, A=[[0,1],[0,0]], g=(1,0), d=(0,1) yields gross output (1,1), final-demand-only emissions 0 and actual total 1. Downstream final demand has direct intensity 0 and embodied rate 1. At hypothetical nonlinear D(E)=E², the direct-only damage is 0 while actual damage is 1; Lean proves the supporting slope at embodied total 1 is 2.

The fixed positive-price support result proves strict damage understatement whenever upstream emissions are strictly positive and positive slope supports D at the direct-only total. It does not imply every increasing damage function has strictly positive differences.

## Provenance and verification

- [Michel Hua's Pigou](https://github.com/matheconlib/matheconlib/blob/c4b8d5674cfe2186e4783210e0c020e6f38fd546/MathEconLib/Competition/Pigou.lean) and SupportingPrice are merged on MEL; both exact files are byte-identical in the held Leontief prerequisite.
- [Held #1455](https://github.com/matheconlib/matheconlib/pull/1455), exact `c708cc1c96c55914ae487146c8504eb01f409634`, supplies actual native LeontiefProductivity, LeontiefSavings and LeontiefCaps. It remains unmerged, so the optional combined package explicitly depends on the held fork pin, not upstream main.
- Native API citations and their references (Pigou, *The Economics of Welfare*, 1932; the Leontief modules) retain their provenance. No mathematical novelty claim.
- Exact warning-fatal local compilation, 20/20 named declaration audits standard-only, independent target-only kernel replay all passed. No fresh combined Lake resolve/build, transitive fresh replay or hosted CI asserted. See `verification.json`. The optional Lake reproduction recipe is `lake update && lake build EmbodiedPigou && lake env lean Audit.lean`.
- No donor source vendored; actual native dependency source retains its license. Original adapter 0BSD, original prose CC0. AI-assisted.
