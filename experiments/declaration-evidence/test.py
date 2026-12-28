from diff import compare, read, markdown
import copy
import sys

a, b = map(read, sys.argv[1:3])
d = compare(a,b)
rows = {x["name"].split(".")[-1]: x for x in d["declarations"]}
assert rows["target"]["type_key_changed"] is False
assert any(n == "ReviewFixture.proofA" for n, _ in rows["target"]["body_constants"]["removed"])
assert any(n == "ReviewFixture.proofB" for n, _ in rows["target"]["body_constants"]["added"])
assert rows["gone"]["status"] == "removed_from_loaded_environment"
assert rows["added"]["status"] == "added_in_loaded_environment"
assert rows["strengthened"]["type_key_changed"] is True
for packet in a,b:
    edges = packet["callers"]["edges"]
    assert any(x["caller"] == "ReviewFixture.actualCaller" and x["target"] == "ReviewFixture.target" for x in edges)
    assert not any(x["caller"] == "ReviewFixture.mereMention" and x["target"] == "ReviewFixture.target" for x in edges)
bad = copy.deepcopy(b)
bad["toolchain"] = "other"
assert compare(a,bad)["status"] == "not_comparable"
bad = copy.deepcopy(b)
bad["declarations"] = [x for x in bad["declarations"] if not x["name"].endswith(".target")]
assert next(x for x in compare(a,bad)["declarations"] if x["name"].endswith(".target"))["status"] == "not_requested_on_both_sides"
assert ("ReviewFixture.target", "ReviewFixture.proofA", "body") in d["direct_caller_delta"]["removed"]
assert ("ReviewFixture.target", "ReviewFixture.proofB", "body") in d["direct_caller_delta"]["added"]
assert not any("ReviewFixture.mereMention" in e for k in ("added", "removed") for e in d["direct_caller_delta"][k])
assert markdown(d) == markdown(compare(a,b))
print("compiled fixture checks passed")
