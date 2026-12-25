import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { crc32, maker, sha256, sign, stranger, verify } from './crypto'
import { assess, boot, debug, identify, integrity, measured, measures, original, root, unseal, update } from './model'

describe('cryptography', () => {
  it('SHA-256 agrees with a trusted implementation, at every length around a block', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    for (const text of ['', 'é€😀', ...Array.from({ length: 130 }, (_, n) => 'x'.repeat(n))]) expect(sha256(text)).toBe(createHash('sha256').update(text).digest('hex'))
  })
  it('CRC-32 gives the standard check value', () => expect(crc32('123456789')).toBe('cbf43926'))
  it('a signature fits only its own text and its own key', () => {
    for (const key of [maker, stranger]) { const s = sign('hello', key); expect(verify('hello', s, key)).toBe(true); expect(verify('hellp', s, key)).toBe(false) }
    expect(verify('hello', sign('hello', stranger), maker)).toBe(false); expect(verify('hello', 'nonsense', maker)).toBe(false)
  })
})

describe('protections', () => {
  it('secure boot stops at the changed stage, whoever signed it', () => {
    expect(boot({ verify: true, changed: 0, resigned: false })).toMatchObject({ running: true, safe: true })
    for (const changed of [1, 2, 3]) for (const resigned of [false, true]) { const b = boot({ verify: true, changed, resigned }); expect(b.checks.findIndex((c) => !c.ok)).toBe(changed); expect(b.running).toBe(false); expect(boot({ verify: false, changed, resigned })).toMatchObject({ running: true, safe: false }) }
  })
  it('a checksum finds accidents, and only a signature finds an attacker', () => {
    const changed = original.replace('80', '99')
    for (const m of ['crc', 'hash', 'signature'] as const) { expect(integrity(original, m, false).found).toBe(false); expect(integrity(changed, m, false).found, m).toBe(true) }
    expect(integrity(changed, 'crc', true).found).toBe(false); expect(integrity(changed, 'hash', true).found).toBe(false); expect(integrity(changed, 'signature', true).found).toBe(true)
  })
  it('a TPM opens only for the same software in the same order', () => { expect(unseal(measured).open).toBe(true); expect(unseal([...measured].reverse()).open).toBe(false); expect(unseal(['firmware 1.8', 'bootloader 3', 'system 13']).open).toBe(false) })
  it('identity depends on a secret that is different in every device', () => {
    const q = 'today'
    for (const method of ['name', 'shared', 'unique'] as const) expect(identify({ method, attack: 'none' }, q).accepted).toBe(true)
    expect(identify({ method: 'name', attack: 'copy' }, q).accepted).toBe(true)
    for (const method of ['shared', 'unique'] as const) { expect(identify({ method, attack: 'copy' }, q).accepted).toBe(false); expect(identify({ method, attack: 'replay' }, q).accepted).toBe(false) }
    expect(identify({ method: 'shared', attack: 'opened' }, q).reach).toBe('all'); expect(identify({ method: 'unique', attack: 'opened' }, q).reach).toBe(1)
  })
  it('a root of trust must be out of reach', () => { expect(root({ place: 'flash', attack: 'code' }).starts).toBe(false); expect(root({ place: 'flash', attack: 'code and key' }).fooled).toBe(true); expect(root({ place: 'fuses', attack: 'code and key' }).starts).toBe(false); expect(root({ place: 'fuses', attack: 'none' }).starts).toBe(true) })
  it('a closed port needs encrypted memory beside it', () => { expect(debug({ port: 'open', encrypted: true }).filter((s) => s.got)).toHaveLength(4); expect(debug({ port: 'closed', encrypted: false }).filter((s) => s.got)).toHaveLength(2); expect(debug({ port: 'closed', encrypted: true }).filter((s) => s.got)).toHaveLength(1) })
  it('each part of a safe update answers one attack', () => {
    const safe = { signed: true, rollback: true, twoSlots: true }
    expect(update({ ...safe, attack: 'none' })).toMatchObject({ version: '6', harmed: false, broken: false })
    for (const attack of ['changed', 'fake', 'old', 'power'] as const) { expect(update({ ...safe, attack }), attack).toMatchObject({ version: '5', harmed: false, broken: false }); const bare = update({ signed: false, rollback: false, twoSlots: false, attack }); expect(bare.harmed || bare.broken, attack).toBe(true) }
    expect(update({ ...safe, rollback: false, attack: 'old' }).harmed).toBe(true)
  })
  it('measures lower only the risks they are made for', () => { const none = assess([]), all = assess(measures.map((m) => m.id)); expect(all.after).toBeLessThan(none.after / 2); expect(assess(['screen']).after).toBe(none.after); expect(all.rows.find((r) => r.id === 'force')!.after).toBe(8) })
})
