import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { NotebookPen, Send, Square } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { domains, lessons } from '@/content'
import { builtIn } from '@/learning/catalogue'
import { useRecords } from '@/learning/records'
import { asNote, useTutor, whatIsSent } from '@/learning/tutor/chat'
import { aboutOf } from '@/learning/tutor/context'
import { getMode, modes, ready, type ModeId, type Plain, type Ready } from '@/learning/tutor/modes'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Choice } from '@/components/learning/parts'
import { Expand, toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Quiz } from './TutorQuiz'
import { Settings, who } from './TutorSettings'
import { Presence, Talk } from './TutorTalk'
import l from './learning.module.css'
import s from './tutor.module.css'

export function Component() {
  usePage('Tutor', [{ label: 'My learning', to: '/learning' }, { label: 'Tutor' }])
  const [params, setParams] = useSearchParams(), navigate = useNavigate(), records = useRecords(), saveNote = useStore((x) => x.saveNote)
  const { settings, models, turns, busy, send, stop, clear } = useTutor(), ai = settings.provider !== 'lessons'
  const href = params.get('about'), about = useMemo(() => aboutOf(href), [href]), mode = getMode(params.get('mode'))
  const given = params.get('ask')?.slice(0, 1500) ?? '', [text, setText] = useState(given), [plain, setPlain] = useState<Plain>(), input = useRef<HTMLTextAreaElement>(null), end = useRef<HTMLDivElement>(null)
  const set = (key: 'about' | 'mode', value?: string) => setParams((p) => { const n = new URLSearchParams(p); if (value) n.set(key, value); else n.delete(key); return n }, { replace: true, preventScrollReset: true })
  // A question that another page brings along waits in the box. It leaves the address, so that a reload does not bring it back.
  useEffect(() => { if (!given) return; setText(given); setParams((p) => { const n = new URLSearchParams(p); n.delete('ask'); return n }, { replace: true, preventScrollReset: true }); input.current?.focus({ preventScroll: true }); input.current?.scrollIntoView({ block: 'center' }) }, [given])
  const pages = useMemo(() => [{ value: '', label: 'Nothing in particular' }, ...(about && !about.lesson && !builtIn.some((p) => p.href === about.href) ? [{ value: about.href, label: about.title }] : []), ...domains.map((d) => ({ name: d.name, options: lessons.filter((x) => x.domain === d.id).map((x) => ({ value: `/learn/${x.id}`, label: x.title })) })).filter((g) => g.options.length), { name: 'Projects', options: builtIn.map((p) => ({ value: p.href, label: p.title })) }], [about])
  // Without a key the page would only answer with an error, so the settings stand open.
  const incomplete = (settings.provider === 'claude' && !settings.key) || (settings.provider === 'local' && !settings.localModel)
  const [open] = useState(incomplete)

  // A new question comes into sight. While an answer grows, the page stays where the reader is.
  const count = turns.length, first = useRef(count)
  useEffect(() => { if (count > first.current) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); first.current = count }, [count])
  const ask = (question: string, p?: Plain, m: ModeId = mode.id) => { if (!question.trim() || busy) return; setText(''); setPlain(undefined); void send({ question, about, mode: getMode(m), plain: p, records }) }
  const use = (r: Ready) => {
    if (!ai && r.plain === 'questions') { set('mode', 'ask'); return }
    if (r.mode) set('mode', r.mode)
    const hole = '…', filled = r.prompt.replace('{about}', about ? `“${about.title}”` : hole)
    if (!r.open && (about || !r.prompt.includes('{about}'))) { ask(filled, r.plain, r.mode); return }
    setText(filled); setPlain(r.plain)
    requestAnimationFrame(() => { const i = input.current; if (!i) return; i.focus(); const at = filled.indexOf(hole); if (!about && at >= 0) i.setSelectionRange(at, at + 1); else i.setSelectionRange(filled.length, filled.length) })
  }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(text, plain) } }
  const save = () => { const names = Object.values(models).flat(), id = saveNote({ title: `Conversation: ${turns[0].question.replace(/\s+/g, ' ').slice(0, 80)}`, kind: 'explanation', body: asNote(turns, names), tags: ['tutor'], ...(about ? { about: { href: about.href, title: about.title, type: about.lesson ? 'lesson' as const : about.work ? about.work.kind : 'topic' as const } } : {}) }); toast('Saved as a note', { label: 'Open it', run: () => navigate(`/learning/notes?note=${id}`, { viewTransition: true }) }) }
  const offers = ready.filter((r) => ai || r.plain), asks = !ai && (mode.id === 'ask' || mode.id === 'revision')

  const empty = turns.length === 0
  return (
    <div className={s.room}>
      <div className={s.main} data-empty={empty}>
        <header className={s.head}>
          {empty && !asks && <Presence size={132} />}
          <h1 className={empty && !asks ? 'sr-only' : undefined}>Tutor</h1>
          {!empty && <div className={l.actions}><Button variant="quiet" disabled={busy || !turns.some((t) => t.answer)} onClick={save}><NotebookPen size={16} strokeWidth={1.75} aria-hidden />Save as a note</Button><Button variant="quiet" onClick={() => { clear(); input.current?.focus() }}>New conversation</Button></div>}
        </header>
        {asks && <section className={s.asks}><h2>{mode.id === 'ask' ? 'The tutor asks' : 'A little revision'}</h2><Quiz kind={mode.id as 'ask' | 'revision'} about={about} records={records} /></section>}
        <section className={s.speak} aria-labelledby="tutor-ask">
          <h2 id="tutor-ask" className={empty ? (asks ? undefined : `voice ${s.question}`) : 'sr-only'}>{asks ? 'Or ask something yourself' : empty ? 'What would you like to understand?' : 'Conversation'}</h2>
          {!empty && <ol className={s.talk}>{turns.map((t, i) => <Talk key={t.id} t={t} writing={busy && i === turns.length - 1} records={records} />)}</ol>}
          <div ref={end} />
          <p className="sr-only" role="status">{busy ? 'The answer is being written.' : turns.at(-1)?.answer ? 'The answer is ready.' : ''}</p>
          <form className={s.ask} onSubmit={(e) => { e.preventDefault(); ask(text, plain) }}>
            <label className="sr-only" htmlFor="tutor-question">Your question</label>
            <textarea id="tutor-question" ref={input} rows={empty ? 3 : 2} maxLength={20000} value={text} placeholder={about ? `Something about “${about.title}”` : 'For example: why does a capacitor block direct current?'} onChange={(e) => { setText(e.target.value); if (!e.target.value.trim()) setPlain(undefined) }} onKeyDown={onKey} aria-describedby="tutor-sent" />
            <div className={s.askEnd}>
              <Choice label="About" options={pages as { value: string; label: string }[]} value={about?.href ?? ''} onValue={(v) => set('about', v)} />
              <Choice label="Way of working" options={modes.map((m) => ({ value: m.id, label: m.name }))} value={mode.id} onValue={(v) => set('mode', v)} />
              {busy ? <Button onClick={stop}><Square size={15} strokeWidth={1.75} aria-hidden />Stop</Button> : <Button type="submit" variant="primary" disabled={!text.trim()}><Send size={16} strokeWidth={1.75} aria-hidden />Ask</Button>}
            </div>
          </form>
          <p id="tutor-sent" className={s.sent}>{whatIsSent(settings)}</p>
        </section>
      </div>
      <aside className={s.aside}>
        <section><h2>Ready requests</h2><div className={s.ready}>{offers.map((r) => <button key={r.id} type="button" disabled={busy} onClick={() => use(r)}>{r.label}</button>)}</div>{!ai && <p>With an AI model connected, it can also explain in new ways, review your answers, help with faults, read code and logs, and practise interviews.</p>}</section>
        <section><h2 className="sr-only">Who answers</h2><Expand title={<span>Who answers: {who.find((w) => w.value === settings.provider)!.label}{incomplete && <span className={s.open}>, not connected yet</span>}</span>} open={open}><Settings /></Expand></section>
        <section><h2>{mode.name}</h2><p>{mode.about}</p><p>Enter sends, Shift and Enter begin a new line.{!empty && ' A conversation is forgotten when you close or reload the page. Save it as a note to keep it.'}</p><p>The lessons answer at once, without any preparation. If you like, connect an AI model that can explain in other words, look at your work and hold a conversation.</p></section>
      </aside>
    </div>
  )
}
