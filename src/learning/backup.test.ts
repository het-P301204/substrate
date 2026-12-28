import { describe, expect, it } from 'vitest'
import type { Note } from '@/lib/store'
import { emptyModel } from '@/security/threats'
import { cell, csv, inside, isInside, merge, open, readMain, tables, toMarkdown, wrap, type Data } from './backup'
import { nothing, parts, without, type Part } from './keep'
import type { Records } from './progress'
import { fresh } from './revision'
import { emptyLearning } from './store'

const note = (over: Partial<Note> = {}): Note => ({ id: 'n1', title: 'A', kind: 'quick', body: 'Text', created: 5, updated: 10, links: [], folder: '', tags: [], images: [], ...over })
const bare = (): Data => ({ learning: { ...emptyLearning(), profile: { name: '', started: 100 } }, main: { theme: 'dark', mode: 'simple', bookmarks: [], notes: [], history: [], topics: {}, lessons: {}, answers: {}, projects: {} }, lab: { runs: {}, saves: [] }, security: { model: emptyModel, watch: {} } })
const full = (): Data => {
  const d = bare()
  d.main = { theme: 'light', mode: 'technical', bookmarks: [{ href: '/learn/subnetting', title: 'Subnetting', type: 'lesson' }], notes: [note({ about: { href: '/learn/subnetting', title: 'Subnetting', type: 'lesson' }, tags: ['ip'], pinned: true })], history: [{ href: '/lab', title: 'Lab', type: 'lab', at: 7 }], topics: { dns: 'done' }, lessons: { subnetting: { at: 'deep', seen: ['intro', 'deep'], updated: 9, done: 9 } }, answers: { 'subnetting.a': 2 }, projects: { 'linux-hardening': ['Tests: one'] } }
  d.lab = { runs: { blink: { config: { a: 1 }, steps: [0], tried: [], updated: 4, done: 4 } }, saves: [{ id: 's', experiment: 'bench', lab: 'iot', sim: 'iot', name: 'Mine', config: {}, created: 1, updated: 2 }] }
  d.security.watch = { bakery: [1, 2] }
  d.learning = { ...d.learning, time: { '2026-12-01': { 'lesson:subnetting': 600 } }, cards: [{ id: 'own:1', topic: 'dns', front: 'Q', back: 'A', created: 1, schedule: fresh('2026-12-01'), history: [] }], evidence: [{ id: 'e', skill: 'subnetting', at: 3, text: 'Did it' }], searches: ['dns'], revisit: ['subnetting'] }
  return d
}
const text = (d: Data) => JSON.stringify(wrap(d, 1234)), read = (raw: string) => { const x = open(raw); if (!x.ok) throw new Error(x.why); return x.backup }

describe('a copy', () => {
  it('comes back as it was', () => { const b = read(text(full())); expect(b.made).toBe(1234); expect(JSON.parse(JSON.stringify(b.data))).toEqual(JSON.parse(JSON.stringify(full()))) })
  it('refuses what is not a copy', () => {
    for (const raw of ['', '{', 'null', '[]', '{"format":"other"}', '{"format":"substrate-backup","version":1}', '{"format":"substrate-backup","version":"1","data":{}}', '{"format":"substrate-backup","version":0,"data":{}}']) expect(open(raw).ok, raw).toBe(false)
    const later = open('{"format":"substrate-backup","version":2,"data":{}}'); expect(later.ok ? '' : later.why).toContain('newer version'); expect(open('{"format":"substrate-backup","version":1,"data":{}}').ok).toBe(true)
  })
  it('lets nothing hostile through', () => {
    const raw = `{"format":"substrate-backup","version":1,"data":{"main":{"__proto__":{"polluted":true},"theme":"<b>","mode":7,
      "bookmarks":[{"href":"javascript:alert(1)","title":"x","type":"lesson"},{"href":"//evil.example","title":"x","type":"lesson"},{"href":"/\\\\evil.example","title":"x","type":"lesson"},{"href":"https://example.com","title":"x","type":"lesson"},{"href":"/learn/dns","title":{"a":1},"type":"lesson"},{"href":"/ok","title":"x","type":"toString"},{"href":"/ok","title":"Fine","type":"lesson","extra":"x"}],
      "lessons":{"constructor":{"at":"x","seen":[],"updated":1},"nowhere":{"at":"x","seen":[],"updated":1},"subnetting":{"at":"deep","seen":["intro",5,null],"updated":1,"done":"yes"},"ipv6":{"at":"deep","seen":[],"updated":"1"}},
      "topics":{"__proto__":"done","dns":"perfect","nat":"done"},"answers":{"subnetting.a":1.5,"subnetting.b":-1,"subnetting.c":3,"x.y":1},"projects":{"linux-hardening":["a",{}],"nothing":["a"]},
      "notes":[{"id":"a","body":"ok","updated":3,"about":{"href":"javascript:1","title":"x","type":"lesson"},"links":[{"href":"data:text/html,x","title":"x","type":"lesson"}],"kind":"evil","images":["1",2]},{"id":"b","body":5,"updated":3},{"id":"c","body":"once","updated":4},{"id":"c","body":"twice","updated":5}]},
      "learning":{"portfolio":[{"id":"p","links":[{"label":"x","url":"javascript:alert(1)"}]}],"paths":"all","cards":[{"id":"own:x","topic":"nowhere","front":"a","back":"b","created":1,"schedule":{"due":"2026-12-01","interval":0,"ease":2.5,"reps":0,"lapses":0},"history":[]}],"time":{"2026-12-01":{"__proto__":5,"a":1}}},"lab":{"runs":[],"saves":[null,3]},"security":{"watch":{"x":["1"]}},"pictures":[1,{"id":"p"}]}}`
    const { main, learning, lab, security, pictures } = read(raw).data
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined(); expect(main.theme).toBe('dark'); expect(main.mode).toBe('simple'); expect(main.bookmarks).toEqual([{ href: '/ok', title: 'Fine', type: 'lesson' }])
    expect(main.lessons).toEqual({ subnetting: { at: 'deep', seen: ['intro'], updated: 1 } }); expect(main.topics).toEqual({ nat: 'done' }); expect(main.answers).toEqual({ 'subnetting.c': 3 }); expect(main.projects).toEqual({ 'linux-hardening': ['a'] })
    expect(main.notes.map((n) => n.id)).toEqual(['a', 'c']); expect(main.notes[0]).toMatchObject({ id: 'a', kind: 'quick', links: [], images: ['1'], created: 3 }); expect(main.notes[0].about).toBeUndefined()
    expect(learning.portfolio).toEqual([]); expect(learning.paths).toEqual([]); expect(learning.cards).toEqual([]); expect(Object.keys(learning.time['2026-12-01'])).toEqual(['a']); expect(lab).toEqual({ runs: {}, saves: [] }); expect(security.watch).toEqual({}); expect(pictures).toHaveLength(1)
  })
  it('knows its own pages', () => { expect(['/', '/learn/x?a=1#b', '/learning/notes?note=1'].every(isInside)).toBe(true); expect(['', 'x', '//x', '/\\x', '/a b', 'http://x', ' /x', '/\tx'].some(isInside)).toBe(false) })
  it('limits long texts', () => { expect(readMain({ notes: [{ id: 'a', body: 'x'.repeat(1_000_001), updated: 1 }] }).notes).toEqual([]) })
})

describe('joining', () => {
  it('changes nothing when both sides are the same, or one is empty', () => { expect(merge(full(), full())).toEqual(full()); const m = merge(bare(), full()); expect(m.main.lessons).toEqual(full().main.lessons); expect(m.main.theme).toBe('dark'); expect(inside(m).map((x) => x.n)).toEqual(inside(full()).map((x) => x.n)) })
  it('keeps what is finished, and the newer place', () => {
    const a = bare(), b = bare(); a.main.lessons = { dns: { at: 'intro', seen: ['intro'], updated: 5, done: 5 } }; b.main.lessons = { dns: { at: 'deep', seen: ['deep'], updated: 8 } }; a.main.topics = { dns: 'started' }; b.main.topics = { dns: 'done' }
    a.lab.runs = { blink: { config: 1, steps: [], tried: [], updated: 3, done: 3 } }; b.lab.runs = { blink: { config: 2, steps: [1], tried: [], updated: 6 } }
    const m = merge(a, b); expect(m.main.lessons.dns).toEqual({ at: 'deep', seen: ['intro', 'deep'], updated: 8, done: 5 }); expect(m.main.topics.dns).toBe('done'); expect(m.lab.runs.blink).toEqual({ config: 2, steps: [1], tried: [], updated: 6, done: 3 })
  })
  it('takes the newer note, and the card that was revised last', () => {
    const a = full(), b = full(); b.main.notes = [note({ body: 'Newer', updated: 11 }), note({ id: 'n2', updated: 1 })]; b.learning.cards[0] = { ...b.learning.cards[0], history: [{ at: 50, grade: 'good', after: 1 }] }
    expect(merge(a, b).main.notes.map((n) => n.body)).toEqual(['Newer', 'Text']); expect(merge(a, b).learning.cards[0].history).toHaveLength(1); expect(merge(b, a).learning.cards[0].history).toHaveLength(1); expect(merge(b, a).main.notes[0].body).toBe('Newer')
  })
  it('does not count the same minutes twice', () => { const a = bare(), b = bare(); a.learning.time = { '2026-12-01': { x: 60, y: 5 } }; b.learning.time = { '2026-12-01': { x: 90 }, '2026-12-02': { x: 1 } }; expect(merge(a, b).learning.time).toEqual({ '2026-12-01': { x: 90, y: 5 }, '2026-12-02': { x: 1 } }) })
})

describe('leaving', () => {
  it('deletes one part and no other', () => {
    for (const p of Object.keys(parts) as Part[]) { const after = without(full(), p); expect(parts[p].count(after), p).toBe(0); for (const other of Object.keys(parts) as Part[]) if (other !== p) expect(parts[other].count(after), `${p} left ${other}`).toBe(parts[other].count(full())) }
    const none = nothing(full()); expect(inside(none).every((x) => x.n === 0)).toBe(true); expect(none.main.theme).toBe('light')
  })
  it('writes tables that no spreadsheet runs', () => {
    expect(['=1+1', '+1', '-1', '@x', ' =x', '\t=x'].map(cell).every((x) => x.replace(/^"/, '').startsWith("'"))).toBe(true); expect(cell(-3.14159)).toBe('-3.14'); expect(cell('a "b", c')).toBe('"a ""b"", c"'); expect(cell('a\nb')).toBe('"a\nb"'); expect(cell(undefined)).toBe('')
    expect(csv(['a', 'b'], [['x', 1]])).toBe('a,b\r\nx,1\r\n')
    const d = full(), r = { ...d.learning, lessons: d.main.lessons, topics: d.main.topics, ticks: d.main.projects, notes: d.main.notes, runs: d.lab.runs } as Records
    for (const t of tables) { const rows = t.make(r).trimEnd().split('\r\n'); expect(rows.length, t.id).toBeGreaterThan(['assessments', 'goals', 'portfolio'].includes(t.id) ? 0 : 1) }
    const md = toMarkdown(r, '2026-12-26'); expect(md).toContain('# My learning, 2026-12-26'); expect(md).toContain('Subnetting'); expect(md).toContain('### A\n\n*#ip*\n\nText'); expect(md).not.toContain('undefined')
  })
})
