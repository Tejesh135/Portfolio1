# Native-scroll cinematic portfolio

## Basis and preservation

Implementation starts from motion-only-portfolio at 5e4109dbf1c60052abfdb1186735f23fe97264ed. Compared against original v2-interactive-portfolio-2026-12-03 at 5d0676e97040b568f21d8bc4bc0b20a7ec71add9. All seven original DOM chapters, CRT opening markup/timing, branding, project data, links and public assets are retained. No screenshot/image replacement or canvas-based text is introduced.

## Representative implementation research

- [Eduard Bodak's own implementation walkthrough](https://tympanus.net/codrops/2025/07/29/built-to-move-a-closer-look-at-the-animations-behind-eduard-bodaks-portfolio/): reviewed actual markup and timeline code. His choice to let one scroll system own progress is the applicable principle. Use limited card depth; avoid two systems competing for transforms.
- [Joseph Santamaria's portfolio case study](https://tympanus.net/codrops/2026/04/28/more-than-a-portfolio-building-a-scroll-driven-3d-world-with-something-to-say/): reviewed scene transitions and asset/performance discussion. A coherent world and deliberate chapters are useful references. Its Observer-driven snap sequences are intentionally not adopted because this portfolio requires continuous native reading.
- [Bruno Simon's public World implementation](https://github.com/brunosimon/folio-2019/blob/master/src/javascript/World/index.js): reviewed scene composition, separate controls/resources and staged reveal. Keep the original opening as a distinct lifecycle; don't transplant the vehicle/game navigation into an editorial portfolio.
- [Codrops sticky-section implementation](https://tympanus.net/codrops/2024/01/31/on-scroll-animation-ideas-for-sticky-sections/): use CSS sticky to keep a stage in view while real document distance supplies progress.
- [Official GSAP ScrollTrigger guidance](https://gsap.com/docs/v3/Plugins/ScrollTrigger/): native scroll progress, function-based end distance, refresh after layout changes, scoped cleanup. No Observer, normalizeScroll or scrollerProxy is necessary here.
- [Official Lenis guidance](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger): reviewed synchronization through ScrollTrigger.update and GSAP's ticker. Lenis is deliberately omitted: native input is the requested baseline and needs no extra smoothing clock.

These are representative primary implementation sources, not indiscriminate scraping. Reference sites were studied through their source/case studies; they are not claimed as interactively audited.

## Motion architecture

The browser's document scroll is the only source of travel. A sticky desktop stage holds seven actual HTML chapters. Each measured segment allocates content overflow plus a short reading hold, then one horizontal viewport transition. ScrollTrigger updates the track and each chapter's content offset from the same native scroll position. Travel is reversible, unsnapped, and has no gesture locks. Chapter buttons set the native document position directly. Page/arrow/Space/Home/End behavior remains browser-owned.

Perspective is limited to 3 degrees and 18px of depth during transitions. Card hover is limited to 3 degrees. Mobile (900px and below) and reduced-motion preference use the same chapters in normal vertical document flow, with no chapter scrollers. Focus entering offscreen desktop content reveals the appropriate chapter and reading position. Dialogs trap focus, close with Escape, and return focus.

Measurements refresh on content resize, viewport/media changes, image loads and font readiness. Total distance rounds upward to an integer so fractional CSS pixels cannot leave progress at 99.9989%. Scroll anchoring is disabled inside the moving stage. All listeners, observers and ScrollTrigger instances are cleaned up on unmount.

## Review boundaries

This change concerns portfolio presentation and navigation. It does not validate AI backend responses, credentials, scheduling submissions, external service availability, or contact-email delivery. The existing contact form prepares a mailto draft. Dependency audit findings are inherited; no dependency upgrades are included.
