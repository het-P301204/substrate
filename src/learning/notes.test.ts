import { describe, expect, it } from 'vitest'
import type { Note } from '@/lib/store'
import { fit, readPicture, toBase64, typeOf } from './images'
import { inline, parse, picturesIn, plainText, tick, type Inline } from './markdown'
import { cleanFolder, excerpt, fileNames, findNotes, foldersOf, kindList, linkedFrom, linksOf, moveFolder, noteHref, noteKinds, tagsOf, titleOf, toFiles, toMarkdown, toOneFile, usedPictures } from './notes'

const note = (over: Partial<Note>): Note => ({ id: crypto.randomUUID(), title: '', kind: 'quick', body: '', created: 1000, updated: 1000, links: [], folder: '', tags: [], images: [], ...over })
const text = (l: Inline[]): string => l.map((x) => ('c' in x ? text(x.c) : 'v' in x ? x.v : '')).join('')
const links = (s: string) => { const out: string[] = [], walk = (x: unknown): void => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if ('t' in x && x.t === 'link' && 'href' in x) out.push(String(x.href)); Object.values(x).forEach(walk) } }; walk(parse(s)); return out }

describe('markdown', () => {
  it('reads words', () => {
    expect(inline('a **b *c*** `d*e*` ~~f~~')).toEqual([{ t: 'text', v: 'a ' }, { t: 'strong', c: [{ t: 'text', v: 'b ' }, { t: 'em', c: [{ t: 'text', v: 'c' }] }] }, { t: 'text', v: ' ' }, { t: 'code', v: 'd*e*' }, { t: 'text', v: ' ' }, { t: 'del', c: [{ t: 'text', v: 'f' }] }])
    for (const s of ['read_adc_value and 3 * 4 * 5', 'it costs $5 or $10', 'a ** b', '2*3', '[x] and [y', '__init']) expect(inline(s), s).toEqual([{ t: 'text', v: s }])
    expect(inline('power $P = U I$, or \\*not\\*')).toEqual([{ t: 'text', v: 'power ' }, { t: 'math', v: 'P = U I' }, { t: 'text', v: ', or *not*' }])
  })
  it('opens only web addresses and pages of the app', () => {
    for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'data:text/html,<script>', 'vbscript:x', '//evil.example', '/\\evil.example', 'file:///c:/x', 'java\tscript:alert(1)', 'blob:https://x', '&#106;avascript:x']) {
      expect(links(`[x](${bad})`), bad).toEqual([]); expect(links(`![x](${bad})`), bad).toEqual([])
    }
    expect(links('[a](https://example.org/x?y=1) [b](/learn/ipv6) https://example.com/z.')).toEqual(['https://example.org/x?y=1', '/learn/ipv6', 'https://example.com/z'])
    // Tags stay words. A picture from outside is a link, and is never fetched.
    expect(parse('<img src=x onerror=alert(1)>')).toEqual([{ t: 'p', c: [{ t: 'text', v: '<img src=x onerror=alert(1)>' }] }]); expect(links('![x](https://example.org/a.png)')).toEqual(['https://example.org/a.png'])
    expect(inline('![Board](picture:ab-1)')).toEqual([{ t: 'picture', id: 'ab-1', alt: 'Board' }]); expect(inline('![x](picture:../a)')[0].t).toBe('text')
  })
  it('reads blocks', () => {
    const b = parse('# Title\n\nOne\ntwo\n- [ ] a\n- [x] b\n  - deep\n\n> said\n> twice\n\n---\n1. x\n2. y\n\n```c\nint a = 1; // **no**\n\n```\n$$\nU = R I\n$$\n$$x$$')
    expect(b.map((x) => x.t)).toEqual(['heading', 'p', 'list', 'quote', 'rule', 'list', 'code', 'math', 'math'])
    expect(b[2]).toMatchObject({ ordered: false, items: [{ task: false, line: 4 }, { task: true, line: 5, c: [{ t: 'p' }, { t: 'list', items: [{ line: 6 }] }] }] })
    expect(b[5]).toMatchObject({ ordered: true, start: 1, items: [{ c: [{ t: 'p' }] }, {}] }); expect(b[6]).toEqual({ t: 'code', lang: 'c', v: 'int a = 1; // **no**\n' }); expect(b[7]).toEqual({ t: 'math', v: 'U = R I' })
  })
  it('reads tables', () => {
    const [t] = parse('| Part | Value |\n|:--|--:|\n| `a|b` | 1 \\| 2 |\n| only |'); if (t.t !== 'table') throw new Error('no table')
    expect(t.align).toEqual(['left', 'right']); expect(t.rows.map((r) => r.map(text))).toEqual([['a|b', '1 | 2'], ['only', '']]); expect(parse('a | b\nc | d')[0].t).toBe('p')
  })
  it('ends, whatever is typed', () => {
    const start = performance.now()
    for (const s of ['['.repeat(20000), '*'.repeat(20000), '> '.repeat(5000), '**a '.repeat(8000), '$a '.repeat(8000), '`'.repeat(9999), '- '.repeat(5000), `${'  '.repeat(300)}- x\n`.repeat(50), '|'.repeat(5000), '```', '$$', '[a]('.repeat(5000), '~~~\n'.repeat(999)]) expect(Array.isArray(parse(s))).toBe(true)
    expect(performance.now() - start).toBeLessThan(4000)
  })
  it('ticks one box, and gives plain words', () => {
    const s = '- [ ] a\n- [x] b'; expect(tick(s, 0)).toBe('- [x] a\n- [x] b'); expect(tick(s, 1)).toBe('- [ ] a\n- [ ] b'); expect(tick(s, 9)).toBe(s)
    expect(plainText('## A **b**\n\n- [ ] `c`\n\n[d](/x)')).toBe('A b c d'); expect(picturesIn('![a](picture:p1) ![b](picture:p2) ![a](picture:p1)')).toEqual(['p1', 'p2'])
  })
})

describe('notes', () => {
  const ohm = note({ id: 'ohm', title: 'Ohm’s law', body: 'Voltage is current times resistance.', folder: 'Study/Electronics', tags: ['law'], updated: 3000, about: { href: '/learn/ohm', title: 'A lesson', type: 'lesson' } })
  const wifi = note({ id: 'wifi', body: '## Wi-Fi at home\nThe **router** and its current channel.\nSee [law](/learning/notes?note=ohm).', folder: 'Home', tags: ['radio', 'law'], kind: 'troubleshooting', updated: 5000 })
  const old = note({ id: 'old', title: 'Channels', body: 'x', folder: 'Study', pinned: true, updated: 10, links: [{ href: noteHref('ohm'), title: 'Ohm', type: 'note' }] }), all = [ohm, wifi, old]
  it('have a name and a beginning', () => { expect(titleOf(wifi)).toBe('Wi-Fi at home'); expect(excerpt(wifi)).toMatch(/^The router/); expect(titleOf(note({ body: ' \n' }))).toBe('Empty note'); expect(titleOf(note({ title: 'x'.repeat(200) })).length).toBeLessThan(91) })
  it('are found by word, kind, folder, tag and page', () => {
    const ids = (f: Parameters<typeof findNotes>[1]) => findNotes(all, f).map((n) => n.id)
    expect(ids({})).toEqual(['old', 'wifi', 'ohm']); expect(ids({ query: 'current' })).toEqual(['wifi', 'ohm']); expect(ids({ query: 'wifi router' })).toEqual(['wifi']); expect(ids({ query: 'ohms' })).toEqual(['old', 'ohm'].filter((x) => x !== 'old')); expect(ids({ query: 'a lesson' })).toEqual(['ohm']); expect(ids({ query: 'nothing here' })).toEqual([])
    expect(ids({ folder: 'Study' })).toEqual(['old', 'ohm']); expect(ids({ tag: 'law', kind: 'troubleshooting' })).toEqual(['wifi']); expect(ids({ about: '/learn/ohm' })).toEqual(['ohm']); expect(ids({ sort: 'title' })).toEqual(['old', 'ohm', 'wifi'])
  })
  it('lie in folders that can be moved', () => {
    expect(foldersOf([...all, note({ folder: 'Study 2' })]).map((f) => [f.path, f.depth, f.count])).toEqual([['Home', 0, 1], ['Study', 0, 2], ['Study/Electronics', 1, 1], ['Study 2', 0, 1]]); expect(cleanFolder(' a // b /')).toBe('a/b')
    expect(moveFolder([...all, note({ folder: 'Study 2' })], 'Study', 'Archive/2026').map((n) => n.folder)).toEqual(['Archive/2026/Electronics', 'Home', 'Archive/2026', 'Study 2']); expect(moveFolder(all, 'Study', '').map((n) => n.folder)).toEqual(['Electronics', 'Home', '']); expect(moveFolder(all, 'Study', 'Study/Deep')).toBe(all); expect(tagsOf(all)[0]).toEqual({ tag: 'law', count: 2 })
  })
  it('know who points at them', () => { expect(linkedFrom('ohm', all).map((n) => n.id)).toEqual(['wifi', 'old']); expect(linkedFrom('wifi', all)).toEqual([]); expect(linksOf(note({ about: ohm.about, links: [ohm.about!] }))).toHaveLength(1) })
  it('leave as files', () => {
    const n = note({ title: 'My "board": v2', body: 'See ![Top](picture:p1) and ![Lost](picture:p9)', tags: ['a b'], links: [{ href: '/learn/x', title: 'X', type: 'lesson' }] }), out = toMarkdown(n, new Map([['p1', 'data:image/webp;base64,AA==']]))
    expect(out).toContain('title: "My \\"board\\": v2"'); expect(out).toContain('![Top][picture-1] and *Picture: Lost*'); expect(out).toContain('[picture-1]: data:image/webp;base64,AA=='); expect(out).toContain('- X (/learn/x)')
    expect(fileNames([n, n, note({ title: 'CON' }), note({ title: '日本' })])).toEqual(['my-board-v2.md', 'my-board-v2-2.md', 'con-2.md', 'note.md']); expect(JSON.parse(toFiles(all)).files.map((f: { path: string }) => f.path)).toEqual(['Study/Electronics/ohm-s-law.md', 'Home/wi-fi-at-home.md', 'Study/channels.md']); expect(toOneFile(all)).toContain('3. Channels')
  })
  it('have eight kinds with a template that can be read', () => { expect(kindList).toHaveLength(8); for (const k of kindList) expect(parse(noteKinds[k].template).length, k).toBeGreaterThan(1) })
})

describe('pictures', () => {
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2])
  it('are known by their bytes, not their name', () => { expect(typeOf(png)).toBe('image/png'); expect(typeOf(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeUndefined(); expect(typeOf(new TextEncoder().encode('RIFF1234WEBPVP8 '))).toBe('image/webp'); expect(fit(4000, 1000)).toEqual([2000, 500]); expect(fit(30, 20)).toEqual([30, 20]) })
  it('come back from a backup only when whole', async () => {
    const data = await toBase64(new Blob([png])), p = readPicture({ id: 'a-1', type: 'text/html', name: '../x.png', created: 5, data }); expect(p).toMatchObject({ id: 'a-1', type: 'image/png', size: 10, created: 5, name: '..x.png' }); expect(new Uint8Array(await p!.blob.arrayBuffer())).toEqual(png)
    for (const bad of [null, { id: 'a', data: '%%' }, { id: '../a', data }, { id: 'a', data: btoa('<html>') }, { id: 'a' }]) expect(readPicture(bad)).toBeUndefined()
  })
  it('stay while something shows them', () => expect([...usedPictures([{ body: '![](picture:b)', images: ['a'] }], [{ images: ['c'], notes: '![x](picture:d)' }, 5])].sort()).toEqual(['a', 'b', 'c', 'd']))
})
