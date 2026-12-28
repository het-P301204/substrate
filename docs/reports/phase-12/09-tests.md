# 9. Automated tests

29 December 2026, version 1.0.0. [All reports](README.md)

**Result:** all tests pass. They ran on Windows 11 with Node.js 26.14 against the final build, except where noted.

| What | Command | Result |
|---|---|---|
| Unit, content and integration tests | `npm test` | **2,947 of 2,947** in 47 files, 13 seconds |
| Types | `npm run typecheck` | No error |
| Production build | `npm run build` | Works, 2 seconds. Two builds gave the same files, compared by fingerprint |
| Known weaknesses in packages | `npm audit` | 0 |
| Journeys, desktop, Chrome 159 | `npm run test:e2e -- journeys --project=desktop` | **11 of 11** |
| Journeys, phone (Pixel 7, emulated) | `… --project=phone` | **11 of 11** |
| Journeys, engine of Safari (WebKit) | `… --project=webkit` | **11 of 11** |
| Journeys, Firefox | `… --project=firefox` | **Not run.** The browser does not start on this computer |
| Routes, headers, failures, offline use, desktop and phone | `… routes` | **20 of 20** |
| Accessibility, 50 pages, two themes, desktop | `… access --project=desktop` | **100 of 100** |
| Accessibility, 50 pages, two themes, phone | `… access --project=phone` | **100 of 100** |
| Every page and link, 1300, 768 and 390 px | `npm run crawl -- --width …` | **2,028 pages at each width, 0 problems** |

A test in the browser also fails when a page writes an error to the console, throws, or is stopped by the content policy.

After the crawl, only names for scrolling boxes and keyboard access to them were changed. Everything else was run again afterwards, the crawl was not.

Once, three unit tests failed while two browser suites ran at the same time: two went over their limit of 5 seconds, and the third stumbled over the second. Alone they passed every time. The limit is 30 seconds now.

## The journeys of the brief

| No. | Journey | Test |
|---|---|---|
| 1 to 4 | Home, a domain, a lesson, both explanations | home, a domain, a lesson, both ways of explaining it |
| 5 | Work with a visualization | a drawing reacts, steps and starts over |
| 6, 7 | Answer questions, finish a lesson | questions, finishing a lesson, and what follows from it |
| 8, 9 | Open a related laboratory, finish an experiment | an experiment is worked through, reset, and stays finished |
| 10 to 12 | Note, bookmark, goal | a note, a bookmark and a goal |
| 13 | Analytics | the analytics show what was really done |
| 14 | Search | search finds, forgives a typo, and opens with the keyboard |
| 15, 16 | Device explorer, a lesson on security | from a device to a lesson about security |
| 17 | Export of the data | a copy of the data is complete and can be brought back |
| More | Order of paths and dates of revision, preferences | two further journeys |

## What the unit tests cover

- **Content:** every link, term, source, formula, diagram, question, reading time. Prerequisites without circles. No address outside the ranges for examples, nothing that looks like a key.
- **Engines:** circuits, logic, processors (machine code compared with a real assembler), networks, radio, robots, cache, memory, scheduling, cryptography (published examples).
- **Laboratory:** a script works through each of the 123 experiments.
- **Visualizations:** each is drawn with every setting at both ends.
- **Records:** progress, revision dates, goals, skills, assessments, copies, joining of two windows, damaged and hostile data.
- **Search, subnets, days and calendars, offline files, headers, the technical log.**

## Found by these tests in this phase, and repaired

- Search: a glossary entry stood before the lesson on the same subject, and after a first repair an exact term was too far down.
- The new scroll effect could move backwards out of its range, and stopped the page.
- Two pages with the same title.
- Formulas, code and lists that scroll sideways on a phone could not be reached by keyboard.
- One lesson without a visualization, two with a wrong reading time, a device story without a title.

## What the tests do not show

- Whether a text is right. See [technical validation](03-curriculum-inventory.md#technical-validation).
- How it looks and feels. That was judged by eye on a selection.
- Real phones, screen readers, a real server, a real provider for the tutor.
