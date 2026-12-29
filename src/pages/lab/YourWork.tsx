import { useRef } from 'react'
import { ArrowRight, Upload } from 'lucide-react'
import { useNavigate } from 'react-router'
import { experimentHref, getExperiment, rooms } from '@/labs/experiments'
import { readFile } from '@/labs/persistence/files'
import { useLab } from '@/labs/persistence/store'
import { timeAgo } from '@/lib/hooks'
import { toast } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './yourwork.module.css'

/** What you were doing, or a good beginning, and the copies you saved. One surface, and one thing in it is large. */
export function YourWork() {
  const { runs, saves } = useLab()
  const navigate = useNavigate()
  const file = useRef<HTMLInputElement>(null)
  const recent = Object.entries(runs).filter(([, r]) => r.config || r.steps.length).sort((a, b) => b[1].updated - a[1].updated).slice(0, 4).flatMap(([key, r]) => {
    const e = getExperiment(key), bench = key.startsWith('bench/') ? rooms.find((x) => `bench/${x.id}` === key) : undefined
    return e ? [{ to: experimentHref(e), name: e.title, note: `${r.done ? 'finished' : r.steps.length ? `${r.steps.length} ${r.steps.length === 1 ? 'step' : 'steps'} done` : 'started'}, ${timeAgo(r.updated)}` }] : bench ? [{ to: `/lab/${bench.id}/bench`, name: `${bench.name}, open bench`, note: timeAgo(r.updated) }] : []
  })
  const read = async (list: FileList | null) => {
    const picked = list?.[0]
    if (!picked) return
    if (picked.size > 1_000_000) { toast('This file is too large for the lab.'); return }
    const result = readFile(await picked.text())
    if ('wrong' in result) { toast(result.wrong); return }
    const { file: f } = result, known = getExperiment(f.experiment), lab = known?.sim === f.sim ? known.lab : rooms.find((x) => x.id === f.lab && x.sim === f.sim)?.id ?? rooms.find((x) => x.sim === f.sim)!.id
    const id = useLab.getState().save({ experiment: known?.sim === f.sim ? known.id : 'bench', lab, sim: f.sim, name: f.name, config: f.config })
    navigate(`/lab/${lab}/${known?.sim === f.sim ? known.id : 'bench'}?save=${id}`, { viewTransition: true })
  }
  const [first, ...rest] = recent.length ? recent : ['led-circuit', 'logic-gates', 'simple-lan'].map((id) => getExperiment(id)!).map((e) => ({ to: experimentHref(e), name: e.title, note: e.question }))
  return (
    <div className={s.console} data-glass="elevated">
      <section className={s.first}>
        <h2>{recent.length ? 'Go on where you stopped' : 'A good first experiment'}</h2>
        <p className={s.name}><Go to={first.to}>{first.name}</Go></p>
        <p className={s.note}>{first.note}</p>
        <ButtonLink variant="primary" to={first.to}>{recent.length ? 'Go on' : 'Begin'}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink>
      </section>
      {rest.length > 0 && <ul className={s.rest} aria-label={recent.length ? 'Before that' : 'Or one of these'}>{rest.map((r) => <li key={r.to}><Go to={r.to}><strong>{r.name}</strong><span>{r.note}</span></Go></li>)}</ul>}
      <section className={s.copies}>
        <h2>Your saved copies</h2>
        {saves.length
          ? <ul>{saves.slice(0, 5).map((x) => <li key={x.id}><Go to={`/lab/${x.lab}/${x.experiment}?save=${x.id}`}><strong>{x.name}</strong><span>{rooms.find((r) => r.id === x.lab)?.name}, {timeAgo(x.updated)}</span></Go></li>)}</ul>
          : <p className={s.note}>Press Save on any bench to keep a copy with a name. It will be listed here.</p>}
        <button type="button" onClick={() => file.current!.click()}><Upload size={16} strokeWidth={1.75} aria-hidden />Open an exported file</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files); e.target.value = '' }} />
      </section>
    </div>
  )
}
