import { ArrowDown, ArrowUp } from 'lucide-react'
import { useLearning } from '@/learning/store'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button, IconButton, Segmented, Switch } from '@/components/ui/controls'
import { arranged, moved, optional } from './parts'
import s from './command.module.css'

/** Show, hide and move the parts below the first screen. Every change works at once. */
export function Arrange({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = useLearning((x) => x.preferences), prefer = useLearning((x) => x.prefer), list = arranged(p.order), ids = new Set<string>(optional.map((x) => x.id)), mine = p.order.length > 0 || p.hidden.some((x) => ids.has(x))
  const back = () => { const before = { order: p.order, hidden: p.hidden }; prefer({ order: [], hidden: p.hidden.filter((x) => !ids.has(x)) }); toast('The page is as it was in the beginning.', { label: 'Undo', run: () => prefer(before) }) }
  return (
    <Dialog title="Arrange this page" open={open} onClose={onClose}>
      <p className="muted">Greeting, “Continue” and the next step always stand first.</p>
      <ol className={s.arrange}>{list.map((x, i) => { const on = !p.hidden.includes(x.id); return (
        <li key={x.id} data-on={on}><Switch label={<span>{x.name}<small>{x.about}</small></span>} checked={on} onChange={() => prefer({ hidden: on ? [...p.hidden, x.id] : p.hidden.filter((y) => y !== x.id) })} />
          <IconButton label={`Move “${x.name}” up`} disabled={!i} onClick={() => prefer({ order: moved(p.order, x.id, -1) })}><ArrowUp size={17} strokeWidth={1.8} /></IconButton><IconButton label={`Move “${x.name}” down`} disabled={i === list.length - 1} onClick={() => prefer({ order: moved(p.order, x.id, 1) })}><ArrowDown size={17} strokeWidth={1.8} /></IconButton></li>
      ) })}</ol>
      <div className={s.foot}><Segmented label="Density of all pages" value={p.density} onChange={(density) => prefer({ density })} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} /><Button variant="quiet" disabled={!mine} onClick={back}>Back to the beginning</Button></div>
    </Dialog>
  )
}
