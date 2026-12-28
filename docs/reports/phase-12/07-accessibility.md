# 7. Accessibility

29 December 2026, version 1.0.0. [All reports](README.md)

**Result:** 50 pages in both themes pass the automatic rules of WCAG 2.2, levels A and AA (axe, 100 checks, 0 violations). Automatic rules find only part of all barriers. **Nobody tested with a screen reader, and no person with a disability has used the app.** No conformity is claimed.

## What was checked, and how

| Subject | How | Result |
|---|---|---|
| Names, roles, contrast, forms, tables, language, structure | axe on 50 pages, dark and light, in the built app | 0 violations |
| Unnamed controls | The crawler looks at every button and link of every page | None |
| Keyboard | Search and dialogs in the journeys. The focus is always visible (`:focus-visible`), a skip link leads to the content | Works |
| Reduced motion | All accessibility tests and pictures run with it. Animations, rotation and scroll effects stop, nothing disappears | Works |
| Text size and contrast | Preferences for 112.5 and 125% text, and for stronger contrast. Text in rem | Works |
| Small screens | Every page at 390 and 768 px without scrolling sideways. Journeys on an emulated phone | Works |
| Size of targets | The rule for 24 px is part of the axe checks | 0 violations |

## Repaired in this phase

- Buttons and weekday choices without a full name, boards in the lab without a role, the drawings in the search that could be reached by keyboard without doing anything.
- The serial monitor announces new lines (`role="log"`).
- Contrast of small counters, of the active line in the code editor, of steps in scroll stories, and of words not yet read.
- Levels of headings in step-by-step diagrams, and headings on error pages.
- Names of parts in diagrams that are written on two lines were read as one word.

## Small screens get their own order, not a smaller copy

The sidebar becomes a drawer. A lesson gets a bar at the bottom with the section and the mode. On a bench the steps come first. Tables of the fields become blocks. Diagrams scroll in their own box instead of shrinking.

## Known barriers

- **Drawings and simulations** are mainly visual. Their parts can be reached by keyboard and are explained in words, and charts have tables. Following a simulation by ear alone will be hard.
- **Building circuits and networks** works with the mouse, by touch and by choosing from lists. Moving parts freely needs a pointer.
- **3D models** have a drawing and a list of parts beside them. The model itself says nothing to a screen reader.
- Explanations are in English only.

**Next step:** an hour with NVDA on the five main journeys, best together with somebody who uses it daily.
