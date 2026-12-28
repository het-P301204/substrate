/** Whom to believe: certificates, borders in a drawing, an order with a scope, and packages of strangers. */

/* ---- Certificates ---- */
export interface Certificate { id: string; subject: string; names: string[]; issuer: string; from: string; to: string; key: string; signed: string; authority: boolean }
export const TODAY = '2026-12-26', SITE = 'shop.example.com'
export const TRUSTED = 'Example Trust CA 2'
export const certificates: Certificate[] = [
  { id: 'a', subject: SITE, names: [SITE, 'www.shop.example.com'], issuer: TRUSTED, from: '2026-11-20', to: '2027-02-18', key: 'EC, P-256', signed: 'ECDSA with SHA-256', authority: false },
  { id: 'b', subject: SITE, names: [SITE], issuer: TRUSTED, from: '2026-08-15', to: '2026-11-13', key: 'EC, P-256', signed: 'ECDSA with SHA-256', authority: false },
  { id: 'c', subject: 'www.example.org', names: ['www.example.org', 'example.org'], issuer: TRUSTED, from: '2026-12-01', to: '2027-03-01', key: 'RSA, 2,048 bits', signed: 'RSA with SHA-256', authority: false },
  { id: 'd', subject: SITE, names: [SITE], issuer: SITE, from: '2026-01-01', to: '2036-01-01', key: 'RSA, 2,048 bits', signed: 'RSA with SHA-256', authority: true },
  { id: 'e', subject: SITE, names: [SITE], issuer: TRUSTED, from: '2026-12-10', to: '2027-03-10', key: 'RSA, 1,024 bits', signed: 'RSA with SHA-1', authority: false },
]
export type Verdict = 'fine' | 'expired' | 'name' | 'issuer' | 'weak'
export const verdicts: Record<Verdict, string> = { fine: 'In order', expired: 'Out of date', name: 'For another name', issuer: 'Signed by nobody we trust', weak: 'Key or signature too weak' }
export function checks(c: Certificate, site = SITE, today = TODAY): { id: Verdict; name: string; ok: boolean; text: string }[] {
  const bits = Number(/([\d,]+) bits/.exec(c.key)?.[1].replace(',', '') ?? 256), rsa = c.key.startsWith('RSA')
  return [
    { id: 'name', name: 'Is it for this website?', ok: c.names.includes(site), text: `Names in it: ${c.names.join(', ')}. You opened ${site}.` },
    { id: 'expired', name: 'Is it valid today?', ok: c.from <= today && today <= c.to, text: `From ${c.from} to ${c.to}. Today is ${today}.` },
    { id: 'issuer', name: 'Who vouches for it?', ok: c.issuer === TRUSTED, text: c.issuer === c.subject ? 'It is signed with its own key. Anybody can make one like it.' : `Signed by ${c.issuer}, which is on the list of this browser.` },
    { id: 'weak', name: 'Are key and signature strong enough?', ok: (!rsa || bits >= 2048) && !c.signed.includes('SHA-1'), text: `${c.key}, ${c.signed}.` },
  ]
}
export const judge = (c: Certificate): Verdict => checks(c).find((x) => !x.ok)?.id ?? 'fine'
export const daysLeft = (c: Certificate) => Math.round((Date.parse(c.to) - Date.parse(TODAY)) / 864e5)

/* ---- Threats to a sensor ---- */
export const links = [
  { id: 'air', name: 'Sensor to gateway, by radio', border: true, why: 'Everybody on the street is within reach of the radio.' },
  { id: 'line', name: 'Gateway to cloud, over the internet', border: true, why: 'It leaves your house, and passes networks of others.' },
  { id: 'app', name: 'App to cloud', border: true, why: 'The phone is not yours. Somebody could write a program that only looks like the app.' },
  { id: 'inside', name: 'Service to database, inside the cloud account', border: false, why: 'Both run with the same rights, in the same place. A line drawn here would hide the real ones. In a larger system it may become one.' },
] as const
export type Stride = 'S' | 'T' | 'R' | 'I' | 'D' | 'E'
export const stride: Record<Stride, string> = { S: 'Spoofing: pretending to be somebody', T: 'Tampering: changing something', R: 'Repudiation: nobody can prove it', I: 'Information disclosure: a secret gets out', D: 'Denial of service: it no longer works', E: 'Elevation of privilege: more rights than intended' }
export const sensorThreats: { id: string; text: string; kind: Stride; risk: number }[] = [
  { id: 'fake', text: 'Somebody sends invented temperatures in the name of the sensor', kind: 'S', risk: 12 },
  { id: 'image', text: 'A changed program is put onto the sensor', kind: 'T', risk: 15 },
  { id: 'listen', text: 'A neighbour records the readings, and learns when nobody is at home', kind: 'I', risk: 9 },
  { id: 'jam', text: 'The radio is disturbed, and the freezer warms up unnoticed', kind: 'D', risk: 8 },
  { id: 'other', text: 'One customer changes the settings of another by counting up a number, because the cloud never checks the rights', kind: 'E', risk: 20 },
  { id: 'deny', text: 'The limit was changed, and nobody knows by whom', kind: 'R', risk: 6 },
]
export const measures: { id: string; name: string; cost: number; helps: Partial<Record<string, number>> }[] = [
  { id: 'identity', name: 'A key of its own in each sensor', cost: 2, helps: { fake: 0.2, listen: 0.8 } },
  { id: 'encrypt', name: 'Encryption on every way', cost: 1, helps: { listen: 0.2, fake: 0.6 } },
  { id: 'signed', name: 'Signed updates, checked at the start', cost: 2, helps: { image: 0.2 } },
  { id: 'owner', name: 'The cloud asks for each request: whose data is it?', cost: 1, helps: { other: 0.1 } },
  { id: 'alive', name: 'An alarm if no reading arrives', cost: 1, helps: { jam: 0.3 } },
  { id: 'record', name: 'A record of who changed what', cost: 1, helps: { deny: 0.2, other: 0.9 } },
  { id: 'hidden', name: 'Give the Wi-Fi a hidden name', cost: 1, helps: {} },
  { id: 'casing', name: 'A sealed case', cost: 1, helps: { image: 0.8 } },
]
export const BUDGET = 6
export function modelled(chosen: string[]) {
  const left = sensorThreats.map((t) => ({ ...t, left: Math.round(measures.filter((m) => chosen.includes(m.id)).reduce((r, m) => r * (m.helps[t.id] ?? 1), t.risk) * 10) / 10 }))
  const cost = measures.filter((m) => chosen.includes(m.id)).reduce((n, m) => n + m.cost, 0)
  return { left, cost, sum: Math.round(left.reduce((n, t) => n + t.left, 0) * 10) / 10, before: sensorThreats.reduce((n, t) => n + t.risk, 0), worst: Math.max(...left.map((t) => t.left)) }
}

/* ---- An assessment, in order ---- */
export const assessment: { id: string; name: string; does: string; early: string }[] = [
  { id: 'permit', name: 'Permission in writing', does: 'Signed by somebody who may decide, with dates and an emergency number.', early: 'Not yet. Nobody has allowed you anything, and what you plan would be an attack.' },
  { id: 'scope', name: 'Scope and rules', does: 'Which systems, which not, at what times, and what is never done.', early: 'First comes the permission. Then the two of you write down what it covers.' },
  { id: 'inventory', name: 'List of systems', does: 'What is there, who owns it, how important is it?', early: 'You need to know what belongs to the order before you list it.' },
  { id: 'model', name: 'Threat model', does: 'What would hurt this company most? That decides where you look first.', early: 'First you have to know what there is.' },
  { id: 'recon', name: 'Reconnaissance', does: 'What can be learned within the scope: names, versions, services.', early: 'Without a threat model you would collect everything, and look at nothing.' },
  { id: 'find', name: 'Look for weaknesses', does: 'Tools give hints. Reading and thinking find the rest.', early: 'You do not know yet what runs there.' },
  { id: 'validate', name: 'Check each finding', does: 'Is it real? Prove it with the smallest possible step, and touch no data of customers.', early: 'There is nothing to check yet.' },
  { id: 'risk', name: 'Rate the risk', does: 'How likely, how bad, for this company? The number of a tool is only a start.', early: 'Rate what you have checked, and not what a tool suspects.' },
  { id: 'advise', name: 'Recommend repairs', does: 'What to do, by whom, how much work, and what helps until then.', early: 'First you must know which findings matter most.' },
  { id: 'retest', name: 'Test the repairs', does: 'The same test again. Is it gone, and did nothing else break?', early: 'Nothing has been repaired yet.' },
  { id: 'report', name: 'Final report', does: 'For those who decide, one page. For those who repair, everything they need.', early: 'The report also says which repairs worked, so it comes last. Urgent findings are told at once, by telephone.' },
]
export function ordered(order: string[]) {
  const wrong = order.findIndex((id, i) => id !== assessment[i].id)
  return { wrong, next: assessment[order.length]?.id, done: wrong < 0 && order.length === assessment.length, why: wrong < 0 ? '' : assessment.find((a) => a.id === order[wrong])!.early }
}
export const RANGE = '198.51.100.0/28'
export const targets: { id: string; name: string; inside: boolean; why: string }[] = [
  { id: 't1', name: '198.51.100.5, the web shop', inside: true, why: 'Within the range, and named in the order.' },
  { id: 't2', name: '198.51.100.14, the VPN gateway', inside: true, why: 'A /28 has 16 addresses, from .0 to .15. This one is inside.' },
  { id: 't3', name: '198.51.100.20, a server that also answers', inside: false, why: 'The range ends at .15. This machine belongs to somebody else.' },
  { id: 't4', name: 'pay.example.net, the payment service of the shop', inside: false, why: 'The client uses it, and does not own it. Only its owner can allow a test.' },
  { id: 't5', name: 'The oven control, excluded in the rules', inside: false, why: 'It is written in the order: the oven control is left alone. A scan could stop an old controller.' },
]

/* ---- Packages ---- */
export interface Pack { id: string; version: string; by?: string; needs: string[]; about: string; trouble?: 'old' | 'name' | 'internal'; fixed?: string }
/** All names are invented. */
export const packs: Pack[] = [
  { id: 'web-kit', version: '4.2.0', needs: ['router-lite', 'cookie-box', 'log-line'], about: 'The framework of the shop. Eleven maintainers.' },
  { id: 'northwind-labels', version: '99.0.1', needs: ['string-fold'], about: 'The label library of the bakery itself. It should be version 1.4.0, from the company’s own registry.', trouble: 'internal', fixed: '1.4.0' },
  { id: 'router-lite', version: '2.8.1', by: 'web-kit', needs: ['path-parts'], about: 'Decides which address belongs to which page.' },
  { id: 'cookie-box', version: '1.1.4', by: 'web-kit', needs: ['string-fold'], about: 'Reads and writes cookies.' },
  { id: 'log-line', version: '3.0.2', by: 'web-kit', needs: ['colour-text', 'date-short'], about: 'Writes log entries.' },
  { id: 'path-parts', version: '0.9.7', by: 'router-lite', needs: [], about: 'Splits an address into its parts. A known flaw is listed for all versions before 0.9.9.', trouble: 'old', fixed: '0.9.9' },
  { id: 'string-fold', version: '2.2.0', by: 'cookie-box', needs: [], about: 'Makes texts comparable.' },
  { id: 'colour-text', version: '5.0.0', by: 'log-line', needs: [], about: 'Colours for the terminal.' },
  { id: 'date-short', version: '1.6.3', by: 'log-line', needs: ['time-zones'], about: 'Writes dates.' },
  { id: 'time-zones', version: '2026.2', by: 'date-short', needs: ['requets'], about: 'A table of time zones.' },
  { id: 'requets', version: '1.0.0', by: 'time-zones', needs: [], about: 'Uploaded nine days ago by an account that has nothing else. It runs a script while it is being installed.', trouble: 'name' },
]
export const wellKnown = ['requests', 'web-kit', 'string-fold', 'colour-text', 'date-short', 'cookie-box']
/** How many letters must be changed, added or dropped to get from one word to the other. Swapping two neighbours counts once. */
export function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1) }
  return d[a.length][b.length]
}
export const lookalike = (id: string) => wellKnown.find((w) => w !== id && distance(w, id) <= 1)
export interface TreeSetup { old: 'leave' | 'update'; name: 'leave' | 'remove'; internal: 'leave' | 'own'; lock: boolean }
export function tree(v: TreeSetup) {
  const list = packs.filter((p) => !(v.name === 'remove' && p.id === 'requets')).map((p) => ({ ...p, version: (p.trouble === 'old' && v.old === 'update') || (p.trouble === 'internal' && v.internal === 'own') ? p.fixed! : p.version, trouble: (p.trouble === 'old' && v.old === 'update') || (p.trouble === 'internal' && v.internal === 'own') ? undefined : p.trouble }))
  return { list, open: list.filter((p) => p.trouble).map((p) => p.id), direct: 2 }
}
