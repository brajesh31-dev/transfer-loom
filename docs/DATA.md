# Official challenge and original synthetic timetable

## Source and restrictions

The official [IISc Centre of Data for Public Good Symposium 2025](https://dataforpublicgood.org.in/cdpg/symposium-2025/) describes the Bengaluru Multimodal Journey Challenge organized by BMTC, Namma Yatri, CDPG and CiSTUP at IISc. The organizer's public page was checked on 2026-12-28. The challenge concerned improving multimodal journeys with real transport data, including prediction and time/cost optimization. Crucially, the page's participation and data-use rules restrict competition datasets to private competition use and restrict code/data sharing outside individual teams. Transfer Loom never accesses, imports, reproduces, obtains accounts for, or uses any restricted material. The project has no entrant, award or affiliation claim and does not solve the full real challenge.

The independent pedagogical adaptation explores scheduled journey choice with a tiny entirely fictional directed network. The [official GTFS Schedule Reference](https://gtfs.org/documentation/schedule/reference/) explains concepts of stops, routes, trips, stop times and transfers, serving as conceptual context. Our JSON is intentionally not a GTFS feed, has no agency, calendar, fares, real stop coordinates or operational semantics. No real transit, news, passenger or personal data were downloaded. No API calls or current service feeds are used.

## Original scenario

site/data/network.json is marked synthetic, model ID transfer-loom-v1 and town label Fictional Loomtown. It contains seven made-up stop identifiers and labels: West Quay, Market Square, Loom Hall, North Court, East Gate, Glass Garden and River Depot. The numeric x/y values are schematic SVG positions in an invented diagram, not geographic coordinates or distances. Travel times are specified independently of graphic geometry.

Six fictional directed services (L1 Local tram, B2 North bus, T3 Express tram, B4 River bus, T5 Return tram, B6 Hall link) contain 38 total trips. Each route has a fixed ordered stop list, offsets from first stop and explicit first-stop start minute values. For example Local tram starts at minute 480 and its offsets [0,7,14,22,31] produce stop times 480,487,494,502,511. The data are invented to illustrate a faster transfer competing with a slower direct ride. Different counts and timings on other routes allow an excluded route or transfer buffer change to produce alternative or infeasible itineraries. No frequency claim, arrival estimate, service capacity, delay, fare, crowding, carbon value or accessibility score is an observed quantity.

A model time is an integer minute on an arbitrary 24-hour clock, between 450 and 660 inclusive for the supported window (07:30–11:00). No actual day/date, timezone, location, calendar or live clock is involved. Arrival/departure are equal at each stop for a simplified schedule with zero modeled dwell. Offsets are strictly increasing, so each directed ride takes positive time. Lines are fixed-direction and reverse service is separate when it exists. Trips are expanded from the configured starts and offsets; they are original definitions, not snapshots of actual bus or tram schedules.

Configuration validation verifies schema, explicit synthetic flag, known IDs, 7 stops, 6 routes, finite schematic positions, unique IDs through fixed lookup, connected allowed stop IDs, 2–7 distinct stops per route, strictly increasing integer offsets with zero start, and bounded strictly increasing trip starts that finish by model minute 660. It validates all routes before computation. The app's empty-state error blocks instead of generating invented fallback schedules.

## Boundaries

The planner handles only the declared scheduled opportunities. It does not receive actual position or destination, real coordinates, routes, calendars, transit authority data or service status. It does not assess physical access, wheelchair routes, walking speed, platform transfers, stairs, emergencies, safety, reliability, price, equity, personal risk or real timing. Whether a route is enabled refers only to the fictional experiment setting. The CSV contains fictional machine IDs and model minutes and is not a ticket, navigation instruction or real schedule.

No real dataset license or competition rights is implied. The original schematic lines and emblem were created for the app; no copied logos, official GTFS marks, participant code, map tiles, images, audio or third-party media are included. See [NOTICE.md](../NOTICE.md) for project attribution.
