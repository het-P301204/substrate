/** A risk exercise about an invented bakery: rate, choose, and see what is left. */
export interface CompanyRisk { id: string; name: string; story: string; likely: number; harm: number }
export const companyRisks: CompanyRisk[] = [
  { id: 'ransom', name: 'Files are encrypted by a stranger', story: 'The office stands still. Orders are taken on paper, for days or for weeks.', likely: 3, harm: 5 },
  { id: 'mailbox', name: 'A mailbox is taken over', story: 'False invoices go to customers in your name.', likely: 4, harm: 4 },
  { id: 'shop', name: 'The web shop has a known hole', story: 'Names and addresses of customers are copied.', likely: 3, harm: 4 },
  { id: 'laptop', name: 'A laptop is lost', story: 'Wages and contracts were on it.', likely: 4, harm: 3 },
  { id: 'oven', name: 'The oven control is reached from outside', story: 'Baking stops. In the worst case something gets too hot.', likely: 2, harm: 5 },
  { id: 'supplier', name: 'The IT company is broken into', story: 'It has keys to your systems.', likely: 2, harm: 5 },
  { id: 'fire', name: 'Fire in the server cupboard', story: 'All machines at once, and the drive with the copies next to them.', likely: 1, harm: 5 },
  { id: 'leaver', name: 'Somebody leaves, and the account stays', story: 'It still opens the shared folder a year later.', likely: 4, harm: 2 },
]
export interface Measure { id: string; name: string; days: number; /** Steps by which it lowers likelihood and harm. */ helps: Record<string, [likely: number, harm: number]>; csf: string; cis: string; sp: string; why: string }
/** Where each measure belongs in three frameworks. The assignment is ours, made with the texts of the frameworks. One measure usually fits several entries. */
export const measureList: Measure[] = [
  { id: 'factor', name: 'Second factor for every sign-in from outside', days: 3, helps: { mailbox: [3, 0], ransom: [1, 0], supplier: [1, 0], leaver: [1, 0] }, csf: 'PR.AA', cis: '6', sp: 'IA-2', why: 'A stolen password alone no longer opens anything.' },
  { id: 'copies', name: 'Copies in another place that nobody can delete', days: 5, helps: { ransom: [0, 3], fire: [0, 3] }, csf: 'PR.DS', cis: '11', sp: 'CP-9', why: 'It prevents nothing. It decides whether you are open again on Monday.' },
  { id: 'restore', name: 'Restore something from the copies, twice a year', days: 1, helps: { ransom: [0, 1], fire: [0, 1] }, csf: 'PR.DS', cis: '11', sp: 'CP-4', why: 'A copy that was never restored is a hope. Alone, without copies, it does nothing.' },
  { id: 'updates', name: 'Updates within two weeks, known holes at once', days: 6, helps: { shop: [2, 0], ransom: [1, 0], laptop: [0, 0] }, csf: 'PR.PS', cis: '7', sp: 'SI-2', why: 'Most holes that are used were known, and had a repair.' },
  { id: 'crypt', name: 'Encrypted drives in all laptops', days: 2, helps: { laptop: [0, 2] }, csf: 'PR.DS', cis: '3', sp: 'SC-28', why: 'The laptop is still gone. The wages are not.' },
  { id: 'zones', name: 'Ovens and cameras in a network of their own', days: 4, helps: { oven: [1, 1], ransom: [0, 1] }, csf: 'PR.IR', cis: '12', sp: 'SC-7', why: 'Trouble in one room stays in one room.' },
  { id: 'leave', name: 'A list for the last day of somebody', days: 1, helps: { leaver: [3, 0] }, csf: 'PR.AA', cis: '5', sp: 'AC-2', why: 'Half an hour of work each time, if there is a list.' },
  { id: 'people', name: 'Practise, and thank those who report', days: 3, helps: { mailbox: [1, 0], ransom: [1, 0] }, csf: 'PR.AT', cis: '14', sp: 'AT-2', why: 'People who may report without shame are the fastest alarm.' },
  { id: 'watch', name: 'Collect logs, and look at five alarms', days: 6, helps: { mailbox: [0, 1], ransom: [0, 1], supplier: [0, 1], shop: [0, 1] }, csf: 'DE.CM', cis: '8', sp: 'AU-6', why: 'It shortens the time in which nobody knows.' },
  { id: 'contract', name: 'Rules for the IT company: own accounts, a record, a telephone number', days: 2, helps: { supplier: [0, 2] }, csf: 'GV.SC', cis: '15', sp: 'SR-3', why: 'You cannot look into their house. You can decide how far they reach into yours.' },
  { id: 'plan', name: 'A plan for the first hour, on paper', days: 2, helps: { ransom: [0, 1], mailbox: [0, 1], shop: [0, 1] }, csf: 'RS.MA', cis: '17', sp: 'IR-8', why: 'Who calls whom, who may switch something off, and where is the list if no computer works?' },
  { id: 'order', name: 'A written order in which systems come back', days: 1, helps: { ransom: [0, 1], fire: [0, 1] }, csf: 'RC.RP', cis: '11', sp: 'CP-10', why: 'Directory first, then orders and tills. Decided in peace, and not at four in the morning. Without copies there is nothing to bring back.' },
  { id: 'list', name: 'A list of all devices and programs', days: 2, helps: {}, csf: 'ID.AM', cis: '1', sp: 'CM-8', why: 'It lowers no risk by itself. Without it you do not know what to update, encrypt or watch.' },
]
export const DAYS = 20
export type Handling = 'reduce' | 'share' | 'avoid' | 'accept'
/** What an insurance or a contract takes over: some of the harm, never the likelihood. Avoiding means giving the thing up. */
export function treat(chosen: string[], handling: Record<string, Handling> = {}, rated: Record<string, [number, number]> = {}) {
  // A rehearsal and an order need copies.
  const works = measureList.filter((m) => chosen.includes(m.id) && (!['restore', 'order'].includes(m.id) || chosen.includes('copies')))
  const rows = companyRisks.map((r) => {
    const [likely, harm] = rated[r.id] ?? [r.likely, r.harm], how = handling[r.id] ?? 'reduce', before = likely * harm
    let l = likely, h = harm
    if (how !== 'accept') for (const m of works) { const x = m.helps[r.id]; if (x) { l -= x[0]; h -= x[1] } }
    if (how === 'share') h -= 1
    l = Math.max(1, l); h = Math.max(1, h)
    return { ...r, likely, harm, how, before, l, h, after: how === 'avoid' ? 0 : l * h, by: how === 'accept' ? [] : works.filter((m) => m.helps[r.id]?.some((x) => x > 0)).map((m) => m.name) }
  })
  const days = measureList.filter((m) => chosen.includes(m.id)).reduce((n, m) => n + m.days, 0)
  return { rows, days, before: rows.reduce((n, r) => n + r.before, 0), after: rows.reduce((n, r) => n + r.after, 0), worst: Math.max(...rows.map((r) => r.after)) }
}
export const csfFunctions = { GV: 'Govern', ID: 'Identify', PR: 'Protect', DE: 'Detect', RS: 'Respond', RC: 'Recover' } as const
export const csfNames: Record<string, string> = { 'PR.AA': 'Identity management, authentication and access control', 'PR.DS': 'Data security', 'RC.RP': 'Incident recovery plan execution', 'PR.PS': 'Platform security', 'PR.IR': 'Technology infrastructure resilience', 'PR.AT': 'Awareness and training', 'DE.CM': 'Continuous monitoring', 'GV.SC': 'Cybersecurity supply chain risk management', 'RS.MA': 'Incident management', 'ID.AM': 'Asset management' }
export const cisNames: Record<string, string> = { 1: 'Inventory and control of enterprise assets', 3: 'Data protection', 5: 'Account management', 6: 'Access control management', 7: 'Continuous vulnerability management', 8: 'Audit log management', 11: 'Data recovery', 12: 'Network infrastructure management', 14: 'Security awareness and skills training', 15: 'Service provider management', 17: 'Incident response management' }
/** Which functions of the framework have at least one measure. */
export const covered = (chosen: string[]) => (Object.keys(csfFunctions) as (keyof typeof csfFunctions)[]).map((f) => ({ id: f, name: csfFunctions[f], count: measureList.filter((m) => chosen.includes(m.id) && m.csf.startsWith(f)).length }))
