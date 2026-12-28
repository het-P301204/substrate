import { instructions, program, programBytes } from '@/labs/defence/files'
import { Arrow, Box, Part, Tag, Wire } from '../shared/kit'
import { define, type SceneProps, type Tone, type Visualization } from '../types'
import { CELLS, duties, HIGH, HIT, hold, inWords, late, letterSets, LINES, methods, modes, picture, power, publicValues, rents, rows, SECRET, spans, speculate, WIDE, WORD, type Mode, type Rent, type RowSetup, type SpeculationState, type TraceSetup } from './models'

const grey = (x: number) => `rgb(${Math.round(x)} ${Math.round(x * 0.93)} ${Math.round(x * 0.8)})`

/* ---- One cipher, three modes ---- */
type ModeState = ReturnType<typeof modes>
const Picture = ({ x, y, k, values, mark }: { x: number; y: number; k: number; values: number[]; mark?: boolean }) => <g shapeRendering="crispEdges">{values.map((v, i) => <rect key={i} x={x + (i % WIDE) * k} y={y + Math.floor(i / WIDE) * k} width={k} height={k} fill={grey(v)} stroke="none" />)}<rect x={x} y={y} width={WIDE * k} height={HIGH * k} fill="none" stroke="var(--line-strong)" />{mark && <rect x={x + (HIT % WIDE) * k - 3} y={y + Math.floor(HIT / WIDE) * k - 3} width={k + 6} height={k + 6} fill="none" stroke="var(--rose)" strokeWidth="3" />}</g>
function ModeScene({ state: s, p }: SceneProps<ModeState>) {
  const k = 10.5, w = WIDE * k, top = 58
  return <>
    <Part id="plain" hit={[14, 30, w + 12, HIGH * k + 40]}><Tag x={20 + w / 2} y={42} strong>Your picture</Tag><Picture x={20} y={top} k={k} values={picture} /></Part>
    <Part id="sealed" hit={[308, 30, w + 12, HIGH * k + 40]}><Tag x={314 + w / 2} y={42} strong>What travels</Tag><Picture x={314} y={top} k={k} values={s.sealed} mark={p.touched as boolean} /></Part>
    <Part id="opened" hit={[602, 30, w + 12, HIGH * k + 40]}><Tag x={608 + w / 2} y={42} strong>What the receiver sees</Tag>{s.opened ? <Picture x={608} y={top} k={k} values={s.opened} mark={p.touched as boolean} /> : <g><rect x={608} y={top} width={w} height={HIGH * k} rx={8} fill="none" stroke="var(--rose)" strokeWidth="2.5" strokeDasharray="7 6" /><Tag x={608 + w / 2} y={top + 74} strong>Refused</Tag><Tag x={608 + w / 2} y={top + 98} size={14}>the tag does not fit</Tag></g>}</Part>
    <Arrow d={`M${280} ${top + 78}L${306} ${top + 78}`} /><Arrow d={`M${574} ${top + 78}L${600} ${top + 78}`} />
    <Part id="tag" hit={[314, 226, w, 40]}><Tag x={314 + w / 2} y={251} mono size={14}>{s.tag ? `tag ${s.tag}…` : 'no tag'}</Tag></Part>
    <Tag x={20 + w / 2} y={251} size={14}>{WIDE * HIGH} blocks of 16 bytes</Tag><Tag x={608 + w / 2} y={251} size={14}>{s.kinds === 1 ? '' : `${s.kinds} different blocks on the way`}</Tag>
  </>
}
const cipherModes = define<ModeState>({
  id: 'cipher-modes', size: [880, 272], Scene: ModeScene, calm: true,
  look: 'A picture of a loaf, cut into 360 blocks of one colour each. In the middle the same picture, encrypted with AES. On the right, what comes out at the other end.',
  together: 'AES encrypts sixteen bytes at a time. What to do with the next sixteen is decided by the mode. If every block is treated alike, equal blocks stay equal, and the picture shows through. If a counter is mixed in, every block looks different. If a tag is added, a change is noticed as well.',
  change: ['Compare the three modes. The cipher and the key are the same in all of them.', 'Let somebody change one block on its way.'],
  limits: 'The encryption is real AES with 128 bits, tested against the examples of the standard, with a fixed key for this drawing. Each block has one colour, so that you can see it. In the first mode, the changed block is shown as noise of the same kind.',
  parameters: [{ key: 'mode', name: 'Mode', type: 'choice', value: 'ecb', options: [['ecb', 'Each block alone (ECB)'], ['ctr', 'With a counter (CTR)'], ['gcm', 'Counter and tag (GCM)']] }, { key: 'touched', name: 'Somebody changes one block', type: 'switch', value: false }],
  model: { kind: 'still', state: (p) => modes(p.mode as Mode, p.touched as boolean) },
  readings: (s) => [['Different blocks on the way', `${s.kinds} of ${s.blocks}`], ['A change is', s.tag ? (s.refused ? 'noticed, and refused' : 'would be noticed') : 'not noticed']],
  says: (s, p) => p.mode === 'ecb' ? 'Four colours went in, and four kinds of blocks came out. The loaf is still there.' : s.refused ? 'One block was changed. The tag does not fit, and the receiver shows nothing at all.' : p.touched && p.mode === 'ctr' ? 'Nothing can be seen on the way. But the changed block opens to another colour, and nobody says a word.' : 'Every block looks different. Nothing can be seen on the way.',
  legend: [{ tone: 'plain', mark: 'fill', text: 'One square is one block of 16 bytes' }, { tone: 'rose', mark: 'line', text: 'The block that somebody changed' }],
  components: [
    { id: 'plain', name: 'Your picture', purpose: 'Has large areas of the same colour.', how: 'So do real data: empty fields, repeated headings, zeros. Patterns are normal.', term: 'block-cipher', topic: 'symmetric-encryption' },
    { id: 'sealed', name: 'What travels', purpose: 'Should look like chance.', how: 'With a counter, the cipher makes a stream of random-looking bytes, and lays it over the picture.', security: 'The starting number may never be used twice with the same key. Two pictures under the same stream can be compared with each other.', term: 'nonce', topic: 'symmetric-encryption', now: (s) => `${s.kinds} different blocks` },
    { id: 'opened', name: 'What the receiver sees', purpose: 'Should be your picture, or nothing.', how: 'Showing a changed picture without a warning is worse than showing none.', topic: 'symmetric-encryption' },
    { id: 'tag', name: 'Tag', purpose: 'Notices every change.', how: 'Sixteen bytes that depend on the key and on all blocks. This is called authenticated encryption.', term: 'authenticated-encryption', topic: 'symmetric-encryption' },
  ],
  steps: [
    { title: 'The loaf shows through', text: 'Every block alone. Equal blocks stay equal, and nobody needs the key to see the loaf.', lit: ['sealed'] },
    { title: 'With a counter', text: 'The same cipher, the same key. Now even equal blocks look different.', set: { mode: 'ctr' }, lit: ['sealed'], offer: ['mode'] },
    { title: 'Changed on its way', text: 'Hidden is not the same as protected. One block was changed, and the picture opens without a complaint.', set: { mode: 'ctr', touched: true }, lit: ['opened'] },
    { title: 'With a tag', text: 'The receiver notices the change, and refuses everything.', technical: 'Opened data must not be used before the tag has been checked. Good libraries do not hand it out earlier.', set: { mode: 'gcm', touched: true }, lit: ['tag', 'opened'], offer: ['mode', 'touched'] },
  ],
})

/* ---- How long does a password hold? ---- */
type HoldState = ReturnType<typeof hold>
const LOW = -3, TOP = 24, along = (e: number) => 40 + ((Math.max(LOW, Math.min(TOP, e)) - LOW) / (TOP - LOW)) * 800
function HoldScene({ state: s, p }: SceneProps<HoldState>) {
  const set = letterSets[p.set as string], tone: Tone = s.exponent < 7.5 ? 'rose' : s.exponent < 10 ? 'amber' : 'mint', n = p.length as number
  return <>
    <Part id="password" hit={[36, 20, 808, 64]}><rect x={40} y={24} width={800} height={56} rx={9} fill="var(--sunken)" stroke="var(--line-strong)" /><Tag x={440} y={59} mono size={p.set === 'words' && n > 7 ? 15 : 20}>{set[2](n)}</Tag></Part>
    <Part id="time" hit={[36, 108, 808, 60]}><rect x={40} y={122} width={800} height={26} rx={5} fill="var(--sunken)" stroke="none" /><rect x={40} y={122} width={Math.max(3, along(s.exponent) - 40)} height={26} rx={5} fill={`var(--${tone})`} stroke="none" /><Tag x={Math.max(110, Math.min(770, along(s.exponent)))} y={112} strong>{inWords(s.exponent)}</Tag></Part>
    {spans.map(([e, name], i) => <g key={name}><line x1={along(e)} x2={along(e)} y1={150} y2={i % 2 ? 184 : 164} stroke="var(--line-strong)" strokeWidth="1.5" /><Tag x={along(e)} y={i % 2 ? 200 : 180} size={13}>{name}</Tag></g>)}
    <Part id="bits" hit={[36, 218, 390, 50]}><Tag x={40} y={248} anchor="start" size={15}>{`${Math.round(s.bits)} bits: 2 to the power of ${Math.round(s.bits)} possibilities`}</Tag></Part>
    <Part id="speed" hit={[460, 218, 384, 50]}><Tag x={840} y={248} anchor="end" size={15}>{`10 to the power of ${p.speed} guesses each second`}</Tag></Part>
  </>
}
const passwordCost = define<HoldState>({
  id: 'password-cost', size: [880, 276], Scene: HoldScene, calm: true,
  look: 'A password that a computer has chosen by chance, and the time that somebody needs to guess it who has stolen the list of hashes. Every mark on the scale is far more than the one before it.',
  together: 'Three things count: how many letters, out of how many different ones, and how quickly one guess can be checked. You choose the first two. The third is chosen by whoever stores the password, with a slow hash.',
  change: ['Add one letter, and see how far the bar moves.', 'Change from a fast hash to a slow one: from 10 to the power of 10 down to 4.', 'Try whole words from a list.'],
  limits: 'Only for passwords chosen by chance. A name with a year is guessed at once, whatever its length, because lists of real passwords are tried first. The speeds are examples to compare, and no measurements. A salt is assumed, so that each password must be attacked by itself.',
  parameters: [{ key: 'set', name: 'Made of', type: 'choice', value: 'small', options: Object.entries(letterSets).map(([k, v]): [string, string] => [k, v[0]]) }, { key: 'length', name: 'How many', type: 'range', value: 8, min: 3, max: 20, show: String }, { key: 'speed', name: 'Guesses each second, power of ten', type: 'range', value: 10, min: 1, max: 13, show: (v) => (v <= 3 ? `${v}: online, one at a time` : v <= 6 ? `${v}: slow password hash` : v <= 9 ? `${v}: one fast computer` : `${v}: fast hash, special machines`) }],
  model: { kind: 'still', state: (p) => hold(p.set as string, Math.min(p.length as number, p.set === 'words' ? 10 : 20), p.speed as number) },
  readings: (s) => [['Possibilities', `${Math.round(s.bits)} bits`], ['Holds on average for', inWords(s.exponent)]],
  says: (s) => `On average it is found after ${inWords(s.exponent).replace('longer than', 'more time than')}.`,
  legend: [{ tone: 'rose', mark: 'fill', text: 'Less than a year' }, { tone: 'amber', mark: 'fill', text: 'Up to some three hundred years' }, { tone: 'mint', mark: 'fill', text: 'Long enough, also for faster machines' }],
  components: [
    { id: 'password', name: 'The password', purpose: 'An example of the chosen kind.', how: 'It must come from a generator. What people think of is much easier to guess than its length suggests.', security: 'This one is now printed on a page, so it is worthless.', topic: 'hashing-passwords' },
    { id: 'time', name: 'Time', purpose: 'How long guessing takes on average.', how: 'Half of all possibilities, divided by the speed.', topic: 'hashing-passwords', now: (s) => inWords(s.exponent) },
    { id: 'bits', name: 'Bits', purpose: 'A measure for the number of possibilities.', how: 'One bit more doubles the work. A letter from 26 adds 4.7 bits, a word from a list of 7,776 adds 12.9.', term: 'entropy', topic: 'hashing-passwords' },
    { id: 'speed', name: 'Guesses each second', purpose: 'Decided by the hash that was used.', how: 'SHA-256 is made to be fast. Argon2 needs time and a lot of memory for each guess, on purpose.', term: 'key-derivation', topic: 'hashing-passwords' },
  ],
  steps: [
    { title: 'Eight small letters', text: 'With a fast hash, they hold for some seconds.', lit: ['time'] },
    { title: 'A slow hash', text: 'The same password, stored with care. Each guess costs a million times more.', set: { speed: 4 }, lit: ['speed', 'time'], offer: ['speed'] },
    { title: 'Longer', text: 'Sixteen letters hold, even against a fast hash. Length beats strange signs.', set: { length: 16 }, lit: ['bits', 'time'], offer: ['length', 'set'] },
    { title: 'Five words', text: 'Easy to remember, and strong, if chance has chosen them.', set: { set: 'words', length: 5, speed: 6 }, lit: ['password', 'time'], offer: ['set', 'length', 'speed'] },
  ],
})

/* ---- Quantum computers ---- */
interface QuantumState { values: number[]; late: number; quantum: boolean }
function QuantumScene({ state: s, p }: SceneProps<QuantumState>) {
  const x = (b: number) => 330 + b * 1.36, keep = p.keep as number, change = p.change as number, machine = p.machine as number, t = (y: number) => 60 + y * 13
  return <>
    <line x1={x(100)} x2={x(100)} y1={26} y2={252} stroke="var(--line-strong)" strokeDasharray="4 5" /><Tag x={x(100) + 6} y={22} size={13} anchor="start">enough, about 100 bits</Tag>
    {methods.map((m, i) => { const v = s.values[i], y = 34 + i * 31, tone: Tone = v < 1 ? 'rose' : v < 100 ? 'amber' : 'mint'; return <Part key={m.id} id={m.id} hit={[14, y - 3, 850, 29]}><Tag x={24} y={y + 17} anchor="start" strong size={14.5}>{m.name}</Tag><Tag x={176} y={y + 17} anchor="start" size={13.5}>{m.work}</Tag><rect x={330} y={y + 1} width={m.now * 1.36} height={20} rx={4} fill="none" stroke="var(--line-strong)" /><rect x={330} y={y + 1} width={Math.max(3, v * 1.36)} height={20} rx={4} fill={`var(--${tone})`} stroke="none" /><Tag x={Math.max(x(v), x(0)) + 12} y={y + 17} anchor="start" size={14}>{v < 1 ? 'broken' : `${v}`}</Tag></Part> })}
    <Part id="clock" hit={[14, 262, 850, 104]}>
      <Tag x={24} y={284} anchor="start" strong size={14.5}>A secret from today</Tag>
      <rect x={t(0)} y={296} width={change * 13} height={20} fill="var(--violet)" stroke="none" rx={3} /><rect x={t(change)} y={296} width={keep * 13} height={20} fill="var(--cyan)" stroke="none" rx={3} />
      <line x1={t(machine)} x2={t(machine)} y1={288} y2={342} stroke="var(--rose)" strokeWidth="3" /><Tag x={t(machine) + 8} y={340} anchor="start" size={14}>{`machine in ${machine} years, if ever`}</Tag>
      {s.late > 0 && <rect x={t(machine)} y={296} width={s.late * 13} height={20} fill="var(--rose)" opacity={0.75} stroke="none" />}
      <Tag x={24} y={361} anchor="start" size={13.5}>now</Tag><path d={`M${t(0)} 325L${t(60)} 325`} stroke="var(--line-strong)" />{[10, 20, 30, 40, 50, 60].map((y) => <Tag key={y} x={t(y)} y={361} size={13}>{y}</Tag>)}
    </Part>
  </>
}
const quantumThreat = define<QuantumState>({
  id: 'quantum-threat', size: [880, 372], Scene: QuantumScene, calm: true,
  look: 'Seven methods, each with its strength in bits. Below them, a line of years for a secret that is sent today.',
  together: 'A large quantum computer would run two known algorithms. Shor’s breaks everything that rests on factors and curves. Grover’s only makes searching faster, and a longer key makes up for it. The new methods rest on other problems. And who records today can wait, so what counts is how long a secret has to last.',
  change: ['Switch the quantum computer on.', 'Think of patient records that must stay secret for 30 years, and move the three sliders.'],
  limits: 'Nobody has built such a machine, and nobody knows when or whether it will come. The bits are the usual estimates of the best known attacks. For AES-128, Grover’s 64 bits are a number on paper: the steps can hardly be shared among many machines, and NIST still regards AES-128 as safe. For ML-KEM and ML-DSA, the 192 bits are NIST’s figure for ordinary computers. For quantum computers there are only estimates, and some are a little lower. The new methods have been studied for less time than the old ones.',
  parameters: [{ key: 'quantum', name: 'A large quantum computer exists', type: 'switch', value: false }, { key: 'keep', name: 'The secret must last', type: 'range', value: 15, min: 1, max: 40, show: (v) => `${v} years` }, { key: 'change', name: 'Changing over takes', type: 'range', value: 7, min: 1, max: 15, show: (v) => `${v} years` }, { key: 'machine', name: 'The machine comes in', type: 'range', value: 15, min: 3, max: 40, show: (v) => `${v} years` }],
  model: { kind: 'still', state: (p) => ({ values: methods.map((m) => (p.quantum ? m.then : m.now)), late: late(p.keep as number, p.change as number, p.machine as number), quantum: p.quantum as boolean }) },
  readings: (s) => [['Too late by', s.late ? `${s.late} years` : 'nothing'], ['Broken', s.quantum ? 'three of seven' : 'none']],
  says: (s) => s.late ? `Secrets sent just before the change could be read ${s.late} years before they expire.` : 'With these numbers, everything expires before the machine arrives.',
  legend: [{ tone: 'mint', mark: 'fill', text: 'Strong' }, { tone: 'amber', mark: 'fill', text: 'Weaker on paper' }, { tone: 'rose', mark: 'fill', text: 'Broken, or readable too early' }, { tone: 'violet', mark: 'fill', text: 'Time for changing over' }, { tone: 'cyan', mark: 'fill', text: 'Time that the secret must last' }],
  components: [
    ...methods.map((m) => ({ id: m.id, name: m.name, purpose: `It ${m.work}.`, how: m.by === 'Shor' ? 'Rests on a problem that Shor’s algorithm solves quickly. Longer keys do not help in the end.' : m.by === 'Grover' ? 'Grover’s algorithm needs the square root of the steps. Twice the key length makes up for it.' : 'Rests on lattices. No fast quantum algorithm is known for them. That is no proof that there is none.', term: m.id === 'rsa' ? 'rsa' : m.id.startsWith('ml') ? 'post-quantum-crypto' : m.by === 'Grover' ? 'aes' : 'elliptic-curve', topic: 'post-quantum' })),
    { id: 'clock', name: 'A secret from today', purpose: 'Shows whether you are in a hurry.', how: 'If changing over and keeping secret together take longer than the machine, some secrets come out too early. Signatures are different: they only have to hold until they are checked.', topic: 'post-quantum', now: (s: QuantumState) => (s.late ? `too late by ${s.late} years` : 'in time') },
  ],
  steps: [
    { title: 'Today', text: 'All seven are strong enough for ordinary computers.', lit: ['rsa', 'ecdh', 'ed'] },
    { title: 'With a large quantum computer', text: 'Three fall at once. They are the ones that open nearly every connection today.', set: { quantum: true }, lit: ['rsa', 'ecdh', 'ed'] },
    { title: 'Only thinner', text: 'Symmetric methods stay useful. AES-256 has more than enough in reserve.', set: { quantum: true }, lit: ['aes128', 'aes256'] },
    { title: 'Why begin before it exists?', text: 'Somebody can record today and open later. For secrets with a long life, the date of the machine is not the date that counts.', set: { quantum: true, keep: 30 }, lit: ['clock'], offer: ['keep', 'change', 'machine'] },
  ],
})

/* ---- A guess that leaves a trace ---- */
function SpeculationScene({ state: s }: SceneProps<SpeculationState>) {
  return <>
    <Part id="list" hit={[14, 14, 500, 92]}><Tag x={24} y={34} anchor="start" strong size={14.5}>A list with eight numbers</Tag>{Array.from({ length: 11 }, (_, i) => { const own = i < 8, now = s.loaded === i; return <g key={i} data-ink={now ? (own ? 'cyan' : 'rose') : 'plain'}><rect x={24 + i * 43} y={48} width={39} height={40} rx={5} fill={now ? `var(--${own ? 'cyan' : 'rose'})` : own ? 'var(--raised)' : 'var(--sunken)'} stroke={own ? 'var(--line-strong)' : 'var(--rose)'} strokeDasharray={own ? undefined : '4 4'} /><text x={43.5 + i * 43} y={73} textAnchor="middle" style={{ fill: now ? 'var(--on-accent)' : own ? 'var(--text)' : 'var(--text-3)', fontSize: 15 }}>{own ? publicValues[i] : i === 9 ? (s.times || now ? SECRET : '?') : '?'}</text></g> })}<Tag x={440} y={104} size={13}>belongs to somebody else</Tag></Part>
    <Part id="check"><Box x={640} y={62} w={190} h={64} name={`Is ${s.index} below 8?`} note={s.stage} tone="amber" on={s.stage === 'waits for the size'} /></Part>
    <Part id="guess"><Box x={640} y={150} w={190} h={54} name={s.stage === 'waits at the barrier' || (!s.guess && s.stage !== 'guesses') ? 'No guess' : 'The guess: yes'} tone={s.guess ? 'violet' : 'plain'} on={!!s.guess} /></Part>
    <Part id="register"><Box x={300} y={150} w={220} h={54} name="Register" value={s.register ? `holds ${s.register}` : s.undone ? 'empty again' : 'empty'} tone={s.register ? 'cyan' : 'plain'} on={!!s.register} /></Part>
    <Part id="cache" hit={[14, 196, 850, 78]}><Tag x={24} y={214} anchor="start" strong size={14.5}>A table with sixteen lines. Which of them are in the cache?</Tag>{Array.from({ length: LINES }, (_, i) => { const on = s.warm.includes(i); return <g key={i}><rect x={24 + i * 52} y={224} width={47} height={34} rx={5} fill={on ? 'var(--amber)' : 'var(--raised)'} stroke="var(--line-strong)" /><text x={47.5 + i * 52} y={247} textAnchor="middle" style={{ fill: on ? 'var(--on-accent)' : 'var(--text-2)', fontSize: 15 }}>{i}</text></g> })}</Part>
    <Part id="watch" hit={[14, 280, 850, 76]}><Tag x={24} y={296} anchor="start" strong size={14.5}>{s.times ? 'Time for each line, measured by another program' : 'Another program has not measured yet'}</Tag>{s.times?.map((t, i) => <g key={i}><rect x={24 + i * 52} y={346 - t * 0.19} width={47} height={t * 0.19} rx={3} fill={t < 100 ? 'var(--rose)' : 'var(--line-strong)'} stroke="none" /></g>)}</Part>
  </>
}
const speculation = define<SpeculationState>({
  id: 'speculation-trace', size: [880, 362], Scene: SpeculationScene,
  look: 'A made-up processor. Above, a list of eight public numbers, with something behind it that belongs to somebody else. Below, a table, and the cache that remembers which of its lines were used.',
  together: 'The processor works ahead while a check is still waiting. If the guess was wrong, it takes back every result. But the cache keeps what was fetched, because the cache changes only speed, and never results. The gap lies between these two sentences.',
  change: ['Let the program ask for number nine, which is behind the list.', 'Put a barrier behind the check.'],
  limits: 'This shows the idea behind Spectre, variant 1, on a processor that does not exist. Times are invented. In reality the measurement is full of noise and has to be repeated many times, and which programs are affected depends on details. It is no recipe, and shows no code.',
  parameters: [{ key: 'inside', name: 'The program asks for', type: 'choice', value: 'behind', options: [['inside', 'number five, in the list'], ['behind', 'number nine, behind it']] }, { key: 'fence', name: 'A barrier behind the check', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => speculate(p.inside === 'inside', p.fence as boolean), pace: 3400 },
  legend: [{ tone: 'cyan', mark: 'fill', text: 'Loaded, and allowed' }, { tone: 'rose', mark: 'fill', text: 'Loaded only as a guess, or measured' }, { tone: 'amber', mark: 'fill', text: 'In the cache' }],
  components: [
    { id: 'list', name: 'The list', purpose: 'Eight numbers that everybody may see.', how: 'The program is written correctly. It checks every index.', topic: 'cpu-vulnerabilities' },
    { id: 'check', name: 'The check', purpose: 'Decides whether the index is allowed.', how: 'It needs the size of the list, which has to come from memory. That takes long for a processor.', topic: 'cpu-vulnerabilities', now: (s) => s.stage },
    { id: 'guess', name: 'The guess', purpose: 'Saves waiting time.', how: 'It follows what happened the last times. Somebody can train it with harmless questions.', term: 'spectre', topic: 'cpu-vulnerabilities' },
    { id: 'register', name: 'Register', purpose: 'Holds the result.', how: 'After a wrong guess it is as empty as before. For the program, nothing ever happened.', topic: 'cpu-registers' },
    { id: 'cache', name: 'Cache', purpose: 'Makes repeated reading fast.', how: 'It is not part of the results, so nobody thought of tidying it up.', term: 'cache', topic: 'cache-memory' },
    { id: 'watch', name: 'Another program', purpose: 'Only looks at the clock.', how: 'It may read its own table, and that is all it does. The time tells which line was used.', term: 'side-channel', topic: 'side-channels' },
  ],
  steps: [
    { title: 'Why processors guess', text: 'With an allowed index, the guess is right, and time is saved.', set: { inside: 'inside' }, frames: [0, -1] },
    { title: 'A wrong guess', text: 'The result is thrown away. The trace in the cache is not.', set: { inside: 'behind' }, frames: [0, -1] },
    { title: 'A barrier', text: 'The processor waits for the check. Nothing is read, and nothing remains. It costs time, so it is used only where it matters.', technical: 'Other repairs limit the index itself, so that even a wrong guess stays inside the list. The Linux kernel does this in many places.', set: { inside: 'behind', fence: true }, frames: [0, -1], offer: ['inside', 'fence'] },
  ],
})

/* ---- Rows that disturb each other ---- */
type RowState = ReturnType<typeof rows>
function RowScene({ state: s, p }: SceneProps<RowState>) {
  const x = (c: number) => 150 + c * 28 + Math.floor(c / WORD) * 14, cell = (c: number, y: number, on: boolean, tone?: string) => <rect key={c} x={x(c)} y={y} width={23} height={26} rx={4} fill={tone ? `var(--${tone})` : on ? 'color-mix(in srgb, var(--cyan) 45%, var(--surface))' : 'var(--sunken)'} stroke="var(--line-strong)" strokeWidth={tone ? 0 : 1} />
  const bit = (c: number, row: number) => (c * 7 + row * 5) % 3 !== 0, busy = Math.min(1, s.between / 1100)
  return <>
    {[0, 1, 2, 3, 4].map((r) => { const y = 36 + r * 44, id = r === 2 ? 'victim' : r === 1 || r === 3 ? 'busy' : 'far'; return <Part key={r} id={id} hit={[20, y - 6, 850, 38]}><Tag x={138} y={y + 19} anchor="end" size={14.5} strong={r === 2}>{r === 2 ? 'Row 3' : r === 1 || r === 3 ? `Row ${r + 1}, opened` : `Row ${r + 1}`}</Tag>{Array.from({ length: CELLS }, (_, c) => cell(c, y, bit(c, r), r === 2 && s.flipped.includes(c) ? 'rose' : undefined))}{(r === 1 || r === 3) && <Wire d={`M146 ${y + 32}L${x(CELLS - 1) + 26} ${y + 32}`} tone="amber" flow={busy} width={2} />}</Part> })}
    <Part id="spare" hit={[140, 258, 730, 56]}>{s.words.map((w, i) => <g key={i}><path d={`M${x(i * WORD)} 262L${x(i * WORD + WORD - 1) + 23} 262`} stroke="var(--line-strong)" strokeWidth="2" /><Tag x={(x(i * WORD) + x(i * WORD + WORD - 1) + 23) / 2} y={284} size={14.5} strong tone={w === 'right' ? undefined : w === 'wrong' ? 'rose' : w === 'repaired' ? 'mint' : 'amber'}>{{ right: 'right', wrong: 'wrong, and nobody knows', repaired: 'one bit, repaired', noticed: 'two bits, noticed' }[w]}</Tag></g>)}</Part>
    <Tag x={138} y={284} anchor="end" size={14}>Row 3, read</Tag>
    <Part id="refresh" hit={[20, 300, 850, 34]}><Tag x={24} y={324} anchor="start" size={14.5}>{`Between two refreshes of row 3, its neighbours are opened about ${Math.round(s.between).toLocaleString('en')},000 times${p.watch ? '. Then somebody notices' : ''}.`}</Tag></Part>
  </>
}
const rowhammer = define<RowState>({
  id: 'rowhammer-rows', size: [890, 340], Scene: RowScene,
  look: 'Five rows of a memory chip, with 24 cells in each. The rows above and below the third are opened again and again. The third is never touched.',
  together: 'A cell is a tiny bucket of charge that leaks. Before it is empty, it is refreshed. Opening a neighbouring row makes some cells leak a little faster. If that happens often enough between two refreshes, a bit changes in a row that nobody wrote to.',
  change: ['Open the neighbours more often, and watch the third row.', 'Refresh twice as often.', 'Add spare bits. They repair one wrong bit in a word, and notice two.'],
  limits: 'Six weak cells were chosen for this drawing. The weakest flips after 139,000 openings, the smallest number that Kim and others reported in 2014. Later chips are different, and patterns have been found that get round the watchers built into them. It says nothing about any product, and gives no way of doing it.',
  parameters: [{ key: 'opens', name: 'Openings in 64 ms', type: 'range', value: 100, min: 0, max: 1100, step: 20, show: (v) => (v ? `${v.toLocaleString('en')},000` : 'none') }, { key: 'twice', name: 'Refresh twice as often', type: 'switch', value: false }, { key: 'watch', name: 'A watcher refreshes the neighbours', type: 'switch', value: false }, { key: 'ecc', name: 'Spare bits (ECC)', type: 'switch', value: false }],
  model: { kind: 'still', state: (p) => rows(p as unknown as RowSetup) }, calm: true,
  readings: (s) => [['Bits changed in row 3', String(s.flipped.length)], ['Words read wrongly', String(s.words.filter((w) => w === 'wrong').length)]],
  says: (s, p) => !s.flipped.length ? 'Row 3 still holds what was written.' : p.ecc ? `${s.flipped.length} bits have changed. The spare bits repair or notice what they can.` : `${s.flipped.length} ${s.flipped.length === 1 ? 'bit has' : 'bits have'} changed in a row that nobody wrote to.`,
  legend: [{ tone: 'cyan', mark: 'fill', text: 'A cell that holds a 1' }, { tone: 'amber', mark: 'line', text: 'A row that is opened again and again' }, { tone: 'rose', mark: 'fill', text: 'A bit that has changed' }],
  components: [
    { id: 'busy', name: 'Rows 2 and 4', purpose: 'Are read, very often.', how: 'Reading is allowed. This is why a program needs no special rights for it.', term: 'rowhammer', topic: 'cpu-vulnerabilities' },
    { id: 'victim', name: 'Row 3', purpose: 'Belongs perhaps to another program.', how: 'Memory protection forbids writing here. Nobody has written.', security: 'The wall between programs is a rule for addresses. The cells know nothing about it.', topic: 'memory-protection', now: (s) => (s.flipped.length ? `${s.flipped.length} changed` : 'unchanged') },
    { id: 'far', name: 'Rows 1 and 5', purpose: 'Are one row further away.', how: 'They suffer much less.', topic: 'cpu-vulnerabilities' },
    { id: 'refresh', name: 'Refresh', purpose: 'Fills the buckets again.', how: 'Every 64 milliseconds as a rule. More often helps, and costs speed and power.', topic: 'ram-rom' },
    { id: 'spare', name: 'Spare bits', purpose: 'Notice and repair.', how: 'Usual codes repair one wrong bit in a word and notice two. Three can slip through.', topic: 'memory-protection' },
  ],
  steps: [
    { title: 'Everything is quiet', text: 'The neighbours are opened a hundred thousand times. No cell minds.', lit: ['victim'] },
    { title: 'Too often', text: 'The weakest cells lose their charge before the next refresh.', set: { opens: 600 }, lit: ['busy', 'victim'], offer: ['opens'] },
    { title: 'Three answers', text: 'Refresh more often, watch the neighbours, or add spare bits. Real memory uses several together.', set: { opens: 600, ecc: true }, lit: ['spare', 'refresh'], offer: ['twice', 'watch', 'ecc'] },
  ],
})

/* ---- What power gives away ---- */
type TraceState = ReturnType<typeof power>
function TraceScene({ state: s }: SceneProps<TraceState>) {
  const w = 101, x = (i: number) => 40 + (i / s.slot) * w, y = (v: number) => Math.max(46, Math.min(203, 176 - v * 56))
  return <>
    {s.bits.map((_, b) => <rect key={b} x={40 + b * w} y={44} width={w} height={160} fill={b % 2 ? 'var(--sunken)' : 'none'} opacity={0.7} stroke="none" />)}
    <Part id="trace" hit={[36, 44, 816, 162]}><path d={`M${s.points.map((v, i) => `${x(i + 0.5).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}`} fill="none" stroke="var(--amber)" strokeWidth="2.4" strokeLinejoin="round" /><line x1={40} x2={848} y1={y(0.85)} y2={y(0.85)} stroke="var(--violet)" strokeDasharray="5 5" /></Part>
    <Part id="secret" hit={[36, 12, 816, 30]}>{s.bits.map((b, i) => <Tag key={i} x={40 + (i + 0.5) * w} y={34} strong size={19} mono>{b}</Tag>)}</Part>
    <Part id="reader" hit={[36, 212, 816, 44]}>{s.read.map((b, i) => <Tag key={i} x={40 + (i + 0.5) * w} y={242} strong size={19} mono tone={b === s.bits[i] ? undefined : 'rose'}>{b}</Tag>)}</Part>
    <Tag x={30} y={280} anchor="start" size={14}>Above: the secret bits. Below: what somebody reads from the curve alone.</Tag>
  </>
}
const powerTrace = define<TraceState>({
  id: 'power-trace', size: [880, 294], Scene: TraceScene, calm: true,
  look: 'The power that a made-up chip draws while it works through a secret number, bit by bit. Each strip is one bit.',
  together: 'For a 0 the chip does one calculation, for a 1 it does two. The result is right and the program has no mistake. But two calculations need more power than one, and whoever sees the curve can read the bits off it.',
  change: ['Change the secret. The curve follows.', 'Let the chip always do both calculations.', 'Add noise, and then let somebody measure many times.'],
  limits: 'Invented curve, invented chip. Real measurements are much less clear, and need equipment on the device and mathematics. The drawing explains why chips for keys are built differently. It does not say how to attack one.',
  parameters: [{ key: 'secret', name: 'The secret number', type: 'range', value: 181, min: 1, max: 255, show: (v) => `${v} = ${v.toString(2).padStart(8, '0')}` }, { key: 'remedy', name: 'Remedy', type: 'choice', value: 'none', options: [['none', 'None'], ['same', 'Always the same work'], ['noise', 'Noise']] }, { key: 'runs', name: 'Somebody averages over', type: 'range', value: 1, min: 1, max: 200, step: 1, show: (v) => (v === 1 ? 'one measurement' : `${v} measurements`), when: (p) => p.remedy === 'noise' }],
  model: { kind: 'still', state: (p) => power(p as unknown as TraceSetup) },
  readings: (s) => [['Bits read rightly', `${s.right} of 8`]],
  says: (s, p) => p.remedy === 'same' ? 'Every strip looks the same. The curve says nothing about the bits. What is still right is luck.' : s.known ? 'All eight bits can be read from the curve.' : 'The noise hides some of the bits.',
  legend: [{ tone: 'amber', mark: 'line', text: 'Power' }, { tone: 'violet', mark: 'dash', text: 'Above this line, somebody reads a 1' }],
  components: [
    { id: 'secret', name: 'The secret', purpose: 'Is used, and never sent.', how: 'In a real key there are hundreds or thousands of bits.', topic: 'encryption-hardware' },
    { id: 'trace', name: 'The curve', purpose: 'A by-product of every calculation.', how: 'Each switching transistor needs a little charge. More work, more power. Time, heat, sound and radio waves are by-products too.', term: 'side-channel', topic: 'side-channels' },
    { id: 'reader', name: 'What is read', purpose: 'The secret, seen from outside.', how: 'No protection was broken. The chip told it.', topic: 'side-channels', now: (s) => `${s.right} of 8 right` },
  ],
  steps: [
    { title: 'A chip that talks', text: 'One hill for a 0, two hills for a 1. Read it yourself.', lit: ['trace'], offer: ['secret'] },
    { title: 'Always the same', text: 'The chip does both calculations every time, and throws one away if it is not needed. It costs time, and the curve falls silent.', set: { remedy: 'same' }, lit: ['trace', 'reader'], offer: ['secret'] },
    { title: 'Noise only delays', text: 'With noise, one measurement is not enough.', set: { remedy: 'noise' }, lit: ['reader'], offer: ['runs'] },
    { title: 'Many measurements', text: 'Noise is different each time, and the secret is not. On average the noise disappears. So good chips also change the way they calculate, each time.', technical: 'This is called masking: the secret is split by chance into parts that are worked on separately.', set: { remedy: 'noise', runs: 200 }, lit: ['reader'], offer: ['runs', 'remedy'] },
  ],
})

/* ---- A program file ---- */
interface FileState { chosen: string; as: string }
const partTone: Tone[] = ['rose', 'plain', 'violet', 'amber', 'plain', 'violet', 'cyan', 'mint']
const shown = (v: number, as: string) => (as === 'letters' ? (v >= 32 && v < 127 ? String.fromCharCode(v) : '·') : v.toString(16).padStart(2, '0'))
function FileScene({ state: s }: SceneProps<FileState>) {
  const w = 46, h = 25, code = program.find((x) => x.id === 'code')!
  return <>
    {program.map((part, n) => <Part key={part.id} id={part.id}>{part.bytes.map((v, i) => { const at = part.from + i, x = 74 + (at % 16) * w, y = 18 + Math.floor(at / 16) * h, tone = partTone[n]; return <g key={at}><rect x={x} y={y} width={w - 2} height={h - 2} rx={3} fill={tone === 'plain' ? 'var(--sunken)' : `color-mix(in srgb, var(--${tone}) 22%, var(--surface))`} stroke="none" /><text x={x + w / 2 - 1} y={y + 16.5} textAnchor="middle" fontFamily="var(--font-mono)" style={{ fill: 'var(--text)', fontSize: 13.5 }}>{shown(v, s.as)}</text></g> })}</Part>)}
    {Array.from({ length: Math.ceil(programBytes.length / 16) }, (_, r) => <Tag key={r} x={62} y={34 + r * h} anchor="end" size={12.5} mono>{(r * 16).toString(16).padStart(2, '0')}</Tag>)}
    <Tag x={24} y={324} anchor="start" size={14}>{`${code.bytes.length} of ${programBytes.length} bytes are instructions. The rest says how to start it, and what to print.`}</Tag>
  </>
}
const programFile = define<FileState>({
  id: 'program-file', size: [824, 338], Scene: FileScene, calm: true,
  look: 'A complete program for Linux, byte by byte. It prints one line and ends. Each colour is one part of the file.',
  together: 'The beginning says what kind of file this is and where the first instruction lies. A small table says what belongs into memory, and with which rights. Then come the instructions, and last the text. The kernel reads the first parts, and the processor only the instructions.',
  change: ['Choose a part, and read what it says.', 'Show the bytes as letters. Where do words appear?'],
  limits: 'Written by hand, byte by byte, so that nothing superfluous is in it. Programs from a compiler have a list of sections, names of functions and libraries, and are a hundred times larger. The structure is the same.',
  parameters: [{ key: 'as', name: 'Show the bytes as', type: 'choice', value: 'numbers', options: [['numbers', 'hexadecimal numbers'], ['letters', 'letters']] }],
  model: { kind: 'still', state: (p) => ({ chosen: '', as: p.as as string }) },
  legend: [{ tone: 'rose', mark: 'fill', text: 'Magic number' }, { tone: 'violet', mark: 'fill', text: 'Processor, and what goes into memory' }, { tone: 'amber', mark: 'fill', text: 'Address of the beginning' }, { tone: 'cyan', mark: 'fill', text: 'Instructions' }, { tone: 'mint', mark: 'fill', text: 'Text' }],
  components: program.map((part) => ({ id: part.id, name: part.name, purpose: part.says, how: { magic: 'Tools look here first, and never at the name of the file.', kind: 'Read with the wrong order, every number in the file would be nonsense.', machine: 'On a processor of another kind the kernel refuses to start it.', entry: 'The processor begins here, and knows nothing about functions.', tables: 'The remaining numbers say where the tables are and how large. Tools rely on them, so false numbers are a popular way to confuse tools.', segment: 'Readable and executable, and not writable. That is good practice: what can be run should not be changed while it runs.', code: `${instructions.map((i) => i[2]).slice(0, 5).join(', ')}, and three more. The two syscalls are write and exit.`, text: 'Texts are not hidden. A password in a program is as visible as this line.' }[part.id]!, term: part.id === 'magic' ? 'magic-number' : part.id === 'code' ? 'disassembler' : undefined, topic: 'software-reverse-engineering', security: part.id === 'code' ? 'No call opens a file or a connection. So this program cannot do either.' : undefined })),
  steps: [
    { title: 'What is it?', text: 'Four bytes answer the first question.', lit: ['magic'] },
    { title: 'Where does it begin?', text: 'An address, and a table that says what goes into memory and with which rights.', lit: ['entry', 'segment'] },
    { title: 'What does it do?', text: 'Eight instructions, and two requests to the kernel. Whatever a program does to the world, it does with such requests.', lit: ['code'] },
    { title: 'What does it say?', text: 'Shown as letters, the text can be read without any tool.', set: { as: 'letters' }, lit: ['text'], offer: ['as'] },
  ],
})

/* ---- Who guards what? ---- */
function DutyScene({ state }: SceneProps<Rent>) {
  const list = Object.keys(rents) as Rent[], cw = 152, look: Record<string, [string, string, string]> = { you: ['var(--violet)', 'you', 'var(--on-accent)'], they: ['var(--sunken)', 'they', 'var(--text-2)'], both: ['color-mix(in srgb, var(--violet) 42%, var(--surface))', 'both', 'var(--text)'] }
  return <>
    {list.map((r, c) => <Tag key={r} x={262 + c * cw + cw / 2} y={28} strong={r === state} size={14}>{rents[r]}</Tag>)}
    {duties.map((d, i) => { const y = 42 + i * 33; return <Part key={d.id} id={d.id} hit={[14, y - 1, 850, 32]}><Tag x={24} y={y + 20} anchor="start" size={14.5}>{d.name}</Tag>{list.map((r, c) => { const [fill, word, ink] = look[d.who[r]]; return <g key={r} opacity={r === state ? 1 : 0.42}><rect x={264 + c * cw} y={y} width={cw - 6} height={29} rx={5} fill={fill} stroke={r === state ? 'var(--line-strong)' : 'none'} /><text x={264 + c * cw + (cw - 6) / 2} y={y + 20} textAnchor="middle" style={{ fill: ink, fontSize: 14 }}>{word}</text></g> })}</Part> })}
  </>
}
const cloudDuties = define<Rent>({
  id: 'cloud-duties', size: [880, 348], Scene: DutyScene, calm: true,
  look: 'Nine layers from the building at the bottom to the data at the top, and four ways to run something. Violet is your work.',
  together: 'The more you rent, the less there is for you to do. But the line never reaches the top. Who may see your data, which accounts exist and how things are set stays with you, even with finished software. Most incidents in the cloud happen exactly there.',
  change: ['Go from your own cellar to finished software, and watch the line move.'],
  limits: 'It follows the table that Microsoft publishes for Azure. Amazon and Google draw the line in much the same places, with other words. For each single service, the contract and the documentation count, and not a drawing.',
  parameters: [{ key: 'rent', name: 'You use', type: 'choice', value: 'iaas', options: Object.entries(rents) }],
  model: { kind: 'still', state: (p) => p.rent as Rent },
  readings: (s) => [['Yours alone', `${duties.filter((d) => d.who[s] === 'you').length} of 9`], ['Shared', String(duties.filter((d) => d.who[s] === 'both').length)]],
  says: (s) => ({ own: 'Everything is yours, down to the lock on the cellar door.', iaas: 'They guard building and machines. From the operating system upwards it is your work.', paas: 'They also look after the operating system. Your application and its settings are left to you.', saas: 'They run nearly everything. Data, settings and accounts are still yours.' })[s],
  legend: [{ tone: 'violet', mark: 'fill', text: 'Your work' }, { tone: 'plain', mark: 'fill', text: 'Work of the provider' }],
  components: duties.map((d) => ({ id: d.id, name: d.name, purpose: { data: 'Decides whether an open door matters.', settings: 'Open or closed, for everybody or for few.', accounts: 'Who exists, and what each may do.', devices: 'From where people reach it all.', app: 'What you wrote, or what they wrote for you.', net: 'Who may talk to whom.', os: 'Needs updates, every month.', host: 'Real computers in real cabinets.', room: 'Doors, power, cooling, fire.' }[d.id]!, how: { data: 'No provider knows which of your files is confidential. Only you can say so.', settings: 'Providers set more and more things to closed by default. You can still open them.', accounts: 'An account of somebody who left a year ago is your problem, in every model.', devices: 'With finished software, the provider can help to manage them.', app: 'On a platform, they patch what lies beneath. A flaw in your own program stays yours.', net: 'With rented machines you write all rules yourself.', os: 'With rented machines, nobody updates it for you. This is often forgotten.', host: 'They wear out and are replaced, and you do not notice.', room: 'Hardly any company guards a building as well as they do.' }[d.id]!, topic: d.id === 'room' || d.id === 'host' ? 'data-centres' : 'cloud-security', now: (s: Rent) => ({ you: 'your work', they: 'their work', both: 'shared' })[d.who[s]] })),
  steps: [
    { title: 'Your own cellar', text: 'All nine layers are yours.', set: { rent: 'own' }, lit: ['room', 'os', 'data'] },
    { title: 'Rented machines', text: 'Two layers fewer. The operating system still waits for your updates.', set: { rent: 'iaas' }, lit: ['host', 'os'] },
    { title: 'Finished software', text: 'What stays is what most incidents begin with: data, settings and accounts.', set: { rent: 'saas' }, lit: ['data', 'settings', 'accounts'], offer: ['rent'] },
  ],
})
export const scenes: Visualization[] = [cipherModes, passwordCost, quantumThreat, speculation, rowhammer, powerTrace, programFile, cloudDuties]
