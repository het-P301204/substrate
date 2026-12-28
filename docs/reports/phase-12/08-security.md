# 8. Security assessment

29 December 2026, version 1.0.0. [All reports](README.md). How the app protects itself: [Security and privacy](../../security.md).

**Result:** no critical and no high finding. 5 medium and 9 low ones were found and repaired. **That does not make the app secure.** It means that one reviewer and the tests found no more, in limited time.

**How:** a separate reviewer read the code with the task of breaking it, and tried prepared notes, files, diagrams, formulas and programs in small probes outside the browser. The repairs were then tested, and the content policy in the browser. No outside expert took part.

## Findings

| No. | Severity | What | Impact | State |
|---|---|---|---|---|
| M1 | Medium | A code block named `__proto__` in a note broke its page | The page failed each time the note was opened | Repaired, test |
| M2 | Medium | Nested macros in a lab program of 400 characters froze the tab | A stored or received bench could not be opened again | Repaired, limit on the work, test |
| M3 | Medium | A heading with thousands of spaces took cubic time to read | One note could block the whole list | Repaired, linear reading, test |
| M4 | Medium | The new content policy blocked a tutor on another computer, with a misleading message | A feature that was offered did not work | Repaired: the message names the reason, the guide says what to do |
| M5 | Medium | The fingerprint of the inline script was wrong with Windows line ends | The theme would flash at every start | Repaired, test, `.gitattributes` |
| L1 | Low | Deeply nested formulas broke the page | Only that page | Repaired |
| L2 | Low | Block formulas had no limit for their size | The page became unusable | Repaired |
| L3 | Low | Prepared programs could block the lab for seconds, or fill the memory | The tab hung | Repaired, limits on time and memory |
| L4 | Low | The service worker could store the start page as a script after a half-finished upload | The app would stay broken until the next version | Repaired |
| L5 | Low | Changed headers did not reach installed copies | Old rules stayed in force | Repaired |
| L6 | Low | "Delete everything" left the key of the tutor in other open tabs | The key stayed until the tab was closed | Repaired |
| L7 | Low | A deleted part stayed in the undo copy without a word about it | Deleted notes were still there | Repaired: the dialog says so |
| L8 | Low | A portfolio entry with an impossible difficulty broke the report | Only with a prepared file | Repaired |
| L9 | Low | The build contained no licence texts | Matters when publishing | Repaired: `dist/licences.md` |

Found by the way: the error page showed the technical message of the browser. It now goes to a local log, with keys, addresses and long quotations cut out.

## Checklist of the brief

| Point | State |
|---|---|
| Sign-in, rights, sessions, separation of users, CSRF, SQL injection, database, protection of interfaces | **Do not apply:** no server, no accounts, no cookies |
| Input checks, output encoding, scripts from texts | Checked. Everything from storage and files is read field by field. Text never becomes HTML, except what KaTeX and Mermaid draw under strict settings |
| Files | Limits for size and type. Pictures are drawn anew, which removes hidden data |
| Execution of code | A virtual machine of its own with limits. No `eval`, no `Function`, and the content policy forbids both |
| Dependencies | `npm audit`: 0 known weaknesses on 29 December 2026 |
| Secrets | None in sources, build and history. The tutor's key is entered by the learner and stays in the browser |
| Messages and logs | No stack traces, no keys |
| Export and deletion | Complete copies without the key. Deleting removes everything, and one test follows it |
| Requests to others | A test fails on any. None on seven kinds of pages |
| Security headers | Content policy, no frames, no guessing of types, no referrer, no device rights, HSTS. Tests run under them |

## What remains

| Risk | Why it stays |
|---|---|
| Whoever uses the browser profile reads everything | Encryption without a server would need a password at each start, and lose everything with it |
| A key used in a browser can be read by extensions | Said in the settings. The tutor is optional |
| `style-src 'unsafe-inline'` | Mermaid, KaTeX and CodeMirror need it |
| 120 delivered packages were not read | Usual, and still a risk. Few direct dependencies, exact versions |
| The commits carry a personal mail address | A decision of the owner, before anything is published |
