# What changed

## 2.3.0, 1 January 2027

The first public version. [Release report](docs/reports/release/README.md)

**Repaired**
- A timed assessment stopped with an error when the time ran out while a written answer was still open.
- The glass at the top of a page was only tinted: words stayed sharp behind it. Now it blurs what passes below.
- On a phone a name beside the processor of Home was cut off.
- The drawing of the single-board computer showed its names in a heap, without lines.
- The address calculator hid the last column of its table, and a long name in the way from Home left a hole.
- Lessons are printed on white, without the controls that float above them.
- After a reload, the words of a search were sent to the server as part of the address. The app now asks for the same file whatever the address is.

**New**
- A licence (MIT), a privacy statement, a way to report weaknesses, and checks that run on every change.
- Settings for Vercel, beside those for Netlify, Cloudflare, nginx and Caddy.
- The licences of the build include the texts that some packages leave out.
- Browser tests that take a practice and a timed assessment to the end, and one that looks for glass that cannot see through.

**Changed**
- Search engines may find the site.

## 2.2.0, 29 December 2026

**New**
- **A command center** as the front page of My Learning. It says where you are, leads back into your lesson and to each of its parts, suggests one next step and why, and shows how it is going, one question a day with a drawing that runs, an experiment that fits, and your last steps. You can move and hide its parts. Everything comes from your records, and nothing is made up.
- **Glass:** menus, dialogs, the search, the sidebar and what leads on a page share seven kinds of translucent surface. They become solid where the browser, the system or your settings ask for it.

**Better**
- Numbers that count up tell a screen reader their value at once.

## 2.1.0, 29 December 2026

A new order for everything. Nothing you can learn, look at or try was removed. [The whole map, before and after](docs/navigation.md)

**New**
- Five places: Home, Learn, Explore, Labs, My Learning. A sidebar with words, and the same five on a phone.
- One page to look things up (Reference), one for all places to work (Workspaces), and pages of their own for experiments, everyday stories and real products.
- Every lesson, topic, device, drawing and experiment ends with the same three ways on: understand it, see it, try it.
- The search is grouped by place and says where each result leads.

**Better**
- Home shows one next step and three doors instead of nine sections.
- Every page carries the name it has in the menu, and shows the way from Home. On a phone an arrow leads one step back.
- Settings, your data and the theme stand behind one button at the top.

**Repaired**
- In Safari, leaving Explore could crash the page.

**Data:** old addresses, bookmarks and notes lead to the right pages. The sidebar opens with words once, and stays folded if you fold it.

## 2.0.0, 29 December 2026

A new design and structure for every page. Texts, addresses and your records are the same. [Report](docs/reports/redesign/README.md)

**New**
- A narrow rail with seven places. What lies inside opens beside it. On a phone a bar under the thumb.
- Home says what waits next: the lesson, the path, the revision and the week on one screen.
- Quick actions beside the search: go on, revise, write a note, open a bench, be surprised.
- Every page has a form of its own, from the copper trace of hardware engineering to the staircase of skills.
- Moving grounds, controls and effects from React Bits. "Less" movement in Preferences, or in the system, stills them.
- A companion beside each lesson with the words, drawings and experiments of the part you are reading.

**Better**
- Labs and devices have the whole window. Lists keep their filters in sight and say where one is.
- An address with a mark, such as `/networks/protocols#arp`, opens what it names.

**Repaired**
- Leaving Home from its end no longer throws an error. Half titles of two device stories. Headings and names for assistive technology.

**Please note:** on a slow phone the start page takes a little longer than before. The phone has the button for a note in the quick actions.

**Data:** the side bar begins narrow again. Everything else is read as it is.

## 1.0.0, 29 December 2026

The first complete version: everything from phases 1 to 11, brought together, checked and repaired (phase 12).

**New**
- 17 lessons about radio waves, antennas, mobile networks and NFC; disks, RAID and servers; MQTT, edge computing and smart homes; robots, arms and wheels, and factories; learning machines and their chips, quantum computers and FPGAs. Now 181 lessons.
- A laboratory for memory and scheduling with six experiments: cache, virtual memory, page replacement, scheduling. Now 14 laboratories and 123 experiments.
- A drawing in which a line learns from two examples. Now 133 visualizations, each linked to a lesson.
- One list of all 85 projects with filters. "Look for a field" on Explore. A page about trust, privacy and security.
- A navigation in five groups. Settings are where one looks for them.
- A quick note survives a reload before it is saved. A technical log on Your data, which stays on the device.
- Settings for web servers and a list of all licences, written by the build. Icons for the home screen.

**Better**
- Search puts lessons first, and still finds the exact word.
- 94 corrections in lessons, drawings and questions, and a thorough one of all device pages, with typical values and links to lessons and experiments.
- Less to load on every page: the animation library is gone, and 3D models wait for the page.
- Text sizes and corners follow one scale. Contrast, names and headings were corrected for assistive technology.

**Repaired**
- 14 weaknesses against odd or prepared texts and files. See the [security report](docs/reports/phase-12/08-security.md).

**For developers**
- Tests in real browsers: journeys, routes, failures, offline use, accessibility, and a crawler for all links.
- Documents by subject in `docs/`, a guide for contributors, and [reports](docs/reports/phase-12/README.md) about the state of everything.

**Data:** nothing to do. The records of earlier versions are read as they are.

**Please note:** 1,012 lessons are still plans, no human expert has validated the texts, and the tutor with Claude was never tried with a real key. All of it: [Known issues and limits](docs/reports/phase-12/10-known-issues.md).

## Before 1.0.0

| Phase | What it brought |
|---|---|
| 11 | Personal learning: paths, revision, assessments, notes, goals, calendar, skills, portfolio, analytics, tutor, copies, offline use |
| 10 | Security, from silicon to a whole company |
| 9 | Networks and internet |
| 8 | Computers and operating systems |
| 7 | Hardware engineering |
| 6, 4 | Engineering Lab, visualizations |
| 5, 3, 2 | Device explorer, lesson engine, curriculum |
| 1 | Interface and foundation |
