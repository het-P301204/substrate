# What changed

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
