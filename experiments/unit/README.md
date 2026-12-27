# Optional Unit snapshot experiment

Samuel Timbó's [Unit source](https://github.com/samuelmtimbo/unit/tree/37f91b3f97ef74cb0192d1985ca06354dea21e4b), MIT, package `@_unit/unit@1.0.170`, Node >=22.22.2. The bundle uses the TextBox unit ID from the pinned [HelloWorld spec](https://github.com/samuelmtimbo/unit/blob/37f91b3f97ef74cb0192d1985ca06354dea21e4b/src/system/platform/core/component/HelloWorld/spec.json). It is generated from the canonical ledger's latest event state: title, actual theorem labels and local/draft statuses. The portable `.unit` file is a read-only snapshot, not the interactive time machine.

```sh
node experiments/unit/generate.mjs
npm install --no-save --package-lock=false @_unit/unit@1.0.170
mkdir -p experiments/unit/dist
npx --no-install unit build experiments/unit/lightcone.unit -o experiments/unit/dist
cp experiments/unit/runtime.html experiments/unit/dist/index.html
node scripts/serve.mjs
```

Then visit `http://127.0.0.1:4173/experiments/unit/dist/`. The dedicated **Optional Unit interoperability experiment** workflow pins package version, runs the actual documented build and tests generated browser output. A checked-in fixture by itself is not evidence that Unit build or runtime worked. The core static view works independently. No generated distribution or npm dependencies are committed.
