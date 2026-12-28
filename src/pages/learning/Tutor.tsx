import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { BookOpen, NotebookPen, Send, Sparkles, Square } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { domains, getTopic, lessons } from '@/content'
import { builtIn } from '@/learning/catalogue'
import { cardFor } from '@/learning/cards'
import { complete, seeded } from '@/components/learning/question/mix'
import { QuestionView } from '@/components/learning/question/QuestionView'
import { Markdown } from '@/components/learning/markdown'
import { Choice, Field, Head, Section } from '@/components/learning/parts'
import { judge } from '@/learning/assess'
import type { Records } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import { asNote, labelOf, useTutor, whatIsSent, type Turn } from '@/learning/tutor/chat'
import { aboutOf, type About } from '@/learning/tutor/context'
import { getMode, modes, ready, type ModeId, type Plain, type Ready } from '@/learning/tutor/modes'
import { quiz, quizTopics } from '@/learning/tutor/quiz'
import { addressOf, DEFAULT_ADDRESS, DEFAULT_MODEL, isHere } from '@/learning/tutor/settings'
import type { ProviderId } from '@/learning/tutor/types'
import type { BankQuestion, Given } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Expand, Loading, toast } from '@/components/ui/blocks'
import { Button, Segmented, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './tutor.module.css'

const who: { value: ProviderId; label: string }[] = [{ value: 'lessons', label: 'The lessons' }, { value: 'claude', label: 'Claude' }, { value: 'local', label: 'On this computer' }]
const whoAbout: Record<ProviderId, string> = {
  lessons: 'No AI and no connection. The tutor looks for the places in the lessons that fit your question and quotes them, each with a link. It asks questions from the lessons too.',
  claude: 'An AI model from Anthropic answers, with the lesson in front of it. You need an API key of your own, and Anthropic charges your account for each answer.',
  local: 'An AI model on your own computer answers, through a program such as Ollama or LM Studio that you have installed yourself. Small models make more mistakes than large ones.',
}

/* ---- Settings ---- */
function Settings() {
  const { settings, models, checking, found, change, check } = useTutor(), list = models[settings.provider] ?? [], address = addressOf(settings.address)
  const [typed, type] = useState(settings.address), field = settings.provider === 'claude' ? 'claudeModel' : 'localModel', chosen = settings[field]
  const options = [...(chosen && !list.some((m) => m.id === chosen) ? [{ value: chosen, label: chosen === DEFAULT_MODEL ? 'Claude Opus 5.6' : chosen }] : []), ...list.map((m) => ({ value: m.id, label: m.name }))]
  const result = <p className={found && !found.ok ? l.error : 'small muted'} role="status">{checking ? 'Looking for models' : found?.text}</p>
  return (
    <div className={l.form}>
      <Segmented label="Who answers" value={settings.provider} options={who} onChange={(provider) => change({ provider })} />
      <p>{whoAbout[settings.provider]}</p>
      {settings.provider === 'claude' && <>
        <form className={l.form} onSubmit={(e) => { e.preventDefault(); void check() }}>
          <Field label="API key" type="password" autoComplete="off" spellCheck={false} maxLength={400} value={settings.key} onChange={(e) => change({ key: e.target.value.trim() })} hint={<>You make one in the <a className="link" href="https://platform.claude.com/" target="_blank" rel="noopener noreferrer">Claude Console</a>. Give it a spending limit there. It goes only to Anthropic, and never into an export of your data.</>} />
          <Switch label="Remember the key on this device" checked={settings.remember} onChange={(remember) => change({ remember })} />
          <p className="small muted">{settings.remember ? 'The key is written into the storage of this browser as plain text. Anybody who uses this browser profile can read it, and so can its extensions.' : 'The key is kept for this tab only. Reopening a closed tab can bring it back. “Remove the key” deletes it.'}</p>
          <div className={l.actions}><Button type="submit" disabled={!settings.key || checking}>Check the key</Button>{settings.key && <Button variant="quiet" onClick={() => { change({ key: '', remember: false }); toast('Key removed from this browser') }}>Remove the key</Button>}</div>
        </form>
        {result}
        <Choice label="Model" options={options} value={chosen} onValue={(v) => change({ claudeModel: v })} hint="After the key has been checked, this lists every model that is open to you. Newer models may need an account that lets Anthropic keep requests for 30 days, and Claude Opus 5.6 is one of them." />
      </>}
      {settings.provider === 'local' && <>
        <form className={l.form} onSubmit={(e) => { e.preventDefault(); if (addressOf(typed)) { change({ address: addressOf(typed)! }); void check() } }}>
          <Field label="Address of the server" type="url" value={typed} maxLength={300} onChange={(e) => { type(e.target.value); const a = addressOf(e.target.value); if (a) change({ address: a }) }} placeholder={DEFAULT_ADDRESS} error={typed && !addressOf(typed) ? 'An address begins with http:// or https://, and holds no password.' : undefined} hint="Ollama usually listens at http://localhost:11434/v1, LM Studio at http://localhost:1234/v1." />
          <div className={l.actions}><Button type="submit" disabled={!addressOf(typed) || checking}>Look for models</Button></div>
        </form>
        {address && !isHere(address) && <p className={s.warn}>This address is not on this computer. What you write leaves it{address.startsWith('http:') ? ', and without encryption' : ''}.</p>}
        {result}
        {options.length > 0 && <Choice label="Model" options={options} value={chosen || options[0].value} onValue={(v) => change({ localModel: v })} />}
        <p className="small muted">A browser asks the server for permission before a page may use it (this is called CORS). If nothing answers although the program runs, allow this page there: <code>OLLAMA_ORIGINS={location.origin}</code> for Ollama, or the switch in the server settings of LM Studio.</p>
      </>}
      {settings.provider !== 'lessons' && <>
        <Switch label="Let the model know what I have done" checked={settings.progress} onChange={(progress) => change({ progress })} />
        <p className="small muted">Titles of lessons you finished or began, weak topics and skill levels, and what you finished today or this week when you ask about that. Helpful for study plans. No name, no notes, no answers, and no titles that you wrote yourself.</p>
      </>}
    </div>
  )
}

/* ---- Questions from the lessons, for the two modes that ask ---- */
function Quiz({ kind, about, records }: { kind: 'ask' | 'revision'; about?: About; records: Records }) {
  const learn = useLearning((x) => x.learn)
  // The questions stay as they are while somebody answers, whatever else changes in the records.
  const now = useRef(records); now.current = records
  const [round, again] = useState(0), topics = useMemo(() => quizTopics(kind, now.current, about), [kind, about, round]), key = topics.join(' ')
  const [list, setList] = useState<BankQuestion[] | 'failed'>(), [at, setAt] = useState(0), [given, give] = useState<Given>(), [judged, setJudged] = useState(false), [scores, setScores] = useState<number[]>([]), [skipped, skip] = useState(false), box = useRef<HTMLDivElement>(null), said = useRef<HTMLParagraphElement>(null), seed = useMemo(() => Math.floor(seeded(round + 1, key)() * 1e6), [round, key])
  useEffect(() => { let on = true; setList(undefined); setAt(0); give(undefined); setJudged(false); skip(false); setScores([]); began.current = false; quiz(topics, now.current).then((q) => on && setList(q), () => on && setList('failed')); return () => { on = false } }, [key, round])
  // The button that was pressed goes away, so the focus moves on: to the result, and then to the next question.
  const began = useRef(false)
  useEffect(() => { if (judged) { began.current = true; said.current?.focus({ preventScroll: true }) } }, [judged])
  useEffect(() => { if (at > 0 && began.current) box.current?.focus({ preventScroll: true }) }, [at])
  if (!topics.length) return <p className="muted">Choose a lesson above, and the tutor asks you about it. Once you have read a few, it finds something by itself.</p>
  if (!list) return <Loading label="Looking for questions" />
  if (list === 'failed') return <div className={l.form}><p>The questions could not be loaded. Check your connection.</p><div><Button onClick={() => again((n) => n + 1)}>Try again</Button></div></div>
  if (!list.length) return <p className="muted">There are no questions about this yet.</p>
  const q = list[at]
  if (!q) return (
    <div className={`${l.form} ${s.end}`} ref={box} tabIndex={-1}>
      <p>That was the last one. {scores.filter((x) => x === 1).length} of {list.length} were right{scores.some((x) => x > 0 && x < 1) ? `, and ${scores.filter((x) => x > 0 && x < 1).length} partly` : ''}.</p>
      <div className={l.actions}><Button variant="primary" onClick={() => again((n) => n + 1)}>Ask me more</Button><Go className="link" to="/learning/assessments">Take an assessment that is recorded</Go></div>
    </div>
  )
  const short = q.form === 'short', compared = !short || (given?.form === 'judged' && scores[at] !== undefined)
  const score = (g: Given) => setScores((x) => { const n = [...x]; n[at] = judge(q, g); return n })
  return (
    <div className={s.quiz} ref={box} tabIndex={-1}>
      <p className="small muted">Question {at + 1} of {list.length}, about {[...new Set(topics)].map((t) => getTopic(t)!.name).join(', ')}. For practice only: nothing here is recorded.</p>
      <QuestionView key={q.id} question={q} given={given} judged={judged} seed={seed} onGiven={(g) => { give(g); if (judged) score(g) }} />
      {judged && <p ref={said} tabIndex={-1} className={s.said}>{short ? (given ? 'Compare your answer with the one above.' : 'A good answer stands above.') : !given || skipped ? 'The right answer is marked above.' : scores[at] === 1 ? 'Right. The reason stands above.' : scores[at] > 0 ? 'Partly right. The rest is marked above.' : 'Not right. The right answer and the reason stand above.'}</p>}
      <div className={l.actions}>
        {!judged && <Button variant="primary" disabled={!complete(q, given)} onClick={() => { setJudged(true); if (!short) score(given!) }}>Check</Button>}
        {!judged && <Button variant="quiet" onClick={() => { skip(true); setJudged(true); setScores((x) => { const n = [...x]; n[at] = 0; return n }) }}>Show the answer</Button>}
        {judged && <Button variant="primary" disabled={!compared} onClick={() => { setAt(at + 1); give(undefined); setJudged(false); skip(false) }}>{at + 1 < list.length ? 'Next question' : 'Finish'}</Button>}
        {judged && <Button variant="quiet" onClick={() => toast(learn([cardFor(q, true)]) ? 'Kept for revision' : 'Already in your revision')}>Keep for revision</Button>}
        {judged && short && !compared && <span className="small muted">Compare the two first.</span>}
      </div>
    </div>
  )
}

/* ---- One question and its answer ---- */
function Talk({ t, writing, records }: { t: Turn; writing: boolean; records: Records }) {
  const { models, instead } = useTutor(), a = t.answer
  return (
    <li className={s.turn}>
      <div className={s.mine}><h3 className="sr-only">You asked</h3><p>{t.question}</p>{t.about && <span className="small muted">About <Go to={t.about.href} className="link">{t.about.title}</Go></span>}</div>
      <div className={s.theirs}>
        <h3 className="sr-only">Answer</h3>
        {a && <p className={s.by} data-ai={a.provider !== 'lessons'}>{a.provider === 'lessons' ? <BookOpen size={15} strokeWidth={1.75} aria-hidden /> : <Sparkles size={15} strokeWidth={1.75} aria-hidden />}{labelOf(a, models[a.provider])}</p>}
        {a && <Markdown text={a.text} />}
        {writing && !a && <Loading label={t.sent ? 'Thinking' : 'Reading the lessons'} />}
        {t.problem && <div className={s.problem} role="alert"><p>{t.problem}</p>{!a && <Button onClick={() => void instead(t.id, records)}>Answer from the lessons</Button>}</div>}
        {a?.stopped === 'length' && <p className="small muted">The answer reached its greatest length and ends here. Ask for the rest.</p>}
        {a?.stopped === 'aborted' && <p className="small muted">You stopped the answer here.</p>}
        {!!a?.dropped && !writing && <p className="small muted">{a.dropped === 1 ? 'One link was' : `${a.dropped} links were`} taken out, because it is not known whether {a.dropped === 1 ? 'it leads' : 'they lead'} anywhere.</p>}
        {a && !writing && a.provider !== 'lessons' && t.related.length > 0 && <p className={s.related}><span>Check it in the lessons:</span> {t.related.map((x, i) => <span key={x.id}>{i > 0 && ', '}<Go to={`/learn/${x.id}`} className="link">{x.title}</Go></span>)}</p>}
      </div>
    </li>
  )
}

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

  return (
    <>
      <Head title="Tutor">Ask about anything you study here. The lessons answer at once, without any preparation. If you like, connect an AI model that can explain in other words, look at your work and hold a conversation.</Head>
      <Expand title={<span>Who answers: {who.find((w) => w.value === settings.provider)!.label}{incomplete && <span className={s.open}>, not connected yet</span>}</span>} open={open}><Settings /></Expand>
      <div className={s.about}><div className={l.fields}>
        <Choice label="About" options={pages as { value: string; label: string }[]} value={about?.href ?? ''} onValue={(v) => set('about', v)} />
        <Choice label="Way of working" options={modes.map((m) => ({ value: m.id, label: m.name }))} value={mode.id} onValue={(v) => set('mode', v)} hint={mode.about} />
      </div></div>

      {asks && <Section title={mode.id === 'ask' ? 'The tutor asks' : 'A little revision'}><Quiz kind={mode.id as 'ask' | 'revision'} about={about} records={records} /></Section>}

      <Section title={asks ? 'Or ask something yourself' : turns.length ? 'Conversation' : 'What would you like to understand?'} actions={turns.length > 0 && <><Button variant="quiet" disabled={busy || !turns.some((t) => t.answer)} onClick={save}><NotebookPen size={16} strokeWidth={1.75} aria-hidden />Save as a note</Button><Button variant="quiet" onClick={() => { clear(); input.current?.focus() }}>New conversation</Button></>}>
        {turns.length > 0 && <ol className={s.talk}>{turns.map((t, i) => <Talk key={t.id} t={t} writing={busy && i === turns.length - 1} records={records} />)}</ol>}
        <div ref={end} />
        <p className="sr-only" role="status">{busy ? 'The answer is being written.' : turns.at(-1)?.answer ? 'The answer is ready.' : ''}</p>
        <form className={s.ask} onSubmit={(e) => { e.preventDefault(); ask(text, plain) }}>
          <label className="sr-only" htmlFor="tutor-question">Your question</label>
          <textarea id="tutor-question" ref={input} rows={3} maxLength={20000} value={text} placeholder={about ? `Something about “${about.title}”` : 'For example: why does a capacitor block direct current?'} onChange={(e) => { setText(e.target.value); if (!e.target.value.trim()) setPlain(undefined) }} onKeyDown={onKey} aria-describedby="tutor-sent" />
          <div className={s.askEnd}>
            <span className="small muted">Enter sends, Shift and Enter begin a new line.</span>
            {busy ? <Button onClick={stop}><Square size={15} strokeWidth={1.75} aria-hidden />Stop</Button> : <Button type="submit" variant="primary" disabled={!text.trim()}><Send size={16} strokeWidth={1.75} aria-hidden />Ask</Button>}
          </div>
        </form>
        <p id="tutor-sent" className={s.sent}>{whatIsSent(settings)}</p>
        <div className={s.ready}>
          <h3>Ready requests</h3>
          <div className={l.chips}>{offers.map((r) => <button key={r.id} type="button" className={l.chip} disabled={busy} onClick={() => use(r)}>{r.label}</button>)}</div>
          {!ai && <p className="small muted">With an AI model connected, it can also explain in new ways, review your answers, help with faults, read code and logs, and practise interviews.</p>}
        </div>
        {turns.length > 0 && <p className="small muted">A conversation is forgotten when you close or reload the page. Save it as a note to keep it.</p>}
      </Section>
    </>
  )
}
