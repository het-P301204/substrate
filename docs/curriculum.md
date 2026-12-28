# Curriculum and lessons

[Back to the overview](../README.md)

What there is to learn, how a lesson is built, and how to add to it. Which lessons are written and which are only planned: [curriculum inventory](reports/phase-12/03-curriculum-inventory.md).

## Structure

Domain > Subject > Chapter > Topic > Subtopic > Lesson, as typed data in `src/curriculum/`. No components, no lesson text.

| Folder | What it holds |
|---|---|
| `types/` | The shape of everything below |
| `domains/` | Five layers, twelve domains, four levels, the eight questions every subject answers |
| `subjects/` | One file per domain, with its subjects, chapters, topics and lesson plans |
| `prerequisites/` | What a topic needs, what it unlocks, what is still missing |
| `knowledge-graph/` | Every dependency with its reason, links between domains, six threads to follow |
| `learning-paths/` | Eighteen paths, each made of modules that point at topics |

A topic exists once. Paths and related links point to it by id, so nothing is written twice.

**Planned, available, completed.** A lesson is *planned* until its text exists, then *available*. A topic is *completed* only when the learner says they understand it. The app never shows a plan as a lesson.

**Ids are permanent.** Titles can change freely. Ids are in saved progress, bookmarks and links.

## How a lesson is built

Up to thirteen sections, always in this order, under the same names: Introduction, The simple version, The fundamentals, How it works inside, See it work (made from the visualizations), Going deeper, In the real world, Part by part, How it fits together, Security and failure, Key takeaways, Check yourself, What's next.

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
- **A device, a scenario or a case study:** see [Fields and devices](fields.md).
- **A new lesson visual:** add it to `src/components/lesson/visuals/`, then register it in `LessonVisual` (types) and `visuals` (`Blocks.tsx`).
