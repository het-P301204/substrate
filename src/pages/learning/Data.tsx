import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { lessons as allLessons } from '@/content'
import { asText, faults, forget } from '@/lib/diagnostics'
import { usePage } from '@/lib/hooks'
import { DAMAGED, useStore } from '@/lib/store'
import { useLab } from '@/labs/persistence/store'
import { useSecurity } from '@/security/store'
import { inside, LARGEST, merge, open, tables, toMarkdown, wrap, type Backup, type Data } from '@/learning/backup'
import { dayOf } from '@/learning/days'
import { clearPictures, exportPictures, importPictures, listPictures } from '@/learning/images'
import { download, dropCopy, exchange, lastCopy, nothing, now, parts, put, without, type Part } from '@/learning/keep'
import { useRecords } from '@/learning/records'
import { reportList } from '@/learning/reports'
import { removeLessons, saveLessons, update, useOffline } from '@/offline/offline'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Confirm, Field, Head, Section } from '@/components/learning/parts'
import s from './learning.module.css'
import d from './data.module.css'

const size = (bytes: number) => (bytes < 1e5 ? `${Math.max(1, Math.round(bytes / 1000))} kB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0)} MB` : `${(bytes / 1e9).toFixed(1)} GB`)
const moment = (at: number) => new Date(at).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })
/** Names of texts that the app could not read when it started. */
const damagedKeys = (): string[] | undefined => { const all = Object.keys(localStorage).filter((k) => k.startsWith(DAMAGED)); return all.length ? all : undefined }
const failed = (text = 'That did not work. Try once more.') => () => toast(text)

function Copies({ pictures, look }: { pictures: number; look: () => void }) {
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
    <Section title="Copies" id="copies">
      <div className={d.stack}>
        <p className={d.text}>A copy is one file with everything you made: progress, notes, bookmarks, paths, goals, cards, assessments, portfolio, laboratory and preferences. Keep it in a safe place, because clearing the data of the browser deletes everything here. The key of the tutor is never part of it.</p>
        <div className={s.actions}><Button variant="primary" disabled={busy} onClick={save}>Save a copy</Button>{pictures > 0 && <Switch label={pictures === 1 ? 'With one picture' : `With ${pictures} pictures`} checked={withPictures} onChange={setWith} />}</div>
        <div className={s.actions}><Button onClick={() => file.current?.click()}>Open a copy</Button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => choose(e.target.files?.[0])} /><span className="small muted">You see what is inside before anything changes.</span></div>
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
    </Section>
  )
}

function ToRead() {
  const r = useRecords()
  return (
    <Section title="To read or print" id="read">
      <div className={d.stack}>
        <div className={s.actions}><Button onClick={() => download(`substrate-${dayOf()}.md`, toMarkdown(r), 'text/markdown')}>Save everything as text</Button><span className="small muted">Markdown, readable in any editor. Pictures are not in it.</span></div>
        <div><h3 className={d.small}>Reports, to print or to save as PDF</h3><ul className={d.links}>{reportList.map((x) => <li key={x.id}><Go to={`/learning/reports/${x.id}`} className="link">{x.name}</Go></li>)}</ul></div>
        <div><h3 className={d.small}>Tables for a spreadsheet, as CSV</h3>
          <ul className={s.rows}>{tables.map((t) => <li key={t.id} className={s.row}><div><strong>{t.name}</strong><span>{t.about}</span></div><Button aria-label={`Save the table ${t.name}`} onClick={() => download(`substrate-${t.id}-${dayOf()}.csv`, `\uFEFF${t.make(r)}`, 'text/csv')}>Save</Button></li>)}</ul></div>
      </div>
    </Section>
  )
}

function Offline() {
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
        <div className={s.two}>
          <div><h3 className={d.small}>Works without a connection</h3><ul className={d.list}><li>Everything you write, plan, revise and answer. It is kept in this browser.</li><li>All lessons, once you have saved them here. New versions fetch them again by themselves.</li><li>Pages, drawings and experiments that you opened since the last new version.</li><li>The answers of the tutor from saved lessons, and a tutor that runs on this computer.</li></ul></div>
          <div><h3 className={d.small}>Needs a connection</h3><ul className={d.list}><li>Pages and lessons that you did not open and did not save.</li><li>The tutor with Claude.</li><li>Links to sources, standards and other sites.</li><li>New versions of the app.</li></ul></div>
        </div>
      </div>
    </Section>
  )
}

function Room() {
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

function Faults() {
  const [list, setList] = useState(faults)
  return (
    <Section title="If something goes wrong" id="faults">
      <div className={d.stack}>
        <p className={d.text}>{list.length ? `The app noted ${list.length === 1 ? 'one fault' : `${list.length} faults`}. The list stays in this browser. It holds the time, the page, the version and the technical message. If you report a fault, copy it and read it once before you send it.` : 'No fault has been noted. If a page ever fails, the time, the page and the technical message are listed here, and stay in this browser.'}</p>
        {list.length > 0 && <>
          <ol className={d.faults}>{list.toReversed().map((x) => <li key={`${x.at}${x.page}`}><span>{moment(x.at)}, {x.page}</span><code>{x.text}</code></li>)}</ol>
          <div className={s.actions}><Button onClick={() => void navigator.clipboard.writeText(asText(list, navigator.userAgent)).then(() => toast('List copied'), failed('The browser did not allow copying.'))}>Copy the list</Button><Button variant="quiet" onClick={() => { forget(); setList([]) }}>Clear it</Button></div>
        </>}
      </div>
    </Section>
  )
}

type Target = Part | 'pictures' | 'tutor' | 'all'
const forgetTutor = async () => { const [{ useTutor }, { defaults, TUTOR }] = await Promise.all([import('@/learning/tutor/chat'), import('@/learning/tutor/settings')]); useTutor.getState().clear(); useTutor.getState().change(defaults); localStorage.removeItem(TUTOR); sessionStorage.removeItem(TUTOR) }
function Delete({ pictures, look }: { pictures: number; look: () => void }) {
  const r = useRecords(), lab = useLab((x) => x.saves), kept = useSecurity(), marks = useStore((x) => x.bookmarks), seen = useStore((x) => x.history), data = useMemo(now, [r, lab, kept, marks, seen])
  const [target, setTarget] = useState<Target>(), [word, setWord] = useState(''), [last, setLast] = useState(false)
  useEffect(() => { if (target) void lastCopy().then((x) => setLast(!!x)) }, [target])
  const close = () => { setTarget(undefined); setWord('') }
  const go = async () => {
    try {
      if (target === 'pictures') { await clearPictures(); look(); toast('Pictures deleted') }
      else if (target === 'tutor') { await forgetTutor(); toast('The tutor forgot its settings') }
      else if (target === 'all') {
        const { remember } = await import('@/components/learning/question/run')
        const pictures = await clearPictures().then(() => true, () => false)
        await forgetTutor(); await dropCopy(); remember(); forget(); localStorage.removeItem('substrate-reminded'); sessionStorage.removeItem('substrate-draft'); damagedKeys()?.forEach((k) => localStorage.removeItem(k))
        const ok = put(nothing(now())); look(); close()
        toast(ok && pictures ? 'Everything is deleted' : ok ? 'Everything is deleted except the pictures. The browser gave no access to them' : 'The browser did not let the app write. Your data is still there')
      } else if (target) { const before = now(), back = () => { if (!put(before)) toast('That did not fit any more') }; if (put(without(before, target))) toast(`${parts[target].name} deleted`, { label: 'Undo', run: back }); else failed()() }
    } catch { failed()() }
  }
  const rows = (Object.keys(parts) as Part[]).map((id) => ({ id: id as Target, name: parts[id].name, what: parts[id].what, n: parts[id].count(data) }))
  const sure = target && target !== 'all' ? (target === 'pictures' ? { name: 'pictures', what: 'Pictures leave your notes and your portfolio. This cannot be undone.' } : target === 'tutor' ? { name: 'settings of the tutor', what: 'The key, the address, the chosen model and the conversation. You can enter them again.' } : { name: parts[target].name.toLowerCase(), what: `${parts[target].what} You can undo this for a few seconds.` }) : undefined
  return (
    <Section title="Delete" id="delete">
      <p className={d.text}>Save a copy first if you are not certain.</p>
      <ul className={`${s.rows} ${d.gap}`}>
        {[...rows, { id: 'pictures' as Target, name: 'Pictures', what: 'All pictures of notes and projects.', n: pictures }].map((x) => <li key={x.id} className={s.row}><div><strong>{x.name}</strong><span>{x.what}</span></div>{x.n ? <Button aria-label={`Delete ${x.name.toLowerCase()}`} onClick={() => setTarget(x.id)}>Delete</Button> : <span>Nothing there</span>}</li>)}
        <li className={s.row}><div><strong>Settings of the tutor</strong><span>The provider, the key and the conversation.</span></div><Button aria-label="Delete the settings of the tutor" onClick={() => setTarget('tutor')}>Delete</Button></li>
        <li className={s.row}><div><strong>Everything</strong><span>All of the above, together with your preferences. The theme stays, and so do lessons saved for offline use.</span></div><Button aria-label="Delete everything" onClick={() => setTarget('all')}>Delete</Button></li>
      </ul>
      <Confirm title={`Delete ${sure?.name ?? ''}`} open={!!sure} action="Delete" onClose={close} onYes={go}><p>{sure?.what}</p>{last && <p className="muted small">The state from before the last opened copy is still kept, and may hold some of it. “Delete everything” removes that too.</p>}</Confirm>
      <EverythingDialog open={target === 'all'} word={word} onWord={setWord} onClose={close} onYes={go} />
    </Section>
  )
}
function EverythingDialog({ open: on, word, onWord, onClose, onYes }: { open: boolean; word: string; onWord: (x: string) => void; onClose: () => void; onYes: () => void }) {
  const right = word.trim().toLowerCase() === 'delete'
  return <Dialog title="Delete everything" open={on} onClose={onClose}><form className={s.form} onSubmit={(e) => { e.preventDefault(); if (right) onYes() }}><p>Everything you made in this app leaves this browser, and cannot be brought back without a copy.</p><Field label="Type the word delete to go on" value={word} onChange={(e) => onWord(e.target.value)} autoComplete="off" autoCapitalize="none" /><div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary" disabled={!right}>Delete everything</Button></div></form></Dialog>
}

export function Component() {
  usePage('Your data', [{ label: 'My learning', to: '/learning' }, { label: 'Your data' }])
  const [pictures, setPictures] = useState(0), look = () => void listPictures().then((l) => setPictures(l.length), () => setPictures(0))
  useEffect(look, [])
  return (
    <>
      <Head title="Your data">Everything you do here stays in this browser, on this device. There is no account, and nobody else can see it. One thing can leave it: what you ask the tutor, and only after you have chosen a provider for it. Another device begins empty, and a copy brings your work there.</Head>
      <Copies pictures={pictures} look={look} />
      <ToRead />
      <Offline />
      <Room />
      <Faults />
      <Delete pictures={pictures} look={look} />
    </>
  )
}
