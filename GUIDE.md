# Parcel Rescue

Every insertion before a remaining stop or the depot is evaluated at constant speed. Feasible detours are ranked by added distance, otherwise earliest arrival wins. The map is a synthetic plane with no traffic or service times.

## Lab companion

Open [Fleet planner](web/lab.html) for the separate RouteForge workspace. The following notes refer to that companion.

## A dispatch experiment

A vehicle-routing workbench for comparing order-dependent dispatch with distance-aware planning. Each visit has a fixed demand, each trip starts and ends at one depot, and a vehicle cannot exceed capacity. Trips can share a physical vehicle over time.

- Drag a stop, add one on empty space or edit its demand. The optimizer reruns with each change.
- Compare the same demand in input order, with a nearest-feasible rule, and with Clarke–Wright savings followed by intra-route 2-opt.
- Isolate and replay a trip, then export a CSV manifest. Import accepts up to 60 stops with the header `x,y,demand`. Coordinate ranges are 20–780 and 20–460, with integer demand 1–12.

## Design and trade-offs

Each savings candidate removes two depot edges and adds one connecting edge. Only endpoint pairs of distinct routes are eligible. Reversals expose the matching endpoints. After a feasible merge, 2-opt accepts only strict distance improvements. Every stop starts in its own feasible tour, so endpoint merges preserve coverage, and reversing a segment preserves load. Savings generation costs quadratic space. The simple scan for route membership and repeated distance calculations favor transparency on small batches.

The illustrated map uses fictional, straight-line distances scaled to 20 grid units per kilometer. Drive time is total distance divided by speed. The animation shows sequence. There is no road graph, traffic, stop duration, time window, or optimality guarantee.

## Verification

Tests check membership, capacity, invalid inputs, return legs and the non-increasing local search invariant. An interview extension would replace Euclidean distance with an asymmetric travel-time matrix and explain why segment reversal now changes the cost of internal edges.

[Capacity-constrained vehicle routing background](https://developers.google.com/optimization/routing/cvrp)
