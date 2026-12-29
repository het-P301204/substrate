import { useMemo, useRef, type RefObject } from 'react'
import { FlaskConical, MessageCircleQuestion, NotebookPen, Waypoints } from 'lucide-react'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { getTerm, type Lesson, type LessonSection } from '@/content'
import { experimentHref, experiments } from '@/labs/experiments'
import { useNoting, useStore } from '@/lib/store'
import { visualizationHref, visualsFor } from '@/visualizations'
import { Go } from '@/components/ui/Go'
import { TermLink } from '@/components/ui/Prose'
import s from '@/pages/lesson.module.css'

/** How far one has read, as a line along the upper edge. */
export function ReadingLine({ of }: { of: RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({ target: of, offset: ['start start', 'end end'] }), x = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 })
  return <motion.i className={s.line} style={{ scaleX: x }} aria-hidden />
}

/** Walks along beside the text: the words of the section one is reading, what can be tried, and what one wants to keep. */
export function Companion({ lesson, topic, section }: { lesson: Lesson; topic: string; section: LessonSection }) {
  const note = useNoting((x) => x.show), notes = useStore((x) => x.notes), mine = notes.filter((n) => n.about?.href === `/learn/${lesson.id}`), seen = useRef(new Map<string, string[]>())
  const words = useMemo(() => {
    const known = seen.current.get(section.id); if (known) return known
    const text = JSON.stringify(section.id === 'intro' ? lesson.intro : section.blocks), list = [...new Set([...text.matchAll(/\[\[([a-z0-9-]+)/g)].map((m) => m[1]))].filter((id) => getTerm(id)).slice(0, 8)
    seen.current.set(section.id, list); return list
  }, [lesson, section])
  const drawing = visualsFor(lesson.id)[0], experiment = experiments.find((e) => e.topics.includes(topic))
  return (
    <aside className={s.companion} aria-label="Beside the text">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={section.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {words.length > 0 && <><h2>Words in this part</h2><ul className={s.words}>{words.map((id) => <li key={id}><TermLink id={id} /></li>)}</ul></>}
        </motion.div>
      </AnimatePresence>
      <h2>At hand</h2>
      <ul className={s.hand}>
        {drawing && <li><Go to={visualizationHref(drawing)}><Waypoints size={16} strokeWidth={1.7} aria-hidden />{drawing.title}</Go></li>}
        {experiment && <li><Go to={experimentHref(experiment)}><FlaskConical size={16} strokeWidth={1.7} aria-hidden />{experiment.title}</Go></li>}
        <li><Go to={`/learning/tutor?about=/learn/${lesson.id}`}><MessageCircleQuestion size={16} strokeWidth={1.7} aria-hidden />Ask the tutor</Go></li>
        <li><button type="button" onClick={note}><NotebookPen size={16} strokeWidth={1.7} aria-hidden />Write a note</button></li>
      </ul>
      {mine.length > 0 && <Go to={`/learning/notes?note=${mine[0].id}`} className={s.mine}>{(mine[0].title || mine[0].body).slice(0, 90)}</Go>}
    </aside>
  )
}
