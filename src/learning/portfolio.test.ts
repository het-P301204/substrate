import { describe, expect, it } from 'vitest'
import { getLesson } from '@/content'
import type { Note } from '@/lib/store'
import { builtIn } from './catalogue'
import { allMarkdown, check, dayFor, emptyEntry, entryFrom, entryHref, fieldIds, fileName, filtered, finish, notesOf, technologiesOf, tidy, timeline, toMarkdown, toPage } from './portfolio'
import { readPortfolio } from './read'
import { getSkill } from './skills'
import type { PortfolioProject } from './types'

const entry = (over: Partial<PortfolioProject> = {}): PortfolioProject => ({ ...emptyEntry(), name: 'A lamp', ...over })
const note = (over: Partial<Note>): Note => ({ id: 'n', title: 'Colours', kind: 'project', body: '', created: 1, updated: 1, links: [], folder: '', tags: [], images: [], ...over })

describe('entries', () => {
  it.each(builtIn.map((p) => [p.id, p] as const))('%s becomes an entry that survives a reload', (_, p) => {
    const e = entryFrom(p); expect(check(e)).toEqual({}); expect(readPortfolio(JSON.parse(JSON.stringify([e])))).toEqual([e]); expect(e.lessons.filter((l) => !getLesson(l))).toEqual([]); expect(e.skills.filter((s) => !getSkill(s))).toEqual([]); expect(new Set(e.lessons).size).toBe(e.lessons.length); expect(e).toMatchObject({ project: p.id, status: 'building' })
  })
  it('there are eleven categories', () => expect(fieldIds).toHaveLength(11))
  it('finishing keeps what was written before', () => { const e = finish(entry({ results: 'It shines.' }), ' For a year now. ', '2026-05-01'); expect(e).toMatchObject({ status: 'done', finished: '2026-05-01', results: 'It shines.\n\nFor a year now.' }); expect(finish(entry()).results).toBe('') })
  it('says what is wrong', () => {
    expect(check(entry({ name: ' ' })).name).toBeTruthy(); expect(check(entry({ links: [{ label: 'x', url: 'javascript:alert(1)' }] })).links).toContain('javascript'); expect(check(entry({ status: 'done' })).finished).toBeTruthy()
    expect(check(entry({ status: 'done', started: '2026-05-02', finished: '2026-05-01' })).finished).toContain('before'); expect(check(entry({ started: '2026-02-30' })).started).toBeTruthy(); expect(check(entry())).toEqual({})
  })
  it('tidies up', () => { const t = tidy(entry({ name: ' Lamp ', started: '', status: 'building', finished: '2026-01-01', links: [{ label: '', url: ' https://example.org/a ' }, { label: 'empty', url: ' ' }] })); expect(t).toMatchObject({ name: 'Lamp', links: [{ label: 'example.org/a', url: 'https://example.org/a' }] }); expect(t.started).toBeUndefined(); expect(t.finished).toBeUndefined(); expect(readPortfolio(JSON.parse(JSON.stringify([t])))).toHaveLength(1) })
})
describe('looking', () => {
  const a = entry({ name: 'a', status: 'done', started: '2025-11-01', finished: '2026-02-03', technologies: ['PWM'] }), b = entry({ name: 'b', started: '2026-02-10', hardware: ['ESP32'], field: 'iot' }), c = entry({ name: 'c', status: 'done', finished: '2025-12-31', software: ['pwm'] })
  it('orders by year and month, newest first', () => { expect(dayFor(a)).toBe('2026-02-03'); expect(timeline([a, b, c]).map((y) => [y.year, y.months.map((m) => [m.name, m.projects.map((p) => p.name)])])).toEqual([['2026', [['February', ['b', 'a']]]], ['2025', [['December', ['c']]]]]) })
  it('filters', () => { expect(technologiesOf([a, b, c])).toHaveLength(2); expect(filtered([a, b, c], { technology: 'PWM' }).map((p) => p.name)).toEqual(['a', 'c']); expect(filtered([a, b, c], { field: 'iot', status: 'building' })).toEqual([b]); expect(filtered([a, b, c], {})).toHaveLength(3) })
  it('finds notes by page and by link', () => { const l = { href: entryHref(a.id), title: 'a', type: 'project' as const }; expect(notesOf(a, [note({ about: l }), note({ id: 'm', links: [l] }), note({ id: 'o' })]).map((n) => n.id)).toEqual(['n', 'm']) })
})
describe('taking it away', () => {
  const p = entry({ name: '<b>Lamp</b> #1 [x](y)', about: 'Lights & shadows', notes: 'First\n\n<script>alert(1)</script>', images: ['i', 'j'], links: [{ label: 'Plan "A"', url: 'https://example.org/?a=1&b=">' }], status: 'done', finished: '2026-05-01', lessons: ['gpio-pins'], skills: ['circuit-analysis'] })
  it('writes Markdown', () => { const m = toMarkdown(p, [note({ about: { href: entryHref(p.id), title: 'x', type: 'project' } })]); expect(m.split('\n')[0]).toBe('# \\<b\\>Lamp\\</b\\> \\#1 \\[x\\](y)'); for (const x of ['**Finished:** 1 May 2026', '## Build notes', 'Circuit analysis', getLesson('gpio-pins')!.title, '2 pictures', '- Colours']) expect(m).toContain(x); expect(m).not.toContain('## Challenges'); expect(m).toContain('(<https://example.org/?a=1&b="%3E>)') })
  it('groups the whole portfolio by category', () => { const m = allMarkdown([entry({ name: 'Net', field: 'networking' }), p], [], 'Kim'); expect(m).toContain('# Kim: engineering portfolio'); expect(m.indexOf('## Electronics')).toBeLessThan(m.indexOf('## Networking')); expect(m).toContain('### Net') })
  it('makes a page in which nothing runs', () => {
    const h = toPage([p], { pictures: new Map([['i', 'data:image/png;base64,AAAA'], ['j', 'data:text/html;base64,AAAA" onload="x']]) }); expect(h).not.toMatch(/<script|<b>|onload/); expect(h).toContain("default-src 'none'"); expect(h.match(/<img/g)).toHaveLength(1); expect(h).toContain('&#60;script&#62;'); expect(h).toContain('href="https://example.org/?a=1&#38;b=&#34;&#62;"')
    expect(toPage([p, entry()], {}).match(/<h1>/g)).toHaveLength(1)
  })
  it('names files safely', () => { expect(fileName('Ärger: mit / dem Bus!', 'md')).toBe('arger-mit-dem-bus.md'); expect(fileName('???', 'html')).toBe('project.html') })
})
