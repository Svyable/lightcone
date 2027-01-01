# What is it worth to tell the sender one bit?

An estimator sees a record z. A sender knows the real target x. Before the sender replies with one of M labels, the estimator may send one of L hints about z. All guarantees are deterministic worst-case absolute errors. There is one round and no regularity hypothesis on the protocol.

Take three instruments. At least two readings are within one unit of x. The third can be replaced by any real number. Give the sender two reply labels.

| Information available to the sender besides x | Best possible error |
| --- | ---: |
| None | 1 |
| One bit about the record | 2/3 |
| Two bits about the record | 4/7 |
| Full record | 1/2 |

Thus a reply bit on its own cannot improve on the median. One bit in each direction cuts the worst-case error by a third. The two directions have different roles. Two bits sent from the sender alone give four reply labels and error 1/3.

## The result

Each valid reading of x is accurate to ε ≥ 0. Assume a nonempty family of allowed sets of bad instruments. The corresponding good supports are the complements of those sets. For M ≥ 2 the sharp error depends on whether every two possible good supports intersect, including each support with itself.

| Information | Pairwise intersection | Two disjoint good supports |
| --- | --- | --- |
| No hint | ε/(M−1) | No finite bound |
| L ≥ 2 hints | Lε/(ML−1) | No finite bound |
| Record known | ε/M | See the [packing formula](README.md) |

One reply label gives the record-only bound ε in the intersection case. With at most k replacements in n instruments the intersection condition is exactly 2k < n. In particular, two exact readings with one possible replacement allow exact recovery with a fully informed reply bit. **No finite hint and finite reply can guarantee even bounded error on those same records.**

The scalar feedback theorem applies beyond arrays. Its two premises are an estimator with uniform error ε using z alone, and a common record for every closed interval of targets of length 2ε. For arrays satisfying the intersection condition, any two levels compatible with a single record must share a good instrument. This bounds their distance by 2ε. Conversely, the constant midpoint record works on every such interval.

## Proof guide

1. **No hint.** Two targets sharing a record and a reply must be at most 2B apart if error B is promised. Suppose ε > (M−1)B. Put M equally spaced targets on an interval of length 2ε. All labels must occur exactly once. Moving only the first point slightly to the right cannot change its label, since the other M−1 labels remain forbidden. Iterating this uniform step contradicts the different label at the second point. Periodically repeating M labels on half-open cells of width 2B attains the bound.
2. **Finite hints.** Choose a common record for each interval of length 2ε. The hint colors the interval's left endpoint. Write w = MB−ε, which is nonnegative by the capacity of one interval. Two intervals with the same hint cannot have left endpoints separated by a distance strictly between 2w and 2(B−w). Otherwise an equally spaced grid across their union forces the two outer endpoints to have the same reply. A second grid in the overlap uses every reply, forcing one point within 2B of both endpoints. The union is too long for that. Applying the first coloring argument to the hints gives B ≤ Lw.
3. **Attainment.** Start with a record-only estimate u and let B = Lε/(ML−1). Quantize u−ε down to the nearest multiple of 2B/L and send the grid index modulo L. This aligns the sender's periodic quantizer so that the entire uncertainty interval fits in M consecutive cells. The open right endpoints handle exact ties. Zero noise is handled separately.
4. **Disjoint supports.** Every two targets can share some record. A sender could list its replies to every possible hint in one finite table. The estimator knows which entry it needs. Since even a state-only message of arbitrary finite size fails, so does every such two-way protocol on the unbounded real line.

## Can more turns help?

With two hints and two replies there are four possible transcripts. If the sender can instead use all four labels, the error falls from 2/3 to 1/3 at ε = 1. More generally, assigning all LM labels to the sender divides the one-round feedback error by L. The theorem `reallocate_hints` compares those two budgets.

[Interactive.lean](Interactive.lean) allows any finite binary tree. The speaker may depend on the history. Sender nodes test the true level, decoder nodes test the record, and leaves compute a real estimate from the record. Charge one unit for each leaf of the entire tree, including unused branches. For a budget of T ≥ 2 leaves and the same scalar window premises as above, the minimum error is **ε/(T−1)**.

To see the obstruction, fix the record. At a sender node, the slot counts for the two branches add. At a decoder node, they can be reused, so take the maximum. Any decoder node in the tree therefore saves at least one slot relative to the leaf count. This leaves at most T−1 estimates on a single window of length 2ε. If the tree saves no slot, the labels depend only on the truth and the no-hint lower bound applies. A binary tree that sends a T-valued forward label attains the result.

When disjoint supports are possible, a sender can precompute all of its decisions throughout any finite tree. The same table argument rules out every finite bound. These results place a budget on terminal transcripts. They do not establish an optimal depth for the particular encoding tree, or a bound on the expected length of a random conversation.

The independent [finite solver](interactive.py) searches both parties’ binary partitions recursively, allowing the speaker to change at every step. It checks 20 finite grid problems. Their optimal values at a fixed radius can differ from the continuous limit.

## Check the results

* [StateOnly.lean](StateOnly.lean) proves the coloring lemma, constructs the periodic labels and characterizes shared records.
* [Feedback.lean](Feedback.lean) proves both bounds and their sharp consequences for arrays.
* [Contingent.lean](Contingent.lean) proves the finite table simulation and impossibility statements.
* [ReportAudit.lean](ReportAudit.lean) instantiates the examples and checks theorem dependencies. Run `bash verify.sh` for the whole experiment.
* [blind_recovery.py](blind_recovery.py) and [feedback.py](feedback.py) run exact rational tests for a single reading of tolerance one, including negative inputs and boundary ties. They check finite obstructions and explicit protocols separately from the Lean arguments.

The sender knows x exactly. These are information bounds under that premise. The results do not make a noisy instrument an oracle for an unknown target. The finite feedback impossibility concerns a single exchange and an unbounded real target.
