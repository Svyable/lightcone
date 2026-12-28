# Three-library storage and choice client

AgriLib, EnergyLib and MathEconLib use the same Lean 4.36.0 and Mathlib fc4f59e577feb1a4956671bc04ac18aaaf8cd842 for this experiment. Neither core library is given an extra dependency. After the AgriLib build, run from the checkout containing this file

    bash experiments/grain-energy/check.sh /path/to/AgriLib /path/to/EnergyLib /path/to/matheconlib

Use AgriLib 27e9905a18c877525909758c6b274d73a4e52d71, EnergyLib 2a9d3baf3992b0c65e7da6bd99c981af9da23f7c and Svyable/matheconlib 37b008f83bc74df33533d00c65cea3b70a679d23. The EnergyLib branch narrows the public Mathlib tactic imports of PrefixCapacity on the spill research branch. Its proofs are unchanged. This check builds only the listed donor modules and clients into a temporary directory. It does not test other consumers of those public imports or resolve a joint Lake workspace.

GrainEnergy reuses the previous fixed-schedule adapter. SpillChoice imports the actual optional-spill and preference modules. Values on the energy side are signed stored kWh above zero reserve, with full retention and no power limits. A positive change becomes a receipt and a negative change a mandatory withdrawal. Any feasible battery path has an AgriLib removal witness. The converse uses the clipped path, since arbitrary disposal of existing stock is more permissive than spilling incoming power. The exact minimum capacity equals maximum chronological drawdown. Greedy spill sums to the minimum physical removal. economic_choice selects an energy optimum under nonnegative charges. grain_choice handles profitable sales under the broader grain rules. It does not authorize selling arbitrary stored battery energy.

The offline example is in docs/libs/field/SurplusDesk.html. Run python surplus_test.py from that directory with SciPy, Playwright and chromium on PATH. The browser and its inputs are outside Lean. OpenAI Codex authored the client and tests.
