# How many extra fault sensors do we need?

For a nonempty finite collection $A$ of binary fault patterns, assume $x\\triangle y\\triangle z\\in A$ whenever $x,y,z\\in A$. A fixed background fault is allowed. A probe reads one coordinate without noise. Let $I$ be installed sites and $P$ accessible candidates. Require that $I\\cup P$ already separates every pair. Pick **any** reference $x\\in A$ and form its cell $C_x=\\{y\\in A:y\\cap I=x\\cap I\\}$.

$$
\\min_{Q\\subseteq P:\\ I\\cup Q\\text{ separates }A}|Q|=\\log_2 |C_x|.
$$

The same $Q$ works for all readings. Even unrestricted extra sites cannot improve its count. Lean states the integer equality as a power, avoiding logarithm conventions. This is an existence certificate for minimum count. Prices, noise, adaptivity and an efficient synthesis algorithm are outside the model.

**Example.** Three channels with even parity admit 000, 011, 101 and 110. Installing channel one leaves two patterns per reading. Monitoring either remaining channel resolves all four. For 000, 100, 010 and 001, the cell at first-channel reading 1 is already a singleton. Optimizing there would prescribe zero additions, yet both remaining sites are needed. Ternary closure fails. With no installed sites all three are necessary as proved in `single_fault`.

**Argument.** Split on a varying available coordinate. Translation by the difference of two patterns across the split injects the zero half into the one half. Recurse on the smaller half. Translation carries any collision on the other half back to it. Counting possible binary readouts forces equality. For the retrofit, any ambiguous pair can be translated into the reference cell by taking its XOR difference with the reference. This proves the global criterion using just one cell.

| Result | Source |
|---|---|
| Capacity, restricted optimum | [Probe.lean](Probe.lean) |
| Single-cell criterion, retrofit, falsifier | [Retrofit.lean](Retrofit.lean) |
| Eight public declarations | [Audit.lean](Audit.lean) |

Adaptation of the halving step from [constantterm/gln](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/ForMathlib/Combinatorics/SymmDiffClosed.lean#L6-L23), Apache-2.0. The original gives a hitting set for a binary-XOR-closed family. This experiment formalizes the affine information-set argument and the installed-sensor client. No priority claim or WaveLib adoption. AI-assisted with Codex. The Lean sources here use the accompanying Apache license.

Run the commands in [the scoped workflow](../../.github/workflows/probes.yml) from this directory with Lean 4.36.0. Only Mathlib and its dependencies are required.
