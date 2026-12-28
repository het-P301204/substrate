import { describe, expect, it } from 'vitest'
import { sha256 } from '../hardware-security/crypto'
import { chacha20, cipher, contents, dump, fingerprints, hex, hmac, image, instructions, kindOf, program, programBytes, scan, strangers, strings } from './files'
import { conversations, evidence, failures, filterLog, found, recording, securityLog, STRANGER, timeline, unnoticed } from './logs'
import { scenes, surprise } from './scenes'
import { arrows, careless, cloud, fileFindings, letters, may, readMode, reach, rights, paths, service } from './settings'
import { assessment, certificates, checks, distance, judge, lookalike, measures, modelled, ordered, packs, tree } from './trust'

const unhex = (t: string) => Uint8Array.from(t.replaceAll(/\s/g, '').match(/../g)!, (x) => parseInt(x, 16))
describe('fingerprints and ciphers', () => {
  it('agree with the published examples', () => {
    // RFC 8439, section 2.4.2, and RFC 4231, test cases 1, 2 and 6.
    const key = Uint8Array.from({ length: 32 }, (_, i) => i), nonce = unhex('000000000000004a00000000'), text = new TextEncoder().encode('Ladies and Gentlemen of the class of \'99: If I could offer you only one tip for the future, sunscreen would be it.')
    expect(hex(chacha20(key, 1, nonce, text))).toBe('6e2e359a2568f98041ba0728dd0d6981e97e7aec1d4360c20a27afccfd9fae0bf91b65c5524733ab8f593dabcd62b3571639d624e65152ab8f530c359f0861d807ca0dbf500d6a6156a38e088a22b65e52bc514d16ccf806818ce91ab77937365af90bbf74a35be6b40b8eedf2785e42874d')
    expect(hmac(new Uint8Array(20).fill(0x0b), new TextEncoder().encode('Hi There'))).toBe('b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7')
    expect(hmac(new TextEncoder().encode('Jefe'), new TextEncoder().encode('what do ya want for nothing?'))).toBe('5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843')
    expect(hmac(new Uint8Array(131).fill(0xaa), new TextEncoder().encode('Test Using Larger Than Block-Size Key - Hash Key First'))).toBe('60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54')
    expect(sha256(new TextEncoder().encode('abc'))).toBe(sha256('abc'))
  })
  it('notice one letter, and are blind when the list was replaced as well', () => {
    const r = fingerprints('sha256', 'signed', '', 'recipe.txt'); expect(r.rows.filter((x) => !x.same).map((x) => x.name)).toEqual(['price-list.csv', 'label-tool.txt'])
    expect(fingerprints('sha256', 'beside', '', 'recipe.txt').rows.filter((x) => !x.same).map((x) => x.name)).toEqual(['price-list.csv'])
    const one = fingerprints('sha256', 'signed', '.', 'recipe.txt'); expect(one.changed).toBeGreaterThan(90); expect(one.changed).toBeLessThan(166)
  })
  it('open only with the same key', () => {
    const v = { what: 'encrypt' as const, text: 'bread', key: 'a', other: 'a', number: 1 }; expect(cipher(v).back).toBe('bread'); expect(cipher({ ...v, other: 'b' }).fits).toBe(false); expect(cipher({ ...v, number: 2 }).out).not.toBe(cipher(v).out)
  })
})
describe('files and firmware', () => {
  it('describe every byte of the tiny program', () => {
    expect(programBytes).toHaveLength(173); expect(program.map((p) => p.from)).toEqual([0, 4, 16, 24, 32, 64, 120, 153]); expect(kindOf(programBytes)).toContain('ELF')
    const code = program.find((p) => p.id === 'code')!; expect(instructions.map((i) => i[1]).join(' ')).toBe(code.bytes.map((x) => x.toString(16).padStart(2, '0')).join(' ')); let at = code.from; for (const i of instructions) { expect(i[0]).toBe(at); at += i[1].split(' ').length }
    // The instruction at 0x82 points 0x10 bytes behind its own end: the text.
    expect(0x82 + 7 + 0x10).toBe(program.find((p) => p.id === 'text')!.from); expect(strings(programBytes, 10).map((s) => s.text)).toEqual(['The bread is ready.'])
    expect(kindOf(strangers[1].bytes)).toContain('Windows'); expect(dump(programBytes, 0, 16)).toMatch(/^00000000 {2}7f 45 4c 46/)
  })
  it('hold an image with parts that can be found and measured', () => {
    expect(image()).toHaveLength(65536); expect(scan().map((s) => s.at)).toEqual([0, 0x2000, 0x9000, 0xe000]); const e = surprise()
    expect(Math.min(...e.slice(8, 34))).toBeGreaterThan(7.7); expect(e[57]).toBeLessThan(5.6); expect(e[63]).toBe(0); expect(e[2]).toBeGreaterThan(3); expect(e[2]).toBeLessThan(7)
    expect(strings(image(), 6).some((s) => s.text.includes('password=<password>'))).toBe(true); expect(contents.filter((c) => c.note === 'secret')).toHaveLength(1)
  })
})
describe('logs', () => {
  it('tell a forgotten password from a spray', () => {
    expect(securityLog).toHaveLength(60); const f = failures(), spray = f.find((x) => x.from === STRANGER)!, holiday = f.find((x) => x.host === 'PC-SHOP2')!
    expect([spray.tries, spray.accounts]).toEqual([24, 12]); expect([holiday.tries, holiday.accounts]).toEqual([4, 1]); expect(filterLog('4624', 'stranger').every((e) => e.account === 'office3')).toBe(true); expect(securityLog.every((e, i) => !i || e.at >= securityLog[i - 1].at)).toBe(true)
  })
  it('hide three things in forty packets', () => {
    expect(recording).toHaveLength(40); const c = conversations(); expect(c.find((x) => x.ports > 3)!.from).toBe(found.scanner); expect(c.filter((x) => x.even && x.same && x.every! > 50).map((x) => x.from)).toEqual([found.beat]); expect(recording.filter((p) => p.info.includes('TXT')).every((p) => p.from === found.names)).toBe(true)
  })
  it('can only be put in order with the right clocks', () => {
    expect(timeline(0, 0).list[0].machine).toBe('firewall'); const r = timeline(7, 60); expect(r.right).toBe(true); expect(r.list.map((e) => e.n)).toEqual(evidence.map((e) => e.n)); expect(r.pairs.every((p) => p.apart === 0)).toBe(true); expect(unnoticed).toBe(54)
  })
})
describe('settings', () => {
  it('check files as the kernel does', () => {
    expect(letters(0o750, true)).toBe('drwxr-x---'); expect(readMode('888')).toBeUndefined(); expect(readMode('750')).toBe(0o750)
    expect(may('baker', '/srv/office/payroll.csv', 'read', {}).ok).toBe(true); expect(may('baker', '/srv/office/payroll.csv', 'read', { office: 0o750 }).ok).toBe(false); expect(may('baker', '/srv/scripts/nightly.sh', 'write', {}).ok).toBe(false); expect(may('baker', '/srv/scripts/nightly.sh', 'replace', {}).ok).toBe(true)
    // An owner without rights is not helped by the rights of the group.
    expect(rights('manager', paths[3], { payroll: 0o060 }).who).toBe('owner'); expect(may('manager', '/srv/office/payroll.csv', 'read', { payroll: 0o060 }).ok).toBe(false)
    expect(fileFindings({}).list).toHaveLength(4); expect(fileFindings({ office: 0o750, payroll: 0o640, scripts: 0o755 })).toEqual({ list: [], broken: [] }); expect(fileFindings({ office: 0o000 }).broken).toHaveLength(2)
  })
  it('close a service without breaking it', () => {
    expect(service({ user: 'root', port: '80', bind: false, readOnly: false, tmp: false, filter: false, noNew: false }).open).toBe(6); expect(service({ user: 'own', port: '80', bind: false, readOnly: false, tmp: false, filter: false, noNew: false }).works).toBe(false)
    expect(service({ user: 'own', port: '80', bind: true, readOnly: true, tmp: true, filter: true, noNew: true })).toMatchObject({ works: true, open: 1 })
  })
  it('find careless settings, and a door that locks you out', () => {
    const bad = { rootLogin: 'yes', passwords: true, key: false, https: false, listing: true, csp: false, user: 'root', privileged: true, socket: true, db: 'all' } as const
    expect(careless(bad).findings).toHaveLength(9); expect(careless({ ...bad, passwords: false }).locked).toBe(true); expect(careless({ rootLogin: 'no', passwords: false, key: true, https: true, listing: false, csp: true, user: '10001', privileged: false, socket: false, db: 'local' })).toMatchObject({ findings: [], locked: false })
    const open = { invoices: true, pictures: true, db: true, mfa: false, key: 'file', rights: 'all', log: false, backup: 'same', crypt: false } as const; expect(cloud(open).findings).toHaveLength(8); expect(cloud({ invoices: false, pictures: true, db: false, mfa: true, key: 'role', rights: 'needed', log: true, backup: 'apart', crypt: true }).findings).toEqual([])
  })
  it('follow an intruder along the open arrows', () => {
    const all = arrows.map((a) => a.id), needed = arrows.filter((a) => a.needed).map((a) => a.id); expect(reach(all, 'dmz').reached.sort()).toEqual(['backup', 'office', 'ovens', 'servers']); expect(reach(needed, 'dmz').reached).toEqual(['servers', 'ovens']); expect(reach(needed, 'ovens').reached).toEqual([]); expect(reach(needed, 'dmz').missing).toEqual([])
  })
})
describe('trust', () => {
  it('judges five certificates', () => { expect(certificates.map(judge)).toEqual(['fine', 'expired', 'name', 'issuer', 'weak']); for (const c of certificates) expect(checks(c).filter((x) => !x.ok).length, c.id).toBeLessThanOrEqual(1) })
  it('spends a budget on a sensor', () => {
    const best = modelled(['encrypt', 'signed', 'owner', 'alive', 'record']); expect(best.cost).toBe(6); expect(best.worst).toBeLessThanOrEqual(8); expect(modelled(['hidden']).sum).toBe(modelled([]).sum); expect(measures.reduce((n, m) => n + m.cost, 0)).toBeGreaterThan(6)
  })
  it('knows the order of an assessment', () => { const ids = assessment.map((a) => a.id); expect(ordered(ids).done).toBe(true); expect(ordered(['recon'])).toMatchObject({ wrong: 0, done: false }); expect(ids).toHaveLength(11) })
  it('finds the package with the odd name', () => {
    expect(distance('requets', 'requests')).toBe(1); expect(distance('ab', 'ba')).toBe(1); expect(packs.filter((p) => lookalike(p.id)).map((p) => p.id)).toEqual(['requets']); expect(packs).toHaveLength(11)
    for (const p of packs) { for (const n of p.needs) expect(packs.some((x) => x.id === n), n).toBe(true); if (p.by) expect(packs.find((x) => x.id === p.by)!.needs).toContain(p.id) }
    expect(tree({ old: 'leave', name: 'leave', internal: 'leave', lock: false }).open).toHaveLength(3); expect(tree({ old: 'update', name: 'remove', internal: 'own', lock: true }).open).toEqual([])
  })
})
describe('scenes', () => { it('read without a complaint at their start', () => { expect(scenes).toHaveLength(17); for (const s of scenes) { const v = Object.fromEntries(s.props.map((p) => [p.key, p.value])); expect(Object.values(s.read(v)).every((x) => x !== undefined && !Number.isNaN(x)), s.id).toBe(true); for (const k of s.inside ?? []) expect(s.props.some((p) => p.key === k)).toBe(true) } }) })
