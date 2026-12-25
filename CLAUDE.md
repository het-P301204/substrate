# CLAUDE.md — Substrate


## Project

**Type:** Development  
**Status:** Active. Phases 1 (interface), 2 (curriculum), 3 (lesson engine, 15 lessons), 4 (visualization engine, 66 visualizations; built after 6), 5 (device explorer: 33 devices, 7 scenarios, 6 case studies) and 6 (Engineering Lab: 10 labs, 79 experiments) done. Phase 7 needs explicit instruction  

## Project-Specific Rules

- Read `docs/design-system.md` before changing anything visual. Colours carry meaning; use tokens, not hex values.
- Curriculum structure is typed data in `src/curriculum/`, lessons in `src/content/`, everything about devices in `src/devices/`. Do not put text in components.
- Curriculum ids are permanent: progress, bookmarks and links use them. Change titles, not ids.
- A lesson is "available" only when its text exists. Never show a planned lesson as finished.
- Lessons follow the sections in `README.md`, in Simple and Technical. Both must be true. Cite sources from `src/content/sources.ts`, and open a page before adding it.
- Do not invent device specifications. Device pages describe typical devices. Facts about real products belong in a case study, each with its evidence (`verified` only if a published specification was opened) and source. Mark unfinished things with `<Status>`.
- Every line in a device diagram must be a real connection, never one drawn to fill the grid.
- A visualization (`src/visualizations/`) keeps model, drawing and texts in separate files. Nothing moves that its model did not calculate. Every part that can be chosen is explained, every tour stop is valid, and `limits` says what is left out.
- Lab engines in `src/labs/` stay free of React, and are tested against known results. Every experiment step has a `when`, and a script in `experiments.test.ts` that finishes it. Say what a model leaves out.
- Never run typed code with `eval` or `Function`. New abilities go into the virtual machine's library (`microcontroller/language.ts`). Anything loaded from a file or storage passes `checkConfig` first.
- The lab's security experiments explain protections on made-up devices. No instructions for attacking real ones.
- One learner: no accounts, social features, points, streaks or rankings.
- Before finishing: `npm test`, `npm run typecheck`, `npm run build`.

## Notes

- Mermaid is used for flowcharts, sequences and state diagrams in lessons, and loads only when one is near. The code editor in the lab is CodeMirror, not Monaco: it works on phones and is a fraction of the size. It loads only with a lab that has code.
- The THREE.Clock console warning comes from React Three Fiber, not this code.
- React Flow is version 13: changes are applied with `changes.applyTo(nodes)`, and `fitView` needs measured nodes. The lab boards share `src/labs/engine/BoardEditor.tsx`.
- drei `Html` labels need the `portal` set in `Studio.tsx`. Without it the first label disappears.
