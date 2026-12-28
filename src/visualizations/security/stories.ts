import { sha256 } from '@/labs/hardware-security/crypto'
import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type Frame, type SystemPlan, type Visualization } from '../types'

type P = Record<string, unknown>
const yes = (x: unknown) => x === true

/* ---- Layers of defence ---- */
const layersPlan: SystemPlan = {
  groups: [{ name: 'Outside', box: [12, 40, 160, 120] }, { name: 'The bakery', box: [186, 40, 700, 290] }],
  nodes: [
    { id: 'stranger', name: 'Stranger', at: [92, 108], size: [130, 60], tone: 'rose' }, { id: 'filter', name: 'Mail filter', at: [266, 108], size: [136, 60], tone: 'mint' }, { id: 'person', name: 'Somebody at work', at: [438, 108], size: [140, 60], tone: 'violet' }, { id: 'factor', name: 'Second factor', at: [614, 108], size: [140, 60], tone: 'mint' }, { id: 'account', name: 'Account', at: [796, 108], size: [140, 60], tone: 'cyan' },
    { id: 'rights', name: 'Few rights', at: [796, 262], size: [140, 60], tone: 'mint' }, { id: 'data', name: 'Customer data', at: [614, 262], size: [140, 60], tone: 'amber' }, { id: 'watch', name: 'Watchers', at: [438, 262], size: [140, 60], tone: 'mint' }, { id: 'copies', name: 'Copies elsewhere', at: [266, 262], size: [136, 60], tone: 'mint' },
  ],
  connections: [{ from: 'stranger', to: 'filter' }, { from: 'filter', to: 'person' }, { from: 'person', to: 'factor' }, { from: 'factor', to: 'account' }, { from: 'account', to: 'rights' }, { from: 'rights', to: 'data' }, { from: 'watch', to: 'data' }, { from: 'copies', to: 'data', path: 'M266 292L266 314L614 314L614 292' }],
}
export type Try = 'mass' | 'made' | 'session'
export interface Layers { filter: boolean; factor: boolean; rights: boolean; watch: boolean; copies: boolean }
/** How far one attempt gets. Each layer has something that it does not notice. */
export function attempt(kind: Try, l: Layers): { frames: Frame<SystemState>[]; end: 'stopped' | 'limited' | 'noticed' | 'lost' } {
  const off = [...(['filter', 'factor', 'rights', 'watch', 'copies'] as const)].filter((k) => !l[k]), m: Moment[] = [{ text: kind === 'mass' ? 'The same clumsy mail goes to a million people. One of them works at the bakery.' : kind === 'made' ? 'Somebody has taken an afternoon for this mail. It names a real supplier, and links to a sign-in page that looks right.' : 'A program on a private computer has copied an open session: the proof that somebody has already signed in.', at: ['stranger'], off }]
  const done = (end: 'stopped' | 'limited' | 'noticed' | 'lost') => ({ frames: tell(m), end })
  if (kind !== 'session') {
    if (l.filter && kind === 'mass') { m.push({ text: 'The filter has seen this mail ten thousand times today. It never arrives.', flows: ['rose stranger>xfilter: mail'], values: { filter: 'refused' } }); return done('stopped') }
    m.push({ text: l.filter ? 'The filter knows bad mails by their likeness to others. There is no other like this one, and it lets it through.' : 'Nobody looks at the mail before it arrives.', flows: ['rose stranger>filter: mail', 'rose filter>person: mail'], values: { filter: l.filter ? 'did not notice' : undefined, person: 'reads it' } })
    m.push({ text: 'Forty people get a mail like this. Thirty-nine think twice. One is in a hurry, and types the password into the false page.', at: ['person'], values: { person: 'gave the password' } })
    if (l.factor) { m.push({ text: 'The stranger has the password. The sign-in now asks for a key that is bound to this person’s device, and to the genuine address. The stranger has neither.', flows: ['rose person>xfactor: password'], values: { factor: 'refused' } }); return done('stopped') }
    m.push({ text: 'The password is enough. The stranger signs in like the owner.', flows: ['rose person>factor: password', 'rose factor>account: open'], values: { account: 'taken over' } })
  } else m.push({ text: `An open session needs no password and no second factor. Both were asked for when it began. ${l.filter || l.factor ? 'The first layers were never on this way.' : ''}`.trim(), flows: ['rose factor>account: session'], values: { account: 'taken over', ...(l.factor ? { factor: 'not asked again' } : {}) } })
  if (l.rights) {
    m.push({ text: 'This account belongs to somebody at the counter. It may see the orders of its own shop, and nothing else.', flows: ['rose account>rights: open all?', 'amber rights>data: one shop'], values: { rights: 'most refused', data: 'one shop of two' } })
  } else m.push({ text: 'Years ago somebody gave every account every right, because it was simpler. The whole list of customers lies open.', flows: ['rose account>rights: open all?', 'rose rights>data: all'], values: { data: 'all of it' } })
  if (l.watch) { m.push({ text: 'A sign-in from a new device, and then hundreds of records in a minute. A rule notices it, and somebody ends the session.', flows: ['mint watch>data: who is this?'], values: { watch: 'alarm', account: 'closed' } }); return done(l.rights ? 'limited' : 'noticed') }
  m.push({ text: `Nobody notices. After two weeks the stranger deletes what is there. ${l.copies ? 'The copies lie out of reach, and the bakery works again on the next day. What was read stays read.' : 'There are no copies.'}`, flows: l.copies ? ['mint copies>data: restore'] : [], at: l.copies ? undefined : ['data'], values: { data: l.copies ? 'back, but known to others' : 'gone', copies: l.copies ? 'complete' : undefined } })
  return done(l.rights && l.copies ? 'limited' : 'lost')
}
const layersOfDefence = define<SystemState>({
  id: 'layers-of-defence', size: [900, 350], Scene: systemScene(layersPlan),
  look: 'A stranger on the left, customer data at the bottom, and five protections on the way. The green boxes can be taken away.',
  together: 'Every protection has something that it does not notice. The filter knows only what others have seen, the second factor does nothing about an open session, few rights do not help the one shop that may be seen. Behind each other, they leave little over.',
  change: ['Take away one layer, and send the same mail again.', 'Steal a session. Which layers were never on this way?', 'Take away the watchers. The loss is no larger at first, only longer.'],
  limits: 'An invented company with three kinds of attempts. Real attempts have many more ways, and real protections work sometimes and not always. That is one more reason for several of them.',
  parameters: [{ key: 'kind', name: 'What the stranger tries', type: 'choice', value: 'made', options: [['mass', 'A mass mail'], ['made', 'A well-made mail'], ['session', 'A stolen session']] }, { key: 'filter', name: 'Mail filter', type: 'switch', value: true }, { key: 'factor', name: 'Second factor', type: 'switch', value: true }, { key: 'rights', name: 'Few rights', type: 'switch', value: true }, { key: 'watch', name: 'Watchers', type: 'switch', value: true }, { key: 'copies', name: 'Copies elsewhere', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => attempt(p.kind as Try, p as unknown as Layers).frames, pace: 3000 },
  readings: (_, p) => [['It ends', { stopped: 'at the door', limited: 'with a small loss', noticed: 'noticed, with a large loss', lost: 'with everything open' }[attempt(p.kind as Try, p as unknown as Layers).end]]],
  legend: [{ tone: 'rose', mark: 'dot', text: 'The attempt' }, { tone: 'mint', mark: 'dot', text: 'A protection that works' }, { tone: 'amber', mark: 'dot', text: 'What still gets through' }],
  components: [
    { id: 'stranger', name: 'Stranger', purpose: 'Wants something that can be sold.', how: 'For most of them it is a business. If one way costs too much, they take another company.', topic: 'threat-intelligence' },
    { id: 'filter', name: 'Mail filter', purpose: 'Sorts out what is known to be bad.', how: 'It compares sender, links and attachments with what others have reported.', fails: 'A mail that is written for one company looks like any other mail.', topic: 'enterprise-security' },
    { id: 'person', name: 'Somebody at work', purpose: 'Bakes, sells, writes invoices.', how: 'People notice a lot, if they may report it without being laughed at. They cannot notice everything, every day.', security: 'A system that breaks because one person clicked was badly built. The person is not the weak point.', topic: 'cybersecurity-basics' },
    { id: 'factor', name: 'Second factor', purpose: 'A password alone is not enough.', how: 'The best kind is a passkey. It answers only to the genuine address, so a false page gets nothing.', term: 'multi-factor', topic: 'enterprise-security' },
    { id: 'account', name: 'Account', purpose: 'Stands for a person inside the system.', how: 'After signing in, the browser holds a session, a proof that is shown with every request.', topic: 'application-security' },
    { id: 'rights', name: 'Few rights', purpose: 'Decides how bad it gets.', how: 'Every account may do what its work needs. This is called least privilege.', term: 'least-privilege', topic: 'cybersecurity-basics' },
    { id: 'data', name: 'Customer data', purpose: 'What this is all about.', how: 'Data that was never collected cannot be stolen.', topic: 'risk-governance' },
    { id: 'watch', name: 'Watchers', purpose: 'Notice what got through.', how: 'They collect logs, and look for what is unusual.', term: 'siem', topic: 'security-operations' },
    { id: 'copies', name: 'Copies elsewhere', purpose: 'Make sure that a bad day is not the last one.', how: 'They lie where no account of the bakery can delete them.', topic: 'incident-response' },
  ],
  steps: [
    { title: 'Stopped at the third layer', text: 'A well-made mail passes the filter, and it passes one person of forty. The second factor stops it.', frames: [0, -1] },
    { title: 'Without the second factor', text: 'The same mail. Now it depends on what this account may do, and on whether somebody notices.', set: { factor: false }, frames: [0, -1] },
    { title: 'Another way round', text: 'A stolen session comes in behind the first three layers. It is the reason why the last ones exist.', set: { kind: 'session' }, frames: [0, -1] },
    { title: 'Only a wall', text: 'With a filter and nothing behind it, one good mail is enough.', set: { factor: false, rights: false, watch: false, copies: false }, frames: [0, -1], offer: ['kind', 'factor', 'rights', 'watch', 'copies'] },
  ],
})

/* ---- Sign and check ---- */
const signPlan: SystemPlan = {
  groups: [{ name: 'You', box: [12, 14, 850, 158] }, { name: 'Elsewhere', box: [12, 200, 850, 158] }],
  nodes: [
    { id: 'file', name: 'Your file', at: [106, 100], size: [140, 60], tone: 'cyan' }, { id: 'print', name: 'Fingerprint', at: [316, 100], size: [140, 60], tone: 'violet' }, { id: 'secret', name: 'Your private key', at: [758, 100], size: [150, 60], tone: 'amber' }, { id: 'sign', name: 'Signature', at: [534, 100], size: [140, 60], tone: 'mint' },
    { id: 'copy', name: 'The file they got', at: [106, 288], size: [140, 60], tone: 'cyan' }, { id: 'again', name: 'Fingerprint, again', at: [316, 288], size: [140, 60], tone: 'violet' }, { id: 'check', name: 'Check', at: [534, 288], size: [140, 60], tone: 'mint' }, { id: 'public', name: 'Public key', at: [758, 288], size: [150, 60], tone: 'amber' },
  ],
  connections: [{ from: 'file', to: 'print' }, { from: 'print', to: 'sign' }, { from: 'secret', to: 'sign' }, { from: 'file', to: 'copy' }, { from: 'copy', to: 'again' }, { from: 'again', to: 'check' }, { from: 'sign', to: 'check' }, { from: 'public', to: 'check' }],
}
export type Swap = 'none' | 'file' | 'signer' | 'key'
export function signing(swap: Swap): Frame<SystemState>[] {
  const text = 'Bread is ready at 7', got = swap === 'file' ? 'Bread is ready at 9' : text, a = sha256(text).slice(0, 8), b = sha256(got).slice(0, 8), other = swap === 'signer' || swap === 'key'
  return tell([
    { text: `${other ? 'A stranger writes' : 'You write'} a file. Anybody may read it. The question is only whether it can be believed.`, at: ['file'], values: { file: '“ready at 7”', print: undefined, sign: undefined } },
    { text: 'First a fingerprint. Signing a whole film would take long. Signing its fingerprint is just as good.', flows: ['violet file>print: hash'], values: { print: a } },
    { text: other ? 'The stranger does not have your private key. So a key of their own has to do.' : 'The private key turns the fingerprint into a signature. Only its owner can do that.', flows: ['amber secret>sign: key', 'violet print>sign: fingerprint'], values: { sign: other ? 'by a stranger' : 'by you', secret: other ? 'the stranger’s key' : 'never leaves you' } },
    { text: swap === 'file' ? 'File and signature travel together, over a way that nobody has to trust. On the way somebody changes one digit.' : 'File and signature travel together, over a way that nobody has to trust.', flows: [`${swap === 'file' ? 'rose' : 'cyan'} file>copy: file`, 'mint sign>check: signature'], values: { copy: `“${got.slice(9)}”` } },
    { text: 'The other side calculates the fingerprint again, from the file that arrived.', flows: ['violet copy>again: hash'], values: { again: b } },
    swap === 'none' ? { text: 'With the public key it checks: does this signature belong to this fingerprint? Yes. So the file is unchanged, and it was signed with your private key.', flows: ['amber public>check: key', 'violet again>check: fingerprint'], values: { check: 'fits', public: 'yours' } }
      : swap === 'file' ? { text: `The fingerprint is ${b} now, and the signature was made for ${a}. It does not fit. One digit was enough.`, flows: ['amber public>check: key', 'rose again>xcheck: fingerprint'], values: { check: 'does not fit', public: 'yours' } }
        : swap === 'signer' ? { text: 'They check with your public key. The signature was made with another private key, and does not fit.', flows: ['rose public>xcheck: key', 'violet again>check: fingerprint'], values: { check: 'does not fit', public: 'yours' } }
          : { text: 'The stranger has also sent a public key, and said that it is yours. With that one everything fits. The mathematics is right, and the conclusion is wrong.', flows: ['rose public>check: key', 'violet again>check: fingerprint'], values: { check: 'fits, wrongly', public: 'the stranger’s' } },
    { text: swap === 'key' ? 'A signature proves which key was used. Whose key it is must be known from somewhere else: from a certificate, from the factory, or from a voice on the telephone.' : swap === 'none' ? 'Notice what was not proved: that the file is good, or that its contents are true. Only who stands behind it.' : 'The file is refused, and nobody had to know what was wrong with it.', at: ['check'] },
  ])
}
const signAndVerify = define<SystemState>({
  id: 'sign-and-verify', size: [874, 374], Scene: systemScene(signPlan),
  look: 'Above, somebody signs a file. Below, somebody else checks it. The two sides share nothing but a public key.',
  together: 'The private key makes a signature, and the public key checks it. The fingerprint ties the signature to exactly this file. The weak place is not in the calculation. It is the question of whose public key it is.',
  change: ['Let somebody change the file on its way.', 'Let a stranger sign.', 'Let a stranger sign, and give a false public key along with it.'],
  limits: 'The fingerprints are real SHA-256 values, shortened to eight digits. The signature is only described. Real ones have 64 bytes and more, depending on the method.',
  parameters: [{ key: 'swap', name: 'What goes wrong', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['file', 'The file is changed on its way'], ['signer', 'A stranger signs'], ['key', 'A stranger signs, and the public key is false']] }],
  model: { kind: 'frames', frames: (p) => signing(p.swap as Swap), pace: 2800 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'Fingerprint' }, { tone: 'amber', mark: 'dot', text: 'Key' }, { tone: 'mint', mark: 'dot', text: 'Signature' }, { tone: 'rose', mark: 'dot', text: 'Changed, or false' }],
  components: [
    { id: 'file', name: 'Your file', purpose: 'What somebody else should be able to believe.', how: 'It stays readable. A signature hides nothing.', topic: 'public-key-cryptography' },
    { id: 'print', name: 'Fingerprint', purpose: 'Stands for the whole file.', how: 'A hash of fixed length. Another file with the same one has never been found for SHA-256.', term: 'hash', topic: 'hashing-passwords' },
    { id: 'secret', name: 'Private key', purpose: 'Makes signatures.', how: 'It should live in a chip that signs and never hands it out.', security: 'Whoever has it is you, for everybody who checks.', topic: 'key-management' },
    { id: 'sign', name: 'Signature', purpose: 'Joins this file with this key.', how: 'Another file gives another signature. It cannot be moved to a different file.', term: 'digital-signature', topic: 'public-key-cryptography' },
    { id: 'copy', name: 'The file they got', purpose: 'May or may not be the same.', how: 'It can come from any website, stick or stranger. The check does not care.', topic: 'software-supply-chain' },
    { id: 'again', name: 'Fingerprint, again', purpose: 'Describes what really arrived.', how: 'The receiver calculates it. A fingerprint that was sent along would prove nothing.', topic: 'hashing-passwords' },
    { id: 'check', name: 'Check', purpose: 'Answers yes or no.', how: 'It needs file, signature and public key, and no secret at all. So everybody can do it.', topic: 'public-key-cryptography' },
    { id: 'public', name: 'Public key', purpose: 'Checks signatures.', how: 'Anybody may have it. What matters is that it is the right one.', fails: 'If somebody can exchange it, the check says yes to the wrong person.', term: 'certificate', topic: 'tls' },
  ],
  steps: [
    { title: 'It fits', text: 'The same fingerprint on both sides, and a signature that belongs to it.', frames: [0, -1] },
    { title: 'One digit', text: 'Somebody turns a 7 into a 9. The fingerprint is a different one, and the signature no longer belongs to it.', set: { swap: 'file' }, frames: [3, -1] },
    { title: 'Whose key?', text: 'A false public key makes a false signature look right. This is why certificates exist.', technical: 'A certificate is itself a signed file: name plus public key, signed by an authority whose key is already in your system.', set: { swap: 'key' }, frames: [2, -1], offer: ['swap'] },
  ],
})

/* ---- Secure boot and measured boot ---- */
const bootPlan: SystemPlan = {
  groups: [{ name: 'The computer', box: [12, 14, 856, 178] }],
  nodes: [
    { id: 'rom', name: 'First code', at: [96, 84], size: [130, 60], tone: 'mint' }, { id: 'firmware', name: 'Firmware', at: [274, 84], size: [130, 60], tone: 'violet' }, { id: 'loader', name: 'Bootloader', at: [452, 84], size: [130, 60], tone: 'violet' }, { id: 'system', name: 'System', at: [630, 84], size: [130, 60], tone: 'violet' }, { id: 'drive', name: 'Encrypted drive', at: [796, 84], size: [126, 60], tone: 'cyan' },
    { id: 'tpm', name: 'TPM', at: [452, 262], size: [180, 66], tone: 'amber', note: 'only adds, never erases' }, { id: 'server', name: 'Server of the company', at: [762, 262], size: [190, 66], tone: 'cyan' },
  ],
  connections: [{ from: 'rom', to: 'firmware' }, { from: 'firmware', to: 'loader' }, { from: 'loader', to: 'system' }, { from: 'system', to: 'drive' }, { from: 'rom', to: 'tpm', path: 'M96 114L96 262L362 262' }, { from: 'firmware', to: 'tpm', path: 'M274 114L274 246L362 246' }, { from: 'loader', to: 'tpm' }, { from: 'tpm', to: 'drive', path: 'M542 246L600 246L600 172L796 172L796 114' }, { from: 'tpm', to: 'server' }],
}
const parts = { firmware: 'firmware 2.4', loader: 'bootloader 7', system: 'system 14.1' }
export type BootMode = 'none' | 'secure' | 'measured' | 'both'
export type BootChange = 'none' | 'loader' | 'own'
const register = (list: string[]) => list.reduce((now, x) => sha256(now + sha256(x)), '0'.repeat(64)).slice(0, 6)
export function booting(mode: BootMode, change: BootChange) {
  const secure = mode === 'secure' || mode === 'both', measured = mode === 'measured' || mode === 'both', now = { ...parts, ...(change === 'loader' ? { loader: 'bootloader, changed' } : change === 'own' ? { system: 'system, built at home' } : {}) }
  const m: Moment[] = [{ text: 'The first code is fixed in the chip. Whatever is checked or written down later begins here.', at: ['rom'], values: { rom: 'running', tpm: measured ? 'register 000000' : 'not used', server: measured ? undefined : 'learns nothing' }, off: measured ? [] : ['tpm', 'server'] }], seen: string[] = []
  const order = [['rom', 'firmware'], ['firmware', 'loader'], ['loader', 'system']] as const
  for (const [by, id] of order) {
    const bad = now[id] !== parts[id], name = id === 'loader' ? 'bootloader' : id
    if (secure && bad) { m.push({ text: `The signature of the ${name} is ${change === 'own' ? 'missing. It may be a perfectly good system, but nobody whom this computer knows has signed it' : 'wrong'}. Secure boot does not start it.${change === 'own' ? ' The owner could enter a key of their own.' : ''}`, flows: [`rose ${by}>x${id}: refused`], values: { [id]: 'refused' } }); return { frames: tell(m), started: false, key: false, register: register(seen) } }
    seen.push(now[id])
    if (measured) m.push({ text: `Before it starts, the ${by === 'rom' ? 'first code' : by === 'loader' ? 'bootloader' : by} takes the fingerprint of the ${name}, and gives it to the TPM. The register is not overwritten. Old value and new fingerprint are hashed together.`, flows: [`amber ${by}>tpm: ${name}`], values: { tpm: `register ${register(seen)}` } })
    m.push({ text: `${secure ? `The signature fits, and the ${name} starts.` : bad ? `Nobody refuses it. The ${change === 'own' ? 'home-made system' : 'changed bootloader'} starts.` : `The ${name} starts.`}`, flows: [`${bad ? 'rose' : 'mint'} ${by}>${id}: start`], values: { [id]: bad ? (change === 'own' ? 'home-made' : 'changed') : 'running' } })
  }
  const value = register(seen), right = value === register(Object.values(parts))
  if (measured) {
    m.push(right ? { text: `The key of the drive was locked with the condition “only if the register reads ${value}”. It does, and the TPM hands out the key.`, flows: ['mint tpm>drive: key'], values: { drive: 'open' } } : { text: `The key was locked for another value. The register now reads ${value}. The TPM keeps the key, and the drive stays closed until somebody types the recovery key.`, flows: ['rose tpm>xdrive: no key'], values: { drive: 'closed' } })
    m.push({ text: right ? 'The server asks for the register too, signed by the TPM. It is the known value, and the computer may join the network.' : 'The server asks for the register, signed by the TPM. It is not the known value. The computer runs, but it does not get into the network.', flows: [`${right ? 'mint' : 'rose'} tpm>server: ${value}`], values: { server: right ? 'let in' : 'kept out' } })
  } else m.push({ text: secure ? 'Everything was signed by somebody whom this computer knows. But it cannot prove that to anybody else.' : change === 'none' ? 'It started, as every day. Nobody would have noticed if something had been different.' : 'It looks like every other morning. The changed part controls everything after it.', at: ['system', 'drive'], values: { drive: 'open' } })
  return { frames: tell(m), started: true, key: !measured || right, register: value }
}
const measuredBoot = define<SystemState>({
  id: 'measured-boot', size: [880, 330], Scene: systemScene(bootPlan),
  look: 'A computer starting in five stages, and below it a small chip that remembers. On the right, a server of the company that wants to know how the start went.',
  together: 'Secure boot refuses what is not signed. Measured boot refuses nothing: it writes down what was started, in a register that can only be added to. Others draw the conclusions, the encrypted drive with a key and the server with a door. Together they cover what each one misses.',
  change: ['Change the bootloader, and compare the two methods.', 'Build your own system. Secure boot refuses it, although nothing is wrong with it.', 'Use both.'],
  limits: 'Real computers have many registers and dozens of measurements, and each update changes some of them. The values here are real SHA-256 hashes of made-up names, shortened to six digits.',
  parameters: [{ key: 'mode', name: 'Method', type: 'choice', value: 'both', options: [['none', 'Neither'], ['secure', 'Secure boot'], ['measured', 'Measured boot'], ['both', 'Both']] }, { key: 'change', name: 'What is different today', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['loader', 'Somebody changed the bootloader'], ['own', 'You built the system yourself']] }],
  model: { kind: 'frames', frames: (p) => booting(p.mode as BootMode, p.change as BootChange).frames, pace: 2800 },
  readings: (_, p) => { const r = booting(p.mode as BootMode, p.change as BootChange); return [['System', r.started ? 'started' : 'not started'], ['Key of the drive', !r.started ? 'not asked for' : r.key ? 'handed out' : 'kept']] },
  legend: [{ tone: 'amber', mark: 'dot', text: 'Written down' }, { tone: 'mint', mark: 'dot', text: 'Started, or allowed' }, { tone: 'rose', mark: 'dot', text: 'Refused, or changed' }],
  components: [
    { id: 'rom', name: 'First code', purpose: 'The beginning of both methods.', how: 'It checks the first stage, and makes the first measurement. If it were changed, both would be worthless.', term: 'root-of-trust', topic: 'root-of-trust' },
    { id: 'firmware', name: 'Firmware', purpose: 'Prepares the machine.', how: 'On a PC this is UEFI. Its settings are measured as well.', topic: 'uefi-security' },
    { id: 'loader', name: 'Bootloader', purpose: 'Fetches the system.', how: 'A popular place for changes, because it runs before every protection of the system.', term: 'bootloader', topic: 'bootloaders' },
    { id: 'system', name: 'System', purpose: 'Takes over, and goes on checking.', how: 'It checks drivers and programs with rules of its own.', topic: 'os-security' },
    { id: 'drive', name: 'Encrypted drive', purpose: 'Holds your data.', how: 'Its key is locked in the TPM, together with a condition. This is called sealing.', term: 'sealing', topic: 'encryption-hardware' },
    { id: 'tpm', name: 'TPM', purpose: 'Remembers, and keeps keys.', how: 'A register is extended: new value = hash(old value + fingerprint). There is no command to set it to a value of your choice.', term: 'tpm', topic: 'tpm', now: (s: SystemState) => s.values.tpm ?? '' },
    { id: 'server', name: 'Server of the company', purpose: 'Decides from afar.', how: 'It receives the register values with a signature of the TPM. This is called attestation.', term: 'attestation', topic: 'tpm' },
  ],
  steps: [
    { title: 'A normal morning', text: 'Every stage is checked, and every stage is written down. The register ends at the known value.', frames: [0, -1] },
    { title: 'Refused', text: 'With secure boot alone, a changed bootloader does not start.', set: { mode: 'secure', change: 'loader' }, frames: [0, -1] },
    { title: 'Started, and noticed', text: 'With measured boot alone it starts. But the register has another value, the drive stays closed, and the server keeps the computer out.', set: { mode: 'measured', change: 'loader' }, frames: [0, -1] },
    { title: 'Is home-made bad?', text: 'A system of your own fits neither the known signature nor the known value. Both methods ask “is it known?”, and never “is it good?”.', set: { mode: 'both', change: 'own' }, frames: [0, -1], offer: ['mode', 'change'] },
  ],
})

/* ---- The life of a connected device ---- */
const stages = [
  ['make', 'Made', 'The factory puts together the board, and loads the first program.'], ['identity', 'Gets an identity', 'Each device gets a key of its own, and the public half goes on a list.'], ['prove', 'Proves itself', 'In your home it shows for the first time who it is, and learns whom it belongs to.'], ['install', 'Set up', 'It joins your network, with a password that is not the same everywhere.'],
  ['talk', 'Talks', 'It sends readings, encrypted, and only where it must.'], ['watch', 'Is watched', 'Somebody notices when it behaves differently from its thousand siblings.'], ['update', 'Is updated', 'A flaw becomes known. A signed update goes out, and old versions are refused.'], ['end', 'Ends', 'It is sold or thrown away. Its keys are withdrawn, and your data is erased.'],
] as const
type StageId = (typeof stages)[number][0]
const skipped: Record<StageId, [late: StageId, text: string, then: string]> = {
  make: ['update', 'Nobody checked what the factory loads. A test program with an open console went out to everybody.', 'Years later somebody finds the open console, in every single one. It cannot be closed from afar.'],
  identity: ['prove', 'To save a second for each device, all of them got the same key.', 'One device is opened, and its key found. Now anybody can pretend to be any of them.'],
  prove: ['talk', 'The service believes every device that gives a serial number.', 'Somebody counts serial numbers up, and sees the readings of strangers.'],
  install: ['talk', 'It works at once, with the password “admin”. Nobody asks you to change it.', 'Programs on the internet try this password on every address. It takes them minutes to find yours.'],
  talk: ['watch', 'It sends its readings openly, to save effort.', 'Whoever sits in between can read when you are at home, and send commands of their own.'],
  watch: ['update', 'Nobody looks at what the devices do in the field.', 'A thousand of them take part in an attack on others. The maker learns it from the newspaper.'],
  update: ['end', 'The maker sells a newer model, and stops the updates.', 'The device still works well, and has three known holes. It will hang in your hall for six more years.'],
  end: ['end', 'It is sold on a flea market, as it is.', 'The buyer finds your Wi-Fi password in it, and an account that still opens your door.'],
}
const lifePlan: SystemPlan = {
  nodes: stages.map(([id, name], i) => ({ id, name, at: (i < 4 ? [104 + i * 222, 90] : [104 + (7 - i) * 222, 250]) as [number, number], size: [160, 64] as [number, number], tone: (i < 2 ? 'violet' : i < 4 ? 'cyan' : i < 7 ? 'mint' : 'amber') as 'violet' })),
  connections: stages.slice(1).map(([id], i) => ({ from: stages[i][0], to: id })),
}
export function life(skip: StageId | 'none'): Frame<SystemState>[] {
  const m: Moment[] = []
  stages.forEach(([id, , text], i) => {
    const missing = skip === id, hit = skip !== 'none' && skipped[skip][0] === id
    m.push({ text: missing ? skipped[id][1] : text, ...(i ? { flows: [`${missing || (skip !== 'none' && stages.findIndex(([x]) => x === skip) < i) ? 'amber' : 'mint'} ${stages[i - 1][0]}>${id}`] } : { at: [id] }), values: { [id]: missing ? 'left out' : 'done' } })
    if (hit) m.push({ text: skipped[skip as StageId][2], at: [skip as string, id], values: { [id]: id === skip ? 'left out: trouble' : 'trouble' } })
  })
  m.push({ text: skip === 'none' ? 'Ten years, eight stages, and at least four different people who had to do something. Security here is mostly a question of who feels responsible.' : 'What was saved at one stage is paid for at another, usually by somebody else.', at: skip === 'none' ? stages.map(([id]) => id) : [skip, skipped[skip][0]] })
  return tell(m)
}
const deviceLifecycle = define<SystemState>({
  id: 'device-lifecycle', size: [874, 330], Scene: systemScene(lifePlan),
  look: 'Eight stages in the life of a camera, a sensor or a lock, from the factory at the top left to the end at the bottom left.',
  together: 'Each stage builds on the ones before it. A device that never got an identity of its own cannot prove one later, and a device without updates grows a little less safe every year. The first two stages happen before you buy it, and the last two are up to the maker and you.',
  change: ['Leave out one stage, and watch where the trouble appears. It is rarely the same place.'],
  limits: 'Invented examples of typical mistakes, one for each stage. Real devices often miss several at once. Laws such as the Cyber Resilience Act of the EU ask makers to look after the later stages too.',
  parameters: [{ key: 'skip', name: 'Leave out', type: 'choice', value: 'none', options: [['none', 'Nothing'], ...stages.map(([id, name]): [string, string] => [id, name])] }],
  model: { kind: 'frames', frames: (p) => life(p.skip as StageId), pace: 2600 },
  legend: [{ tone: 'mint', mark: 'dot', text: 'As it should be' }, { tone: 'amber', mark: 'dot', text: 'Something is missing from here on' }],
  components: [
    { id: 'make', name: 'Made', purpose: 'Hardware and first program.', how: 'Test access is closed at the end of the line, and secure boot is switched on.', topic: 'supply-chain-security' },
    { id: 'identity', name: 'Gets an identity', purpose: 'Makes one device different from all others.', how: 'The key is born in a secure chip and never leaves it. This is called provisioning.', term: 'device-provisioning', topic: 'device-identity' },
    { id: 'prove', name: 'Proves itself', purpose: 'Keeps false devices out.', how: 'It answers a question with its key. The key itself is never sent.', topic: 'device-identity' },
    { id: 'install', name: 'Set up', purpose: 'Makes it yours.', how: 'A password that is printed on this one device, or none until you choose one. And, if you can, a network of its own.', topic: 'iot-security' },
    { id: 'talk', name: 'Talks', purpose: 'Does its work.', how: 'Encrypted, to a server that has proved its name. What is not needed is not sent.', topic: 'device-to-cloud' },
    { id: 'watch', name: 'Is watched', purpose: 'Notices what went wrong.', how: 'A sensor that suddenly sends a thousand times as much is broken or no longer yours.', topic: 'iot-security' },
    { id: 'update', name: 'Is updated', purpose: 'Repairs what nobody knew at the factory.', how: 'Signed, with a way back if the power fails, and refusing old versions.', term: 'rollback-protection', topic: 'ota-updates' },
    { id: 'end', name: 'Ends', purpose: 'Leaves nothing behind.', how: 'Reset it, remove it from your account, and take it off your Wi-Fi. The maker withdraws its key.', topic: 'iot-security' },
  ],
  steps: [
    { title: 'All eight', text: 'Follow a device that somebody looks after from the first day to the last.', frames: [0, -1] },
    { title: 'One key for all', text: 'A second saved in the factory. The price is paid by every customer.', set: { skip: 'identity' }, frames: [0, -1] },
    { title: 'No more updates', text: 'The most common gap of all, and the only one that every device reaches sooner or later.', set: { skip: 'update' }, frames: [4, -1], offer: ['skip'] },
  ],
})

/* ---- A room for every app ---- */
const roomPlan: SystemPlan = {
  groups: [{ name: 'Room of the game', box: [12, 14, 200, 340] }, { name: 'Room of the notes', box: [664, 14, 200, 340] }, { name: 'System', box: [230, 14, 416, 340] }],
  nodes: [
    { id: 'game', name: 'Game', at: [112, 90], size: [150, 60], tone: 'violet' }, { id: 'own', name: 'Files of the game', at: [112, 280], size: [150, 60], tone: 'cyan' }, { id: 'kernel', name: 'Kernel', at: [340, 280], size: [150, 60], tone: 'mint' }, { id: 'ask', name: 'Permission check', at: [340, 90], size: [150, 60], tone: 'mint' }, { id: 'contacts', name: 'Contacts', at: [554, 90], size: [130, 60], tone: 'amber' }, { id: 'chip', name: 'Chip for keys', at: [554, 185], size: [130, 60], tone: 'amber' },
    { id: 'notes', name: 'Notes', at: [764, 90], size: [150, 60], tone: 'violet' }, { id: 'diary', name: 'Files of the notes', at: [764, 280], size: [150, 60], tone: 'cyan' },
  ],
  connections: [{ from: 'game', to: 'own' }, { from: 'game', to: 'ask' }, { from: 'ask', to: 'contacts' }, { from: 'ask', to: 'chip', path: 'M340 120L340 185L489 185' }, { from: 'game', to: 'kernel', path: 'M187 105L222 105L222 270L265 270' }, { from: 'kernel', to: 'diary' }, { from: 'notes', to: 'diary' }],
}
export type Wish = 'own' | 'contacts' | 'diary' | 'key'
export function rooms(wish: Wish, allowed: boolean, holed: boolean): Frame<SystemState>[] {
  if (wish === 'own') return tell([{ text: 'The game wants to save your score, in its own room.', at: ['game'] }, { text: 'Every app has a user number of its own, and its files belong to that number. This is its own file, so nobody has to be asked.', flows: ['mint game>own: score'], values: { own: 'written' } }])
  if (wish === 'contacts') return tell([
    { text: 'The game would like to see your contacts. “To find friends”, it says.', flows: ['violet game>ask: contacts?'] },
    allowed ? { text: 'You said yes some time ago. The system hands the contacts over, and usually notes that it did.', flows: ['amber ask>contacts: read', 'amber contacts>ask: 214 names'], values: { ask: 'you said yes', contacts: 'read' } } : { text: 'You have not allowed it. The system answers for you, and the game gets nothing.', flows: ['rose ask>xgame: no'], values: { ask: 'you said no' } },
    { text: allowed ? 'From now on, the wall does not help any more. What an app was allowed to read, it can send anywhere.' : 'A good app works all the same. If one refuses to start without your contacts, that says something about the app.', at: ['game', 'ask'] },
  ])
  if (wish === 'key') return tell([
    { text: 'The game wants to pay for something. The key for payments lies in a chip of its own.', flows: ['violet game>ask: pay?'] },
    { text: 'The system asks for your face or your finger. The app does not see it.', flows: ['amber ask>chip: sign this'], values: { ask: 'asks for you' } },
    { text: 'The chip signs this one payment, and gives back the signature. The key itself never comes out, neither for the app nor for the system.', flows: ['mint chip>ask: signature', 'mint ask>game: paid'], values: { chip: 'key stays inside' } },
    { text: holed ? 'Even on a phone whose system has a hole, the key stays in the chip. Somebody could ask it to sign, and could not carry it away.' : 'This is why a stolen backup of a phone contains no payment key.', at: ['chip'] },
  ])
  return tell([
    { text: 'The game tries to open a file of the notes app.', flows: ['violet game>kernel: open'] },
    holed ? { text: 'This system is three years old, and has a known hole. A specially made request turns the game into the administrator, and the wall is only paint.', flows: ['rose kernel>diary: read'], values: { kernel: 'deceived', diary: 'read by the game' } } : { text: 'The kernel compares the owner of the file with the number of the app. They differ. There is no question to you here, and no way to allow it.', flows: ['rose kernel>xgame: refused'], values: { kernel: 'not your file' } },
    { text: holed ? 'The strongest wall is the update that closes such holes. It is also the one that many phones no longer get.' : 'If the notes app wants to share something, it hands it over itself, for example through the menu “Share”.', at: holed ? ['kernel'] : ['notes', 'diary'] },
  ])
}
const appSandbox = define<SystemState>({
  id: 'app-sandbox', size: [876, 370], Scene: systemScene(roomPlan),
  look: 'Two apps on one phone, each in a room of its own. Between them stands the system, with a chip for keys.',
  together: 'An app reaches its own files without asking. For things that belong to you, such as contacts, the system asks you. For the files of other apps there is no question at all: the kernel refuses. Keys lie in a chip that uses them and never shows them.',
  change: ['Let the game ask for four different things.', 'Give it permission for your contacts. What does the wall still protect?', 'Take a phone with an old, holed system.'],
  limits: 'A simplified picture that fits Android and iOS in the main points. The two differ in the details: user numbers on Android, one rule set for all apps on iOS. No real hole is described.',
  parameters: [{ key: 'wish', name: 'The game wants', type: 'choice', value: 'diary', options: [['own', 'to save a score'], ['contacts', 'your contacts'], ['diary', 'files of another app'], ['key', 'to pay']] }, { key: 'allowed', name: 'You allowed the contacts', type: 'switch', value: false, when: (p) => p.wish === 'contacts' }, { key: 'holed', name: 'Old system with a known hole', type: 'switch', value: false, when: (p) => p.wish === 'diary' || p.wish === 'key' }],
  model: { kind: 'frames', frames: (p) => rooms(p.wish as Wish, yes(p.allowed), yes(p.holed)), pace: 3000 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'A wish' }, { tone: 'mint', mark: 'dot', text: 'Allowed' }, { tone: 'amber', mark: 'dot', text: 'Something of yours is used' }, { tone: 'rose', mark: 'dot', text: 'Refused, or stolen' }],
  components: [
    { id: 'game', name: 'Game', purpose: 'An app like any other.', how: 'It runs as a process that can reach almost nothing by itself.', term: 'sandbox', topic: 'mobile-security' },
    { id: 'own', name: 'Files of the game', purpose: 'Scores, settings, pictures.', how: 'They disappear when you remove the app.', topic: 'mobile-security' },
    { id: 'ask', name: 'Permission check', purpose: 'Asks you, and remembers the answer.', how: 'You can take a permission back in the settings at any time.', security: 'Ask yourself what the app needs it for, and not whether it is polite.', topic: 'mobile-security' },
    { id: 'kernel', name: 'Kernel', purpose: 'Keeps the rooms apart.', how: 'It checks every single opening of a file. Apps cannot go round it.', term: 'kernel', topic: 'os-security' },
    { id: 'contacts', name: 'Contacts', purpose: 'Yours, and in truth also those of 214 other people.', how: 'They did not get a question when you said yes.', topic: 'mobile-security' },
    { id: 'chip', name: 'Chip for keys', purpose: 'Uses keys, and hands none out.', how: 'Secure Enclave on Apple devices. On Android a protected area of the processor, or a chip of its own. The keys of payment cards usually lie in yet another chip, the secure element.', term: 'secure-enclave', topic: 'root-of-trust' },
    { id: 'notes', name: 'Notes', purpose: 'Holds what you write down.', how: 'It does not notice that somebody tried.', topic: 'mobile-security' },
    { id: 'diary', name: 'Files of the notes', purpose: 'What the game should never see.', how: 'They are also encrypted on the storage, with a key that depends on your passcode.', topic: 'mobile-security' },
  ],
  steps: [
    { title: 'Another app’s files', text: 'The request is refused before anybody has to think about it.', frames: [0, -1] },
    { title: 'Your contacts', text: 'Here you decide, and here you can be talked into something.', set: { wish: 'contacts', allowed: true }, frames: [0, -1], offer: ['allowed'] },
    { title: 'A key that never comes out', text: 'The app gets a signature, and not the key.', set: { wish: 'key' }, frames: [0, -1] },
    { title: 'When the wall has a hole', text: 'All rooms rest on the kernel. If it can be deceived, they are open.', set: { holed: true }, frames: [0, -1], offer: ['wish', 'holed'] },
  ],
})

/* ---- When data becomes a command ---- */
const pathPlan: SystemPlan = {
  groups: [{ name: 'Browser', box: [12, 14, 190, 240] }, { name: 'Your server', box: [220, 14, 640, 240] }],
  nodes: [{ id: 'visitor', name: 'Search box', at: [107, 134], size: [156, 66], tone: 'violet' }, { id: 'program', name: 'Program', at: [324, 134], size: [156, 66], tone: 'cyan' }, { id: 'reader', name: 'Database: reads the question', at: [552, 134], size: [170, 76], tone: 'mint' }, { id: 'bread', name: 'Table “bread”', at: [772, 82], size: [150, 56], tone: 'amber' }, { id: 'customers', name: 'Table “customers”', at: [772, 196], size: [150, 56], tone: 'amber' }],
  connections: [{ from: 'visitor', to: 'program' }, { from: 'program', to: 'reader' }, { from: 'reader', to: 'bread', path: 'M637 120L666 120L666 82L697 82' }, { from: 'reader', to: 'customers', path: 'M637 150L666 150L666 196L697 196' }],
}
export type Input = 'plain' | 'name' | 'crafted'
export const typed: Record<Input, string> = { plain: 'rye', name: "baker's loaf", crafted: "x' OR '1'='1" }
export function question(input: Input, bound: boolean) { return bound ? 'SELECT name FROM bread WHERE name = ?' : `SELECT name FROM bread WHERE name = '${typed[input]}'` }
export function injection(input: Input, bound: boolean, narrow: boolean): Frame<SystemState>[] {
  const sql = question(input, bound), m: Moment[] = [{ text: `A visitor types: ${typed[input]}`, at: ['visitor'], values: { visitor: typed[input] }, note: ' ' }, { text: 'The browser sends it as a text, and the program receives it as a text. So far nothing is dangerous.', flows: ['violet visitor>program: text'] }]
  if (bound) return tell([...m,
    { text: 'The program sends the question with a gap in it, and the text apart from it. The database reads the question first, while the gap is still empty.', flows: ['cyan program>reader: question', 'violet program>reader: value'], values: { reader: 'question is fixed' }, note: `${sql}      value: ${typed[input]}` },
    { text: input === 'plain' ? 'Now the text goes into the gap. One loaf has this name.' : `Now the text goes into the gap, whatever it is. Quotation marks in it are letters like any other. ${input === 'name' ? 'One loaf has this name.' : 'No bread has such a strange name.'}`, flows: ['mint reader>bread: one name'], values: { bread: input === 'crafted' ? 'nothing found' : 'one found' }, note: `${sql}      value: ${typed[input]}` },
    { text: 'The meaning of the question was settled before the visitor’s text came near it. That is the repair for values, and nearly every language offers it. Names of tables and columns cannot be sent this way. The program has to choose them from a fixed list of its own.', at: ['program', 'reader'], note: `${sql}      value: ${typed[input]}` }])
  m.push({ text: 'The program glues the text into the question, and sends the result as one piece.', flows: ['amber program>reader: one text'], values: { reader: 'reads it' }, note: sql })
  if (input === 'plain') m.push({ text: 'It works. It has worked for years. This is why nobody looked.', flows: ['mint reader>bread: one name'], values: { bread: 'one found' }, note: sql })
  if (input === 'name') m.push({ text: 'The name contains an apostrophe. For the database, the text ends there, and the rest makes no sense. An error, for an honest visitor.', flows: ['rose reader>xprogram: error'], values: { reader: 'cannot read this' }, note: sql })
  if (input === 'crafted') {
    m.push({ text: 'The apostrophe ends the text here too. But what follows makes sense: “or 1 equals 1”. This is always true. The visitor’s text has become a part of the command.', flows: ['rose reader>bread: all rows'], values: { reader: 'another question', bread: 'everything' }, note: sql })
    m.push(narrow ? { text: 'With more effort, such a text can ask for other tables. This program signs in to the database with an account that may read only the table “bread”. The damage ends here.', flows: ['rose reader>xcustomers: refused'], values: { customers: 'not allowed' }, note: sql } : { text: 'With more effort, such a text can ask for other tables. The program signs in as the owner of the whole database. Nothing stands in the way of the customers.', flows: ['rose reader>customers: read'], values: { customers: 'open' }, note: sql })
  }
  m.push({ text: input === 'crafted' ? 'Forbidding the apostrophe would lock out a baker’s loaf, and would not close every way. The repair is to keep question and text apart.' : 'The mistake is already there, even if nothing bad has happened. Look for questions that are glued together, and not for bad visitors.', at: ['program'], note: sql })
  return tell(m)
}
const injectionPath = define<SystemState>({
  id: 'injection-path', size: [874, 314], Scene: systemScene(pathPlan, [24, 292]),
  look: 'A search box on a website of your own, the program behind it, and a database with two tables. Below the drawing stands the question as the database gets it.',
  together: 'A database understands a language. If the program builds a sentence out of its own words and those of a visitor, the database cannot know which is which. If question and value travel apart, there is nothing to confuse.',
  change: ['Type an honest name with an apostrophe in it.', 'Send the question and the value apart.', 'Give the program fewer rights in the database. It repairs nothing, and limits the damage.'],
  limits: 'One famous example of a whole family. The same mistake exists with web pages, shell commands and file names. Real databases have more tables, and real programs more places where text meets text. Try it only on an application of your own.',
  parameters: [{ key: 'input', name: 'The visitor types', type: 'choice', value: 'plain', options: [['plain', 'rye'], ['name', 'a name with an apostrophe'], ['crafted', 'a text made for this']] }, { key: 'bound', name: 'Question and value sent apart', type: 'switch', value: false }, { key: 'narrow', name: 'The program may read only “bread”', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => injection(p.input as Input, yes(p.bound), yes(p.narrow)), pace: 3200 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'Text of the visitor' }, { tone: 'cyan', mark: 'dot', text: 'Question of the program' }, { tone: 'amber', mark: 'dot', text: 'Both glued together' }, { tone: 'rose', mark: 'dot', text: 'Not intended' }],
  components: [
    { id: 'visitor', name: 'Search box', purpose: 'Takes any text.', how: 'Everything that comes from outside can be anything, also what a browser would never send.', topic: 'web-vulnerabilities' },
    { id: 'program', name: 'Program', purpose: 'Turns a wish into a question.', how: 'Here the mistake is made, and here it is repaired.', security: 'Use bound parameters everywhere, also for values that “cannot” come from outside.', topic: 'application-security' },
    { id: 'reader', name: 'Reading the question', purpose: 'Splits a text into commands and values.', how: 'With a bound parameter, this happens before the value is there.', term: 'injection', topic: 'web-vulnerabilities' },
    { id: 'bread', name: 'Table “bread”', purpose: 'Meant for everybody.', how: 'Even here, “all rows” instead of one can be a problem.', topic: 'web-vulnerabilities' },
    { id: 'customers', name: 'Table “customers”', purpose: 'Meant for almost nobody.', how: 'An account for the shop and another one for the office cost ten minutes to set up.', term: 'least-privilege', topic: 'application-security' },
  ],
  steps: [
    { title: 'It works', text: 'With ordinary words, the mistake does not show.', frames: [0, -1] },
    { title: 'An honest apostrophe', text: 'The first sign is often a complaint: “Your search breaks when I type my name.”', set: { input: 'name' }, frames: [0, -1] },
    { title: 'Data becomes a command', text: 'A text that fits the grammar changes the question.', set: { input: 'crafted' }, frames: [0, -1], offer: ['narrow'] },
    { title: 'Kept apart', text: 'The same text, and nothing happens.', technical: 'This is a prepared statement. The parser has finished before the value arrives, so the value can never become syntax.', set: { input: 'crafted', bound: true }, frames: [0, -1], offer: ['input', 'bound'] },
  ],
})

/* ---- A software factory ---- */
const factoryPlan: SystemPlan = {
  nodes: [
    { id: 'packages', name: 'Packages of others', at: [320, 70], size: [150, 62], tone: 'violet' }, { id: 'person', name: 'You', at: [96, 190], size: [130, 62], tone: 'violet' }, { id: 'source', name: 'Source store', at: [320, 190], size: [150, 62], tone: 'cyan' }, { id: 'build', name: 'Build machine', at: [544, 190], size: [150, 62], tone: 'cyan' }, { id: 'store', name: 'Download server', at: [768, 190], size: [150, 62], tone: 'cyan' },
    { id: 'customer', name: 'Customer', at: [768, 330], size: [150, 62], tone: 'mint' }, { id: 'paper', name: 'Proof of origin', at: [544, 330], size: [150, 62], tone: 'amber' },
  ],
  connections: [{ from: 'person', to: 'source' }, { from: 'source', to: 'build' }, { from: 'packages', to: 'build', path: 'M395 70L544 70L544 159' }, { from: 'build', to: 'store' }, { from: 'store', to: 'customer' }, { from: 'build', to: 'paper' }, { from: 'paper', to: 'customer' }],
}
export type Entry = 'none' | 'account' | 'package' | 'build' | 'store'
export function factory(entry: Entry, guards: boolean): { frames: Frame<SystemState>[]; reached: boolean } {
  const bad = (at: Entry) => (entry === at ? 'rose' : 'mint'), off = guards ? [] : ['paper'], m: Moment[] = []
  m.push({ text: entry === 'account' ? 'Somebody has the password of a developer, and sends a small change in their name.' : 'You write a change, and send it to the store for sources.', flows: [`${bad('account')} person>source: change`], values: { person: entry === 'account' ? 'not really you' : undefined }, off })
  if (guards && entry === 'account') { m.push({ text: 'A second person has to agree before a change goes in. They ask you about it on the telephone, and you know nothing of it.', at: ['source'], values: { source: 'change refused' } }); return { frames: tell(m), reached: false } }
  m.push({ text: `The build machine fetches the source${entry === 'package' ? '. It also fetches a new version of a small package, published an hour ago from the stolen account of its author.' : ', and the packages that it needs.'}`, flows: ['mint source>build: source', `${bad('package')} packages>build: packages`], values: { build: 'at work', ...(entry === 'package' ? { packages: 'one is changed' } : {}) } })
  if (guards && entry === 'package') { m.push({ text: 'The lock file names each version with its fingerprint. This one is not on the list, and the build stops. Tomorrow the package will probably have been withdrawn.', at: ['build', 'packages'], flows: ['rose packages>xbuild: not on the list'], values: { build: 'stopped' } }); return { frames: tell(m), reached: false } }
  if (entry === 'build') m.push({ text: 'Somebody has got into the build machine itself. The source is clean, and the finished program is not. In the source nobody will ever find anything.', at: ['build'], values: { build: 'taken over' } })
  if (guards) m.push({ text: 'The build machine writes down what it built, from which source and with which packages, and signs it.', flows: ['amber build>paper: proof'], values: { paper: entry === 'build' ? 'does not match' : 'source, packages, fingerprint' } })
  m.push({ text: 'The finished program goes to the download server.', flows: [`${entry === 'none' || entry === 'store' ? 'mint' : 'rose'} build>store: program`] })
  if (entry === 'store') m.push({ text: 'On the download server, somebody replaces the program with another one of the same name.', at: ['store'], values: { store: 'exchanged' } })
  if (guards && entry !== 'none') { m.push(entry === 'store' ? { text: 'The customer’s computer compares the program with the proof. The fingerprint is another one. It is not installed.', flows: ['rose store>xcustomer: program', 'amber paper>customer: proof'], values: { customer: 'refused' } } : { text: 'A second machine, run by others, has built the same source. Its result differs. That is only noticed if builds are reproducible, and if somebody compares.', flows: ['rose store>xcustomer: program', 'amber paper>customer: proof'], values: { customer: 'warned' } }); return { frames: tell(m), reached: false } }
  m.push(entry === 'none' ? { text: guards ? 'The customer’s computer compares program and proof. They fit, and it is installed.' : 'The customer installs it. All went well. There is no way to know that.', flows: ['mint store>customer: program', ...(guards ? ['amber paper>customer: proof'] : [])], values: { customer: 'installed' } } : { text: 'The customer installs it, from the right address, over an encrypted connection. Everything looks as it should.', flows: ['rose store>customer: program'], values: { customer: 'installed' } })
  return { frames: tell(m), reached: entry !== 'none' }
}
const softwareFactory = define<SystemState>({
  id: 'software-factory', size: [874, 376], Scene: systemScene(factoryPlan),
  look: 'The way of a program from the keyboard to the customer. Each box is a place where something can be changed.',
  together: 'The customer sees only the last station. For everything before it there are three kinds of protection: a second pair of eyes, a list of exact versions, and a signed proof of what was built from what. Each protects another stretch of the way.',
  change: ['Choose where somebody gets in, without protections.', 'Switch the protections on, and see which one catches it.'],
  limits: 'A small factory. Real ones have hundreds of steps and thousands of packages. The case of the build machine is the hardest, and the comparison with a second build is still rare in practice. No protection helps if the bad change comes from somebody whom everybody trusts.',
  parameters: [{ key: 'entry', name: 'Somebody gets in at', type: 'choice', value: 'none', options: [['none', 'No place'], ['account', 'the account of a developer'], ['package', 'a package of others'], ['build', 'the build machine'], ['store', 'the download server']] }, { key: 'guards', name: 'Protections', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => factory(p.entry as Entry, yes(p.guards)).frames, pace: 3000 },
  legend: [{ tone: 'mint', mark: 'dot', text: 'As intended' }, { tone: 'amber', mark: 'dot', text: 'Proof' }, { tone: 'rose', mark: 'dot', text: 'Changed by somebody' }],
  components: [
    { id: 'person', name: 'You', purpose: 'Writes a small part of the program.', how: 'Your account is a key to all customers. A second factor belongs to it.', topic: 'software-supply-chain' },
    { id: 'packages', name: 'Packages of others', purpose: 'Do most of the work.', how: 'Each brings its own packages along. A list of all of them is called an SBOM.', term: 'sbom', topic: 'software-supply-chain' },
    { id: 'source', name: 'Source store', purpose: 'Keeps every version, and who changed it.', how: 'A rule here says how many people must agree to a change.', topic: 'software-supply-chain' },
    { id: 'build', name: 'Build machine', purpose: 'Turns source into a program.', how: 'It should begin empty each time, and be thrown away afterwards.', security: 'It holds keys and reaches everything. That makes it more interesting than any single computer.', topic: 'software-supply-chain' },
    { id: 'paper', name: 'Proof of origin', purpose: 'Says what was built from what.', how: 'Called provenance. SLSA describes how good such a proof is, in levels.', term: 'provenance', topic: 'software-supply-chain' },
    { id: 'store', name: 'Download server', purpose: 'Hands the program out.', how: 'If the signature is checked at the customer, it does not matter much who can write here.', topic: 'software-supply-chain' },
    { id: 'customer', name: 'Customer', purpose: 'Trusts you, and everybody whom you trust.', how: 'Usually it is a program that checks, and no person.', topic: 'ota-updates' },
  ],
  steps: [
    { title: 'From the keyboard to the customer', text: 'With protections, the program does not travel alone. It has papers.', frames: [0, -1] },
    { title: 'A package of others', text: 'Without a fixed list, the build takes whatever is newest.', set: { entry: 'package', guards: false }, frames: [0, -1], offer: ['guards'] },
    { title: 'Behind the source', text: 'If the build machine is taken over, reading the source shows nothing.', set: { entry: 'build' }, frames: [0, -1], offer: ['entry', 'guards'] },
  ],
})

/* ---- Kerberos ---- */
const ticketPlan: SystemPlan = {
  groups: [{ name: 'Domain controller', box: [300, 14, 270, 200] }],
  nodes: [{ id: 'you', name: 'Your computer', at: [112, 180], size: [160, 66], tone: 'violet' }, { id: 'desk', name: 'Sign-in desk', at: [434, 74], size: [160, 60], tone: 'amber' }, { id: 'office', name: 'Ticket office', at: [434, 168], size: [160, 60], tone: 'amber' }, { id: 'files', name: 'File server', at: [768, 120], size: [150, 62], tone: 'mint' }, { id: 'mail', name: 'Mail server', at: [768, 260], size: [150, 62], tone: 'mint' }],
  connections: [{ from: 'you', to: 'desk', path: 'M112 147L112 74L354 74' }, { from: 'you', to: 'office', path: 'M192 168L354 168' }, { from: 'you', to: 'files', path: 'M192 196L262 196L262 236L650 236L650 120L693 120' }, { from: 'you', to: 'mail', path: 'M112 213L112 272L693 272' }],
}
export type Ticket = 'first' | 'second' | 'clock' | 'down'
export function tickets(what: Ticket): Frame<SystemState>[] {
  const down = what === 'down', off = down ? ['desk', 'office'] : []
  const sign: Moment[] = [
    { text: 'In the morning you type your password. It does not leave your computer. The computer makes a key from it, and encrypts the current time with this key.', at: ['you'], values: { you: 'password → key' }, off: [] },
    { text: 'This goes to the sign-in desk. It knows your key too, and can read the time. So it must be you, and it was made just now.', flows: ['violet you>desk: time, encrypted'], values: { desk: 'time fits' } },
  ]
  if (what === 'clock') return tell([sign[0], { text: 'The clock of this computer is eleven minutes slow. The desk can read the time, and it is too old. It might be a recording of an earlier sign-in.', flows: ['rose you>xdesk: old time'], values: { desk: 'refused: clock', you: '11 min slow' } }, { text: 'Usually five minutes are allowed. A wrong clock is a classic reason why “nothing works” on a Monday, with the right password.', at: ['you', 'desk'] }])
  const got: Moment = { text: 'You get a ticket for the ticket office, good for the working day. From now on the password is not needed any more.', flows: ['amber desk>you: day ticket'], values: { you: 'has a day ticket' } }
  const ask = (id: 'files' | 'mail', name: string): Moment[] => [
    { text: `You want to open ${id === 'files' ? 'a folder' : 'your mail'}. You show the day ticket at the ticket office, and ask for a ticket for the ${name}.`, flows: ['violet you>office: day ticket'], values: { office: name } },
    { text: `You get one. It is encrypted with the key of the ${name}, so you cannot read it, and cannot change it either.`, flows: ['amber office>you: ticket'], values: { you: `ticket for ${id === 'files' ? 'files' : 'mail'}` } },
    { text: `The ${name} opens the ticket with its own key. It reads who you are and which groups you belong to. It did not have to ask anybody.`, flows: [`mint you>${id}: ticket`], values: { [id]: 'knows who you are' } },
  ]
  if (what === 'first') return tell([...sign, got, ...ask('files', 'file server'), { text: 'What you may do there is a second question. Kerberos says who you are. The file server decides about its files.', at: ['files'] }])
  if (what === 'second') return tell([{ text: 'An hour later you open your mail. The day ticket is still good.', at: ['you'], values: { you: 'has a day ticket' } }, ...ask('mail', 'mail server'), { text: 'Ten services, one password, typed once. This is single sign-on. It is also why a stolen day ticket is worth so much, and why administrators should not sign in on ordinary computers.', at: ['you', 'office'] }])
  return tell([{ text: 'The domain controller is down. You have a ticket for the file server from this morning, and none for the mail.', at: ['you'], values: { you: 'ticket for files' }, off }, { text: 'The file server accepts the old ticket. It never had to ask.', flows: ['mint you>files: ticket'], values: { files: 'works on' } }, { text: 'For the mail you would need a new ticket, and nobody is there to give one.', flows: ['rose you>xoffice: day ticket'], values: { mail: 'no ticket' } }, { text: 'So the trouble comes slowly, one service after the other. This is why there are always at least two domain controllers.', at: ['desk', 'office'] }])
}
const kerberosTicket = define<SystemState>({
  id: 'kerberos-ticket', size: [874, 320], Scene: systemScene(ticketPlan),
  look: 'A computer, two servers, and a domain controller with two desks: one checks who you are, the other gives out tickets.',
  together: 'You prove yourself once, and get a day ticket. With it you fetch a ticket for each service. The services never see your password, and need not ask the domain controller. They only need a key that they share with it.',
  change: ['Open a second service an hour later.', 'Let the clock of the computer be wrong.', 'Switch the domain controller off.'],
  limits: 'Simplified: session keys and the proof that travels with each ticket are left out. In a domain, both desks are one service, called the KDC. Older ways of signing in, such as NTLM, work differently, and still exist beside it.',
  parameters: [{ key: 'what', name: 'What happens', type: 'choice', value: 'first', options: [['first', 'Sign in, and open a folder'], ['second', 'Open the mail later'], ['clock', 'The clock is wrong'], ['down', 'The domain controller is down']] }],
  model: { kind: 'frames', frames: (p) => tickets(p.what as Ticket), pace: 3000 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'You ask' }, { tone: 'amber', mark: 'dot', text: 'A ticket' }, { tone: 'mint', mark: 'dot', text: 'Accepted' }, { tone: 'rose', mark: 'dot', text: 'Refused' }],
  components: [
    { id: 'you', name: 'Your computer', purpose: 'Keeps the tickets, and shows them.', how: 'They lie in memory. Whoever is administrator on this computer could take them.', security: 'This is what Credential Guard protects on Windows.', term: 'kerberos', topic: 'windows-security' },
    { id: 'desk', name: 'Sign-in desk', purpose: 'Finds out who you are.', how: 'The authentication service. It knows a key for every account.', topic: 'windows-security' },
    { id: 'office', name: 'Ticket office', purpose: 'Gives a ticket for each service.', how: 'The ticket-granting service. It does not check whether you may use the service. That is the service’s own decision.', topic: 'windows-security' },
    { id: 'files', name: 'File server', purpose: 'Opens folders for those who may.', how: 'It reads your groups from the ticket, and compares them with the list on the folder.', topic: 'enterprise-security' },
    { id: 'mail', name: 'Mail server', purpose: 'A second door, with the same key ring.', how: 'It has a key of its own, so a ticket for the file server is worth nothing here.', topic: 'enterprise-security' },
  ],
  steps: [
    { title: 'Prove it once', text: 'The password is used once, on your own computer.', frames: [0, 2] },
    { title: 'One ticket for each door', text: 'A folder on the file server needs a ticket of its own.', frames: [3, -1] },
    { title: 'Without the giver of tickets', text: 'What you already have goes on working. Nothing new begins.', set: { what: 'down' }, frames: [0, -1], offer: ['what'] },
  ],
})

/* ---- A company under attack ---- */
const companyPlan = (p: P): SystemPlan => ({
  groups: [{ name: yes(p.zones) ? 'Office zone' : 'One large network', box: yes(p.zones) ? [186, 14, 220, 340] : [186, 14, 690, 340] }, ...(yes(p.zones) ? [{ name: 'Server zone', box: [424, 14, 452, 340] as [number, number, number, number] }] : [])],
  nodes: [
    { id: 'stranger', name: 'Stranger', at: [92, 96], size: [136, 62], tone: 'rose' }, { id: 'laptop', name: 'Office laptop', at: [296, 96], size: [150, 62], tone: 'violet' }, { id: 'admin', name: 'Administrator', at: [296, 270], size: [150, 62], tone: 'violet' },
    { id: 'identity', name: 'Directory', at: [534, 96], size: [150, 62], tone: 'amber' }, { id: 'files', name: 'File server', at: [768, 96], size: [150, 62], tone: 'cyan' }, { id: 'backup', name: 'Backup', at: [768, 270], size: [150, 62], tone: 'cyan' }, { id: 'watch', name: 'Watch room', at: [534, 270], size: [150, 62], tone: 'mint' },
  ],
  connections: [{ from: 'stranger', to: 'laptop' }, { from: 'laptop', to: 'admin' }, { from: 'laptop', to: 'identity' }, { from: 'admin', to: 'identity', path: 'M371 270L414 270L414 116L459 116' }, { from: 'identity', to: 'files' }, { from: 'files', to: 'backup' }, { from: 'watch', to: 'identity' }, { from: 'watch', to: 'laptop', path: 'M459 284L440 284L440 336L198 336L198 96L221 96' }],
})
export interface Company { factor: boolean; tiers: boolean; zones: boolean; watch: boolean; offline: boolean }
export type Outcome = 'account only' | 'one laptop' | 'files read' | 'files lost for a day' | 'everything lost'
export function intrusion(c: Company): { frames: Frame<SystemState>[]; outcome: Outcome; hours: number; steps: number } {
  const off = c.watch ? [] : ['watch'], m: Moment[] = [{ text: 'Monday, 9:10. An invoice that is none. Somebody opens it, and types a password into a page that looks like the company’s own.', flows: ['rose stranger>laptop: mail'], values: { laptop: 'password known' }, off }]
  let hours = 0
  const end = (outcome: Outcome) => ({ frames: tell(m), outcome, hours, steps: m.length })
  if (c.factor) { m.push({ text: 'The password alone opens nothing. The sign-in asks for a passkey, which answers only to the genuine page. The stranger moves on to the next company.', flows: ['rose stranger>xlaptop: sign in'], values: { laptop: 'password known, useless' } }, { text: 'The password still has to be changed, and the mail reported. Somebody else may have got it too.', at: ['laptop', ...(c.watch ? ['watch'] : [])] }); return end('account only') }
  hours = 2
  m.push({ text: '11:00. The stranger signs in as this person, and runs a small program on the laptop. It has the rights of the person, no more.', flows: ['rose stranger>laptop: signed in'], values: { laptop: 'taken over' } })
  if (c.watch && c.zones) { m.push({ text: 'The laptop asks thirty machines whether they are there. It has never done that. Between the zones each question is refused, and written down. The watch room sees thirty refusals in a minute.', flows: ['rose laptop>xidentity: who is there?', 'mint watch>laptop: isolate'], values: { laptop: 'isolated', watch: 'alarm at 11:20' } }); hours = 2.2; m.push({ text: 'One laptop is set up again, one password is changed. The bakery hardly notices.', at: ['laptop', 'watch'] }); return end('one laptop') }
  hours = 26
  if (!c.tiers) m.push({ text: 'Tuesday. An administrator helps with a printer, and signs in on this very laptop. Their proof of identity now lies in its memory, and the stranger takes it.', flows: ['violet admin>laptop: signs in', 'rose laptop>admin: takes the ticket'], values: { admin: 'identity stolen' } })
  else m.push({ text: 'Tuesday. An administrator helps with a printer, with an account that is good for laptops only. The powerful account is used only on a computer of its own. There is nothing to find here.', flows: ['violet admin>laptop: small account'], values: { admin: 'kept apart' } })
  if (c.tiers) { hours = 50; m.push({ text: 'Wednesday. With the rights of one person, the stranger reads what this person may read: the files of the office. They are copied out.', flows: ['rose laptop>identity: as this person', 'amber identity>files: office files'], values: { files: 'some read' } }, c.watch ? { text: 'Forty gigabytes from one laptop at night. The watch room notices it, late but not too late.', flows: ['mint watch>laptop: isolate'], values: { watch: 'alarm', laptop: 'isolated' } } : { text: 'Nobody notices. The company learns it weeks later, from a letter that asks for money.', at: ['files'] }); return end('files read') }
  m.push({ text: 'With this identity, the directory opens everything. It is not deceived: the ticket is genuine.', flows: ['rose laptop>identity: as administrator'], values: { identity: 'obeys the stranger' } })
  if (c.watch) { hours = 27; m.push({ text: 'An administrator account at work on an office laptop: a rule was written for exactly this. Somebody is telephoned, and all sessions end.', flows: ['mint watch>identity: end sessions'], values: { watch: 'alarm', identity: 'sessions ended' } }, { text: 'In the hour between, files were read. It has to be found out which ones.', at: ['files', 'watch'], values: { files: 'some read' } }); return end('files read') }
  hours = 70
  m.push({ text: 'Thursday, 3:00. First the backups are deleted, then the files are encrypted. This order is common, because it leaves no way back.', flows: ['rose identity>files: encrypt', c.offline ? 'rose files>xbackup: delete' : 'rose files>backup: delete'], values: { files: 'encrypted', backup: c.offline ? 'out of reach' : 'deleted' } })
  m.push(c.offline ? { text: 'One copy could not be reached, and nobody could have deleted it. After a hard day the bakery works again. What was copied stays in strange hands.', flows: ['mint backup>files: restore'], values: { files: 'back on Friday' } } : { text: 'No files, no copies. On Friday there is a sheet of paper on the door.', at: ['files', 'backup'], values: { files: 'lost' } })
  return end(c.offline ? 'files lost for a day' : 'everything lost')
}
const underAttack = define<SystemState>({
  id: 'company-under-attack', size: [890, 368], Scene: systemScene(companyPlan as never),
  look: 'A small company from the inside: a laptop, an administrator, the directory that knows all accounts, files, a backup, and perhaps somebody who watches.',
  together: 'The stranger needs several steps: get in, find an identity that may do more, reach the files, destroy the copies. Each protection breaks another step. None of them has to be perfect, because all steps must succeed.',
  change: ['Switch the second factor on. It is the cheapest switch of all.', 'Switch on only the watch room. What does it save, and what not?', 'Switch on only the backup out of reach.'],
  limits: 'An invented company and one typical course, put together from many reports. Real intruders change their plan when something fails. Times are examples. Nothing here is a set of instructions, because the drawing shows what happens, and not how it is done.',
  parameters: [{ key: 'factor', name: 'Second factor', type: 'switch', value: false }, { key: 'tiers', name: 'Administrators work on computers of their own', type: 'switch', value: false }, { key: 'zones', name: 'Zones in the network', type: 'switch', value: false }, { key: 'watch', name: 'Somebody watches', type: 'switch', value: false }, { key: 'offline', name: 'A copy out of reach', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => intrusion(p as unknown as Company).frames, pace: 3400 },
  readings: (_, p) => { const r = intrusion(p as unknown as Company); return [['In the end', r.outcome], ['The stranger was inside for', r.hours === 0 ? 'no time' : r.hours < 24 ? `about ${Math.round(r.hours)} hours` : `about ${Math.round(r.hours / 24)} ${r.hours < 36 ? 'day' : 'days'}`]] },
  legend: [{ tone: 'rose', mark: 'dot', text: 'The stranger' }, { tone: 'violet', mark: 'dot', text: 'Ordinary work' }, { tone: 'amber', mark: 'dot', text: 'Used with rights that are too wide' }, { tone: 'mint', mark: 'dot', text: 'Defence' }],
  components: [
    { id: 'stranger', name: 'Stranger', purpose: 'Has time, and other companies on the list.', how: 'MITRE ATT&CK sorts what such people do into tactics. This first one is called initial access.', term: 'tactic', topic: 'threat-intelligence' },
    { id: 'laptop', name: 'Office laptop', purpose: 'Where work happens, and where mails are opened.', how: 'A program on it can report what is unusual, and cut it off. This is called EDR.', term: 'edr', topic: 'enterprise-security' },
    { id: 'admin', name: 'Administrator', purpose: 'May do everything, so should do little.', how: 'Two accounts and two computers: one pair for mail, one for the directory.', security: 'This separation costs patience, and breaks the most important step of the intruder.', topic: 'enterprise-security' },
    { id: 'identity', name: 'Directory', purpose: 'Decides who may sign in where.', how: 'On Windows networks it is Active Directory. Whoever controls it controls the company.', term: 'active-directory', topic: 'windows-security' },
    { id: 'files', name: 'File server', purpose: 'Recipes, wages, orders.', how: 'It believes the directory.', topic: 'enterprise-security' },
    { id: 'backup', name: 'Backup', purpose: 'The way back.', how: 'It helps only if nobody inside can delete it, and if somebody has tried to restore it.', fails: 'A backup that hangs in the same network with the same accounts goes down with it.', topic: 'incident-response' },
    { id: 'watch', name: 'Watch room', purpose: 'Notices, and acts.', how: 'It needs logs from everywhere, a few good rules, and a person who may switch something off.', term: 'soc', topic: 'security-operations' },
  ],
  steps: [
    { title: 'Without anything', text: 'One mail on Monday, an empty company on Thursday. Follow every step, and ask where it could have ended.', frames: [0, -1] },
    { title: 'A second factor', text: 'The whole story ends after its first sentence.', set: { factor: true }, frames: [0, -1] },
    { title: 'Zones and somebody who watches', text: 'The stranger is inside, and is noticed at the first look round.', technical: 'Looking round is the tactic called discovery. It is hard to do quietly in a network in which most questions are refused.', set: { zones: true, watch: true }, frames: [0, -1] },
    { title: 'Only a copy', text: 'Everything else failed. The company survives, with one very bad day.', set: { offline: true }, frames: [0, -1], offer: ['factor', 'tiers', 'zones', 'watch', 'offline'] },
  ],
})

export const stories: Visualization[] = [layersOfDefence, signAndVerify, measuredBoot, deviceLifecycle, appSandbox, injectionPath, softwareFactory, kerberosTicket, underAttack]
