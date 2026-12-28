# 4. Feature checklist

29 December 2026, version 1.0.0. [All reports](README.md)

**Complete** means: it exists, was tested in the built app, and nothing known is missing for its purpose. **Partial** means: it works, but something named here is missing. **None** means: not there. **External** means: it needs something set up outside the app.

## The final checklist of the brief

| Point | State | Evidence |
|---|---|---|
| **Core application** | | |
| Navigation, all routes | Complete | Crawler: every page reached by links, at three widths ([tests](09-tests.md)) |
| Responsive layouts | Complete | The same crawl finds no page that scrolls sideways at 390, 768 and 1300 px. Pictures were looked at by eye for a selection |
| Themes | Complete | Dark, light, system. Accessibility tests run in both |
| Search | Complete | Tests for order, typing errors, keyboard, own notes |
| Loading and error states | Complete | Tests for a missing file, no connection, no 3D, damaged data |
| **Engineering education** | | |
| All planned domains are represented | **Partial** | All twelve have topics and lessons. 140 of 306 topics have no lesson yet, and no domain is finished |
| Lessons render correctly | Complete | Every lesson was opened by the crawler in the built app, without a fault in the console |
| Prerequisites, related topics | Complete | Content tests |
| Technical references | Complete | 1,206 sources. Every lesson cites its own. Web addresses can break later |
| **Interactive experience** | | |
| Visualizations | Complete | 133, each drawn by tests with every setting at both ends. Fallback for 3D |
| Laboratories | Complete | 123 experiments, each worked through by a script. All are simulations |
| Device explorer | Complete | 33 devices on the same points. Typical devices, not teardowns |
| Simulations behave consistently | Complete | The same input gives the same result. Reset is tested |
| Mobile interactions | Complete | Journeys run on an emulated phone. **Not tried on a real one** |
| **Personal learning** | | |
| Progress, notes, revision, paths, assessments, projects, analytics | Complete | Unit tests, and journeys in Chrome and in Safari's engine |
| **Quality** | | |
| No critical console errors, no broken internal links, no dead controls, no unintended overflow | Complete | Crawl and journeys |
| No exposed secrets | Complete | Search through sources, build and history |
| No known unresolved critical security findings | Complete | [Security report](08-security.md). This is not a proof of security |
| Production build, automated tests | Complete | [Test results](09-tests.md) |

## By area

| Area | State | What is missing |
|---|---|---|
| Home, navigation, search, themes | Complete | |
| Curriculum: structure | Complete | |
| Curriculum: lessons | **Partial** | 1,012 of 1,193 lessons. Thinnest: robotics, IoT, wireless, infrastructure, digital logic, emerging technologies |
| Lesson engine | Complete | |
| Visualizations | Complete | Few for emerging technologies (one of its own) |
| Engineering Lab | Complete | No room for infrastructure or emerging technologies. Not asked for |
| Device explorer, case studies | Complete | Three devices have no 3D model, because they are not flat |
| Hardware, systems, networks, security hubs | Complete | |
| Projects | **Partial** | 85 are described in full. None of the hardware projects was built, and some Linux programs were only compiled. Each page says so |
| My learning | Complete | Reminders only while the app is open |
| Tutor from the lessons | Complete | |
| Tutor with Claude or a local model | **External** | Needs the learner's own key or a running local model. Tested with made-up answers only, never with a real provider |
| Offline use | Complete | Only in the production build |
| Sign-in, accounts, synchronisation between devices | **None** | Left out on purpose: one learner, no server. Copies take its place |
| Error monitoring by a service | **None** | A local log instead, because nothing should leave the device |
| Hosting | **External** | Files and settings are ready, and were not tried on a real server |
| Final name, licence of the code | **None** | A decision of the owner |
