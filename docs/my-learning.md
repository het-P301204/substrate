# My learning

[Back to the overview](../README.md)

At `/learning`: what to do next, and a record of what was done. Everything is optional, and nothing leaves the browser unless the learner sets up a tutor that needs it.

| Page | What it does |
|---|---|
| My Learning, the front page | Where one is, the way back into the lesson and to each of its parts, one suggestion and why, how it is going, one question a day, an experiment that fits, the last steps, dates and goals. Its parts can be moved and hidden |
| Paths | Fifteen predefined paths (`tracks.ts`) and eighteen that answer one question, copied into a personal path that can be changed freely. Milestones, dates, pause, difficulty, gaps |
| Knowledge graph | All 306 topics and what they build on, by path, domain, level or topic, with the learner's state on each |
| Tutor | Answers from the lessons without artificial intelligence. Optionally Claude, or a model on this computer (Ollama, LM Studio) |
| Revision | Cards from lessons, glossary and the learner, with intervals after the idea of SM-2 |
| Assessments | Eleven kinds of questions about a topic, chapter, domain or path, for practice or with a clock |
| Notes | Markdown with formulas, code, diagrams and pictures, in folders, with tags and links in both directions |
| Goals, Calendar | Aims counted from the records. Planned sessions next to what follows from goals, paths and revision. Export as `.ics` |
| Skills, Portfolio | 32 skills, each with the proof it rests on. Projects in eleven categories, with export |
| Analytics, Achievements | Charts with their tables, six reports, thirteen marks, and a timeline |
| Preferences, Your data | Everything adjustable. Copies, export, deletion, offline use |

**Who keeps what.** Every fact has one home, and whatever can be worked out is worked out each time.

| Home | What |
|---|---|
| `substrate` (`lib/store.ts`) | Lesson progress, topics, answers, ticks on projects, bookmarks, notes, history, theme |
| `substrate-learning` (`learning/store.ts`) | Profile, preferences, paths, goals, sessions, recorded time, cards, attempts, evidence of skills, portfolio, searches |
| `substrate-lab`, `substrate-security` | Experiments and saved benches, the security workspaces |
| IndexedDB `substrate-files` | Pictures |
| `substrate-tutor` | Settings of the tutor, and its key only if the learner asks for it. Never part of a copy |

Progress, mastery, skill levels, achievements, the timeline and all charts are functions of these records (`progress.ts`, `skills.ts`, `history.ts`), read through `useRecords()`.

- **Finished is not mastered.** Mastered asks for right answers on different days, or for cards known over three weeks. A guess never counts.
- **Recommendations** (`recommend.ts`) never point past an open prerequisite, unless the learner skipped it. Each says why.
- **A skill** is never set by hand. "Demonstrated" needs a finished project that shows something: words about the result, a picture or a link.
- **Time** counts only while the page is in front and somebody is active. Everything else is called an estimate.
- **A question** is written in `learning/questions/bank/<domain>.ts`. The checks of the lessons join them on their own. `bank.test.ts` checks their form.
- **When the browser is full,** changes wait in one queue, a notice says so, and nothing is claimed to be saved. Data that cannot be read is put aside as `substrate-damaged`.
- **Two windows** are joined entry by entry against the last state both knew (`tabs.ts`).
- **From storage or a file** nothing gets in without `read.ts` or `readMain` in `backup.ts`.
- **A new version of the data** gets a number in its store and a step in `migrate`.
- **The tutor** knows its providers through one interface (`tutor/types.ts`). Links in an answer are checked against the pages that exist.
- **Offline** works in the production build only (`npm run build`, `npm run preview`): what was opened, or all lessons after one click on Your data. A server must answer unknown addresses with `index.html`.
