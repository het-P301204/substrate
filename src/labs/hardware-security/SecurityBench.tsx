import { useEffect, useMemo, type ReactNode } from 'react'
import { Check as Tick, Minus, X } from 'lucide-react'
import { Switch } from '@/components/ui/controls'
import { Readout, type BenchProps } from '../engine/Bench'
import { SceneFrame } from '../engine/SceneFrame'
import type { Settings, Value } from '../engine/types'
import { withDefaults } from '../wireless/scenes'
import { assess, boot, debug, identify, integrity, measured, measures, original, root, unseal, update, type Check, type IdentitySetup, type IntegrityMethod, type RootSetup, type UpdateSetup } from './model'
import { CHALLENGE, chosen, getScene, scenes } from './scenes'
import b from '../engine/bench.module.css'
import s from './security.module.css'

/** Checks in the order they happen. A check that never took place looks different from one that passed. */
const Chain = ({ list }: { list: Check[] }) => (
  <ol className={s.chain}>{list.map((c) => <li key={c.name} data-state={!c.ok ? 'bad' : c.blind ? 'blind' : 'good'}><span aria-hidden>{!c.ok ? <X size={16} strokeWidth={2.5} /> : c.blind ? <Minus size={16} strokeWidth={2.5} /> : <Tick size={16} strokeWidth={2.5} />}</span><div><strong>{c.name}<em>{c.word ?? (c.blind ? 'not checked' : c.ok ? 'checked, and fine' : 'refused')}</em></strong><p>{c.text}</p></div></li>)}</ol>
)
const Verdict = ({ ok, children }: { ok: boolean | undefined; children: ReactNode }) => <p className={s.verdict} data-ok={ok} role="status">{children}</p>
const Hash = ({ name, value, bad }: { name: string; value: string; bad?: boolean }) => <div className={s.hash} data-bad={bad}><span>{name}</span><code>{value}</code></div>

const views: Record<string, (p: { v: Settings; set: (key: string, value: Value) => void }) => ReactNode> = {
  integrity: ({ v, set }) => {
    const text = String(v.text ?? original), method = v.method as IntegrityMethod, r = integrity(text, method, v.fixes as boolean)
    return <>
      <label className={s.edit}>Firmware on the device. Change a letter or a number.<textarea rows={2} value={text} maxLength={200} spellCheck={false} onChange={(e) => set('text', e.target.value)} /></label>
      <div className={s.hashes}>
        {method === 'crc' && <><Hash name="Stored checksum" value={r.crc} /><Hash name="Checksum of the firmware now" value={r.nowCrc} bad={r.crc !== r.nowCrc} /></>}
        {method === 'hash' && <><Hash name="Stored hash" value={r.hash} /><Hash name="Hash of the firmware now" value={r.nowHash} bad={r.hash !== r.nowHash} />{r.changed && <p className={b.note}>{r.differing} of 64 digits differ from the original. One changed letter changes about fifteen of every sixteen.</p>}</>}
        {method === 'signature' && <><Hash name="Hash of the firmware now" value={r.nowHash} /><Hash name="Signature from the maker" value={r.signature} bad={r.found} />{(v.fixes as boolean) && <p className={b.note}>The attacker can store whatever they like here. Without the maker’s private key they cannot make a signature that fits.</p>}</>}
        {method === 'none' && <p className={b.note}>Nothing is stored to compare with.</p>}
      </div>
      <Verdict ok={r.changed ? r.found : undefined}>{!r.changed ? 'The firmware is the original.' : r.found ? 'The device notices the change, and refuses the firmware.' : 'The firmware was changed, and the device notices nothing.'}</Verdict>
    </>
  },
  boot: ({ v }) => { const r = boot({ verify: v.verify as boolean, changed: Number(v.changed), resigned: v.resigned as boolean }); return <><Chain list={r.checks} /><Verdict ok={r.safe || r.protects}>{r.safe ? 'The device runs, and every part of it is the original.' : r.protects ? 'The device refuses to go on. It is useless for the moment, and it does no harm. A good design now starts a recovery system.' : 'The device runs. It looks perfectly normal, and part of it works for somebody else.'}</Verdict></> },
  root: ({ v }) => { const r = root(v as unknown as RootSetup); return <><div className={s.hashes}><Hash name="Fingerprint of the key in flash memory" value={r.print} />{r.burnt ? <Hash name="Fingerprint burnt into the chip" value={r.burnt} bad={r.burnt !== r.print} /> : <p className={b.note}>Nothing in the chip to compare it with.</p>}</div><Chain list={r.checks} /><Verdict ok={!r.fooled}>{r.fooled ? 'The device starts foreign code, and believes that everything is in order. Every signature fits, because the attacker brought their own key.' : r.starts ? 'The device starts the maker’s code.' : 'The device does not start the changed code.'}</Verdict></> },
  identity: ({ v }) => {
    const set = v as unknown as IdentitySetup, r = identify(set, CHALLENGE)
    return <>
      <div className={s.talk}>{set.method !== 'name' && <p data-side="server"><span>Server</span>{CHALLENGE}</p>}<p data-side="device"><span>{set.attack === 'none' ? 'Sensor 7' : 'Impostor'}</span><code>{r.sent}</code></p><p data-side="server"><span>Server</span>{r.accepted ? 'Welcome, sensor 7.' : 'That is not the right answer. Goodbye.'}</p></div>
      <Verdict ok={set.attack === 'none' ? r.accepted : !r.accepted}>{r.text}</Verdict>
      <Readout items={[['Let in', r.accepted ? 'Yes' : 'No'], ['Devices the attacker can now be', r.reach === 'all' ? 'All of them' : r.reach]]} />
    </>
  },
  tpm: ({ v }) => {
    const parts = [String(v.one), String(v.two), String(v.three)], r = unseal(parts)
    return <>
      <ol className={s.registers}>{r.steps.map((x, n) => <li key={n}><span>{n === 0 ? 'At power-on' : `After “${parts[n - 1].slice(0, 40)}”`}</span><code>{x}</code></li>)}</ol>
      <div className={s.hashes}><Hash name="The key was sealed to" value={r.expected} /><Hash name="The register holds" value={r.steps.at(-1)!} bad={!r.open} /></div>
      <Verdict ok={r.open}>{r.open ? 'The values are equal. The TPM releases the disk key, and the computer starts without asking.' : 'The values differ. The TPM keeps the key, and the computer asks for the recovery key instead.'}</Verdict>
      {parts.join() !== measured.join() && <p className={b.note}>The original was: {measured.join(', then ')}.</p>}
    </>
  },
  debug: ({ v }) => { const r = debug({ port: v.port as 'open', encrypted: v.encrypted as boolean }), program = r[2].got || r[3].got; return <><ol className={s.chain}>{r.map((x) => <li key={x.name} data-state={x.got ? 'bad' : 'good'}><span aria-hidden>{x.got ? <X size={16} strokeWidth={2.5} /> : <Tick size={16} strokeWidth={2.5} />}</span><div><strong>{x.name}<em>{x.got ? 'possible' : 'prevented'}</em></strong><p>{x.text}</p></div></li>)}</ol><Verdict ok={!program}>{program ? 'Whoever holds the device can read its program, and any key inside it.' : 'The program and its keys stay inside. The port can still be seen, and gives nothing away.'}</Verdict></> },
  update: ({ v }) => { const r = update(v as unknown as UpdateSetup); return <><Chain list={r.checks} /><Verdict ok={!r.harmed && !r.broken}>{r.broken ? 'The device is dead. Someone has to open it to bring it back.' : r.harmed ? 'The device installed something that it should have refused.' : r.refused ? `The device stays on version ${r.version}, and is safe.` : r.version === '6' ? 'The device runs version 6.' : `The device goes on with version ${r.version}.`}</Verdict><Readout items={[['Before', 'Version 5'], ['Now', r.version === 'none' ? 'Nothing' : r.version === 'foreign code' ? 'Foreign code' : `Version ${r.version}`]]} /></> },
  threats: ({ v, set }) => {
    const on = chosen(v), r = assess(on), flip = (id: string) => set('chosen', (on.includes(id) ? on.filter((x) => x !== id) : [...on, id]).join(','))
    return <>
      <p className={b.note}>A made-up smart lock. Risk is likelihood times harm, each from 1 to 5. The numbers are examples to argue about.</p>
      <ul className={s.threats}>{r.rows.map((t) => <li key={t.id}><div><strong>{t.name}</strong><span>{t.asset}. Way in: {t.way.toLowerCase()}.</span></div><div className={s.risk} data-level={t.after >= 15 ? 'high' : t.after >= 8 ? 'mid' : 'low'}><i style={{ width: `${(t.after / 25) * 100}%` }} /><output>{t.likely} × {t.harm} = {t.after}{t.after < t.before && <small> was {t.before}</small>}</output></div></li>)}</ul>
      <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Protections</h3>
      <ul className={s.measures}>{measures.map((m) => <li key={m.id}><Switch label={<span><strong>{m.name}</strong> <em>costs {m.cost}</em><small>{m.note}</small></span>} checked={on.includes(m.id)} onChange={() => flip(m.id)} /></li>)}</ul>
      <Readout items={[['Spent', r.cost], ['Total risk', `${r.after} of ${r.before}`], ['Largest single risk', r.worst]]} />
    </>
  },
}

export default function SecurityBench({ config, onChange, report, guide }: BenchProps<'security'>) {
  const scene = getScene(config.scene)
  const v = useMemo(() => ({ ...config.set, ...withDefaults(scene.props, config.set), chosen: config.set.chosen ?? '' }), [scene, config.set])
  const m = useMemo(() => scene.read(v), [scene, v])
  useEffect(() => report({ ...m, scene: scene.id }), [m, scene, report])
  const set = (key: string, value: Value) => onChange({ ...config, set: { ...config.set, [key]: value } }, key)
  return (
    <SceneFrame guide={guide} props={scene.props} values={v} onSet={set}
      choose={guide ? undefined : <label className={b.note}>Scene<select className={b.select} value={scene.id} onChange={(e) => onChange({ scene: e.target.value, set: {} })}>{scenes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}>
      <section className={`${b.panel} ${s.scene}`}>{views[scene.id]({ v, set })}</section>
      <p className={b.note}>A made-up device with made-up data. Hashes are real SHA-256. The signing keys are far too small to be safe, so that they fit on the screen.</p>
    </SceneFrame>
  )
}
