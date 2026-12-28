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

Sizes are fluid: `--t-hero`, `--t-page`, `--t-section`, `--t-title`, `--t-lead`, `--t-body` (1 rem), `--t-dense` (0.95, lists, forms and tables), `--t-small` (0.875), `--t-micro` (0.78). Large numbers and headings inside cards may stand between them, small text may not. Sizes in px exist only inside drawings, where they follow the drawing. Reading width is `--measure` (66 characters).

## Space and shape

4 px base, `--s1` to `--s10`. Corners grow with the object: 4, 7, 11, 18 px.
Use space and hairlines first. A filled surface is for things you operate or that hold a picture, not for every list item. Shadow is only for things that float.

## Motion

- 120, 220, 420 and 800 ms. `--ease-out` for arrivals.
- Movement explains something: current flows, a packet travels, layers separate. If it explains nothing, leave it out.
- One arrival per page: the main heading rises (`RisingText`, with the browser's own animations). The rest is already there.
- With reduced motion, CSS animation, page transitions, auto-rotation and scroll scrubbing stop, and everything stays readable.

## 3D

Every scene goes through `Stage3D`: loaded when near and when the page has settled, paused off screen, replaced by a drawing when WebGL is missing. Labels are HTML. Dragging turns the model, and the wheel and vertical swipes still scroll the page.

Flat devices get their model from their drawing (`three/Assembly.tsx`): case, battery, board, components, display, stacked and pulled apart.

## How a fact is known

Five kinds, each with its own shape and word: filled mint dot *Published*, half amber *Maker’s claim*, cyan ring *General principle*, dashed ring *Representative*, short line *Not published*. Use `EvidenceBadge`.
In scenarios, a mint square means the stage works without the internet, and a cyan dot means it needs it.

## Visualizations

- One frame for all: Guided or Explore at the top left, labels and zoom at the top right, playback under the drawing, the tour and the settings beside it. On a phone the drawing stays in sight while the text scrolls below it.
- Ink: amber is energy, cyan a signal on its way, mint settled or on, violet you, a control or an address, rose trouble. Set `data-ink` and use `var(--ink)`.
- During a tour, what is being talked about keeps its full strength and the rest steps back to 60%. In 3D the chosen part glows.
- Text in drawings is 12.5 px or larger at the size it was drawn. Narrow screens scroll the drawing sideways, they do not shrink it below 600 px.
- Moving dashes are current or a 1, faster means more. A label travelling along a line is one message. With reduced motion everything stands at its end, and Play still works.

## Hardware engineering

- Lists are rows with a hairline, not cards. A filled surface is for the calculation bench of a design exercise and for short asides.
- A long page has its contents in a rail of 190 px on the left, like a lesson. Below 1100 px the rail goes.
- Tick boxes for requirements, assembly and tests are the only progress shown. No percentages.
- In cross-sections of chips and boards, colours stand for materials and the names stand beside them. The legend repeats the important ones.
- A safety note has a rose outline and stands before everything else on the page.

## Computers and systems

- The hub shows six layers, applications at the top and logic at the bottom, each with the colour of its layer as a bar on the left. Areas are links with a question, not cards.
- A comparison table has the thing itself in the first column. Below 720 px each row becomes a block, with the name of the column above each value.
- In drawings of systems, dashed frames are borders of rights: user mode, kernel mode, hardware. Amber lines cross into the kernel, mint lines carry data back.
- Commands and output stand in a sunken box, the command itself in violet. Output is an example, and the page says so.
- Fields of an instruction: violet says what to do, cyan is an input, mint the result, amber a number.

## Networks and internet

- The hub uses the parts of the systems hub: layers, AreaView, project page, tables. Its colour is that of the connection layer.
- In drawings of networks, violet is a question or what comes from you, cyan data on its way, mint an answer or something encrypted and settled, amber announcements, seals and what is measured, rose what is lost, forged or unwanted. A dashed line between networks is a free exchange, a solid one a contract.
- In addresses, cyan is the network part and violet the device part, in the calculator, the lab and the lessons alike.
- A fault page keeps no score. It shows how many tests were used, and the shortest way, only after the cause is found.

## Security

- The hub uses the parts of the two hubs before it. Its colour is that of the connection layer.
- In drawings of security, rose is the attempt, or what was changed or refused, mint a protection that works, amber what still gets through or is only written down, violet people and what they ask.
- Risk has four steps: low (mint), medium (amber), high and critical (rose, critical stronger). The word always stands beside the colour. Severity of alarms has a sign of its own shape as well.
- The watch room is a page and not a control centre: no blinking, no maps, no counters that run. Numbers are counted from the events on the page.
- An incident keeps no score. It shows what was missed, with the reasons, and the better answer.

## My learning

- Pages share one frame: a rail of 172 px with four groups, which becomes a line that scrolls sideways below 1100 px. The page title is of section size, because these are pages to work on, not to arrive at.
- One thing per page has a surface: the next step on Today, the card in revision, the form that starts a path. Everything else is rows with a hairline.
- Numbers stand in a line with their name and a note, without boxes. The note says what the number does not say ("Recorded, not estimated").
- State has a shape and a word: ring *Not started*, half *In progress*, violet dot *Completed*, amber square *Needs revision*, mint dot *Mastered*.
- A share is a bar 5 px high with its number beside it. Charts use `--series-1` to `--series-3`, and each has a sentence, a tooltip and a table.
- Nothing is red for being late, and nothing celebrates. A missed week begins again as a new week. The streak is a sentence, not a flame.
- What can be undone is done at once and offers an undo. Only what cannot be undone asks first.
- An answer of the tutor always says where it comes from, before its first word.

## The lab

- A bench has a wide work area and a column of 340 px: first the steps, then the selected part, then readings. On a phone the steps come first.
- Wires: grey at rest, amber with moving dashes for current (faster means more), mint for a logical 1, cyan for a message, rose for one that is lost. Every wire also says its value in its title, and every part in the inspector.
- Terminals are rings. A probe fills its ring with its own colour: rose, text colour, `--series-1`, `--series-2`.
- What the bench noticed appears below the board as a sentence, in rose (it would break), amber (look at this) or cyan (a hint).
- Nothing moves that was not calculated. With reduced motion, dashes and travelling dots stand still, and the numbers stay.
- Things that are chosen in the picture itself (files, borders, arrows) are rows with a box, and say their state in words.
- A step ticks itself when the simulation shows it. It can also be ticked by hand.

## The sidebar

- Fourteen places in five groups: yours, Learn, Engineering fields, Build, Look up. The names of the groups are small and quiet. Collapsed, a hairline stands between them.
- Everything else is one step deeper, on the hub it belongs to. A new page gets a link from its hub and an entry in the search, and only rarely a place here.
- On a low window the five layers at the foot give way first. On a phone the same list is a drawer.

## Empty, loading, failed

- `Empty` says what will be here and offers the first step. With `page` it carries the heading of the page.
- `Loading` appears only where something takes noticeable time, such as a 3D model.
- A failure says what happened in one sentence, what is safe, and what to do. The technical message goes to the log on Your data, not onto the page.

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
| Visualizations | Player, Viewport, Visual, LessonVisuals, SystemDiagram, IsoDrawing, and the kit (Part, Box, Wire, Traveller, Plot, Cells, Lamp, Toggle), in `src/visualizations/` |
| Hardware engineering | Ticks, Plan (diagram with its parts), OpenInLab, in `src/pages/engineering/` |
| Networks and internet | ProjectView (shared with systems), NetworkSection for stories, the pages in `src/pages/networks/` |
| Security | Watch room, incident, threat model, risk and cryptography pages with `security.module.css`, in `src/pages/security/` |
| Computers and systems | AreaView, Ticks and Rail (shared with hardware engineering), CompareTable, in `src/pages/` and `src/components/lesson/` |
| Lab | Workbench, BoardEditor, Inspector, Steps, Multimeter, Oscilloscope, TimeChart, CodeEditor, SceneFrame, in `src/labs/` |
| Text motion | RisingText, ReadingText, CipherText (adapted from React Bits) |
| Shell | Sidebar, Drawer, Header with breadcrumbs, HeaderTools, QuickNote, CommandPalette, SearchPanel |
| Diagrams | ScrollStory, ScaleZoom, WaveField, FrameJourney, PathLossChart, Canvas2D, Stage3D |
| Drawings | DeviceArt, DomainArt, Gate, LabArt |
