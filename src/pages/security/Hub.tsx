import { ArrowRight } from 'lucide-react'
import { formatHours, getDevice, getLesson } from '@/content'
import { flawList, incidentHref, incidents, securityAreas, securityCaseHref, securityCases, securityProjectHref, securityProjects, securityTableList, securityTools } from '@/security'
import { securityReferenceCount } from '@/security/references'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { getVisualization, visualizationHref } from '@/visualizations'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { SectionHead, Stage } from '@/components/stage/kit'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import DecryptedText from '@/reactbits/DecryptedText/DecryptedText'
import { hardOf, ProjectLines } from '../engineering/ProjectList'
import { severities, SeverityMark } from './parts'
import { Walls } from './Walls'
import s from './hub.module.css'

const see = ['layers-of-defence', 'company-under-attack', 'cipher-modes', 'speculation-trace', 'board-explorer', 'injection-path', 'measured-boot'].map((id) => getVisualization(id)!)
const first = ['first-threat-model', 'inspect-file-hashes', 'read-security-logs', 'web-assessment', 'analyse-firmware', 'secure-boot-model'].map((id) => securityProjects.find((p) => p.id === id)!)
const waiting = [...incidents].sort((a, b) => severities.indexOf(a.severity) - severities.indexOf(b.severity)).slice(0, 5)
const years = [...flawList].sort((a, b) => a.year - b.year)

const spaces: { to: string; name: string; about: string; art: React.ReactNode }[] = [
  { to: '/security/threat-model', name: 'Threat model', about: 'Assets, borders, threats and measures, with a report to keep.', art: <><rect x="6" y="14" width="34" height="24" rx="4" className="solid" /><rect x="80" y="14" width="34" height="24" rx="4" className="wash tone" /><path d="M40 26h38m-6-5 6 5-6 5" /><path d="M60 4v44" strokeDasharray="4 4" className="tone" /></> },
  { to: '/security/risk', name: 'Risk and controls', about: 'Eight risks, thirteen measures, and twenty days of work.', art: <>{[0, 1, 2, 3].map((y) => [0, 1, 2, 3, 4, 5].map((x) => <rect key={`${x}${y}`} x={22 + x * 14} y={2 + y * 12} width="11" height="9" rx="2" stroke="none" fill={x + (3 - y) > 6 ? 'var(--rose)' : x + (3 - y) > 3 ? 'var(--amber)' : 'var(--mint)'} opacity={x + (3 - y) > 6 ? 0.85 : 0.5} />))}</> },
  { to: '/security/soc', name: `Watch room, ${incidents.length} incidents`, about: 'Read the logs of an invented bakery, and lead the response.', art: <><path d="M4 36h112" className="faint" />{[8, 20, 27, 40, 52, 58, 71, 84, 96, 108].map((x, i) => <path key={x} d={`M${x} 36v-${[8, 14, 6, 22, 9, 28, 12, 18, 7, 11][i]}`} strokeWidth="4" className={i === 5 ? undefined : 'faint'} stroke={i === 5 ? 'var(--rose)' : undefined} />)}</> },
  { to: '/security/crypto', name: 'Cryptography workshop', about: 'Real hashes, locks and signatures, calculated in your browser.', art: <><path d="M4 26h30M86 26h30" /><rect x="40" y="14" width="40" height="26" rx="5" className="wash tone" /><path d="M50 14V9a10 10 0 0 1 20 0v5" /><text x="6" y="19">a1</text><text x="94" y="19">9f</text></> },
]

export function Component() {
  usePage('Security', [{ label: 'Security' }], undefined, 'connection')
  const read = useStore((state) => state.lessons), ticked = useStore((state) => state.projects), lessons = [...new Set(securityAreas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="connection">
      <Stage ground="cipher" a="cyan" b="rose" className={s.top}>
        <div className={s.words}>
          <h1><DecryptedText text="Security" animateOn="view" sequential revealDirection="start" speed={26} encryptedClassName={s.secret} /></h1>
          <p className={`voice ${s.line}`}>From silicon to a whole company</p>
          <p>How trust is built, layer on layer: a key burnt into a chip, a start that checks itself, walls between programs, networks that notice, and people who know what to do.</p>
          <div className={s.buttons}><ButtonLink variant="primary" to="/paths?path=security-engineer">Follow the learning path</ButtonLink><ButtonLink to="/security/soc">Enter the watch room</ButtonLink><ButtonLink variant="quiet" to="/security/threat-model">Model a system of your own</ButtonLink></div>
          <p className={s.side}>Everything here is told from the side of those who protect. Practise on your own systems, on invented ones, or where you were asked in writing.</p>
        </div>
        <section className={s.queue} data-glass="elevated" aria-labelledby="waiting">
          <h2 id="waiting">Nine alarms are waiting</h2>
          <ul>{waiting.map((i) => <li key={i.id}><Go to={incidentHref(i)}><SeverityMark is={i.severity} /><span><strong>{i.alert}</strong><small>{i.title}</small></span></Go></li>)}</ul>
          <Go to="/security/soc" className={s.all}>All of them, in the watch room<ArrowRight size={16} strokeWidth={1.9} aria-hidden /></Go>
        </section>
        <ul className={s.spaces} data-glass="elevated" aria-label="Four workspaces">{spaces.map((x) => <li key={x.to}><Go to={x.to}><svg viewBox="0 0 120 50" className="art" aria-hidden>{x.art}</svg><strong>{x.name}</strong><span>{x.about}</span></Go></li>)}</ul>
      </Stage>

      <section className={`wrap ${s.areas}`} aria-labelledby="areas">
        <div className={s.areasHead}>
          <h2 id="areas">Six layers, twenty-four areas</h2>
          <p>Begin at the core if you are new, or where your question is. {lessons.length} lessons belong to them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
          <Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} />
        </div>
        <Walls />
      </section>

      <section className={s.systems} aria-labelledby="systems">
        <div className="wrap">
          <SectionHead id="systems" title="Six systems, layer by layer" to="/security/cases" more="All case studies">What rests on what, and what is worth doing first.</SectionHead>
          <ul>{securityCases.map((x) => { const d = x.device ? getDevice(x.device) : undefined; return <li key={x.id}><Go to={securityCaseHref(x)}>{d ? <DeviceArt device={d} xray="on" /> : <DomainArt id="infrastructure" />}<span><strong className="voice">{x.question}</strong><small>{x.title}</small></span></Go></li> })}</ul>
        </div>
      </section>

      <section className={`wrap ${s.flaws}`} aria-labelledby="flaws">
        <SectionHead id="flaws" title={`Known flaws, ${flawList.length} of them`} to="/security/flaws" more="Read about them">Each on the same points: what it uses, which border it crosses, what helps, and what remains.</SectionHead>
        <ol tabIndex={0} aria-label="Known flaws by year">{years.map((f, i) => <li key={f.id}><Go to={`/security/flaws#${f.id}`}><b className="data">{years[i - 1]?.year === f.year ? <span className="sr-only">{f.year}</span> : f.year}</b><strong>{f.name}</strong><span>{f.line}</span></Go></li>)}</ol>
      </section>

      <section className={`wrap ${s.evidence}`} aria-labelledby="evidence">
        <div>
          <h2 id="evidence">Look into the evidence</h2>
          <p>Two laboratories, and {securityProjects.length} projects with something planted that you have to find.</p>
          <ul>
            <li><Go to="/lab/defence"><strong>Defence and analysis</strong><span>Seventeen desks: files, logs, recordings, settings, a firmware image.</span></Go></li>
            <li><Go to="/lab/hardware-security"><strong>Hardware security</strong><span>Secure boot, TPM, debug ports and updates on made-up devices.</span></Go></li>
          </ul>
          <ButtonLink to="/security/projects">See all projects<ArrowRight size={16} strokeWidth={1.9} aria-hidden /></ButtonLink>
        </div>
        <ProjectLines list={first.map((p) => ({ ...p, href: securityProjectHref(p), level: hardOf[p.level], state: ticked[p.id]?.length ? 'begun' : undefined }))} />
      </section>

      <section className={`wrap ${s.last}`}>
        <div>
          <h2>See it move</h2>
          <ul>{see.map((v) => <li key={v.id}><Go to={visualizationHref(v)}><strong>{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
          <Go to="/visualizations#security" className="link">All drawings about security</Go>
        </div>
        <div>
          <h2>Look it up</h2>
          <ul>
            <li><Go to="/security/toolkit"><strong>Toolkit, {securityTools.length} tools</strong><span>What each is for, how to read it, and what its licence allows.</span></Go></li>
            <li><Go to="/security/tables"><strong>Side by side, {securityTableList.length} tables</strong><span>Ciphers, standards, kinds of tests, traces, the OWASP Top 10 of 2025 and more.</span></Go></li>
            <li><Go to="/security/references"><strong>References, {securityReferenceCount} documents</strong><span>Standards, guides by public bodies, research papers and manuals.</span></Go></li>
          </ul>
        </div>
      </section>
    </div>
  )
}
