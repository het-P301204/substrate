# 1. Application audit

29 December 2026, version 1.0.0. [All reports](README.md)

## What was looked at

The whole project: about 111,000 lines of TypeScript in 687 modules, 240 components, 102 style files and 47 test files, 94 routes. Four ways of looking were combined: static tools (madge, knip, own scripts), reading by independent reviewers, tests in real browsers, and a crawler that opened every page.

| Area | Finding | State |
|---|---|---|
| Architecture | One page application of static files. Data, engines, records and components are separate. No import cycle, no missing import | Sound |
| Backend, database, sign-in, interfaces | There are none, on purpose. One optional connection: the tutor | Does not apply |
| Routing | 94 routes, each page its own chunk. Unknown addresses are caught, old ones lead on | Sound |
| State and persistence | Four stores with versions, migrations and checks on reading. What can be worked out is not stored | Sound |
| Content | Typed data with tests for every link, term, formula and source | Sound, but [most of the curriculum is still a plan](03-curriculum-inventory.md) |
| Placeholders, dead buttons | Searched in the code and by the crawler: none | Sound |
| Error handling | Good where it existed, incomplete for faults that nobody saw | Repaired |
| Build | Reproducible, without configuration | Sound, extended by files for servers |

## What was missing or wrong, and was repaired

**Integration**
- There was no place for all 85 projects together, none for "About, privacy and security", and `/settings` led nowhere. All three exist now.
- The navigation had one flat list. Now fourteen places stand in five groups, and the 15 engineering fields are findable on Explore.
- Five domains had few lessons. 17 lessons were written for wireless, infrastructure, IoT, robotics and emerging technologies.
- The lab had nothing about caches, virtual memory and scheduling. A room with six experiments was added.
- Several visualizations belonged to no lesson, and one lesson had none. Now all 133 are linked, and every lesson has at least one.
- Device pages lacked links to lessons and experiments, texts about memory and firmware, and typical values. Added for all 33.
- Search put the glossary before the lesson on the same subject. The order was corrected.

**Faults**
- 14 weaknesses that let odd or hostile text crash or block a page: [security report](08-security.md).
- 94 errors and unclear places in lessons, drawings and questions, and those that a separate audit found in the device pages: see [technical validation](03-curriculum-inventory.md#technical-validation).
- Three device stories had an empty title.
- A quick note that was not saved was lost by a reload.
- Pages for unknown addresses and failed pages had no main heading.

**Weight**
- The animation library GSAP was loaded on every page for two effects. It was replaced by about 60 lines, and removed.
- 3D models began to load while the page was still being drawn. Now they wait.

## Technical debt, by priority

| Priority | What | Why it matters | Suggestion |
|---|---|---|---|
| **High** | The project exists on one disk, without a remote copy | A broken disk loses everything | A private remote or a second disk |
| **High** | The author of the five commits is a personal mail address | It becomes public with the history | Decide before publishing |
| Medium | Names, reasons and keywords of the whole curriculum (325 kB, 108 kB compressed) load at the start | Costs time on slow connections, and grows with every topic | Split into names (start) and details (page), if it is ever used away from the own computer |
| Medium | The packages of the curriculum and the sources grow in single files (`sources.ts`: 1,206 entries) | Hard to look over | Split by field, when the next hundred are added |
| Medium | Large components in the lab and in My learning, some with long lines | Slower to read and change | Divide when they are next touched |
| Medium | Firefox was not tested | Unknown faults are possible | Run `npm run test:e2e -- --project=firefox` on a computer where Playwright's Firefox starts |
| Low | Three.js scenes hold their colours as values, not tokens | Materials do not follow a changed palette | Leave, or read them from tokens |
| Low | Headings between 1.05 and 1.9 rem use many slightly different sizes | Small inconsistencies | Two more tokens |
| Low | Fontsource 6 and KaTeX 0.19 are available | Only newer versions, no known weakness | With the next maintenance |
| Low | Four modules are used by tests or the build only | None, it looks like dead code | Leave. They are named in [Architecture](../../architecture.md) or by their tests |

Thirteen exported helpers and seven style classes without any reader were removed, after a search through all code and tests. Nothing else was deleted except GSAP.
