import { Suspense } from 'react'
import { BookOpen, Sparkles } from 'lucide-react'
import type { Records } from '@/learning/progress'
import { labelOf, useTutor, type Turn } from '@/learning/tutor/chat'
import { useReducedMotion, useSettled, useTokens } from '@/lib/hooks'
import { hasWebGL } from '@/components/diagrams/Stage3D'
import { Markdown } from '@/components/learning/markdown'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { optional } from '@/components/stage/optional'
import s from './tutor.module.css'

const Orb = optional(() => import('@/reactbits/Orb/Orb'))
/** Orb of React Bits stands for the tutor: calm while it listens, faster while it thinks. Without WebGL or movement a still disc takes its place. */
export function Presence({ size, busy }: { size: number; busy?: boolean }) {
  const still = useReducedMotion(), settled = useSettled(), c = useTokens(['violet', 'cyan', 'mint'])
  return <span className={s.orb} style={{ width: size, height: size }} aria-hidden>{!still && settled && hasWebGL() && <Suspense><Orb colors={[c.violet, c.cyan, c.mint]} intro={false} size={0.9} glow={busy ? 1.6 : 1} speed={busy ? 1.6 : 0.4} followCursor={!busy} clickPulse={false} /></Suspense>}</span>
}

/** One question and its answer. The first line of an answer always says where it comes from. */
export function Talk({ t, writing, records }: { t: Turn; writing: boolean; records: Records }) {
  const { models, instead } = useTutor(), a = t.answer
  return (
    <li className={s.turn}>
      <div className={s.mine}><h3 className="sr-only">You asked</h3><p>{t.question}</p>{t.about && <span className="small muted">About <Go to={t.about.href} className="link">{t.about.title}</Go></span>}</div>
      <div className={s.theirs}>
        <h3 className="sr-only">Answer</h3>
        {a && <p className={s.by} data-ai={a.provider !== 'lessons'}>{a.provider === 'lessons' ? <BookOpen size={15} strokeWidth={1.75} aria-hidden /> : <Sparkles size={15} strokeWidth={1.75} aria-hidden />}{labelOf(a, models[a.provider])}</p>}
        {a && <Markdown text={a.text} />}
        {writing && !a && <div className={s.thinking} role="status"><Presence size={54} busy />{t.sent ? 'Thinking' : 'Reading the lessons'}</div>}
        {t.problem && <div className={s.problem} role="alert"><p>{t.problem}</p>{!a && <Button onClick={() => void instead(t.id, records)}>Answer from the lessons</Button>}</div>}
        {a?.stopped === 'length' && <p className="small muted">The answer reached its greatest length and ends here. Ask for the rest.</p>}
        {a?.stopped === 'aborted' && <p className="small muted">You stopped the answer here.</p>}
        {!!a?.dropped && !writing && <p className="small muted">{a.dropped === 1 ? 'One link was' : `${a.dropped} links were`} taken out, because it is not known whether {a.dropped === 1 ? 'it leads' : 'they lead'} anywhere.</p>}
        {a && !writing && a.provider !== 'lessons' && t.related.length > 0 && <p className={s.related}><span>Check it in the lessons:</span> {t.related.map((x, i) => <span key={x.id}>{i > 0 && ', '}<Go to={`/learn/${x.id}`} className="link">{x.title}</Go></span>)}</p>}
      </div>
    </li>
  )
}
