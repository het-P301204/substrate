import { useSearchParams } from 'react-router'
import { systemLevels, systemPlaces, systemProjectHref, systemProjects, type SystemProjectLevel, type SystemProjectPlace } from '@/systems'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import { ProjectGroup, ProjectLines, hardOf } from '../engineering/ProjectList'

export function Component() {
  usePage('Systems projects', [{ label: 'Computers and systems', to: '/systems' }, { label: 'Projects' }], undefined, 'code')
  const [params, setParams] = useSearchParams(), place = (['browser', 'computer', 'linux'].find((x) => x === params.get('on')) ?? 'all') as 'all' | SystemProjectPlace
  const ticked = useStore((state) => state.projects), groups = (Object.keys(systemLevels) as SystemProjectLevel[]).map((level) => ({ level, list: systemProjects.filter((p) => p.level === level && (place === 'all' || p.place === place)) })).filter((g) => g.list.length)
  return (
    <div data-tone="code">
      <IndexHead title="Build it small, and understand it large" tools={<><Segmented label="Where it runs" value={place} onChange={(v) => setParams(v === 'all' ? {} : { on: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'browser', label: 'In this app' }, { value: 'computer', label: 'Any computer' }, { value: 'linux', label: 'Linux' }]} />{place !== 'all' && <p>{systemPlaces[place].about}</p>}</>}>
        <p>Fifteen projects. Most of them imitate one part of a computer, so that you can see all of it at once. None is meant for real use, and each page says what a real one does differently.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail groups={[{ items: groups.map((g) => ({ id: g.level, name: systemLevels[g.level].name, note: g.list.length })) }]} label="Levels" />
        <div>{groups.map((g) => (
          <ProjectGroup key={g.level} id={g.level} name={systemLevels[g.level].name} about={systemLevels[g.level].about}>
            <ProjectLines list={g.list.map((p) => ({ ...p, href: systemProjectHref(p), level: hardOf[p.level], where: /linux/i.test(p.tool) ? undefined : systemPlaces[p.place].name.replace(/^[IO]/, (c) => c.toLowerCase()), state: ticked[p.id]?.length ? 'begun' : undefined }))} />
          </ProjectGroup>
        ))}</div>
      </div>
    </div>
  )
}
