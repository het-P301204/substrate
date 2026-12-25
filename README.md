# Substrate

A personal, interactive way to learn how technology works, from moving charge to thinking machines.
For one learner, on one computer. No accounts, no server, no tracking.

**Status:** Phases 1 (interface), 2 (curriculum), 3 (lesson engine) and 5 (device explorer) complete. 15 lessons, 33 devices, 7 scenarios and 6 case studies are written. The rest of the curriculum is planned. Phase 4 (visualization engine) was not built as a phase of its own: the device explorer uses the diagrams, labs and 3D stage of Phases 1 and 3.
**Started:** December 2026

## Run it

```powershell
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Checks the curriculum, content links, search, atlas, logic, CPU and physics models |
| `npm run typecheck` | TypeScript |
| `npm run build` then `npm run preview` | Production build, served locally |

## Where things live

```
src/
  curriculum/    What there is to learn, in what order and why. Typed data, no components.
  content/       Lessons, glossary, comparisons, sources and labs. Typed data, no components.
  devices/       How things work: devices, scenarios, comparisons and case studies as data, and the components that show them.
  lib/           State, search, atlas graph, and the models behind the labs. Tested.
  components/ui        Controls, dialogs, code, equations, text motion
  components/shell     Sidebar, header, search palette, quick note
  components/lesson    Lesson blocks: diagrams, walkthroughs, formulas, comparisons, questions, visuals
  components/curriculum  Topic lists, filters and status marks
  components/diagrams  Scroll stories, wave field, charts, the 3D stage
  illustrations/ Line drawings of devices, domains and gates
  three/         3D scenes, each loaded only when needed
  labs/          Six interactive instruments
  pages/         One file per route
  styles/        Design tokens and global rules
docs/design-system.md   How it should look, move and sound
```

## The curriculum

Domain > Subject > Chapter > Topic > Subtopic > Lesson, as typed data in `src/curriculum/`. No components, no lesson text.

| Folder | What it holds |
|---|---|
| `types/` | The shape of everything below |
| `domains/` | Five layers, twelve domains, four levels, the eight questions every subject answers |
| `subjects/` | One file per domain, with its subjects, chapters, topics and lesson plans |
| `prerequisites/` | What a topic needs, what it unlocks, what is still missing |
| `knowledge-graph/` | Every dependency with its reason, links between domains, six threads to follow |
| `learning-paths/` | Fourteen paths, each made of modules that point at topics |

A topic exists once. Paths and related links point to it by id, so nothing is written twice.

**Planned, available, completed.** A lesson is *planned* until its text exists, then *available*. A topic is *completed* only when the learner says they understand it. The app never shows a plan as a lesson.

**Ids are permanent.** Titles can change freely. Ids are in saved progress, bookmarks and links.

## Adding content

- **Write a planned lesson**, in three places:
  1. `src/content/lessons/<domain>/<id>.ts`: the text. Copy a neighbour. TypeScript lists what is missing.
  2. `src/content/lessons/catalogue.ts`: one summary line, and any optional section it leaves out (`parts`, `security`).
  3. Its row in `src/curriculum/subjects/<domain>.ts`: put the id last. Set the minutes there too.

  It then appears everywhere: topic page, paths, search, filters, Previous and Next. Title, time, prerequisites and what it unlocks come from the curriculum, so they are never written twice.
- **A source:** add it once to `src/content/sources.ts`, after opening it, then `cite('id', 'what it supports.')`.
- **A topic:** add it to a chapter in `src/curriculum/subjects/<domain>.ts`. Every entry in `needs` gives a reason. The level comes from what must be known first.
- **A path:** add it to `src/curriculum/learning-paths/index.ts`.
- **A term:** add it to `glossary.ts`, then write `[[term-id]]` in any lesson text. A new abbreviation goes in `src/curriculum/abbreviations.ts`.
- **A device, a scenario or a case study:** see “The device explorer” below.
- **A new lesson visual:** add it to `src/components/lesson/visuals/`, then register it in `LessonVisual` (types) and `visuals` (`Blocks.tsx`).

## The device explorer

Everything about devices is in `src/devices/`. One page (`pages/Device.tsx`) shows them all.

| Folder | What it holds |
|---|---|
| `types.ts` | Device, DeviceProfile, DeviceComponent, DeviceWorkflow, DeviceScenario, CaseStudy and the rest |
| `device-categories/` | The ten shelves, and the five kinds of evidence |
| `device-profiles/` | `catalogue.ts` lists and draws every device. One file per device holds its text, loaded when opened |
| `device-components/`, `device-security/` | Parts and protections that many devices share, explained once and adjusted per device |
| `device-architecture/` | The order of the seven stages, and names used on every page |
| `device-scenarios/` | Seven stories across several devices, with things to switch off |
| `device-comparisons/` | Pairs that are easily confused. Any two devices can also be compared from their `specs` |
| `device-case-studies/` | Real products. Every fact carries its evidence and a source |
| `device-explorer/` | The React components |

- **Add a device:** an entry in `catalogue.ts` (parts with x, y, w, h on a 320 × 320 drawing), an outline in `illustrations/DeviceArt.tsx`, and `device-profiles/<id>.ts`. Copy a neighbour. TypeScript lists what is missing. The helpers in `write.ts` keep it short.
- **3D comes for free.** `three/Assembly.tsx` builds a model from the same numbers when the device has `cases` (the outline of its case, or `[]` for a bare board). `inner` adds a second model, such as a motherboard.
- **Scenarios:** each stage can say what happens `without` something: `{ internet: { text: '…', stops: true } }`. A key such as `'db+copy'` means both at once.
- **Evidence:** `verified` only for a published specification that was opened. A shop page is a `claim`. If the maker does not say it, use `unknown`, never a guess.

`src/devices/devices.test.ts` checks that every device has all its parts, that the seven questions are answered for every component, that no line in a diagram runs behind a box, that every switch matters, and that every link, term, formula and short form works.

## How a lesson is built

Twelve sections, always in this order, under the same names: Introduction, The simple version, The fundamentals, How it works inside, Going deeper, In the real world, Part by part, How it fits together, Security and failure, Key takeaways, Check yourself, What's next.

A section is a list of blocks. A plain string is a paragraph. Wrap blocks in `simply(...)` or `technically(...)` to show them in one mode only. Everything else appears in both.

| Block | Use it for |
|---|---|
| `concepts` | New words, before they are used |
| `walk` | A process, one step at a time, lighting up a diagram |
| `explorer` | Parts of a system: purpose, how it works, inputs, outputs, connections |
| `formula` | An equation with sliders and a plain-language result |
| `compare` | Two technologies, and situations to choose between them (`comparisons.ts`) |
| `mermaid` | Flowcharts, sequences and state diagrams |
| `visual` | One of the interactive drawings |
| `code`, `equation`, `chart`, `examples`, `note`, `expand`, `terms`, `statement` | The rest |

Each lesson's text is its own file and loads only when it is opened, so hundreds more will not slow the app down.

`npm test` fails if a link points nowhere, prerequisites form a circle, a topic is easier than something it needs, a subject misses one of the eight questions, or an abbreviation is not explained. For lessons it also checks every diagram, link, term, formula, question, source and reading time.

## What is still a prototype

- 964 of 979 lessons are plans: a title, an objective and a time, marked "Planned". Times are estimates.
- Device interiors are representative layouts, not teardowns of real products. 3D models are built from the drawings: positions are as drawn, thickness is simplified.
- The drone, earbuds and smart bulb have a drawing only, because they are not flat.
- Lab models are simplified, and each one says how under its picture.

Notes, bookmarks and progress live in this browser's local storage under the key `substrate`. Clearing site data removes them.
