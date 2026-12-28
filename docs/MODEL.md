# Scheduled journey optimization under explicit constraints

## Formal model

The synthetic network comprises directed routes with ordered distinct stops, integer stop offsets O_i starting at zero, and finite trip starting minutes T. A trip's stop time is T+O_i. Each boarding opportunity is a pair of stop positions i<j on one enabled trip: board at stop i and alight at stop j, with all intermediate stops visited on that same trip. The rider does not need to transfer simply because the vehicle stops at intermediate places.

A query specifies origin o, destination d, ready time r within model range 450–660, a transfer buffer b in 0–15 whole minutes, a maximum boarding cap K in {1,2,3}, and a subset of enabled route IDs. A zero-leg query with o=d returns arrival r and no boardings. Otherwise a feasible sequence has connected legs, strictly positive ride duration, first departure ≥ r, later departure ≥ previous arrival + b, all legs on enabled trips, and at most K boardings. There are no outbound walk legs, fares, occupancy/safety constraints or personal profiles. A buffer is a minimum fictional connection gap, not an accessibility or risk assessment.

For any trip sequence, arrival is the final scheduled alighting minute. Earliest arrival orders feasible itineraries first by arrival, then boardings. Fewest boardings orders by boardings, then arrival. The model does not optimize actual costs, environmental impact, distance or comfort; route labels and diagram colors do not affect calculations.

## Dynamic programming

Let L_k(s) be the earliest reachable arrival time at stop s with exactly k boardings, storing the path history of that state. Base case L_0(o)=r, all other stops unreachable. For k=1..K, iterate every enabled trip, each possible boarding index i and every later index j. If L_{k−1}(stop_i) exists and T+O_i ≥ L_{k−1}(stop_i) + (k=1 ? 0 : b), consider an arrival at stop_j of T+O_j. Keep the earliest arrival for that stop and exact count; equal times break deterministically using the route/trip/stop-index path key. The active trip order is fixed by validated route order and scheduled starts.

Why the reduction is sound: at a given stop and exact boarding count, an earlier arrival has no fewer options than a later one because all departure requirements are monotone in arrival plus the same fixed buffer, waiting is allowed, and there are no history-specific transfer rules. Thus later arrivals cannot yield a better future arrival under these assumptions. One state per exact boarding count avoids losing a later low-boarding solution that is useful for the second objective. Direct boarding opportunities cover any later stop on the same trip, so artificially reboarding the same trip cannot improve a minimal objective over the uninterrupted leg. The finite cap also bounds all possible histories. The algorithm considers every possible last leg from a reachable previous state, giving the induction for optimal arrival at each exact count. Comparing reachable destination states yields the two objectives.

Time complexity is O(K × sum over trips of stop_count²), plus small sorting/inspection costs. The network has 38 trips each with at most five actual stops, so recomputing after native control changes is small. No benchmark claims for metropolitan-size feeds are made. A richer real-world solver might require date-dependent service calendars, walking paths, station rules, transfer-specific times, fares, accessibility constraints, guaranteed continuations or dwell and realtime adjustments; those would invalidate or extend this deliberately simple dominance model.

## Leg accounting and diagnostic

Each stored leg has board/alight stop IDs, trip/route/mode, depart and arrive model minutes, and exact wait between previous arrival and departure. Initial waiting begins at ready time; connection wait includes the buffer requirement rather than adding the buffer a second time. Onboard minutes are arrive−depart. Since all intervals are connected and ordered, elapsed arrival−ready equals sum(wait)+sum(ride). Number of transfers is max(boardings−1,0). The receipt prints these numbers from the same stored leg list that supplies the threaded graphic.

The zero-buffer diagnostic recomputes earliest arrival with all other settings unchanged and buffer=0. If it achieves an earlier arrival or the selected buffer has no reachable journey, it looks for the first later leg with a wait shorter than the chosen buffer. That is a concrete infeasible connection in the alternate model path. The note does not predict an actual missed vehicle, safety or real ability to transfer. No earlier zero-buffer solution means only this model's earliest-arrival comparison did not identify an improvement; it does not prove the buffer irrelevant to every route.

## Independent optimality test

The model test implements an independent direct recursive oracle: enumerate every feasible trip boarding and later alighting from each history until max boardings, with no dominance pruning, comparing only destination arrival and boardings. It checks both policy values for 264 queries: 42 distinct ordered stop pairs × two ready times × three buffers, plus four active-line subsets × three boarding caps. Known default routes and exact transfer boundaries are additional specific tests. This finite independent enumeration tests the solver's declared objective on the given domain; it is not a claim for unsupported operations.

CSV creation validates fixed machine IDs and integer values, never writes arbitrary user text, and marks each row synthetic. It refuses missing or zero-leg results. The tests inspect exact Blob bytes and reject formula-like IDs. This is local synthetic exercise evidence, not itinerary booking or operational export.
