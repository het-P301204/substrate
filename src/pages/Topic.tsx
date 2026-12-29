import { useLocation, useParams } from 'react-router'
import { abbreviations, devicesTeaching, domain, formatMinutes, getSubject, getTopic, labs, lessonsOf, levels, pathsWith, shortFormsIn, stages, topic, topicHref, unlocks, type Topic } from '@/content'
import { experimentHref, experimentsOn } from '@/labs/experiments'
import { visualizationHref, visualsOn } from '@/visualizations'
import { systemAreaHref, systemAreas, systemProjectHref, systemProjectsOn, tableList, toolList } from '@/systems'
import { flawList, incidentHref, incidents, securityAreaHref, securityAreas, securityProjectHref, securityProjects, securityTableList, securityTools } from '@/security'
import { faultHref, faults, networkAreaHref, networkAreas, networkProjectHref, networkProjects, networkTableList, networkTools, protocolList } from '@/networks'
import { areaHref, areasWith, designHref, designs, handbook, handbookHref, projectHref, projectsOn } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { useStore, type TopicStatus } from '@/lib/store'
import { StatusMark, TopicStatusMark } from '@/components/curriculum/TopicRow'
import { TopicTools } from '@/components/learning/TopicTools'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { DomainArt } from '@/illustrations/DomainArt'
import { NotFound } from './Fallback'
import s from './topic.module.css'

function Lessons({ t }: { t: Topic }) {
  const read = useStore((state) => state.lessons)
  const target = useLocation().hash.slice(1)
  return (
    <ol className={s.lessons}>
      {lessonsOf(t).map((lesson) => (
        <li key={lesson.id} id={lesson.id} data-target={lesson.id === target}>
          <p className={s.stage}>{stages[lesson.stage].question}</p>
          <h3>{lesson.content ? <Go to={`/learn/${lesson.content}`}>{lesson.title}</Go> : lesson.title}</h3>
          <p>{lesson.objectives[0]}.</p>
          <p className={s.facts}><span>{lesson.minutes} min</span><StatusMark state={lesson.content && read[lesson.content]?.done ? 'completed' : lesson.status} label={lesson.content && read[lesson.content]?.done ? 'Finished' : undefined} /></p>
        </li>
      ))}
    </ol>
  )
}

function Page({ t }: { t: Topic }) {
  const d = domain(t.domain)
  const subject = getSubject(t.subject)!
  usePage(t.name, [{ label: d.name, to: `/explore/${d.id}` }, { label: subject.name, to: `/explore/${d.id}?subject=${subject.id}` }, { label: t.name }], { href: topicHref(t), title: t.name, type: 'topic' }, d.stratum)
  const { topics: progress, setTopic } = useStore()
  const written = lessonsOf(t).find((l) => l.content)
  const lab = labs.find((l) => l.topic === t.id)
  const next = unlocks(t.id)
  const through = pathsWith(t.id)
  const inside = devicesTeaching(t.id)
  // The experiment that is mainly about this topic comes first.
  const tries = experimentsOn(t.id).sort((a, b) => a.topics.indexOf(t.id) - b.topics.indexOf(t.id))
  const seen = visualsOn(t.id)
  const entries = handbook.filter((h) => h.topic === t.id), sums = designs.filter((x) => x.topics.includes(t.id)), build = projectsOn(t.id), areas = areasWith(t.id)
  const nets = networkAreas.filter((a) => a.topics.includes(t.id)), netBuild = networkProjects.filter((x) => x.topics.includes(t.id)), calls = faults.filter((x) => x.topic === t.id)
  const guard = securityAreas.filter((a) => a.topics.includes(t.id)), secBuild = securityProjects.filter((x) => x.topics.includes(t.id)), alarms = incidents.filter((x) => x.topic === t.id)
  // Entries of the network and security hubs that are mainly about this topic.
  const lookUp = [...protocolList.map((x) => ({ ...x, page: 'networks/protocols' })), ...networkTableList.map((x) => ({ ...x, page: 'networks/tables' })), ...networkTools.map((x) => ({ ...x, page: 'networks/tools' })), ...securityTableList.map((x) => ({ ...x, page: 'security/tables' })), ...flawList.map((x) => ({ ...x, page: 'security/flaws' })), ...securityTools.map((x) => ({ ...x, page: 'security/toolkit' }))].filter((x) => x.topic === t.id)
  const beside = systemAreas.filter((a) => a.topics.includes(t.id)), alsoBuild = systemProjectsOn(t.id), sideBySide = tableList.filter((x) => x.topic === t.id), commands = toolList.filter((x) => x.topic === t.id)
  const forms = shortFormsIn(JSON.stringify([t.name, t.summary, t.application, t.security, t.completion, t.prerequisites.map((p) => p.why), lessonsOf(t).map((l) => [l.title, l.objectives])])).filter((f) => abbreviations[f])
  return (
    <div data-tone={d.stratum}>
      <header className={s.head}>
        <div className="wrap">
          <div>
            <Go to={`/explore/${d.id}?subject=${subject.id}`} className={s.subject}><i aria-hidden />{subject.name}</Go>
            <RisingText>{t.name}</RisingText>
            <p>{t.summary}</p>
            <div className={s.buttons}>
              {written && <ButtonLink variant="primary" to={`/learn/${written.content}`}>Read: {written.title}</ButtonLink>}
              {lab && <ButtonLink variant={written ? 'secondary' : 'primary'} to={`/lab/${lab.id}`}>Try it: {lab.name}</ButtonLink>}
              {!lab && tries[0] && <ButtonLink variant={written ? 'secondary' : 'primary'} to={experimentHref(tries[0])}>Try it: {tries[0].title}</ButtonLink>}
              {seen[0] && <ButtonLink variant={written || lab || tries.length ? 'secondary' : 'primary'} to={visualizationHref(seen[0])}>See it work</ButtonLink>}
              <ButtonLink variant={written || lab || seen.length || tries.length ? 'quiet' : 'secondary'} to={`/atlas?topic=${t.id}`}>See it in the atlas</ButtonLink>
            </div>
          </div>
          <DomainArt id={d.id} />
        </div>
      </header>
      <div className={`wrap ${s.body}`}>
        <div className={s.main}>
          <section>
            <h2>What you will learn</h2>
            {!written && <p className={s.note}>These lessons are planned and not written yet. The plan shows what each one will teach, so you can already see where the topic leads.</p>}
            <Lessons t={t} />
          </section>
          <section className={s.pair}>
            <div><h2>Where it is used</h2><p>{t.application}</p></div>
            <div data-wrong><h2>How it can go wrong</h2><p>{t.security}</p></div>
          </section>
          <section className={s.check}><h2>You have finished when you can</h2><p>{t.completion}</p></section>
        </div>
        <aside className={s.side}>
          <dl>
            <dt>Level</dt><dd>{levels[t.level].name}<small>{levels[t.level].meaning}</small></dd>
            <dt>Time</dt><dd>About {formatMinutes(t.minutes)}</dd>
            <dt>Status</dt><dd><TopicStatusMark topic={t} /></dd>
          </dl>
          <Segmented<TopicStatus | 'todo'> label={`Progress on ${t.name}`} value={progress[t.id] ?? 'todo'} onChange={(v) => setTopic(t.id, v === 'todo' ? undefined : v)}
            options={[{ value: 'todo', label: 'Not yet' }, { value: 'started', label: 'Started' }, { value: 'done', label: 'Understood' }]} />
          <TopicTools topic={t} />
          <section>
            <h2>Learn first</h2>
            {t.prerequisites.length
              ? <ul>{t.prerequisites.map((p) => { const other = topic(p.topic); return <li key={p.topic} data-tone={domain(other.domain).stratum} data-done={progress[p.topic] === 'done'}><Go to={topicHref(other)}><strong>{other.name}</strong><span>because {p.why}</span></Go></li> })}</ul>
              : <p className="muted">Nothing. You can start here.</p>}
          </section>
          <section>
            <h2>What it opens up</h2>
            {next.length
              ? <ul>{next.map((other) => <li key={other.id} data-tone={domain(other.domain).stratum} data-done={progress[other.id] === 'done'}><Go to={topicHref(other)}><strong>{other.name}</strong></Go></li>)}</ul>
              : <p className="muted">This is the end of a line. From here you can build.</p>}
          </section>
        </aside>
      </div>
      <section className={`wrap ${s.foot}`} aria-label="Everything else about it">
        {t.related.length > 0 && <div><h2>Related</h2><ul>{t.related.map((id) => <li key={id}><Go className="link" to={topicHref(topic(id))}>{topic(id).name}</Go></li>)}</ul></div>}
        {seen.length > 0 && <div><h2>Visualizations</h2><ul>{seen.map((v) => <li key={v.id}><Go className="link" to={visualizationHref(v)}>{v.title}</Go></li>)}</ul></div>}
        {tries.length > 0 && <div><h2>Experiments</h2><ul>{tries.map((e) => <li key={e.id}><Go className="link" to={experimentHref(e)}>{e.title}</Go></li>)}</ul></div>}
        {entries.length > 0 && <div><h2>In the handbook</h2><ul>{entries.map((h) => <li key={h.id}><Go className="link" to={handbookHref(h)}>{h.name}</Go></li>)}</ul></div>}
        {sums.length > 0 && <div><h2>Design exercises</h2><ul>{sums.map((x) => <li key={x.id}><Go className="link" to={designHref(x)}>{x.title}</Go></li>)}</ul></div>}
        {build.length + alsoBuild.length + netBuild.length + secBuild.length > 0 && <div><h2>Projects</h2><ul>{build.map((x) => <li key={x.id}><Go className="link" to={projectHref(x)}>{x.title}</Go></li>)}{alsoBuild.map((x) => <li key={x.id}><Go className="link" to={systemProjectHref(x)}>{x.title}</Go></li>)}{netBuild.map((x) => <li key={x.id}><Go className="link" to={networkProjectHref(x)}>{x.title}</Go></li>)}{secBuild.map((x) => <li key={x.id}><Go className="link" to={securityProjectHref(x)}>{x.title}</Go></li>)}</ul></div>}
        {sideBySide.length + commands.length + lookUp.length > 0 && <div><h2>Look it up</h2><ul>{sideBySide.map((x) => <li key={x.id}><Go className="link" to={`/systems/tables#${x.id}`}>{x.name}</Go></li>)}{commands.map((x) => <li key={x.id}><Go className="link" to={`/systems/tools#${x.id}`}>{x.name}</Go></li>)}{lookUp.map((x) => <li key={`${x.page} ${x.id}`}><Go className="link" to={`/${x.page}#${x.id}`}>{x.name}</Go></li>)}</ul></div>}
        {calls.length > 0 && <div><h2>Find the fault</h2><ul>{calls.map((x) => <li key={x.id}><Go className="link" to={faultHref(x)}>{x.title}</Go></li>)}</ul></div>}
        {alarms.length > 0 && <div><h2>In the watch room</h2><ul>{alarms.map((x) => <li key={x.id}><Go className="link" to={incidentHref(x)}>{x.title}</Go></li>)}</ul></div>}
        {areas.length > 0 && <div><h2>Hardware engineering</h2><ul>{areas.map((x) => <li key={x.id}><Go className="link" to={areaHref(x)}>{x.name}</Go></li>)}</ul></div>}
        {beside.length > 0 && <div><h2>Computers and systems</h2><ul>{beside.map((x) => <li key={x.id}><Go className="link" to={systemAreaHref(x)}>{x.name}</Go></li>)}</ul></div>}
        {nets.length > 0 && <div><h2>Networks and internet</h2><ul>{nets.map((x) => <li key={x.id}><Go className="link" to={networkAreaHref(x)}>{x.name}</Go></li>)}</ul></div>}
        {guard.length > 0 && <div><h2>Security</h2><ul>{guard.map((x) => <li key={x.id}><Go className="link" to={securityAreaHref(x)}>{x.name}</Go></li>)}</ul></div>}
        {inside.length > 0 && <div><h2>See it in a device</h2><ul>{inside.map((x) => <li key={x.id}><Go className="link" to={`/how-things-work/${x.id}`}>{x.name}</Go></li>)}</ul></div>}
        {through.length > 0 && <div><h2>On these paths</h2><ul>{through.map((p) => <li key={p.id}><Go className="link" to={`/paths?path=${p.id}&module=${p.modules.find((m) => m.topics.includes(t.id))!.id}`}>{p.name}</Go></li>)}</ul></div>}
        {forms.length > 0 && <div><h2>Short forms used here</h2><dl>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></div>}
      </section>
    </div>
  )
}

export function Component() {
  const params = useParams()
  const t = getTopic(params.id!)
  return t && t.domain === params.domain ? <Page key={t.id} t={t} /> : <NotFound />
}
