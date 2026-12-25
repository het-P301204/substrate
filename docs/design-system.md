# Design system

Tokens: `src/styles/tokens.css`. Global rules and drawing styles: `src/styles/base.css`.

## The idea

Technology is five layers, each built from the one below: **Matter, Logic, Code, Connection, Machines**.
They appear as stacked diamonds in the logo, the sidebar, the atlas and the 3D map. The sidebar lights up the layer you are in.

## Colour

Colour means something, and means the same thing everywhere.

| Token | Dark | Light | Meaning |
|---|---|---|---|
| `--violet` | `#A99CFF` | `#5B45CF` | You: selection, focus, primary action. Also Logic |
| `--cyan` | `#58CDF2` | `#08708F` | Signal: data moving. Also Connection |
| `--amber` | `#F0BC68` | `#8A5600` | Energy: power, clocks. Also Matter |
| `--mint` | `#7BE3BE` | `#0B7454` | Settled: on, complete. Also Machines |
| `--blue` | `#7AAEFF` | `#1F5FD0` | Code layer only |

Surfaces in dark: `--bg #0B1020`, `--surface #111827`, `--raised #171F35`, `--sunken #080C19`. Text: `#F1F5F9`, `#9CA9BF`, `#8291AB`.

Put `data-tone="connection"` on an element and everything inside can use `--tone`.
All text and accent colours meet WCAG AA (4.5:1) on every surface in both themes. Charts use `--series-1` to `--series-3`, in that order, checked for colour blindness.

## Type

| Role | Face | Used for |
|---|---|---|
| Display | Newsreader | Headings and statements |
| Interface | Instrument Sans | Everything you read or press |
| Mono | IBM Plex Mono | Values, code, addresses. Never decoration |

Sizes are fluid: `--t-hero`, `--t-page`, `--t-section`, `--t-title`, `--t-lead`, `--t-body`, `--t-small`, `--t-micro`. Reading width is `--measure` (66 characters).

## Space and shape

4 px base, `--s1` to `--s10`. Corners grow with the object: 4, 7, 11, 18 px.
Use space and hairlines first. A filled surface is for things you operate or that hold a picture, not for every list item. Shadow is only for things that float.

## Motion

- 120, 220, 420 and 800 ms. `--ease-out` for arrivals.
- Movement explains something: current flows, a packet travels, layers separate. If it explains nothing, leave it out.
- One arrival per page: the main heading rises. The rest is already there.
- With reduced motion, CSS animation, page transitions, auto-rotation and scroll scrubbing stop, and everything stays readable.

## 3D

Every scene goes through `Stage3D`: loaded when near, paused off screen, replaced by a drawing when WebGL is missing. Labels are HTML. Dragging turns the model, and the wheel and vertical swipes still scroll the page.

Flat devices get their model from their drawing (`three/Assembly.tsx`): case, battery, board, components, display, stacked and pulled apart.

## How a fact is known

Five kinds, each with its own shape and word: filled mint dot *Published*, half amber *Maker’s claim*, cyan ring *General principle*, dashed ring *Representative*, short line *Not published*. Use `EvidenceBadge`.
In scenarios, a mint square means the stage works without the internet, and a cyan dot means it needs it.

## Voice

Plain, warm, exact. Short sentences, sentence case. Headings ask or state something ("What fits inside a watch?"). Say what a simplified model leaves out.

## Planned, available, completed

Three states that differ in shape and word, not only in colour: a dashed ring for *Planned*, a cyan ring for *Ready to read* (or "1 of 5 ready"), a mint tick for *Understood*. Use `StatusMark` for a lesson and `TopicStatusMark` for a topic.

## Components

| Group | Components |
|---|---|
| Controls | Button, ButtonLink, IconButton, Segmented, Slider, Switch |
| Content | Expand, Tabs, Panel, Figure, Meter, Status, CodeBlock, Equation, TermLink, Rich |
| Feedback | Dialog, toast, Empty, Loading |
| Lesson | Blocks, DiagramView, Explorer, Walk, FormulaExplorer, Compare, Check, Mermaid, References, and the drawings in `visuals/` |
| Curriculum | TopicList, TopicRow, TopicIndex, StatusMark, TopicStatusMark |
| Devices | Viewer, Anatomy, Flows, Software, Connections (ExchangeView), Security, Electronics, ScenarioPlayer, EvidenceBadge, DeviceCard, in `src/devices/device-explorer/` |
| Text motion | RisingText, ReadingText, CipherText (adapted from React Bits) |
| Shell | Sidebar, Drawer, Header with breadcrumbs, HeaderTools, QuickNote, CommandPalette, SearchPanel |
| Diagrams | ScrollStory, ScaleZoom, WaveField, FrameJourney, PathLossChart, Canvas2D, Stage3D |
| Drawings | DeviceArt, DomainArt, Gate, LabArt |
