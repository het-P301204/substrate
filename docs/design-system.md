# Design system

[Back to the overview](../README.md) · Tokens: `src/styles/tokens.css`. Global rules: `src/styles/base.css`. Shared pieces: `src/components/stage/kit.tsx`.

## The idea

**A cut through technology.** Everything here is built in five layers, each on the one below: Matter, Logic, Code, Connection, Machines. The interface is drawn like a section through them: fine lines, wide statements, deep grounds that move because something in the subject moves.

Three rules follow from it:

1. **The place says where you are.** Each domain has a colour and a moving ground that means something: magnetic flux for electronics, threads for operating systems, light in fibres for infrastructure, letters without a key for security.
2. **One thing is large.** A page has one statement, one picture and one next step. The rest is quiet. Never a grid of equal cards.
3. **Light, not lines.** Surfaces are told apart by light at their upper edge and by depth. Hairlines divide lists. Boxes are for things that are operated or chosen.

## Five kinds of page

| Kind | For | How it is built |
|---|---|---|
| **Stage** | Arriving: home, Explore, domains, laboratories, devices, fields | `Stage` with a ground, a statement in `--t-hero`, a question in the serif, one primary action. Its foot holds a console: a glass surface with the doors that lead on. Everything needed first is visible without scrolling |
| **Index** | Finding: library, glossary, projects, tables, handbook | A low head in `--t-page`. Filters beside or above the list, and the list begins on the first screen |
| **Reader** | Reading: lessons, topics, project pages, case studies | A still plate in the colour of the layer, contents on the left, text at the measure, a companion on the right where there is room. Parts to look at get a ground of their own (`--surface`), parts to read do not |
| **Workspace** | Working: benches, visualizations, atlas, graph, tutor, workspaces of security | As much of the window as possible. A bar of tools above, the work in the middle, properties and steps at the side. Explanations below, not before |
| **Desk** | One's own things: My learning | Calm. A slim head, one thing with a surface, the rest in rows. Numbers with their meaning |

Pages of the same kind still differ: another composition, another weight, another picture. If two pages could be exchanged without anybody noticing, one of them is wrong.

## Type

| Role | Face | Rule |
|---|---|---|
| Statement | Mona Sans, `font-stretch` 112 to 122%, weight 560 to 640, tight | Headings. Wide and short |
| Voice | Newsreader, often italic. Class `voice` | **Only** questions, statements to stop at, and quotations. It is what one asks oneself |
| Interface | Mona Sans, normal width | Everything one reads or presses |
| Data | IBM Plex Mono. Class `data` | Numbers, codes, durations, kinds. Never decoration, and never above a title just because there is room |

Sizes: `--t-hero`, `--t-page`, `--t-section`, `--t-title`, `--t-lead`, `--t-body`, `--t-dense`, `--t-small`, `--t-micro`. Reading width `--measure` (66 characters). Sizes in px exist only inside drawings.

## Colour

Dark first, light equal. Colour means something, and means the same thing everywhere.

| Token | Dark | Light | Meaning |
|---|---|---|---|
| `--violet` | `#A99CFF` | `#5B45CF` | You: selection, focus, primary action. Also Logic |
| `--cyan` | `#58CDF2` | `#08708F` | Signal: data moving. Also Connection |
| `--amber` | `#F0BC68` | `#8A5600` | Energy: power, clocks, due. Also Matter |
| `--mint` | `#7BE3BE` | `#0B7454` | Settled: on, complete. Also Machines |
| `--blue` | `#7AAEFF` | `#1F5FD0` | Code layer only |
| `--rose` | `#FF9A9A` | `#B3322F` | Trouble, attack, loss |

Surfaces: `--bg`, `--sunken` (below), `--surface` and `--raised` (above). `--glass` with blur for what lies over a moving ground. `data-tone="connection"` on an element gives `--tone` to everything inside.
A gradient is a wash of one colour into the surface, 12 to 26% at its strongest, and marks the one thing that matters in its region. Text and accents meet 4.5 to 1 on every surface in both themes. Charts use `--series-1` to `--series-3`.

## Space, shape, depth

Base of 4 px, `--s1` to `--s10`. Sections are 48 to 72 px apart, not more: emptiness has to separate something. Corners: `--r-xs` 5, `--r-sm` 9, `--r-md` 13, `--r-lg` 20, `--r-xl` 28. Inner corners are the outer ones minus the distance.
Depth: `--edge` for a surface, `--shadow-float` for what floats (panels, dialogs, menus). No border around a surface that has an edge.

## Movement

- Page changes cross-fade. The main heading rises once (`RisingText`). Groups arrive one after the other when they come into view (`Rise`), once, by 22 px.
- Hover answers with light (`Lit`), a shift of 2 to 5 px, or a colour. Never with several of them.
- A ground moves slowly and only on a stage. One ground on a screen, never behind text to read, darkened where words stand.
- Numbers count up once if they are an achievement. Figures to compare stand still.
- Nothing delays content: it is there and readable before anything moves.
- With reduced motion (the system, or Preferences) grounds become still washes, and everything stays readable and usable.

## React Bits

The moving parts come from [React Bits](https://reactbits.dev) (MIT with Commons Clause). `src/reactbits/` holds its sources **unchanged**, listed in `components.json` and fetched by `node scripts/react-bits.mjs`. Never edit them there. Adapt by props, by a wrapper in `src/components/`, or by `:global()` styles in the module of the page.

| Use | Where it comes from |
|---|---|
| Grounds | `Atmosphere` in `components/stage`, twenty of them, each lazy, tinted with tokens, with a light version. `groundOf[domain]` |
| Light under the pointer | `Lit` (SpotlightCard) |
| Segmented control, switch | `Segmented` (RubberSegment), `Switch` (SquishSwitch) in `components/ui/controls` |
| Hints at the navigation | WarmTooltip |
| On pages | Named in the table “Components” of the redesign report |

Rules: import a heavy one lazily, and decoration with `optional`, so that a page never depends on it. Give colours as token values (`useTokens`), because canvases cannot read variables. Wrap one that draws plain links in `Inside`. Check roles, keyboard and focus before using one as a control, and keep the native control if it is better. One effect per region, and a reason for each. No component that loads something from another server (`GridScan` does, `TextPressure` needs `fontUrl=""`).

## Glass

Seven kinds, defined once in `src/styles/glass.css`. A surface says which one it is with `data-glass`, and no other place sets a blur or its own transparency.

| Kind | For | Blur |
|---|---|---|
| `navigation` | Sidebar, header, the bar of a phone. The header fills up as one scrolls (`data-over`) | 24 px |
| `floating` | Menus, hints, messages, controls above a drawing or a model | 36 px |
| `elevated` | The one surface that leads on a page, above a moving ground | 24 px |
| `subtle` | Groups without lifting. There may be many | none |
| `modal` | Dialogs and the search. The densest, because one reads and writes on it | 36 px |
| `interactive` | Fields and buttons that lie on something | none |
| `contextual` | A leading surface in the colour of its place (`--tone`) | 14 px |

- Glass is for what lies above something. Text to read, long lists and tables stand on solid ground.
- Its light has three parts: what shines through, a bright upper edge (`--glass-rim`), a soft shadow (`--glass-lift`).
- Grounds and heads of pages reach below the sidebar, so that there is something to see through it.
- Without `backdrop-filter`, with less transparency in the system, or with more contrast in the settings, the same surfaces are solid. A phone blurs less.

## Navigation

Five places in a sidebar with words: Home, Learn, Explore, Labs, My Learning. The place one is in shows its entries, the others open with their arrow, one at a time. Folded, the sidebar keeps signs and words (92 px). Below 860 px a bar holds the same five places, and the front page of each lists what lies inside (`Doors`).
The header is empty glass: the way from Home, search (`Ctrl K`), note, bookmark, and one button for settings, data and theme.
Learn is violet, Explore mint, Labs amber, wherever the three stand side by side. Rules, the whole map and the reasons: [Navigation](navigation.md).

## 3D

Every scene goes through `Stage3D`: loaded when near and when the page has settled, paused off screen, replaced by a drawing when WebGL is missing. Labels are HTML. Dragging turns the model, and the wheel and vertical swipes still scroll the page.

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

- The hub follows one device along a copper trace with fourteen stages. The areas are drawers of one cabinet.
- Lists are rows with a hairline, not cards. A filled surface is for the calculation bench and for short asides.
- A long page has a rail that says where one is. On narrow windows the rail becomes a strip above the text.
- Tick boxes for requirements, assembly and tests are the only progress shown. No percentages.
- In cross-sections of chips and boards, colours stand for materials and the names stand beside them. The legend repeats the important ones.
- A safety note has a rose outline and stands before everything else on the page.

## Computers and systems

- The hub is a stepped cut through six layers, applications at the top and logic at the bottom, each wider than the one above. Areas are links with a question, not cards.
- A comparison table has the thing itself in the first column. Below 720 px each row becomes a block, with the name of the column above each value.
- In drawings of systems, dashed frames are borders of rights: user mode, kernel mode, hardware. Amber lines cross into the kernel, mint lines carry data back.
- Commands and output stand in a sunken box, the command itself in violet. Output is an example, and the page says so.
- Fields of an instruction: violet says what to do, cyan is an input, mint the result, amber a number.

## Networks and internet

- The hub is a route with six lines, and the areas are its stations. On a phone the lines run downwards. Its colour is that of the connection layer.
- In drawings of networks, violet is a question or what comes from you, cyan data on its way, mint an answer or something encrypted and settled, amber announcements, seals and what is measured, rose what is lost, forged or unwanted. A dashed line between networks is a free exchange, a solid one a contract.
- In addresses, cyan is the network part and violet the device part, in the calculator, the lab and the lessons alike.
- A fault page keeps no score. It shows how many tests were used, and the shortest way, only after the cause is found.

## Security

- The hub stands inside six walls, the core first. Waiting alarms and the four workspaces come before the areas. Its colour is that of the connection layer.
- In drawings of security, rose is the attempt, or what was changed or refused, mint a protection that works, amber what still gets through or is only written down, violet people and what they ask.
- Risk has four steps: low (mint), medium (amber), high and critical (rose, critical stronger). The word always stands beside the colour. Severity of alarms has a sign of its own shape as well.
- The watch room is a page and not a control centre: no blinking, no maps, no counters that run. Its figures turn once on flaps when it opens, then stand still. Numbers are counted from the events on the page.
- An incident keeps no score. It shows what was missed, with the reasons, and the better answer.

## My learning

- The front page is the command center: greeting and brief, “Continue”, one suggestion with its reason. Below, six parts that can be moved and hidden (“Arrange”). `learning/command.ts` works everything out from the records, and a part without a record says how to begin or is not there.
- Pages that belong together share a line of tabs, and no other page has one. The page title is of section size, because these are pages to work on, not to arrive at.
- Every page has a form of its own that comes from what it is about: a pile of cards, a month, a staircase of skills, a wall of pictures, a report, a sheet of paper. One thing on it leads and has a surface of its own, the rest is quiet.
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

## Empty, loading, failed

- `Empty` says what will be here and offers the first step. An address that leads nowhere and a page that broke have a drawing of their own (`Fallback`), which needs no other file.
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
| Devices | Viewer, Anatomy, Flows, Software, Connections (ExchangeView), Security, Electronics, ScenarioPlayer, EvidenceBadge, in `src/devices/device-explorer/`. The parts of the pages stand in `src/pages/machines/` |
| Visualizations | Player, Viewport, Visual, LessonVisuals, SystemDiagram, IsoDrawing, and the kit (Part, Box, Wire, Traveller, Plot, Cells, Lamp, Toggle), in `src/visualizations/` |
| Fields | The frame of every page to read (rail, strip, ticks), Way, Bench, Guide, ProjectList, AreaView in `src/pages/engineering/`, shared by all four fields |
| Networks and internet | BitCells, Six, Lines, Desk, in `src/pages/networks/` |
| Security | Walls, the workspaces and their fields and parts, in `src/pages/security/` |
| Computers and systems | ProjectView, Section, TableIndex, in `src/pages/systems/` |
| Lab | Workbench, BoardEditor, Inspector, Steps, Multimeter, Oscilloscope, TimeChart, CodeEditor, SceneFrame, in `src/labs/` |
| Text motion | RisingText, ReadingText, CipherText in `components/ui/TextMotion` |
| Shell | Sidebar, PhoneBar, Header with breadcrumbs, Profile, QuickNote, SearchPanel, Doors, all fed by `nav.ts` |
| Connections | Connected, with `ties.ts`: what to read, see and try next, at the end of every page |
| Stage | Stage, Atmosphere, Lit, Rise, SectionHead, Strip, Inside, in `src/components/stage/` |
| Diagrams | ScrollStory, ScaleZoom, WaveField, FrameJourney, PathLossChart, Canvas2D, Stage3D |
| Drawings | DeviceArt, DomainArt, Gate, LabArt |
