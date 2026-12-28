# 10. Known issues and limits

29 December 2026, version 1.0.0. [All reports](README.md)

## Unfinished

- **1,012 of 1,193 lessons are plans:** a title, an objective and a time, marked "Planned". 140 of 306 topics have no lesson at all.
- **No licence and no final name.** Both are decisions of the owner.
- **One copy only.** The repository has no remote.

## Not verified

- **No human expert** has read the texts. See [technical validation](03-curriculum-inventory.md#technical-validation).
- **Firefox:** Playwright's version does not start on this computer (a missing library, twice with different versions). Chrome and the engine of Safari were tested.
- **Real phones and tablets:** only emulated ones were used.
- **Screen readers:** not tried.
- **A real web server:** the settings for nginx, Caddy, Netlify and Cloudflare come from their documentation and were not run.
- **The tutor with Claude or a local model:** tested with made-up answers only.
- **Projects:** no hardware project was built. Hardware programs were compiled, and the beginner ones run in the virtual lab. Python and C programs were run on Windows. Programs for Linux were compiled and not run, and the kernel module not even compiled. Network and security programs were never run against real equipment. The outputs of security tools are made up. Each page says how it was checked.

## By design

- **All laboratories are simulations.** No heat and no tolerances in circuits, no gate delays, no interrupts or exact timing in the microcontroller, no congestion in the network. Each page lists what its model leaves out. The microcontroller lab is not a full Arduino or ESP32.
- **Devices are typical devices,** not teardowns. 3D models are made from drawings: the thickness is simplified. The drone, the earbuds and the bulb have a drawing only.
- **Data lives in one browser,** on one device, under one address. Clearing the browser deletes it. There is no synchronisation.
- **Not encrypted:** whoever uses the same browser profile can read it.
- **Reminders** come only while the app is open. **Offline use** works only in the production build.
- **Dates of revision** follow a rule, not a measurement of memory. Numbers in risk exercises put things in an order and measure nothing.
- Facts about products, prices of licences and standards are those of December 2026.

## Small things

- The first start on a slow phone takes several seconds: see [performance](06-performance.md).
- For a moment after a 3D model appears, its labels can lie on top of each other.
- A warning about `THREE.Clock` in the console comes from the 3D library.
- Changing a lesson's address or a topic's id would break old bookmarks. Ids are therefore permanent.

## What should come next

1. **A second copy of the repository.** Everything else can be done again.
2. **Lessons where the curriculum is thin:** robotics, IoT, wireless, infrastructure, digital logic.
3. **Somebody who knows a field** reads its lessons. Start with electronics and mains safety, where an error could hurt.
4. An hour with a screen reader, and one with Firefox and a real phone.
5. One of the hardware projects, built on a real board, from start to end.
6. Only if it is to go online: a name, a licence, the mail address in the history, a real server, and a smaller first load.
