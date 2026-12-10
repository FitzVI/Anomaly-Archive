# Changelog

- Show Mission 02 case mail notices with a button to open the relevant message.

- Show the number of assignments currently available in the terminal navigation.

## The Second Swipe
- Revised the Basin Exchange footage and report wording to reflect the door briefly opening without anyone passing through.
- Added Intro Mission 03 after The Replacement Unit. Its access log, transit map and archived CCTV footage can be collected and attached to the case report.

## Mission 02 briefing clarity (draft)
- Clarified where to find the reopening packet and described the attached nameplate photo without revealing the swap. Existing reopening messages show the revised wording.

## The Replacement Unit (draft)
- Added the technician’s nameplate photo and a collectible Bay E2 CCTV still to the existing Mission 02 correspondence. Older careers can open both images from their original messages.

## Employee terminal interface (draft)
- Restyled the employee terminal with a command rail, clock and clearance strip, and a distinct case workspace. On narrow screens, the three-line button in the top-right corner opens a sidebar.

## Player patch notes (draft)
- Added a Patch notes button on the main menu and a dedicated spoiler-free history for players.

## Prototype 011 maintenance (draft)
- Guard career writes against stale tabs and serialize concurrent writes when browser locking is available.
- Separate assignment and archive rendering, consolidate mailbox styles, and skip evaluating reports that already have mail.

## Prototype 011 — The Replacement Unit
- Added Intro Mission 02, The Replacement Unit, after the first investigation. Includes evidence attachments, alternate request prerequisites, and case-specific report guidance. Existing rank requirements and saved investigations are retained.

## Functional skeleton 1 (draft)
- Added shared report evaluation and portable JSON save export, import, and legacy migration.
- Reject imported investigations outside career clearance and incompatible evidence or report data before replacing the current save.
- Preserve Prototype 011 fixture feedback, honor a configured zero-evidence threshold, and prevent the terminal clock from overflowing on an imported boundary timestamp.
- Apply the 2 MB limit consistently in UTF-8 bytes. Show an explanation when an export would exceed it.
- Verified the investigation loop, save and progression flows in desktop Chromium and iPhone 13 Chromium emulation.

## Prototype 011 (unreleased)
- Persistent email inbox, archive, recoverable trash, search, individual read state and priority reassignment notices.
- Fictional clock advances during visible terminal use at 60x; saves with career. Legacy correspondence receives migration-time timestamps because historical receipt times were not stored.
- Report attachments and non-canon training follow-up correspondence. No live AI, new canon, deadlines or reply system.
- Fixed bulk read-on-open behavior; training reset removes related mailbox records. Existing reports and promotion history retained.
- Fixed a duplicate terminal clock label that appeared with no time value.
- Playtested in desktop Chromium and Chromium with iPhone 13 emulation. Verified all four Corrective investigations, Permanent report locking, correspondence, the terminal clock, and 010.1 save migration.

## Prototype 010.1 (owner playtest approved)
- Fixed the Central Records Directory initialization left pointing at the old single-case workspace. Career-aware search preserves clearance, evidence prerequisites and explicit collection.
- Allow only one active investigation. Hide other assignments until its first report; completed cases and supplementary reports stay accessible. Existing unfinished cases resume in saved order without losing drafts, evidence, reports, notes or promotion history.
- Versioned the changed browser modules to avoid serving mismatched cached code. No story content or save-format change.
- Added regression coverage for assignment locking, legacy multi-case saves and directory access.

## Prototype 010 (unreleased)
- Configurable promotion thresholds, supervisor reassignment offers, persistent acceptance history and clearance-filtered assignments and search records.
- Three temporary non-canon test assignments and one restricted memorandum; no canonical story content.
- Fixed training-specific evaluation text for new fixtures; disabled original training reset after promotion to preserve qualification history.
- Browser verification pending. Clearance is gameplay gating, not security for public source files.

## Prototype 009
- Owner approved playtest.
- Independent investigation states, case registry, multi-case archives and unread counts.
- Legacy single-case saves migrate on load and persist on next save. Existing notes and reports retained.
- Directory metadata comes from case definitions. Added multi-case tests. Only training case is player-visible; browser verification pending.

## Prototype 008
- Owner approved playtest.
- Shared official document and structured correspondence viewer in directory and evidence archive.
- Added local photographic asset support with alt text, full-size link and missing-image fallback. No new photographic clue or asset added to training case.
- Preserved original evidence IDs, facts and save format. Added document model and media path tests.
- Browser verification pending.

## Prototype 007
- Owner confirmed playtest and approved directory.
- Central Records Directory: explicit search, category filters, document preview and separate evidence collection.
- Empty queries return no records; request-only evidence remains gated. Existing training story and saves unchanged.
- Added directory regression tests. Future cases should use varied interconnected leads and consistent narrative records; no automatic clue suggestions.
- Browser verification pending.

## Prototype 006
- Owner confirmed live deployment, improved report layout, correct evaluation and email discovery.
- Refined report controls, evidence alignment, collapsible history and selected tab styling.
- Separated evidence relevance from support for the selected conclusion; contextual records are not penalized in displayed evaluations.
- Added searchable training email correspondence. Existing saves retained.
- Fixed search test order dependency, full-width tab styling and underlying contextual evidence scoring. Added regression tests. Narrative continuity review required for new records; canonical registry remains private and pending. Browser verification pending.

## Prototype 005
- Added confirmed development-only training reset under Employee profile; preserves career mode and saved notes. Added reset regression test.
- Added assignment lifecycle, supervisor evaluations, unread communications, report confirmation and clearer database guidance.
- Fixed misleading factual/evidence feedback; existing reports are evaluated on display without rewriting saves.
- Completed cases remain accessible in archives; supplementary reports do not increase completion count.
- Browser verification pending.

## Prototype 004.1
- Player reported empty assignment workspace on 004. Suspected stale JavaScript; root cause not confirmed.
- Versioned entry resources and investigation imports; added visible initialization fallback and error handling.
- Existing saves unchanged. Owner confirmed the assignment loaded and played through after deployment.

## Prototype 004
- Separated About version and About game into two sections on the same page.
- Added investigation engine, training assignment, evidence discovery, requests, saved report drafts and report history.
- Added corrective supplementary reports and permanent report locking; evidence remains accessible.
- Added archive access and completion tracking.
- Fixed report evaluation visibility after submission and outdated About description.
- Public training scenario is non-canon; narrative consequences are illustrative. Browser testing pending.

## Prototype 003
- Extracted interface CSS, application code, storage and public records into modules.
- Added versioned career storage with legacy migration and storage failure handling.
- Added automated storage and search tests and CI configuration; six tests passed.
- Updated About disclosure with owner-approved wording.
- No investigation gameplay or payment system added.

## Prototype 002
- Employee terminal, navigation, database search and persistent notebook.
- Prepublication fixes: corrected build label and added warning before leaving unsaved notes.
- Source reviewed; browser testing not independently completed.

## Prototype 001
- Main menu, career setup, consequence modes and local saves.
- Reduced title prominence following owner feedback.
