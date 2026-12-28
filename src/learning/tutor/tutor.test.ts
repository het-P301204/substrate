import { beforeEach, describe, expect, it, vi } from 'vitest'
import Anthropic from '@anthropic-ai/sdk'
import { getLesson, getTopic, lessons, loadLesson } from '@/content'
import { emptyLearning } from '../store'
import type { Records } from '../progress'
import { asNote, follow, historyOf, labelOf, useTutor, whatIsSent, type Turn } from './chat'
import { claudeProvider, explain } from './claude'
import { builtIn, experiments, itemOf } from '../catalogue'
import { pointsOut, safeDiagram } from '../markdown'
import { aboutOf, contextFor, excerpt, MOST, progressSummary, turnFor, workText } from './context'
import { answerFromLessons, wayTo } from './lessons'
import { checkLinks, isPage, targets } from './links'
import { localProvider, readEvents, withoutThoughts } from './local'
import { getMode, modes, ready, rules, systemFor } from './modes'
import { connections, drawingsOf, find, namedTerms, passagesOf, rankLessons } from './passages'
import { sessionFacts, sessionText } from './sessions'
import { addressOf, changed, defaults, isHere, readSettings, TUTOR, writeSettings } from './settings'
import { TutorProblem, type AskOptions, type TutorProvider } from './types'

const nobody = (): Records => ({ ...emptyLearning(), lessons: {}, topics: {}, ticks: {}, notes: [], runs: {} })
const simple = getMode('simple')
const box = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } }
const stream = (...parts: (string | Uint8Array)[]) => new ReadableStream<Uint8Array>({ start: (c) => { for (const p of parts) c.enqueue(typeof p === 'string' ? new TextEncoder().encode(p) : p); c.close() } })
const asked = (o: Partial<AskOptions> = {}): AskOptions => ({ system: 'S', messages: [{ role: 'user', content: 'Q' }], model: 'm', effort: 'medium', signal: new AbortController().signal, onText: () => {}, ...o })

describe('finding places in the lessons', () => {
  it.each([
    ['How does subnetting work?', 'subnetting'], ['why do processors have caches', 'how-caches-work'], ['What is a deadlock?', 'locks-and-deadlocks'], ['difference between I2C and SPI', 'uart-i2c-spi'],
    ['How does TLS check certificates?', 'tls-and-certificates'], ['How do I tune a PID controller?', 'pid-control'], ['what does a transistor do', 'what-is-a-transistor'],
  ])('%s', (q, id) => expect(rankLessons(q).slice(0, 3).map((x) => x.of.id)).toContain(id))
  it('finds paragraphs that answer', async () => { const f = await find('What is the block size of a subnet?', { about: 'subnetting' }); expect(f.passages.length).toBeGreaterThan(0); expect(f.passages[0]).toMatchObject({ lesson: 'subnetting' }); expect(f.passages.map((p) => p.text).join(' ')).toMatch(/block size/i) })
  it('finds nothing for nonsense', async () => { expect((await find('qwrtz blorf')).passages).toEqual([]); expect(await answerFromLessons({ question: 'qwrtz blorf', mode: simple, records: nobody() })).toContain('no place in the lessons') })
  it('knows words by their names, and not by single letters', () => { expect(namedTerms('What does an ADC measure? What about the kernel?').map((t) => t.id)).toContain('kernel'); expect(namedTerms('Is vitamin c a language?').map((t) => t.id)).not.toContain('c') })
  it('reads every lesson as clean text', async () => { for (const l of lessons) { const p = passagesOf((await loadLesson(l.id))!, l.title); expect(p.length, l.id).toBeGreaterThan(8); expect(p.filter((x) => x.text.includes('[[')), l.id).toEqual([]) } })
})

describe('answers without AI', () => {
  it('quote, and name the place', async () => { const a = await answerFromLessons({ question: 'What is a subnet?', mode: simple, records: nobody() }); expect(a).toContain('> '); expect(a).toMatch(/From \[[^\]]+\]\(\/learn\/[a-z0-9-]+#[a-z]+\)/) })
  const about = aboutOf('/learn/subnetting')!
  it.each(['summary', 'before', 'plan', 'projects'] as const)('%s has only links that exist', async (plain) => { const a = await answerFromLessons({ question: 'x', about, mode: simple, plain, records: nobody() }); expect(a.length).toBeGreaterThan(100); expect(checkLinks(a)).toEqual({ text: a, dropped: 0 }) })
  it('compares what the app compares', async () => { const a = await answerFromLessons({ question: 'Compare these two: TCP and UDP', mode: simple, plain: 'compare', records: nobody() }); expect(a).toContain('TCP or UDP?'); expect(a).not.toContain('[[') })
  it('goes to a topic step by step, and leaves out what is known', () => { const t = getTopic('subnetting')!, way = wayTo(t, nobody()); expect(way.at(-1)!.id).toBe('subnetting'); way.forEach((x, i) => x.prerequisites.forEach((p) => expect(way.findIndex((y) => y.id === p.topic)).toBeLessThan(i))); expect(wayTo(t, { ...nobody(), topics: { [way[0].id]: 'done' } })).toHaveLength(way.length - 1) })
})

describe('links', () => {
  it('keeps pages of the app, and drops everything else', () => {
    expect(isPage('/learn/subnetting')).toBe(true); expect(isPage('//evil.example/learn/subnetting')).toBe(false); expect(isPage('/learn/made-up')).toBe(false)
    const r = checkLinks('Read [this](/learn/subnetting#deep), [that](/learn/made-up), [RFC](https://www.example.com/rfc) and https://example.org/x. ![p](https://example.net/a.png)')
    expect(r).toEqual({ text: 'Read [this](/learn/subnetting#deep), that, RFC and (address left out) p', dropped: 4 })
    expect(checkLinks('[a](/learn/subnetting#nowhere)').text).toBe('[a](/learn/subnetting)'); expect(checkLinks('[a](javascript:alert(1))').text).not.toContain('javascript')
  })
  it('is not fooled by stray backticks, because it looks at what would be shown', () => {
    for (const t of ['Use ``` to open a fence. See [RFC 9999](https://evil.example/rfc).', 'A \\` and [x](https://evil.example/a) and `', '`a [x](https://evil.example/a)\n\n`', '- one ```\n- [x](/learn/made-up)', '| a | b |\n|---|---|\n| ` | c |\n| d | [x](https://evil.example/a) |', '> ```\n[x](https://evil.example/a)', '~~~\n~~~\n[x](https://evil.example/a)', '![x](picture:abc) `', '[x](https://evil.example/$&(a) `']) { const r = checkLinks(t); expect(targets(r.text), t).toEqual([]); expect(r.dropped, t).toBeGreaterThan(0) }
    expect(checkLinks('Use ``` here. See [good](/learn/ipv6) and [bad](/learn/ipv).').text).toBe('Use ``` here. See [good](/learn/ipv6) and bad.')
  })
  it('stays quick with a long and odd answer', () => { const t = `${'`a ``b [x](/learn/ipv6) '.repeat(1500)}\n${'```\nx\n'.repeat(500)}`, from = performance.now(); checkLinks(t); expect(performance.now() - from).toBeLessThan(1500) })
  it('leaves code alone', () => { const t = 'Use `curl http://192.0.2.1` or\n```sh\ncurl http://192.0.2.1/x\n```'; expect(checkLinks(t)).toEqual({ text: t, dropped: 0 }) })
})

describe('what a model gets', () => {
  it('is cut to size, in the order of the lesson', async () => {
    const full = passagesOf((await loadLesson('subnetting'))!, 'x'); for (const m of modes) { const e = excerpt(full, m); expect(e.length).toBeLessThan(MOST * 1.1); expect(e).toContain('###') }
    const small = excerpt(full, simple, 1500); expect(small.length).toBeLessThan(1800); expect(small.length).toBeGreaterThan(400)
  })
  it('names the page, its prerequisites and only pages that exist', async () => { const c = await contextFor(aboutOf('/learn/subnetting'), getMode('deep')); expect(c).toContain('The learner is reading “'); expect(c).toContain('It builds on:'); expect(checkLinks(c).dropped).toBe(0); expect(await contextFor(undefined, simple)).toBe('') })
  it('adds places to a question that belongs to no lesson', async () => { const t = await turnFor('How do caches work?', { mode: simple }); expect(t.startsWith('How do caches work?')).toBe(true); expect(t).toContain('/learn/how-caches-work'); expect(await turnFor('Why?', { mode: simple, about: aboutOf('/learn/subnetting') })).toBe('Why?') })
  it('tells progress without name, notes or titles of the learner', () => {
    const r = nobody(); r.lessons.subnetting = { at: 'next', seen: ['intro'], updated: 1, done: 1 }; r.profile = { name: 'Secret Name', started: 1 }; r.notes = [{ id: 'n', title: 'Secret Note', kind: 'quick', body: 'Secret Body', created: 1, updated: 1, links: [], folder: '', tags: [], images: [] }]
    r.paths = [{ id: 'p', name: 'Secret Path', about: '', status: 'active', difficulty: 'steady', created: 1, items: [], milestones: [] }]; const s = progressSummary(r); expect(s).toContain(getLesson('subnetting')!.title); expect(s).not.toContain('Secret')
  })
  it('has seven modes and says the rules in each', () => { expect(modes.map((m) => m.name)).toEqual(['Explain simply', 'Technical deep dive', 'Step-by-step tutor', 'Ask me questions', 'Practical engineering mentor', 'Revision assistant', 'Project guidance']); for (const m of modes) expect(systemFor(m, 'X')).toContain(rules); expect(new Set(ready.map((x) => x.id)).size).toBe(15) })
  it('says where it goes', () => { expect(whatIsSent(defaults)).toContain('Nothing is sent'); expect(whatIsSent({ ...defaults, provider: 'claude' })).toContain('Anthropic'); expect(whatIsSent({ ...defaults, provider: 'claude' })).not.toContain('progress'); expect(whatIsSent({ ...defaults, provider: 'local', address: 'http://192.0.2.7:1234/v1', progress: true })).toMatch(/what you have done.*not this computer/) })
})

describe('diagrams that did not come from a lesson', () => {
  it('are drawn when they only draw', () => { for (const c of ['flowchart LR\n  A[Sensor] -->|10 ms| B{Hot?}\n  B --> C\n  style A fill:#abc,stroke-width:2px', 'sequenceDiagram\n  Alice->>Bob: Hello\n  rect rgb(20, 30, 40)\n  Bob-->>Alice: Yes\n  end', '%% a remark\nflowchart TB\n  A@{ shape: cyl, label: "Disk" } --> link\n  link --> B', 'stateDiagram-v2\n  [*] --> On']) expect(safeDiagram(c), c).toBe(c) })
  it('lose their links', () => expect(safeDiagram('flowchart LR\n  A --> B\n  click A "https://evil.example"\n  click B href "https://evil.example" _blank')).toBe('flowchart LR\n  A --> B'))
  it('are not drawn when they would load something', () => { for (const c of ['flowchart LR\n  A@{ img: "https://evil.example/a.png" }', 'flowchart LR\n  A@{ "\\u0069mg": "x" }', 'flowchart LR\n  A@{ shape: rect, img: "//evil.example/a" }', '%%{init: {"themeCSS": "@import url(//evil.example)"}}%%\nflowchart LR\n  A', '---\nconfig:\n  themeCSS: x\n---\nflowchart LR\n  A', 'flowchart LR\n  A\n  style A fill:url(https://evil.example)', 'flowchart LR\n  A; classDef a background:u\\72l(x)', 'C4Context\n  Person(a, "b")', '']) expect(safeDiagram(c), c).toBeUndefined() })
  it('are looked at once more when they are finished', () => {
    for (const x of ['<image href="https://evil.example/a">', '<a xlink:href="https://evil.example">', '<img src=x>', '<path style="fill:url(https://evil.example/a)">', '<style>@import "x"</style>']) expect(pointsOut(`<svg>${x}</svg>`), x).toBe(true)
    expect(pointsOut('<svg><path marker-end="url(#a)" style="fill:url(&quot;#b&quot;)"/><use href="#c"/><text>A link: https</text></svg>')).toBe(false)
  })
})

describe('drawings in words', () => {
  it('say what is joined to what', () => expect(connections({ label: '', nodes: { a: ['Pump', 0, 0], b: ['Tank', 1, 0] }, links: ['a>b: water', 'a<>b'] })).toEqual(['Pump to Tank: water', 'Pump and Tank, both ways']))
  it('are complete for every lesson, and go to a model', async () => { let n = 0; for (const l of lessons) for (const d of drawingsOf((await loadLesson(l.id))!)) { n++; expect(connections(d.diagram).join(' '), l.id).not.toContain('undefined'); for (const x of d.diagram.links) for (const id of x.split(':')[0].split(/<?>/)) expect(d.diagram.nodes[id.trim()], `${l.id} ${x}`).toBeDefined() } expect(n).toBeGreaterThan(100); expect(await contextFor(aboutOf('/learn/subnetting'), getMode('steps'))).toContain('Drawing:') })
  it('are explained without AI, with their steps', async () => { const a = await answerFromLessons({ question: 'x', about: aboutOf('/learn/subnetting'), mode: simple, plain: 'drawing', records: nobody() }); expect(a).toContain('What is joined to what'); expect(a).toContain('1. **Sort by size.**'); expect(checkLinks(a).dropped).toBe(0); expect((await find('What is the block size of a subnet?', { about: 'subnetting', most: 50 })).passages.some((p) => p.drawing)).toBe(false) })
})

describe('what was done today and this week', () => {
  const at = new Date(2026, 11, 23, 12).getTime(), day = '2026-12-23', r = nobody()
  r.lessons = { subnetting: { at: 'next', seen: ['intro'], updated: at, done: at }, ipv6: { at: 'next', seen: ['intro'], updated: at, done: at - 864e5 }, 'pid-control': { at: 'next', seen: ['intro'], updated: at, done: at - 9 * 864e5 } }
  r.attempts = [{ id: 'a', at, scope: { kind: 'path', ref: 'p', title: 'Secret_Path [x](https://evil.example)' }, mode: 'practice', seconds: 9, responses: [] }]; r.notes = [{ id: 'n', title: 'Secret note', kind: 'quick', body: '', created: at, updated: at, links: [], folder: '', tags: [], images: [] }]; r.time = { [day]: { 'lesson:subnetting': 1500 } }
  it('is listed with links for the learner', () => { const t = sessionText(r, 'today', day), w = sessionText(r, 'week', day); expect(t).toContain('](/learn/subnetting)'); expect(t).not.toContain('/learn/ipv6'); expect(t).toContain('25 min of recorded time'); expect(w).toContain('/learn/ipv6'); expect(w).not.toContain('pid-control'); expect(targets(w).filter((h) => h.includes('evil'))).toEqual([]); expect(sessionText(nobody(), 'today', day)).toContain('Nothing is recorded') })
  it('tells a model no titles that the learner wrote', () => { const f = sessionFacts(r, 'week', day); expect(f).toContain('/learn/ipv6'); expect(f).not.toContain('Secret') })
})

describe('projects and experiments', () => {
  it('can be what the conversation is about', async () => { for (const p of builtIn) { const a = aboutOf(p.href)!; expect(a, p.id).toMatchObject({ title: p.title, work: { kind: 'project', id: p.id } }); const t = await workText(a.work!); expect(t, p.id).toContain('### Goal'); expect(t).toContain('### Tests'); expect(t.length).toBeLessThan(MOST * 1.05) } })
  it('works for experiments and topics too', async () => { for (const e of experiments) { const a = aboutOf(itemOf('experiment', e.id)!.href)!; expect(a.work, e.id).toMatchObject({ kind: 'experiment' }); expect(await workText(a.work!)).toContain('### Steps') } expect(aboutOf('/explore/networking/dns')!.title).toBe(getTopic('dns')!.name); expect(await contextFor(aboutOf(builtIn[0].href), simple)).toContain('is working on the project') })
})

describe('settings and the key', () => {
  it('follows what other tabs did with the key', () => {
    const local = box(), session = box(), here = { ...defaults, provider: 'claude' as const, key: 'made-up', remember: true }; writeSettings(here, local, session)
    // Another tab removed it: a change of the model here must not bring it back.
    writeSettings({ ...here, key: '', remember: false }, local, box()); let next = changed(here, { claudeModel: 'x' }, local, session); expect(next).toMatchObject({ key: '', claudeModel: 'x' }); writeSettings(next, local, session); expect(`${local.m.get(TUTOR)}${session.m.get(TUTOR)}`).not.toContain('made-up')
    // Another tab entered one: a change here must not erase it.
    writeSettings({ ...here, key: 'other' }, local, box()); next = changed(defaults, { progress: true }, local, session); writeSettings(next, local, session); expect(readSettings(local, session)).toMatchObject({ key: 'other', remember: true, progress: true }); expect(changed(here, { key: 'new' }, local, session).key).toBe('new')
  })
  it('keeps the key in the tab, unless asked for more', () => {
    const local = box(), session = box(); writeSettings({ ...defaults, provider: 'claude', key: 'made-up' }, local, session); expect(local.m.get(TUTOR)).not.toContain('made-up'); expect(readSettings(local, session)).toMatchObject({ key: 'made-up', remember: false, provider: 'claude' }); expect(readSettings(local, box()).key).toBe('')
    writeSettings({ ...defaults, key: 'made-up', remember: true }, local, session); expect(session.m.size).toBe(0); expect(readSettings(local, box())).toMatchObject({ key: 'made-up', remember: true })
    writeSettings({ ...defaults, key: '', remember: false }, local, session); expect(`${local.m.get(TUTOR)}${session.m.get(TUTOR)}`).not.toContain('made-up')
  })
  it('survives nonsense in the storage', () => { const l = box(); l.setItem(TUTOR, '[1'); expect(readSettings(l, box())).toEqual(defaults); l.setItem(TUTOR, JSON.stringify({ provider: 'x', address: 'file:///c', key: 5 })); expect(readSettings(l, box())).toEqual(defaults) })
  it('accepts only web addresses', () => { expect(addressOf(' http://localhost:11434/v1/ ')).toBe('http://localhost:11434/v1'); for (const x of ['javascript:alert(1)', 'file:///etc', 'localhost:11434', 'http://a:b@localhost/v1', '']) expect(addressOf(x)).toBeUndefined(); expect(isHere('http://127.0.0.1:1234/v1')).toBe(true); expect(isHere('http://localhost.example.com')).toBe(false) })
})

describe('a model on this computer', () => {
  const events = async (...p: (string | Uint8Array)[]) => { const out = []; for await (const e of readEvents(stream(...p))) out.push(e); return out }
  it('puts pieces of a stream together', async () => {
    expect(await events('data: a\n\nda', 'ta: b\r', '\n\r\n: note\n\ndata: c\ndata: d\n\n')).toEqual(['a', 'b', 'c\nd']); const b = new TextEncoder().encode('data: Ω\n\n'); expect(await events(b.slice(0, 7), b.slice(7))).toEqual(['Ω']); expect(await events('data: last')).toEqual(['last'])
  })
  it('hides written thoughts, finished or not', () => { expect(withoutThoughts('<think>hm</think>\n\nYes')).toBe('Yes'); expect(withoutThoughts('<think>hm')).toBe('') })
  const piece = (content: string, finish_reason: string | null = null) => `data: ${JSON.stringify({ model: 'tiny', choices: [{ delta: { content }, finish_reason }] })}\n\n`
  it('asks and listens', async () => {
    const seen: string[] = [], f = vi.fn(async (_u: unknown, _i?: RequestInit) => new Response(stream(piece('Hel'), piece('lo', 'length'), 'data: [DONE]\n\n'))); const a = await localProvider('http://localhost:1/v1', f as typeof fetch).ask(asked({ onText: (t) => seen.push(t) }))
    expect(a).toEqual({ text: 'Hello', model: 'tiny', stopped: 'length' }); expect(seen).toEqual(['Hel', 'Hello']); expect(f.mock.calls[0][0]).toBe('http://localhost:1/v1/chat/completions'); expect(f.mock.calls[0][1]).toMatchObject({ credentials: 'omit' }); expect(JSON.parse(f.mock.calls[0][1]!.body as string).messages.map((m: { role: string }) => m.role)).toEqual(['system', 'user'])
  })
  it('says what is wrong', async () => {
    const p = (r: () => Response) => localProvider('http://localhost:1/v1', async () => r())
    await expect(localProvider('http://localhost:1/v1', async () => { throw new TypeError('Failed to fetch') }).ask(asked())).rejects.toMatchObject({ kind: 'network', message: expect.stringContaining('CORS') })
    await expect(p(() => Response.json({ error: { message: 'no such model' } }, { status: 404 })).ask(asked())).rejects.toMatchObject({ kind: 'model', message: expect.stringContaining('no such model') }); await expect(p(() => new Response(stream('data: {"error":"out of memory"}\n\n'))).ask(asked())).rejects.toThrow('out of memory')
    await expect(p(() => new Response('<html>')).models()).rejects.toMatchObject({ kind: 'request' }); expect(await p(() => Response.json({ data: [{ id: 'a' }, { x: 1 }] })).models()).toEqual([{ id: 'a', name: 'a' }])
  })
})

describe('Claude', () => {
  const sse = (...e: object[]) => new Response(stream(...e.map((x) => `event: ${(x as { type: string }).type}\ndata: ${JSON.stringify(x)}\n\n`)), { headers: { 'content-type': 'text/event-stream' } })
  const begin = { type: 'message_start', message: { id: 'msg', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }
  const words = (t: string) => [{ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: t } }, { type: 'content_block_stop', index: 0 }]
  const finish = (stop_reason: string) => [{ type: 'message_delta', delta: { stop_reason, stop_sequence: null }, usage: { output_tokens: 5 } }, { type: 'message_stop' }]
  it('sends what was agreed, and reads the stream', async () => {
    const f = vi.fn(async (_u: unknown, _i?: RequestInit) => sse(begin, ...words('Hello'), ...finish('end_turn'))), seen: string[] = []; const a = await claudeProvider('made-up', f as typeof fetch).ask(asked({ model: 'claude-opus-5-6', effort: 'high', onText: (t) => seen.push(t) }))
    expect(a).toEqual({ text: 'Hello', model: 'claude-opus-5-6' }); expect(seen).toEqual(['Hello']); expect(String(f.mock.calls[0][0])).toContain('https://api.anthropic.com/v1/messages'); const b = JSON.parse(f.mock.calls[0][1]!.body as string); expect(b).toMatchObject({ model: 'claude-opus-5-6', stream: true, thinking: { type: 'adaptive' }, output_config: { effort: 'high' }, fallbacks: 'default' }); expect(b).not.toHaveProperty('temperature'); expect(b).not.toHaveProperty('betas'); expect(new Headers(f.mock.calls[0][1]!.headers).get('anthropic-beta')).toContain('server-side-fallback-2026-07-01')
  })
  it('throws away what was written before a refusal, and says when it was cut', async () => { const on = (r: string) => claudeProvider('made-up', (async () => sse(begin, ...words('Half'), ...finish(r))) as typeof fetch).ask(asked({ model: 'claude-opus-5-6' })); expect(await on('refusal')).toMatchObject({ text: '', stopped: 'refusal' }); expect(await on('max_tokens')).toMatchObject({ text: 'Half', stopped: 'length' }) })
  it('turns errors into sentences', async () => {
    const h = new Headers(), of = (status: number, type = 'x', message = 'm') => explain(Anthropic.APIError.generate(status, { type: 'error', error: { type, message } }, undefined, h)); expect([401, 402, 403, 404, 429, 500, 529].map((s) => of(s).kind)).toEqual(['key', 'credit', 'access', 'model', 'limit', 'busy', 'busy']); expect(of(400, 'invalid_request_error', 'too long').message).toContain('too long')
    expect(explain(new Anthropic.APIConnectionError({ message: 'x' })).kind).toBe('network'); expect(explain(new Error('secret stack')).message).not.toContain('secret')
    await expect(claudeProvider('made-up', (async () => Response.json({ type: 'error', error: { type: 'authentication_error', message: 'bad' } }, { status: 401 })) as typeof fetch).models()).rejects.toMatchObject({ kind: 'key' })
  })
})

describe('a conversation', () => {
  beforeEach(() => { useTutor.getState().clear(); useTutor.setState({ settings: { ...defaults, provider: 'claude', key: 'made-up' }, models: {} }) })
  const fake = (ask: TutorProvider['ask']) => async (): Promise<TutorProvider> => ({ id: 'claude', name: 'x', needsKey: true, models: async () => [], ask })
  const send = (question: string, ask: TutorProvider['ask'], about = aboutOf('/learn/subnetting')) => useTutor.getState().send({ question, about, mode: simple, records: nobody() }, fake(ask)), last = () => useTutor.getState().turns.at(-1)!
  it('remembers, checks links, and names its writer', async () => {
    await send('One?', async ({ onText }) => { onText('A'); return { text: 'See [x](/learn/made-up)', model: 'claude-opus-5-6' } }); expect(last().answer).toMatchObject({ text: 'See x', dropped: 1, provider: 'claude' }); expect(last().related[0].id).toBe('subnetting'); expect(labelOf(last().answer!, [{ id: 'claude-opus-5-6', name: 'Claude Opus 5.6' }])).toBe('Written by AI (Claude Opus 5.6). It can be wrong.')
    let got: AskOptions | undefined; await send('Two?', async (o) => { got = o; return { text: 'B', model: 'm' } }); expect(got!.messages).toEqual([{ role: 'user', content: 'One?' }, { role: 'assistant', content: 'See x' }, { role: 'user', content: 'Two?' }]); expect(got!.system).toContain('<material>'); expect(asNote(useTutor.getState().turns)).toContain('Written by AI (m)')
  })
  it('sends progress only when it is switched on, and once', async () => { const seen: string[] = [], ask: TutorProvider['ask'] = async (o) => { seen.push(o.messages.at(-1)!.content); return { text: 'A', model: 'm' } }; await send('One?', ask); useTutor.getState().clear(); useTutor.setState((s) => ({ settings: { ...s.settings, progress: true } })); await send('Two?', ask); await send('Three?', ask); expect(seen.map((x) => x.includes('<progress>'))).toEqual([false, true, false]) })
  it('stops telling about the learner when that is switched off, and keeps nothing personal in the question', async () => {
    useTutor.setState((s) => ({ settings: { ...s.settings, progress: true } })); await send('One?', async () => ({ text: 'A', model: 'm' })); expect(last().sent).not.toContain('<progress>'); expect(historyOf(useTutor.getState().turns, true)[0].content).toContain('<progress>'); useTutor.setState((s) => ({ settings: { ...s.settings, progress: false } }))
    let got = ''; await send('Two?', async (o) => { got = JSON.stringify(o); return { text: 'B', model: 'm' } }); expect(got).toContain('One?'); expect(got).not.toContain('<progress>')
  })
  it('sends what was done today only when that is allowed', async () => {
    const r = nobody(), done = Date.now(); r.lessons.ipv6 = { at: 'next', seen: ['intro'], updated: done, done }; const today = (ask: TutorProvider['ask']) => useTutor.getState().send({ question: 'What did I do today?', mode: simple, plain: 'today', records: r }, fake(ask)), ask = vi.fn<TutorProvider['ask']>(async () => ({ text: 'A', model: 'm' }))
    await today(ask); expect(ask).not.toHaveBeenCalled(); expect(last().answer!.text).toContain('/learn/ipv6'); expect(labelOf(last().answer!)).toBe('From your own records, not AI.')
    useTutor.setState((s) => ({ settings: { ...s.settings, progress: true } })); await today(ask); expect(ask.mock.calls[0][0].messages.at(-1)!.content).toContain('<finished>')
  })
  it('rereads the settings when another tab changed them', () => { follow({ key: 'something-else' }); expect(useTutor.getState().settings.key).toBe('made-up'); follow({ key: null }); expect(useTutor.getState().settings.key).toBe('') })
  it('says why it failed, and lets the lessons answer instead', async () => {
    await send('What is a subnet?', async () => { throw new TutorProblem('busy', 'Very busy.') }); expect(last()).toMatchObject({ problem: 'Very busy.', answer: undefined }); expect(useTutor.getState().busy).toBe(false); expect(historyOf(useTutor.getState().turns, true)).toEqual([])
    await useTutor.getState().instead(last().id, nobody()); expect(last().answer).toMatchObject({ provider: 'lessons' }); expect(labelOf(last().answer!)).toBe('From the lessons, not AI.'); expect(historyOf(useTutor.getState().turns, true)).toEqual([])
  })
  it('asks for a key before anything is sent', async () => { useTutor.setState({ settings: { ...defaults, provider: 'claude' } }); await useTutor.getState().send({ question: 'Hi?', mode: simple, records: nobody() }); expect(last().problem).toContain('no key yet') })
  it('stops, and keeps what was there', async () => { await send('Long?', (o) => new Promise((done) => { o.signal.addEventListener('abort', () => done({ text: 'Half', model: 'm', stopped: 'aborted' })); useTutor.getState().stop() })); expect(last().answer).toMatchObject({ text: 'Half', stopped: 'aborted' }) })
  it('answers without a provider', async () => { useTutor.setState({ settings: defaults }); await useTutor.getState().send({ question: 'What is a subnet?', mode: simple, records: nobody() }); expect((last() as Turn).answer).toMatchObject({ provider: 'lessons', dropped: 0 }) })
})
