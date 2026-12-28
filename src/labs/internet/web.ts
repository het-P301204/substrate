/** A small web server that exists only as a function, and a browser with a cache. */
export type Visit = 'first' | 'soon' | 'later' | 'changed'
export interface HttpSetup { method: string; path: string; signedIn: boolean; visit: Visit; broken: boolean }
export interface Exchange { request?: string; response?: string; status: number; reason: string; from: 'server' | 'cache' | 'cache, after asking'; body: string; bytes: number; allowed: string }

const pages: Record<string, { body: string; methods: string[]; etag: string }> = {
  '/': { body: '<h1>Welcome</h1>', methods: ['GET', 'HEAD'], etag: '"home-1"' },
  '/news': { body: '<h1>News</h1><p>The bridge is open again.</p>', methods: ['GET', 'HEAD'], etag: '"news-7"' },
  '/comments': { body: '[{"id":1,"text":"Good to know."}]', methods: ['GET', 'HEAD', 'POST'], etag: '"comments-3"' },
  '/account': { body: '<h1>Your account</h1>', methods: ['GET', 'HEAD'], etag: '"private"' },
}
const later = '<h1>News</h1><p>The bridge is closed until Friday.</p>'
const reasons: Record<number, string> = { 200: 'OK', 201: 'Created', 301: 'Moved Permanently', 304: 'Not Modified', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 503: 'Service Unavailable' }
/** Header and text of the answer. 2,000 bytes stand for the pictures and styles of a real page. */
const WEIGHT = 2000

export function http({ method, path, signedIn, visit, broken }: HttpSetup): Exchange {
  const page = Object.hasOwn(pages, path) ? pages[path] : undefined, reads = method === 'GET' || method === 'HEAD'
  // Only the news page may be kept, for 60 seconds. A stored copy can only answer a question that reads.
  const kept = path === '/news' && reads && visit !== 'first', allowed = page?.methods.join(', ') ?? ''
  if (kept && visit === 'soon') return { status: 200, reason: 'OK', from: 'cache', body: method === 'HEAD' ? '' : page!.body, bytes: 0, allowed }
  const ask = [`${method} ${path} HTTP/1.1`, 'Host: www.example.com', 'Accept: text/html', 'User-Agent: teaching-browser', ...(signedIn ? ['Cookie: session=example-only'] : []), ...(kept ? [`If-None-Match: ${page!.etag}`] : []), ...(method === 'POST' ? ['Content-Type: application/json', 'Content-Length: 22'] : []), '', ...(method === 'POST' ? ['{"text":"Thank you."}\n'] : [''])].join('\n')
  const answer = (status: number, headers: string[] = [], body = ''): Exchange => {
    const reason = reasons[status], text = method === 'HEAD' ? '' : body
    const length = status === 304 ? [] : [`Content-Length: ${new TextEncoder().encode(body).length}`]
    const response = [`HTTP/1.1 ${status} ${reason}`, 'Date: Thu, 01 Jan 2026 12:00:00 GMT', ...headers, ...length, '', text].join('\n')
    return { request: ask, response, status, reason, from: status === 304 ? 'cache, after asking' : 'server', body: status === 304 ? page!.body : text, bytes: response.length + (status === 200 && method !== 'HEAD' ? WEIGHT : 0), allowed }
  }
  if (broken) return answer(503, ['Retry-After: 120', 'Content-Type: text/html'], '<h1>Back in a moment</h1>')
  if (path === '/old-news') return answer(301, ['Location: /news'])
  if (!page) return answer(404, ['Content-Type: text/html'], '<h1>There is no such page</h1>')
  if (!page.methods.includes(method)) return answer(405, [`Allow: ${allowed}`])
  if (path === '/account' && !signedIn) return answer(403, ['Content-Type: text/html'], '<h1>Please sign in</h1>')
  if (method === 'POST') return answer(201, ['Location: /comments/2', 'Content-Type: application/json'], '{"id":2}')
  if (kept && visit === 'later') return answer(304, [`ETag: ${page.etag}`, 'Cache-Control: max-age=60'])
  const changed = kept && visit === 'changed'
  const headers = [`Content-Type: ${path === '/comments' ? 'application/json' : 'text/html'}`, ...(path === '/news' ? ['Cache-Control: max-age=60', `ETag: ${changed ? '"news-8"' : page.etag}`] : ['Cache-Control: no-store']), ...(signedIn ? [] : ['Set-Cookie: visit=17; Secure; HttpOnly; SameSite=Lax'])]
  return answer(200, headers, changed ? later : page.body)
}

/* ---- TLS: who is there, and a secret that both sides can work out ---- */

export type Certificate = 'good' | 'expired' | 'name' | 'unknown' | 'gap'
export interface TlsSetup { cert: Certificate; a: number; b: number; version: '1.3' | '1.2' }
export const P = 467, G = 2
export const power = (base: number, exponent: number, modulus: number) => { let r = 1, b = base % modulus; for (let e = exponent; e > 0; e = Math.floor(e / 2)) { if (e % 2) r = (r * b) % modulus; b = (b * b) % modulus } return r }
export interface TlsMessage { from: 'browser' | 'server'; name: string; text: string; secret: boolean }
export interface TlsCheck { name: string; ok: boolean; text: string; done: boolean }

export function tls({ cert, a, b, version }: TlsSetup) {
  const A = power(G, a, P), B = power(G, b, P), secret = power(B, a, P), same = power(A, b, P) === secret
  const order: [Certificate | 'signature', string, string, string][] = [
    ['gap', 'Every certificate in the chain is there', 'Server, intermediate, root: each is signed by the next.', 'The server forgot to send the intermediate certificate, so the chain has a hole.'],
    ['unknown', 'The last one is an authority the browser knows', 'The root “Example Root” is in the browser’s own list.', 'The chain ends at “Somebody’s Own Root”, which is not in the browser’s list. Anyone can make such a root.'],
    ['expired', 'It is valid today', 'Valid until 1 March 2026. The clock says 1 January 2026.', 'It was valid until 1 December 2025. The clock says 1 January 2026.'],
    ['name', 'It is for the name that was asked for', 'Issued for www.example.com, and that is the name in the address bar.', 'Issued for shop.example.net. The address bar says www.example.com.'],
    ['signature', 'The server holds the matching private key', 'It has signed this very handshake, and only the private key can do that.', ''],
  ]
  const bad = order.findIndex(([id]) => id === cert)
  const checks: TlsCheck[] = order.map(([, name, good, wrong], i) => ({ name, ok: i !== bad, text: i === bad ? wrong : good, done: bad < 0 || i <= bad }))
  const ok = bad < 0
  const three: TlsMessage[] = [
    { from: 'browser', name: 'Client hello', text: `Versions, methods, a random number, the name www.example.com, and the public value ${A}.`, secret: false },
    { from: 'server', name: 'Server hello', text: `The chosen method, a random number, and the public value ${B}. From here on, everything is encrypted.`, secret: false },
    { from: 'server', name: 'Certificate', text: 'Who I am, and who vouches for it.', secret: true },
    { from: 'server', name: 'Certificate verify, finished', text: 'A signature over the whole handshake, and a check that nobody changed it.', secret: true },
    ok ? { from: 'browser', name: 'Finished, and the first request', text: 'The browser is satisfied. The request can travel in the same packet.', secret: true } : { from: 'browser', name: 'Alert', text: 'The browser breaks off, and shows a warning.', secret: true },
  ]
  const two: TlsMessage[] = [
    { from: 'browser', name: 'Client hello', text: 'Versions, methods, a random number and the name www.example.com.', secret: false },
    { from: 'server', name: 'Server hello, certificate, key exchange', text: `Who I am, for everyone to read, and the signed public value ${B}.`, secret: false },
    ok ? { from: 'browser', name: 'Key exchange, finished', text: `The public value ${A}. From here on, everything is encrypted.`, secret: false } : { from: 'browser', name: 'Alert', text: 'The browser breaks off, and shows a warning.', secret: false },
    ...(ok ? [{ from: 'server', name: 'Finished', text: 'The server has the same keys.', secret: true }, { from: 'browser', name: 'The first request', text: 'One round trip later than with version 1.3.', secret: true }] as TlsMessage[] : []),
  ]
  return { A, B, secret, same, checks, ok, failed: bad < 0 ? '' : order[bad][0], messages: version === '1.3' ? three : two, trips: version === '1.3' ? 1 : 2 }
}
