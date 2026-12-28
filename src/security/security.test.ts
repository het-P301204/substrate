import { describe, expect, it } from 'vitest'
import { abbreviations, getDevice, getLesson, getTerm, getTopic, lessons, loadLesson, shortFormsIn, type Diagram, type Lesson } from '@/content'
import { sources } from '@/content/sources'
import { crossings } from '@/components/lesson/crossings'
import { readLink } from '@/components/lesson/links'
import { getCase } from '@/devices/device-case-studies'
import { resolves } from '@/engineering/links'
import { experiments, getExperiment } from '@/labs/experiments'
import { ipText, parseCidr, subnet } from '@/lib/ip'
import { search } from '@/lib/search'
import { getVisualization } from '@/visualizations'
import { flawList, incidents, securityAreaIds, securityAreas, securityCases, securityProjects, securityTableList, securityTools, type Incident, type SecurityCase, type SecurityProject } from '.'
import { loadSecurityCase } from './cases'
import { agree, check, digest, open, seal, sign, signer, spoil, stamp } from './crypto'
import { flaws } from './flaws'
import { loadIncident } from './incidents'
import { loadSecurityProject } from './projects'
import { securityReferences } from './references'
import { cisNames, companyRisks, covered, csfNames, DAYS, measureList, treat } from './risks'
import { readKept } from './store'
import { securityTables } from './tables'
import { emptyModel, examples, gaps, grade, readModel, report, residual, risk, unasked } from './threats'
import { securityToolPages } from './toolkit'

const built = (await Promise.all(securityProjects.map((p) => loadSecurityProject(p.id)))) as SecurityProject[]
const alarms = (await Promise.all(incidents.map((p) => loadIncident(p.id)))) as Incident[]
const cases = (await Promise.all(securityCases.map((p) => loadSecurityCase(p.id)))) as SecurityCase[]
const phase10 = [...new Set(securityAreas.flatMap((a) => a.lessons))]
const texts = (await Promise.all(phase10.map((id) => loadLesson(id)))) as Lesson[]
const shown = (x: unknown) => JSON.stringify(x, (k, v) => (['id', 'code', 'output', 'command', 'url', 'to', 'topic', 'topics', 'source', 'references', 'reference', 'language', 'see', 'lab', 'lesson', 'title', 'sample', 'host', 'user'].includes(k) ? undefined : v)).replace(/`[^`]+`/g, '')
const unexplained = (x: unknown) => shortFormsIn(shown(x)).filter((f) => !abbreviations[f]), terms = (x: unknown) => [...JSON.stringify(x).matchAll(/\[\[([a-z][^\]|]*)/g)].map((m) => m[1]), ways = (x: unknown) => [...JSON.stringify(x).matchAll(/\]\((\/[^)\s]+)\)/g)].map((m) => m[1])
const everything = [built, alarms, cases, flaws, securityToolPages, securityTables, texts]
function sound(d: Diagram, name: string) {
  const cells = Object.values(d.nodes).map((n) => `${n[1]} ${n[2]}`); expect(new Set(cells).size, name).toBe(cells.length); expect(Math.max(...Object.values(d.nodes).map((n) => n[1])), name).toBeLessThan(4)
  for (const l of d.links) { const { from, to } = readLink(l); expect(d.nodes[from] && d.nodes[to], `${name}: ${l}`).toBeTruthy() } expect(crossings(d), name).toEqual([])
}
const linked = (x: unknown, name: string) => { for (const t of terms(x)) expect(getTerm(t), `${name}: ${t}`).toBeTruthy(); for (const w of ways(x)) expect(resolves(w), `${name}: ${w}`).toBe(true); expect(unexplained(x), name).toEqual([]) }

describe('areas', () => {
  it('lead to pages that exist, and use every lesson of this phase', () => {
    expect(securityAreas.map((a) => a.id)).toEqual(securityAreaIds); expect(securityAreaIds).toHaveLength(24)
    for (const a of securityAreas) { for (const l of a.lessons) expect(getLesson(l), `${a.id}: ${l}`).toBeTruthy(); for (const t of a.topics) expect(getTopic(t), `${a.id}: ${t}`).toBeTruthy(); for (const x of [...a.practice.map((p) => p.to), ...a.syllabus.flatMap((s) => s.items.map((i) => i[1]))]) expect(resolves(x), `${a.id}: ${x}`).toBe(true); expect(unexplained([a.name, a.question, a.about, a.security, a.practice, a.syllabus.map((s) => [s.name, s.items.map((i) => i[0])])]), a.id).toEqual([]) }
    for (const l of lessons.filter((x) => x.domain === 'security')) expect(phase10, l.id).toContain(l.id)
  })
  it('cover the words of the brief', () => {
    const all = securityAreas.flatMap((a) => a.syllabus.flatMap((s) => s.items.map((i) => i[0]))).join('; ')
    for (const w of ['Non-repudiation', 'Trusted execution environment', 'Hardware Trojans', 'Spectre', 'Meltdown', 'Rowhammer', 'Rollback', 'JTAG', 'LoRaWAN', 'Matter', 'Logic analyser', 'ChaCha20', 'Ed25519', 'Argon2', 'ML-KEM', 'ML-DSA', 'SLH-DSA', 'SELinux', 'BitLocker', 'Kerberos', 'Verified Boot', 'IDS and IPS', 'SQL injection', 'Deserialisation', 'SLSA', 'SBOM', 'Kubernetes', 'EDR', 'SOAR', 'Chain of custody', 'Volatility', 'ISO/IEC 27001', 'PCI DSS', 'MITRE ATT&CK', 'D3FEND', 'Cyber Kill Chain']) expect(all, w).toContain(w)
  })
})
describe('tables, tools, flaws', () => {
  it('compare on the same points', () => { expect(securityTables.map((t) => t.id).sort()).toEqual(securityTableList.map((t) => t.id).sort()); for (const t of securityTables) { for (const r of t.rows) expect(r, `${t.id}: ${r[0]}`).toHaveLength(t.head.length); expect(securityTableList.find((x) => x.id === t.id)!.words, t.id).toBe(t.rows.map((r) => r[0]).join(' ')); expect(t.references.length, t.id).toBeGreaterThan(0); expect(getTopic(t.topic), t.id).toBeTruthy(); linked([t.head, t.rows, t.note], t.id) } })
  it('name the ten risks of 2025 in their order', () => { const t = securityTables.find((x) => x.id === 'owasp-ten')!; expect(t.rows).toHaveLength(10); expect(t.rows.map((r) => r.join(' ')).findIndex((r) => /misconfiguration/i.test(r))).toBe(1); expect(t.rows[2].join(' ')).toMatch(/supply chain/i); expect(t.rows[9].join(' ')).toMatch(/exceptional/i); expect(t.name).toContain('2025') })
  it('say of each tool what it costs, and what it needs before it may be used', () => {
    expect(securityToolPages.map((t) => t.id).sort()).toEqual(securityTools.map((t) => t.id).sort()); expect(securityTools).toHaveLength(46)
    for (const t of securityToolPages) { expect(t.licence.length, t.id).toBeGreaterThan(2); expect(t.licence, t.id).not.toContain('?'); expect(t.workflow.length, t.id).toBeGreaterThanOrEqual(3); for (const k of ['platforms', 'input', 'output', 'example', 'read', 'limits', 'legal'] as const) expect(t[k].length, `${t.id} ${k}`).toBeGreaterThan(6); expect(t.reference.url, t.id).toMatch(/^https:/); expect(getTopic(t.topic), t.id).toBeTruthy(); linked(t, t.id) }
  })
  it('tell each flaw on the same points', () => { expect(flaws.map((f) => f.id)).toEqual(flawList.map((f) => f.id)); for (const f of flaws) { for (const k of ['affected', 'feature', 'weakness', 'boundary', 'impact', 'remains', 'status'] as const) expect(f[k].length, `${f.id} ${k}`).toBeGreaterThan(30); for (const n of f.numbers) expect(n, f.id).toMatch(/^CVE-\d{4}-\d{4,}$/); expect(f.mitigation.length, f.id).toBeGreaterThan(1); expect(f.references.length, f.id).toBeGreaterThan(0); if (f.see) expect(resolves(f.see), f.id).toBe(true); linked(f, f.id) } })
})
describe('projects', () => {
  it('are the twenty-two of the brief and six exercises on hardware', () => { expect(securityProjects).toHaveLength(28); expect(['beginner', 'intermediate', 'advanced'].map((l) => securityProjects.filter((p) => p.level === l).length)).toEqual([6, 12, 10]) })
  it('have everything that a project needs', () => {
    for (const [i, p] of built.entries()) {
      expect(p?.id, securityProjects[i].id).toBe(securityProjects[i].id)
      for (const [k, n] of Object.entries({ prerequisites: 3, setup: 1, requirements: 3, steps: 4, explanation: 2, tests: 3, real: 2, improvements: 3, report: 4, references: 1 })) expect(p[k as 'steps'].length, `${p.id} ${k}`).toBeGreaterThanOrEqual(n)
      for (const s of p.steps) for (const n of s.code?.notes ?? []) expect(n.line, `${p.id}: ${s.title}`).toBeLessThanOrEqual(s.code!.code.split('\n').length)
      sound(p.architecture, p.id); for (const x of p.prerequisites) expect(resolves(x.to), `${p.id}: ${x.to}`).toBe(true); linked(p, p.id)
      for (const t of securityProjects[i].topics) expect(getTopic(t), `${p.id}: ${t}`).toBeTruthy(); expect(resolves(securityProjects[i].see!), p.id).toBe(true)
    }
  })
  it('stay on this computer', () => { for (const p of built) { const code = p.steps.map((s) => s.code?.code ?? '').join('\n'); expect(code, p.id).not.toMatch(/SOCK_RAW|scapy|["']0\.0\.0\.0["']|\b(eval|exec)\(|shell=True/); for (const [u] of code.matchAll(/https?:\/\/[^\s"'<>)]+/g)) expect(u, p.id).toMatch(/127\.0\.0\.1|localhost|example|^https?:\/\/["'{]?|w3\.org/) } })
})
describe('incidents', () => {
  it('mix what matters with an ordinary day, and lead through every phase', () => {
    expect(alarms).toHaveLength(9)
    for (const [n, i] of alarms.entries()) {
      for (const k of ['id', 'title', 'alert', 'severity', 'topic'] as const) expect(i[k], i.id).toBe(incidents[n][k])
      const m = i.events.filter((e) => e.matters).length; expect(m, i.id).toBeGreaterThanOrEqual(5); expect(i.events.length - m, i.id).toBeGreaterThanOrEqual(5); expect(i.events.every((e, k) => !k || e.at >= i.events[k - 1].at), i.id).toBe(true); expect(new Set(i.events.map((e) => e.id)).size, i.id).toBe(i.events.length)
      expect(new Set(i.decisions.map((d) => d.phase)), i.id).toEqual(new Set(['triage', 'containment', 'eradication', 'recovery', 'lessons'])); for (const d of i.decisions) { expect(d.answers.filter((a) => a.right), `${i.id}: ${d.question}`).toHaveLength(1); expect(d.answers.length).toBeGreaterThanOrEqual(3) }
      for (const t of i.techniques) expect(t.id, i.id).toMatch(/^T\d{4}(\.\d{3})?$/); expect(getTopic(i.topic), i.id).toBeTruthy(); linked(i, i.id)
    }
  })
})
describe('case studies', () => {
  it('have layers, borders, threats and advice', () => {
    expect(cases.map((c) => c.id)).toEqual(securityCases.map((c) => c.id))
    for (const [n, c] of cases.entries()) { expect(c.layers.length, c.id).toBeGreaterThanOrEqual(5); expect(c.boundaries.length, c.id).toBeGreaterThanOrEqual(4); expect(c.threats.length, c.id).toBeGreaterThanOrEqual(7); expect(new Set(c.threats.map((t) => t.kind)).size, c.id).toBeGreaterThanOrEqual(4); for (const l of c.layers) if (l.to) expect(resolves(l.to), `${c.id}: ${l.to}`).toBe(true); sound(c.diagram, c.id); linked(c, c.id); const s = securityCases[n]; if (s.device) expect(getDevice(s.device), c.id).toBeTruthy(); if (s.study) expect(getCase(s.study), c.id).toBeTruthy(); for (const t of s.topics) expect(getTopic(t), `${c.id}: ${t}`).toBeTruthy() }
  })
})
describe('threat model', () => {
  it('comes with examples that are complete, and a report that names every threat', () => {
    for (const e of examples) { const m = e.model; expect(readModel(JSON.parse(JSON.stringify(m)))).toEqual(m); expect(gaps(m), e.id).toEqual([]); const text = report(m, '26 December 2026'); for (const t of m.threats) { expect(text).toContain(t.text); expect(residual(t)).toBeLessThanOrEqual(risk(t)); expect(m.entries.some((x) => x.id === t.entry) && m.assets.some((x) => x.id === t.asset), t.text).toBe(true) } expect(text.split('\n').filter((l) => l.startsWith('| ')).every((l) => l.split('|').length === 10)).toBe(true) }
  })
  it('says what is missing, and forgets no letter', () => { expect(gaps(emptyModel)).toHaveLength(3); const m = { ...emptyModel, assets: [{ id: 'a', name: 'x', worth: 3 }], boundaries: [{ id: 'b', name: 'y' }], entries: [{ id: 'e', name: 'z', boundary: 'b' }] }; expect(gaps(m)[0]).toContain('z'); expect(unasked(m, 'e')).toHaveLength(6); expect([1, 6, 12, 20].map(grade)).toEqual(['low', 'medium', 'high', 'critical']) })
  it('accepts nothing strange from a file or from storage', () => { for (const bad of [null, 5, {}, { ...emptyModel, threats: [{ id: 't' }] }, { ...emptyModel, assets: [{ id: 'a', name: 'x', worth: 9 }] }, { ...emptyModel, name: 'x'.repeat(999) }]) expect(readModel(bad)).toBeUndefined(); expect(readKept({ model: 7, watch: { a: ['x'], b: [1, 2] } })).toEqual({ model: emptyModel, watch: { b: [1, 2] } }) })
  it('keeps the table whole when somebody types a line', () => { const m = structuredClone(examples[0].model); m.threats[0].text = 'a | b\nc'; expect(report(m, '')).toContain('| a / b c |') })
})
describe('risk exercise', () => {
  it('can be solved within its days, and not by everything at once', () => {
    expect(measureList.reduce((n, m) => n + m.days, 0)).toBeGreaterThan(DAYS); const ids = measureList.map((m) => m.id); let solved = 0
    for (let n = 0; n < 2 ** ids.length; n++) { const r = treat(ids.filter((_, i) => n & (1 << i))); if (r.days <= DAYS && r.worst < 12) solved++ } expect(solved).toBeGreaterThan(0); expect(treat([]).worst).toBeGreaterThan(12)
  })
  it('never makes a risk larger, and counts a rehearsal only with copies', () => { for (const m of measureList) expect(treat([m.id]).after).toBeLessThanOrEqual(treat([]).after); expect(treat(['restore', 'order']).after).toBe(treat([]).after); expect(treat([], { shop: 'avoid' }).rows.find((r) => r.id === 'shop')!.after).toBe(0); expect(treat(['factor'], { mailbox: 'accept' }).rows.find((r) => r.id === 'mailbox')!.after).toBe(16) })
  it('maps every measure', () => { for (const m of measureList) { expect(csfNames[m.csf], m.id).toBeTruthy(); expect(cisNames[m.cis], m.id).toBeTruthy(); expect(m.sp).toMatch(/^[A-Z]{2}-\d+$/); for (const r of Object.keys(m.helps)) expect(companyRisks.some((x) => x.id === r), `${m.id}: ${r}`).toBe(true) } expect(covered(measureList.map((m) => m.id)).every((f) => f.count > 0)).toBe(true) })
})
describe('cryptography workshop', () => {
  it('agrees with published examples', async () => { expect(await digest('SHA-256', 'abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'); expect(await stamp('what do ya want for nothing?', 'Jefe')).toBe('5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843') })
  it('opens only with the right password and an unchanged box', async () => { const s = await seal('bread', 'yes', 1000), t = await seal('bread', 'yes', 1000); expect(await open(s, 'yes')).toBe('bread'); expect(await open(s, 'no')).toBeUndefined(); expect(await open({ ...s, box: spoil(s.box) }, 'yes')).toBeUndefined(); expect(t.box.join()).not.toBe(s.box.join()); expect(s.box.length).toBe(5 + 16) })
  it('signs, checks and agrees', async () => { const p = await signer(), s = await sign('x', p); expect(p.privateKey.extractable).toBe(false); expect(await check('x', s, p.publicKey)).toBe(true); expect(await check('y', s, p.publicKey)).toBe(false); expect(await check('x', s, (await signer()).publicKey)).toBe(false); const r = await agree(); expect(r.left).toBe(r.right); expect(r.a).not.toBe(r.b) })
})
describe('what was asked for', () => {
  it('has all twenty experiments', () => { const twenty = ['file-hashes', 'encrypt-or-hash', 'inspect-certificate', 'tls-exchange', 'linux-permissions', 'privilege-borders', 'windows-event-log', 'read-a-capture', 'firewall-rules', 'insecure-settings', 'benign-program', 'read-a-firmware', 'model-a-sensor', 'secure-boot', 'siem-alert', 'assessment-steps', 'security-zones', 'cloud-settings', 'dependency-tree', 'incident-timeline']; expect(twenty).toHaveLength(20); for (const id of twenty) expect(getExperiment(id), id).toBeTruthy(); expect(experiments).toHaveLength(123) })
  it('has all drawings', () => { for (const id of ['layers-of-defence', 'cipher-modes', 'sign-and-verify', 'password-cost', 'quantum-threat', 'speculation-trace', 'rowhammer-rows', 'power-trace', 'measured-boot', 'board-explorer', 'device-lifecycle', 'app-sandbox', 'injection-path', 'software-factory', 'kerberos-ticket', 'company-under-attack', 'program-file', 'cloud-duties']) expect(getVisualization(id), id).toBeTruthy() })
  it('connects every new lesson to the rest', () => { for (const t of texts.filter((x) => lessons.find((l) => l.id === x.id)!.domain === 'security')) for (const r of t.related) expect(resolves(r.to), `${t.id}: ${r.to}`).toBe(true) })
})
describe('care', () => {
  it('uses only addresses that are private or kept for examples', () => {
    // 1.3.101.112 is no address, but the number of Ed25519 in certificates.
    const known = /^(1\.3\.101\.112$|128\.0\.0\.0$|8\.8\.8\.8|1\.1\.1\.1|0\.0\.0\.0|255\.|224\.|239\.|127\.|169\.254\.|1\.2\.3\.|2\.5\.|5\.0\.)/, fine = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '100.64.0.0/10', '192.0.2.0/24', '198.51.100.0/24', '203.0.113.0/24', '198.18.0.0/15'].map((x) => { const c = parseCidr(x)!; return subnet(c.ip, c.bits) }), odd = new Set<string>()
    for (const [ip] of JSON.stringify(everything).matchAll(/(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g)) { const c = parseCidr(`${ip}/32`); if (c && !known.test(ip) && !fine.some((n) => c.ip >= n.network && c.ip <= n.broadcast)) odd.add(ipText(c.ip)) }
    expect([...odd]).toEqual([])
  })
  it('shows no key and no token, not even an invented one that looks real', () => { const all = JSON.stringify(everything); for (const r of [/BEGIN [A-Z ]*PRIVATE KEY-----\\n[A-Za-z0-9+/]{20}/, /AKIA[0-9A-Z]{16}/, /ghp_[A-Za-z0-9]{20}/, /xox[bp]-\d/, /sk_live_/, /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/]) expect(all).not.toMatch(r) })
})
it('lists each document once', () => { const all = securityReferences.flatMap((g) => g.items.map((x) => x.source)); for (const id of all) expect(Object.hasOwn(sources, id), id).toBe(true); expect(new Set(all).size).toBe(all.length); expect(unexplained(securityReferences)).toEqual([]) })
describe('search', () => { it.each([['threat model', '/security/threat-model'], ['spectre', '/security/flaws#spectre-bounds'], ['ghidra', '/security/toolkit#ghidra'], ['phishing', '/security/soc/phishing'], ['owasp', '/learn/owasp-top-ten'], ['ml-kem', '/learn/post-quantum-cryptography'], ['secure boot', '/learn/firmware-and-secure-boot']])('finds %s', (q, href) => { expect(search(q).slice(0, 14).map((e) => e.href)).toContain(href) }) })
