import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpDown, Check } from 'lucide-react'
import { useParams } from 'react-router'
import { domain, getLesson, getTerm, modules, type Block, type Lesson, type LessonSection, type LessonVisual, type Mode, type Question } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { FrameJourney } from '@/components/diagrams/FrameJourney'
import { ScrollStory } from '@/components/diagrams/ScrollStory'
import { WaveField } from '@/components/diagrams/WaveField'
import { HeaderTools } from '@/components/shell/Shell'
import { Dialog, Expand, Figure, Loading, Panel, Status, toast } from '@/components/ui/blocks'
import { Button, Segmented } from '@/components/ui/controls'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { ReadingText, RisingText } from '@/components/ui/TextMotion'
import { NotFound } from './Fallback'
import s from './lesson.module.css'

const Equation = lazy(() => import('@/components/ui/Equation'))
const PathLossChart = lazy(() => import('@/components/diagrams/PathLossChart'))
const visuals: Record<LessonVisual, () => React.JSX.Element> = { 'wave-field': WaveField }

function Quiz({ questions }: { questions: Question[] }) {
  const { answers, answer } = useStore()
  return (
    <div className={s.quiz}>
      {questions.map((q) => {
        const given = answers[q.id]
        const answered = given !== undefined
        return (
          <fieldset key={q.id}>
            <legend>{q.prompt}</legend>
            {q.options.map((option, i) => (
              <label key={option} data-state={answered && i === given ? (i === q.answer ? 'right' : 'wrong') : undefined}>
                <input type="radio" name={q.id} checked={given === i} onChange={() => answer(q.id, i)} />
                <span>{option}</span>
              </label>
            ))}
            <p className={s.why} aria-live="polite">{answered && <><strong>{given === q.answer ? 'Yes.' : 'Not quite.'}</strong> {given === q.answer ? q.why : 'Think it through again, or change your answer to see why.'}</>}</p>
          </fieldset>
        )
      })}
    </div>
  )
}

function Related({ lesson }: { lesson: Lesson }) {
  const { modules: status, setModule } = useStore()
  const module = modules.find((m) => m.lesson === lesson.id)
  const done = module && status[module.id] === 'done'
  return (
    <>
      <ul className={s.related}>{lesson.related.map((r) => <li key={r.to}><Go to={r.to}><strong>{r.label}</strong><span>{r.why}</span></Go></li>)}</ul>
      {module && (
        <div className={s.finish}>
          <Button variant={done ? 'secondary' : 'primary'} onClick={() => { setModule(module.id, done ? undefined : 'done'); toast(done ? 'Marked as not finished' : 'Marked as understood') }}>
            {done && <Check size={17} />}{done ? 'Understood' : 'Mark as understood'}
          </Button>
          <Go to="/paths?path=through-the-air" className="link">See where this sits on its path</Go>
        </div>
      )}
    </>
  )
}

function BlockView({ block, lesson }: { block: Block; lesson: Lesson }) {
  switch (block.type) {
    case 'prose': return <p className={s.prose}><Rich text={block.text} /></p>
    case 'statement': return <ReadingText className={s.statement}>{block.text}</ReadingText>
    case 'note': return <Panel title={block.title}><p><Rich text={block.text} /></p></Panel>
    case 'visual': { const Visual = visuals[block.visual]; return <div className={s.wide}><Figure caption={block.caption}><Visual /></Figure></div> }
    case 'parts': return (
      <dl className={s.parts}>{block.items.map((item) => <div key={item.name}><dt>{item.name}</dt><dd>{item.body} {item.term && <TermLink id={item.term}>{getTerm(item.term)?.name}</TermLink>}</dd></div>)}</dl>
    )
    case 'story': return <div className={s.full}><ScrollStory compact steps={block.steps}>{(step) => <FrameJourney step={step} />}</ScrollStory></div>
    case 'examples': return <div className={s.examples}>{block.items.map((item) => <div key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>)}</div>
    case 'equation': return (
      <div className={s.equation}><Suspense fallback={<Loading />}><Equation tex={block.tex} /></Suspense><dl>{block.where.map((w) => <div key={w.symbol}><dt>{w.symbol}</dt><dd>{w.meaning}</dd></div>)}</dl></div>
    )
    case 'chart': return <div className={s.wide}><Figure caption={block.caption}><Suspense fallback={<Loading label="Drawing the chart" />}><PathLossChart /></Suspense></Figure></div>
    case 'code': return <div className={s.wide}><CodeBlock {...block} /></div>
    case 'expand': return <Expand title={block.title}><p>{block.text}</p></Expand>
    case 'terms': return <dl className={s.terms}>{block.ids.map((id) => { const t = getTerm(id)!; return <div key={id}><dt>{t.name}</dt><dd>{t.definition}</dd></div> })}</dl>
    case 'quiz': return <Quiz questions={block.questions} />
    case 'related': return <Related lesson={lesson} />
  }
}

function Section({ section, lesson, mode }: { section: LessonSection; lesson: Lesson; mode: Mode }) {
  return (
    <section id={section.id} data-section={section.id} className={s.section} aria-labelledby={`${section.id}-title`}>
      <h2 id={`${section.id}-title`}>{section.title}</h2>
      <div key={mode} className={s.blocks}>{section[mode].map((block, i) => <BlockView key={i} block={block} lesson={lesson} />)}</div>
      {section.shared && <div className={s.blocks}>{section.shared.map((block, i) => <BlockView key={i} block={block} lesson={lesson} />)}</div>}
    </section>
  )
}

/** Tracks the section being read, and keeps it in place when the mode changes its length. */
function useReading(lesson: Lesson) {
  const { mode, setMode, seeSection } = useStore()
  const [current, setCurrent] = useState(lesson.sections[0].id)
  const anchor = useRef<{ id: string; top: number } | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) {
        const id = (entry.target as HTMLElement).dataset.section!
        setCurrent(id)
        seeSection(lesson.id, id)
      }
    }, { rootMargin: '-35% 0px -64% 0px' })
    document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [lesson.id, seeSection])

  const change = useCallback((next: Mode) => {
    const el = document.getElementById(current)
    anchor.current = el && { id: current, top: el.getBoundingClientRect().top }
    setMode(next)
  }, [current, setMode])

  useLayoutEffect(() => {
    const held = anchor.current
    if (!held) return
    anchor.current = null
    const box = document.getElementById(held.id)!.getBoundingClientRect()
    // Hold the heading where it was, unless the new version is too short to reach that far down.
    const top = Math.max(held.top, Math.min(0, innerHeight * 0.45 - box.height))
    scrollBy({ top: box.top - top, behavior: 'instant' })
  }, [mode])

  return { mode, change, current }
}

function Contents({ lesson, current, onPick }: { lesson: Lesson; current: string; onPick?: () => void }) {
  const seen = useStore((state) => state.lessons[lesson.id]?.seen) ?? []
  return (
    <ol className={s.contents}>
      {lesson.sections.map((section) => (
        <li key={section.id} data-seen={seen.includes(section.id)}>
          <a href={`#${section.id}`} aria-current={section.id === current ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); onPick?.(); document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' }); history.replaceState(history.state, '', `#${section.id}`) }}>{section.title}</a>
        </li>
      ))}
    </ol>
  )
}

function Page({ lesson }: { lesson: Lesson }) {
  const d = domain(lesson.domain)
  usePage(lesson.title, [{ label: d.name, to: `/explore/${d.id}` }, { label: lesson.title }], { href: `/learn/${lesson.id}`, title: lesson.title, type: 'lesson' }, d.stratum)
  const { mode, change, current } = useReading(lesson)
  const [contents, setContents] = useState(false)
  const switcher = <Segmented label="Explanation level" value={mode} onChange={change} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
  const index = lesson.sections.findIndex((x) => x.id === current)
  return (
    <article data-tone={d.stratum}>
      <HeaderTools><div className={s.headerSwitch}>{switcher}</div></HeaderTools>
      <header className={`wrap ${s.head}`}>
        <RisingText>{lesson.title}</RisingText>
        <p className="lead">{lesson.summary}</p>
        <p className={s.meta}>About {lesson.minutes} minutes{lesson.representative && <Status>Sample lesson, showing the template</Status>}</p>
      </header>
      <div className={`wrap ${s.body}`}>
        <nav className={s.rail} aria-label="In this lesson"><Contents lesson={lesson} current={current} /></nav>
        <div className={s.sections}>{lesson.sections.map((section) => <Section key={section.id} section={section} lesson={lesson} mode={mode} />)}</div>
      </div>
      <div className={s.float}>
        <button type="button" onClick={() => setContents(true)} aria-label={`Section ${index + 1} of ${lesson.sections.length}: ${lesson.sections[index].title}. Show all sections.`}><ArrowUpDown size={16} strokeWidth={1.75} /><span>{lesson.sections[index].title}</span></button>
        {switcher}
      </div>
      <Dialog title="In this lesson" open={contents} onClose={() => setContents(false)}><Contents lesson={lesson} current={current} onPick={() => setContents(false)} /></Dialog>
    </article>
  )
}

export function Component() {
  const lesson = getLesson(useParams().id!)
  return lesson ? <Page key={lesson.id} lesson={lesson} /> : <NotFound />
}
