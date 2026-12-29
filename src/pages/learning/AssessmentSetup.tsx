import { useEffect, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { chapterTitle, eligible, levelsFrom, titleOf } from '@/components/learning/question/setup'
import { newRun, MOST, type Run } from '@/components/learning/question/run'
import { domains, getTopic, levels as levelNames, lessons, subjects, topics, type DomainId, type Level } from '@/content'
import { choose, formNames, secondsFor, topicsOfScope } from '@/learning/assess'
import { hours } from '@/learning/days'
import { weakTopics, type Records } from '@/learning/progress'
import { questionsFor } from '@/learning/questions'
import { newId } from '@/learning/store'
import type { BankQuestion, QuestionForm, Scope, ScopeKind } from '@/learning/types'
import { normalise } from '@/lib/text'
import { Choice, Field } from '@/components/learning/parts'
import { Loading } from '@/components/ui/blocks'
import { Button, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './assessments.module.css'

type Kind = Exclude<ScopeKind, 'lesson'>
const kinds: { value: Kind; label: string }[] = [{ value: 'topic', label: 'Topic' }, { value: 'chapter', label: 'Chapter' }, { value: 'domain', label: 'Domain' }, { value: 'path', label: 'Path' }, { value: 'weak', label: 'Weak topics' }]
const counts = ['5', '10', '20', 'all'] as const
const forms = Object.keys(formNames) as QuestionForm[]

function TopicPicker({ picked, onPick, r }: { picked: string; onPick: (id: string) => void; r: Records }) {
  const [text, setText] = useState(''), typed = normalise(text)
  const recent = useMemo(() => [...new Set(lessons.filter((x) => r.lessons[x.id]?.seen.length).sort((a, b) => r.lessons[b.id].updated - r.lessons[a.id].updated).map((x) => x.topic))].slice(0, 6), [r.lessons])
  const found = typed ? topics.filter((t) => normalise(`${t.name} ${t.keywords.join(' ')}`).includes(typed)).sort((a, b) => Number(normalise(b.name).startsWith(typed)) - Number(normalise(a.name).startsWith(typed))).slice(0, 8) : recent.map((id) => getTopic(id)!)
  return (
    <div className={l.form}>
      <Field label="Find a topic" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Subnetting, transistors, caches" autoComplete="off" />
      {found.length > 0 ? <div className={s.found}><p className={s.small}>{typed ? 'Found' : 'Read lately'}</p><div className={l.chips}>{found.map((t) => <button key={t.id} type="button" className={`${l.chip} ${s.chip}`} aria-pressed={t.id === picked} onClick={() => onPick(t.id)}>{t.name}</button>)}</div></div> : typed && <p className={s.small}>No topic has this in its name.</p>}
    </div>
  )
}

/** Fetches the questions of a scope. `list` is undefined while they are on their way. */
function useQuestions(kind: ScopeKind, ref: string, ids: string[]) {
  const key = `${kind}:${ref}:${ids.join()}`, [got, set] = useState<{ key: string; list?: BankQuestion[]; failed?: true }>({ key: '' }), [again, retry] = useState(0)
  useEffect(() => {
    let here = true
    if (!ids.length) { set({ key, list: [] }); return }
    questionsFor(ids).then((all) => here && set({ key, list: kind === 'lesson' ? all.filter((q) => q.lesson === ref) : all }), () => here && set({ key, failed: true }))
    return () => { here = false }
  }, [key, again])
  return { list: got.key === key ? got.list : undefined, failed: got.key === key && !!got.failed, retry: () => retry((n) => n + 1) }
}

/** The choices on the left, and on the right what they add up to, with the button that begins it. */
export function Setup({ r, onStart }: { r: Records; onStart: (run: Run, questions: BankQuestion[]) => void }) {
  const [params, setParams] = useSearchParams()
  const set = (change: Record<string, string | undefined>) => setParams((now) => { const p = new URLSearchParams(now); for (const [k, v] of Object.entries(change)) if (v) p.set(k, v); else p.delete(k); return p }, { replace: true, preventScrollReset: true })
  const asked = params.get('kind') as ScopeKind | null, kind: ScopeKind = asked === 'lesson' || kinds.some((k) => k.value === asked) ? asked! : 'topic'
  const paths = r.paths.filter((p) => p.status !== 'archived'), start: Partial<Record<ScopeKind, string>> = { domain: domains[0].id, chapter: `${subjects[0].id}/${subjects[0].chapters[0].id}`, path: (paths.find((p) => p.id === r.current) ?? paths[0])?.id, weak: 'weak' }
  const ref = kind === 'weak' ? 'weak' : params.get('ref') ?? start[kind] ?? '', title = titleOf(kind, ref, r), mode = params.get('mode') === 'timed' ? 'timed' : 'practice', count = counts.find((c) => c === params.get('n')) ?? '10'
  const chosenForms = (params.get('forms') ?? '').split(',').filter((f): f is QuestionForm => forms.includes(f as QuestionForm)), weak = useMemo(() => weakTopics(r), [r])
  const ids = useMemo(() => (title ? topicsOfScope({ kind, ref }, r) : []), [kind, ref, title, r.paths, weak.join()])
  const { list, failed, retry } = useQuestions(kind, ref, ids), chosenLevels = levelsFrom(params.get('levels'), kind, r.preferences.difficulty, list ?? [])
  const fits = eligible(list ?? [], { levels: chosenLevels, forms: chosenForms, mode }), n = Math.min(count === 'all' ? MOST : Number(count), fits.length, MOST)
  const toggle = <T extends string | number>(all: T[], x: T) => (all.includes(x) ? all.filter((y) => y !== x) : [...all, x]).join(',')
  const begin = () => { const questions = choose(fits, n, r), scope: Scope = { kind, ref, title: title!.slice(0, 200) }; onStart(newRun(scope, mode, questions, Date.now(), newId(), Math.floor(Math.random() * 1e9)), questions) }
  const none = !title ? (kind === 'path' ? '' : 'Choose what the questions should be about.') : kind === 'weak' && !ids.length ? 'Your answers and cards show no weak topic at the moment. A topic counts as weak after three answers, when most of them were wrong or guessed.'
    : list && !list.length ? 'There are no questions about this yet, because no lesson about it has been written.' : list && !fits.length ? `${list.length} questions exist, and none of them fits your choices. Allow more levels or kinds.` : ''
  const seconds = [...fits].slice(0, n).reduce((a, q) => a + secondsFor(q), 0)
  return (
    <section className={s.setup} aria-labelledby="new-assessment">
      <h2 id="new-assessment" className="sr-only">A new assessment</h2>
      <div className={s.choices}>
        <div className={s.choice}><h3>What about?</h3>
          <Segmented label="What the questions are about" value={kind as Kind} options={kinds} onChange={(k) => set({ kind: k, ref: undefined })} />
          {kind === 'lesson' && title && <p>Only the lesson <strong>{title}</strong>.</p>}
          {kind === 'topic' && <TopicPicker picked={ref} onPick={(id) => set({ kind: 'topic', ref: id })} r={r} />}
          {kind === 'domain' && <Choice label="Domain" value={ref as DomainId} onValue={(v) => set({ kind, ref: v })} options={domains.map((d) => ({ value: d.id, label: d.name }))} />}
          {kind === 'chapter' && <Choice label="Chapter" value={ref} onValue={(v) => set({ kind, ref: v })} options={subjects.map((x) => ({ name: x.name, options: x.chapters.map((c) => ({ value: `${x.id}/${c.id}`, label: chapterTitle(`${x.id}/${c.id}`)! })) }))} />}
          {kind === 'path' && (paths.length ? <Choice label="Path" value={ref} onValue={(v) => set({ kind, ref: v })} options={paths.map((p) => ({ value: p.id, label: p.name }))} /> : <p className={s.small}>You have no path of your own yet. <Go to="/learning/paths" className="link">Choose one</Go>, and its questions come together here.</p>)}
          {kind === 'weak' && ids.length > 0 && <p className={s.small}>{ids.map((id) => getTopic(id)?.name).join(', ')}</p>}
        </div>
        <div className={s.choice}><h3>How many?</h3><Segmented label="Number of questions" value={count} options={counts.map((c) => ({ value: c, label: c === 'all' ? `All, up to ${MOST}` : c }))} onChange={(v) => set({ n: v })} /></div>
        <div className={s.choice}><h3>How hard?</h3><div className={l.chips}>{([1, 2, 3, 4] as Level[]).map((v) => <button key={v} type="button" className={`${l.chip} ${s.chip}`} aria-pressed={chosenLevels.includes(v)} onClick={() => set({ levels: toggle(chosenLevels, v) || undefined })}>{levelNames[v].name}</button>)}</div></div>
        <div className={s.choice}><h3>How?</h3><Segmented label="Mode" value={mode} options={[{ value: 'practice', label: 'Practice' }, { value: 'timed', label: 'Timed' }]} onChange={(v) => set({ mode: v })} />
          <p className={s.small}>{mode === 'practice' ? 'The result and its reasons follow each answer. No clock.' : 'One clock for all questions, and the results at the end. Tasks on the bench are left out.'}</p></div>
        <details className={s.kinds} open={chosenForms.length > 0}><summary>Kinds of questions: {chosenForms.length ? `${chosenForms.length} chosen` : 'every kind'}</summary>
          <div className={l.chips}>{forms.map((f) => <button key={f} type="button" className={`${l.chip} ${s.chip}`} aria-pressed={chosenForms.includes(f)} disabled={mode === 'timed' && f === 'lab'} onClick={() => set({ forms: toggle(chosenForms, f) || undefined })}>{formNames[f]}</button>)}</div>
          <p className={s.small}>Choose none for every kind.</p></details>
      </div>
      <div className={s.sum} data-ready={n > 0}>
        <p className={s.about}><b>{n || (count === 'all' ? MOST : count)}</b><span>{n === 1 ? 'question about' : 'questions about'}</span><strong>{title ?? '…'}</strong></p>
        <Button variant="primary" disabled={n === 0} onClick={begin}>{n === 0 ? 'Start' : n === 1 ? 'Start with one question' : `Start ${n} questions`}<ArrowRight size={17} strokeWidth={2} aria-hidden /></Button>
        <div role="status">{failed ? <p>The questions could not be fetched. <button type="button" className="link" onClick={retry}>Try again</button></p> : title && ids.length > 0 && !list ? <Loading label="Counting the questions" /> : none ? <p>{none}</p> : fits.length > 0 && <p>{fits.length === 1 ? 'One question fits' : `${fits.length} questions fit`}{title && kind !== 'lesson' && kind !== 'weak' ? ` in ${title}` : ''}.{mode === 'timed' && ` About ${hours(Math.max(1, seconds / 60))} on the clock.`} Those that went wrong before come first.</p>}</div>
      </div>
    </section>
  )
}
