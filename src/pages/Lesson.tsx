import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpDown, Check as Tick, NotebookPen } from 'lucide-react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, domain, getLesson, lessons, lessonsIn, levels, loadLesson, sectionsOf, shortFormsIn, topic, topicHref, unlocks, type Lesson, type LessonSection, type LessonSummary, type Mode, type Topic } from '@/content'
import { usePage, useTokens } from '@/lib/hooks'
import { useNoting, useStore } from '@/lib/store'
import { LessonRecord } from '@/components/learning/LessonRecord'
import { NextStep } from '@/components/learning/NextStep'
import { cardsOf } from '@/learning/cards'
import { useLearning } from '@/learning/store'
import { Connected } from '@/components/connected/Connected'
import { Blocks } from '@/components/lesson/Blocks'
import { Check } from '@/components/lesson/Check'
import { Companion, ReadingLine } from '@/components/lesson/Companion'
import { Contents, useReading } from '@/components/lesson/Reading'
import { References } from '@/components/lesson/References'
import { LessonVisuals } from '@/visualizations/engine/Embed'
import { HeaderTools } from '@/components/shell/Shell'
import { Dialog, Expand, Meter, toast } from '@/components/ui/blocks'
import { Button, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import { DomainArt } from '@/illustrations/DomainArt'
import ClickSpark from '@/reactbits/ClickSpark/ClickSpark'
import { NotFound } from './Fallback'
import s from './lesson.module.css'

/** The text of a lesson is fetched before the page opens. */
export const loader = ({ params }: LoaderFunctionArgs) => loadLesson(params.id!)

const questions = { what: 'What is it?', why: 'Why does it exist?', problem: 'What problem does it solve?', where: 'Where is it used?', engineer: 'Why should an engineer understand it?' }

function Intro({ intro }: { intro: Lesson['intro'] }) {
  return <dl className={s.intro}>{(Object.keys(questions) as (keyof typeof questions)[]).map((k) => <div key={k}><dt>{questions[k]}</dt><dd><Rich text={intro[k]} /></dd></div>)}</dl>
}

/** A topic you can go to, by way of its lesson when one is written. */
function TopicLink({ t, why }: { t: Topic; why?: string }) {
  const lesson = lessonsIn(t.id)[0]
  return <li data-tone={domain(t.domain).stratum}><Go to={lesson ? `/learn/${lesson.id}` : topicHref(t)}><strong>{lesson?.title ?? t.name}</strong><span>{why ? `because ${why}` : t.summary}{!lesson && ' (Planned, with an outline to read)'}</span></Go></li>
}

function Next({ lesson, summary }: { lesson: Lesson; summary: LessonSummary }) {
  const t = topic(summary.topic)
  const { lessons: progress, finishLesson, notes } = useStore()
  const note = useNoting((x) => x.show), ink = useTokens(['violet', 'cyan', 'mint'])
  const done = !!progress[lesson.id]?.done
  const at = lessons.indexOf(summary)
  const before = lessons[at - 1], after = lessons[at + 1]
  const mine = notes.filter((n) => n.about?.href === `/learn/${lesson.id}`)
  const opens = unlocks(t.id)
  const forms = useMemo(() => shortFormsIn(JSON.stringify(lesson)).filter((f) => abbreviations[f]), [lesson])
  return (
    <div className={s.next}>
      <div className={s.finish}>
        <ClickSpark sparkColor={[ink.violet, ink.cyan, ink.mint]} sparkCount={12} sparkRadius={34} disabled={done} className={s.spark}><Button variant={done ? 'secondary' : 'primary'} onClick={() => { finishLesson(lesson.id, t.id, !done); const { preferences, learn } = useLearning.getState(), added = !done && preferences.revision.auto ? learn(cardsOf(lesson, t.id)) : 0; toast(done ? 'Marked as unfinished' : added ? `Lesson finished. ${added} ${added === 1 ? 'card' : 'cards'} added to your revision` : 'Lesson finished') }}>
          {done && <Tick size={17} />}{done ? 'Lesson finished' : 'Finish this lesson'}
        </Button></ClickSpark>
        <Button variant="quiet" onClick={note}><NotebookPen size={17} strokeWidth={1.75} />Write a note</Button>
        {mine.length > 0 && <Go to={`/learning/notes?note=${mine[0].id}`} className="link small">{mine.length === 1 ? 'Your note on this lesson' : `Your ${mine.length} notes on this lesson`}</Go>}
      </div>
      {done && <NextStep not={lesson.id} />}
      <LessonRecord id={lesson.id} topic={t.id} />
      <Connected chosen={lesson.related} topics={[t.id]} lesson={lesson.id} self={`/learn/${lesson.id}`} />
      <div className={s.topics}>
        {t.prerequisites.length > 0 && <div><h3>This built on</h3><ul>{t.prerequisites.map((p) => <TopicLink key={p.topic} t={topic(p.topic)} why={p.why} />)}</ul></div>}
        {opens.length > 0 && <div><h3>It opens up</h3><ul>{opens.slice(0, 4).map((x) => <TopicLink key={x.id} t={x} />)}</ul></div>}
      </div>
      <p><Go to={topicHref(t)} className="link">See everything planned for {t.name}</Go></p>
      {forms.length > 0 && <Expand title="Short forms used in this lesson"><dl className={s.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}
      <Expand title="Sources"><References list={lesson.references} /></Expand>
      <nav className={s.turn} aria-label="Previous and next lesson">
        {before && <Go to={`/learn/${before.id}`} data-tone={domain(before.domain).stratum}><span><ArrowLeft size={16} strokeWidth={1.75} />Previous lesson</span><strong>{before.title}</strong></Go>}
        {after && <Go to={`/learn/${after.id}`} data-tone={domain(after.domain).stratum}><span>Next lesson<ArrowRight size={16} strokeWidth={1.75} /></span><strong>{after.title}</strong></Go>}
      </nav>
    </div>
  )
}

/** Parts to look at stand on a ground of their own and use the whole width. Parts to read keep to the measure. */
function Section({ n, section, lesson, summary, mode }: { n: number; section: LessonSection; lesson: Lesson; summary: LessonSummary; mode: Mode }) {
  return (
    <section id={section.id} data-section={section.id} className={s.section} aria-labelledby={`${section.id}-title`}>
      <span className={s.number} aria-hidden>{String(n).padStart(2, '0')}</span>
      <h2 id={`${section.id}-title`}>{section.title}</h2>
      {section.id === 'intro' ? <Intro intro={lesson.intro} />
        : section.id === 'visual' ? <LessonVisuals lesson={lesson.id} />
        : section.id === 'takeaways' ? <ul className={s.takeaways}>{lesson.takeaways.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
          : section.id === 'check' ? <Check lesson={lesson.id} topic={summary.topic} questions={lesson.check.questions} />
            : section.id === 'next' ? <Next lesson={lesson} summary={summary} />
              : <Blocks blocks={section.blocks} mode={mode} />}
    </section>
  )
}

function Page({ lesson, summary }: { lesson: Lesson; summary: LessonSummary }) {
  const d = domain(summary.domain)
  const t = topic(summary.topic)
  const sections = useMemo(() => sectionsOf(lesson), [lesson])
  usePage(summary.title, [{ label: d.name, to: `/learn/${d.id}` }, { label: t.name, to: topicHref(t) }, { label: summary.title }], { href: `/learn/${lesson.id}`, title: summary.title, type: 'lesson' }, d.stratum)
  const seeSection = useStore((state) => state.seeSection)
  const { mode, change, current } = useReading(sections, useCallback((section) => seeSection(lesson.id, section), [seeSection, lesson.id]))
  const progress = useStore((state) => state.lessons[lesson.id])
  const [contents, setContents] = useState(false), text = useRef<HTMLDivElement>(null)
  const switcher = <Segmented label="Explanation level" value={mode} onChange={change} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
  const index = sections.findIndex((x) => x.id === current)
  const seen = sections.filter((x) => progress?.seen.includes(x.id)).length
  const left = Math.max(1, Math.round(summary.minutes * (1 - seen / sections.length)))
  const meter = <div className={s.progress}><Meter label="Sections read" steps={sections.map((x) => (progress?.seen.includes(x.id) ? 'done' : 'todo'))} /><span>{progress?.done ? 'Finished' : seen === sections.length ? 'All read' : `About ${left} min left`}</span></div>
  return (
    <article data-tone={d.stratum}>
      <ReadingLine of={text} />
      <HeaderTools><div className={s.headerSwitch}>{switcher}</div></HeaderTools>
      <header className={s.head}>
        <div className="wrap">
          <div>
            <RisingText>{summary.title}</RisingText>
            <p>{summary.summary}</p>
            <dl className={s.facts}>
              <div><dt>Reading</dt><dd>{summary.minutes} min</dd></div>
              <div><dt>Level</dt><dd>{levels[t.level].name}</dd></div>
              {t.prerequisites.length > 0 && <div><dt>Helps to know</dt><dd>{t.prerequisites.map((p, i) => { const other = topic(p.topic), first = lessonsIn(other.id)[0]; return <span key={p.topic}>{i > 0 && ', '}<Go className="link" to={first ? `/learn/${first.id}` : topicHref(other)}>{other.name}</Go></span> })}</dd></div>}
            </dl>
          </div>
          <DomainArt id={d.id} />
        </div>
      </header>
      <div className={`wrap ${s.body}`}>
        <nav className={s.rail} aria-label="In this lesson">{meter}<Contents sections={sections} seen={progress?.seen} current={current} /></nav>
        <div ref={text} className={s.sections}>{sections.map((section, i) => <Section key={section.id} n={i + 1} section={section} lesson={lesson} summary={summary} mode={mode} />)}</div>
        <Companion lesson={lesson} topic={t.id} section={sections[index] ?? sections[0]} />
      </div>
      <div className={s.float} data-glass="floating">
        <button type="button" onClick={() => setContents(true)} aria-label={`Section ${index + 1} of ${sections.length}: ${sections[index].title}. Show all sections.`}><ArrowUpDown size={16} strokeWidth={1.75} /><span>{sections[index].title}</span></button>
        {switcher}
      </div>
      <Dialog title="In this lesson" open={contents} onClose={() => setContents(false)}>{meter}<Contents sections={sections} seen={progress?.seen} current={current} onPick={() => setContents(false)} /></Dialog>
    </article>
  )
}

export function Component() {
  const lesson = useLoaderData<typeof loader>()
  const summary = lesson && getLesson(lesson.id)
  return summary ? <Page key={lesson.id} lesson={lesson} summary={summary} /> : <NotFound />
}
