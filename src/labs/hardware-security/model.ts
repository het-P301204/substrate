import { answerTo, crc32, keyPrint, maker, sha256, sign, stranger, verify, type Key } from './crypto'

/** Every scene works on made-up devices, and says for each step what was checked and what followed. */
export interface Check { name: string; ok: boolean; text: string; /** Nothing was checked here at all. */ blind?: boolean; /** Says it in a word, when “checked” would be wrong. */ word?: string }

/* ---- Secure boot ---- */

export const stages = ['Boot ROM', 'Bootloader', 'Operating system', 'Application'] as const
export const software = ['', 'bootloader v3: start the memory, load the system', 'system v12: tasks, drivers, network', 'app v5: read the sensor, report every minute']
export interface BootSetup { verify: boolean; /** Which stage was changed: 0 for none. */ changed: number; /** Did the attacker sign the change with a key of their own? */ resigned: boolean }
export function boot({ verify: on, changed, resigned }: BootSetup) {
  const checks: Check[] = [{ name: stages[0], ok: true, word: 'trusted from the start', text: 'It is part of the chip, and cannot be rewritten. Trust starts here because it has to start somewhere.' }]
  let stopped = false, poisoned = false
  for (let n = 1; n < stages.length; n++) {
    if (stopped) { checks.push({ name: stages[n], ok: false, word: 'not started', text: 'It is never reached.' }); continue }
    const code = software[n] + (n === changed ? ' + send everything to a stranger' : '')
    const signature = sign(n === changed && resigned ? code : software[n], n === changed && resigned ? stranger : maker)
    if (!on) { poisoned ||= n === changed; checks.push({ name: stages[n], ok: n !== changed, blind: true, text: n === changed ? 'Changed code runs, because nobody looked.' : poisoned ? 'It starts, on top of code that cannot be trusted.' : 'It starts. Nobody checked it.' }); continue }
    const ok = verify(code, signature, maker)
    checks.push({ name: stages[n], ok, text: ok ? `${stages[n - 1]} checked its signature with the maker’s public key, and it fits.` : resigned ? `The signature is valid for another key, and not for the maker’s. ${stages[n - 1]} refuses to start it.` : `The code no longer matches its signature. ${stages[n - 1]} refuses to start it.` })
    stopped = !ok
  }
  return { checks, running: !stopped, safe: !stopped && !changed, protects: stopped }
}

/* ---- Integrity ---- */

export type IntegrityMethod = 'none' | 'crc' | 'hash' | 'signature'
export const original = 'pump: on when level < 20; off when level > 80'
export function integrity(text: string, method: IntegrityMethod, fixes: boolean) {
  const accident = text !== original
  const crc = fixes ? crc32(text) : crc32(original)
  const hash = fixes ? sha256(text) : sha256(original)
  const found = method === 'crc' ? crc32(text) !== crc : method === 'hash' ? sha256(text) !== hash : method === 'signature' ? !verify(text, sign(original, maker), maker) : false
  return { changed: accident, found, crc, hash, nowCrc: crc32(text), nowHash: sha256(text), signature: sign(original, maker), differing: [...sha256(text)].filter((c, n) => c !== sha256(original)[n]).length }
}

/* ---- TPM ---- */

export const measured = ['firmware 1.8', 'bootloader 3', 'system 12'] as const
export const ZERO = '0'.repeat(64)
/** A register that can only be extended: the new value depends on the old one and on what was measured. */
export const extend = (register: string, what: string) => sha256(register + sha256(what))
export const register = (parts: readonly string[]) => parts.reduce(extend, ZERO)
/** The disk key was locked to the register value of the original software. */
export function unseal(parts: readonly string[]) {
  const steps = parts.reduce<string[]>((all, p) => [...all, extend(all.at(-1)!, p)], [ZERO])
  return { steps, open: steps.at(-1) === register(measured), expected: register(measured) }
}

/* ---- Identity ---- */

export interface IdentitySetup { /** How a device proves who it is. */ method: 'name' | 'shared' | 'unique'; attack: 'none' | 'copy' | 'replay' | 'opened' }
export function identify({ method, attack }: IdentitySetup, challenge: string) {
  const old = 'challenge-from-yesterday'
  const secret = method === 'unique' ? 'key-of-sensor-7' : 'key-of-all-sensors'
  if (method === 'name') return { sent: 'I am sensor 7', accepted: true, reach: attack === 'none' ? 0 : 'all' as const, text: attack === 'none' ? 'The server believes the name. It has no way to check it.' : 'Anyone who has heard the name can use it. The server cannot tell the difference.' }
  // Opening one device reveals whatever secret is inside it.
  const known = attack === 'opened' ? secret : undefined
  const answer = attack === 'none' ? answerTo(challenge, secret) : attack === 'replay' ? answerTo(old, secret) : known ? answerTo(challenge, known) : answerTo(challenge, 'a guess')
  const accepted = answer === answerTo(challenge, secret)
  const text = {
    none: 'The device mixes its secret with the server’s random question. The answer proves that it knows the secret, and does not reveal it.',
    copy: 'The impostor knows the name, but not the secret, so its answer is wrong.',
    replay: 'The impostor sends an answer it recorded yesterday. The question is different today, so the answer no longer fits.',
    opened: method === 'shared' ? 'One device was taken apart and its key was read. Every device uses the same key, so the impostor can now be any of them.' : 'One device was taken apart and its key was read. The impostor can be that device, and no other. The server can block it alone.',
  }[attack]
  return { sent: answer, accepted, reach: attack === 'none' || !accepted ? 0 : method === 'shared' ? 'all' as const : 1, text }
}

/* ---- Root of trust ---- */

export interface RootSetup { /** Where the maker's key, or its fingerprint, is kept. */ place: 'flash' | 'fuses'; attack: 'none' | 'code' | 'code and key' }
export function root({ place, attack }: RootSetup) {
  const evil = attack !== 'none', code = software[1] + (evil ? ' + open a back door' : '')
  const signer: Key = attack === 'code and key' ? stranger : maker
  const signature = sign(attack === 'code' ? software[1] : code, signer)
  const inFlash: Key = attack === 'code and key' ? stranger : maker
  const keyOk = place === 'flash' || keyPrint(inFlash) === keyPrint(maker)
  const codeOk = verify(code, signature, inFlash)
  const checks: Check[] = [
    { name: 'Is the key the right one?', ok: keyOk, blind: place === 'flash', text: place === 'flash' ? 'The key lies in normal flash memory, beside the code. The chip has nothing to compare it with.' : keyOk ? 'Its fingerprint equals the one burnt into the chip.' : 'Its fingerprint differs from the one burnt into the chip. The key was replaced.' },
    { name: 'Does the code fit the key?', ok: codeOk && keyOk, text: !keyOk ? 'Not reached. A wrong key can prove nothing.' : codeOk ? 'The signature fits.' : 'The signature does not fit the changed code.' },
  ]
  return { checks, starts: keyOk && codeOk, fooled: keyOk && codeOk && evil, print: keyPrint(inFlash), burnt: place === 'fuses' ? keyPrint(maker) : undefined }
}

/* ---- Debug port ---- */

export interface DebugSetup { port: 'open' | 'password' | 'closed'; /** Is the memory encrypted with a key that never leaves the chip? */ encrypted: boolean }
export function debug({ port, encrypted }: DebugSetup) {
  const inside = port === 'open'
  return [
    { name: 'Find the port', got: true, text: 'Its contacts are often visible on the board. Hiding them protects nothing.' },
    { name: 'Connect to the processor', got: inside, text: inside ? 'The chip answers at once, as it did in the factory.' : port === 'password' ? 'The chip asks a random question, and only the maker’s service tool can answer it.' : 'The port was switched off for good before the device was sold.' },
    { name: 'Read the program', got: inside, text: inside ? 'The running processor reads its own memory for whoever is connected. Encrypted storage does not help here, because the chip decrypts as it reads.' : 'Not possible this way.' },
    { name: 'Remove the flash chip and read it alone', got: !encrypted, text: encrypted ? 'It holds only scrambled data. The key is inside the processor.' : 'Without encryption, a closed port is a locked door beside an open window.' },
    { name: 'Change the program', got: inside, text: inside ? 'Whoever controls the processor can write as well as read.' : 'Not through this port. Whether changed flash memory would start is a question for secure boot.' },
  ]
}

/* ---- Firmware update ---- */

export interface UpdateSetup { signed: boolean; /** Does the device refuse older versions? */ rollback: boolean; /** Does it keep the old version until the new one has started? */ twoSlots: boolean; attack: 'none' | 'changed' | 'fake' | 'old' | 'power' }
export function update({ signed, rollback, twoSlots, attack }: UpdateSetup) {
  const installed = 5, offered = attack === 'old' ? 3 : 6
  const text = attack === 'changed' ? 'firmware 6 + spy' : attack === 'fake' ? 'firmware 6, written by a stranger' : `firmware ${offered}`
  const signature = attack === 'fake' ? sign(text, stranger) : sign(`firmware ${offered}`, maker)
  const checks: Check[] = []
  const valid = verify(text, signature, maker)
  checks.push(signed ? { name: 'Signature', ok: valid, text: valid ? 'It fits the maker’s public key.' : attack === 'fake' ? 'It belongs to another key. The device throws the file away.' : 'The file was changed on the way. The device throws it away.' } : { name: 'Signature', ok: true, blind: true, text: 'The device does not look. Any file will do.' })
  let install = !signed || valid
  if (install) {
    const newer = offered > installed
    checks.push(rollback ? { name: 'Version', ok: newer, text: newer ? `Version ${offered} is newer than ${installed}.` : `Version ${offered} is older than ${installed}. It carries a real signature, and a hole that was fixed since. Refused.` } : { name: 'Version', ok: true, blind: true, text: `The device does not compare versions.${newer ? '' : ` It goes back to version ${offered}, with all its old holes.`}` })
    install = !rollback || newer
  }
  let works = true
  if (install) {
    const cut = attack === 'power'
    checks.push({ name: 'Writing', ok: !cut || twoSlots, word: !cut ? 'done' : twoSlots ? 'saved' : 'broken', text: !cut ? `The new version is written${twoSlots ? ' beside the old one, and started once it is complete' : ' over the old one'}.` : twoSlots ? 'The power fails halfway. The old version is still there, so the device starts it, and tries again later.' : 'The power fails halfway. The old version is gone and the new one is not complete. The device will not start again.' })
    works = !cut || twoSlots
  }
  const harmed = install && works && ['changed', 'fake', 'old'].includes(attack)
  return { checks, version: !works ? 'none' : install && attack !== 'power' ? (attack === 'changed' || attack === 'fake' ? 'foreign code' : String(offered)) : String(installed), harmed, broken: !works, refused: !install }
}

/* ---- Threat model ---- */

export interface Threat { id: string; name: string; asset: string; way: string; /** 1 to 5. */ likely: number; harm: number }
export interface Measure { id: string; name: string; cost: number; /** What it takes off the likelihood or the harm of a threat. */ helps: Record<string, { likely?: number; harm?: number }>; note: string }
/** A made-up smart lock. The scores are examples to argue about, not facts. */
export const threats: Threat[] = [
  { id: 'replay', name: 'Someone records the radio signal and plays it back', asset: 'The door', way: 'Radio', likely: 4, harm: 5 },
  { id: 'firmware', name: 'A changed update opens the lock for strangers', asset: 'The door', way: 'Update', likely: 2, harm: 5 },
  { id: 'debug', name: 'A bought lock is opened and its key is read', asset: 'The keys of all locks', way: 'Debug port', likely: 3, harm: 5 },
  { id: 'cloud', name: 'A guessed password opens the owner’s account', asset: 'The door, and who comes home when', way: 'Internet', likely: 4, harm: 4 },
  { id: 'battery', name: 'The battery runs out, and the owner stands outside', asset: 'Being able to get in', way: 'Time', likely: 4, harm: 2 },
  { id: 'force', name: 'Someone forces the door with a tool', asset: 'The door', way: 'By hand', likely: 2, harm: 4 },
]
export const measures: Measure[] = [
  { id: 'challenge', name: 'A fresh random question for every opening', cost: 1, helps: { replay: { likely: -3 } }, note: 'A recording answers yesterday’s question.' },
  { id: 'signed', name: 'Signed updates and secure boot', cost: 3, helps: { firmware: { likely: -1, harm: -3 } }, note: 'Changed code is refused.' },
  { id: 'unique', name: 'A separate key in every lock', cost: 2, helps: { debug: { harm: -3 } }, note: 'Opening one lock reveals one key, and not all of them.' },
  { id: 'closed', name: 'Debug port closed before sale', cost: 1, helps: { debug: { likely: -2 } }, note: 'Cheap, and often forgotten.' },
  { id: 'twofactor', name: 'A second step when signing in', cost: 2, helps: { cloud: { likely: -3 } }, note: 'A password alone is no longer enough.' },
  { id: 'warning', name: 'Early battery warning and a mechanical key', cost: 1, helps: { battery: { likely: -2, harm: -1 } }, note: 'Safety is also about being let in.' },
  { id: 'screen', name: 'A larger logo on the box', cost: 1, helps: {}, note: 'It looks reassuring, and changes no risk.' },
]
export function assess(chosen: string[]) {
  const on = measures.filter((m) => chosen.includes(m.id))
  const rows = threats.map((t) => {
    const less = (key: 'likely' | 'harm') => Math.max(1, t[key] + on.reduce((sum, m) => sum + (m.helps[t.id]?.[key] ?? 0), 0))
    const likely = less('likely'), harm = less('harm')
    return { ...t, before: t.likely * t.harm, likely, harm, after: likely * harm }
  })
  return { rows, cost: on.reduce((sum, m) => sum + m.cost, 0), before: rows.reduce((s, r) => s + r.before, 0), after: rows.reduce((s, r) => s + r.after, 0), worst: Math.max(...rows.map((r) => r.after)) }
}
