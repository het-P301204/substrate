# 5. UI and UX consistency

29 December 2026, version 1.0.0. [All reports](README.md)

**How it was checked:** all 102 style files were searched for values that bypass the tokens. The crawler opened every page at three widths. Pictures of the main kinds of page, of all new pages and benches, and of 70 diagrams in 33 lessons were looked at, in both themes where it mattered. Not every page was looked at by eye.

## What holds everywhere

- One frame, one navigation, breadcrumbs, a title of its own for every page.
- Colours come from tokens and mean the same thing everywhere. The exceptions are materials in 3D scenes and coloured rings on resistors.
- Three typefaces with fixed tasks. One set of controls, dialogs, notices and empty states.
- Icons from one family, a favicon and app icons from the same mark.
- Restraint: one arrival per page, no decoration that moves, surfaces only for things that are operated.

## What was inconsistent, and what was done

| Finding | Done |
|---|---|
| 13 text sizes between 0.8 and 0.97 rem, set by hand in 33 files | Three tokens. `--t-dense` is new |
| The veil behind dialogs was a value repeated three times | Token `--scrim` |
| Corners of 4, 6, 8 and 9 px next to the scale of 4, 7, 11, 18 | Moved onto the scale. Parts of drawings with 1 to 3 px stay |
| The navigation was one flat list without order | Five groups. Collapsed, they stay recognisable |
| Two pages had the title "Learning paths" | The own one is "My learning paths" |
| Pages for missing addresses had no main heading | They have one |
| Unread words of large statements had a contrast of 1.9 to 1 | At least 3 to 1 in both themes |
| Titles in step-by-step diagrams skipped a heading level | Corrected |
| Labels in three diagrams ran into each other | Moved or shortened |
| Three device stories without a title | Titles, and a test |
| While a 3D model waits, its place was empty | A quiet loading sign |
| No icon for the home screen of a phone | Added, with a manifest |

## States

| State | How it looks |
|---|---|
| Nothing there yet | A sentence about what will be here, and the first step. Checked for a new learner on 39 pages |
| Loading | Three short bars, only where it takes noticeable time |
| Failed | What happened, what is safe, what to do |
| Done | A short notice, with undo where that is possible |

## What remains

- Headings inside pages use about ten sizes between 1.05 and 1.9 rem. The differences are small and visible only side by side.
- Tables with many columns scroll sideways inside their box on a phone. They are readable, and comparing columns is work.
- The start page is dense for somebody who comes for the first time.
- "Substrate" is a working title. No final name was chosen, and none was invented.
