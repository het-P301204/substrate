import { useEffect, useState } from 'react'
import { agree, chance, check, digest, hex, open, ready, seal, shown, sign, signer, spoil, stamp, type Sealed } from '@/security/crypto'
import { usePage } from '@/lib/hooks'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import x from './crypto.module.css'

const Out = ({ items }: { items: [string, React.ReactNode][] }) => <dl className={x.out}>{items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
const say = (ok: boolean | undefined, text: string) => <p role="status" className={x.verdict} data-ok={ok}>{text}</p>
type Hash = 'SHA-256' | 'SHA-384' | 'SHA-512'

function Hashes() {
  const [text, setText] = useState('The bread is ready.'), [name, setName] = useState<Hash>('SHA-256'), [now, setNow] = useState(''), [before, setBefore] = useState(''), [file, setFile] = useState<{ name: string; size: number; hash: string }>()
  useEffect(() => { let on = true; void digest(name, text).then((h) => { if (on) setNow((old) => { setBefore(old.length === h.length ? old : ''); return h }) }); return () => { on = false } }, [text, name])
  const read = async (list: FileList | null) => { const f = list?.[0]; if (!f) return; if (f.size > 200_000_000) { setFile({ name: f.name, size: f.size, hash: 'larger than 200 MB, too much for this page' }); return } setFile({ name: f.name, size: f.size, hash: await digest(name, await f.arrayBuffer()) }) }
  return (
    <section id="hash" className={x.bench}>
      <div><h2>A fingerprint</h2><p>Change one letter, and about half of the bits change. In this notation, that is nearly every digit. The length stays the same, for a word and for a film.</p><p>Your file does not leave this computer. The browser calculates here.</p><Go className="link" to="/learn/hashing-and-passwords">Hashes, and how to store a password</Go></div>
      <div>
        <Segmented label="Hash" value={name} onChange={(v) => { setName(v); setFile(undefined) }} options={(['SHA-256', 'SHA-384', 'SHA-512'] as Hash[]).map((v) => ({ value: v, label: v }))} />
        <label>Text<textarea rows={2} value={text} maxLength={5000} onChange={(e) => setText(e.target.value)} /></label>
        <Out items={[[`${name}, ${now.length * 4} bits`, <span key="n">{[...now].map((d, i) => (before && d !== before[i] ? <b key={i}>{d}</b> : d))}</span>]]} />
        <p className={x.small}>Digits that changed with your last keystroke are marked.</p>
        <label>Or a file<input type="file" onChange={(e) => { void read(e.target.files) }} /></label>
        {file && <Out items={[[`${file.name}, ${file.size.toLocaleString('en')} bytes`, file.hash]]} />}
      </div>
    </section>
  )
}
function Box() {
  const [text, setText] = useState('Flour 1000 g, water 680 g, salt 20 g'), [password, setPassword] = useState('ladder onion violin harbour'), [rounds, setRounds] = useState(600_000), [sealed, setSealed] = useState<Sealed>(), [tries, setTries] = useState(''), [spoilt, setSpoilt] = useState(false), [result, setResult] = useState<{ text?: string }>(), [busy, setBusy] = useState(false)
  const close = async () => { setBusy(true); setResult(undefined); setSpoilt(false); setSealed(await seal(text, password, rounds)); setBusy(false) }
  const attempt = async () => { if (!sealed) return; setBusy(true); setResult({ text: await open(spoilt ? { ...sealed, box: spoil(sealed.box, 3) } : sealed, tries) }); setBusy(false) }
  return (
    <section id="box" className={x.bench}>
      <div><h2>A locked box</h2><p>AES with 256 bits, in the mode GCM. The key is made from your password, slowly and on purpose.</p><p>Lock the same text twice. Salt and nonce are new each time, so the box looks different. Both are no secrets, and travel along.</p><p>Do not type a password that you really use. It is not stored, but that is a good habit.</p><Go className="link" to="/learn/symmetric-encryption">Encryption with one key</Go></div>
      <div>
        <label>Text<textarea rows={2} value={text} maxLength={5000} onChange={(e) => setText(e.target.value)} /></label>
        <label>Password<input value={password} maxLength={200} onChange={(e) => setPassword(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <label className={x.choose}>Rounds of PBKDF2<select value={rounds} onChange={(e) => setRounds(Number(e.target.value))}>{[1000, 100_000, 600_000, 2_000_000].map((n) => <option key={n} value={n}>{n.toLocaleString('en')}</option>)}</select></label>
        <div className={x.buttons}><Button variant="primary" disabled={busy || !password} onClick={() => void close()}>Lock it</Button></div>
        {sealed && <>
          <Out items={[['Salt, 16 bytes', hex(sealed.salt)], ['Nonce, 12 bytes', hex(sealed.nonce)], [`Locked text with its tag, ${sealed.box.length} bytes`, <span key="b">{hex(sealed.box).slice(0, -32)}<b>{hex(sealed.box).slice(-32)}</b></span>]]} />
          <p className={x.small}>The last 16 bytes are the tag. Making the key took {Math.round(sealed.ms)} ms here. Somebody who guesses has to do the same calculation for every guess. With special hardware they do it much faster than this browser, so the password still has to be good.</p>
          <label>Password for opening<input value={tries} maxLength={200} onChange={(e) => setTries(e.target.value)} autoComplete="off" spellCheck={false} /></label>
          <label className={x.tick}><input type="checkbox" checked={spoilt} onChange={(e) => { setSpoilt(e.target.checked); setResult(undefined) }} />Somebody changed one bit on the way</label>
          <div className={x.buttons}><Button disabled={busy} onClick={() => void attempt()}>Open it</Button><Button variant="quiet" onClick={() => setTries(password)}>Use the right password</Button></div>
          {result && say(result.text !== undefined, result.text !== undefined ? `It opens: ${result.text}` : 'It does not open. The password is wrong, or something was changed. The browser says no more than that, and that is right: a better hint would help an attacker.')}
        </>}
      </div>
    </section>
  )
}
function Stamps() {
  const [text, setText] = useState('Order 17: twelve loaves'), [mine, setMine] = useState('a secret of both shops'), [theirs, setTheirs] = useState('a secret of both shops'), [got, setGot] = useState('Order 17: twelve loaves'), [out, setOut] = useState({ a: '', b: '' })
  useEffect(() => { let on = true; if (mine && theirs) void Promise.all([stamp(text, mine), stamp(got, theirs)]).then(([a, b]) => { if (on) setOut({ a, b }) }); return () => { on = false } }, [text, mine, theirs, got])
  return (
    <section id="stamp" className={x.bench}>
      <div><h2>A stamp with a shared key</h2><p>HMAC. Whoever has the key can make the stamp and check it. So it proves to both sides that nobody else changed the order. It cannot prove to a third person which of the two wrote it.</p></div>
      <div>
        <label>Sent<input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} /></label><label>Key of the sender<input value={mine} maxLength={200} onChange={(e) => setMine(e.target.value)} autoComplete="off" /></label>
        <label>Arrived<input value={got} maxLength={500} onChange={(e) => setGot(e.target.value)} /></label><label>Key of the receiver<input value={theirs} maxLength={200} onChange={(e) => setTheirs(e.target.value)} autoComplete="off" /></label>
        {mine && theirs ? <><Out items={[['Stamp that was sent', out.a], ['Stamp that the receiver calculates', out.b]]} />{say(out.a === out.b, out.a === out.b ? 'They are the same.' : 'They differ. Text or key are not the same on both sides.')}</> : say(undefined, 'Both sides need a key.')}
      </div>
    </section>
  )
}
function Signatures() {
  const [pair, setPair] = useState<CryptoKeyPair>(), [open_, setOpen] = useState(''), [text, setText] = useState('Label tool 3.2, made by Northwind'), [got, setGot] = useState(text), [made, setMade] = useState<Uint8Array<ArrayBuffer>>(), [ok, setOk] = useState<boolean>()
  const make = async () => { const p = await signer(); setPair(p); setOpen(await shown(p.publicKey)); setMade(undefined); setOk(undefined) }
  return (
    <section id="sign" className={x.bench}>
      <div><h2>A signature</h2><p>ECDSA on the curve P-256. The private key signs, and this page cannot read it: it was made so that nobody can take it out of the browser. The public key checks.</p><p>Sign twice. The signature is another one each time, and both are right. This method uses a fresh random number for each.</p><Go className="link" to="/learn/public-key-cryptography">Two keys that belong together</Go></div>
      <div>
        <div className={x.buttons}><Button variant="primary" onClick={() => void make()}>{pair ? 'Make another pair' : 'Make a pair of keys'}</Button></div>
        {pair && <>
          <Out items={[['Public key, for everybody', open_], ['Private key', 'stays in the browser, and cannot be shown']]} />
          <label>Text to sign<input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} /></label>
          <div className={x.buttons}><Button onClick={() => void sign(text, pair).then((s) => { setMade(s); setGot(text); setOk(undefined) })}>Sign it</Button></div>
          {made && <><Out items={[['Signature, 64 bytes', hex(made)]]} /><label>Text that arrived<input value={got} maxLength={500} onChange={(e) => { setGot(e.target.value); setOk(undefined) }} /></label><div className={x.buttons}><Button onClick={() => void check(got, made, pair.publicKey).then(setOk)}>Check it</Button></div>{ok !== undefined && say(ok, ok ? 'It fits. This text was signed with the private key that belongs to this public key.' : 'It does not fit. The text is another one, or the key is.')}</>}
        </>}
      </div>
    </section>
  )
}
function Agreement() {
  const [r, setR] = useState<Awaited<ReturnType<typeof agree>>>()
  return (
    <section id="agree" className={x.bench}>
      <div><h2>A secret, agreed in public</h2><p>Two sides send each other only their public keys. Both arrive at the same secret, and somebody who heard everything does not. Nearly every new HTTPS connection begins like this, today often with a second, post-quantum exchange beside it.</p><p>It does not say with whom you agreed. For that, a certificate is needed.</p><Go className="link" to="/lab/internet/tls-exchange">Follow a whole handshake</Go></div>
      <div><div className={x.buttons}><Button variant="primary" onClick={() => void agree().then(setR)}>Let two sides agree</Button></div>{r && <><Out items={[['Sent by A, everybody can hear it', r.a], ['Sent by B, everybody can hear it', r.b], ['What A calculates', r.left], ['What B calculates', r.right]]} />{say(r.left === r.right, r.left === r.right ? 'The same on both sides, and it was never sent.' : 'They differ. This should never happen.')}</>}</div>
    </section>
  )
}
function Chance() {
  const [b, setB] = useState(() => hex(chance(16)))
  return (
    <section id="chance" className={x.bench}>
      <div><h2>Good random numbers</h2><p>All of the above rests on numbers that nobody can guess. The browser asks the operating system for them, and the system collects them from events that nobody can predict.</p><p>In JavaScript, <code>Math.random()</code> is made for games. For keys it is a mistake.</p></div>
      <div><Out items={[['128 bits by chance', b]]} /><div className={x.buttons}><Button onClick={() => setB(hex(chance(16)))}>Again</Button></div></div>
    </section>
  )
}
const benches = [['hash', 'A fingerprint'], ['box', 'A locked box'], ['stamp', 'A stamp'], ['sign', 'A signature'], ['agree', 'A shared secret'], ['chance', 'Random numbers']].map(([id, name]) => ({ id, name }))

export function Component() {
  usePage('Cryptography workshop', [{ label: 'Security', to: '/security' }, { label: 'Cryptography' }], { href: '/security/crypto', title: 'Cryptography workshop', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <IndexHead title="Real locks, on your own bench" tools={<><ButtonLink to="/visualizations/cipher-modes">See what a mode does</ButtonLink><ButtonLink variant="quiet" to="/lab/defence/encrypt-or-hash">Which tool for which job?</ButtonLink></>}>
        <p>Everything on this page is calculated by the cryptography that is built into your browser. Nothing is sent, nothing is kept, and all keys are gone when you leave.</p>
        <p>It shows how the pieces behave. For a program of your own, use a library that puts them together for you. Most mistakes happen between the pieces.</p>
      </IndexHead>
      {ready() ? <div className={`wrap ${f.body}`}><Rail label="Benches" groups={[{ items: benches }]} /><div className={x.benches}><Hashes /><Box /><Stamps /><Signatures /><Agreement /><Chance /></div></div> : <p className="wrap">This browser offers its cryptography only on secure pages: with HTTPS, or on this computer under the name localhost.</p>}
    </div>
  )
}
