# Substrate

A personal, interactive way to learn how technology works, from moving charge to machines that learn.
For one learner, on one computer. No accounts, no server, no tracking. It remembers what you read, try and build, in this browser only.

![The start page: a processor, pulled apart into its layers](docs/images/home.jpeg)

**Version 2.2.0, December 2026,** with a [new design](docs/reports/redesign/README.md) and a [new navigation](docs/navigation.md). Working title: no final product name has been chosen.

## What it can do

| Area | What is there |
|---|---|
| **Curriculum** | 12 domains, 55 subjects and 306 topics, each with a reason for everything it builds on. **181 lessons are written, for 166 of the topics. The other 1,012 lessons are plans**, and are marked as such |
| **Lessons** | Every one in Simple and Technical, with diagrams to walk through, formulas with sliders, questions, security, and its sources |
| **Visualizations** | 133 drawings and 3D models with a guided tour, controls and a reset. Without 3D graphics a drawing takes their place |
| **Engineering Lab** | 14 laboratories with 123 experiments: circuits, logic, processors, memory, microcontrollers, networks, radio, robots, security. All of them are simulations, and say what they leave out |
| **How things work** | 33 devices taken apart, 9 stories across several devices, 26 case studies of real products and systems |
| **Engineering fields** | Hubs for hardware, computers, networks and security, with 85 projects, 71 comparison tables, 83 explained tools and 53 protocols |
| **My learning** | Paths, revision, assessments with 636 further questions, notes, goals, calendar, skills, portfolio, analytics, copies, offline use, and an optional tutor |
| **Search** | Everything above from one box (`Ctrl K`), with tolerance for typing errors |

| | |
|---|---|
| ![A lesson](docs/images/lesson.jpeg) A lesson about names on the internet | ![A bench in the network laboratory](docs/images/lab.jpeg) Following an ARP request in the lab |
| ![Fetch, decode, execute](docs/images/visualization.jpeg) What a processor does in one step | ![A smartphone in layers](docs/images/device.jpeg) A smartphone in layers |
| ![The watch room](docs/images/security.jpeg) Alarms of an invented bakery | ![Today, in the light theme](docs/images/today-light.jpeg) What to do next, in the light theme |

**How far to trust it.** The texts were written with the help of artificial intelligence, and separate reviewers, also artificial intelligence, checked them against standards, datasheets and makers' documentation. No human expert has validated the whole. Every lesson lists its sources. What is unfinished or untested stands in [Known limits](docs/reports/phase-12/10-known-issues.md).

## Start

You need [Node.js](https://nodejs.org) 22.12 or newer. It was built and tested with version 26 on Windows 11.

```powershell
npm install
```
```powershell
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live changes |
| `npm run build` | Production build in `dist/`, and settings for web servers in `dist-server/` |
| `npm run preview` | Serves the production build on this computer, with the same security headers as a real server |
| `npm test` | Unit and content tests: the curriculum, every link, every simulation engine, every experiment |
| `npm run test:e2e` | The built app in real browsers: journeys, routes, failures, accessibility |
| `npm run crawl` | Follows every link inside the app and looks for missing, broken or too wide pages |
| `npm run typecheck` | TypeScript |

**Configuration.** None is needed. There are no environment variables and no secrets. The tutor answers from the lessons by itself. Whoever wants Claude or a model on their own computer enters it in the app, under My learning, Tutor. A key stays in that browser, and is never part of the code, the build, a copy or an export.

**Built with** React 19, TypeScript, Vite, React Router, Zustand, Motion, [React Bits](https://reactbits.dev), GSAP, Three.js with React Three Fiber, React Flow, Recharts, KaTeX, Mermaid, CodeMirror and lucide icons. Tests: Vitest, Playwright and axe. Licences of everything that is delivered are written to `dist/licences.md` by the build.

## Documents

| For | Read |
|---|---|
| How it is put together | [Architecture](docs/architecture.md), [Data model](docs/data-model.md), [Navigation](docs/navigation.md), [Design system](docs/design-system.md) |
| The contents | [Curriculum and lessons](docs/curriculum.md), [Visualizations](docs/visualizations.md), [The Engineering Lab](docs/laboratory.md), [Fields and devices](docs/fields.md), [My learning](docs/my-learning.md) |
| Running it | [Deployment, copies and recovery](docs/deployment.md), [Security and privacy](docs/security.md) |
| Changing it | [Contributing](CONTRIBUTING.md), [What changed](CHANGELOG.md) |
| How good it is | [Reports of phase 12](docs/reports/phase-12/README.md): audit, inventory, checklist, performance, accessibility, security, tests, known limits |

The code has no licence yet: nobody but its owner may use it. Choose one before publishing it.
