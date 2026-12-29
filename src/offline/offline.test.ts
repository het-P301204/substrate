import { afterEach, describe, expect, it, vi } from 'vitest'
import { ALL, reach, run, SHELL, VISITED, worker, type Built } from './files'
import { offer, update, useOffline, watch } from './offline'

const chunk = (file: string, over: Partial<Built> = {}): Built => ({ file: `assets/${file}`, imports: [], later: [], sources: [], entry: false, ...over })
const chunks = [
  chunk('index.js', { entry: true, imports: ['assets/base.js'], later: ['assets/Lesson.js', 'assets/Lab.js'] }), chunk('base.js'),
  chunk('Lesson.js', { imports: ['assets/base.js', 'assets/index.js', 'assets/math.js'], later: ['assets/drawing.js'], sources: ['C:/x/src/pages/Lesson.tsx'] }), chunk('math.js'), chunk('drawing.js'),
  chunk('Lab.js', { sources: ['C:/x/src/pages/Lab.tsx'], imports: ['assets/bench.js'] }), chunk('bench.js'), chunk('dns.js', { sources: ['C:/x/src/content/lessons/networking/dns.ts'] }),
]
const text = (f: string) => ({ 'index.html': '<script type="module" src="/assets/index.js"></script><link rel="stylesheet" href="/assets/index.css"><link rel="icon" href="/mark.svg">', 'assets/index.css': "@font-face{src:url(/assets/ui-latin-400.woff2) format('woff2'),url(/assets/ui-latin-400.woff)}@font-face{src:url(/assets/ui-latin-ext-400.woff2)}", 'assets/math.css': 'src:url("./KaTeX_Main.woff2")' })[f] ?? ''
const files = [...chunks.map((c) => c.file), 'index.html', 'assets/index.css', 'assets/math.css', 'assets/ui-latin-400.woff2', 'assets/ui-latin-400.woff', 'assets/ui-latin-ext-400.woff2', 'assets/KaTeX_Main.woff2']
const styles = new Map([['assets/index.js', ['assets/index.css']], ['assets/math.js', ['assets/math.css']]])

describe('files for later', () => {
  const { shell, lessons } = reach({ chunks, styles, files, text })
  it('keeps the start, with its styles and fonts', () => expect(shell).toEqual(['assets/base.js', 'assets/index.css', 'assets/index.js', 'assets/ui-latin-400.woff2']))
  it('finds what lessons need, and not the rest of the site', () => expect(lessons).toEqual(['assets/KaTeX_Main.woff2', 'assets/Lesson.js', 'assets/dns.js', 'assets/drawing.js', 'assets/math.css', 'assets/math.js']))
})

/** The worker runs here in a small stand-in for a browser. */
type Handler = (e: Record<string, unknown>) => void
function start(net: (url: string) => Response | Promise<Response>, stores = new Map<string, Map<string, Response>>(), version = 'v1', assets = ['/assets/a.js'], shell = ['/index.html']) {
  const on = new Map<string, Handler>(), path = (r: string | { url: string }) => new URL(typeof r === 'string' ? r : r.url, 'https://app.test').pathname
  const box = (name: string) => { let m = stores.get(name); if (!m) stores.set(name, (m = new Map())); return { put: async (k: string, r: Response) => void m.set(path(k), r), match: async (k: string) => m.get(path(k))?.clone(), keys: async () => [...m.keys()].map((k) => ({ url: `https://app.test${k}` })), delete: async (k: { url: string }) => m.delete(path(k)) } }
  const caches = { open: async (n: string) => box(n), keys: async () => [...stores.keys()], has: async (n: string) => stores.has(n), delete: async (n: string) => stores.delete(n), match: async (k: string, o?: { cacheName?: string }) => { for (const [n, m] of stores) if (!o?.cacheName || o.cacheName === n) { const r = m.get(path(k)); if (r) return r.clone() } } }
  const fetched: string[] = [], fetch = async (r: string | { url: string }) => { const p = path(r); fetched.push(p); return net(p) }
  for (const [k, v] of Object.entries({ caches, fetch, location: { origin: 'https://app.test' }, clients: { claim: async () => undefined }, skipWaiting: async () => undefined, addEventListener: (kind: string, f: Handler) => on.set(kind, f) })) vi.stubGlobal(k, v)
  run(version, '/', shell, assets, VISITED, SHELL, ALL)
  const wait = async (kind: string, extra = {}) => { let p: unknown; on.get(kind)!({ waitUntil: (x: unknown) => { p = x }, ...extra }); await p }
  const ask = async (url: string, mode = 'no-cors', method = 'GET') => { let p: Promise<Response> | undefined; on.get('fetch')!({ request: { url: new URL(url, 'https://app.test').href, mode, method, headers: new Headers() }, respondWith: (x: Promise<Response>) => { p = x } }); const r = await p; await new Promise((ok) => setTimeout(ok)); return r }
  return { wait, ask, stores, fetched }
}
const answer = (body: string, type = 'text/javascript', status = 200) => { const r = new Response(body, { status, headers: { 'content-type': type } }); Object.defineProperty(r, 'type', { value: 'basic' }); return r }

describe('the worker', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('is written as one text with its lists', () => { const code = worker({ version: 'v7', base: '/', shell: ['/index.html'], assets: ['/assets/a.js'] }); expect(code).toContain('Version v7.'); expect(code).toContain('("v7", "/", ["/index.html"], ["/assets/a.js"], "substrate-visited", "substrate-shell-", "substrate-all-lessons")') })
  it('serves the start page when there is no connection', async () => {
    let up = true; const w = start((p) => { if (!up) throw new TypeError('offline'); return answer(p, 'text/html') }); await w.wait('install'); await w.wait('activate')
    expect(await (await w.ask('/learn/dns', 'navigate'))!.text()).toBe('/index.html')
    // What stands in an address, such as words to search for, does not reach the server.
    await w.ask('/search?q=my+private+words', 'navigate'); expect(w.fetched).not.toContain('/search'); expect(w.fetched).not.toContain('/learn/dns')
    expect(await (await w.ask('/licences.md', 'navigate'))!.text()).toBe('/licences.md'); up = false; expect(await (await w.ask('/learn/dns', 'navigate'))!.text()).toBe('/index.html')
  })
  it('keeps a file after the first time, and never a page in its place', async () => {
    const w = start((p) => (p === '/assets/a.js' ? answer('code') : answer('<!doctype html>', 'text/html'))); await w.wait('install'); await w.ask('/assets/a.js'); await w.ask('/assets/a.js'); expect(w.fetched.filter((x) => x === '/assets/a.js')).toHaveLength(1); expect(w.stores.get('substrate-visited')!.size).toBe(1)
    const bad = start(() => answer('<!doctype html>', 'text/html')); await bad.wait('install'); await bad.ask('/assets/a.js'); expect(bad.stores.get('substrate-visited')?.size ?? 0).toBe(0)
  })
  it('leaves other places and other methods alone', async () => { const w = start(() => answer('x')); expect(await w.ask('https://api.anthropic.com/v1/models')).toBeUndefined(); expect(await w.ask('/assets/a.js', 'cors', 'POST')).toBeUndefined(); expect(await w.ask('/unknown.txt')).toBeUndefined(); expect(w.fetched).toEqual([]) })
  it('clears what an older version left', async () => {
    const stores = new Map([['substrate-shell-v0', new Map()], ['somebody-else', new Map()], ['substrate-visited', new Map([['/assets/old.js', answer('old')], ['/assets/a.js', answer('a')]])]]), w = start(() => answer('x'), stores); await w.wait('install'); await w.wait('activate')
    expect([...stores.keys()].sort()).toEqual(['somebody-else', 'substrate-shell-v1', 'substrate-visited']); expect([...stores.get('substrate-visited')!.keys()]).toEqual(['/assets/a.js'])
  })
  it('fetches saved lessons for a new version before it takes over', async () => {
    const list = JSON.stringify({ lessons: [['/assets/dns-2.js', 5], ['/assets/gone.js', 5]] }), net = (p: string) => (p === '/offline.json' ? answer(list, 'application/json') : p === '/assets/gone.js' ? answer('', 'text/plain', 404) : answer(p)), old = () => new Map([['substrate-visited', new Map([['/assets/dns-1.js', answer('old')]])]])
    const asked = old(); asked.set(ALL, new Map()); const w = start(net, asked, 'v2', ['/assets/dns-2.js', '/assets/gone.js'], ['/index.html', '/offline.json'])
    await w.wait('install'); expect([...asked.get('substrate-visited')!.keys()]).toEqual(['/assets/dns-1.js', '/assets/dns-2.js']); await w.wait('activate'); expect([...asked.get('substrate-visited')!.keys()]).toEqual(['/assets/dns-2.js']); expect(asked.has(ALL)).toBe(true)
    const not = old(), x = start(net, not, 'v2', ['/assets/dns-2.js'], ['/index.html', '/offline.json']); await x.wait('install'); expect(x.fetched).not.toContain('/assets/dns-2.js')
  })
  it('does not install when a file is missing', async () => { const w = start(() => answer('', 'text/plain', 404)); await expect(w.wait('install')).rejects.toThrow('missing') })
})

describe('a new version', () => {
  const page = (controller: object | null) => { let turn = () => {}; let loads = 0; watch({ controller, addEventListener: (_: string, f: () => void) => { turn = f } } as never, () => { loads++ }); return { turn: () => turn(), loads: () => loads } }
  const worker_ = (state: string) => { const said: unknown[] = []; return { said, w: { state, postMessage: (x: unknown) => said.push(x) } as unknown as ServiceWorker } }
  it('loads at once when another window was faster', () => { for (const state of ['activated', 'redundant']) { const { w, said } = worker_(state); let n = 0; offer(w); update(() => { n++ }); expect(n).toBe(1); expect(said).toEqual([]) } })
  it('waits for the change, and then loads', () => { const p = page({}), { w, said } = worker_('installed'); offer(w); update(() => { throw new Error('too early') }); expect(said).toEqual(['go']); expect(p.loads()).toBe(0); p.turn(); expect(p.loads()).toBe(1) })
  it('offers to load when another window brought it, but not on the first visit', () => {
    offer(worker_('installed').w); useOffline.setState({ waiting: false }); const first = page(null); first.turn(); expect(useOffline.getState().waiting).toBe(false); first.turn(); expect(useOffline.getState().waiting).toBe(true); expect(first.loads()).toBe(0); let n = 0; update(() => { n++ }); expect(n).toBe(1)
  })
})
