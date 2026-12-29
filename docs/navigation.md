# Navigation

How the app is organised since version 2.1, why, and where everything went. [Back to the overview](../README.md)

`src/components/shell/nav.ts` is the only list. The sidebar, the bar of a phone, the breadcrumbs, the doors on each front page and the groups of the search all read it, and tests compare the pages with it.

## The five places

| Place | One goes there to | Front page | Inside |
|---|---|---|---|
| **Home** | pick up where one left off | `/` | one next step, three doors, how it is going, recommendations, recently visited |
| **Learn** | study step by step | `/learn` | Learning paths, Engineering fields, All lessons, Reference, Tutor |
| **Explore** | see how things work | `/explore` | Devices, Everyday stories, Real products, Visualizations, Technology atlas |
| **Labs** | try it oneself | `/lab` | Experiments, Workspaces, Projects |
| **My Learning** | see and plan one's own work | `/learning` | My paths, Revision, Notes and saved, Goals and calendar, Progress, My projects |

Beside them, in the top bar: search (`Ctrl K`), write a note, save this page, and one button for settings, data, theme and the page about the app.

## What was wrong

| Finding | Example |
|---|---|
| Seven places with 27 entries behind them, and two more menus inside | The library had 7 tabs, My learning a line of 15 pages in 5 groups |
| A name that promised something else | “Learn” opened the personal dashboard. The lessons stood under “Explore” |
| Pages that did not carry their own name | “Devices” opened “See through the case”, “Handbook” opened “Look it up”. About 20 pages did this |
| One subject in many places | Tables, tools and sources stood in four fields each, the glossary in the library, the workspaces in three fields |
| The same thing several times | Notes in two menus, paths in three, projects in five lists, “Quick actions” beside all of them |
| Steps that led to a part of a page, or nowhere | “Case studies” led to the middle of the device page. Lessons began their way with the domain and not with the place |
| Every page ended in its own way | Related links had seven different forms and names |
| The start page repeated all the others | Nine sections, about 60 links |

## Before and after

| Before | Now | Address |
|---|---|---|
| Home, nine sections | Home, one next step and three doors | `/` |
| Explore: the twelve domains | **Learn** | `/explore/…` → `/learn/…` |
| Explore: fields | Learn, Engineering fields | `/explore#fields` → `/fields` |
| Explore: topics; Library: lessons | Learn, All lessons (one page, two views) | `/library/lessons` → `/learn/lessons` |
| Paths | Learn, Learning paths | `/paths` |
| Library: glossary, diagrams | Learn, Reference | `/library/glossary` → `/reference/glossary` |
| Handbook, protocols, tables, tools, known flaws, sources (in four fields) | Learn, Reference | unchanged, with one new front page `/reference` |
| My learning: tutor | Learn, Tutor | `/learning/tutor` → `/learn/tutor` |
| How things work | Explore, Devices | `/how-things-work` |
| How things work: stories, case studies (parts of a page) | Explore, Everyday stories and Real products | `/how-things-work/scenarios`, `/how-things-work/case-studies` |
| Visualizations, atlas | Explore | unchanged |
| Home: device of the day, the way down to the electron, the map of domains | Explore | `/explore` |
| Engineering Lab | Labs | `/lab` |
| Lab: all experiments (part of a page) | Labs, Experiments | `/lab/experiments` |
| Watch room, find the fault, address calculator, design exercises, threat model, risk, cryptography (in three fields), quick instruments | Labs, Workspaces | unchanged, with one new front page `/lab/workspaces` |
| Projects, and four lists in the fields | Labs, Projects | unchanged |
| My learning, 15 pages | My Learning, six entries. Pages that belong together are tabs | unchanged |
| Library: saved, explored, topics | My Learning, Notes and saved; Progress | `/library/saved` → `/learning/saved` |
| My learning: preferences, your data | Settings, in the top bar | `/learning/preferences` → `/settings` |

**Nothing was removed** but three teasers of the old start page (two switches with a row of laboratories, the names of all topics passing by, the domains with their progress). What they showed stands in Labs and Learn. The panel “Quick actions” went, and each of its actions has a place: continue on Home, revise in My Learning, a note in the top bar, benches in Labs, “Surprise me” in Explore.

**Old addresses keep working.** `src/lib/moved.ts` knows them all. Saved pages, visits and notes were moved to the new addresses (version 7 of the stored data).

## The rules

1. **Five places.** A new page goes into one of them. No sixth place, and no more than six entries in one.
2. **One home for every page.** Other pages may link to it, but the breadcrumbs always show the same way.
3. **A page is called what the menu calls it.** The first heading is the name. A line in italics below may say it more beautifully.
4. **Two levels in the menu.** Where pages belong together, they share a line of tabs. There is no third menu.
5. **Every page ends the same way:** “Understand it, See it, Try it”, three columns for Learn, Explore and Labs (`Connected`).
6. **The way back is always there:** breadcrumbs on a large screen, an arrow with the name of the last step on a phone.
7. **One search.** Filters on a page narrow its own list. Finding something belongs to the search.
8. **Navigation never changes by itself.** The sidebar opens the place one is in, and remembers whether it is folded.

## Why it is so

The principles come from [Laws of UX](https://lawsofux.com/) by Jon Yablonski.

| Principle | What follows from it here |
|---|---|
| Hick’s Law, Choice Overload | Five places instead of seven. Three doors on Home. Five scopes in the search instead of 21 filters |
| Miller’s Law, Chunking | At most six entries in a place. Reference and Workspaces are divided into named groups |
| Jakob’s Law, Mental Model | A sidebar with words, breadcrumbs, a bar with five places on a phone, `Ctrl K`. “Learn” holds the lessons |
| Tesler’s Law | The curriculum is as large as before. The complexity moved into the search, the filters and the order of things |
| Law of Proximity, Common Region | What belongs together stands on one page: all things to look up, all places to work |
| Law of Similarity, Uniform Connectedness | Learn is violet, Explore mint, Labs amber, with the same signs, on Home and at the end of every page |
| Serial Position Effect | Home stands first and My Learning last, because one returns to them most |
| Von Restorff Effect | One filled button on each front page: the next step |
| Zeigarnik and Goal-Gradient Effect | The lesson one has begun stands on Home with its progress |
| Fitts’s Law | Entries are 36 to 52 px high. On a phone the places lie under the thumb |
| Doherty Threshold | A change of page shows something within 0.4 s on this computer. The search answers while one types |
| Paradox of the Active User | No tour and no manual. Every place says in three words what one does there |
