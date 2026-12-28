import { useMemo } from 'react'
import { hours } from '@/learning/days'
import { recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { Go } from '@/components/ui/Go'
import s from './record.module.css'

/** After something is finished: the one thing that comes next, and why. */
export function NextStep({ not }: { not: string }) {
  const r = useRecords(), next = useMemo(() => recommend(r, 2).find((x) => x.id !== not), [r, not])
  return next ? <p className={s.after}>Next for you: <Go className="link" to={next.href}>{next.title}</Go>, about {hours(next.minutes)}. <span>{next.why}</span></p> : null
}
