import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Copy, Download, FolderOpen, Pencil, RotateCcw, Save as SaveIcon, Trash2, Upload } from 'lucide-react'
import { timeAgo } from '@/lib/hooks'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import WarmTooltip, { WarmTooltipGroup } from '@/reactbits/WarmTooltip/WarmTooltip'
import type { Configs, Readings } from '../experiments/types'
import { checkConfig, download, readFile } from '../persistence/files'
import { runKey, useLab, type Save } from '../persistence/store'
import type { BenchProps } from './Bench'
import type { SimId } from './types'
import { useUndo } from './useUndo'
import { Waiting } from './Waiting'
import s from './workbench.module.css'

const benches: { [S in SimId]: ComponentType<BenchProps<S>> } = {
  circuit: lazy(() => import('../electronics/CircuitBench')),
  micro: lazy(() => import('../microcontroller/MicroBench')),
  logic: lazy(() => import('../digital-logic/LogicBench')),
  cpu: lazy(() => import('../cpu-simulator/CpuBench')),
  riscv: lazy(() => import('../riscv/RiscvBench')),
  network: lazy(() => import('../networking/NetworkBench')),
  internet: lazy(() => import('../internet/InternetBench')),
  wireless: lazy(() => import('../wireless/WirelessBench')),
  iot: lazy(() => import('../iot/IotBench')),
  robot: lazy(() => import('../robotics/RobotBench')),
  security: lazy(() => import('../hardware-security/SecurityBench')),
  defence: lazy(() => import('../defence/DefenceBench')),
  system: lazy(() => import('../system/SystemBench')),
}

export interface WorkbenchProps<S extends SimId = SimId> {
  lab: string
  /** 'bench' for the open bench of a lab. */
  experiment: string
  title: string
  /** What stands at the left of the tools: the heading of the page. */
  head: ReactNode
  sim: S
  start: Configs[S]
  solution?: Configs[S]
  palette?: string[]
  report?: (reading: Readings[S], config: Configs[S]) => void
  /** A named copy to put on the bench, and what to call once it is there. */
  open?: string
  onOpened?: () => void
  guide?: (tools: { showSolution?: () => void }) => ReactNode
}

function Saves({ list, onOpen, onClose }: { list: Save[]; onOpen: (save: Save) => void; onClose: () => void }) {
  const { rename, duplicate, discard } = useLab()
  const [editing, setEditing] = useState<string>()
  if (!list.length) return <p className="muted">Nothing saved here yet. Press Save to keep a copy with a name.</p>
  return (
    <ul className={s.saves}>
      {list.map((x) => (
        <li key={x.id}>
          {editing === x.id
            ? <form onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name')).trim(); if (name) rename(x.id, name.slice(0, 80)); setEditing(undefined) }}><input name="name" defaultValue={x.name} autoFocus aria-label="New name" maxLength={80} onBlur={(e) => e.currentTarget.form!.requestSubmit()} /></form>
            : <button type="button" className={s.open} onClick={() => { onOpen(x); onClose() }}><strong>{x.name}</strong><span>{timeAgo(x.updated)}</span></button>}
          <IconButton label={`Rename ${x.name}`} onClick={() => setEditing(x.id)}><Pencil size={16} strokeWidth={1.75} /></IconButton>
          <IconButton label={`Duplicate ${x.name}`} onClick={() => duplicate(x.id)}><Copy size={16} strokeWidth={1.75} /></IconButton>
          <IconButton label={`Delete ${x.name}`} onClick={() => { discard(x.id); toast(`Deleted ${x.name}`, { label: 'Undo', run: () => useLab.setState((state) => ({ saves: [x, ...state.saves] })) }) }}><Trash2 size={16} strokeWidth={1.75} /></IconButton>
        </li>
      ))}
    </ul>
  )
}

const Tool = ({ name, onClick, children }: { name: string; onClick: () => void; children: ReactNode }) => <WarmTooltip side="bottom" content={name}><IconButton label={name} title={undefined} className={s.saved} onClick={onClick}>{children}</IconButton></WarmTooltip>

/** A bench with everything around it: it remembers your work, keeps named copies, and reads and writes files. */
export function Workbench<S extends SimId>({ lab, experiment, title, head, sim, start, solution, palette, report, open, onOpened, guide }: WorkbenchProps<S>) {
  const key = runKey(lab, experiment)
  const { saves, keep, restart, save } = useLab()
  const [version, setVersion] = useState(0)
  const [config, setConfig] = useState<Configs[S]>(() => {
    const raw = useLab.getState().runs[key]?.config
    return raw && !checkConfig(sim, raw) ? raw as Configs[S] : start
  })
  const latest = useRef(config)
  latest.current = config
  const [naming, setNaming] = useState(false)
  const [listing, setListing] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const mine = useMemo(() => saves.filter((x) => x.experiment === experiment && x.lab === lab), [saves, experiment, lab])

  const store = useCallback((next: Configs[S]) => { setConfig(next); keep(key, { config: next }) }, [keep, key])
  const { change, undo, redo } = useUndo(config, store)
  // A message outlives the moment it was made in, so it needs the undo of right now.
  const undoNow = useRef<() => void>(undefined)
  undoNow.current = undo && (() => { undo(); setVersion((v) => v + 1) })
  /** Puts something else on the bench. The simulation starts afresh, and undo brings the old work back. */
  const replace = (next: Configs[S]) => { change(next); setVersion((v) => v + 1) }
  const onReading = useCallback((r: Readings[S]) => report?.(r, latest.current), [report])
  const undoLater = { label: 'Undo', run: () => undoNow.current?.() }
  const openSave = (x: Save | undefined) => {
    if (!x || x.sim !== sim || checkConfig(sim, x.config)) toast('This copy can no longer be read.')
    else { replace(x.config as Configs[S]); toast(`Opened ${x.name}`, undoLater) }
  }
  const opened = useRef<string>(undefined)
  useEffect(() => {
    if (open && opened.current !== open) { openSave(useLab.getState().saves.find((x) => x.id === open)); onOpened?.() }
    opened.current = open
  }, [open])

  const back = () => {
    const before = useLab.getState().runs[key], was = latest.current
    restart(key); setConfig(start); setVersion((v) => v + 1)
    toast('Back to the beginning', { label: 'Undo', run: () => { useLab.setState((state) => ({ runs: { ...state.runs, ...(before ? { [key]: before } : {}) } })); setConfig(was); setVersion((v) => v + 1) } })
  }
  const read = async (list: FileList | null) => {
    const picked = list?.[0]
    if (!picked) return
    if (picked.size > 1_000_000) { toast('This file is too large for the lab.'); return }
    const result = readFile(await picked.text())
    if ('wrong' in result) toast(result.wrong)
    else if (result.file.sim !== sim) toast('This file belongs to another laboratory.')
    else { replace(result.file.config as Configs[S]); toast(`Opened ${result.file.name}`, undoLater) }
  }
  const Bench = benches[sim] as ComponentType<BenchProps<S>>
  return (
    <div className={s.holder}>
    <div className={s.workbench}>
      <header className={s.top}>
        <div className={s.title}>{head}</div>
        <div className={s.own}>
          <WarmTooltipGroup>
            <div className={s.tools} role="group" aria-label="Your work">
              <button type="button" className={s.word} onClick={back}><RotateCcw size={16} strokeWidth={1.75} aria-hidden />Start again</button>
              <button type="button" className={s.word} onClick={() => setNaming(true)}><SaveIcon size={16} strokeWidth={1.75} aria-hidden />Save</button>
              <Tool name={`Saved copies${mine.length ? ` (${mine.length})` : ''}`} onClick={() => setListing(true)}><FolderOpen size={17} strokeWidth={1.75} aria-hidden />{mine.length > 0 && <b aria-hidden>{mine.length}</b>}</Tool>
              <Tool name="Export" onClick={() => download({ name: title, lab, experiment, sim, config })}><Download size={17} strokeWidth={1.75} aria-hidden /></Tool>
              <Tool name="Open a file" onClick={() => file.current!.click()}><Upload size={17} strokeWidth={1.75} aria-hidden /></Tool>
              <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files); e.target.value = '' }} />
            </div>
          </WarmTooltipGroup>
          <span className={s.kept}>Your work is kept in this browser.</span>
        </div>
      </header>
      <Suspense fallback={<Waiting />}>
        <Bench key={version} config={config} onChange={change} undo={undo} redo={redo} report={onReading} palette={palette} guide={guide?.({ showSolution: solution && (() => { replace(solution); toast('A finished version is on the bench', undoLater) }) })} />
      </Suspense>
    </div>
      <Dialog title="Save a copy" open={naming} onClose={() => setNaming(false)}>
        <form className={s.name} onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name')).trim().slice(0, 80) || title; save({ experiment, lab, sim, name, config }); setNaming(false); toast(`Saved as ${name}`) }}>
          <label>Name<input name="name" autoFocus defaultValue={mine.length ? `${title} ${mine.length + 1}` : title} maxLength={80} onFocus={(e) => e.target.select()} /></label>
          <Button variant="primary" type="submit">Save</Button>
        </form>
      </Dialog>
      <Dialog title="Saved copies" open={listing} onClose={() => setListing(false)}><Saves list={mine} onOpen={openSave} onClose={() => setListing(false)} /></Dialog>
    </div>
  )
}
