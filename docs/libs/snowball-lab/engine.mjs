// Deterministic toy review scheduler. No network requests or personal scoring.
export const policies = [
  { id: "fifo", label: "Arrival queue", description: "Try the next submitted request; defer blocked requests, spend a slot on duplicates." },
  { id: "breadth", label: "Breadth-first", description: "Deduplicate exact artifacts; review ready work at the smallest prerequisite depth." },
  { id: "reach", label: "Dependency-aware", description: "Deduplicate exact artifacts; prioritize ready work with the most distinct pending descendants." }
];

export function prepare(scenario) {
  const { artifacts, requests } = scenario;
  if (!Array.isArray(artifacts) || !artifacts.length || !Array.isArray(requests))
    throw new Error("A nonempty artifact graph and request queue are required.");
  const byId = new Map(artifacts.map(a => [a.id, a]));
  if (byId.size !== artifacts.length) throw new Error("Duplicate artifact id");
  for (const a of artifacts) {
    if (typeof a.id !== "string" || !a.id || !Array.isArray(a.requires) ||
        new Set(a.requires).size !== a.requires.length || a.requires.some(d => !byId.has(d)))
      throw new Error("Invalid prerequisites");
  }
  if (new Set(requests.map(r => r.id)).size !== requests.length ||
      requests.some(r => !byId.has(r.artifact)) ||
      artifacts.some(a => !requests.some(r => r.artifact === a.id)))
    throw new Error("Invalid request queue");
  const depth = new Map(), visiting = new Set();
  function visit(id) {
    if (depth.has(id)) return depth.get(id);
    if (visiting.has(id)) throw new Error("Dependency cycle");
    visiting.add(id);
    const req = byId.get(id).requires;
    const n = req.length ? 1 + Math.max(...req.map(visit)) : 0;
    visiting.delete(id);
    depth.set(id, n);
    return n;
  }
  artifacts.forEach(a => visit(a.id));
  const children = new Map(artifacts.map(a => [a.id, []]));
  artifacts.forEach(a => a.requires.forEach(d => children.get(d).push(a.id)));
  const reach = new Map();
  function descendants(id) {
    if (!reach.has(id)) {
      reach.set(id, new Set(children.get(id).flatMap(c => [c, ...descendants(c)])));
    }
    return reach.get(id);
  }
  artifacts.forEach(a => descendants(a.id));
  return { artifacts, requests, byId, depth, children, reach };
}

export function simulate(scenario, policy, budget) {
  if (!policies.some(p => p.id === policy)) throw new Error("Unknown policy");
  if (!Number.isSafeInteger(budget) || budget < 0) throw new Error("Invalid budget");
  const graph = prepare(scenario);
  const { artifacts, requests, byId, depth, children, reach } = graph;
  const approved = new Set(), log = [];
  const queue = requests.slice(), initial = new Map();
  requests.forEach((r, i) => { if (!initial.has(r.artifact)) initial.set(r.artifact, i); });
  const ready = a => !approved.has(a.id) && a.requires.every(d => approved.has(d));
  const pendingReach = a => [...reach.get(a.id)].filter(d => !approved.has(d)).length;
  let blocked = 0, duplicates = 0;
  for (let tick = 1; tick <= budget; tick++) {
    if (approved.size === artifacts.length) break;
    let id;
    if (policy === "fifo") {
      const r = queue.shift();
      if (!r) throw new Error("Queue exhausted before completion");
      id = r.artifact;
      if (approved.has(id)) {
        duplicates++;
        log.push({ tick, request: r.id, artifact: id, type: "duplicate" });
        continue;
      }
      if (!ready(byId.get(id))) {
        blocked++;
        const missing = byId.get(id).requires.filter(d => !approved.has(d));
        log.push({ tick, request: r.id, artifact: id, type: "blocked", missing });
        queue.push(r);
        continue;
      }
    } else {
      const choices = artifacts.filter(ready).sort((a, b) =>
        (policy === "reach" ? pendingReach(b) - pendingReach(a) : depth.get(a.id) - depth.get(b.id)) ||
        initial.get(a.id) - initial.get(b.id));
      if (!choices.length) throw new Error("No ready artifact in a nonempty DAG");
      id = choices[0].id;
    }
    approved.add(id);
    log.push({ tick, artifact: id, type: "approved" });
  }
  const usableLeaves = artifacts.filter(a => approved.has(a.id) && children.get(a.id).length === 0);
  const reuseLinks = artifacts.filter(a => approved.has(a.id)).reduce((sum, a) => sum + a.requires.length, 0);
  return {
    policy, budget, approved: [...approved], log, blocked, duplicates,
    accepted: approved.size, usableLeaves: usableLeaves.length, reuseLinks,
    ready: artifacts.filter(ready).map(a => a.id),
    unused: budget - log.length,
    skippedDuplicateRequests: policy === "fifo" ? 0 : requests.length - artifacts.length
  };
}
