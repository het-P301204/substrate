import { systemAreaHref, systemAreas, type SystemAreaId } from '@/systems'
import { Go } from '@/components/ui/Go'
import s from './hub.module.css'

/** The way up, from a switch to an application. Each layer is built from the one below it. */
const layers: { name: string; tone: 'machines' | 'connection' | 'code' | 'logic' | 'matter'; about: string; areas: SystemAreaId[] }[] = [
  { name: 'Applications', tone: 'machines', about: 'What you use. They ask for everything else.', areas: ['mobile-operating-systems', 'virtualization', 'performance', 'os-security', 'projects'] },
  { name: 'Real systems', tone: 'connection', about: 'The same ideas, as they were built.', areas: ['linux-internals', 'windows-internals'] },
  { name: 'Kernel and drivers', tone: 'code', about: 'Shares the machine, and speaks to its devices.', areas: ['operating-systems', 'kernel-internals', 'process-management', 'memory-management', 'filesystems', 'device-drivers'] },
  { name: 'Firmware', tone: 'code', about: 'Runs first, and wakes the rest.', areas: ['firmware-and-boot'] },
  { name: 'Machine', tone: 'logic', about: 'Processor, memory, graphics, and the board that joins them.', areas: ['processor-architecture', 'instruction-sets', 'assembly', 'memory-architecture', 'gpu-computing', 'motherboard-architecture'] },
  { name: 'Logic and numbers', tone: 'matter', about: 'Switches that decide, add and remember.', areas: ['computer-fundamentals', 'digital-architecture'] },
]
const byId = new Map(systemAreas.map((a) => [a.id, a]))

/** A real cut: every layer is wider than the one that rests on it, and one request runs down through all of them and back. */
export const Section = () => (
  <ol className={s.section} aria-label="Six layers, applications first">
    <li className={s.shaft} aria-hidden><i /></li>
    {layers.map((l, i) => (
      <li key={l.name} data-tone={l.tone} style={{ '--i': i } as React.CSSProperties} className={s.layer}>
        <div><h3>{l.name}</h3><p>{l.about}</p></div>
        <ul>{l.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={systemAreaHref(a)}><strong>{a.name}</strong><span>{a.question}</span></Go></li> })}</ul>
      </li>
    ))}
  </ol>
)
