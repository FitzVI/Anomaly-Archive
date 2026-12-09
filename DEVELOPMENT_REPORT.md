# Functional skeleton — first development pass

Base: Prototype 011, commit 783e0ee. No canonical content changed.

## Implemented
- One shared report scoring function for submission and feedback. Case definitions now specify contradictions, optional minimum support, inconclusive answer and response text; original training feedback is preserved. Duplicate and unknown evidence IDs do not inflate the evaluation.
- Portable JSON save export and import from the main menu, with explicit replacement confirmation, a 2 MB limit, validation of nested career structures, rejection of unsupported versions, and legacy single-case migration. Failed storage writes leave the current career intact. Existing local storage key and schema remain unchanged.
- Existing career progression, clearance, request gating, decision report history and correspondence remain intact.

## Verification
- Baseline: 36 passing tests. Final: 40 passing tests, including four new tests covering round trip, malformed/future input, legacy migration and arbitrary case scoring.
- Browser smoke test attempted; bundled Chromium binary and system executable were unavailable. Stopped rather than installing dependencies or repeatedly retrying. Desktop and physical mobile UI verification remain outstanding.
- No paid dependencies, new assets or creative decisions. Save files are local, unencrypted, and user-editable; validation is structural, not anti-cheat or security. Export only includes saved notebook text. Some structurally valid future content or cross-version IDs may not be playable.

## Deferred
- Expanded multimedia viewers; registration/verification workflows; explicit request/response state; generalized decision consequence and conditional correspondence rules; employee reference manual and optional guidance; progression refinements. These are not claimed complete.
- Before merge, manually test desktop and iPhone Safari import/export, cancellation and invalid file handling. Confirm design choices with owner. Do not merge or release.

## Integration review
- Original patch CI run #148 passed. Import now rejects unavailable investigation IDs rather than allowing an unfinished unknown case to block assignments; regression covers both legacy and current saves.
- Updated CI and browser verification remain required. No merge or publication authorized.

## Independent review and browser playtest

Reviewed PR #15 at `0f7901f` against Prototype 011 at `783e0ee`. The earlier integration fix for unknown case IDs was present and was exercised through the import UI. GitHub Foundation run #154 was the incoming reference. The earlier handoff's delivery and verification notes describe the original pass.

### Confirmed issues and corrections

| Finding | Correction |
| --- | --- |
| A known but restricted active investigation could be imported into a Public-clearance career. It occupied the single active slot without appearing in Assignments. | Validate imported case clearance against the saved career. An eligible career can still restore the restricted case. |
| An imported draft could include unavailable or undiscovered evidence and become impossible to submit. Incompatible discovered evidence and retired report option IDs also passed structural validation. | Validate discovered records against case definitions and clearance. Validate draft and submitted report choices and evidence against each restored case. Optional fields in unfinished drafts still accept empty values. |
| Import accepted the largest valid JavaScript timestamp, then the first clock tick exceeded that range and threw a RangeError. | Use a shared upper bound and saturate the clock at that bound. Format the full timestamp, including expanded years, without truncation. |
| Existing inspection fixtures received different feedback when the player selected an inconclusive finding or lacked supporting evidence. | Configure the fixtures with their Prototype 011 wording while keeping shared evaluation. |
| A configured minimum of zero still required one supporting record. | Honor the configured threshold directly. |
| The menu could download an export exceeding its own import cap. The engine measured the same limit in UTF-16 units while the file picker measured bytes. | Use a shared 2 MB limit measured in UTF-8 bytes. Oversized exports show an explanation instead of producing an unusable backup. |

Updated versioned module references for the corrected browser build. Added four regression tests covering incompatible nested data, byte limits, fixture feedback and zero support, and clock overflow.

### Browser verification

Used Chromium 141.0.7390.0 with isolated browser contexts. Desktop viewport was 1440 × 900. Mobile reused the Prototype 011 Playwright iPhone 13 device profile in the same Chromium engine.

| Check | Result |
| --- | --- |
| New career and existing Prototype 011 continuation | Passed. Existing notes, archived report, correspondence read state, and no duplicate mail verified. |
| Assignments, discovery, requests and evaluation | Passed. Verified the one-active-case rule, gated receipt request, successful evidence collection, original Missing Shipment feedback and supplementary report submission. |
| Corrective and Permanent modes | Passed. Corrective retained report history, and Permanent locked editing after submission. |
| Progression and restrictions | Passed. Restricted case and records stayed hidden before promotion. The reassignment appeared after the three Public cases, and the fourth investigation completed after acceptance. |
| Communications, archive, notebook and clock | Passed. Tested read state, search, attachments, archive/trash/restore, persisted notes and reports, and clock tick, pause, reload and upper-bound behavior. |
| Portable save restoration | Passed. Downloaded a desktop save, selected it through the import control, and restored four completed cases, promotion clearance, correspondence and notebook. Imported a raw legacy single-case save and restored the report and its read state. |
| Rejection and cancellation | Passed. Detected malformed JSON, unsupported format and schema, invalid mailbox, unknown and restricted cases, incompatible draft evidence and oversized files. Existing progress survived cancellation at file selection and replacement confirmation. Oversized export showed an explanation. |
| iPhone 13 emulation | Passed. Tested touch, narrow layout, report lock, attachments, file chooser activation, selecting JSON through the browser automation API, export download and restoration through import. |

Local Node suite passed 45 tests. Desktop used Chromium, and mobile used Chromium emulation. Branded Google Chrome, physical iPhone Safari, iOS Files UI, and the OS download handoff remain unverified. Saves remain local JSON and the 2 MB limit is still in effect. No new gameplay or canon changes were made. PR #15 stays draft.
