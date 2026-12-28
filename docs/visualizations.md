# Visualizations

[Back to the overview](../README.md)

133 drawings and 3D models at `/visualizations`, in the lessons (section “See it work”), on topic pages and in search. Everything is in `src/visualizations/`.

| Folder | What it holds |
|---|---|
| `types.ts` | Visualization, ComponentMetadata, SimulationParameter, SimulationState, VisualizationStep, DiagramNode, DiagramConnection, Signal, DataFlow |
| `engine/` | `useSimulation.ts` (settings, time, tour, choice: no drawing), `Player.tsx` (the frame and controls around every one), `Viewport.tsx` (zoom and scrolling), `Embed.tsx` (inside a lesson) |
| `shared/kit.tsx` | The pieces every drawing is made of: Part, Box, Wire, Traveller, Plot, Cells, Toggle |
| `diagrams/` | Boxes and connections as data, for systems with messages on the way |
| `components/` | 3D bodies as data, and the same bodies as a flat drawing for browsers without WebGL |
| `<subject>/` | `models.ts` (calculations, no React), `scenes.tsx` (drawings), `index.ts` (texts, parts, settings, tour) |
| `catalogue.ts` | One line for each, its topics, and which lesson shows what. The only part loaded at the start |

A model is one of four kinds: `still` (depends on settings only), `frames` (a process with countable moments, both directions), `clock` (a formula with time in it) and `live` (the learner steers it).

- **Add one:** a row in `catalogue.ts`, and a definition in the subject's `index.ts`. To show it in a lesson, add its id to `inLessons`. The section then appears by itself.
- **A system diagram** needs no drawing code: a plan with boxes and lines, and `tell([...])` with moments such as `'amber sensor>adc: 0.74 V'`.
- **A 3D model** is a list of boxes, discs and rings in `components/bodies.ts`. The flat drawing is made from the same list.
- `visualizations.test.ts` draws every one with every setting at both ends, and checks that each explained part can be chosen, each stop of a tour is valid, and no number breaks. `models.test.ts` compares the calculations with results worked out another way.
