# Transfer Loom

![Original Transfer Loom emblem](site/assets/emblem.svg)

**A transparent synthetic transit-timetable workshop.** Plan a fictional Loomtown journey by scheduled departure, transfer buffer and included line choices. Compare earliest arrival with fewest boardings, inspect every connection in a receipt, and read the departures directly from the invented timetable. The original transit information design uses schematic threads and a timetable ledger instead of a real geographic map.

This is an independently authored educational adaptation inspired by the public description of the **Bengaluru Multimodal Journey Challenge 2025**, documented on the official [IISc Centre of Data for Public Good Symposium 2025 page](https://dataforpublicgood.org.in/cdpg/symposium-2025/). The challenge asked participants to optimize journeys using real Bengaluru transit data. Transfer Loom deliberately uses a smaller fictional scheduled network and optimizes only arrival or boardings. The competition page explicitly restricts competition data to private competition use; **no competition dataset, participant source, account, real passenger record or assets have been accessed or used**. This project is not an entry, award, affiliated service, real trip planner, arrival forecast or actual transit recommendation.

## Contents

- [Workshop walkthrough](#workshop-walkthrough)
- [Run locally](#run-locally)
- [The synthetic timetable](#the-synthetic-timetable)
- [Journey policies and constraints](#journey-policies-and-constraints)
- [Receipt and export](#receipt-and-export)
- [Architecture](#architecture)
- [Verification and deployment](#verification-and-deployment)
- [Documentation](#documentation)

## Workshop walkthrough

1. Choose an invented origin and destination. The default West Quay to East Gate comparison is deliberately constructed to show a trade-off. Use the swap button to reverse the request; reverse service is available only where a directed route exists. Identical stops return a zero-boarding model journey, not a transport ride.
2. Move the ready-time slider between 07:30 and 11:00 on the same fictional model day. The numbers are integer minutes from an arbitrary daily midnight, not a real calendar, timezone or current time. The planner examines trips at or after your chosen ready time.
3. Choose a transfer buffer of 0–15 minutes and at most one, two or three boardings. A buffer applies after each arrival before a new boarding, not at the origin. Boarding a through trip allows travel to any later stop on that same trip without adding a transfer. Actual transfer walking time, platform layouts and human needs are not represented.
4. Toggle the six route checkboxes. They determine which fictional line schedules participate in the solver and the departure board. The map shows disabled lines as subdued schematic paths and labels included/excluded status. No service is actually cancelled, contacted or changed.
5. Read the two alternatives. Earliest arrival prioritizes the smallest feasible arrival minute and then fewer boardings. Fewest boardings prioritizes boarding count and then arrival. If both policies select the same itinerary, the interface states that. A no-result condition is explicit and does not invent a substitute service.
6. Choose either option using a native, keyboard-operable button. The map threads highlight its chosen stop sequences while the receipt lists the actual itinerary legs: line/trip, board and alight stops, scheduled model times, waiting and onboard minutes. The elapsed duration equals waiting plus onboard time. The zero-buffer diagnostic gives a concrete modeled missed connection where the optimal zero-buffer route beats the chosen-buffer optimum.
7. Explore the independent departure board. Select a stop and an included line (or all included lines). The board lists departures at/after the ready time that still have a later stop on their trip. An empty-board result is explicit. The board is not constrained by the destination or transfer buffer because it is a departure list, not a journey selection.
8. Export the selected receipt if desired. The CSV is produced as a local Blob only when pressing Export. It contains fictional machine IDs, model times, wait minutes and selected policy/buffer, not personal details or actual tickets. Nothing is uploaded or sent. The export is disabled for no-result and zero-leg cases.

## Run locally

```sh
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000. The site uses native modules and a local JSON file, so direct file:// loading may not work. No runtime packages, backend, API keys, location, payment, transport account or real timetable service are required. A missing or invalid configuration triggers explicit retry and keeps the interactive planner hidden.

The [live source preview](https://brajesh31-dev.github.io/transfer-loom/) is verified deployed; model inputs and all results are fictional.

## The synthetic timetable

Seven invented stops and six directed routes respectively contain five, seven, eight, eight, five and five first-stop trips (38 total). Each route defines an ordered stop list with strictly increasing integer offsets in minutes; every trip adds the offsets to its synthetic first-stop start minute. The app makes no claims about real transit frequency, journey time, delays, crowding, accessibility, fare or geographic distance.

[GTFS Schedule Reference](https://gtfs.org/documentation/schedule/reference/) documents the conceptual vocabulary of stops, routes, trips and stop times. Transfer Loom uses similar concepts in a deliberately small original JSON format. It is not GTFS-compliant, has no real service calendar or realtime updates, and does not import or export a GTFS feed. All source parameters and graph schematic positions are authored synthetic data. Read [data provenance](docs/DATA.md) for the declared limits and exact reference context.

## Journey policies and constraints

For each boarding count from 0 through the selected maximum (1–3), store the earliest feasible arrival at each stop, together with its leg history. Iterate all enabled trips and every possible board/alight pair on each trip. A new boarding is permitted if its scheduled departure follows the origin ready time or the prior arrival plus buffer. Earlier arrival at a given stop with the same count dominates later arrival because the traveler may wait for any later departure, and there are no hidden history-specific restrictions. Thus one state per stop and exact count suffices for the specified objectives.

The default query uses West Quay, East Gate, 08:00 ready, three-minute transfer buffer and all six lines. The earliest result boards North bus at 08:02 and alights North Court at 08:07, then River bus at 08:10, arriving East Gate at 08:22. Its wait sum is five minutes and ride sum is seventeen. The fewest-boardings option boards a single Local tram at 08:00 and arrives at 08:31. Raising the buffer to eight minutes makes that 08:22 route infeasible and the earliest becomes 08:31; disabling River bus while keeping three minutes gives an 08:25 alternate route through Loom Hall. These are exact consequences of the fictional schedule, not operational recommendations.

The model is verified against independent direct recursion over every feasible history for 264 bounded queries spanning all differing stop pairs, two ready times and three buffer settings, plus additional active-route subsets and boarding caps. Read [algorithm notes](docs/MODEL.md) to see the assumptions, tie handling and limitations.

## Receipt and export

Each chosen leg records route/trip IDs, from/to stop IDs, departure, arrival, wait and all intermediate stop IDs. The receipt names the fixed synthetic stops in readable text. The CSV restricts exported identifiers to safe machine tokens, uses fixed column names and includes an explicit synthetic scope field. It is generated in memory, and object URL lifetime is limited after the user activates download. The browser test intercepts its Blob and prevents an actual filesystem download.

No real endpoint, travel date, user location, identity, ability profile, route reservation or payment is accepted. The receipt is not a ticket or operational plan. Do not use it to decide real transport, travel safety, arrival deadlines or mobility access.

## Architecture

```
 original network JSON ── validation ── directed trip expansion
                                       |
                ready / origin / destination / included lines / cap
                                       |
                     exact-count earliest-arrival states
                                       |
                        earliest vs fewest objectives
                          |                     |
                     schematic thread      journey receipt
                          |                     |
                    route labels            explicit CSV

 separately: stop + route + ready time → departure board
```

Pure model logic is separate from DOM rendering and file generation. The native app creates SVG geometry from validated synthetic coordinates and writes labels via textContent. No external runtime source is fetched other than the same-origin configuration. See [architecture](docs/ARCHITECTURE.md).

## Verification and deployment

```sh
npm test
npm install --no-save --ignore-scripts --package-lock=false playwright@1.62.1
CHROMIUM_PATH=/path/to/existing/chrome npm run test:browser
```

Eleven Node and static tests passed, including independent exhaustive comparison across 264 queries, through-ride schedule expansion, transfer boundary, no-route and zero-leg edge cases, conservation of elapsed minutes, exact CSV Blob content and input/DOM/canonical checks.

The native browser test includes eight responsive combinations (1280, 768, 390 and 320 CSS pixels × no-preference/reduced motion), actual alternate selection via keyboard, transfer-buffer change, route exclusion, boarding cap, departure-board empty state, late/no-route and same-stop states, swap, intercepted user-triggered CSV, configuration retry and HTTP 404. Local Chrome/Chromium was unavailable; hosted browser execution passed using the existing runner executable. No installer or alternate network path was attempted.

The pinned Pages workflow requires both test suites using the existing hosted Chrome binary and pinned QA library. Only checked site/ is uploaded, and main-only deploy receives Pages/OIDC permissions. Pinned CodeQL workflow analyzes JavaScript and Actions. No release or registry workflow or license grant is included.

At exact source commit `fe3509ce3297d28b2b6289c1c98fb82f06b54e6e`, [Pages and native browser workflow](https://github.com/brajesh31-dev/transfer-loom/actions/runs/52239417570) and [CodeQL](https://github.com/brajesh31-dev/transfer-loom/actions/runs/52239417557) completed successfully. Actual reachable Pages returned nine of nine exact public file bytes, including the synthetic network, and an unknown route returned genuine HTTP 404. Live review confirmed the default fastest journey arrived 08:22 with two boardings versus 08:31 with one; increasing transfer buffer from 3 to 8 minutes changed fastest to 08:31 and explained the excluded 3-minute North Court connection. Four actual security alert lists showed zero open findings. These remain fictional results, not real travel advice.

## Documentation

[Data and provenance](docs/DATA.md) · [Algorithm and correctness](docs/MODEL.md) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Privacy](PRIVACY.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md).
