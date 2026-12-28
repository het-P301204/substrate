# Substrate

A personal, interactive way to learn how technology works, from moving charge to thinking machines.
For one learner, on one computer. No accounts, no server, no tracking. It remembers what you read, try and build, in this browser only.

**Status:** Phases 1 to 11 complete: interface, curriculum, lesson engine, visualization engine, device explorer, Engineering Lab, hardware engineering, computers and systems, networks and internet, security, and personal learning. 164 lessons, 132 visualizations, 33 devices, 9 scenarios, 26 case studies, 117 lab experiments, 85 projects, 67 handbook pages, 8 design exercises, 71 comparison tables, 83 explained tools, 53 protocols, 9 faults to find, 9 incidents, 11 known flaws and 565 further questions are written. The rest of the curriculum is planned.
**Started:** December 2026

## Run it

```powershell
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Checks the curriculum, content links, search, atlas and all simulation engines, and works through every lab experiment |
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
  components/learning  Parts of My learning, and what lessons, topics and projects show of it
  components/diagrams  Scroll stories, wave field, charts, the 3D stage
  illustrations/ Line drawings of devices, domains and gates
  three/         3D scenes, each loaded only when needed
  visualizations/  Drawings and models with a guided tour: engine, models and texts by subject.
  engineering/   Hardware engineering: areas, handbook, projects, design exercises, lifecycle and references. Typed data and tested sums.
  systems/       Computers and systems: areas, projects, comparison tables, tools and references. Typed data.
  networks/      Networks and internet: areas, protocols, tables, tools, faults, projects and references. Typed data.
  security/      Security: areas, tables, toolkit, flaws, incidents, cases, projects, and the engines of the workspaces. Typed data and tested functions.
  learning/      My learning: progress, paths, revision, goals, skills, assessments, portfolio, analytics, backup and the optional tutor. Functions without components, tested.
  offline/       The service worker of the production build, and what it keeps.
  labs/          The Engineering Lab: simulation engines, benches and experiments. Also the six quick instruments.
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
| `learning-paths/` | Eighteen paths, each made of modules that point at topics |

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

## The visualizations

132 drawings and 3D models at `/visualizations`, in the lessons (section “See it work”), on topic pages and in search. Everything is in `src/visualizations/`.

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

## Hardware engineering

One way through the whole curriculum, at `/engineering`. It is not a thirteenth domain. Topics and lessons stay in their domains (electronics, embedded systems, robotics, security, emerging), and `src/engineering/` joins them and adds what an engineer needs beside them.

| Folder | What it holds |
|---|---|
| `areas/data.ts` | The sixteen areas. Each lists its lessons, topics, practice and a syllabus of 411 items in all, each with the page that explains it |
| `handbook/` | 67 entries of six kinds: components, platforms, sensors, actuators, interfaces, instruments. `catalogue.ts` holds one line each and the questions every kind answers. One file per kind holds the texts, loaded when opened |
| `projects/` | `catalogue.ts` lists the twenty. One file each, with requirements, diagram, parts, sums, pins, code, assembly, tests, faults, security |
| `design/` | `models.ts` (sums, no texts) and `exercises.ts` (assumptions, steps, parts to choose, warnings) |
| `lifecycle/` | Fourteen stages, one product followed through all of them |
| `references/` | 117 documents by subject, each with a hint where to begin. They are entries of `src/content/sources.ts` |
| `links.ts` | `resolves(href)`: does an address inside the app lead to a page? All content tests use it |

- **A handbook entry:** a line in `handbook/catalogue.ts`, and an `entry(...)` in the file of its kind. Values from a datasheet go into the last argument, with their source. Open the datasheet first.
- **A project:** a line in `projects/catalogue.ts`, and `projects/<id>.ts`. Copy a neighbour. `source(title, code, notes)` ties each note to a piece of the line it explains. `bench` puts the finished circuit and program into the lab. `checked` says exactly how the code was tested.
- **A design exercise:** a line in `design/catalogue.ts`, the sum in `models.ts`, the texts in `exercises.ts`. The test tries every corner of the sliders.
- **Ticks on project pages** are kept in the `substrate` store under `projects`.

`engineering.test.ts` checks every link, term, short form and required part. `projects.test.ts` runs the beginner projects in the virtual lab. `design.test.ts` and `visualizations/engineering.test.ts` compare the sums with results worked out another way.

## Computers and systems

A second way through the curriculum, at `/systems`: from a switch to a running application. Like hardware engineering, it is not a domain of its own. Topics and lessons stay in digital logic, computer architecture, operating systems and infrastructure, and `src/systems/` joins them.

| Folder | What it holds |
|---|---|
| `areas/data.ts` | Twenty-two areas with a syllabus of 460 items, each with the page and often the section that explains it |
| `projects/` | `catalogue.ts` lists the fifteen. One file each: prerequisites, steps with code and output, tests, and what the real thing does differently |
| `tables/` | Twelve tables that compare things on the same points. A lesson shows one with `{ type: 'table', id }`, and `/systems/tables` shows them all |
| `tools/` | Thirteen Linux and six Windows tools: the question, the command, where the answer comes from |
| `references/` | Documents by subject, as entries of `src/content/sources.ts` |

- **A project:** a line in `projects/catalogue.ts`, and `projects/<id>.ts`. `source(title, code, notes)` in `write.ts` ties each note to a piece of its line. `checked` says exactly what was run, and what was only compiled.
- **A table:** `table(...)` in `tables/index.ts`, with the first column as the thing itself, and at least one source.
- **Case studies** of processors and systems are with the others, in `src/devices/device-case-studies/`.

`systems.test.ts` checks every link down to the section, every term and short form, and that the commands only look. `visualizations/systems.test.ts` compares the models with textbook results and with the output of a real assembler.

## Networks and internet

A third way through the curriculum, at `/networks`: from a cable to a service that millions reach. It works like the two hubs before it. Topics and lessons stay in networking, wireless, IoT, infrastructure and security, and `src/networks/` joins them.

| Folder | What it holds |
|---|---|
| `areas/data.ts` | Twenty-six areas, each with a level and a syllabus of 521 items in all, each with the page that explains it |
| `protocols/` | `catalogue.ts` lists the 53 with layer, port and purpose. One file per layer: how it works, what a message is made of, security, what goes wrong |
| `tables/`, `tools/` | 27 tables, shown in lessons with `{ type: 'table', id }` as well; 18 tools with a made-up output, how to read it, and the usual mistake |
| `faults/` | Nine calls for help. Tests with their outputs, causes with exactly one right, repair and the shortest way |
| `projects/` | Twenty-two projects. The same page as in `systems/`, plus requirements and a drawing |
| `references/` | 121 documents by subject, as entries of `src/content/sources.ts` |

- **The calculator** at `/networks/calculator` uses the pure functions in `src/lib/ip.ts`.
- **A story as an engineer sees it:** the optional `network` section of a scenario lists devices, protocols, borders, failures and the order of tests.
- **Addresses** in examples are private or reserved for documentation, and so are AS numbers and names. A test looks for others.
- **Project programs** use the standard library of Python only, listen on 127.0.0.1 only, and were run before they were printed. No page contains a key.

`networks.test.ts` checks links, sources, tables, faults, projects, all thirty experiments of the plan, and that a lesson really mentions what the syllabus says it explains.

## Security

A fourth way through the curriculum, at `/security`: from silicon to a whole company, told from the side of those who protect. Topics and lessons are in the domain security, and `src/security/` joins them with everything beside them.

| Folder | What it holds |
|---|---|
| `areas/data.ts` | Twenty-four areas, each with a level, a rule to keep in mind and a syllabus of 540 items in all, each with the page that explains it |
| `tables/` | 32 tables, shown in lessons with `{ type: 'table', id }` as well |
| `toolkit/` | 46 tools: what goes in and out, a session, a made-up output, limits, licence, and what is needed before it may be used |
| `flaws/` | Eleven documented flaws on the same points: feature, weakness, border, impact, what helps, what remains, status |
| `incidents/` | Nine incidents of an invented bakery: events with ordinary ones among them, decisions for each phase, the story, ATT&CK numbers |
| `cases/` | Six systems layer by layer: diagram, borders, threats, weaknesses, recommendations |
| `projects/` | 28 projects, on the same page as those of `networks/`, plus what belongs into the report |
| `references/` | 120 documents by subject |
| `threats.ts`, `risks.ts`, `crypto.ts`, `store.ts` | The workspaces without their pages: threat model with its report, the risk exercise with its mapping to three frameworks, real cryptography through the Web Crypto API, and what is kept in this browser |

- **Workspaces:** `/security/threat-model`, `/security/risk`, `/security/soc` and `/security/crypto`. A model from a file or from storage passes `readModel` first.
- **Links in running text:** `[words](/page)` works in every content string, and a test checks that the page exists.
- **Own cryptography** exists only for drawings and the lab (SHA-256, ChaCha20, AES, HMAC), is tested against published examples, and says that real programs use a library.
- **Rules:** no working attack on anything real, no way round a protection of a real device, no key and no token, vulnerable code only next to its repair. OWASP Top 10 means the edition of 2025.

`security.test.ts` checks links, sources, licences, incidents, cases, projects, the workspaces, all twenty experiments of the plan, reserved addresses, and that nothing looks like a real key.

## My learning

At `/learning`: what to do next, and a record of what was done. Everything is optional, and nothing leaves the browser unless the learner sets up a tutor that needs it.

| Page | What it does |
|---|---|
| Today | The next step with its reason, path, revision, goals, projects, dates, recent activity, totals. Its parts can be hidden |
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

## The Engineering Lab

Thirteen laboratories at `/lab`, 117 experiments, and an open bench in each. Everything is in `src/labs/`. The engines are plain TypeScript without React, so they can be tested alone.

| Folder | What it holds |
|---|---|
| `engine/` | Boards as plain data (`board.ts`), the board editor, the inspector, undo, and `Workbench.tsx`, which saves, exports and restores |
| `circuit-simulator/` | Modified nodal analysis with Newton's method, and a damped trapezoidal rule for time |
| `electronics/`, `instruments/` | Parts and symbols; multimeter, oscilloscope, waveforms and measurements |
| `digital-logic/` | Gates and clocked parts that settle after every change |
| `cpu-simulator/` | S16, a 16-bit teaching processor, with its assembler. `ops` in `cpu.ts` is the instruction set and its documentation |
| `riscv/` | RV32IM, the real 32-bit RISC-V with multiplication: assembler, decoder and processor in `riscv.ts`. A test compares its machine code with that of LLVM |
| `microcontroller/` | `language.ts` compiles a small part of Arduino-style C++ to instructions, `machine.ts` runs them, `micro.ts` joins the pins to the circuit simulator |
| `networking/` | Frames, ARP, IP, ICMP, UDP, TCP, DHCP, DNS, NAT, VLANs with trunks, spanning tree and firewall rules, followed step by step |
| `internet/` | Ten scenes with one calculation each: `web.ts` (HTTP, TLS), `line.ts` (loss, delay, TCP or UDP), `services.ts` (tunnels, balancer, data centre), `bgp.ts`, `wifi.ts`. IPv6 comes from `src/lib/ip.ts`. Several drawings use the same models |
| `wireless/`, `hardware-security/` | Formulas and checks in `model.ts`, scenes and their settings in `scenes.ts` |
| `defence/` | Seventeen desks with invented evidence: `files.ts` (hashes, ciphers, a tiny program, a firmware image), `logs.ts`, `settings.ts`, `trust.ts`. `inside` in `scenes.ts` names settings that are chosen in the picture itself |
| `iot/`, `robotics/` | MQTT-style messages over a drawn system; a two-wheeled robot with the same language as the microcontroller |
| `experiments/` | `rooms.ts` (the thirteen labs), `catalogue.ts` (one line per experiment), `texts/` (one file per lab, loaded when opened. The newer network experiments are in `texts/more/`), `play.ts` (works through an experiment without a screen) |
| `code-editor/`, `persistence/` | CodeMirror with our own compilers behind it; saving, and checking of files |

- **An experiment** is data. Each step has a `when` that looks at what the simulation reports, so a step ticks itself when it is really done.
- **Add one:** a line in `catalogue.ts`, an entry in `texts/<lab>.ts`, and a short script in `experiments.test.ts` that works through it. The tests refuse an experiment whose steps cannot be finished.
- **Code typed by the learner never reaches JavaScript.** There is no `eval` and no `Function`. Programs are compiled to a fixed list of instructions for a virtual machine that has its own clock, stack and limits, and stops after a set amount of work in each frame.
- **Files and saved work are checked** part by part before they are used (`persistence/files.ts`).
- **Saved work** lies in this browser under the key `substrate-lab`, apart from the rest. `persistence/storage.ts` is the one place to change if a server should keep it one day.

What each simulation leaves out is said on every lab and experiment page. In short: no heat or tolerances in circuits, no gate delays, no caches, pipelines or privilege levels in the two processors, no interrupts or exact timing in the microcontroller, no congestion or checksums in the network, and estimates instead of measurements in radio.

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

## What is still a prototype

- 1,029 of 1,193 lessons are plans: a title, an objective and a time, marked "Planned". Times are estimates.
- Device interiors are representative layouts, not teardowns of real products. 3D models are built from the drawings: positions are as drawn, thickness is simplified.
- The drone, earbuds and smart bulb have a drawing only, because they are not flat.
- Visualizations explain; they do not measure. Each one says what it leaves out, on its own page.
- Projects are designs to build from, not finished products. The hardware programs were compiled, and the beginner ones run in the virtual lab, but none was tried on a real board. The systems projects in Python and C were run on Windows. Those that need Linux were only compiled, and the kernel module not even that. Each page says how it was checked.
- The network programs were run on Windows, between processes on one computer. None was tried on real network equipment, and no route, provider or measured line on these pages is real.
- The security programs were run on Windows with invented data. Nothing was tried against a real device, a real network or real malware, and none of the tools in the toolkit was run: their outputs are made up.
- The numbers in risk exercises and threat models put things in an order. They measure nothing.
- Lab models are simplified, and each one says how. The microcontroller lab is not a full Arduino or ESP32.

- The times of revision come from a rule, not from a measurement of memory. The tutor with Claude or a local model was tested with made-up answers only, never with a real provider.
- Reminders come only while the app is open.

Everything the learner does lives in this browser: see "Who keeps what" above. Clearing site data removes it, so save a copy on the page Your data now and then.
