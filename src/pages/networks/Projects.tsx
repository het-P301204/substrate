import { useSearchParams } from 'react-router'
import { networkProjectHref, networkProjects } from '@/networks'
import { systemPlaces, type SystemProjectLevel, type SystemProjectPlace } from '@/systems'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import { ProjectGroup, ProjectLines, hardOf } from '../engineering/ProjectList'

const steps: Record<SystemProjectLevel, { name: string; about: string }> = {
  beginner: { name: 'Beginner', about: 'Two devices, one range of addresses, one question to a name server. Each fits into an evening.' },
  intermediate: { name: 'Intermediate', about: 'Plan networks with several parts, and write small programs that speak real protocols.' },
  advanced: { name: 'Advanced', about: 'Whole designs: two sites, many routers, tunnels, clouds. With checks that find your own mistakes.' },
}
export function Component() {
  usePage('Network projects', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Projects' }], undefined, 'connection')
  const [params, setParams] = useSearchParams(), place = (['browser', 'computer'].find((x) => x === params.get('on')) ?? 'all') as 'all' | SystemProjectPlace
  const ticked = useStore((state) => state.projects), groups = (Object.keys(steps) as SystemProjectLevel[]).map((level) => ({ level, list: networkProjects.filter((p) => p.level === level && (place === 'all' || p.place === place)) })).filter((g) => g.list.length)
  return (
    <div data-tone="connection">
      <IndexHead title="Build it, and prove that it works" tools={<><Segmented label="Where it runs" value={place} onChange={(v) => setParams(v === 'all' ? {} : { on: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'browser', label: 'In this app' }, { value: 'computer', label: 'Any computer' }]} />{place !== 'all' && <p>{systemPlaces[place].about}</p>}</>}>
        <p>Twenty-two projects. They run on the benches of this app, on paper, or between programs on your own computer. None of them touches a network of others.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail groups={[{ items: groups.map((g) => ({ id: g.level, name: steps[g.level].name, note: g.list.length })) }]} label="Levels" />
        <div>{groups.map((g) => (
          <ProjectGroup key={g.level} id={g.level} name={steps[g.level].name} about={steps[g.level].about}>
            <ProjectLines list={g.list.map((p) => ({ ...p, href: networkProjectHref(p), level: hardOf[p.level], where: /linux/i.test(p.tool) ? undefined : systemPlaces[p.place].name.replace(/^[IO]/, (c) => c.toLowerCase()), state: ticked[p.id]?.length ? 'begun' : undefined }))} />
          </ProjectGroup>
        ))}</div>
      </div>
    </div>
  )
}
