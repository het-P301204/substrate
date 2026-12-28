import { useState } from 'react'
import { ArrowUpDown } from 'lucide-react'
import { useLoaderData, useParams, useSearchParams, type LoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { casesOf, category, comparisons, deviceAfter, evidence, getDevice, getTerm, labs, lessons, levels, loadProfile, scenariosWith, topic, topicHref, type Device, type DeviceProfile, type Mode } from '@/content'
import { specNames, stages } from '@/devices/device-architecture'
import { deviceComparisons } from '@/devices/device-comparisons'
import { Anatomy } from '@/devices/device-explorer/Anatomy'
import { Connections } from '@/devices/device-explorer/Connections'
import { Computing, Electronics } from '@/devices/device-explorer/Electronics'
import { EvidenceBadge } from '@/devices/device-explorer/EvidenceBadge'
import { Flows } from '@/devices/device-explorer/Flows'
import { Security } from '@/devices/device-explorer/Security'
import { securityCaseHref, securityCases } from '@/security/cases/catalogue'
import { Software } from '@/devices/device-explorer/Software'
import { Viewer } from '@/devices/device-explorer/Viewer'
import e from '@/devices/device-explorer/explorer.module.css'
import { ScrollStory } from '@/components/diagrams/ScrollStory'
import { Blocks } from '@/components/lesson/Blocks'
import { Explorer } from '@/components/lesson/Explorer'
import { Contents, useReading } from '@/components/lesson/Reading'
import { References } from '@/components/lesson/References'
import { HeaderTools } from '@/components/shell/Shell'
import { Dialog, Expand } from '@/components/ui/blocks'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { glideTo, usePage } from '@/lib/hooks'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { NotFound } from './Fallback'
import c from './common.module.css'
import l from './lesson.module.css'
import s from './device.module.css'

/** The full text of a device loads with its page. */
export const loader = async ({ params }: LoaderFunctionArgs) => (await loadProfile(params.id!)) ?? null
export const shouldRevalidate = ({ currentParams, nextParams }: ShouldRevalidateFunctionArgs) => currentParams.id !== nextParams.id

function Overview({ device, profile }: { device: Device; profile: DeviceProfile }) {
  const { overview, tour } = profile
  return (
    <div className={e.stack}>
      <dl className={l.intro}>
        {([['What it is', overview.what], ['The problem it solves', overview.problem], ['Why it was developed', overview.why], ['Where you find it', overview.where]] as const).map(([q, a]) => <div key={q}><dt>{q}</dt><dd><Rich text={a} /></dd></div>)}
      </dl>
      <h3>Typical values</h3>
      <p className="muted">What is usual for this kind of device. These are not the values of one product.</p>
      <dl className={s.values}>{(Object.keys(specNames) as (keyof typeof specNames)[]).map((key) => <div key={key}><dt>{specNames[key]}</dt><dd><Rich text={profile.specs[key]} /></dd></div>)}</dl>
      <h3>From the outside</h3>
      <Anatomy device={device.id} views={profile.outside} />
      <div className={s.tour}><h3>{tour.action}</h3><p className="muted">Here is what happens, in order.</p></div>
      <ScrollStory compact side="left" steps={tour.steps}>
        {(step) => <DeviceArt device={device} xray="on" active={tour.steps[step].parts} className={s.storyArt} />}
      </ScrollStory>
      <h3>How it got here</h3>
      <ol className={e.history}>{overview.evolution.map((x) => <li key={x.when}><strong>{x.when}</strong><span><Rich text={x.what} /></span></li>)}</ol>
    </div>
  )
}

function Inside({ profile, mode, open, setOpen }: { profile: DeviceProfile; mode: Mode; open?: string; setOpen: (id?: string) => void }) {
  const { hardware } = profile
  return (
    <div className={e.stack}>
      <Blocks mode={mode} blocks={hardware.intro} />
      <Explorer diagram={hardware.diagram} components={hardware.components} picked={open} onPick={setOpen} />
      <h3>Its electronics</h3>
      <Electronics electronics={profile.electronics} mode={mode} />
      <h3>Its processors</h3>
      <Computing computing={profile.computing} mode={mode} />
      {hardware.tradeoffs && <><h3>What the engineers had to trade</h3><Blocks mode={mode} blocks={hardware.tradeoffs} /></>}
    </div>
  )
}

const TopicLinks = ({ title, ids }: { title: string; ids: string[] }) => ids.length > 0 && <div><h3>{title}</h3><ul>{ids.map((id) => <li key={id}><Go to={topicHref(topic(id))}>{topic(id).name}</Go><span>{topic(id).summary}</span></li>)}</ul></div>

function Onward({ device, profile }: { device: Device; profile: DeviceProfile }) {
  const { learn } = profile
  /** Topics of this device, the most important first. Lessons follow the same order. */
  const about = [...new Set([...device.topics, ...learn.first, ...learn.further, ...learn.security, ...profile.hardware.components.flatMap((x) => x.topic ?? [])])]
  const near = (x: { topic: string }) => (about.includes(x.topic) ? about.indexOf(x.topic) : about.length)
  const chosen = new Map(learn.see.map((x) => [x.to, x.why]))
  const byNearness = [...lessons].sort((a, b) => near(a) - near(b))
  const picked = (x: { id: string }) => chosen.has(`/learn/${x.id}`)
  const read = [...byNearness.filter(picked), ...byNearness.filter((x) => about.includes(x.topic) && !picked(x))].slice(0, 6)
  const tools = labs.filter((x) => about.includes(x.topic) && !chosen.has(`/lab/${x.id}`))
  const pairs = [...deviceComparisons.filter((x) => x.devices.includes(device.id)), ...comparisons.filter((x) => profile.hardware.tradeoffs?.some((b) => typeof b !== 'string' && b.type === 'compare' && b.id === x.id))]
  const cases = casesOf(device.id), stories = scenariosWith(device.id)
  const next = deviceAfter(device)
  return (
    <div className={e.stack}>
      <div className={e.next}>
        {read.length > 0 && <div><h3>Lessons that explain it</h3><ul>{read.map((x) => <li key={x.id}><Go to={`/learn/${x.id}`}>{x.title}</Go><span>{chosen.get(`/learn/${x.id}`) ?? x.summary}</span></li>)}</ul></div>}
        <div><h3>Things to try</h3><ul>{learn.see.filter((x) => !x.to.startsWith('/learn/')).map((x) => <li key={x.to}><Go to={x.to}>{x.label}</Go><span>{x.why}</span></li>)}{tools.map((x) => <li key={x.id}><Go to={`/lab/${x.id}`}>{x.name}</Go><span>{x.summary}</span></li>)}</ul></div>
        {stories.length > 0 && <div><h3>Its part in a larger story</h3><ul>{stories.map((x) => <li key={x.id}><Go to={`/how-things-work/scenarios/${x.id}`}>{x.title}</Go><span>{x.summary}</span></li>)}</ul></div>}
        {(cases.length > 0 || pairs.length > 0) && <div><h3>Compare, and see a real one</h3><ul>{cases.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`}>Case study: {x.name}</Go><span>{x.question}</span></li>)}{pairs.map((x) => <li key={x.id}><Go to={`/how-things-work/compare?pair=${x.id}`}>{x.title}</Go></li>)}<li><Go to={`/how-things-work/compare?a=${device.id}&b=${device.related[0]}`}>Compare it with another device</Go></li></ul></div>}
        <TopicLinks title="Helps to know first" ids={learn.first} />
        <TopicLinks title="To go deeper" ids={learn.further} />
        <TopicLinks title="Keeping it safe" ids={learn.security} />
      </div>
      <h3>Words used here</h3>
      <p className={e.terms}>{learn.terms.map((id) => <TermLink key={id} id={id}>{getTerm(id)!.name}</TermLink>)}</p>
      <h3>Similar devices</h3>
      <ul className={e.similar}>{device.related.flatMap((id) => getDevice(id) ?? []).map((d) => <li key={d.id}><Go to={`/how-things-work/${d.id}`} data-xray><DeviceArt device={d} xray="hover" />{d.name}</Go></li>)}</ul>
      <Expand title="Sources"><References list={profile.references} /></Expand>
      <Go to={`/how-things-work/${next.id}`} className={s.next} data-xray>
        <div><span className="muted">Next</span><strong>{next.question}</strong></div>
        <DeviceArt device={next} xray="hover" />
      </Go>
    </div>
  )
}

function Page({ device, profile }: { device: Device; profile: DeviceProfile }) {
  const shelf = category(device.category)
  usePage(device.name, [{ label: 'How things work', to: '/how-things-work' }, { label: shelf.name, to: `/how-things-work?category=${shelf.id}` }, { label: device.name }], { href: `/how-things-work/${device.id}`, title: device.name, type: 'device' }, 'machines')
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState<string>()
  const [contents, setContents] = useState(false)
  const { mode, change, current } = useReading(stages)
  const part = params.get('part') ?? undefined
  const pick = (id?: string) => setParams(!id || id === part ? {} : { part: id }, { replace: true, preventScrollReset: true })
  const explain = (component: string) => {
    setOpen(profile.hardware.components.some((x) => x.id === component) ? component : undefined)
    glideTo(() => document.querySelector(`#components [data-part="${component}"]`) ?? document.getElementById('components'), 'start')
  }
  const at = stages.findIndex((x) => x.id === current)
  const seen = stages.slice(0, at + 1).map((x) => x.id)
  const switcher = <Segmented label="Explanation level" value={mode} onChange={change} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
  const bodies = {
    understand: <Overview device={device} profile={profile} />,
    components: <Inside profile={profile} mode={mode} open={open} setOpen={setOpen} />,
    flow: <Flows profile={profile} />,
    software: <Software software={profile.software} />,
    connections: <Connections profile={profile} mode={mode} />,
    security: <><Security security={profile.security} mode={mode} />{securityCases.filter((x) => x.device === device.id).map((x) => <p key={x.id} style={{ marginTop: 'var(--s5)' }}><Go className="link" to={securityCaseHref(x)}>{x.title}, layer by layer</Go>: borders, threats and what is worth doing.</p>)}</>,
    next: <Onward device={device} profile={profile} />,
  }
  return (
    <article data-tone="machines">
      <HeaderTools><div className={l.headerSwitch}>{switcher}</div></HeaderTools>
      <header className={`wrap ${s.head}`}>
        <h1>{device.question}</h1>
        <p className="lead">{device.summary}</p>
        <div className={s.meta}>
          <span>{levels[device.level].name}</span>
          <EvidenceBadge is="representative" /><span>{evidence.representative.meaning}</span>
        </div>
      </header>
      <Viewer device={device} part={part} onPart={pick} onExplain={explain} />
      <div className={`wrap ${l.body}`} style={{ paddingTop: 'var(--s8)', columnGap: 'var(--s7)' }}>
        <nav className={l.rail} aria-label="On this page"><Contents sections={stages} seen={seen} current={current} /></nav>
        <div className={l.sections}>
          {stages.map((x) => <section key={x.id} id={x.id} data-section={x.id} className={l.section} aria-labelledby={`${x.id}-title`}><h2 id={`${x.id}-title`}>{x.title}</h2>{bodies[x.id]}</section>)}
        </div>
      </div>
      <div className={l.float}>
        <button type="button" onClick={() => setContents(true)} aria-label={`Part ${at + 1} of ${stages.length}: ${stages[at].title}. Show all parts.`}><ArrowUpDown size={16} strokeWidth={1.75} /><span>{stages[at].title}</span></button>
        {switcher}
      </div>
      <Dialog title="On this page" open={contents} onClose={() => setContents(false)}><Contents sections={stages} seen={seen} current={current} onPick={() => setContents(false)} /></Dialog>
      <div className={c.end} />
    </article>
  )
}

export function Component() {
  const device = getDevice(useParams().id!)
  const profile = useLoaderData<typeof loader>()
  return device && profile?.id === device.id ? <Page key={device.id} device={device} profile={profile} /> : <NotFound />
}
