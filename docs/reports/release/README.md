# Release report, version 2.3.0

1 January 2027. The first public version. [Back to the overview](../../../README.md)

Measured on Windows 11 with Chrome, and on GitHub's Linux runners. Nothing in this report is estimated. What was not done is said in points 8 and 17.

## 1. Audit

The repository was read again, and two independent auditors (artificial intelligence, like the author) used the built app without knowing how it was made. One looked for anything unfinished or broken, one for weaknesses, privacy and licences. There was no open TODO, no placeholder text and no dependency without a use. 12 domains, 181 written lessons, 133 visualizations, 14 laboratories with 123 experiments and 33 devices were found as described.

## 2. Unfinished work completed

A linter and its rules, browser tests for assessments, printing of every page, licence texts for the build, settings for Vercel, and all files a public repository needs. The 1,012 planned lessons remain plans, and are marked so.

## 3. Visible refinements

The header blurs what passes below it. Names below the devices are complete. Long names in the breadcrumb are shortened instead of leaving a hole. The address calculator shows every column. On a phone the names beside the processor have room. Nothing moves any more while My Learning loads (layout shift 0.146 before, 0 now).

## 4. The system of glass

Seven kinds in one file, `src/styles/glass.css`, described in the [design system](../../design-system.md). They become solid without support in the browser, with reduced transparency, with high contrast and on paper. A new test looks for surfaces that are cut off from what lies behind them. No earlier test had noticed that the header was.

## 5. Faults repaired

- A timed assessment stopped with an error when time ran out while a written answer was open.
- The drawing of the single-board computer placed its names nowhere.
- After a reload, the words of a search were part of the request to the server.
- Cryptography was wider than a phone of 320 px.
- Lessons were printed from the dark theme, with a control across the text.
- Tables of the network bench were built anew on every drawing.

## 6. Findings about security

| Weight | Finding |
|---|---|
| Critical, high | None |
| Medium | Words of a search reached the server after a reload, and the privacy text said otherwise. Statements about the licence contradicted each other |
| Low | Licence texts missing from the build. A message of the tutor named instructions that did not exist. The script for React Bits did not notice changed files. nginx could keep the answer for a missing file. A private address in the history |

Attempts to run foreign code through notes, files, stored data, addresses and answers of the tutor had no effect. Code from the laboratories reached neither the page nor the network, and could not stop it.

## 7. What was done about them

All of them are repaired. The app asks for one and the same file whatever the address is, and a browser test proves it. The history was rewritten before the first push. CodeQL then named two places: one without effect was removed, one was a false alarm and is explained there.

## 8. Risks that remain

- Data in the browser is not encrypted, and a key for the tutor is visible in the browser that uses it.
- `style-src` allows inline styles, because Mermaid, KaTeX and CodeMirror need them.
- Vercel marks the answer for a missing file under `/assets/` as one to keep for a year. This matters only if an old version is put back.
- React Bits has to be fetched from GitHub to build. If that source disappears, the components must be replaced.
- No human expert has read the lessons.

## 9. Tests

| What | Result |
|---|---|
| Unit and content tests | 2,966 passed |
| Types, lint | No finding |
| Browser tests: Chrome, phone size, Safari's engine | 355. In the last complete run 354 passed. One test read the page before it was drawn; it was corrected and passed every repetition |
| Crawler: every page at 1300, 768 and 390 px | 2,035 pages each, 0 problems |
| Accessibility, by axe and Lighthouse | No finding, 100 of 100 |
| `npm audit`, `osv-scanner`, `gitleaks` on files and history | 0, 0, nothing found |
| Live site: 13 pages at two widths, and without a connection | No error, no request to another address |

## 10. Build

2 to 5 seconds. Two builds in different folders were the same, byte for byte, and the live page is the same as the tested one. A fresh clone installs, checks and builds in half a minute.

| Lighthouse, live site | Performance | Longest paint | Blocked | Shift |
|---|---|---|---|---|
| Home, computer | 98 | 0.8 s | 120 ms | 0 |
| Lesson, computer | 99 | 0.9 s | 10 ms | 0 |
| Home, slow phone | **58** | **5.1 s** | **1,030 ms** | 0 |

## 11. Documents

New: README, [LICENSE](../../../LICENSE), [SECURITY](../../../SECURITY.md), [PRIVACY](../../../PRIVACY.md), [CODE_OF_CONDUCT](../../../CODE_OF_CONDUCT.md), `.env.example`, templates and workflows in `.github/`. Extended: deployment with configuration, security, contributing rules.

## 12. Recordings and pictures

Eight recordings in `docs/assets/`, made from the running app by `e2e/film.mjs`. The banner is drawn by `e2e/banner.mjs`. Nine still pictures in `docs/images/`.

## 13. Repository

https://github.com/het-P301204/substrate, public, MIT. Private reports of weaknesses, secret scanning with push protection, Dependabot and CodeQL are switched on.

## 14. Commits

One commit for each phase and each step, from "Phase 1" to this report. See the [history](https://github.com/het-P301204/substrate/commits/main) and [what changed](../../../CHANGELOG.md).

## 15. Host

Vercel, static files, no functions. Deployed with `npx vercel deploy --prod`. Deployment on every push needs one connection in the account of the owner.

## 16. Live site

https://substrate-six-nu.vercel.app

## 17. Known limits

Not tested: Firefox, real phones, screen readers, the tutor with a real model, and hardware projects on real boards. Home is slow on weak phones. All others: [Known issues and limits](../phase-12/10-known-issues.md).

## 18. What would help next

A smaller first load on phones. Lessons where paths have gaps. Readers who know a field. One hardware project built from start to end.
