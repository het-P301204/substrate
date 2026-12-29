import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { lessons as allLessons } from '@/content'
import { asText, faults, forget } from '@/lib/diagnostics'
import { tables, toMarkdown } from '@/learning/backup'
import { dayOf } from '@/learning/days'
import { download } from '@/learning/keep'
import { useRecords } from '@/learning/records'
import { reportList } from '@/learning/reports'
import { removeLessons, saveLessons, update, useOffline } from '@/offline/offline'
import { toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Section } from '@/components/learning/parts'
import { failed, moment, size } from './data-words'
import s from './learning.module.css'
import d from './data.module.css'

export function ToRead() {
  const r = useRecords()
  return (
    <Section title="To read or print" id="read">
      <div className={d.stack}>
        <div className={s.actions}><Button onClick={() => download(`substrate-${dayOf()}.md`, toMarkdown(r), 'text/markdown')}>Save everything as text</Button><span className="small muted">Markdown, readable in any editor. Pictures are not in it.</span></div>
        <div><h3 className={d.small}>Reports, to print or to save as PDF</h3><ul className={d.links}>{reportList.map((x) => <li key={x.id}><Go to={`/learning/reports/${x.id}`} className="link">{x.name}</Go></li>)}</ul></div>
        <div><h3 className={d.small}>Tables for a spreadsheet, as CSV</h3>
          <ul className={d.tables}>{tables.map((t) => <li key={t.id}><button type="button" onClick={() => download(`substrate-${t.id}-${dayOf()}.csv`, `\uFEFF${t.make(r)}`, 'text/csv')}><strong><span className="sr-only">Save the table </span>{t.name}<Download size={15} strokeWidth={1.8} aria-hidden /></strong><span>{t.about}</span></button></li>)}</ul></div>
      </div>
    </Section>
  )
}

export function Offline() {
  const { online, worker, waiting, lessons, saving, all } = useOffline(), whole = !!lessons && lessons.kept === lessons.files
  const save = async () => { const n = await saveLessons(); toast(n ? `${n === 1 ? 'One file' : `${n} files`} could not be fetched. Try again when the connection is better.` : 'All lessons are saved') }
  return (
    <Section title="Without a connection" id="offline">
      <div className={d.stack}>
        <p className={d.state} role="status"><i data-on={online} aria-hidden /><span><strong>{online ? 'You are online.' : 'You are offline.'}</strong> {worker === 'none' ? 'This browser, or this way of running the app, does not keep pages for later.' : worker === 'starting' ? 'Getting ready to keep pages for later.' : 'Pages you have opened stay available without a connection.'}</span></p>
        {waiting && <div className={s.actions}><p>A new version is ready.{all ? ' Your saved lessons are fetched for it by themselves. If some are still missing, that happens as soon as you are online.' : ' Lessons that you only opened have to be opened again with it to work without a connection.'}</p><Button onClick={() => update()}>Load it</Button></div>}
        {worker !== 'none' && lessons && (
          <div className={d.save}>
            <p>{whole ? `All ${allLessons.length} lessons with their drawings are saved, ${size(lessons.bytes)}.` : `${lessons.kept} of ${lessons.files} files of the lessons are saved, ${size(lessons.keptBytes)} of ${size(lessons.bytes)}.`}</p>
            {saving && <label className={d.progress}><span>Saving, {saving.done} of {saving.total}</span><progress max={saving.total || 1} value={saving.done} /></label>}
            <div className={s.actions}>{!whole && <Button disabled={!!saving || !online} onClick={save}>Save all lessons</Button>}{lessons.kept > 0 && !saving && <Button variant="quiet" onClick={() => void removeLessons().then(() => toast('Saved lessons removed'), failed())}>Remove saved lessons</Button>}</div>
          </div>
        )}
        <div className={s.two} style={{ gap: 'var(--s5)' }}>
          <div><h3 className={d.small}>Works without a connection</h3><ul className={d.list}><li>Everything you write, plan, revise and answer. It is kept in this browser.</li><li>All lessons, once you have saved them here. New versions fetch them again by themselves.</li><li>Pages, drawings and experiments that you opened since the last new version.</li><li>The answers of the tutor from saved lessons, and a tutor that runs on this computer.</li></ul></div>
          <div><h3 className={d.small}>Needs a connection</h3><ul className={d.list}><li>Pages and lessons that you did not open and did not save.</li><li>The tutor with Claude.</li><li>Links to sources, standards and other sites.</li><li>New versions of the app.</li></ul></div>
        </div>
      </div>
    </Section>
  )
}

export function Room() {
  const [state, setState] = useState<{ used?: number; most?: number; safe?: boolean }>(), look = async () => { const e = await navigator.storage?.estimate?.().catch(() => undefined); setState({ used: e?.usage, most: e?.quota, safe: await navigator.storage?.persisted?.().catch(() => undefined) }) }
  useEffect(() => void look(), [])
  const ask = async () => { const ok = await navigator.storage.persist().catch(() => false); toast(ok ? 'The browser will keep your data' : 'The browser did not agree. It decides by itself, often after you have used the app for a while'); void look() }
  if (!state || (state.used === undefined && state.safe === undefined)) return null
  return (
    <Section title="Room in this browser" id="room">
      <div className={d.stack}>
        {state.used !== undefined && <p>About {size(state.used)} are in use{state.most ? `, of ${size(state.most)} that the browser allows` : ''}. This is an estimate of the browser, and includes saved lessons.</p>}
        {state.safe !== undefined && (state.safe ? <p>The browser has promised not to clear this data by itself when room gets short.</p> : <div className={s.actions}><Button onClick={ask}>Ask the browser to keep it</Button><span className="small muted">Otherwise it may clear the data when the device is almost full.</span></div>)}
      </div>
    </Section>
  )
}

export function Faults() {
  const [list, setList] = useState(faults)
  return (
    <Section title="If something goes wrong" id="faults">
      <div className={d.stack}>
        <p className={d.text}>{list.length ? `The app noted ${list.length === 1 ? 'one fault' : `${list.length} faults`}. The list stays in this browser. It holds the time, the page, the version and the technical message. If you report a fault, copy it and read it once before you send it.` : 'No fault has been noted. If a page ever fails, the time, the page and the technical message are listed here, and stay in this browser.'}</p>
        {list.length > 0 && <>
          <ol className={d.faults} tabIndex={0} aria-label="Faults">{list.toReversed().map((x) => <li key={`${x.at}${x.page}`}><span>{moment(x.at)}, {x.page}</span><code>{x.text}</code></li>)}</ol>
          <div className={s.actions}><Button onClick={() => void navigator.clipboard.writeText(asText(list, navigator.userAgent)).then(() => toast('List copied'), failed('The browser did not allow copying.'))}>Copy the list</Button><Button variant="quiet" onClick={() => { forget(); setList([]) }}>Clear it</Button></div>
        </>}
      </div>
    </Section>
  )
}
