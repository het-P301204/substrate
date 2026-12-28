import { useLoaderData, useParams, type LoaderFunctionArgs } from 'react-router'
import { getDevice, getLesson, getScenario, loadScenario, scenarios, topic, topicHref, type DeviceScenario, type ScenarioSummary } from '@/content'
import { ScenarioPlayer } from '@/devices/device-explorer/ScenarioPlayer'
import e from '@/devices/device-explorer/explorer.module.css'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Blocks } from '@/components/lesson/Blocks'
import { References } from '@/components/lesson/References'
import { NetworkSection } from '@/devices/device-explorer/NetworkSection'
import { Expand } from '@/components/ui/blocks'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { NotFound } from './Fallback'
import c from './common.module.css'
import l from './lesson.module.css'
import s from './device.module.css'

export const loader = async ({ params }: LoaderFunctionArgs) => (await loadScenario(params.id!)) ?? null

function Page({ scenario, about }: { scenario: DeviceScenario; about: ScenarioSummary }) {
  usePage(about.title, [{ label: 'How things work', to: '/how-things-work' }, { label: 'Whole stories', to: '/how-things-work#scenarios' }, { label: about.title }], { href: `/how-things-work/scenarios/${about.id}`, title: about.title, type: 'device' }, 'machines')
  const { mode, setMode } = useStore()
  const next = scenarios[(scenarios.indexOf(about) + 1) % scenarios.length]
  return (
    <article data-tone="machines">
      <header className={`wrap ${s.head}`}>
        <h1>{about.question}</h1>
        <p className="lead">{about.summary}</p>
        <Segmented label="Explanation level" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
      </header>
      <div className="wrap">
        <div className={`${l.sections} ${e.stack}`}>
          <Blocks mode={mode} blocks={scenario.intro} />
          <ScenarioPlayer scenario={scenario} mode={mode} />
          {scenario.after.map((x) => <section key={x.title} className={e.stack}><h2 className={e.sub}>{x.title}</h2><Blocks mode={mode} blocks={x.blocks} /></section>)}
          {scenario.network && <NetworkSection view={scenario.network} />}
          <h3>The devices in this story</h3>
          <ul className={e.similar}>{about.devices.flatMap((id) => getDevice(id) ?? []).map((d) => <li key={d.id}><Go to={`/how-things-work/${d.id}`} data-xray><DeviceArt device={d} xray="hover" />{d.name}</Go></li>)}</ul>
          <div className={e.next}>
            <div><h3>Lessons</h3><ul>{about.lessons.map((id) => <li key={id}><Go to={`/learn/${id}`}>{getLesson(id)!.title}</Go><span>{getLesson(id)!.summary}</span></li>)}</ul></div>
            <div><h3>Topics</h3><ul>{about.topics.map((id) => <li key={id}><Go to={topicHref(topic(id))}>{topic(id).name}</Go><span>{topic(id).summary}</span></li>)}</ul></div>
          </div>
          <Expand title="Sources"><References list={scenario.references} /></Expand>
          <div className={c.buttons}><ButtonLink variant="primary" to={`/how-things-work/scenarios/${next.id}`}>Next story</ButtonLink><ButtonLink to="/how-things-work#scenarios">All stories</ButtonLink></div>
        </div>
      </div>
      <div className={c.end} />
    </article>
  )
}

export function Component() {
  const about = getScenario(useParams().id!)
  const scenario = useLoaderData<typeof loader>()
  return about && scenario?.id === about.id ? <Page key={about.id} scenario={scenario} about={about} /> : <NotFound />
}
