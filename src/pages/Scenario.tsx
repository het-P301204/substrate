import { ArrowRight } from 'lucide-react'
import { useLoaderData, useParams, type LoaderFunctionArgs } from 'react-router'
import { getLesson, getScenario, loadScenario, scenarios, topic, topicHref, type DeviceScenario, type ScenarioSummary } from '@/content'
import { NetworkSection } from '@/devices/device-explorer/NetworkSection'
import { ScenarioPlayer } from '@/devices/device-explorer/ScenarioPlayer'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Blocks } from '@/components/lesson/Blocks'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { NotFound } from './Fallback'
import { Devices } from './machines/Onward'
import s from './scenario.module.css'

export const loader = async ({ params }: LoaderFunctionArgs) => (await loadScenario(params.id!)) ?? null

function Page({ scenario, about }: { scenario: DeviceScenario; about: ScenarioSummary }) {
  usePage(about.title, [{ label: 'How things work', to: '/how-things-work' }, { label: 'Whole stories', to: '/how-things-work#scenarios' }, { label: about.title }], { href: `/how-things-work/scenarios/${about.id}`, title: about.title, type: 'device' }, 'machines')
  const { mode, setMode } = useStore()
  const next = scenarios[(scenarios.indexOf(about) + 1) % scenarios.length]
  return (
    <article data-tone="machines">
      <div className={`wrap ${s.work}`}>
        <div className={s.title}>
          <h1 className="voice">{about.question}</h1>
          <p>{about.summary}</p>
          <Segmented label="Explanation level" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
        </div>
        <ScenarioPlayer scenario={scenario} mode={mode} />
      </div>
      <div className={`wrap ${s.behind}`}>
        <div className={s.lead}><Blocks mode={mode} blocks={scenario.intro} /><section><h2>The devices in this story</h2><Devices ids={about.devices} /></section></div>
        {scenario.after.map((x) => <section key={x.title} className={s.part}><h2>{x.title}</h2><div><Blocks mode={mode} blocks={x.blocks} /></div></section>)}
      </div>
      {scenario.network && <NetworkSection view={scenario.network} />}
      <div className={`wrap ${s.onward}`}>
        <section><h2>Lessons</h2><ul>{about.lessons.map((id) => <li key={id}><Go to={`/learn/${id}`}>{getLesson(id)!.title}</Go><span>{getLesson(id)!.summary}</span></li>)}</ul></section>
        <section><h2>Topics</h2><ul>{about.topics.map((id) => <li key={id}><Go to={topicHref(topic(id))}>{topic(id).name}</Go><span>{topic(id).summary}</span></li>)}</ul></section>
        <Expand title="Sources"><References list={scenario.references} /></Expand>
      </div>
      <nav className={s.next} aria-label="More stories"><div className="wrap">
        <Go to={`/how-things-work/scenarios/${next.id}`}><span>Next story</span><strong className="voice">{next.question}</strong><ArrowRight size={34} strokeWidth={1.4} aria-hidden /></Go>
        <Go to="/how-things-work#scenarios" className="link">All stories</Go>
      </div></nav>
    </article>
  )
}

export function Component() {
  const about = getScenario(useParams().id!)
  const scenario = useLoaderData<typeof loader>()
  return about && scenario?.id === about.id ? <Page key={about.id} scenario={scenario} about={about} /> : <NotFound />
}
