# URL-first lookup and source-pinned braid gate

No duplicate crawler. The [lookup page](index.html) routes to each library's actual current user interface and the existing LibLib search. Its canonical URL contract is:

`https://svyable.github.io/lightcone/libs/lookup/?repo=Svyable%2FAgriLib&q=ReportCredit`

Optional `kind=projects|modules|declarations` (default declarations). The `repo` is an owner/repository slug, not a display name; recognized slugs are normalized to the audited canonical spelling. External slugs go directly to the existing index but no coverage is claimed. AgriLib and WaveLib native catalogs read `q`; WaveLib #36 has a successful post-merge Pages deployment, with deployed catalog code matched to the exact source. Other native catalogs remain manual or anchor-only. The Snowball Pages route returned a live 404; we link its existing repository instead.

For broad discovery, the optional [Universal Lookup](https://svyable.github.io/LibLib/lookup/?q=ReportCredit) link uses only `q` (never repository or result-kind filters). Keep `/search/` as the canonical scoped Lean search. Universal Lookup refers to deployed LibLib #66, not later pending deployment changes.

The [contract](contract.json) records eight audited routes and the separate Universal Lookup source pin, each with canonical owner, inspected source commit and path, and live observational state. The commits pin the reviewed implementation files, not actual deployment revisions. Site maintainers can add URL-prefill support later by explicitly implementing and testing the query parameter in their local catalog; update the route record only after checking behavior. This page neither crawls nor imports an unverified upstream API, and the global index doesn't guarantee completeness.

## Braid record shape

```json
{"donor":{"repo":"owner/repo","commit":"40-character exact Git SHA","path":"Library/Module.lean","declaration":"Namespace.name","status":"merged"},
"verification":{"status":"success","testedCommit":"same donor SHA","receipt":"https://github.com/owner/repo/actions/runs/123"},
"consumer":{"repo":"owner/consumer","commit":"40-character exact consumer SHA","status":"proposed","lockRepo":"owner/repo","lockCommit":"same donor SHA","verificationStatus":"success","testedCommit":"same consumer SHA","receipt":"https://github.com/owner/consumer/actions/runs/456"}}
```

A syntactically complete record passes only to **ready for source review**. The assessor cannot confirm that a user-provided assertion is true. Review the actual source, declaration and dependency lock, check that the donor PR merged at the pinned revision, recheck exact-head CI and proof-integrity, named axiom audit, and independent kernel replay. Compare the actual consumer statement and name and check that the import resolves the intended declaration. Draft/proposed donor, missing exact pins, mismatch, stale/absent receipt, or failed CI result returns reference-only. A proposed consumer can still be reviewed, never counted as independent adoption. Do not auto-merge or claim successful adoption here.

Run: `node docs/libs/lookup/check.mjs` (no packages or network needed). It checks URL encoding, route mode, canonical owner normalization and negative braid records. It does not run Lean; exact proof replay is required before any braid is accepted.

To reuse: link the canonical route directly, or import `core.mjs` in an independently reviewed consumer. No crawler or cross-library runtime dependency required.
