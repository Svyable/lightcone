# Impact Arcade — a contributor gameboard

The public example is a manually curated snapshot of a few real, source-linked Svyable receipts. It is not a lifetime total or a comparison against other contributors. Anyone can start from the local preview or submit public evidence through the project's ordinary contribution process. No OAuth, API token, private data, organization permission, cookie or tracking is required.

## Two distinct signals

**Contribution stars** use the previously requested Svyable weighted rubric: significance 25%, depth 15%, formalization 15%, originality 10%, rigor 15%, leverage 10%, adoption 10%. Reviewers may supply 0–5 in each dimension with an explanation and an exact evidence link. The page's calculator is hypothetical; unknown axes give a range and coverage, never a completed rank. The original rubric is an evaluative judgment per piece of work, not scientific worth or an evaluation of a person's character. Beauty can be a separate optional finding, not proof evidence.

**Achievement tracks** use a separate deliberately simple version-1 game rule: verified proof (3), useful evidence-linked review (3), independently authored source reuse (5), accepted repair (2), own-repo landing (1), external merge (4). Confirmed status requires a publicly inspectable artifact and specific receipt. Questions and draft PRs earn zero impact points until an outcome is checked; an independently confirmed falsifier can count as a proof. Capping the actor/artifact/achievement kind and canonical primary evidence link guards common duplicate-credit patterns. Reuse requires a distinct consumer; source use and upstream merge are separate outcomes. No points for stars, followers, raw commits, spurious forks, repeated comments, self-approval, or submissions merely awaiting verification. A repo may change the game weights through an openly versioned decision, never silently rewrite historical scores.

- First timer: start with a question or a first recorded artifact.
- Contributor: at least one verified proof, repair or landing.
- Reviewer: substantive evidence-linked review, not merely an approval emoji.
- Collaborator: independently authored source reuse with attribution.
- Steward: verified proof, review and reuse spanning at least three distinct artifacts. This is a game milestone, not a grant of project authority.
- Maintainer/admin: project-confirmed permissions and roles only, never inferred from score.

The display ranks only peers in the *same curated coverage set*. A partial profile is not a score of zero; a user-provided JSON preview can be played with locally but is not publicly verified or signed. A public badge links to the board, not a credential. The export is plainly a snapshot/preview. For trustworthy attribution, the full source and receipts must be visible, correction/retraction allowed, and a human accepts any disputed record. Don't rank people without comparable evidence, make automatic trust or hiring decisions, or use this to pressure reviewers.

## Evidence shape

`records.json` carries v1 records with id, canonical artifact, actor public GitHub login, category, status, immutable source revision where applicable, date, concise scope, and public evidence URL(s). `consumer` is required for confirmed reuse. Keep project-confirmed roles separately sourced. Suggested GitHub issue/PR labels (optional, only with project consent): `impact:proof`, `impact:review`, `impact:reuse`, `impact:repair`, `status:candidate`, `status:verified`. Labels signal category, not proof evidence. No repo labels are automatically created or assigned by this static app.

Run `node --test docs/libs/gameboard/score.test.mjs`. The existing Lightcone browser/Pages validation checks the actual entrypoint and mobile width. The board is a static optional presentation; no changes to the core Lightcone graph/evidence schema.
