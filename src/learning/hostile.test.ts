import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Markdown } from '@/components/learning/markdown'
import { Robot } from '@/labs/robotics/robot'
import { compile } from '@/labs/microcontroller/language'
import { parse, safeDiagram } from './markdown'
import { readPortfolio } from './read'
import { checkLinks } from './tutor/links'

/** What a strange text or program may not do: throw, hang, or fill the memory. Found by the security audit of Phase 12. */
const quick = (what: () => unknown, most = 400) => { const t = performance.now(); what(); expect(performance.now() - t).toBeLessThan(most) }
it('names from the language itself are ordinary words in a note', () => { for (const w of ['__proto__', 'constructor', 'toString']) expect(renderToString(createElement(Markdown, { text: `\`\`\`${w}\nx\n\`\`\`` }))).toContain('x') })
it.each([['heading', `# a${' '.repeat(60000)}x`], ['fence', `\`\`\`${' '.repeat(60000)}\``], ['table', `a|b\n${' '.repeat(60000)}-|-x`], ['bold', '**'.repeat(20000)]])('a long %s is read at once', (_, text) => quick(() => parse(text)))
it('headings keep their text, without the closing signs', () => { const c = (s: string) => (parse(s)[0] as { t: string; c: { v: string }[] }); expect(c('## Title ##').c[0].v).toBe('Title'); expect(c('## C#').c[0].v).toBe('C#'); expect(c('# one').t).toBe('heading') })
it('a long answer is cleaned at once', () => { quick(() => checkLinks('[a](/x '.repeat(20000))); expect(checkLinks(`${'x'.repeat(6000)} [a](https://evil.example/)`).text).not.toContain('](') })
it('a long diagram is not drawn', () => { quick(() => safeDiagram(`graph LR\nlinks ${' '.repeat(60000)}x`)); expect(safeDiagram(`graph LR\n${'a'.repeat(3000)}`)).toBeUndefined() })
it('definitions that grow without end are refused quickly', () => { const n = 19, code = [...Array(n)].map((_, i) => `#define A${i} ${`A${i + 1} `.repeat(4)}`).join('\n') + `\n#define A${n}\nvoid setup() { A0 }\nvoid loop() {}`; quick(() => expect('fault' in compile(code, {} as never)).toBe(true), 1500) })
it('a heavy robot program slows down, and the page does not', () => { const heavy = Array(4).fill(`x = ${Array(1500).fill('robot.line(0)').join('+')};`).join('\n'), r = new Robot({ code: `int x;\nvoid setup() {}\nvoid loop() {\n${heavy}\n}`, world: 'line', balance: 100, knobs: {} } as never); quick(() => r.advance(0.05, 11), 600) })
it('a project needs a whole difficulty', () => { const p = { id: 'a', name: 'n', about: '', field: 'iot', difficulty: 1.5, technologies: [], hardware: [], software: [], objectives: '', notes: '', challenges: '', results: '', images: [], links: [], status: 'idea', created: 1, lessons: [], skills: [] }; expect(readPortfolio([p])).toEqual([]); expect(readPortfolio([{ ...p, difficulty: 2 }])).toHaveLength(1) })
