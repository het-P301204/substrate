# Architecture

[Back to the overview](../README.md)

Substrate is a single page application of static files. There is no server program, no database on a server and no API of its own. Everything that is calculated is calculated in the browser, and everything that is kept is kept there.

```mermaid
flowchart LR
  subgraph Build["Build, on the developer's computer"]
    data["Typed content<br/>curriculum, lessons, devices"] --> vite["Vite"]
    code["Components and engines"] --> vite
    vite --> dist["dist/<br/>static files, sw.js, _headers"]
  end
  dist --> server["Any web server for static files"]
  server --> app["App in the browser"]
  app <--> store["localStorage and IndexedDB"]
  app <--> cache["Service worker<br/>pages for offline use"]
  app -. "only if the learner sets it up" .-> tutor["Claude, or a model<br/>on this computer"]
```

## The parts

| Folder in `src/` | What it is | May use |
|---|---|---|
| `curriculum/`, `content/` | What there is to learn, and the lessons. Typed data without components | Each other |
| `devices/`, `engineering/`, `systems/`, `networks/`, `security/` | Devices and the four fields: data, tested sums, and some components | Content, `lib` |
| `visualizations/`, `labs/` | Engines without React, drawings, texts | Content, `lib`, `components/ui` |
| `learning/` | Records of the learner and everything worked out from them. Functions without components | Content, `lib`, stores |
| `lib/` | Search, state, small models, the technical log | Content |
| `components/` | `ui` (controls), `shell` (frame), `stage` (grounds and the pieces pages are composed of), `lesson`, `curriculum`, `diagrams`, `learning` | Everything above |
| `reactbits/` | Components of React Bits, unchanged, fetched by `scripts/react-bits.mjs` | Nothing of ours |
| `illustrations/`, `three/` | Line drawings, and 3D scenes that load when needed | `lib` |
| `pages/` | One file for each route | Everything |
| `offline/`, `deploy/` | The service worker, and headers for web servers. Used by the build | Node only, except `offline.ts` |
| `styles/` | Design tokens and global rules | |

Rules that keep it that way: no text in components, no React in engines, no import cycles (checked with madge in phase 12: none), and no code from typed text through `eval` or `Function`.

## From an address to a page

`src/router.tsx` lists all routes. Every page is a chunk of its own that exports `Component`. `Shell` draws the frame around it, `Broken` catches errors of a page without losing the frame, and `NotFound` answers unknown addresses. Pages of entries (`/learn/:id`) look their entry up and show `NotFound` when there is none.

| Address | Page |
|---|---|
| `/` | Home |
| `/learn`, `/learn/:domain`, `/learn/:domain/:topic`, `/learn/:lesson` | Learn: the domains, a domain, a topic, a lesson. The twelve domains are known by name, everything else right below `/learn` is a lesson |
| `/learn/lessons`, `/learn/tutor`, `/paths`, `/fields`, `/reference/…` | The other entries of Learn |
| `/engineering/…`, `/systems/…`, `/networks/…`, `/security/…` | The four fields. Their tables, tools and sources belong to Reference, their projects to Projects, their workspaces to Workspaces |
| `/explore`, `/how-things-work/…`, `/visualizations/…`, `/atlas` | Explore: devices, stories, products, drawings, the map |
| `/lab`, `/lab/experiments`, `/lab/workspaces`, `/lab/:room/…`, `/projects` | Labs |
| `/learning/…` | My Learning |
| `/settings`, `/settings/data`, `/search`, `/about` | Beside the five places |

The navigation is one list, `components/shell/nav.ts`. `homeOf(address)` says where a page lives, and `trail` makes its breadcrumbs. `lib/moved.ts` leads older addresses to where things stand today. The whole map: [Navigation](navigation.md).

## Loading only what is needed

- The start loads the frame, the curriculum (names, order and reasons, 108 kB compressed) and the page. Texts of lessons, experiments, devices, projects and handbook entries are chunks, one for each entry or group.
- Three.js, Mermaid, KaTeX, CodeMirror, Recharts and the Anthropic library load with the first page that needs them.
- The moving grounds of the stages (`components/stage/Atmosphere.tsx`) are one chunk each. They wait until the page has settled, pause out of sight, and are left out with reduced motion or without WebGL. GSAP comes only with the few effects that need it.
- `Stage3D` waits until the page has settled and the model is near the screen, pauses when it is out of sight, and shows a drawing if there is no WebGL or the scene fails.
- Nothing runs on a page at rest. `useFrameLoop` and scroll effects stop when there is nothing to move, and with reduced motion they never start.

Measurements: [performance report](reports/phase-12/06-performance.md).

## State

Zustand stores, one for each kind of data, saved in the browser. What can be worked out is not stored. See [Data model](data-model.md).

## Errors

- **A page fails:** `Broken` offers to reload, and says that notes are safe. For an experiment it also offers a fresh start of that bench.
- **Without a connection:** pages that were never opened say so. Everything opened before works from the service worker.
- **Storage is full or damaged:** changes wait and a notice says so. Unreadable data is put aside under `substrate-damaged…`, never overwritten.
- **Technical log** (`lib/diagnostics.ts`): the last 20 faults with time, page, version and message, without stack, keys or long quotations. It stays in the browser, and stands on the page Your data, under “If something goes wrong”.

## The tutor

`learning/tutor/types.ts` describes one interface, a provider that turns a question into a stream of text. There are three: the lessons themselves (`lessons`, always available, without artificial intelligence), Claude (`claude`, with the official library) and a model on this computer (`local`, through the usual chat interface of Ollama or LM Studio). No other part of the app opens a connection to anybody.
