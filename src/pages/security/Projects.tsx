import { useSearchParams } from 'react-router'
import { securityProjectHref, securityProjects } from '@/security'
import { systemPlaces, type SystemProjectLevel, type SystemProjectPlace } from '@/systems'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import { ProjectGroup, ProjectLines, hardOf } from '../engineering/ProjectList'

const steps: Record<SystemProjectLevel, { name: string; about: string }> = {
  beginner: { name: 'Beginner', about: 'One idea each, and an afternoon.' },
  intermediate: { name: 'Intermediate', about: 'Small programs and careful looking, each with something planted that you have to find.' },
  advanced: { name: 'Advanced', about: 'Whole designs and reports. The programs prove that they notice what they should, and stay quiet otherwise.' },
}
export function Component() {
  usePage('Security projects', [{ label: 'Security', to: '/security' }, { label: 'Projects' }], undefined, 'connection')
  const [params, setParams] = useSearchParams(), place = (['browser', 'computer', 'linux'].find((x) => x === params.get('on')) ?? 'all') as 'all' | SystemProjectPlace
  const ticked = useStore((state) => state.projects), groups = (Object.keys(steps) as SystemProjectLevel[]).map((level) => ({ level, list: securityProjects.filter((p) => p.level === level && (place === 'all' || p.place === place)) })).filter((g) => g.list.length)
  return (
    <div data-tone="connection">
      <IndexHead title="Practise on what is yours" tools={<><Segmented label="Where it runs" value={place} onChange={(v) => setParams(v === 'all' ? {} : { on: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'browser', label: 'In this app' }, { value: 'computer', label: 'Any computer' }, { value: 'linux', label: 'Linux' }]} />{place !== 'all' && <p>{systemPlaces[place].about}</p>}</>}>
        <p>Twenty-eight projects. They run in this app, on paper, or as small programs on your own computer, with invented files, logs and shops. None of them touches a system of others.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail groups={[{ items: groups.map((g) => ({ id: g.level, name: steps[g.level].name, note: g.list.length })) }]} label="Levels" />
        <div>{groups.map((g) => (
          <ProjectGroup key={g.level} id={g.level} name={steps[g.level].name} about={steps[g.level].about}>
            <ProjectLines list={g.list.map((p) => ({ ...p, href: securityProjectHref(p), level: hardOf[p.level], where: /linux/i.test(p.tool) ? undefined : systemPlaces[p.place].name.replace(/^[IO]/, (c) => c.toLowerCase()), state: ticked[p.id]?.length ? 'begun' : undefined }))} />
          </ProjectGroup>
        ))}</div>
      </div>
    </div>
  )
}
