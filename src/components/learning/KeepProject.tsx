import { useState } from 'react'
import { BriefcaseBusiness, Check } from 'lucide-react'
import { getBuiltIn } from '@/learning/catalogue'
import { nameOf } from '@/learning/days'
import { entryFrom, entryHref, finish, portfolioStates } from '@/learning/portfolio'
import { useLearning } from '@/learning/store'
import { Area } from './parts'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './keep.module.css'

/** On the page of a project with a guide: puts it into the portfolio, and marks it as finished. Whether it is finished is kept in that entry and nowhere else. */
export function KeepProject({ id }: { id: string }) {
  const entry = useLearning((x) => x.portfolio.find((p) => p.project === id)), put = useLearning((x) => x.put), drop = useLearning((x) => x.drop), [asking, setAsking] = useState(false), [result, setResult] = useState(''), b = getBuiltIn(id)
  if (!b) return null
  const add = () => { const e = entryFrom(b); put('portfolio', e); toast('Added to your portfolio', { label: 'Undo', run: () => { drop('portfolio', e.id) } }) }
  const close = () => { setAsking(false); setResult('') }
  const done = () => { const old = entry, e = finish(entry ?? entryFrom(b), result.slice(0, 4000)); if (e.results.length > 40000) { toast('The results of this entry are full. Shorten them in the portfolio first.'); return } put('portfolio', e); close(); toast('Project finished', { label: 'Undo', run: () => { if (old) put('portfolio', old); else drop('portfolio', e.id) } }) }
  const reopen = () => { if (!entry) return; put('portfolio', { ...entry, status: 'building', finished: undefined }); toast('Open again', { label: 'Undo', run: () => put('portfolio', entry) }) }
  return (
    <div className={s.keep}>
      {entry && <p><Check size={16} strokeWidth={2} aria-hidden /><span><Go className="link" to={entryHref(entry.id)}>In your portfolio</Go>, {entry.status === 'done' ? `finished${entry.finished ? ` on ${nameOf(entry.finished, { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}` : portfolioStates[entry.status].toLowerCase()}</span></p>}
      <div>
        {!entry && <Button onClick={add}><BriefcaseBusiness size={16} strokeWidth={1.75} />Add to my portfolio</Button>}
        {entry?.status === 'done' ? <Button variant="quiet" onClick={reopen}>Not finished after all</Button> : <Button variant={entry ? 'secondary' : 'quiet'} onClick={() => setAsking(true)}>Mark as finished</Button>}
        <ButtonLink variant="quiet" to={`/learning/tutor?about=${b.href}`}>Ask the tutor</ButtonLink>
      </div>
      <Dialog title={`Finish “${b.title}”`} open={asking} onClose={close}>
        <Area label="What came of it? One or two sentences." hint="They go into your portfolio. You can leave this empty. A project counts as proof of a skill once it shows something: a few words, a picture or a link." value={result} maxLength={4000} onChange={(e) => setResult(e.target.value)} />
        <div className={s.end}><Button variant="quiet" onClick={close}>Cancel</Button><Button variant="primary" onClick={done}>Mark as finished</Button></div>
      </Dialog>
    </div>
  )
}
