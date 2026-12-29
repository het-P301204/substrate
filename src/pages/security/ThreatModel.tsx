import { useMemo, useRef, useState } from 'react'
import { useSecurity } from '@/security/store'
import { emptyModel, examples, fresh, gaps, readModel, report, type Stride, type Threat, type ThreatModel } from '@/security/threats'
import { usePage } from '@/lib/hooks'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import { Add, Pick, Remove } from './fields'
import { Threats } from './Threats'
import s from './threat-model.module.css'

const save = (name: string, text: string, type: string) => { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type })); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
const fileName = (m: ThreatModel) => (m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'threat-model').slice(0, 60)
const Step = ({ id, n, title, hint, children }: { id: string; n: number; title: string; hint?: string; children: React.ReactNode }) => <section id={id} className={s.step}><h2><span aria-hidden>{n}</span>{title}</h2>{hint && <p>{hint}</p>}{children}</section>

/** Five steps on one sheet. What is still open stands beside them all the time. */
export function Component() {
  usePage('Threat model workspace', [{ label: 'Security', to: '/security' }, { label: 'Threat model' }], { href: '/security/threat-model', title: 'Threat model workspace', type: 'engineering' }, 'connection')
  const { model: m, setModel } = useSecurity(), [open, setOpen] = useState<string>(), file = useRef<HTMLInputElement>(null), todo = useMemo(() => gaps(m), [m]), text = useMemo(() => report(m, new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })), [m])
  const put = (change: Partial<ThreatModel>) => setModel({ ...m, ...change }), threat = (id: string, change: Partial<Threat>) => put({ threats: m.threats.map((t) => (t.id === id ? { ...t, ...change } : t)) })
  /** Puts another model on the desk, with a way back. */
  const swap = (next: ThreatModel, word: string) => { const was = m; setModel(next); setOpen(undefined); toast(word, { label: 'Undo', run: () => setModel(was) }) }
  const ask = (entry: string, kind: Stride) => { const id = fresh('t'); put({ threats: [...m.threats, { id, text: '', kind, entry, asset: m.assets[0]?.id ?? '', likely: 3, harm: 3, answer: 'reduce', measure: '', left: 2, done: false }] }); setOpen(id) }
  const read = async (list: FileList | null) => { const chosen = list?.[0]; if (!chosen) return; if (chosen.size > 500_000) { toast('This file is too large.'); return } let raw: unknown; try { raw = JSON.parse(await chosen.text()) } catch { raw = undefined } const next = readModel(raw); if (next) swap(next, `Opened ${next.name || 'the model'}`); else toast('This is not a model from this workspace.') }
  const drop = (change: Partial<ThreatModel>) => { const was = m; put(change); toast('Removed', { label: 'Undo', run: () => setModel(was) }) }
  return (
    <div data-tone="connection">
      <IndexHead title="What could go wrong here?" tools={<><ButtonLink to="/learn/threat-modelling">Read how it is done</ButtonLink>{examples.map((e) => <Button key={e.id} variant="quiet" onClick={() => swap(e.model, `Opened the example: ${e.title}`)}>Example: {e.title}</Button>)}</>}>
        <p>Describe a system of your own in five steps, and get a report that somebody can work with. Everything stays in this browser.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Steps" groups={[{ items: [{ id: 'system', name: 'The system', done: !!m.name }, { id: 'assets', name: 'Worth protecting', note: m.assets.length || undefined }, { id: 'boundaries', name: 'Where trust ends', note: m.boundaries.length || undefined }, { id: 'entries', name: 'Ways in', note: m.entries.length || undefined }, { id: 'threats', name: 'What could go wrong', note: m.threats.length || undefined }, { id: 'report', name: 'The report' }] }]} />
        <div className={s.desk}>
          <div className={s.sheet}>
            <section id="system" className={s.system} aria-label="The system">
              <label>Name of the system<input value={m.name} maxLength={200} placeholder="Garden watering with an app" onChange={(e) => put({ name: e.target.value })} /></label>
              <label>What it does, in two or three sentences<textarea rows={3} maxLength={2000} value={m.about} onChange={(e) => put({ about: e.target.value })} /></label>
            </section>
            <Step id="assets" n={1} title="What is worth protecting?" hint="Not devices, but what would hurt if it were lost, known or wrong.">
              <ul className={s.items}>{m.assets.map((a) => <li key={a.id}><input aria-label="Asset" value={a.name} maxLength={200} onChange={(e) => put({ assets: m.assets.map((y) => (y.id === a.id ? { ...y, name: e.target.value } : y)) })} /><Pick label="Worth" value={String(a.worth)} options={[['1', 'some'], ['2', 'much'], ['3', 'very much']]} onChange={(v) => put({ assets: m.assets.map((y) => (y.id === a.id ? { ...y, worth: Number(v) } : y)) })} /><Remove name={a.name} onClick={() => drop({ assets: m.assets.filter((y) => y.id !== a.id) })} /></li>)}</ul>
              <Add label="New asset" hint="Nobody but me opens the valve" onAdd={(name) => put({ assets: [...m.assets, { id: fresh('a'), name, worth: 2 }] })} />
            </Step>
            <Step id="boundaries" n={2} title="Where does trust end?" hint="A boundary lies between two parts of which one does not simply believe the other.">
              <ul className={s.items}>{m.boundaries.map((b) => <li key={b.id}><input aria-label="Boundary" value={b.name} maxLength={200} onChange={(e) => put({ boundaries: m.boundaries.map((y) => (y.id === b.id ? { ...y, name: e.target.value } : y)) })} /><Remove name={b.name} onClick={() => drop({ boundaries: m.boundaries.filter((y) => y.id !== b.id) })} /></li>)}</ul>
              <Add label="New boundary" hint="Home network and internet" onAdd={(name) => put({ boundaries: [...m.boundaries, { id: fresh('b'), name }] })} />
            </Step>
            <Step id="entries" n={3} title="How does anything get in?" hint="Every place where data, commands or people cross a boundary: a radio, a form, a plug, an update.">
              <ul className={s.items}>{m.entries.map((e) => <li key={e.id}><input aria-label="Entry point" value={e.name} maxLength={200} onChange={(ev) => put({ entries: m.entries.map((y) => (y.id === e.id ? { ...y, name: ev.target.value } : y)) })} /><Pick label="At" value={e.boundary} options={m.boundaries.map((b) => [b.id, b.name])} onChange={(v) => put({ entries: m.entries.map((y) => (y.id === e.id ? { ...y, boundary: v } : y)) })} /><Remove name={e.name} onClick={() => drop({ entries: m.entries.filter((y) => y.id !== e.id) })} /></li>)}</ul>
              <Add label="New entry point" hint="Bluetooth of the valve" onAdd={(name) => put({ entries: [...m.entries, { id: fresh('e'), name, boundary: m.boundaries[0]?.id ?? '' }] })} />
            </Step>
            <Step id="threats" n={4} title="What could go wrong?" hint="Six questions for each entry point. Not every one leads to a threat. Ask it anyway."><Threats m={m} open={open} onOpen={setOpen} onAsk={ask} onChange={threat} onDrop={(id) => drop({ threats: m.threats.filter((y) => y.id !== id) })} /></Step>
          </div>
          <aside className={s.open} aria-labelledby="open">
            <h2 id="open">Still open</h2>
            {todo.length > 0 ? <><ul>{todo.slice(0, 8).map((t) => <li key={t}>{t}</li>)}</ul>{todo.length > 8 && <p>And {todo.length - 8} more.</p>}</> : <p>Nothing. The report is complete.</p>}
            <div><Button variant="quiet" onClick={() => save(`${fileName(m)}.json`, JSON.stringify(m, null, 2), 'application/json')}>Save the model</Button><Button variant="quiet" onClick={() => file.current!.click()}>Open a model</Button><Button variant="quiet" onClick={() => swap(emptyModel, 'An empty sheet')}>Start again</Button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files); e.target.value = '' }} /></div>
          </aside>
          <Step id="report" n={5} title="The report">
            <div className={s.buttons}><Button variant="primary" disabled={!m.threats.length} onClick={() => save(`${fileName(m)}.md`, text, 'text/markdown')}>Save the report</Button><Button disabled={!m.threats.length} onClick={() => void navigator.clipboard.writeText(text).then(() => toast('Copied the report'), () => toast('The browser does not allow copying here.'))}>Copy it</Button></div>
            {m.threats.length > 0 ? <pre className={s.report} tabIndex={0} aria-label="The report">{text}</pre> : <p>It writes itself as soon as the first threat is named.</p>}
          </Step>
        </div>
      </div>
    </div>
  )
}
