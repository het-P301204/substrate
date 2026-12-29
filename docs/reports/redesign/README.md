# The redesign

A new design and a new structure for the whole app, version 2.0.0, 29 December 2026. [Back to the overview](../../../README.md)

Texts, addresses, ids and stored data are the same as in 1.0.0. The [design system](../../design-system.md) describes the rules that came out of it.

| Before | After |
|---|---|
| ![Six pages before](before.jpeg) | ![The same six pages after](after.jpeg) |

## 1. What was wrong

| Problem | Where it showed |
|---|---|
| **Every page had the same form:** a title at the left, a grey sentence, then rows or boxes | Hubs, lists, My learning, the library |
| **Nineteen links in the side bar,** all equally loud, on every page | It took a sixth of the window, and still did not say what lay inside a place |
| A second side bar inside My learning, with 14 more links | Two navigations next to each other |
| The start page welcomed, but did not say what to do next | One had to scroll for the lesson one had begun |
| One serif face for everything | Tools and tables looked like essays |
| The same dark surface everywhere. Colours had a meaning, but one hardly saw them | A page about radio looked like one about memory |
| Little movement, and always the same | Pages appeared, and stood |
| Phones got the page of the computer in one column, behind a menu button | Everything was two touches away |

## 2. The new direction

**An instrument, not a school.** Dark first, with light that comes from what the page is about.

- **Every page has a form that comes from its subject.** A device is a film, a lab is a workplace, a field is a route or a cut through layers, revision is a pile of cards, projects are columns as high as their hours.
- **Five kinds of page** decide how loud a page may be: to arrive, to read, to work, to look up, to look back.
- **Colour is a place.** Each of the five layers has one, and it lights the ground, the edge of the navigation and the lines of a page.
- **Three voices:** Mona Sans in wide cuts for names and tools, Newsreader in italics for questions only, IBM Plex Mono for what is measured.
- **Movement explains or answers.** A ground moves slowly at the head of a page to arrive at, never behind text to read.

## 3. The largest changes of layout

- **Navigation:** seven places in a narrow rail. What lies inside opens beside it, by pointing, keyboard or touch. It can be widened. Search (`Ctrl K`), quick actions, a note and a bookmark stand at the top.
- **Phones:** a bar under the thumb with four places, and a menu over the whole screen for the rest.
- **Home:** a command center. What waits next, the path, the revision and the week are on the first screen, with a processor one can take apart. Then one device, things worth an evening, two switches to try, the way down from a phone to an electron, and the map of all domains.
- **Explore:** five layers as sheets that lie on each other.
- **Lesson:** a line that shows how far one is, the contents at the left, and a companion at the right with words, drawings and experiments of the part one is reading.
- **Devices:** a row of drawings one steps through, and pages that take a device apart while one scrolls.
- **Labs:** the board has the window. Steps, parts and readings stand beside it like tools.
- **Fields:** four hubs with four compositions: a copper trace with 14 stages, a stepped cut through six layers, a route with stations, six walls around a core.
- **My learning:** one line of five groups in place of the second side bar.

## 4. React Bits

46 components are used, all fetched from the official registry with `scripts/react-bits.mjs` and kept **unchanged**, apart from four small repairs that the script applies and names. The same script brings them up to date.

| Component | Where, and what for |
|---|---|
| FluxLines, ShapeGrid, RippleGrid, DotGrid, Threads, WebThreads, LineWaves, LightTunnel, LetterGlitch, Particles, Topography, Orb | Grounds of the twelve domains, each a picture of its subject |
| Galaxy, Aurora, LightRays, Beams, Radar, MagicRings, Waves, Hyperspeed | Grounds of single pages |
| SpotlightCard | Light under the pointer, on things to choose |
| WarmTooltip | Hints in the navigation and on lab tools |
| StaggeredMenu | The menu on a phone |
| RubberSegment, SquishSwitch | Every row of choices and every switch |
| RotatingText, Magnet, PixelTransition, ScrollReveal, ScrollVelocity, SplitText | Home |
| FlowingMenu, LogoLoop, ScrollStack | Explore |
| OptionWheel | Choice of a learning path |
| TextPressure | About |
| ClickSpark | The moment a lesson is finished |
| TiltedCard, Crosshair | Devices: the lead picture, and aiming at a part |
| StatusMark, LatticeLoader, PixelCard | Labs: steps, waiting, instruments |
| DecryptedText, SplitFlapText | Security: the heading, once, and the figures of the watch room |
| CountUp, ActivityRibbon | My learning: results, and recorded time |

**Looked at and left out,** because the control of the browser was better or the effect said nothing: FlipCard (text cannot be selected, links inside do not work), LineSidebar (not reachable by keyboard, its look was built with real links), Folder, Dock, Stepper, GlideSelect, and a dozen text and cursor effects. GridScan loads something from another address, which this app does not allow.

## 5. Pages

**All of them.** 94 addresses in the router: Home, Explore, domains, topics, lessons, paths, search, about, library (7 pages), devices (hub, device, comparison, story, case study, atlas), labs (hub, room, experiment, bench), visualizations (hub, page), four fields with areas, projects, tables, tools, handbook, calculator, faults, watch room, threat model, risk, cryptography, all of My learning, and the pages for a wrong address or a fault.

The drawings inside lessons, visualizations and lab engines were kept. They follow the new type and colours.

## 6. Components

**New:** the shell (`Rail`, `PhoneBar`, `PhoneMenu`, `QuickPanel`, `Header`, one list in `nav.ts`), the stage (`Stage`, `Atmosphere` with twenty grounds, `Lit`, `Rise`, `Near`, `SectionHead`, `Strip`, `Inside`), `Companion` and `ReadingLine` for lessons, `src/pages/home`, `lab`, `library`, `machines` and `visualizations` with the parts of their pages, the frame of the fields, `Ring`, `Stations` and `Picture` for My learning, `Glimpse` and `Guard` for visualizations.

**Rebuilt:** buttons, choices, switches, dialogs, messages, search, empty and waiting states, the page for faults, the workbench and all pages.

**Removed,** because nothing uses them any more: the old side bar and drawer, `DeviceCard`, `Ticks`, and the style files of the old hubs.

## 7. Small screens

- Below 860 px the rail gives way to the bar. Wide tables become blocks with names, side rails become strips, filters become lists of the system.
- Only what needs a mouse is left out where there is none: the wheel of paths, spotlights, magnets.
- Grounds are dimmed on a phone, because words take the whole width. On Home only the processor moves.
- The crawl of all pages was done again for the next version, 2.1.0: about 1,900 pages at 1300 px and at 390 px, none broken, none wider than its window.

## 8. Movement

- Grounds load when the page can be read, stop when out of sight, and become a still wash with "Less" movement, reduced motion of the system or without 3D graphics.
- Pages cross-fade, groups arrive once, hover answers with light.
- Effects further down a page are fetched when one comes near. Until then the plain words stand there.
- Things that are taken apart, stacked or turned do so because their subject does.

## 9. Speed and accessibility, measured

Production build on this computer (Windows 11, Chrome), Lighthouse 13.

| Page | Score before | Score now | Longest paint | Blocked | Layout shift | Loaded |
|---|---|---|---|---|---|---|
| Home, computer | 95 | 94 | 1.2 s | 120 ms | 0 | 634 KiB |
| Lesson, computer | 96 | 94 | 1.6 s | 10 ms | 0 | 808 KiB |
| Lab, computer | 96 | 93 | 1.6 s | 0 ms | 0.001 | 864 KiB |
| Device, computer | not measured | 86 | 1.5 s | 240 ms | 0.003 | 768 KiB |
| Home, slow phone | 61 | **55** | **5.9 s** | **1,080 ms** | 0 | 634 KiB |
| Lesson, slow phone | 72 | 70 | **7.1 s** | 280 ms | 0 | 822 KiB |

**Slower on a slow phone,** and this is the price of the redesign: the start page loads about 120 KiB more (a wider type family, the animation library, the new navigation). On a computer the difference is small. Tried and measured: loading the phone menu by the first touch, one moving canvas in place of two, effects by need. The moving ground of Home waits for its 3D model. Drawing the lower sections later brought nothing and was taken back.

**Accessibility:** 100 of 100 in Lighthouse on all six. 50 pages in both themes, on a computer and on a phone, pass the rules of WCAG 2.2 AA that a program can check (200 of 200). The new controls were used by keyboard alone: rail and its panels, quick actions, the wheel of paths, choices, switches, and 90 stops of Explore, each with a visible ring. Movement can be stilled, and largest text with high contrast was looked at on six pages of different kinds. No screen reader was used, as before.

**Repaired on the way:** leaving Home from its end threw an error, because the labels of the star map were removed twice. Two flows of devices had half a title. Headings skipped a level in two lesson blocks. Diagrams from Mermaid announced themselves twice.

## 10. What was checked, and what is left

Unit tests, type check, build and the browser tests ran before each commit. Their figures for this version were not kept in this report. Those of the published version stand in the release report.

**Left:**
- Slow phones: see above. The 3D processor is the largest single part.
- Not looked at one by one: every project, area, handbook entry, experiment and device. One or two of each kind were, in both themes.
- Compact density, the largest text and high contrast were not looked at on every page. Printing was tried on reports only.
- The bench of a lab leaves its right column nearly empty until something is chosen.
- The hub of the visualizations is long on a phone, about 14 screens.
- Fault pages give the cause away in their title, as before.
- Firefox could not be started on this computer, as before.
- React Bits is licensed MIT with a Commons Clause: free to use in an app, not to be sold as components.
