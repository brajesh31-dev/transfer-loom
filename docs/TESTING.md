# Test and source preview runbook

Run npm test using Node 24. Eleven model/static tests check network shape, directed scheduled trip expansion, known policy trade-off, exact inclusive transfer buffer, disabled-route and boarding-cap behavior, same-stop and no-result handling, independent exhaustive journey enumeration for 264 queries, leg chronology/conservation, exact synthetic CSV bytes and rejected formula-like ID, source IDs and links, explicit fictional scope, CSP/local fetch and static canonical/sitemap/robots/404. The independent oracle directly enumerates bounded feasible histories without production state pruning.

The native browser harness needs an existing authorized Chrome/Chromium executable and the pinned Playwright QA library. It serves site/ over ephemeral loopback HTTP. For each width 1280, 768, 390 and 320, and both no-preference and reduced-motion, it verifies loaded stops/lines, tight page-width bound (reports overflow diagnostics), different default journey priorities, exact receipt timing, explicit export with intercepted in-memory Blob bytes, actual keyboard activation of the alternate option, increased transfer buffer and diagnostic, disabled River route, single boarding cap, departure board empty state, late no-result, identical stop zero-leg and swap. It verifies no external runtime requests or uncaught page errors. Separate scenario forces the data request to fail, checks Retry and restores normal operation, then checks HTTP 404. The harness prevents actual CSV filesystem downloads and uses no external trips or data.

Eleven Node/static tests passed in local preparation. The local Chromium binary was unavailable; no installer or workaround was attempted. Actual hosted browser verification passed; this is not a local browser pass. Missing existing hosted browser capability or failing test must stop deployment rather than silently skipping.

## Source preview

The pinned Pages workflow uses the existing runner's browser, installs only a pinned QA library with scripts disabled, runs model/static and browser tests, uploads only site/, then deploys only from main using a dedicated Pages/OIDC permission job. Pinned CodeQL workflow analyzes JavaScript and Actions; inspect actual findings rather than assuming a successful scan means zero alerts.

Actual hosted and live evidence:

At exact source commit `fe3509ce3297d28b2b6289c1c98fb82f06b54e6e`, [Pages and native browser workflow](https://github.com/brajesh31-dev/transfer-loom/actions/runs/52239417570) and [CodeQL](https://github.com/brajesh31-dev/transfer-loom/actions/runs/52239417557) completed successfully. Actual reachable Pages returned nine of nine exact public file bytes, including the synthetic network, and an unknown route returned genuine HTTP 404. Live review confirmed the default fastest journey arrived 08:22 with two boardings versus 08:31 with one; increasing transfer buffer from 3 to 8 minutes changed fastest to 08:31 and explained the excluded 3-minute North Court connection. Four actual security alert lists showed zero open findings. These remain fictional results, not real travel advice.

 This is a source-preview candidate: there is no new license, active release or registry workflow. Any future rights grant, release or redistribution requires explicit project-specific authorization and reviewed exact source.
