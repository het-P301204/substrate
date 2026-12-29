import { answerNames, residual, risk, strideAsks, strideKinds, unasked, type Answer, type Stride, type Threat, type ThreatModel } from '@/security/threats'
import { Pick, Remove } from './fields'
import { Grade } from './parts'
import s from './threat-model.module.css'

const five: [string, string][] = [1, 2, 3, 4, 5].map((n) => [String(n), String(n)])

/** Questions that nobody has asked yet, and below them the threats that came out of them, the worst first. */
export function Threats({ m, open, onOpen, onAsk, onChange, onDrop }: { m: ThreatModel; open?: string; onOpen: (id?: string) => void; onAsk: (entry: string, kind: Stride) => void; onChange: (id: string, change: Partial<Threat>) => void; onDrop: (id: string) => void }) {
  const names = (l: { id: string; name: string }[]): [string, string][] => l.map((y) => [y.id, y.name]), sorted = [...m.threats].sort((a, b) => risk(b) - risk(a))
  return (
    <>
      {m.entries.length === 0 && <p>Name an entry point first.</p>}
      {m.entries.map((e) => { const left = unasked(m, e.id); return left.length > 0 && <div key={e.id} className={s.asks}><h3>{e.name}</h3><ul>{left.map((k) => <li key={k}><button type="button" onClick={() => onAsk(e.id, k)}><strong>{strideKinds[k]}</strong><span>{strideAsks[k]}</span></button></li>)}</ul></div> })}
      <ol className={s.list}>{sorted.map((t) => { const on = open === t.id, set = (change: Partial<Threat>) => onChange(t.id, change); return (
        <li key={t.id} data-open={on}>
          <div className={s.line}><Grade n={risk(t)} /><button type="button" aria-expanded={on} onClick={() => onOpen(on ? undefined : t.id)}><strong>{t.text || 'A new threat: describe it'}</strong><small>{strideKinds[t.kind]}, at: {m.entries.find((e) => e.id === t.entry)?.name ?? 'not named'}{t.done ? ', done' : ''}</small></button><Remove name={t.text || 'this threat'} onClick={() => onDrop(t.id)} /></div>
          {on && <div className={s.form}>
            <label>What happens<input value={t.text} maxLength={300} autoFocus onChange={(e) => set({ text: e.target.value })} placeholder="Somebody …" /></label>
            <div className={s.fields}><Pick label="Kind" value={t.kind} options={Object.entries(strideKinds)} onChange={(v) => set({ kind: v as Stride })} /><Pick label="Entry point" value={t.entry} options={names(m.entries)} onChange={(v) => set({ entry: v })} /><Pick label="It hits" value={t.asset} options={names(m.assets)} onChange={(v) => set({ asset: v })} /><Pick label="Likelihood" value={String(t.likely)} options={five} onChange={(v) => set({ likely: Number(v) })} /><Pick label="Harm" value={String(t.harm)} options={five} onChange={(v) => set({ harm: Number(v) })} /><Pick label="Answer" value={t.answer} options={Object.entries(answerNames)} onChange={(v) => set({ answer: v as Answer })} /></div>
            {t.answer !== 'accept' && <><label>{t.answer === 'share' ? 'With whom' : t.answer === 'avoid' ? 'What is given up' : 'Measure'}<input value={t.measure} maxLength={600} onChange={(e) => set({ measure: e.target.value })} /></label>{t.answer !== 'avoid' && <div className={s.fields}><Pick label="Likelihood after it" value={String(t.left)} options={five} onChange={(v) => set({ left: Number(v) })} /><label className={s.tick}><input type="checkbox" checked={t.done} onChange={(e) => set({ done: e.target.checked })} />Done</label></div>}</>}
            <p className={s.sum}>Risk today <Grade n={risk(t)} /> Risk left <Grade n={residual(t)}>{residual(t)}</Grade></p>
          </div>}
        </li>) })}</ol>
    </>
  )
}
