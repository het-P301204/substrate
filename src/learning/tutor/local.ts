/** A model on this computer, behind the interface that Ollama, LM Studio and llama.cpp share. */
import { isHere } from './settings'
import { TutorProblem, type AskOptions, type TutorAnswer, type TutorProvider } from './types'

/** Takes a stream apart into its events. A network packet may end anywhere, even inside a letter. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader(), decode = new TextDecoder()
  let rest = '', data: string[] = []
  const line = (l: string) => { if (l === '') { const all = data.join('\n'); data = []; return all } if (l.startsWith('data:')) data.push(l.slice(5).replace(/^ /, '')); return '' }
  try {
    for (;;) {
      const { done, value } = await reader.read()
      rest += done ? decode.decode() : decode.decode(value, { stream: true })
      // A carriage return at the very end may be half of a line break.
      const lines = rest.split(/\r\n|\n|\r(?!$)/); rest = lines.pop()!
      for (const l of lines) { const e = line(l); if (e) yield e }
      if (done) { if (rest) line(rest.replace(/\r$/, '')); const e = line(''); if (e) yield e; return }
    }
  } finally { reader.releaseLock() }
}
/** Some models write down their thoughts between marks. They are no part of the answer. */
export const withoutThoughts = (t: string) => t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart()

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null
const messageOf = (x: unknown): string | undefined => { const e = isObject(x) ? x.error : undefined; return typeof e === 'string' ? e : isObject(e) && typeof e.message === 'string' ? e.message : undefined }
const unreachable = (address: string) => new TutorProblem('network', `Nothing answers at ${address}. Is the program running? If it is, it may not allow this page to ask: browsers call that CORS. For Ollama, set OLLAMA_ORIGINS to ${typeof location === 'undefined' ? 'the address of this page' : location.origin} and start it again. LM Studio has a switch for it in the settings of its server.${isHere(address) ? '' : ' As it is delivered, this app speaks only to models on the same computer as the browser. Whoever runs their own copy can allow another address in its security headers, and the deployment guide says how.'}`)
async function failed(r: Response): Promise<TutorProblem> {
  const said = messageOf(await r.json().catch(() => undefined))?.slice(0, 300), tail = said ? ` It says: “${said}”` : ''
  if (r.status === 404) return new TutorProblem('model', `The server does not know this model or this address.${tail}`)
  if (r.status === 401 || r.status === 403) return new TutorProblem('access', `The server did not allow it.${tail}`)
  return new TutorProblem(r.status >= 500 ? 'busy' : 'request', `The server answered with error ${r.status}.${tail}`)
}
export function localProvider(address: string, fetcher: typeof fetch = (...a) => fetch(...a)): TutorProvider {
  // Nothing that identifies the learner goes along: no cookies, and no address of the page that asks.
  const call = async (path: string, init: RequestInit) => { try { return await fetcher(`${address}${path}`, { credentials: 'omit', referrerPolicy: 'no-referrer', ...init }) } catch (e) { if (init.signal?.aborted) throw e; throw unreachable(address) } }
  return {
    id: 'local', name: 'A model on this computer', needsKey: false,
    async models(signal) {
      const r = await call('/models', { signal }); if (!r.ok) throw await failed(r)
      const x: unknown = await r.json().catch(() => undefined), list = isObject(x) && Array.isArray(x.data) ? x.data : undefined
      if (!list) throw new TutorProblem('request', `What answers at ${address} is not a server of this kind. The address usually ends in /v1.`)
      return list.flatMap((m) => (isObject(m) && typeof m.id === 'string' && m.id.length <= 200 ? [{ id: m.id, name: m.id }] : []))
    },
    async ask({ system, messages, model, signal, onText }: AskOptions): Promise<TutorAnswer> {
      let raw = '', by = model, end = ''
      try {
        const r = await call('/chat/completions', { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, stream: true, messages: [{ role: 'system', content: system }, ...messages] }) })
        if (!r.ok) throw await failed(r)
        if (!r.body) throw new TutorProblem('empty', 'The server sent no answer.')
        for await (const e of readEvents(r.body)) {
          if (e === '[DONE]') break
          let x: unknown; try { x = JSON.parse(e) } catch { continue }
          const wrong = messageOf(x); if (wrong) throw new TutorProblem('other', `The model stopped with an error. It says: “${wrong.slice(0, 300)}”`)
          if (!isObject(x)) continue
          if (typeof x.model === 'string' && x.model) by = x.model.slice(0, 200)
          const c = Array.isArray(x.choices) && isObject(x.choices[0]) ? x.choices[0] : undefined, d = c && isObject(c.delta) ? c.delta.content : undefined
          if (typeof d === 'string' && d) { raw += d; onText(withoutThoughts(raw)) }
          if (typeof c?.finish_reason === 'string') end = c.finish_reason
        }
      } catch (e) {
        if (signal.aborted) return { text: withoutThoughts(raw), model: by, stopped: 'aborted' }
        throw e instanceof TutorProblem ? e : new TutorProblem('network', 'The connection to the server broke off in the middle of the answer.')
      }
      const text = withoutThoughts(raw)
      if (end === 'content_filter') return { text: '', model: by, stopped: 'refusal' }
      if (!text.trim()) throw new TutorProblem('empty', 'The model sent an empty answer. A larger model, or a shorter lesson, may help.')
      return { text, model: by, ...(end === 'length' ? { stopped: 'length' as const } : {}) }
    },
  }
}
