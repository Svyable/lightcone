# Lightcone

**See what a research result depends on, what evidence supports it, and who can use it next.**

Lightcone is an open evidence map for formal mathematics. It links claims to exact sources and
verification receipts, and it hosts working calculators built on verified models. Everything is
a static page. You need no account and no Lean.

| Explore | What you will find |
| --- | --- |
| [Field Desk](https://svyable.github.io/lightcone/libs/field/) | Calculators for practitioners, with stated units and limits |
| [Library hub](https://svyable.github.io/lightcone/libs/) | AgriLib, WaveLib, EnergyLib and how they connect |
| [Economic Elements](https://svyable.github.io/lightcone/elements/) | A map of MathEconLib modules and candidate pairings |
| [Evidence viewer](https://svyable.github.io/lightcone/) | A dated claim graph for work on Erdős #650 |
| [Contribute](https://svyable.github.io/lightcone/libs/contribute/) | Tasks for people with and without Lean |

[Run locally](#run-locally) · [Use it for your own research](#use-it-for-your-own-research) · [Contributing](CONTRIBUTING.md)

The first fixture records the evolution of the Erdős #650 work: an archival threshold theorem,
an abstract sharp bound, an actual-window transport and a CRT attaining witness. The shorter
structural proof is explicitly still a target.

## Run locally

Node 22.22.2 or newer:

```sh
node scripts/serve.mjs
# http://127.0.0.1:4173/
node --test tests/model.test.mjs
```

No packages, accounts, server state or CDN needed for the viewer. The server above is just a local static preview. Canonical files stay at their original root paths for public GitHub source links; custom hub files are authored directly in `docs/libs/`. The Pages workflow generates a fresh, allowlisted site artifact from each main revision, including canonical source changes that did not edit docs. It does not commit generated output or recurse on bot pushes. The checked-in mirror is retained for legacy branch-based publishing until the Actions deployment is enabled and verified. For a local preview, run `node scripts/publish-docs.mjs` and `LIGHTCONE_PUBLIC_ROOT=docs node scripts/serve.mjs`. For an isolated publishing artifact, run `node scripts/publish-docs.mjs --out /tmp/lightcone-site` (choose an empty directory). No license is changed. The UI has a UTC event slider, dependency links, claim inspector, scenario-only next moves and an agent onboarding prompt.

## Use it for your own research

Read [lightcone.json](lightcone.json), [AGENT-GUIDE.md](AGENT-GUIDE.md), the [schema](schema/lightcone.schema.json) and [starter](data/starter.json). Fork the repo when you choose, replace `data/ledger.json` with your own validated public ledger, change the title/owner, and run the same tests. Preview an empty starter with `?data=starter`. The manifest's links are relative to the Pages path. Do not include secrets/private chats.

Snapshot receipts live in `data/ledger.json`; the event ledger, not a mutable status field, determines visible claims as of a selected time. An exact head change resets verification for that node. A PR open, successful proof, native CI, local merge, and external acceptance are different events. A local merge is never treated as external acceptance. The archived first-failure result is distinguished from the ongoing shorter Book-proof project.

The optional [Unit experiment](experiments/unit/README.md) generates a static Unit snapshot from the same data. The plain viewer never loads Unit.

## Checks

The core workflow tests same ledger/starter schema and negative controls, then runs the actual viewer in Chromium at 1400×900 and 390×844 with all non-local network requests blocked. Unit interoperability has a **separate optional workflow**; consult its actual build/runtime receipt, not this document, for success. The evidence ledger is a dated snapshot, not live GitHub polling. Bring new sources explicitly through append-only records with validation and review.

No historical novelty or priority conclusion is implied by this dashboard.

## Reuse terms

Lightcone Studio’s own code, documentation, schema and starter are available under the [MIT License](LICENSE). Keep the copyright and permission notice with copies or substantial portions. Linked third-party research, repositories and tools retain their own licenses and attribution; this license does not grant additional rights to those materials.

## Execute the forward moves

The companion [Snowball skill](https://github.com/Svyable/snowball) helps turn verified dependencies into useful upstream contributions: mention triage, mathematical attacks, matched proof-search experiments, exact-head verification and real downstream consumers. Lightcone remains the public evidence graph; Snowball is the workflow, not a new source of proof status.

## Try a public cold-start example

[Dot scout example](DOT-SCOUT-EXAMPLE.md) shows how to reproduce a source-to-client transfer, distinguish independent adoption from a same-project proof, and reject stale-head or duplicate alerts. It also identifies concrete improvements to the v1 evidence model. See the [portable Dot research setup](https://github.com/Svyable/snowball/blob/main/DOT-RESEARCH-SETUP.md) for copyable prompts.

## Lib ecosystem

[The Lib ecosystem hub](https://svyable.github.io/lightcone/libs/) maps the public AgriLib, WaveLib and EnergyLib sites, their actual Mathlib declarations, and explicitly proposed integration paths. It links live verification and distinguishes source inventory, named proof receipts and open contributor tasks. The [kernel-seeded catalog tactic](https://github.com/Svyable/snowball/blob/7c68d4b4a0b72c6a6a7de69f49aa5863f9493b00/references/kernel-seeded-catalogs.md) turns compiled interfaces into a coherent community proof backlog, subject to semantic self-review and exact evidence.

## Economic Elements

[Interactive economic elements and molecule lab](elements/) is an independent static prototype for MathEconLib. It refreshes actual public module imports from MEL's pinned main revision and the project's native generated signature index, with source-identifiable offline snapshots. It separates native modules, proposal links, and candidate research pairs. No proprietary data or credentials are required. The live page is published at `https://svyable.github.io/lightcone/elements/` after Pages deploys this branch to main.

## Interactive discovery

[Discovery Atlas](https://svyable.github.io/lightcone/libs/discovery/) combines source-linked tactics into a portable agent recipe. [Snowball Lab](https://svyable.github.io/lightcone/libs/snowball-lab/) compares review scheduling in a toy dependency graph. Real PR snapshot and simulated results are labeled separately. [LibLib](https://github.com/Svyable/LibLib) is the federated public merged-PR index.

## Impact Arcade — contributor gameboard

[![Lightcone Impact · evidence first](https://svyable.github.io/lightcone/libs/gameboard/badge.svg)](https://svyable.github.io/lightcone/libs/gameboard/)

[Open the achievement gameboard](https://svyable.github.io/lightcone/libs/gameboard/) · [Scoring rules and evidence format](docs/libs/gameboard/README.md). A small public source-linked example, reviewer star calculator using the historical seven-axis rubric, contribution badges and local-only profile preview. No rankings of non-opted-in contributors or automatic authority based on points.
