# CLAUDE.md — Substrate


## Project

**Type:** Development  
**Status:** Active. Phase 1 (interface) done, Phase 2 (curriculum) next  

## Project-Specific Rules

- Read `docs/design-system.md` before changing anything visual. Colours carry meaning; use tokens, not hex values.
- Content is typed data in `src/content/`. Do not put lesson text in components.
- Do not invent device specifications. Mark unfinished things with `<Status>`.
- One learner: no accounts, social features, points, streaks or rankings.
- Before finishing: `npm test`, `npm run typecheck`, `npm run build`.

## Notes

- Monaco and Mermaid were left out on purpose: the annotated code block and the React Flow and SVG diagrams cover the need. Add Monaco when a lesson has code to edit.
- The THREE.Clock console warning comes from React Three Fiber, not this code.
- drei `Html` labels need the `portal` set in `Studio.tsx`. Without it the first label disappears.
