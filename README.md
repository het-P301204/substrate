<div align="center">

![Substrate. Understand the technology around you. From moving charge to machines that learn.](docs/assets/banner.jpg)

[![Checks](https://github.com/het-P301204/substrate/actions/workflows/ci.yml/badge.svg)](https://github.com/het-P301204/substrate/actions/workflows/ci.yml)
[![CodeQL](https://github.com/het-P301204/substrate/actions/workflows/codeql.yml/badge.svg)](https://github.com/het-P301204/substrate/actions/workflows/codeql.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-a99cff)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-58cdf2)
![TypeScript, strict](https://img.shields.io/badge/TypeScript-strict-58cdf2)
![No tracking](https://img.shields.io/badge/tracking-none-f0bc68)

**An interactive place to learn engineering, from electrons to robots.**<br>
Read a lesson, watch the idea run, take the device apart, then try it on a simulated bench.

**[Open the live site](https://substrate-six-nu.vercel.app)** · [Quick start](#quick-start) · [How one learns here](#how-one-learns-here) · [Architecture](#architecture) · [Privacy](PRIVACY.md) · [Contributing](CONTRIBUTING.md)

</div>

![Home, the sidebar with five places, and the search that covers everything](docs/assets/home.gif)

## Why it exists

Most courses teach one layer. A phone, though, is chemistry, circuits, processors, an operating system, radio, networks and cryptography at the same time, and the interesting questions lie between them. Substrate puts these layers into one place and joins them: a lesson about names on the internet leads to the drawing of a lookup, to a bench where you send the packet yourself, and to the router in which it happens.

It is free and made for one learner at a time. No account, no tracking, no server of its own. What you do stays in your browser.

## How one learns here

There are five places: **Home, Learn, Explore, Labs** and **My Learning**. Whatever you are looking at, the page ends with the same three ways on: *understand it, see it, try it.*

### 1. Understand it: lessons that you operate

Every lesson exists in **Simple** and in **Technical**, and both are true. Words explain themselves where they stand, diagrams are walked through step by step, formulas have sliders, and questions at the end say why an answer is right. Each lesson lists its sources.

![A lesson: from Simple to Technical, a word explained in place, a diagram walked through](docs/assets/lesson.gif)

### 2. See it: drawings that calculate

133 visualizations. Nothing moves that a tested model did not calculate. A guided tour explains what happens, then you take over the controls.

![A processor fetches, decodes and executes one instruction](docs/assets/visualization.gif)

### 3. Take it apart: 33 devices

Phones, routers, cars, drones, a data centre. Turn them, pull them apart, choose a part, and follow its data, its software and its security.

![A smartphone turned and pulled apart, with its battery, board and camera chosen](docs/assets/device.gif)

### 4. Try it: a laboratory without risk

14 laboratories with 123 experiments: circuits, logic, processors, memory, microcontrollers programmed in a small part of C++, networks, radio, robots, defence. The bench notices when you have done a step. Everything is simulated in the page, and each lab says what its model leaves out.

![In the network laboratory an ARP request travels from a computer through a switch to all others](docs/assets/lab.gif)

### 5. Keep going: a front page that knows where you are

It leads back into the lesson you left, suggests one next step and says why, and shows an experiment that fits. Behind it: paths, revision with growing pauses, 636 further questions, notes, goals, a calendar, skills with evidence, and a portfolio. Every figure is worked out from your own records.

![My Learning, with an invented learner: continue, one suggestion, progress, a question of the day, an experiment](docs/assets/dashboard.gif)

### Everywhere

| On a phone | One system of glass, in two themes |
|---|---|
| <img src="docs/assets/phone.gif" width="250" alt="The five places on a phone, with a bar at the bottom"> | ![Words pass below the glass header, the search opens above the page, the theme changes to light](docs/assets/glass.gif) |

The site is made to work with the keyboard alone, with reduced motion, with larger text and high contrast, and without a connection once lessons are saved. Where a browser or a setting asks for it, glass becomes solid.

| | |
|---|---|
| ![A RISC-V program with its registers and the steps of the experiment](docs/images/lab.jpeg) A function that calls itself, one instruction at a time | ![Nine alarms of an invented bakery](docs/images/security.jpeg) The watch room: alarms of an invented bakery |
| ![A lesson in the light theme](docs/images/lesson.jpeg) How a name is looked up, in the light theme | ![Twelve domains in five layers](docs/images/atlas.jpeg) The atlas: what depends on what |

<sub>All pictures show the real app. The recordings are made by <code>e2e/film.mjs</code> and can be made again.</sub>

## What is inside

| | |
|---|---|
| **Curriculum** | 12 domains, 55 subjects, 306 topics, each with a reason for everything it builds on |
| **Lessons** | **181 written, for 166 topics.** 1,012 more are planned, and marked as planned |
| **Visualizations** | 133 drawings and 3D models with a tour, controls and a reset |
| **Laboratories** | 14, with 123 experiments, on simulators written for this project |
| **Devices** | 33 taken apart, 9 stories across several devices, 26 case studies of real products |
| **Fields** | Hardware, computers, networks and security, with 85 projects, 71 comparison tables, 53 protocols |
| **Search** | Everything above from one box (`Ctrl K`), with tolerance for typing errors |
| **Tutor** | Answers from the lessons, without artificial intelligence. Claude or a local model if you connect one |

> **How far to trust it.** The texts were written with the help of artificial intelligence. Separate reviewers, also artificial intelligence, checked them against standards, datasheets and makers' documentation. **No human expert has validated the whole.** If you find a mistake, [please say so](../../issues/new/choose). What is unfinished stands in [Known limits](docs/reports/phase-12/10-known-issues.md).

## Quick start

You need [Node.js](https://nodejs.org) 22.12 or newer, and a connection for the installation.

```sh
git clone https://github.com/het-P301204/substrate.git
cd substrate
npm ci
npm run dev
```

Open the address that it prints. There is nothing to configure: no environment variables, no keys, no database.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live changes |
| `npm run build` | Production build in `dist/`, and settings for web servers in `dist-server/` |
| `npm run preview` | Serves the build with the same security headers as a real server |
| `npm run lint` · `npm run typecheck` | Oxlint · TypeScript |
| `npm test` | Unit and content tests: every link, every engine, every experiment from start to end |
| `npm run test:e2e` | The build in real browsers: journeys, failures, offline use, accessibility. Uses the installed Chrome |
| `npm run crawl` | Follows every link and looks for broken or too wide pages, with `npm run preview` running |

## Architecture

A single page application of static files. What is calculated is calculated in the browser, and what is kept is kept there.

```mermaid
flowchart TB
  subgraph content["Typed content, no components"]
    cur["Curriculum<br/>topics and why they depend on each other"]
    les["Lessons, devices,<br/>projects, questions"]
  end
  subgraph engines["Engines, no React, tested against known results"]
    vis["133 models of<br/>visualizations"]
    lab["Simulators: circuits, RISC-V,<br/>microcontroller, networks, …"]
    rec["Learning records:<br/>progress, revision, suggestions"]
  end
  subgraph ui["React"]
    pages["Pages, one chunk each"]
    kit["Controls, stage, glass, tokens"]
  end
  content --> pages
  engines --> pages
  kit --> pages
  pages --> build["Vite build<br/>static files, service worker, security headers"]
  build --> host["Any host for static files"]
  host --> browser["Browser"]
  browser <--> store[("localStorage<br/>IndexedDB")]
  browser -. "only if the learner connects it" .-> ai["Claude, or a model<br/>on the same computer"]
```

| Folder | What it holds |
|---|---|
| `src/curriculum`, `src/content` | What there is to learn, and the lessons, as typed data |
| `src/devices`, `engineering`, `systems`, `networks`, `security` | The device explorer and the four fields |
| `src/visualizations`, `src/labs` | Models and simulators, and their drawings |
| `src/learning` | Everything worked out from the learner's records |
| `src/components`, `src/pages`, `src/styles` | The interface, its pages, and the design tokens |
| `src/offline`, `src/deploy` | The service worker, and headers for web servers |
| `e2e`, `scripts` | Browser tests, the crawler, the recorder of these pictures |
| `docs` | One document for each part, and reports |

**Built with** React 19.3, TypeScript 7.1, Vite 8.4, React Router 8.5, Zustand 5.1, Motion 15, Three.js r188 with React Three Fiber 9.8, React Flow 13.1, Recharts 3.11, KaTeX 0.19, Mermaid 13, CodeMirror 6, GSAP 3.15 and [React Bits](https://reactbits.dev). Tested with Vitest 5.1, Playwright 1.66, axe 4.14 and Oxlint 1.100.

## Security and privacy

- **No tracking of any kind.** A test fails on the first request to another address.
- **A strict content policy.** Scripts come from the own address only. No `eval`, no frames, no foreign scripts.
- **Your code cannot get out.** Programs from the labs are compiled for a small virtual machine, without access to the page.
- **Files and stored data are not trusted.** Everything is checked field by field before it is used.
- **Defence, not attack.** Lessons about security are told from the side of those who protect.

More: [Privacy](PRIVACY.md) · [Security and its limits](docs/security.md) · [Reporting a weakness](SECURITY.md)

## Putting it online

`npm run build`, then serve `dist/` from the root of an address with HTTPS. Unknown addresses have to be answered with `index.html`, and the security headers have to be sent. Ready-made settings are there for **Vercel** (`vercel.json`), **Netlify** and **Cloudflare Pages** (`dist/_headers`, `dist/_redirects`), **nginx** and **Caddy** (`dist-server/`). [The guide](docs/deployment.md) explains each and says which were tried.

## Documents

| For | Read |
|---|---|
| How it is put together | [Architecture](docs/architecture.md) · [Data model](docs/data-model.md) · [Navigation](docs/navigation.md) · [Design system](docs/design-system.md) |
| The contents | [Curriculum and lessons](docs/curriculum.md) · [Visualizations](docs/visualizations.md) · [Laboratory](docs/laboratory.md) · [Fields and devices](docs/fields.md) · [My learning](docs/my-learning.md) |
| Running it | [Deployment, configuration, copies](docs/deployment.md) · [Security](docs/security.md) |
| Changing it | [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [What changed](CHANGELOG.md) · [Release report](docs/reports/release/README.md) |

## What comes next

- More of the 1,012 planned lessons, first where a path has a gap.
- A faster start on slow phones. The 3D model of the first page is the largest single part.
- Readers with knowledge of a field, who check its lessons.
- Trying the hardware projects on real boards. So far their programs are compiled, not run on one.

## Contributing

Corrections with a source are the most useful thing you can send. [CONTRIBUTING.md](CONTRIBUTING.md) shows how content, drawings and experiments are added, and which tests have to pass.

## Licence and thanks

The code and texts of this repository are under the [MIT licence](LICENSE). Two libraries keep terms of their own:

- **[React Bits](https://github.com/DavidHDev/react-bits)** by David Haz gives the interface many of its moving grounds and effects. It is MIT with a Commons Clause, which does not allow handing its components on. So they are not in this repository: `npm ci` fetches them from the original at a fixed commit and compares every file.
- **[GSAP](https://gsap.com)** by GreenSock comes under its [standard licence](https://gsap.com/standard-license): free to use on websites, and not open source.

Fonts: Mona Sans, Newsreader and IBM Plex Mono, all under the SIL Open Font License. Icons: [Lucide](https://lucide.dev). The order of the navigation follows ideas from [Laws of UX](https://lawsofux.com). The build writes the licences of everything it delivers to `dist/licences.md`. Thanks to all who wrote these, and to the authors of the standards and documentation that the lessons cite.
