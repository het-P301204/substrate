import { formatHours, getLesson } from '@/content'
import { getVisualization, visualizationHref } from '@/visualizations'
import { systemAreaHref, systemAreas, systemProjectHref, systemProjects, tableList, toolList, type SystemAreaId } from '@/systems'
import { systemReferenceCount } from '@/systems/references'
import { caseStudies } from '@/devices/device-case-studies'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'
import own from './systems.module.css'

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
const first = ['assembly-program', 'binary-memory', 'syscalls-in-c', 'toy-cpu', 'memory-manager', 'os-simulator'].map((id) => systemProjects.find((p) => p.id === id)!)
const see = ['system-call', 'address-translation', 'process-scheduling', 'gates-to-alu', 'kernel-and-user-space', 'boot-process'].map((id) => getVisualization(id)!)
const studies = ['ryzen-family', 'intel-core', 'arm-cortex', 'risc-v-processors', 'nvidia-gpus', 'apple-silicon', 'linux-system', 'windows-system', 'android-device', 'ios-device'].map((id) => caseStudies.find((x) => x.id === id)!)

export function Component() {
  usePage('Computers and systems', [{ label: 'Computers and systems' }], undefined, 'logic')
  const read = useStore((state) => state.lessons), lessons = [...new Set(systemAreas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="logic">
      <header className={`wrap ${c.head}`}>
        <RisingText>From a switch to a running program</RisingText>
        <p className="lead">What happens inside a computer when a program runs: in the gates, in the processor, in memory, in the kernel, and on the way to a device and back.</p>
        <div className={c.buttons}><ButtonLink variant="primary" to="/paths?path=systems-engineer">Follow the learning path</ButtonLink><ButtonLink to="/lab/assembly">Write assembly</ButtonLink><ButtonLink variant="quiet" to="/systems/projects">Build something</ButtonLink></div>
      </header>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Six layers, twenty-two areas</h2>
        <p className="muted" style={{ marginBottom: 'var(--s4)', maxWidth: '64ch' }}>Each layer rests on the one below it. Begin at the bottom if you are new, or at the layer you wonder about. {lessons.length} lessons are written for them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
        <div style={{ maxWidth: 420, marginBottom: 'var(--s5)' }}><Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} /></div>
        <ol className={own.layers}>{layers.map((l) => <li key={l.name} data-tone={l.tone}><div><h3>{l.name}</h3><p>{l.about}</p></div><ul>{l.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={systemAreaHref(a)}><strong>{a.name}</strong><span>{a.question}</span></Go></li> })}</ul></li>)}</ol>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div>
            <h2>See it move</h2>
            <p>Drawings that calculate. Change something, and follow what it does.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{see.map((v) => <li key={v.id}><Go to={visualizationHref(v)}><strong>{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
            <Go to="/visualizations#operating-systems" className="link">All drawings about systems</Go>
          </div>
          <div>
            <h2>Fifteen projects</h2>
            <p>From a sheet of paper to an operating system in miniature. Each says what a real one does differently.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{first.map((p) => <li key={p.id}><Go to={systemProjectHref(p)}><strong>{p.title}</strong><span>{p.summary}</span></Go></li>)}</ul>
            <Go to="/systems/projects" className="link">See all projects</Go>
          </div>
          <div>
            <h2>Real processors and systems</h2>
            <p>What the makers publish, with the evidence for every fact, and a list of what they keep to themselves.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{studies.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`}><strong>{x.name}</strong><span>{x.question}</span></Go></li>)}</ul>
          </div>
          <div>
            <h2>Look things up</h2>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>
              <li><Go to="/systems/tables"><strong>Side by side, {tableList.length} tables</strong><span>Instruction sets, memories, kernels, schedulers, file systems and more, on the same points.</span></Go></li>
              <li><Go to="/systems/tools"><strong>Tools, {toolList.length} of them</strong><span>What each command answers, and where it gets the answer.</span></Go></li>
              <li><Go to="/systems/references"><strong>References, {systemReferenceCount} documents</strong><span>Books, manuals and standards, each with a hint what it is good for.</span></Go></li>
            </ul>
          </div>
        </div>
      </section>
      <div className={c.end} />
    </div>
  )
}
