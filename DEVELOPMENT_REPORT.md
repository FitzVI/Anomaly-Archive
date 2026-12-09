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
