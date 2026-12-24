# Substrate

A personal, interactive way to learn how technology works, from moving charge to thinking machines.
For one learner, on one computer. No accounts, no server, no tracking.

**Status:** Phase 1 complete (interface and frontend foundation). Phase 2 writes the curriculum.
**Started:** December 2026

## Run it

```powershell
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Checks the content links, search, atlas, logic, CPU and physics models |
| `npm run typecheck` | TypeScript |
| `npm run build` then `npm run preview` | Production build, served locally |

## Where things live

```
src/
  content/       Everything the learner reads. Typed data, no components.
  lib/           State, search, atlas graph, and the models behind the labs. Tested.
  components/ui        Controls, dialogs, code, equations, text motion
  components/shell     Sidebar, header, search palette, quick note
  components/diagrams  Scroll stories, wave field, charts, the 3D stage
  illustrations/ Line drawings of devices, subjects and gates
  three/         3D scenes, each loaded only when needed
  labs/          Six interactive instruments
  pages/         One file per route
  styles/        Design tokens and global rules
docs/design-system.md   How it should look, move and sound
```

## Adding content in Phase 2

- **A lesson:** add an object to `src/content/lessons.ts`. Give each section a `simple` and a `technical` version. The page, contents rail, search and progress pick it up. Then set `lesson` on its module in `paths.ts`.
- **A term:** add it to `glossary.ts`, then write `[[term-id]]` in any lesson text.
- **A subject, device or path:** add it to `domains.ts`, `devices.ts` or `paths.ts`. `npm test` fails if a link points nowhere.
- **A new lesson visual:** register it in `visuals` in `src/pages/Lesson.tsx`.

## What is still a prototype

- One full lesson, "How Wi-Fi works". The other 14 path modules say "Lesson planned for Phase 2".
- Two devices come apart in 3D (smartwatch, robot arm). The other ten are explorable drawings, marked "Prototype view".
- Device interiors are representative layouts, not teardowns of real products.
- Lab models are simplified, and each one says how under its picture.

Notes, bookmarks and progress live in this browser's local storage under the key `substrate`. Clearing site data removes them.
