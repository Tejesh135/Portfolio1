# Browser verification — 7 December 2026

Production build: PASS (Next.js 16.2.9, TypeScript, all 16 generated pages). Focused component lint: PASS with 10 existing next/image advisory warnings. git diff --check: PASS.

Chrome was used interactively and through repeatable browser actions against the production server. Screenshots were inspected at 1440 x 900 and 390 x 844. A 1036 x 751 desktop viewport was also inspected during development.

## Passed browser checks

- CRT auto opening completes; original three-stage opening remains.
- Native wheel changes document scroll; no wheel/touch interception remains in PortfolioExperience.
- Document beginning and final boundary are reachable; progress ends at exactly 100%; previous/next disable at their boundaries.
- All seven chapter buttons align the selected chapter.
- All seven chapters' complete inner content is readable within their measured distances.
- Project case study opens and Escape closes it; original credential image loads.
- Mobile uses vertical reading, has no document horizontal overflow or nested chapter scrollers, keeps controls visible, and reaches Contact.
- Reduced-motion mode removes horizontal enhancement and all chapter transforms.
- Returning from reduced motion restores the desktop enhancement without reloading.
- Browser console: no errors in the final local test session.

## Limits

Mobile checks use Chrome emulation, not a physical phone. No 60fps guarantee or Safari/Firefox certification is claimed. Booking/interview routes and backend submissions were not end-to-end audited. No messages, bookings, emails or AI requests were submitted. Existing dependency audit reports 24 vulnerabilities (11 moderate, 10 high, 3 critical); this presentation-only change does not upgrade dependencies. Build retains an existing metadataBase advisory.

The browser checks found and drove fixes for scroll anchoring, fractional-pixel end distance, mobile stale transforms and fixed controls, competing legacy chapter CSS, and interrupted smooth chapter-button navigation. Native continuous scrolling remains separate from direct chapter-button positioning.

Additional regression pass: the full suite also passes at 1515 x 771 after correcting focus reveal to leave already-visible controls stationary. Signed-in Chrome testing against the Vercel preview exercised native wheel/PageDown, Ctrl+End and observed the exact final boundary. Hosted testing continues on the final pushed revision.

Final dialog keyboard verification: focus lands on Close after the opening transition; Shift+Tab cycles to the last dialog link, Tab cycles back to Close, and Escape closes and returns focus to the case-study control. Native touch swipe emulation also passed at 390 x 844.
