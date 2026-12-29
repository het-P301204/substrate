import { formatHours, getLesson } from '@/content'
import { getVisualization, visualizationHref } from '@/visualizations'
import { systemAreas, systemProjectHref, systemProjects, tableList, toolList } from '@/systems'
import { systemReferenceCount } from '@/systems/references'
import { caseStudies } from '@/devices/device-case-studies'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Rise, SectionHead, Stage, Strip } from '@/components/stage/kit'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { hardOf, ProjectLines } from '../engineering/ProjectList'
import { Section } from './Section'
import s from './hub.module.css'

const first = ['assembly-program', 'binary-memory', 'syscalls-in-c', 'toy-cpu', 'memory-manager', 'os-simulator'].map((id) => systemProjects.find((p) => p.id === id)!)
const see = ['system-call', 'address-translation', 'process-scheduling', 'gates-to-alu', 'kernel-and-user-space', 'boot-process'].map((id) => getVisualization(id)!)
const studies = ['ryzen-family', 'intel-core', 'arm-cortex', 'risc-v-processors', 'nvidia-gpus', 'apple-silicon', 'linux-system', 'windows-system', 'android-device', 'ios-device'].map((id) => caseStudies.find((x) => x.id === id)!)

export function Component() {
  usePage('Computers and systems', [{ label: 'Computers and systems' }], undefined, 'logic')
  const read = useStore((state) => state.lessons), ticked = useStore((state) => state.projects), lessons = [...new Set(systemAreas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="logic">
      <Stage ground="cells" a="violet" b="blue" className={s.top}>
        <div className={s.words}>
          <RisingText>Computers and systems</RisingText>
        <p className={`voice ${s.line}`}>From a switch to a running program</p>
          <p>What happens inside a computer when a program runs: in the gates, in the processor, in memory, in the kernel, and on the way to a device and back.</p>
          <div className={s.buttons}><ButtonLink variant="primary" to="/paths?path=systems-engineer">Follow the learning path</ButtonLink><ButtonLink to="/lab/assembly">Write assembly</ButtonLink><ButtonLink variant="quiet" to="/systems/projects">Build something</ButtonLink></div>
          <div className={s.sum}>
            <h2>Six layers, twenty-two areas</h2>
            <p>Each layer rests on the one below it. Begin at the bottom if you are new, or at the layer you wonder about. {lessons.length} lessons are written for them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
            <Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} />
          </div>
        </div>
        <Section />
      </Stage>

      <section className={`wrap ${s.see}`} aria-labelledby="see">
        <SectionHead id="see" title="See it move" to="/visualizations#operating-systems" more="All drawings about systems">Drawings that calculate. Change something, and follow what it does.</SectionHead>
        <ol>{see.map((v, i) => <Rise as="li" key={v.id} order={i}><Go to={visualizationHref(v)}><strong className="voice">{v.question}</strong><span>{v.title}</span></Go></Rise>)}</ol>
      </section>

      <section className={s.real} aria-labelledby="real">
        <div className="wrap">
          <SectionHead id="real" title="Real processors and systems">What the makers publish, with the evidence for every fact, and a list of what they keep to themselves.</SectionHead>
          <Strip label="Real processors and systems" className={s.chips}>{studies.map((x, i) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`} data-kind={i < 6 ? 'chip' : 'system'}><i aria-hidden /><strong>{x.name}</strong><span>{x.question}</span></Go></li>)}</Strip>
        </div>
      </section>

      <section className={`wrap ${s.projects}`} aria-labelledby="projects">
        <SectionHead id="projects" title="Fifteen projects" to="/systems/projects" more="See all projects">From a sheet of paper to an operating system in miniature. Each says what a real one does differently.</SectionHead>
        <ProjectLines list={first.map((p) => ({ ...p, href: systemProjectHref(p), level: hardOf[p.level], state: ticked[p.id]?.length ? 'begun' : undefined }))} />
      </section>

      <section className={`wrap ${s.look}`} aria-labelledby="look">
        <h2 id="look">Look things up</h2>
        <ul>
          <li><Go to="/systems/tables"><strong>Side by side, {tableList.length} tables</strong><span>Instruction sets, memories, kernels, schedulers, file systems and more, on the same points.</span></Go></li>
          <li><Go to="/systems/tools"><strong>Tools, {toolList.length} of them</strong><span>What each command answers, and where it gets the answer.</span><code aria-hidden>{toolList.slice(0, 5).map((t) => t.name).join('  ')}</code></Go></li>
          <li><Go to="/systems/references"><strong>References, {systemReferenceCount} documents</strong><span>Books, manuals and standards, each with a hint what it is good for.</span></Go></li>
        </ul>
      </section>
    </div>
  )
}
