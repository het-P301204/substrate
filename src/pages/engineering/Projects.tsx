import { useSearchParams } from 'react-router'
import { projectHref, projectLevels, projectModes, projects, type ProjectLevel, type ProjectMode } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { IndexHead, Rail } from './frame'
import f from './frame.module.css'
import { hardOf, ProjectGroup, ProjectLines } from './ProjectList'

export function Component() {
  usePage('Engineering projects', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Projects' }], undefined, 'matter')
  const [params, setParams] = useSearchParams(), only = (['lab', 'hands'].find((x) => x === params.get('need')) ?? 'all') as 'all' | 'lab' | 'hands'
  const ticked = useStore((state) => state.projects), fits = (mode: ProjectMode) => only === 'all' || (only === 'lab' ? mode !== 'physical' : mode === 'physical')
  const groups = (Object.keys(projectLevels) as ProjectLevel[]).map((level) => ({ level, list: projects.filter((p) => p.level === level && fits(p.mode)) })).filter((g) => g.list.length)
  return (
    <div data-tone="matter">
      <IndexHead title="Build something" tools={<><Segmented label="What you need" value={only} onChange={(v) => setParams(v === 'all' ? {} : { need: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'lab', label: 'Lab first' }, { value: 'hands', label: 'Real hardware' }]} /><p>{projectModes.both.name}: {projectModes.both.about} {projectModes.physical.name}: {projectModes.physical.about}</p></>}>
        <p>Twenty projects, in an order that builds up. Each page has everything from the requirements to the last test, and says how its program was checked.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail groups={[{ items: groups.map((g) => ({ id: g.level, name: projectLevels[g.level].name, note: g.list.length })) }]} label="Levels" />
        <div>{groups.map((g) => (
          <ProjectGroup key={g.level} id={g.level} name={projectLevels[g.level].name} about={projectLevels[g.level].about}>
            <ProjectLines list={g.list.map((p) => ({ ...p, href: projectHref(p), level: hardOf[p.level], tool: p.board, where: projectModes[p.mode].name.toLowerCase(), state: ticked[p.id]?.length ? 'begun' : undefined }))} />
          </ProjectGroup>
        ))}</div>
      </div>
    </div>
  )
}
