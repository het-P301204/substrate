# CLAUDE.md — Substrate


## Project

**Type:** Development  
**Status:** Active. Phases 1 (interface), 2 (curriculum), 3 (lesson engine, 15 lessons) and 5 (device explorer: 33 devices, 7 scenarios, 6 case studies) done. The user went from 3 to 5: Phase 4 was never requested here. Phase 6 needs explicit instruction  

## Project-Specific Rules

- Read `docs/design-system.md` before changing anything visual. Colours carry meaning; use tokens, not hex values.
- Curriculum structure is typed data in `src/curriculum/`, lessons in `src/content/`, everything about devices in `src/devices/`. Do not put text in components.
- Curriculum ids are permanent: progress, bookmarks and links use them. Change titles, not ids.
- A lesson is "available" only when its text exists. Never show a planned lesson as finished.
- Lessons follow the twelve sections in `README.md`, in Simple and Technical. Both must be true. Cite sources from `src/content/sources.ts`, and open a page before adding it.
- Do not invent device specifications. Device pages describe typical devices. Facts about real products belong in a case study, each with its evidence (`verified` only if a published specification was opened) and source. Mark unfinished things with `<Status>`.
- Every line in a device diagram must be a real connection, never one drawn to fill the grid.
- One learner: no accounts, social features, points, streaks or rankings.
- Before finishing: `npm test`, `npm run typecheck`, `npm run build`.

## Notes

- Mermaid is used for flowcharts, sequences and state diagrams in lessons, and loads only when one is near. Monaco is still left out: add it when a lesson has code to edit.
- The THREE.Clock console warning comes from React Three Fiber, not this code.
- drei `Html` labels need the `portal` set in `Studio.tsx`. Without it the first label disappears.
