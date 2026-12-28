import { useMemo, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useSecurity } from '@/security/store'
import { answerNames, emptyModel, examples, fresh, gaps, grade, readModel, report, residual, risk, strideAsks, strideKinds, unasked, type Answer, type Stride, type Threat, type ThreatModel } from '@/security/threats'
import { usePage } from '@/lib/hooks'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink, IconButton } from '@/components/ui/controls'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import x from './security.module.css'

const save = (name: string, text: string, type: string) => { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type })); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
const fileName = (m: ThreatModel) => (m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'threat-model').slice(0, 60)
function Add({ label, hint, onAdd }: { label: string; hint: string; onAdd: (name: string) => void }) {
  return <form className={x.add} onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, name = String(new FormData(f).get('name')).trim(); if (name) { onAdd(name); f.reset() } }}><input name="name" aria-label={label} placeholder={hint} maxLength={200} /><Button type="submit">Add</Button></form>
}
const Pick = ({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) => <label className={x.choose}>{label}<select value={value} onChange={(e) => onChange(e.target.value)}>{!options.some(([v]) => v === value) && <option value={value}>not named</option>}{options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
const five: [string, string][] = [1, 2, 3, 4, 5].map((n) => [String(n), String(n)])

export function Component() {
  usePage('Threat model workspace', [{ label: 'Security', to: '/security' }, { label: 'Threat model' }], { href: '/security/threat-model', title: 'Threat model workspace', type: 'engineering' }, 'connection')
  const { model: m, setModel } = useSecurity(), [open, setOpen] = useState<string>(), file = useRef<HTMLInputElement>(null), todo = useMemo(() => gaps(m), [m]), text = useMemo(() => report(m, new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })), [m])
  const put = (change: Partial<ThreatModel>) => setModel({ ...m, ...change }), threat = (id: string, change: Partial<Threat>) => put({ threats: m.threats.map((t) => (t.id === id ? { ...t, ...change } : t)) })
  /** Puts another model on the desk, with a way back. */
  const swap = (next: ThreatModel, word: string) => { const was = m; setModel(next); setOpen(undefined); toast(word, { label: 'Undo', run: () => setModel(was) }) }
  const ask = (entry: string, kind: Stride) => { const id = fresh('t'); put({ threats: [...m.threats, { id, text: '', kind, entry, asset: m.assets[0]?.id ?? '', likely: 3, harm: 3, answer: 'reduce', measure: '', left: 2, done: false }] }); setOpen(id) }
  const read = async (list: FileList | null) => { const f = list?.[0]; if (!f) return; if (f.size > 500_000) { toast('This file is too large.'); return } let raw: unknown; try { raw = JSON.parse(await f.text()) } catch { raw = undefined } const next = readModel(raw); if (next) swap(next, `Opened ${next.name || 'the model'}`); else toast('This is not a model from this workspace.') }
  const names = (l: { id: string; name: string }[]): [string, string][] => l.map((y) => [y.id, y.name]), sorted = [...m.threats].sort((a, b) => risk(b) - risk(a))
  const drop = (change: Partial<ThreatModel>) => { const was = m; put(change); toast('Removed', { label: 'Undo', run: () => setModel(was) }) }
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>What could go wrong here?</RisingText>
        <p className="lead">Describe a system of your own in five steps, and get a report that somebody can work with. Everything stays in this browser.</p>
        <div className={c.buttons}><ButtonLink to="/learn/threat-modelling">Read how it is done</ButtonLink>{examples.map((e) => <Button key={e.id} variant="quiet" onClick={() => swap(e.model, `Opened the example: ${e.title}`)}>Example: {e.title}</Button>)}</div>
      </header>
      <section className={`wrap ${x.sheet}`} aria-label="The system">
        <label>Name of the system<input value={m.name} maxLength={200} placeholder="Garden watering with an app" onChange={(e) => put({ name: e.target.value })} /></label>
        <label>What it does, in two or three sentences<textarea rows={3} maxLength={2000} value={m.about} onChange={(e) => put({ about: e.target.value })} /></label>
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>1. What is worth protecting?</h2><p className={x.hint}>Not devices, but what would hurt if it were lost, known or wrong.</p>
        <ul className={x.items}>{m.assets.map((a) => <li key={a.id}><input aria-label="Asset" value={a.name} maxLength={200} onChange={(e) => put({ assets: m.assets.map((y) => (y.id === a.id ? { ...y, name: e.target.value } : y)) })} /><Pick label="Worth" value={String(a.worth)} options={[['1', 'some'], ['2', 'much'], ['3', 'very much']]} onChange={(v) => put({ assets: m.assets.map((y) => (y.id === a.id ? { ...y, worth: Number(v) } : y)) })} /><IconButton label={`Remove ${a.name}`} onClick={() => drop({ assets: m.assets.filter((y) => y.id !== a.id) })}><Trash2 size={16} strokeWidth={1.75} /></IconButton></li>)}</ul>
        <Add label="New asset" hint="Nobody but me opens the valve" onAdd={(name) => put({ assets: [...m.assets, { id: fresh('a'), name, worth: 2 }] })} />
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>2. Where does trust end?</h2><p className={x.hint}>A boundary lies between two parts of which one does not simply believe the other.</p>
        <ul className={x.items}>{m.boundaries.map((b) => <li key={b.id}><input aria-label="Boundary" value={b.name} maxLength={200} onChange={(e) => put({ boundaries: m.boundaries.map((y) => (y.id === b.id ? { ...y, name: e.target.value } : y)) })} /><IconButton label={`Remove ${b.name}`} onClick={() => drop({ boundaries: m.boundaries.filter((y) => y.id !== b.id) })}><Trash2 size={16} strokeWidth={1.75} /></IconButton></li>)}</ul>
        <Add label="New boundary" hint="Home network and internet" onAdd={(name) => put({ boundaries: [...m.boundaries, { id: fresh('b'), name }] })} />
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>3. How does anything get in?</h2><p className={x.hint}>Every place where data, commands or people cross a boundary: a radio, a form, a plug, an update.</p>
        <ul className={x.items}>{m.entries.map((e) => <li key={e.id}><input aria-label="Entry point" value={e.name} maxLength={200} onChange={(ev) => put({ entries: m.entries.map((y) => (y.id === e.id ? { ...y, name: ev.target.value } : y)) })} /><Pick label="At" value={e.boundary} options={names(m.boundaries)} onChange={(v) => put({ entries: m.entries.map((y) => (y.id === e.id ? { ...y, boundary: v } : y)) })} /><IconButton label={`Remove ${e.name}`} onClick={() => drop({ entries: m.entries.filter((y) => y.id !== e.id) })}><Trash2 size={16} strokeWidth={1.75} /></IconButton></li>)}</ul>
        <Add label="New entry point" hint="Bluetooth of the valve" onAdd={(name) => put({ entries: [...m.entries, { id: fresh('e'), name, boundary: m.boundaries[0]?.id ?? '' }] })} />
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>4. What could go wrong?</h2><p className={x.hint}>Six questions for each entry point. Not every one leads to a threat. Ask it anyway.</p>
        {m.entries.length === 0 && <p className="muted">Name an entry point first.</p>}
        {m.entries.map((e) => { const left = unasked(m, e.id); return left.length > 0 && <div key={e.id} className={x.asks}><h3>{e.name}</h3><ul>{left.map((k) => <li key={k}><button type="button" onClick={() => ask(e.id, k)}><strong>{strideKinds[k]}</strong><span>{strideAsks[k]}</span></button></li>)}</ul></div> })}
        <ol className={x.list}>{sorted.map((t) => { const on = open === t.id; return <li key={t.id} data-open={on}>
          <div className={x.line}><button type="button" aria-expanded={on} onClick={() => setOpen(on ? undefined : t.id)}><strong>{t.text || 'A new threat: describe it'}</strong><small>{strideKinds[t.kind]}, at: {m.entries.find((e) => e.id === t.entry)?.name ?? 'not named'}{t.done ? ', done' : ''}</small></button><span className={x.grade} data-grade={grade(risk(t))}>{risk(t)} {grade(risk(t))}</span><IconButton label={`Remove ${t.text || 'this threat'}`} onClick={() => drop({ threats: m.threats.filter((y) => y.id !== t.id) })}><Trash2 size={16} strokeWidth={1.75} /></IconButton></div>
          {on && <div className={x.form}>
            <label>What happens<input value={t.text} maxLength={300} autoFocus onChange={(e) => threat(t.id, { text: e.target.value })} placeholder="Somebody …" /></label>
            <div className={x.fields}><Pick label="Kind" value={t.kind} options={Object.entries(strideKinds)} onChange={(v) => threat(t.id, { kind: v as Stride })} /><Pick label="Entry point" value={t.entry} options={names(m.entries)} onChange={(v) => threat(t.id, { entry: v })} /><Pick label="It hits" value={t.asset} options={names(m.assets)} onChange={(v) => threat(t.id, { asset: v })} /><Pick label="Likelihood" value={String(t.likely)} options={five} onChange={(v) => threat(t.id, { likely: Number(v) })} /><Pick label="Harm" value={String(t.harm)} options={five} onChange={(v) => threat(t.id, { harm: Number(v) })} /><Pick label="Answer" value={t.answer} options={Object.entries(answerNames)} onChange={(v) => threat(t.id, { answer: v as Answer })} /></div>
            {t.answer !== 'accept' && <><label>{t.answer === 'share' ? 'With whom' : t.answer === 'avoid' ? 'What is given up' : 'Measure'}<input value={t.measure} maxLength={600} onChange={(e) => threat(t.id, { measure: e.target.value })} /></label>{t.answer !== 'avoid' && <div className={x.fields}><Pick label="Likelihood after it" value={String(t.left)} options={five} onChange={(v) => threat(t.id, { left: Number(v) })} /><label className={x.tick}><input type="checkbox" checked={t.done} onChange={(e) => threat(t.id, { done: e.target.checked })} />Done</label></div>}</>}
            <p className="small muted">Risk today {risk(t)}, risk left {residual(t)}.</p>
          </div>}
        </li> })}</ol>
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>5. The report</h2>
        {todo.length > 0 && <div className={x.todo}><h3>Still open</h3><ul className={x.dots}>{todo.slice(0, 8).map((t) => <li key={t}>{t}</li>)}</ul>{todo.length > 8 && <p className="muted small">And {todo.length - 8} more.</p>}</div>}
        <div className={c.buttons} style={{ marginBlock: 'var(--s4)' }}><Button variant="primary" disabled={!m.threats.length} onClick={() => save(`${fileName(m)}.md`, text, 'text/markdown')}>Save the report</Button><Button disabled={!m.threats.length} onClick={() => void navigator.clipboard.writeText(text).then(() => toast('Copied the report'), () => toast('The browser does not allow copying here.'))}>Copy it</Button><Button variant="quiet" onClick={() => save(`${fileName(m)}.json`, JSON.stringify(m, null, 2), 'application/json')}>Save the model</Button><Button variant="quiet" onClick={() => file.current!.click()}>Open a model</Button><Button variant="quiet" onClick={() => swap(emptyModel, 'An empty sheet')}>Start again</Button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files); e.target.value = '' }} /></div>
        {m.threats.length > 0 && <pre className={x.report} tabIndex={0} aria-label="The report">{text}</pre>}
      </section>
      <div className={c.end} />
    </div>
  )
}
