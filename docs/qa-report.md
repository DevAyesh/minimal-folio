# Portfolio QA

The local preview runs at http://127.0.0.1:3210. Port 3000 was already occupied. No external deployment was made.

## Visual review

Playwright captured the reference at 1920×1080, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812 and 360×800. The same dimensions were used for the implementation. Private evidence includes 160 reference PNGs across eight routes, 140 implementation PNGs across seven routes, paired images for the four directly comparable pages and homepage overlays. See .qa/reference, .qa/final and .qa/comparison locally. No reference artwork ships with the site.

1. Compared the desktop and phone grids. Kept the hero square at 288px desktop, 342px on the 390px phone. Adjusted the three statistics to equal widths, including the unpadded first cell.
2. Tightened the portrait crop, softened the halftone and faded the shoulders. Fitted the full email on one line and moved its copy action beside the label. The longer name wraps on desktop, and the supplied bio adds height.
3. Rechecked 320px, tablet and widescreen layouts. Adjusted mobile project icon sizes, small labels, menu touch areas and the final tour steps so the panel clears the contact links. Compared both themes and modal states.

The heading origins matched at all ten widths on home, projects, stack and experience. The 1280px home heading starts at (768,112), and the 390px heading at (24,511). This comparison describes geometry, not pixel identity. The desktop profile uses an existing public portrait and the developer’s own text. Stronger secondary text contrast, simplified utilities, project-based stack grouping and the absence of commercial rows, affiliations and unverified history are intentional.

## Screenshots

[Desktop light](../.qa/review/desktop-light.png) · [Desktop dark](../.qa/review/desktop-dark.png) · [Mobile light](../.qa/review/mobile-light.png) · [Mobile dark](../.qa/review/mobile-dark.png)

[Projects](../.qa/final/projects-1440-full.png) · [Project detail](../.qa/final/projects-popcorn-1440-full.png) · [Experience empty state](../.qa/final/experience-1440.png) · [Stack](../.qa/final/stack-1440-full.png)

[Navigation](../.qa/review/menu.png) · [Search](../.qa/review/palette.png) · [Typing](../.qa/review/typing.png) · [Copied](../.qa/review/copied.png) · [Tour offer](../.qa/review/tour-offer.png) · [Tour](../.qa/review/tour.png)

## Scope

The route tests cover published pages, no-content states, unknown paths, refresh, history, image enlargement, shortcuts, navigation, tour persistence, themes and typing. Tests emulate reduced motion. The clipboard tests inject success and failure responses, and Chrome's actual clipboard matched the mailto address in the screenshot run. No external mail client was launched. The local WebKit test launcher used extracted Ubuntu libavif16 and its dependencies in .qa. No system packages were installed. Browser engines ran on Linux. Physical devices, production hosting, live field metrics, screen reader output, theme flash at every frame and external profile ownership were not independently tested.

The production build warns about a localhost social metadata origin without a configured domain. Set the deployment URL as described in README.md. Empty sections are hidden from navigation. The missing content checklist records the remaining publishing decisions.

## Lighthouse

Local production home page, mobile simulation in Chrome with Lighthouse 12. These are lab samples on a shared development machine. No field INP was measured.

| Metric | Initial | After optimization |
| --- | ---: | ---: |
| Performance | 49 | 79 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| Largest contentful paint | 6.5 s | 2.503 s |
| Cumulative layout shift | 0 | 0 |
| Total blocking time | 1,980 ms | 770 ms |

The first trace showed the full PNG loading alongside the optimized portrait for the CSS mask. The final version reuses one 26,902-byte WebP for both, gives it high fetch priority, and draws the annual calendar using five SVG paths. Performance still falls short of 95 and LCP is marginally above 2.5 seconds. JavaScript execution and main-thread work remain the largest diagnostics. Recheck after deployment with field data. Raw reports are stored in .qa/lh-first.json and .qa/lh.json.

## Interface review

- src/app/globals.css — corrected address wrapping, reduced-motion behavior, touch spacing and tour overlap.
- src/components/Tools.tsx — native dialogs restore focus during cleanup. Copy feedback announces success and errors.
- src/components/Shell.tsx — keyboard actions ignore editable controls. Theme preferences persist, and dialog controls are labelled.
- src/app/page.tsx — portrait has explicit sizing, priority and alt text. Unavailable activity data drops out independently.

## Final checks

The production build generated 18 static pages. Type checking and lint passed, along with three Vitest tests. All 15 Playwright cases passed across split runs, five each on Chrome, Firefox and WebKit. A combined run was interrupted after Chrome finished, so Firefox and WebKit were rerun separately. The final added test checks filtering, editable-field shortcut suppression and focus restoration. Geometry was checked again after optimizing the portrait and graph. All 40 heading positions still matched.
