/** The threat model workspace: what a model consists of, how it is judged, and how it becomes a report. Nothing leaves the browser. */
export const strideKinds = { S: 'Spoofing', T: 'Tampering', R: 'Repudiation', I: 'Information disclosure', D: 'Denial of service', E: 'Elevation of privilege' } as const
export type Stride = keyof typeof strideKinds
/** The question behind each letter, asked of one entry point. */
export const strideAsks: Record<Stride, string> = {
  S: 'Could somebody pretend to be somebody else here?', T: 'Could somebody change what passes here, or what is stored behind it?', R: 'If something happens here, could you prove who did it?',
  I: 'Could somebody read here what is not meant for them?', D: 'Could somebody make this stop working?', E: 'Could somebody get more rights here than they should have?',
}
export type Answer = 'reduce' | 'share' | 'avoid' | 'accept'
export const answerNames: Record<Answer, string> = { reduce: 'Reduce it', share: 'Share it', avoid: 'Avoid it', accept: 'Live with it' }
export interface Asset { id: string; name: string; worth: number }
export interface Boundary { id: string; name: string }
export interface Entry { id: string; name: string; boundary: string }
export interface Threat { id: string; text: string; kind: Stride; entry: string; asset: string; likely: number; harm: number; answer: Answer; measure: string; /** What the measure leaves, from 1 to 5. */ left: number; done: boolean }
export interface ThreatModel { name: string; about: string; assets: Asset[]; boundaries: Boundary[]; entries: Entry[]; threats: Threat[] }

export const emptyModel: ThreatModel = { name: '', about: '', assets: [], boundaries: [], entries: [], threats: [] }
export const risk = (t: Pick<Threat, 'likely' | 'harm'>) => t.likely * t.harm
/** After a measure, only the likelihood has changed. Damage usually stays as bad as it was. */
export const residual = (t: Threat) => (t.answer === 'accept' ? risk(t) : t.answer === 'avoid' ? 0 : t.left * t.harm)
export type Grade = 'low' | 'medium' | 'high' | 'critical'
export const grade = (n: number): Grade => (n >= 20 ? 'critical' : n >= 12 ? 'high' : n >= 6 ? 'medium' : 'low')
let count = 0
export const fresh = (letter: string) => `${letter}${Date.now().toString(36)}${(count++).toString(36)}`

/** What is still missing, in the order in which it is worth doing. */
export function gaps(m: ThreatModel): string[] {
  const out: string[] = []
  if (!m.assets.length) out.push('Nothing is worth protecting yet. Begin with one thing that would hurt if it were lost.')
  if (!m.boundaries.length) out.push('There is no trust boundary. Where do data pass from somebody you trust to somebody you do not?')
  if (!m.entries.length) out.push('No entry point is named. How does anything get in?')
  for (const b of m.boundaries) if (m.entries.length && !m.entries.some((e) => e.boundary === b.id)) out.push(`Nothing crosses the boundary “${b.name}”. Is it one?`)
  for (const e of m.entries) { const kinds = new Set(m.threats.filter((t) => t.entry === e.id).map((t) => t.kind)); if (!kinds.size) out.push(`Nobody has thought about “${e.name}” yet.`) }
  for (const a of m.assets) if (a.worth === 3 && m.threats.length && !m.threats.some((t) => t.asset === a.id)) out.push(`“${a.name}” is worth a lot, and no threat is written down for it.`)
  for (const t of m.threats) { if (grade(risk(t)) !== 'low' && t.answer !== 'accept' && !t.measure.trim()) out.push(`“${t.text}” has a ${grade(risk(t))} risk, and no measure.`); if (t.answer === 'accept' && grade(risk(t)) === 'critical') out.push(`You decided to live with “${t.text}”, although the risk is critical. Somebody should sign that.`) }
  return out
}
/** Letters that have not been asked at an entry point. */
export const unasked = (m: ThreatModel, entry: string) => (Object.keys(strideKinds) as Stride[]).filter((k) => !m.threats.some((t) => t.entry === entry && t.kind === k))

const clean = (t: string) => t.replace(/\|/g, '/').replace(/\s+/g, ' ').trim()
/** The report as Markdown, for those who decide and for those who repair. */
export function report(m: ThreatModel, date: string): string {
  const name = (list: { id: string; name: string }[], id: string) => clean(list.find((x) => x.id === id)?.name ?? 'not named'), sorted = [...m.threats].sort((a, b) => residual(b) - residual(a) || risk(b) - risk(a)), open = sorted.filter((t) => t.answer === 'reduce' && !t.done), todo = gaps(m)
  const high = (f: (t: Threat) => number) => m.threats.filter((t) => ['high', 'critical'].includes(grade(f(t)))).length
  return [
    `# Threat model: ${clean(m.name) || 'without a name'}`, `Date: ${date}`, clean(m.about),
    '## In short', `${m.threats.length} threats at ${m.entries.length} entry points. ${high(risk)} of them have a high or critical risk today, and ${high(residual)} would still have one after all measures. ${open.length} measures are still to be carried out.`,
    '## What is worth protecting', m.assets.map((a) => `- ${clean(a.name)} (worth: ${['', 'some', 'much', 'very much'][a.worth]})`).join('\n') || '- nothing named',
    '## Trust boundaries', m.boundaries.map((b) => `- ${clean(b.name)}`).join('\n') || '- none named',
    '## Entry points', m.entries.map((e) => `- ${clean(e.name)}, at: ${name(m.boundaries, e.boundary)}`).join('\n') || '- none named',
    '## Threats, the worst remaining risk first', ['| Threat | Kind | Where | What it hits | Risk today | Answer | Measure | Risk left |', '|---|---|---|---|---|---|---|---|', ...sorted.map((t) => `| ${clean(t.text)} | ${strideKinds[t.kind]} | ${name(m.entries, t.entry)} | ${name(m.assets, t.asset)} | ${risk(t)} (${grade(risk(t))}) | ${answerNames[t.answer]} | ${clean(t.measure) || '-'}${t.answer === 'reduce' ? (t.done ? ' (done)' : ' (open)') : ''} | ${residual(t)} (${grade(residual(t))}) |`)].join('\n'),
    ...(open.length ? ['## To do', open.map((t) => `- [ ] ${clean(t.measure) || 'find a measure'} (against: ${clean(t.text)})`).join('\n')] : []),
    ...(todo.length ? ['## Open questions', todo.map((x) => `- ${x}`).join('\n')] : []),
    '## How to read the numbers', 'Risk is likelihood times harm, each from 1 to 5. Both are opinions of those who made this model. The numbers put threats in an order, and measure nothing.',
  ].filter(Boolean).join('\n\n') + '\n'
}

const text = (x: unknown, most = 300) => typeof x === 'string' && x.length <= most, five = (x: unknown) => typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= 5
/** Accepts only what this workspace could have written itself. */
export function readModel(raw: unknown): ThreatModel | undefined {
  if (typeof raw !== 'object' || raw === null) return
  const m = raw as ThreatModel, lists = [m.assets, m.boundaries, m.entries, m.threats]
  if (!text(m.name) || !text(m.about, 2000) || !lists.every((l) => Array.isArray(l) && l.length <= 200 && l.every((x) => typeof x === 'object' && x !== null && text(x.id, 40)))) return
  if (!m.assets.every((a) => text(a.name) && [1, 2, 3].includes(a.worth)) || !m.boundaries.every((b) => text(b.name)) || !m.entries.every((e) => text(e.name) && text(e.boundary, 40))) return
  if (!m.threats.every((t) => text(t.text) && Object.hasOwn(strideKinds, t.kind) && text(t.entry, 40) && text(t.asset, 40) && five(t.likely) && five(t.harm) && five(t.left) && Object.hasOwn(answerNames, t.answer) && text(t.measure, 600) && typeof t.done === 'boolean')) return
  return { name: m.name, about: m.about, assets: m.assets.map(({ id, name, worth }) => ({ id, name, worth })), boundaries: m.boundaries.map(({ id, name }) => ({ id, name })), entries: m.entries.map(({ id, name, boundary }) => ({ id, name, boundary })), threats: m.threats.map(({ id, text, kind, entry, asset, likely, harm, answer, measure, left, done }) => ({ id, text, kind, entry, asset, likely, harm, answer, measure, left, done })) }
}

type Row = [text: string, kind: Stride, entry: string, asset: string, likely: number, harm: number, answer: Answer, measure: string, left: number]
const example = (name: string, about: string, assets: [string, string, number][], boundaries: [string, string][], entries: [string, string, string][], threats: Row[]): ThreatModel => ({
  name, about, assets: assets.map(([id, n, worth]) => ({ id, name: n, worth })), boundaries: boundaries.map(([id, n]) => ({ id, name: n })), entries: entries.map(([id, n, boundary]) => ({ id, name: n, boundary })),
  threats: threats.map(([t, kind, entry, asset, likely, harm, answer, measure, left], i) => ({ id: `t${i + 1}`, text: t, kind, entry, asset, likely, harm, answer, measure, left, done: false })),
})
/** Three finished models of invented systems, to take apart. */
export const examples: { id: string; title: string; model: ThreatModel }[] = [
  { id: 'lock', title: 'A door lock with an app', model: example('Door lock with an app', 'A lock on a front door, opened by phone over Bluetooth, and from afar through a service of the maker. Invented.', [['a1', 'The door stays closed for strangers', 3], ['a2', 'You can always get in and out', 3], ['a3', 'The record of who came when', 2]], [['b1', 'Street and lock'], ['b2', 'Home and internet'], ['b3', 'App and service of the maker']], [['e1', 'Bluetooth of the lock', 'b1'], ['e2', 'The lock itself, from outside', 'b1'], ['e3', 'Service of the maker', 'b2'], ['e4', 'Sign-in to the app', 'b3'], ['e5', 'Update of the lock', 'b2']], [
    ['Somebody records an opening command, and plays it again later', 'S', 'e1', 'a1', 2, 5, 'reduce', 'Every command contains a question that was never asked before', 1], ['A stolen password opens the door from the other end of the world', 'S', 'e4', 'a1', 4, 5, 'reduce', 'Second factor, and a message on every new device', 1],
    ['Somebody opens the case and reaches the electronics', 'T', 'e2', 'a1', 2, 4, 'reduce', 'Electronics on the inside of the door only', 1], ['The service is down, and nobody gets in', 'D', 'e3', 'a2', 3, 4, 'reduce', 'Bluetooth works without the service, and there is a real key', 1],
    ['The battery is empty', 'D', 'e2', 'a2', 4, 4, 'reduce', 'Warnings four weeks ahead, contacts outside for a spare battery', 1], ['An employee of the maker reads who came home when', 'I', 'e3', 'a3', 2, 3, 'reduce', 'The record is stored in the lock, and encrypted for the owner', 1],
    ['An update without a signature brings a changed program', 'T', 'e5', 'a1', 1, 5, 'reduce', 'Signed updates, checked by the lock', 1], ['After a burglary, nobody can say who opened', 'R', 'e4', 'a3', 2, 3, 'accept', '', 2], ['A guest makes themselves an administrator', 'E', 'e4', 'a1', 2, 4, 'reduce', 'The service checks the role with every request', 1]]) },
  { id: 'shop', title: 'A small web shop', model: example('Web shop of a bakery', 'Customers order bread for the next morning. A program, a database, a payment service of another company. Invented.', [['a1', 'Customer data', 3], ['a2', 'Orders are right', 2], ['a3', 'The shop is open', 2]], [['b1', 'Internet and shop'], ['b2', 'Shop and database'], ['b3', 'Shop and payment service']], [['e1', 'Order form', 'b1'], ['e2', 'Sign-in of the staff', 'b1'], ['e3', 'Questions to the database', 'b2'], ['e4', 'Message “paid”', 'b3']], [
    ['A text in the form changes the question to the database', 'T', 'e3', 'a1', 3, 5, 'reduce', 'Bound parameters everywhere, and an account with few rights', 1], ['Somebody counts up order numbers and reads the orders of others', 'I', 'e1', 'a1', 4, 4, 'reduce', 'Ask with each request whose order it is', 1],
    ['A guessed password of the staff', 'S', 'e2', 'a1', 4, 4, 'reduce', 'Passkeys for the staff', 1], ['A false message says that an order was paid', 'S', 'e4', 'a2', 2, 3, 'reduce', 'Check the signature of the payment service', 1],
    ['Card data are stolen', 'I', 'e1', 'a1', 3, 5, 'avoid', 'The shop never sees card data. The payment service shows its own form', 1], ['A flood of requests on Saturday morning', 'D', 'e1', 'a3', 2, 3, 'share', 'The provider in front of the shop filters it', 1], ['Somebody changes a price, and nobody knows who', 'R', 'e2', 'a2', 2, 2, 'reduce', 'A record of all changes', 1]]) },
  { id: 'sensor', title: 'A temperature sensor in a cold store', model: example('Sensor in a cold store', 'A battery sensor, a gateway, a cloud service, an app. It warns if the store gets warm. Invented.', [['a1', 'The alarm arrives', 3], ['a2', 'The readings are true', 3], ['a3', 'Access to the network of the company', 3]], [['b1', 'Store room and radio'], ['b2', 'Company and internet'], ['b3', 'Factory and customer']], [['e1', 'Radio of the sensor', 'b1'], ['e2', 'Pads on the board', 'b1'], ['e3', 'Gateway', 'b2'], ['e4', 'Update server', 'b2'], ['e5', 'First key from the factory', 'b3']], [
    ['The radio is disturbed, and no reading arrives', 'D', 'e1', 'a1', 3, 5, 'reduce', 'Silence for ten minutes is an alarm too', 1], ['Somebody sends invented readings', 'S', 'e1', 'a2', 2, 5, 'reduce', 'A key of its own for each sensor', 1], ['One key for all sensors is read out of one of them', 'I', 'e5', 'a2', 3, 5, 'reduce', 'Keys are born in a secure element, one for each device', 1],
    ['A changed program is loaded over the pads', 'T', 'e2', 'a2', 2, 4, 'reduce', 'Secure boot, and a locked debug port', 1], ['Through the gateway somebody reaches the office computers', 'E', 'e3', 'a3', 3, 4, 'reduce', 'The gateway gets a zone of its own', 1], ['An old version with a known hole is put back', 'T', 'e4', 'a2', 2, 4, 'reduce', 'A counter that refuses older versions', 1]]) },
]
