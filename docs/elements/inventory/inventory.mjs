// Static, pinned source inventory. This module validates the evidence graph,
// not the authenticity of GitHub, the theorem, or the original valuation.
export const statusLabels = {
  "named-theorem": "Named theorem receipt",
  "named-definition": "Named definition / type audit",
  "source-only": "Native source · no matched receipt",
  "related-source": "Editorial label · related source",
  "proposed": "Proposed only"
};
export const kindLabels = {
  definition: "Definition", type: "Type / carrier", theorem: "Theorem",
  editorial: "Editorial mechanism", "semantic-label": "Proposed semantic label"
};
const sha = /^[a-f0-9]{40}$/;
const repoRE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const ok = (condition, message) => { if (!condition) throw new Error(message); };
const nonempty = s => typeof s === "string" && s.trim().length > 0;
const safePath = p => nonempty(p) && !p.startsWith("/") &&
  !p.split("/").some(x => !x || x === "." || x === "..") && /^[\w./-]+$/.test(p);
const leanKinds = {def:"definition", abbrev:"definition", structure:"type", inductive:"type",
  theorem:"theorem", lemma:"theorem"};
function unique(items, key, label) {
  const seen = new Set();
  for (const item of items) {
    const value = key(item);
    ok(nonempty(value) && !seen.has(value), "Duplicate or missing " + label + ": " + value);
    seen.add(value);
  }
}
export function sourceSnapshot(lib,revision){return lib.revision===revision?lib:(lib.sourceSnapshots||[]).find(x=>x.revision===revision)??null}
export function expectedStatus(element, receipts) {
  const receipt = element.receipt ? receipts.get(element.receipt) : null;
  if (element.kind === "editorial") return element.source ? "related-source" : "proposed";
  if (element.kind === "semantic-label") return "proposed";
  if (!element.source) return "proposed";
  if (!receipt) return "source-only";
  return element.kind === "theorem" ? "named-theorem" : "named-definition";
}
export function validateCatalog(data) {
  ok(data && data.schemaVersion === 1, "Unknown element inventory schema");
  ok(Array.isArray(data.libraries) && Array.isArray(data.elements) && Array.isArray(data.receipts),
    "Missing inventory arrays");
  unique(data.libraries, x => x.id, "library ID");
  unique(data.elements, x => x.id, "element ID");
  unique(data.receipts, x => x.id, "receipt ID");
  const libraries = new Map(data.libraries.map(x => [x.id, x]));
  const receipts = new Map(data.receipts.map(x => [x.id, x]));
  for (const lib of data.libraries) {
    ok(lib.role===(lib.id==="LibLib"?"infrastructure":"research"), "Invalid inventory role: "+lib.id);
    ok(repoRE.test(lib.repository) && sha.test(lib.revision), "Invalid library revision: " + lib.id);
    ok(nonempty(lib.name) && nonempty(lib.sourceLicense) && nonempty(lib.dataLicense),
      "Missing library provenance: " + lib.id);
    ok(lib.files && safePath(lib.licensePath) && lib.files[lib.licensePath] === lib.licenseBlob &&
      sha.test(lib.licenseBlob), "Missing license pin: " + lib.id);
    ok(safePath(lib.umbrellaPath) && lib.files[lib.umbrellaPath] === lib.umbrellaBlob &&
      sha.test(lib.umbrellaBlob), "Missing umbrella pin: " + lib.id);
    for (const [path, blob] of Object.entries(lib.files))
      ok(safePath(path) && sha.test(blob), "Invalid file pin: " + lib.id + "/" + path);
    if(lib.sourceSnapshots){
      ok(Array.isArray(lib.sourceSnapshots),"Malformed source snapshots: "+lib.id);
      const revisions=new Set([lib.revision]);
      for(const p of lib.sourceSnapshots){
        ok(sha.test(p.revision)&&!revisions.has(p.revision)&&nonempty(p.note)&&p.files&&Object.keys(p.files).length>0,"Duplicate or malformed source snapshot: "+lib.id);revisions.add(p.revision);
        for(const [path,blob] of Object.entries(p.files))ok(safePath(path)&&sha.test(blob),"Invalid additive snapshot file pin: "+lib.id+"/"+path);
        ok(sha.test(p.files[lib.umbrellaPath])&&p.files[lib.licensePath]===lib.licenseBlob,"Additive snapshot lacks umbrella/compatible license pin: "+lib.id);
      }
    }
    if (lib.manifest) {
      ok(safePath(lib.manifest.path) && lib.files[lib.manifest.path] === lib.manifest.blob &&
        Number.isSafeInteger(lib.manifest.count) && lib.manifest.count >= 0 &&
        ["seed-task-manifest","proposed-label-manifest"].includes(lib.manifest.kind),
        "Invalid manifest pin: " + lib.id);
    }
  }
  for (const r of data.receipts) {
    ok(libraries.has(r.library) && sha.test(r.proofRevision) && sha.test(r.declaredRevision) &&
      r.status === "success" && Number.isSafeInteger(r.run) && r.run > 0,
      "Unverified or malformed receipt: " + r.id);
    if (r.job != null) ok(Number.isSafeInteger(r.job) && r.job > 0, "Invalid job ID");
    ok(r.declaredRevision === r.proofRevision || r.sourceEquivalentHead === r.proofRevision,
      "Different receipt revision without explicit source-equivalent head: " + r.id);
    ok(["definition","theorem","mixed"].includes(r.kind) && Array.isArray(r.names) &&
      r.names.every(nonempty) && r.names.length > 0, "Missing named audit: " + r.id);
    unique(r.names, x => x, "audit declaration on " + r.id);
    ok(r.files && Object.keys(r.files).length > 0, "Receipt lacks proof source pins: " + r.id);
    for (const [path, blob] of Object.entries(r.files))
      ok(safePath(path) && sha.test(blob), "Invalid receipt file pin: " + r.id);
    ok(r.dependencies && sha.test(r.dependencies.toolchainBlob) &&
      sha.test(r.dependencies.lakefileBlob) && ["lakefile.toml","lakefile.lean"].includes(r.dependencies.lakefilePath) &&
      (r.dependencies.manifestBlob === null || sha.test(r.dependencies.manifestBlob)) &&
      nonempty(r.dependencies.mode), "Receipt lacks proof dependency context: " + r.id);
    ok(Array.isArray(r.manifests) && r.manifests.length > 0, "Missing native receipt provenance: " + r.id);
    for (const m of r.manifests) {
      ok(safePath(m.path) && sha.test(m.revision) && sha.test(m.blob), "Invalid native receipt pointer");
      const snapshot=sourceSnapshot(libraries.get(r.library),m.revision);
      if(snapshot)ok(snapshot.files[m.path]===m.blob,"Stale native receipt pointer: "+r.id);
    }
  }
  const native = new Set();
  const taskIds = new Set();
  const proposalIds = new Set();
  for (const row of data.elements) {
    const lib = libraries.get(row.library);
    ok(lib && row.id.startsWith(lib.id + ":") && nonempty(row.name) && nonempty(row.family) &&
      nonempty(row.purpose) && nonempty(row.carrier) && typeof row.featured === "boolean" &&
      Object.hasOwn(kindLabels, row.kind), "Malformed element: " + row.id);
    const s = row.source;
    if (s) {
      const snapshot=sourceSnapshot(lib,s.revision);
      ok(snapshot && safePath(s.path) && s.path.endsWith(".lean") &&
        snapshot.files[s.path] === s.blob && sha.test(s.blob) && Number.isSafeInteger(s.line) && s.line > 0 &&
        s.module === s.path.slice(0,-5).replaceAll("/",".") && nonempty(s.declaration) &&
        nonempty(s.header) && leanKinds[s.leanKind],
        "Stale or invalid source pin: " + row.id);
      const leaf = s.declaration.split(".").at(-1);
      ok(s.header.includes(leaf), "Declaration not represented by source header: " + row.id);
      if (row.kind === "editorial") {
        ok(s.role === "representative", "Editorial source must be representative: " + row.id);
      } else {
        ok(s.role === "native" && leanKinds[s.leanKind] === row.kind, "Definition/theorem type mismatch: " + row.id);
        const key = lib.repository + "|" + s.declaration;
        ok(!native.has(key), "Duplicate native declaration: " + key);
        native.add(key);
      }
    }
    if (row.kind === "editorial" || row.kind === "semantic-label")
      ok(!row.receipt, "Editorial or proposed label cannot inherit a proof receipt: " + row.id);
    else ok(s != null, "Native element lacks declaration: " + row.id);
    if (row.kind === "semantic-label") ok(s === null && row.proposal, "Proposed label presented as native source: " + row.id);
    if (row.receipt) {
      const r = receipts.get(row.receipt);
      ok(r && s && r.library === row.library && r.files[s.path] === s.blob &&
        r.names.includes(s.declaration) &&
        (r.kind === "mixed" || r.kind === row.kind),
        "Stale, misattributed or unnamed proof receipt: " + row.id);
    }
    ok(Object.hasOwn(statusLabels,row.status) && row.status === expectedStatus(row, receipts),
      "Unsupported evidence claim: " + row.id);
    if (row.task) {
      ok(row.kind === "definition" && row.task.manifestPath === lib.manifest?.path &&
        lib.manifest.kind === "seed-task-manifest" && row.task.status === "open" &&
        nonempty(row.task.statement) && nonempty(row.task.id),
        "Seed definition cannot close a theorem task; record an exact theorem receipt separately: " + row.id);
      const key = lib.id + "|" + row.task.id;
      ok(!taskIds.has(key), "Duplicate task: " + key); taskIds.add(key);
    }
    if (row.proposal) {
      ok(row.kind === "semantic-label" && row.proposal.manifestPath === lib.manifest?.path &&
        lib.manifest.kind === "proposed-label-manifest" && row.proposal.status === "proposed" &&
        nonempty(row.proposal.id), "False semantic label status: " + row.id);
      const key = lib.id + "|" + row.proposal.id;
      ok(!proposalIds.has(key), "Duplicate semantic label: " + key); proposalIds.add(key);
    }
  }
  for (const lib of data.libraries) if (lib.manifest) {
    const count = data.elements.filter(e => e.library === lib.id &&
      (lib.manifest.kind === "seed-task-manifest" ? e.task : e.proposal)).length;
    ok(count === lib.manifest.count, "Manifest row count mismatch: " + lib.id);
  }
  return data;
}

export function filterElements(data, filters = {}) {
  const words = String(filters.query ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  return data.elements.filter(row => {
    if (filters.library && row.library !== filters.library) return false;
    if (filters.status && row.status !== filters.status) return false;
    if (filters.kind && row.kind !== filters.kind) return false;
    if (filters.family && row.family !== filters.family) return false;
    if (filters.featured && !row.featured) return false;
    const haystack = [row.id, row.library, row.family, row.name, row.purpose, row.carrier,
      row.source?.module, row.source?.declaration, row.task?.id, row.task?.statement,
      row.proposal?.id, row.proposal?.falsifier, row.status, statusLabels[row.status]]
      .filter(Boolean).join(" ").toLowerCase();
    return words.every(word => haystack.includes(word));
  });
}
export function summarizeResearch(data){return summarize({...data,elements:data.elements.filter(e=>data.libraries.find(l=>l.id===e.library).role==="research")})}
export function summarizeInfrastructure(data){return summarize({...data,elements:data.elements.filter(e=>data.libraries.find(l=>l.id===e.library).role==="infrastructure")})}
export function summarize(data, library = "") {
  const rows = data.elements.filter(e => !library || e.library === library);
  const count = (status) => rows.filter(e => e.status === status).length;
  return {rows:rows.length, seeds:rows.filter(e => e.task).length,
    proposedLabels:rows.filter(e => e.kind === "semantic-label").length,
    definitions:count("named-definition"), theorems:count("named-theorem"),
    nativeSourceOnly:count("source-only"), editorial:count("related-source"),
    proposed:count("proposed")};
}
export function pinnedUrl(lib, revision, path, line) {
  return "https://github.com/" + lib.repository + "/blob/" + revision + "/" + path +
    (line ? "#L" + line : "");
}
export function sourceUrl(lib, row) {
  return row.source ? pinnedUrl(lib,row.source.revision,row.source.path,row.source.line) : null;
}
export function receiptUrl(lib, receipt) {
  return "https://github.com/" + lib.repository + "/actions/runs/" + receipt.run +
    (receipt.job ? "/job/" + receipt.job : "");
}
