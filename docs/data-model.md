# Data model

[Back to the overview](../README.md)

Two kinds of data never mix: the **content**, which is part of the program and the same for everybody, and the **records** of the learner, which exist only in one browser.

## Content

```mermaid
flowchart LR
  D[Domain, 12] --> S[Subject, 55] --> C[Chapter, 90] --> T[Topic, 306] --> U[Subtopic] --> L[Lesson, 1193 planned]
  T -- "needs, with a reason" --> T
  L -- "content id" --> X[Lesson text, 181 written]
  X --> R[Source]
  X --> G[Glossary term]
  X --> V[Visualization]
  T --> V
  T --> E[Experiment]
  T --> P[Project]
  X --> Q[Question]
```

| Type | File | Worth knowing |
|---|---|---|
| `Domain`, `Subject`, `Chapter`, `Topic`, `Subtopic` | `src/curriculum/types/` | A topic exists once. `prerequisites` carry a reason. The level follows from what must be known first |
| Lesson in the plan | row in `src/curriculum/subjects/<domain>.ts` | Title, objective, minutes. It is available when it names a text |
| `Lesson` | `src/content/types.ts` | Thirteen sections made of blocks, questions, links, sources |
| `Visualization` | `src/visualizations/types.ts` | Settings, a model of one of four kinds, parts, tour, limits |
| `Experiment` | `src/labs/experiments/types.ts` | Each step has a `when` that looks at what the simulation reports |
| `Device`, `CaseStudy` | `src/devices/types.ts` | Case studies carry the kind of evidence for each fact |
| Project, table, tool, protocol, fault, incident, flaw | in the folder of the field | Links are checked against pages that exist |

Ids are permanent. They are in progress, bookmarks, cards and links of the learner. Titles may change.

## Records of the learner

| Key in the browser | Version | What is in it |
|---|---|---|
| `substrate` | 6 | Theme, mode, lesson progress, topics, answers, ticks on projects, bookmarks, notes, history |
| `substrate-learning` | 1 | Profile, preferences, personal paths, goals, sessions, recorded time by day, revision cards, attempts at assessments, evidence of skills, portfolio, searches |
| `substrate-lab` | 1 | Experiments in progress and finished, saved benches |
| `substrate-security` | 1 | The threat model and the decisions in the watch room |
| IndexedDB `substrate-files` | | Pictures of notes and projects, and the state from before the last opened copy |
| `substrate-tutor` | | Settings of the tutor. The key is kept for the session only, unless the learner asks for more. **Never in a copy** |
| `substrate-log` | | The last 20 technical faults. Never in a copy |
| `substrate-draft` (session) | | A quick note that is not saved yet |
| `substrate-damaged…` | | Data that could not be read, put aside |
| Cache of the service worker | | Pages for offline use. Holds nothing personal |

Progress, mastery, skill levels, achievements, streak, timeline and charts are **not** stored. They are worked out from the records above through `useRecords()`, so they cannot contradict them.

## Reading, changing, joining

- **Nothing gets in unchecked.** From storage and from files, every entry passes `learning/read.ts`, `readMain`, `readLab` or `readKept`. Unknown fields are dropped, lengths are limited, and a damaged entry does not take the others with it.
- **A change to the shape** needs a new `version` in its store and a step in `migrate`. Examples: version 5 of `substrate` moved former domains and turned notes without folders into notes with one, and version 7 moved the addresses of saved pages, visits and notes to the new navigation.
- **Two windows** are joined entry by entry against the last state both knew (`learning/tabs.ts`).

## The file of a copy

```json
{ "format": "substrate-backup", "version": 1, "made": 1798502400000,
  "data": { "main": {}, "learning": {}, "lab": {}, "security": {}, "pictures": [] } }
```

At most 150 MB. How to make and use one: [Deployment, copies and recovery](deployment.md#copies-and-recovery).
