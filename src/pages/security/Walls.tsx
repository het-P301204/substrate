import { useState } from 'react'
import { levels } from '@/content'
import { securityAreaHref, securityAreas, type SecurityAreaId } from '@/security'
import { Go } from '@/components/ui/Go'
import s from './hub.module.css'

/** From the organisation down to the silicon. Each part rests on the ones below it, and the core is where one begins. */
const layers: { name: string; tone: 'machines' | 'connection' | 'code' | 'logic' | 'matter'; about: string; areas: SecurityAreaId[] }[] = [
  { name: 'Watch, test, respond', tone: 'machines', about: 'Find holes before others do, and know what to do when somebody was faster.', areas: ['assessment', 'operations', 'forensics', 'malware', 'projects'] },
  { name: 'Whole organisations', tone: 'connection', about: 'Many people, many machines, and rented ones.', areas: ['enterprise', 'cloud'] },
  { name: 'Networks and applications', tone: 'code', about: 'What strangers can reach, and what your software is made of.', areas: ['networks', 'applications', 'supply-chain'] },
  { name: 'Systems', tone: 'code', about: 'Walls between programs, on servers, computers and phones.', areas: ['operating-systems', 'mobile'] },
  { name: 'Hardware and firmware', tone: 'matter', about: 'What everything above has to rely on.', areas: ['firmware', 'embedded-iot', 'hardware', 'processors', 'silicon', 'hardware-reversing', 'hardware-testing'] },
  { name: 'Foundations', tone: 'logic', about: 'Words, risks, threats and locks. Begin here.', areas: ['foundations', 'governance', 'threat-modelling', 'cryptography', 'post-quantum'] },
]
const byId = new Map(securityAreas.map((a) => [a.id, a])), radius = (i: number) => 192 - i * 31
/** Where each wall has its gate. No two stand in one line. */
const gates = [205, 40, 285, 130, 350]

/** Six walls around one core. Pointing at a wall lights its group, and the other way round. */
export function Walls() {
  const [at, setAt] = useState<number>()
  const group = (i: number) => {
    const l = layers[i]
    return (
      <section key={l.name} data-tone={l.tone} data-lit={at === i} onPointerEnter={() => setAt(i)} onPointerLeave={() => setAt(undefined)} onFocus={() => setAt(i)} onBlur={() => setAt(undefined)}>
        <h3><b className="data" aria-hidden>{i + 1}</b>{l.name}</h3><p>{l.about}</p>
        <ul>{l.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={securityAreaHref(a)}><strong>{a.name}</strong><span>{a.question}</span><small className="data">{levels[a.level].name}</small></Go></li> })}</ul>
      </section>
    )
  }
  return (
    <div className={s.walls}>
      <div>{[0, 1, 2, 3].map(group)}</div>
      <svg viewBox="-215 -215 430 430" className="art" aria-hidden>
        {layers.map((l, i) => { const r = radius(i), g = gates[i]; return (
          <g key={l.name} data-tone={l.tone} data-lit={at === i} data-dim={at !== undefined && at !== i} className={s.wall} onPointerEnter={() => setAt(i)} onPointerLeave={() => setAt(undefined)}>
            {i < 5 ? <circle r={r} pathLength={360} strokeDasharray="338 22" transform={`rotate(${g})`} /> : <circle r={r} className={s.core} />}
            <g transform={`translate(0 ${i < 5 ? -r : 0})`}><circle r="11" className={s.plate} /><text y="4" textAnchor="middle">{i + 1}</text></g>
          </g>) })}
        <path className={s.attempt} d="M-214 -56L-158 -41" /><path className={s.stopped} d="M-164-48l14 14M-150-48l-14 14" />
      </svg>
      <div>{[4, 5].map(group)}</div>
    </div>
  )
}
