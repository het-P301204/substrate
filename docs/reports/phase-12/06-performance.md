# 6. Performance

29 December 2026, version 1.0.0. [All reports](README.md)

**Result:** on a computer the app is quick, and stays quick in long sessions. **On a slow phone with a slow connection the first page takes about five to seven seconds.** After that it is quick there too, and with the app installed or opened before, the files come from the device.

All numbers were measured. Nothing is estimated, except where Lighthouse itself calculates a slower device.

## Where it was measured

AMD Ryzen 7 6800H, 16 GB (15 usable), Windows 11 (10.0.26300), Chrome 159 without a window, Lighthouse 13.9.1. The production build came from `npm run preview` on the same computer, so there is **no real network** in the numbers. Without a window, Chrome may draw 3D with the processor instead of the graphics chip, which makes 3D slower than it is for a user. Lighthouse was run once for each page. Results vary by a few points from run to run.

## First visit: Lighthouse

| Page | Device | Performance | Accessibility | Best practices | First drawing | Largest content | Blocked | Shift | Loaded |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home | Desktop | 95 | 100 | 100 | 0.2 s | 1.2 s | 130 ms | 0 | 515 KiB |
| Lesson | Desktop | 96 | 99 | 100 | 0.2 s | 1.4 s | 0 ms | 0.003 | 702 KiB |
| Today | Desktop | 99 | 100 | 100 | 0.2 s | 1.0 s | 0 ms | 0.002 | 467 KiB |
| Lab, network bench | Desktop | 96 | 100 | 100 | 0.2 s | 1.4 s | 0 ms | 0 | 631 KiB |
| Visualization | Desktop | 98 | 99 | 100 | 0.2 s | 1.2 s | 0 ms | 0 | 584 KiB |
| Home | Slow phone | **61** | 100 | 100 | 0.8 s | **5.1 s** | **880 ms** | 0 | 515 KiB |
| Lesson | Slow phone | **72** | 99 | 100 | 0.8 s | **6.5 s** | 260 ms | 0.001 | 702 KiB |

"Slow phone" is Lighthouse's calculated device: a processor four times slower, and 1.6 Mbit/s with 150 ms delay. The SEO value is 63, because `robots.txt` asks search engines to stay away. That is intended.

## In use: `e2e/measure.mjs`

From the change of address until the heading of the new page is drawn, middle of one to three pages. "Again" means that the files are already there.

| Change to | First time | Again | First, processor 4 times slower | Again, 4 times slower |
|---|---:|---:|---:|---:|
| Lesson | 30 ms | 20 ms | 200 ms | 131 ms |
| Experiment | 21 ms | 21 ms | 175 ms | 140 ms |
| Visualization | 44 ms | 21 ms | 151 ms | 84 ms |
| Device | 85 ms | 26 ms | 236 ms | 210 ms |
| Today | 34 ms | 11 ms | 138 ms | 65 ms |
| Analytics | 39 ms | 16 ms | 164 ms | 84 ms |
| Explore | 27 ms | 12 ms | 170 ms | 96 ms |
| Projects | 30 ms | 12 ms | 130 ms | 93 ms |

| Other | Normal | 4 times slower |
|---|---:|---:|
| Search in 2,956 entries, from a key to the new list: typical, slowest of 38 | 6 ms, 16 ms | 26 ms, 45 ms |
| 3D model of a robot, from the change of page to the second drawing | 356 ms | 573 ms |
| Network bench: a message is sent | 2 ms | 9 ms |
| Cache bench: one step | 6 ms | 17 ms |
| Scheduling bench: to the end | 8 ms | 35 ms |

## A long session

The same tour through eight pages, one of them with a 3D model, two with 3D scenes, eight times over. After each tour the memory was cleaned up and measured.

| After tour | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Memory of the program | 24 MB | 25 MB | 26 MB | 26 MB | 26 MB | 26 MB | 26 MB | 26 MB |
| Elements | 1,414 | 1,414 | 1,414 | 1,414 | 1,414 | 1,414 | 1,414 | 1,414 |
| Listeners | 640 | 640 | 640 | 640 | 640 | 640 | 640 | 640 |

It levels off. No canvas is left behind after a 3D page, and never more than one exists at a time. This took about a minute, not hours.

## What was improved

| Change | Effect |
|---|---|
| GSAP replaced by the browser's own animations | 118 kB of program less on every page: 43 KiB less to load on Home, 42 on a lesson |
| 3D models wait until the page has settled | The page is drawn first. Largest content on Home on the slow phone: from 5.5 to 5.1 s. In reality on this computer: from 1.6 to 1.4 s |
| Mobile score of Home | From 58 to 61. Of a lesson: 73 and 72, no real change |

Everything else was already right: a chunk for each page, lesson and scene, heavy libraries only where they are used, 21 MB of files in all, of which a page loads about half a megabyte.

## Why the slow phone waits

- **The frame** (React, router, animations) is 167 KiB compressed. Lighthouse sees half of it as unused on a given page.
- **The curriculum** with its names, reasons and keywords is 108 KiB, and nearly every page needs a part of it.
- They load one after the other, because the browser learns about the second only from the first.
- **Three.js** on Home takes about 1.7 s of the slow processor.

**If it matters one day:** split the curriculum into names and details, tell the browser early what comes next, and show a drawing on phones until somebody touches it. None of this is needed on the computer for which the app was made, so it was left alone.
