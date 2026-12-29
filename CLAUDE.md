# CLAUDE.md — Substrate

Rules for everybody who changes this project, people and assistants alike. What concerns one computer only belongs in `CLAUDE.local.md`, which is not part of the repository.

## Project

**Type:** Development  
**Status:** Version 2.3.0: all twelve phases, a redesign of every page (`docs/reports/redesign/`), and a new navigation (`docs/navigation.md`). The phases: 1 interface, 2 curriculum, 3 lesson engine, 4 visualizations (133), 5 device explorer (33 devices), 6 Engineering Lab (14 labs, 123 experiments), 7 hardware engineering, 8 computers and systems, 9 networks and internet, 10 security, 11 personal learning (636 questions, 32 skills), 12 integration, tests, reports. 181 of 1,193 lessons are written, the others are plans. State of everything, known limits and next steps: `docs/reports/phase-12/`. No further phase is planned: new work needs explicit instruction

## Project-Specific Rules

- Read `docs/design-system.md` before changing anything visual. Colours carry meaning; use tokens, not hex values.
- Every page has a layout of its own that comes from its subject. No walls of equal cards, no page that is only a title and rows. Compose with `src/components/stage/kit.tsx`.
- `src/reactbits/` holds components of React Bits unchanged. Fetch with `node scripts/react-bits.mjs`, adapt outside (props, wrapper, `:global()`), and take one out when nothing uses it (a test looks). Check keyboard and roles before using one as a control. Heavy ones are lazy and near the screen only (`Near`, `Atmosphere`).
- Navigation follows `docs/navigation.md`: five places, one home for every page, and the first heading of a page is its name in the menu. `src/components/shell/nav.ts` is the only list, and tests compare the pages with it. A moved address goes into `src/lib/moved.ts`. Pages end with `Connected`. Type: Mona Sans for everything, Newsreader italics (`voice`) only for questions and statements, Plex Mono (`data`) for what is measured.
- Glass is defined once in `src/styles/glass.css` and chosen with `data-glass`. No other file sets a blur. The front page of My Learning says nothing that is not in the records (`src/learning/command.ts`, tested).
- Curriculum structure is typed data in `src/curriculum/`, lessons in `src/content/`, everything about devices in `src/devices/`. Do not put text in components.
- Curriculum ids are permanent: progress, bookmarks and links use them. Change titles, not ids.
- A lesson is "available" only when its text exists. Never show a planned lesson as finished.
- Lessons follow the sections in `docs/curriculum.md`, in Simple and Technical. Both must be true. Cite sources from `src/content/sources.ts`, and open a page before adding it.
- Do not invent device specifications. Device pages describe typical devices. Facts about real products belong in a case study, each with its evidence (`verified` only if a published specification was opened) and source. Mark unfinished things with `<Status>`.
- Every line in a device diagram must be a real connection, never one drawn to fill the grid.
- A visualization (`src/visualizations/`) keeps model, drawing and texts in separate files. Nothing moves that its model did not calculate. Every part that can be chosen is explained, every tour stop is valid, and `limits` says what is left out.
- Lab engines in `src/labs/` stay free of React, and are tested against known results. Every experiment step has a `when`, and a script in `experiments.test.ts` that finishes it. Say what a model leaves out.
- Never run typed code with `eval` or `Function`. New abilities go into the virtual machine's library (`microcontroller/language.ts`). Anything loaded from a file or storage passes `checkConfig` first.
- The lab's security experiments explain protections on made-up devices. No instructions for attacking real ones.
- Hardware engineering (`src/engineering/`) joins what is spread over the domains. Do not teach a thing twice: link to it. Every item of an area's syllabus leads to a page that exists.
- Computers and systems (`src/systems/`) works the same way for processors, kernels and systems. A syllabus link with `#section` promises that the section explains it. For closed systems (Windows, iOS, Apple silicon) say what is documented and what is not.
- Networks and internet (`src/networks/`) works the same way for networks. Example addresses, AS numbers and names come from the ranges reserved for documentation. Never show a live route, a real owner of an address, or a measured performance of a real network as fact. No keys, not even invented ones that look real: write `<private key>`. Attacks are explained by how they are noticed, limited and prevented.
- Security (`src/security/`) works the same way, and is told from the side of those who protect: how an attack is noticed, limited, prevented, repaired. No working exploit, no way round a protection of a real device, no key or token, no public target, no malware. Vulnerable code stands next to its repair. Standards are not interchangeable, drafts are called drafts, OWASP Top 10 is the edition of 2025, and a lesson certifies nobody. Licences and statuses of tools carry a date.
- Real cryptography goes through the Web Crypto API (`src/security/crypto.ts`). The small implementations for drawings and the lab are tested against published examples, and are never used for anything else.
- Commands shown to the learner only look. Anything that changes a system belongs in a virtual machine that can be thrown away, and says so.
- Project code is compiled before it is published, and `checked` says exactly what was done. Never claim a test on real hardware. Values of real parts come from a datasheet that was opened, and carry its source.
- One learner: no accounts, social features, points or rankings. The user asked in Phase 11 for a revision streak and a few achievements: they stay quiet, never ask for a daily visit, and nothing is lost by a break.
- My learning (`src/learning/`): every fact has one home, listed in `docs/data-model.md`. What can be worked out is never stored. Read through `useRecords()`. Anything from storage or a file passes `read.ts`. A change to stored data needs a new version and a migration.
- Finishing is not mastering, a guess never counts, and a skill is never set by hand. Recorded time and estimates are never mixed. Recommendations respect prerequisites and say why.
- The tutor stays optional. No key in the code, in a copy, in an error or in a log. Its answers are labelled, and links are checked. For code that calls Claude, read the current documentation first.
- Nothing goes to another address except to a tutor the learner set up. A test fails on any other request. A new library must work under the content policy in `src/deploy/headers.ts`.
- Say what was checked and how. Never call a text validated: no human expert has read them. Numbers in reports are measured, with the environment.
- `vercel.json` is written by its test (`npm test -- src/deploy -u`) from `src/deploy/headers.ts`. Do not edit it by hand.
- Before finishing: `npm run lint`, `npm test`, `npm run typecheck`, `npm run build`. After changes to pages also `npm run test:e2e -- --project=desktop` and `--project=phone`.

## Notes

- Mermaid is used for flowcharts, sequences and state diagrams in lessons, and loads only when one is near. The code editor in the lab is CodeMirror, not Monaco: it works on phones and is a fraction of the size. It loads only with a lab that has code.
- Linux programs of the projects were compiled with zig (`python -m ziglang cc -target x86_64-linux-musl`), not run, and are marked so.
- The ESP32 programs are compiled with version 4.0 of the Arduino core. It replaced the Bluetooth library (`BLE.h`) and removed old mbedTLS calls (use `psa/crypto.h`). A global called `link` clashes with a system function.
- End-to-end tests run against `dist/`, so build first. Set `PW_PORT` to use a preview server that already runs. Anything about offline use needs the build as well. `e2e/shots.mjs` takes pictures, `e2e/measure.mjs` measures, `e2e/crawl.mjs` follows all links.
- Git Bash turns arguments such as `/learn/x` into Windows paths. Set `MSYS_NO_PATHCONV=1` for the scripts in `e2e/`.
- The THREE.Clock console warning comes from React Three Fiber, not this code.
- React Flow is version 13: changes are applied with `changes.applyTo(nodes)`, and `fitView` needs measured nodes. The lab boards share `src/labs/engine/BoardEditor.tsx`.
- drei `Html` labels need the `portal` set in `Studio.tsx`. Without it the first label disappears.
