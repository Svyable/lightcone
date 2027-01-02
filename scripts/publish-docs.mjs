// Build a deterministic, allowlisted Pages mirror from the existing public sources.
// The mirror is generated; edit canonical root files or docs/libs, not generated copies.
// Never copy incidental workspace files, credentials, build caches, or arbitrary untracked data.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repository = new URL('../', import.meta.url);
const files = [
  ".nojekyll",
  "AGENT-GUIDE.md",
  "DOT-SCOUT-EXAMPLE.md",
  "LICENSE",
  "README.md",
  "app.mjs",
  "model.mjs",
  "index.html",
  "assets/lightcone-social-v1.jpg",
  "style.css",
  "lightcone.json",
  "data/ledger.json",
  "data/starter.json",
  "schema/ledger.d.ts",
  "schema/lightcone.schema.json",
  "elements/index.html",
  "elements/app.js",
  "elements/catalog.json",
  "elements/style.css",
  "experiments/unit/README.md",
  "experiments/unit/lightcone.unit",
  "experiments/unit/runtime.html"
];
const check = process.argv.includes('--check');
const outIndex = process.argv.indexOf('--out');
if (outIndex >= 0 && !process.argv[outIndex+1]) throw Error('--out requires a destination');
// A separate artifact destination includes only these authored docs and the public allowlist.
const output = outIndex >= 0
 ? pathToFileURL(resolve(process.argv[outIndex+1])+sep)
 : new URL('docs/', repository);
const authored = ['libs/index.html','libs/ecosystem.css','libs/ecosystem.mjs','libs/field/index.html','libs/field/field.css','libs/field/field.mjs','elements/molecules/index.html','elements/molecules/molecules.json','elements/molecules/registry.css','elements/molecules/registry.mjs','elements/molecules/upstream.html','elements/molecules/upstream.json','elements/molecules/upstream.mjs','libs/gameboard/index.html','libs/gameboard/board.css','libs/gameboard/board.mjs','libs/gameboard/score.mjs','libs/gameboard/records.json','libs/gameboard/badge.svg'];
authored.push("libs/discovery/atlas.css","libs/discovery/atlas.mjs","libs/discovery/index.html","libs/discovery/methods.json","libs/snowball-lab/engine.mjs","libs/snowball-lab/index.html","libs/snowball-lab/lab.css","libs/snowball-lab/lab.mjs","libs/snowball-lab/sample.json");
authored.push('libs/milestones/index.html','libs/milestones/milestones.json','libs/milestones/milestones.mjs');
authored.push('libs/field/SurplusDesk.html');
authored.push('libs/field/FarmLink.html');
authored.push('libs/field/SiloDesk.html');
authored.push('libs/field/RoadAlert.html');
authored.push('libs/field/TailRiskDesk.html');
authored.push('elements/inventory/index.html','elements/inventory/inventory.css','elements/inventory/app.mjs','elements/inventory/inventory.mjs','elements/inventory/catalog.json');
authored.push('elements/cohort/index.html','elements/cohort/cohort.css','elements/cohort/cohort.mjs','elements/cohort/app.mjs','elements/cohort/cohort.json');
authored.push('libs/contribute/index.html');
authored.push('libs/lookup/index.html','libs/lookup/app.mjs','libs/lookup/core.mjs','libs/lookup/contract.json','libs/lookup/README.md');
authored.push('elements/chemistry/index.html','elements/chemistry/chemistry.css','elements/chemistry/registry.mjs','elements/chemistry/chemistry.json');
authored.push('elements/portfolio/index.html','elements/portfolio/portfolio.css','elements/portfolio/portfolio.mjs','elements/portfolio/app.mjs','elements/portfolio/portfolio.json');
const separate = outIndex >= 0;
const publication = [...files,...(separate?authored:[])];
for (const name of publication) {
 let expected = await readFile(new URL(authored.includes(name)?'docs/'+name:name, repository));
 // The repository root index has an explicit source-relative navigation anchor.
 // On Pages /docs is the publishing root, so its relative route is /libs/.
 if (name === 'index.html') {
   const html = expected.toString('utf8');
   if (!html.includes('href="./docs/libs/"')) throw Error('Missing ecosystem source navigation');
   expected = Buffer.from(html.replace('href="./docs/libs/"','href="./libs/"'));
 }
 const dest = new URL(name, output);
 if (check) {
   const actual = await readFile(dest);
   if (!actual.equals(expected)) throw Error('Stale Pages mirror: '+name+'; run node scripts/publish-docs.mjs');
 } else {
   await mkdir(dirname(fileURLToPath(dest)),{recursive:true});
   await writeFile(dest,expected);
 }
}
console.log((check?'Checked ':'Generated ')+publication.length+' allowlisted Pages files');
