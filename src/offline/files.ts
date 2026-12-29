/** Which files belong to what, and the text of the service worker. Kept apart from the plugin so that it can be tested without a build. */
export interface Built { file: string; imports: string[]; /** Loaded when they are needed. */ later: string[]; sources: string[]; entry: boolean }
interface Build { chunks: Built[]; styles: Map<string, string[]>; files: string[]; text: (file: string) => string }

/** Pages that work with nothing but what is on this device. */
const pages = /\/src\/(?:pages\/(?:Lesson|Topic|Domain|Explore|Paths|Home|SearchPage)|pages\/(?:learning|library)\/\w+|components\/shell\/SearchPanel)\.tsx$/
const texts = /\/src\/(?:content\/lessons|learning\/questions\/bank)\/.+\.ts$/

export function reach({ chunks, styles, files, text }: Build) {
  const by = new Map(chunks.map((c) => [c.file, c])), have = new Set(files)
  /** Every chunk that comes along with some, and also what those load later, if asked. */
  const along = (from: string[], later: (c: Built) => boolean = () => false) => {
    const seen = new Set<string>(), left = [...from]
    while (left.length) { const f = left.pop()!, c = by.get(f); if (!c || seen.has(f)) continue; seen.add(f); left.push(...c.imports, ...(later(c) ? c.later : [])) }
    return seen
  }
  /** Styles of these chunks, and the pictures and fonts that the styles name. Browsers that know service workers read woff2. */
  const dressed = (set: Set<string>) => {
    const css = [...new Set([...set].flatMap((f) => styles.get(f) ?? []))], named = css.flatMap((f) => [...text(f).matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => `assets/${m[1].split(/[?#]/)[0].split('/').at(-1)}`)).filter((f) => have.has(f) && !/\.(?:woff|ttf|eot)$/.test(f) && !/-(?:latin-ext|cyrillic|cyrillic-ext|greek|vietnamese)-/.test(f))
    return [...set, ...css, ...named]
  }
  const start = along(chunks.filter((c) => c.entry).map((c) => c.file)), html = [...text('index.html').matchAll(/(?:src|href)="\/?([^"]+)"/g)].map((m) => m[1]).filter((f) => have.has(f))
  for (const f of html) if (by.has(f)) for (const x of along([f])) start.add(x)
  const shell = [...new Set([...dressed(start), ...html, ...dressed(new Set(html)).filter((f) => have.has(f))])]
  // The start loads every page later. Following it would bring the whole site, so only what lies beyond it is followed.
  const wanted = chunks.filter((c) => c.sources.some((x) => pages.test(x) || texts.test(x))).map((c) => c.file)
  const lessons = [...new Set(dressed(along(wanted, (c) => !start.has(c.file))))].filter((f) => !shell.includes(f) && have.has(f)).sort()
  return { shell: shell.sort(), lessons }
}

/** Names of the two stores of files. Pages use the second one as well, see `offline.ts`. */
export const VISITED = 'substrate-visited'
export const SHELL = 'substrate-shell-'
/** An empty store. While it exists, all lessons are to be kept, in every new version too. */
export const ALL = 'substrate-all-lessons'

/** Runs in the browser, outside of any page. Lists are filled in below. */
export function run(version: string, base: string, shell: string[], assets: string[], VISITED: string, SHELL: string, ALL: string) {
  const self = globalThis as unknown as { location: Location; registration: { active: unknown }; clients: { claim: () => Promise<void>; matchAll: (o: { type: 'window' }) => Promise<{ focus: () => Promise<unknown> }[]>; openWindow: (url: string) => Promise<unknown> }; skipWaiting: () => Promise<void>; addEventListener: (kind: string, run: (e: any) => void) => void }
  const own = SHELL + version, known = new Set(assets)
  // Some servers move /index.html to /. A page may not be opened with an answer that was moved, so each one is kept as a plain copy.
  self.addEventListener('install', (e) => e.waitUntil((async () => {
    const c = await caches.open(own)
    await Promise.all(shell.map(async (url) => { const r = await fetch(url, { cache: 'reload' }); if (!r.ok || !(fits(r, url) || url === base + 'index.html')) throw new Error(`${url} is missing`); await c.put(url, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r) }))
    // The files of the new version have new names. They are fetched before it takes over, so saved lessons work at every moment.
    if (await caches.has(ALL)) try {
      const { lessons } = (await (await c.match(base + 'offline.json'))!.json()) as { lessons: [string, number][] }, visited = await caches.open(VISITED), left = lessons.map(([url]) => url)
      const one = async () => { for (let url = left.pop(); url; url = left.pop()) if (!(await visited.match(url))) { const r = await fetch(url).catch(() => undefined); if (r && fits(r, url)) await visited.put(url, r).catch(() => undefined) } }
      await Promise.all(Array.from({ length: 6 }, one))
    } catch { /* The page fetches what is missing later. */ }
  })()))
  self.addEventListener('activate', (e) => e.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(SHELL) && name !== own) await caches.delete(name)
    // Names of files change with their content, so whatever this version does not name is old.
    const visited = await caches.open(VISITED); for (const r of await visited.keys()) if (!known.has(new URL(r.url).pathname)) await visited.delete(r)
    await self.clients.claim()
  })()))
  self.addEventListener('message', (e) => {
    if (e.data === 'go') self.skipWaiting()
    // What a page had loaded before this worker was there.
    else if (Array.isArray(e.data?.seen)) e.waitUntil((async () => { const c = await caches.open(VISITED); for (const url of e.data.seen as unknown[]) if (typeof url === 'string' && known.has(url) && !(await caches.match(url))) { const r = await fetch(url).catch(() => undefined); if (r && fits(r, url)) await c.put(url, r) } })())
  })
  // A reminder that was shown while the app was open, touched on a phone.
  self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil((async () => { const [page] = await self.clients.matchAll({ type: 'window' }); if (page) await page.focus(); else await self.clients.openWindow(base + 'learning') })()) })
  // A server for pages answers unknown addresses with the start page. That must never be kept under the name of a script.
  const fits = (r: Response, path: string) => r.ok && r.type === 'basic' && (path.endsWith('.html') || !(r.headers.get('content-type') ?? '').includes('text/html'))
  /** Every page is the same file, so only that file is asked for. What stands in the address, such as words to search for, stays in the browser. */
  const page = async (request: Request, path: string) => {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 5000), plain = /\.\w+$/.test(path)
    try {
      const r = await fetch(plain ? request : base + 'index.html', { signal: stop.signal, cache: 'no-cache' }); if (plain && r.type === 'opaqueredirect') return r
      if (r.ok) return r.redirected && !plain ? new Response(await r.blob(), { headers: r.headers }) : r
    } catch { /* no connection, or a very slow one */ } finally { clearTimeout(timer) }
    return (await caches.match(base + 'index.html', { cacheName: own })) ?? Response.error()
  }
  const file = async (request: Request, path: string) => {
    const kept = await caches.match(path, { ignoreSearch: true, ignoreVary: true }); if (kept) return kept
    const r = await fetch(request); if (known.has(path) && fits(r, path)) { const copy = r.clone(); caches.open(VISITED).then((c) => c.put(path, copy)).catch(() => undefined) }
    return r
  }
  self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url)
    // Other places on the internet, and everything that is not a plain read, pass by untouched.
    if (e.request.method !== 'GET' || url.origin !== self.location.origin || e.request.headers.has('range')) return
    if (e.request.mode === 'navigate') e.respondWith(page(e.request, url.pathname))
    else if (known.has(url.pathname) || shell.includes(url.pathname)) e.respondWith(file(e.request, url.pathname))
  })
}
export const worker = (o: { version: string; base: string; shell: string[]; assets: string[] }) => `// Made by src/offline/plugin.ts. Version ${o.version}.\n(${run.toString()})(${[o.version, o.base, o.shell, o.assets, VISITED, SHELL, ALL].map((x) => JSON.stringify(x)).join(', ')})\n`
