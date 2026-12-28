import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LearningGoal } from './types'

/** A browser with as much room as a test gives it. Each test loads the stores anew, as another window would. */
const kept = new Map<string, string>()
let room = Infinity
const size = () => [...kept.values()].reduce((n, x) => n + x.length, 0)
beforeEach(() => {
  vi.resetModules(); kept.clear(); room = Infinity
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { if (size() - (kept.get(k)?.length ?? 0) + v.length > room) throw new DOMException('full', 'QuotaExceededError'); kept.set(k, v) }, removeItem: (k: string) => void kept.delete(k) })
})
afterEach(() => { vi.unstubAllGlobals() })
const load = async () => ({ ...(await import('./keep')), ...(await import('./backup')), ...(await import('./tabs')), ...(await import('@/labs/persistence/storage')), ...(await import('@/lib/store')), ...(await import('./store')), ...(await import('@/labs/persistence/store')) })
const state = (name: string) => JSON.parse(kept.get(name)!).state
const goal = (id: string, title = id): LearningGoal => ({ id, title, why: '', span: 'week', kind: 'lessons', target: 1, steps: [], from: '2026-12-01', status: 'active', created: 1 })
const write = (name: string, change: (s: any) => void) => { const x = JSON.parse(kept.get(name)!); change(x.state); kept.set(name, JSON.stringify(x)) }

describe('a full browser', () => {
  it('keeps what does not fit, says so, and writes it when there is room', async () => {
    const m = await load(); m.useStore.getState().saveNote({ id: 'a', body: 'short' }); room = size() + 2000
    expect(() => m.useStore.getState().saveNote({ id: 'b', body: 'x'.repeat(5000) })).not.toThrow(); expect(() => m.useStore.getState().visit({ href: '/x', title: 'x', type: 'lesson' })).not.toThrow()
    expect(m.useUnsaved.getState().names).toEqual(['substrate']); expect(m.useUnsaved.getState().since).toBeGreaterThan(0); expect(state('substrate').notes).toHaveLength(1)
    m.useLearning.getState().searched('dns'); expect(m.flush()).toBe(false); expect(m.useUnsaved.getState().names).toEqual(['substrate']); expect(state('substrate-learning').searches).toEqual(['dns'])
    room = Infinity; expect(m.flush()).toBe(true); expect(m.useUnsaved.getState()).toMatchObject({ names: [], since: undefined }); expect(state('substrate').notes).toHaveLength(2); expect(state('substrate').history).toHaveLength(1)
  })
  it('takes a copy as a whole or not at all', async () => {
    const m = await load(); m.useStore.getState().saveNote({ id: 'a', body: 'mine' }); m.useLearning.getState().put('goals', goal('g')); m.flush(); room = size() + 500
    const before = m.now(), next = { ...before, main: { ...before.main, notes: [{ ...before.main.notes[0], id: 'n', body: 'y'.repeat(5000) }] }, learning: { ...before.learning, goals: [] }, lab: { runs: { blink: { config: 1, steps: [0], tried: [], updated: 3 } }, saves: [] } }
    expect(m.put(next)).toBe(false); expect(m.now()).toEqual(before); expect(state('substrate').notes[0].id).toBe('a'); expect(state('substrate-learning').goals).toHaveLength(1); expect(m.useUnsaved.getState().names).toEqual([])
    room = Infinity; expect(m.put(next)).toBe(true); expect(state('substrate').notes[0].id).toBe('n'); expect(state('substrate-lab').runs.blink.steps).toEqual([0]); expect(state('substrate-learning').goals).toEqual([])
  })
  it('swaps the present state with the copy, and keeps the older copy when it fails', async () => {
    const box = new Map<string, unknown>(), after = (f: () => void) => queueMicrotask(f)
    vi.stubGlobal('indexedDB', { open: () => { const db = { close: () => {}, createObjectStore: () => {}, transaction: () => { const t: Record<string, any> = { objectStore: () => ({ put: (v: unknown, k: string) => { box.set(k, v); return {} }, get: (k: string) => ({ result: box.get(k) }), delete: (k: string) => { box.delete(k); return {} } }) }; after(() => t.oncomplete()); return t } }, r: Record<string, any> = { result: db }; after(() => r.onsuccess()); return r } })
    const m = await load(); m.useStore.getState().saveNote({ id: 'a', body: 'old' }); const old = m.now(); m.useStore.getState().saveNote({ id: 'a', body: 'new' })
    expect((await m.exchange(old)).ok).toBe(true); expect(m.now().main.notes[0].body).toBe('old'); expect((await m.lastCopy())!.data.main.notes[0].body).toBe('new')
    room = size() + 100; const big = { ...old, main: { ...old.main, notes: [{ ...old.main.notes[0], body: 'z'.repeat(9000) }] } }
    expect((await m.exchange(big)).ok).toBe(false); expect((await m.exchange(big)).ok).toBe(false); expect((await m.lastCopy())!.data.main.notes[0].body).toBe('new'); expect(m.now().main.notes[0].body).toBe('old')
  })
})

describe('two windows', () => {
  it('keep edits and deletions of the other one', async () => {
    const m = await load(), l = m.useLearning.getState(); l.put('goals', goal('edited')); l.put('goals', goal('deleted')); l.put('goals', goal('mine')); l.spend('lesson:x', 60); l.prefer({ minutes: 45 }); m.flush()
    write('substrate-learning', (s) => { s.goals = [goal('other'), goal('mine'), goal('edited', 'Edited there')]; const day = Object.keys(s.time)[0]; s.time[day]['lesson:x'] = 100; s.preferences.density = 'compact' })
    l.put('goals', goal('mine', 'Edited here')); l.put('goals', goal('new')); l.spend('lesson:x', 15); l.prefer({ text: 1.25 }); await m.hear('substrate-learning')
    const now = m.useLearning.getState(); expect(now.goals.map((g) => g.title)).toEqual(['new', 'other', 'Edited here', 'Edited there']); expect(Object.values(now.time)[0]['lesson:x']).toBe(115); expect(now.preferences).toMatchObject({ density: 'compact', text: 1.25, minutes: 45 })
    expect(state('substrate-learning').goals).toHaveLength(4); expect(m.isWaiting('substrate-learning')).toBe(false)
  })
  it('read again when nothing waits, and write nothing over the other', async () => {
    const m = await load(); m.useStore.getState().saveNote({ id: 'a', body: 'A' }); write('substrate', (s) => { s.notes = []; s.topics = { dns: 'done' } }); await m.hear('substrate'); expect(m.useStore.getState().notes).toEqual([]); expect(m.useStore.getState().topics).toEqual({ dns: 'done' })
    // Written while the join is prepared: it waits until both are one.
    m.useLearning.getState().put('goals', goal('a')); m.flush(); write('substrate-learning', (s) => { s.goals = [] }); const done = m.hear('substrate-learning'); m.useLearning.getState().searched('x'); expect(m.flush()).toBe(false); expect(state('substrate-learning').goals).toEqual([]); await done
    expect(state('substrate-learning')).toMatchObject({ goals: [], searches: ['x'] })
  })
  it('join notes that did not fit here', async () => {
    const m = await load(); m.useStore.getState().saveNote({ id: 'a', body: 'A' }); room = size() + 50; m.useStore.getState().saveNote({ id: 'b', body: 'b'.repeat(900) }); room = Infinity; write('substrate', (s) => { s.notes = [{ ...s.notes[0], id: 'c' }] }); await m.hear('substrate')
    expect(state('substrate').notes.map((n: { id: string }) => n.id)).toEqual(['b', 'c']); expect(m.useUnsaved.getState().names).toEqual([])
  })
})

describe('damaged data', () => {
  const lessons = { dns: { at: 'deep', seen: null, updated: 3 }, nat: null, ipv6: { at: 'deep', seen: ['intro'], updated: 4, done: 4 }, subnetting: { seen: ['intro', 5], updated: 'x' } }
  it.each([2, 3, 4, 5])('of version %i takes nothing else down', async (version) => {
    kept.set('substrate', JSON.stringify({ version, state: { theme: 'light', mode: 'technical', lessons, topics: { dns: 'done', nat: 7 }, notes: [{ id: 'a', body: 'x'.repeat(1_100_000), updated: 2 }, null, { id: 'b' }], bookmarks: [{ href: '/learn/dns', title: 'DNS', type: 'lesson' }, 3], history: 'x', answers: { 'dns.a': 1, b: 'x' }, projects: { p: ['a'], q: 1 } } }))
    const m = await load(), s = m.useStore.getState(); expect(s.theme).toBe('light'); expect(s.notes.map((n) => [n.id, n.body.length, n.kind])).toEqual([['a', 1_100_000, 'quick']]); expect(s.topics).toEqual({ dns: 'done' }); expect(s.bookmarks).toHaveLength(1); expect(s.projects).toEqual({ p: ['a'] }); expect(s.history).toEqual([])
    expect(s.lessons.ipv6.done).toBe(4); for (const l of Object.values(s.lessons)) expect(Array.isArray(l.seen)).toBe(true); expect(s.lessons.nat).toBeUndefined(); expect(kept.has(m.DAMAGED)).toBe(false)
  })
  it.each(['{"state":{"lessons"', '{"version":1,"state":{"bookmarks":[{"href":5}]}}'])('that cannot be read is put aside before anything is written: %s', async (raw) => {
    kept.set('substrate', raw); const m = await load(); expect(kept.get(m.DAMAGED)).toBe(raw); m.useStore.getState().setMode('technical'); expect(kept.get(m.DAMAGED)).toBe(raw); expect(state('substrate').mode).toBe('technical')
  })
})

describe('what a copy leaves out', () => {
  it('is said by name, and long notes with deep folders are not among it', async () => {
    const m = await load(), { cleanFolder } = await import('./notes'), folder = cleanFolder(Array(6).fill('f'.repeat(60)).join('/')); m.useStore.getState().saveNote({ id: 'a', body: 'x'.repeat(200_001), folder })
    const x = m.open(JSON.stringify(m.wrap(m.now()))); expect(x.ok && x.left).toEqual([]); expect(x.ok && x.backup.data.main.notes[0].folder).toBe(folder); expect(folder).toHaveLength(365)
    const y = m.open(JSON.stringify({ format: 'substrate-backup', version: 1, data: { main: { notes: [{ id: 'a', body: 'x'.repeat(1_000_001), updated: 1 }], lessons: { nowhere: { at: 'x', seen: [], updated: 1 } } }, learning: { sessions: [{ id: '1', day: '2026-12-26', minutes: 5, kind: 'study', title: 'x', href: '/\t/evil.example' }], goals: [goal('a')] } } }))
    expect(y.ok && y.left).toEqual([{ name: 'lessons', n: 1 }, { name: 'notes', n: 1 }, { name: 'calendar entries', n: 1 }])
  })
  it('counts answers and ticks as progress', async () => { const m = await load(), d = m.now(); expect(m.parts.lessons.count({ ...d, main: { ...d.main, answers: { 'dns.a': 1 }, projects: { p: ['x'], q: [] } } })).toBe(2) })
})
