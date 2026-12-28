# Fields and devices

[Back to the overview](../README.md)

Four hubs join what is spread over the curriculum, and the device explorer shows where it is all used.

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
