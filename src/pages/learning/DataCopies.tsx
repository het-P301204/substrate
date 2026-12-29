import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { inside, LARGEST, merge, open, wrap, type Backup, type Data } from '@/learning/backup'
import { dayOf } from '@/learning/days'
import { exportPictures, importPictures } from '@/learning/images'
import { download, dropCopy, exchange, lastCopy, now } from '@/learning/keep'
import { toast } from '@/components/ui/blocks'
import { Button, Switch } from '@/components/ui/controls'
import { Confirm } from '@/components/learning/parts'
import { damagedKeys, failed, moment } from './data-words'
import s from './learning.module.css'
import d from './data.module.css'

/** Everything in one file, out of this browser and into another one. */
export function Copies({ pictures, look }: { pictures: number; look: () => void }) {
  const [left, setLeft] = useState<{ name: string; n: number }[]>([]), [asking, setAsking] = useState(false), [withPictures, setWith] = useState(true), [busy, setBusy] = useState(false), [found, setFound] = useState<Backup>(), [problem, setProblem] = useState<string>(), [last, setLast] = useState<Backup>(), [way, setWay] = useState<'merge' | 'replace'>('merge')
  const [damaged, setDamaged] = useState(damagedKeys)
  const file = useRef<HTMLInputElement>(null), result = useRef<HTMLDivElement>(null), group = useId()
  const again = () => void lastCopy().then(setLast)
  useEffect(again, [])
  useEffect(() => { if (found) result.current?.focus() }, [found])
  const save = async () => {
    setBusy(true)
    try { const data = now(); if (withPictures && pictures) data.pictures = await exportPictures(); const text = JSON.stringify(wrap(data)); if (text.length > LARGEST) { toast('With its pictures the copy is too large to be opened again. Save it without them.'); return } download(`substrate-copy-${dayOf()}.json`, text, 'application/json'); toast('Copy saved') }
    catch { failed('The pictures could not be read. Save the copy without them.')() } finally { setBusy(false) }
  }
  const choose = async (f?: File) => {
    setFound(undefined); setProblem(undefined); if (!f) return
    if (f.size > LARGEST * 1.1) { setProblem('The file is larger than any copy this app makes.'); return }
    try { const x = open(await f.text()); if (x.ok) { setFound(x.backup); setLeft(x.left); setWay('merge') } else setProblem(x.why) } catch { setProblem('The file could not be read.') }
    finally { if (file.current) file.current.value = '' }
  }
  const full = 'It does not fit into this browser, so nothing was changed. Make room first, for example by deleting pictures or old assessments.'
  /** Goes over to other data. Everything is written before it says so. */
  const change = async (data: Data, done: string) => { const { ok, before } = await exchange(data); again(); if (ok) toast(done, { label: 'Undo', run: () => void exchange(before).then((x) => { again(); toast(x.ok ? 'Back to how it was' : full) }) }); return ok }
  const add = async () => {
    if (!found) return
    setBusy(true); setProblem(undefined)
    try {
      const { pictures: extra, ...data } = found.data
      if (!(await change(way === 'merge' ? merge(now(), data) : data, way === 'merge' ? 'The copy was added' : 'The copy took the place of what was here'))) { setProblem(full); return }
      setFound(undefined)
      const n = extra?.length ? await importPictures(extra).catch(() => ({ added: 0, there: 0, broken: extra.length })) : undefined; look()
      if (n?.broken) setProblem(`Everything else is here, but ${n.broken === 1 ? 'one picture' : `${n.broken} pictures`} could not be used. They were damaged, or there is no room for them.`)
    } catch { setProblem('That did not work, and nothing was changed. Try once more.') } finally { setBusy(false) }
  }
  const here = useMemo(() => found && inside(now()), [found])
  return (
    <section className={d.copies} id="copies">
      <div className={d.make}>
        <h2>Save a copy</h2>
        <p>One file with everything you made: progress, notes, bookmarks, paths, goals, cards, assessments, portfolio, laboratory and preferences. Keep it in a safe place, because clearing the data of the browser deletes everything here. The key of the tutor is never part of it.</p>
        <div className={s.actions}><Button variant="primary" disabled={busy} onClick={save}>Save a copy</Button>{pictures > 0 && <Switch label={pictures === 1 ? 'With one picture' : `With ${pictures} pictures`} checked={withPictures} onChange={setWith} />}</div>
      </div>
      <div className={d.take}>
        <h2>Open a copy</h2>
        <p>Another device begins empty, and a copy brings your work there. You see what is inside before anything changes.</p>
        <div className={s.actions}><Button onClick={() => file.current?.click()}>Choose the file</Button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => choose(e.target.files?.[0])} /></div>
      </div>
      <div className={d.after}>
        {problem && <p className={s.error} role="alert">{problem}</p>}
        {found && here && (
          <div className={d.found} ref={result} tabIndex={-1} aria-label="What the copy holds">
            <h3>{found.made ? `A copy from ${moment(found.made)}` : 'A copy without a date'}</h3>
            <table><thead><tr><th scope="col">What</th><th scope="col">In the copy</th><th scope="col">Here now</th></tr></thead>
              <tbody>{inside(found.data).map((x, i) => ({ ...x, now: x.name === 'Pictures' ? pictures : here[i].n })).filter((x) => x.n || x.now).map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td>{x.n}</td><td>{x.now}</td></tr>)}</tbody></table>
            {left.length > 0 && <p>Some entries of the file are damaged or too long, and will be left out: {left.map((x) => `${x.n} ${x.name}`).join(', ')}. The file itself stays as it is.</p>}
            <fieldset className={d.ways}><legend className="sr-only">What to do with it</legend>
              <label><input type="radio" name={group} checked={way === 'merge'} onChange={() => setWay('merge')} /><span><strong>Add it to what is here</strong><small>Nothing is lost. What is finished on one side counts as finished. Of two versions of a note, a card or a bench the newer one stays, and otherwise what is here. Your preferences do not change.</small></span></label>
              <label><input type="radio" name={group} checked={way === 'replace'} onChange={() => setWay('replace')} /><span><strong>Replace what is here</strong><small>Everything becomes as it was in the copy, preferences included. Pictures that are here stay. The state of now is kept, so that you can go back.</small></span></label>
            </fieldset>
            <div className={s.formEnd}><Button variant="quiet" onClick={() => setFound(undefined)}>Cancel</Button><Button variant="primary" disabled={busy} onClick={add}>{way === 'merge' ? 'Add it' : 'Replace'}</Button></div>
          </div>
        )}
        {last && <div className={d.last}><p>You can go back to the state of {moment(last.made)}. The state of now is kept in its place, so you can change your mind.</p><div className={s.actions}><Button disabled={busy} onClick={() => setAsking(true)}>Go back to it</Button><Button variant="quiet" disabled={busy} onClick={() => { void dropCopy(); setLast(undefined) }}>Forget it</Button></div>
          <Confirm title="Go back to an earlier state" open={asking} action="Go back" onClose={() => setAsking(false)} onYes={() => { setBusy(true); setProblem(undefined); change(last.data, `Back to the state of ${moment(last.made)}`).then((ok) => { if (!ok) setProblem(full) }, failed()).finally(() => setBusy(false)) }}><p>Everything becomes as it was on {moment(last.made)}. What you did since then leaves these pages. It is kept as a copy, and you can come back to it here.</p></Confirm></div>}
        {damaged && <div className={d.last}><p>Earlier data could not be read any more. It is still here as it was. Save it as a file before you remove it.</p><div className={s.actions}><Button onClick={() => damaged.forEach((k) => download(`${k}.txt`, localStorage.getItem(k) ?? '', 'text/plain'))}>Save it as a file</Button><Button variant="quiet" onClick={() => { damaged.forEach((k) => localStorage.removeItem(k)); setDamaged(undefined) }}>Remove it</Button></div></div>}
      </div>
    </section>
  )
}
