# Contributing

Read [CLAUDE.md](CLAUDE.md) first: it holds the rules of the project in short form. Then the document of the part you want to change, from the list in [README.md](README.md).

## Before you start

```powershell
npm install
```
```powershell
npm run dev
```

The end-to-end tests use Chrome if it is installed. Otherwise: `npx playwright install chromium`, and set `PW_CHANNEL` to an empty text.

## How code is written here

- **TypeScript, strict.** No `any` where a type is possible. Types are the first documentation.
- **Small files with one task.** A comment says why, not what.
- **Text is data.** Components contain names of controls and nothing longer.
- **Models are separate from drawings,** have no React in them, and are tested against results worked out another way.
- **Tokens, not values.** Colours, sizes, distances and times come from `src/styles/tokens.css`. Read [Design system](docs/design-system.md) before changing anything visual.
- **No new dependency** without a reason that holds. Check its licence, its size and who looks after it.
- **Plain English.** Short sentences, no superlatives, no invented numbers.

## Components

- Look in `components/ui` first: `Button`, `ButtonLink`, `Switch`, `Slider`, `Select`, `Dialog`, `Empty`, `Loading`, `Go` for links.
- Everything works with the keyboard, has a visible focus and a name. Controls are at least 24 px, better 36 px and more.
- Think of three states besides the normal one: nothing there yet, still loading, failed.
- With reduced motion, everything stays readable and usable.
- A wide thing (table, diagram, code) scrolls inside its own box. The page never scrolls sideways.

## Adding things

| What | How | Where it is described |
|---|---|---|
| A **domain** | An entry in `src/curriculum/domains/`, a file in `subjects/`, a drawing in `illustrations/DomainArt.tsx`, a line in the atlas (`lib/atlas.ts`). Rare: the twelve were chosen with care | [Curriculum](docs/curriculum.md) |
| A **topic** or **lesson** | A row in the subject file, the text, one summary line, its visualizations, questions for the bank | [Curriculum](docs/curriculum.md#adding-content) |
| A **visualization** | A row in the catalogue, a model, a drawing, texts, a tour, limits | [Visualizations](docs/visualizations.md) |
| A **laboratory** or **experiment** | A room in `rooms.ts`, lines in the catalogue, texts, and a script that works through each experiment | [Laboratory](docs/laboratory.md) |
| A **project** | A line in the catalogue of its field, and one file. `checked` says exactly what was run | [Fields](docs/fields.md) |
| A **device** or **case study** | An entry, an outline, a profile. Facts about products need evidence and a source | [Fields](docs/fields.md#the-device-explorer) |
| A **source** | Open the page, then add it once to `src/content/sources.ts` | [Curriculum](docs/curriculum.md#adding-content) |

A lesson is finished when both modes are complete, every number was calculated again, every source was opened, and `npm test` accepts it. Say honestly who checked it and how. Never call something validated that nobody with knowledge of the field has read.

## Tests

| Command | Time here | What it covers |
|---|---|---|
| `npm test` | 15 seconds | Content, links, engines, experiments, records of the learner |
| `npm test -- src/labs` | seconds | One part |
| `npm run typecheck` | seconds | Types |
| `npm run build` | seconds | Needed before the next two |
| `npm run test:e2e -- --project=desktop` | two to three minutes | Journeys, routes, failures, offline use, accessibility |
| The same with `PW_SLOW=4` | several times longer | Chrome made four times slower. Finds tests that act before a page is ready |
| `npm run crawl -- --port 4173 --width 390` | some minutes | Every link and every page at one width, with `npm run preview` running |

New behaviour comes with a test. A failing test is repaired, not removed.

## Reporting a fault

Say which page, what you did, what you expected and what happened. Add the browser, the size of the window, and the list from Your data, “If something goes wrong”. Read it once before you send it. For weaknesses see [Security and privacy](docs/security.md#reporting-a-weakness).
