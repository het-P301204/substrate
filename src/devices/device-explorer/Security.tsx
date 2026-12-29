import { ArrowRight, ShieldCheck, TriangleAlert } from 'lucide-react'
import { topic, topicHref, type DeviceProfile, type Mode } from '@/content'
import { Blocks } from '@/components/lesson/Blocks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import s from './security.module.css'

/** Each risk faces what stands against it. */
export function Security({ security, mode }: { security: DeviceProfile['security']; mode: Mode }) {
  return (
    <div className={s.security}>
      {security.text && <Blocks mode={mode} blocks={security.text} />}
      <ul className={s.guards}>
        {security.features.map((f) => (
          <li key={f.name}>
            <h3>{f.name}</h3>
            <p><TriangleAlert size={18} strokeWidth={1.75} aria-hidden /><span><strong>Risk</strong> <Rich text={f.risk} /></span></p>
            <ArrowRight size={18} strokeWidth={1.6} aria-hidden />
            <p><ShieldCheck size={18} strokeWidth={1.75} aria-hidden /><span><strong>Defence</strong> <Rich text={f.defence} />{mode === 'technical' && f.technical && <small><Rich text={f.technical} /></small>}{f.topic && <Go to={topicHref(topic(f.topic))} className="link small">{topic(f.topic).name}</Go>}</span></p>
          </li>
        ))}
      </ul>
    </div>
  )
}
