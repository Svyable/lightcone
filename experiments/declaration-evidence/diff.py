#!/usr/bin/env python3
"""Compare exact-revision compiled evidence. Not a proof checker."""
import argparse
import json
from pathlib import Path

SCHEMA = "declaration-evidence/v1"

def read(path):
    return json.loads(Path(path).read_text())

def refs(d, field):
    raw = d[field]
    return None if raw is None else { (x["name"], x["module"]) for x in raw }

def delta(a, b):
    if a is None or b is None:
        return {"status": "unavailable"}
    return {"added": sorted(b-a, key=str), "removed": sorted(a-b, key=str)}

def compare(a, b):
    result = {"before": a.get("revision"), "after": b.get("revision"),
              "status": "comparable", "declarations": []}
    if any(a.get(k) != b.get(k) for k in ("schema", "module", "toolchain")) or a.get("schema") != SCHEMA:
        result["status"] = "not_comparable"
        return result
    da = {x["name"]: x for x in a["declarations"]}
    db = {x["name"]: x for x in b["declarations"]}
    for n in sorted(da.keys() | db.keys()):
        x, y = da.get(n), db.get(n)
        d = {"name": n}
        if x is None or y is None:
            d["status"] = "not_requested_on_both_sides"
        elif x["status"] != "loaded" or y["status"] != "loaded":
            d["status"] = ("added_in_loaded_environment" if y["status"] == "loaded" else
                           "removed_from_loaded_environment" if x["status"] == "loaded" else "not_loaded")
            loaded = x if x["status"] == "loaded" else y if y["status"] == "loaded" else None
            if loaded is not None:
                d["evidence_on_loaded_side"] = {k: loaded[k] for k in
                    ("module", "typeConstants", "bodyConstants", "axioms", "unresolved", "axiomCoverage")}
        else:
            d.update(status="loaded_both", type_key_changed=x["typeKey"] != y["typeKey"],
                     module_changed=x["module"] != y["module"],
                     type_constants=delta(refs(x, "typeConstants"), refs(y, "typeConstants")),
                     body_constants=delta(refs(x, "bodyConstants"), refs(y, "bodyConstants")),
                     axiom_delta=delta(set(x["axioms"]), set(y["axioms"])),
                     unresolved_before=x["unresolved"], unresolved_after=y["unresolved"],
                     axiom_coverage_before=x["axiomCoverage"], axiom_coverage_after=y["axiomCoverage"])
        result["declarations"].append(d)
    edge = lambda s: {(e["caller"], e["target"], e["kind"]) for e in s["callers"]["edges"]}
    if da.keys() == db.keys():
        result["direct_caller_delta"] = delta(edge(a), edge(b))
        result["no_body_before"] = a["callers"]["noBody"]
        result["no_body_after"] = b["callers"]["noBody"]
    else:
        result["direct_caller_delta"] = {"status": "different_target_sets"}
    return result

def markdown(d):
    # JSON-escaped rows retain exact names and avoid rendering arbitrary source as markup.
    lines = ["# Compiled declaration evidence", "",
             f"Comparison: {d['status']}", "",
             "Revisions: " + json.dumps([d["before"], d["after"]]), "",
             "Type-key equality is structural, not a theorem implication or semantic equivalence test.",
             "Caller coverage is only the named compiled module; missing bodies remain unknown.", ""]
    for row in d["declarations"]:
        lines.append("- " + json.dumps(row, sort_keys=True, ensure_ascii=True))
    if "direct_caller_delta" in d:
        lines.extend(["", "Direct caller delta: " + json.dumps(d["direct_caller_delta"], sort_keys=True),
                      "No-body coverage before/after: " + json.dumps([d.get("no_body_before"), d.get("no_body_after")])])
    return "\n".join(lines) + "\n"

def main():
    p = argparse.ArgumentParser()
    p.add_argument("before")
    p.add_argument("after")
    p.add_argument("--markdown", action="store_true")
    args = p.parse_args()
    d = compare(read(args.before), read(args.after))
    print(markdown(d) if args.markdown else json.dumps(d, sort_keys=True, indent=2), end="\n")

if __name__ == "__main__":
    main()
