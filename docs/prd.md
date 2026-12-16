# Product Requirements Document: Cadence Urban Cycling Club

- Repository: `w0021-urban-cycling-club`
- Concept: Urban cycling club and ride route guide
- Owner: gtkrshnaaa
- Status: Implemented (v1)
- Design direction: Energetic Swiss cycling design with electric cobalt, lime, and speed lines

## 1. Product Summary
Cadence Club is a design stock urban cycling club site with a tested route book, weekly ride guide, ride plan tray, and club journal.

## 2. Goals
- Present each route with distance, climbing, surface, and use case.
- Make weekly rides and joining the club clear.
- Share practical repair and riding notes.
- Deliver an energetic Swiss cycling design distinct from all other stock sites.

## 3. Non-Goals
- No user accounts, payments, or backend service in v1.
- No third-party booking, ticketing, or e-commerce API integrations.

## 4. Target Audience
Urban cyclists, commuting riders, and weekend groups looking for tested local loops and a welcoming club.

## 5. Brand and Visual Direction
Crisp white canvas with electric cobalt, acid lime, and charcoal, Saira Condensed display type, Plus Jakarta Sans body copy, diagonal speed stripes, angled corner cuts, and elevation-bar card motifs. This repository ships a bespoke `src/styles/site.css` with no shared stock template stylesheet.

## 6. Routes and Information Architecture
| Route | Purpose |
| --- | --- |
| `index.html` | Home with hero, featured items, story band, journal preview, and visit call to action |
| `pages/routes.html` | Route book catalog with search, filters, and plan |
| `pages/routes/<slug>.html` | Eight detail pages with facts, notes, and related items |
| `pages/journal.html` | Journal index |
| `pages/journal/<slug>.html` | Four full journal articles |
| `pages/rides.html` | Club Rides |
| `pages/join.html` | Join |

## 7. Content Model
- Catalog item: id, name, category, price, unit, badge, short copy, description, notes, story, four fact pairs (Distance, Climb, Surface, Best for), three detail sections, tint, and Three.js model metadata.

## 8. MVP Features
- Home, catalog, eight detail pages, journal index and four articles, and 2 info pages.
- Live search, category filters, empty state reset, quick look modal with focus trap, favorites, and persistent weekend ride plan drawer.
- Eight procedural Three.js renders screenshotted through headless Chromium and optimized to 720px PNGs.
- Automated Playwright coverage and sealed 100/100 visual verification evidence.

## 9. Interaction and State
- Storage prefix: `urban-cycling-club` for favorites and weekend ride plan state in localStorage.
- Modal and drawer trap focus, close on Escape, and restore focus on close.

## 10. Accessibility and Performance
- Semantic landmarks, skip link, visible focus rings, live status region, and zero automated axe violations.
- Images use intrinsic dimensions, lazy loading below the fold, and compressed optimized PNG renders.

## 11. Technical Constraints
- Static HTML, modular CSS, and classic deferred JavaScript through `window.CadenceClubApp`.
- Works from `file://` and from an unprivileged nginx container with dynamic 50% host resource caps.
- Pinned dependencies: `@axe-core/playwright` 4.14.1, `@playwright/test` 1.65.2, `three` 0.187.0.

## 12. Implementation Status
All PRD routes, data models, interactions, Three.js item renders, automated checks, and sealed verification evidence are implemented in v1. Verification package: `tests/verifications/tasks/task-002-urban-cycling-club/VERIFICATION.md`.
