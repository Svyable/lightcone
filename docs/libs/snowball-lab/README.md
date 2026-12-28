# Snowball Lab

A static, local-in-browser toy experiment in scarce reviews and the reuse of shared foundations. It is **not** a ranking of people, actual projects, theorem merit, or scientific impact. No backend, telemetry, personal inputs, account access, or package install. The visualization uses SVG; its full state is also available in an accessible artifact table and an ordered review ledger.

## Run

From this directory:

    python3 -m http.server 8080

Open the local index at http://localhost:8080/. The fetch of sample.json requires an HTTP server (GitHub Pages provides this); opening the HTML directly from a filesystem is not supported. All graph inputs are in sample.json.

    node engine.test.mjs
    node lab.test.mjs

The second check runs the actual page module against a dependency-free DOM smoke harness. It verifies event handlers, generated graph/table/ledger, policy selection, scenario switching, reset, the budget slider, and the +1 button. It does not emulate CSS or a full browser.

## Exact model and controls

An artifact is accepted after one successful review and only after all its prerequisite artifacts are accepted. Request aliases have the same known artifact identifier. Accepted artifacts remain accepted. Cycles, missing prerequisites and invalid request queues are rejected. Every review attempt costs one slot; scheduling/dedup have no modeled cost. A blocked FIFO request moves to the queue end, and a FIFO request for an already accepted artifact consumes a slot (no new artifact). All policies stop once all distinct artifacts have been accepted, so unneeded budget remains unused. Both graph-aware schedulers deduplicate known aliases for free and consider only ready artifacts. Breadth-first orders them by smallest depth, while dependency-aware orders them by largest number of distinct pending descendants; both break ties by first arrival. These are explicit deterministic heuristics, not an optimization theorem.

Exact synthetic shared graph with eight review slots:

| Policy | Accepted | Completed graph leaves | Accepted dependency edges | Blocked attempts |
|---|---:|---:|---:|---:|
| Arrival queue | 0 | 0 | 0 | 8 |
| Breadth-first | 8 | 1 | 5 | 0 |
| Dependency-aware | 8 | 0 | 6 | 0 |

The last two policies accept the same number of unique artifacts but trade off finished endpoints and reuse links. There is no automatic winner. The independent-proof scenario is a negative control: identical ordering under breadth and reach. The engine does not estimate actual review time saved or detect semantic proof equivalence.

The real case panel is explicitly separate from the simulation. It reproduces three distinct-downstream counts (12,9,9; union 27) from the published [selected snapshot](https://github.com/Svyable/snowball/blob/90f02872a8b5efb2bec7067117cdf9596affb210/examples/dependency-pilot.json) and links to its method. Those historical counts are not evidence of current readiness.

## Verification

- Node 24.24.0: 186 policy/budget traces, accounting invariants, exact control values, DAG/cycle/malformed-input checks passed.
- The dependency-free page interaction harness and HTML parser / relative asset presence checks passed. A loopback HTTP server returned 200 with expected MIME types for page, CSS, both modules and JSON.
- The workspace's installed Chromium wrapper lacks its actual browser binary and the Playwright browser executables are absent. No visual browser rendering, accessibility-tool scan, or mobile screenshot was performed. Browser review before public deployment remains a useful gate.
- The candidate is isolated under docs/libs/snowball-lab/; no global navigation or workflow changes.
