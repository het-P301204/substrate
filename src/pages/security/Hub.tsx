import { formatHours, getLesson, levels } from '@/content'
import { flawList, incidents, securityAreaHref, securityAreas, securityCaseHref, securityCases, securityProjectHref, securityProjects, securityTableList, securityTools, type SecurityAreaId } from '@/security'
import { securityReferenceCount } from '@/security/references'
import { getVisualization, visualizationHref } from '@/visualizations'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'
import own from '../systems/systems.module.css'
import n from '../networks/networks.module.css'

/** From the organisation down to the silicon. Each part rests on the ones below it. */
const layers: { name: string; tone: 'machines' | 'connection' | 'code' | 'logic' | 'matter'; about: string; areas: SecurityAreaId[] }[] = [
  { name: 'Watch, test, respond', tone: 'machines', about: 'Find holes before others do, and know what to do when somebody was faster.', areas: ['assessment', 'operations', 'forensics', 'malware', 'projects'] },
  { name: 'Whole organisations', tone: 'connection', about: 'Many people, many machines, and rented ones.', areas: ['enterprise', 'cloud'] },
  { name: 'Networks and applications', tone: 'code', about: 'What strangers can reach, and what your software is made of.', areas: ['networks', 'applications', 'supply-chain'] },
  { name: 'Systems', tone: 'code', about: 'Walls between programs, on servers, computers and phones.', areas: ['operating-systems', 'mobile'] },
  { name: 'Hardware and firmware', tone: 'matter', about: 'What everything above has to rely on.', areas: ['firmware', 'embedded-iot', 'hardware', 'processors', 'silicon', 'hardware-reversing', 'hardware-testing'] },
  { name: 'Foundations', tone: 'logic', about: 'Words, risks, threats and locks. Begin here.', areas: ['foundations', 'governance', 'threat-modelling', 'cryptography', 'post-quantum'] },
]
const byId = new Map(securityAreas.map((a) => [a.id, a]))
const see = ['layers-of-defence', 'company-under-attack', 'cipher-modes', 'speculation-trace', 'board-explorer', 'injection-path', 'measured-boot'].map((id) => getVisualization(id)!)
const first = ['first-threat-model', 'inspect-file-hashes', 'read-security-logs', 'web-assessment', 'analyse-firmware', 'secure-boot-model'].map((id) => securityProjects.find((p) => p.id === id)!)

export function Component() {
  usePage('Security', [{ label: 'Security' }], undefined, 'connection')
  const read = useStore((state) => state.lessons), lessons = [...new Set(securityAreas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>From silicon to a whole company</RisingText>
        <p className="lead">How trust is built, layer on layer: a key burnt into a chip, a start that checks itself, walls between programs, networks that notice, and people who know what to do.</p>
        <p className="muted" style={{ maxWidth: '68ch' }}>Everything here is told from the side of those who protect. Practise on your own systems, on invented ones, or where you were asked in writing.</p>
        <div className={c.buttons}><ButtonLink variant="primary" to="/paths?path=security-engineer">Follow the learning path</ButtonLink><ButtonLink to="/security/soc">Enter the watch room</ButtonLink><ButtonLink variant="quiet" to="/security/threat-model">Model a system of your own</ButtonLink></div>
      </header>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Six layers, twenty-four areas</h2>
        <p className="muted" style={{ marginBottom: 'var(--s4)', maxWidth: '64ch' }}>Begin at the bottom if you are new, or where your question is. {lessons.length} lessons belong to them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
        <div style={{ maxWidth: 420, marginBottom: 'var(--s5)' }}><Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} /></div>
        <ol className={own.layers}>{layers.map((l) => <li key={l.name} data-tone={l.tone}><div><h3>{l.name}</h3><p>{l.about}</p></div><ul>{l.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={securityAreaHref(a)}><strong>{a.name}</strong><span>{a.question}</span><span className={n.level}>{levels[a.level].name}</span></Go></li> })}</ul></li>)}</ol>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div>
            <h2>Four workspaces</h2><p>Places where you decide something, and see what follows.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>
              <li><Go to="/security/threat-model"><strong>Threat model</strong><span>Assets, borders, threats and measures, with a report to keep.</span></Go></li>
              <li><Go to="/security/risk"><strong>Risk and controls</strong><span>Eight risks, thirteen measures, and twenty days of work.</span></Go></li>
              <li><Go to="/security/soc"><strong>Watch room, {incidents.length} incidents</strong><span>Read the logs of an invented bakery, and lead the response.</span></Go></li>
              <li><Go to="/security/crypto"><strong>Cryptography workshop</strong><span>Real hashes, locks and signatures, calculated in your browser.</span></Go></li>
            </ul>
          </div>
          <div>
            <h2>See it move</h2><p>Drawings that calculate. Take a protection away, and follow what happens.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{see.map((v) => <li key={v.id}><Go to={visualizationHref(v)}><strong>{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
            <Go to="/visualizations#security" className="link">All drawings about security</Go>
          </div>
          <div>
            <h2>Look into the evidence</h2><p>Two laboratories, and {securityProjects.length} projects with something planted that you have to find.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>
              <li><Go to="/lab/defence"><strong>Defence and analysis</strong><span>Seventeen desks: files, logs, recordings, settings, a firmware image.</span></Go></li>
              <li><Go to="/lab/hardware-security"><strong>Hardware security</strong><span>Secure boot, TPM, debug ports and updates on made-up devices.</span></Go></li>
              {first.map((p) => <li key={p.id}><Go to={securityProjectHref(p)}><strong>{p.title}</strong><span>{p.summary}</span></Go></li>)}
            </ul>
            <Go to="/security/projects" className="link">See all projects</Go>
          </div>
          <div>
            <h2>Six systems, layer by layer</h2><p>What rests on what, and what is worth doing first.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{securityCases.map((x) => <li key={x.id}><Go to={securityCaseHref(x)}><strong>{x.question}</strong><span>{x.title}</span></Go></li>)}</ul>
          </div>
          <div>
            <h2>Look it up</h2>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>
              <li><Go to="/security/toolkit"><strong>Toolkit, {securityTools.length} tools</strong><span>What each is for, how to read it, and what its licence allows.</span></Go></li>
              <li><Go to="/security/flaws"><strong>Known flaws, {flawList.length} of them</strong><span>Spectre, Rowhammer, Heartbleed, the XZ backdoor and others, each on the same points.</span></Go></li>
              <li><Go to="/security/tables"><strong>Side by side, {securityTableList.length} tables</strong><span>Ciphers, standards, kinds of tests, traces, the OWASP Top 10 of 2025 and more.</span></Go></li>
              <li><Go to="/security/references"><strong>References, {securityReferenceCount} documents</strong><span>Standards, guides by public bodies, research papers and manuals.</span></Go></li>
            </ul>
          </div>
        </div>
      </section>
      <div className={c.end} />
    </div>
  )
}
