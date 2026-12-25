import { projectHref, projectLevels, projectModes, projects, type ProjectLevel, type ProjectMode } from '@/engineering'
import { useSearchParams } from 'react-router'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from './engineering.module.css'

export function Component() {
  usePage('Engineering projects', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Projects' }], undefined, 'matter')
  const [params, setParams] = useSearchParams(), only = (['lab', 'hands'].find((x) => x === params.get('need')) ?? 'all') as 'all' | 'lab' | 'hands'
  const ticked = useStore((state) => state.projects)
  const fits = (mode: ProjectMode) => only === 'all' || (only === 'lab' ? mode !== 'physical' : mode === 'physical')
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`}>
        <RisingText>Build something</RisingText>
        <p className="lead">Twenty projects, in an order that builds up. Each page has everything from the requirements to the last test, and says how its program was checked.</p>
        <div><Segmented label="What you need" value={only} onChange={(v) => setParams(v === 'all' ? {} : { need: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'lab', label: 'Lab first' }, { value: 'hands', label: 'Real hardware' }]} /></div>
        <p className="muted small">{projectModes.both.name}: {projectModes.both.about} {projectModes.physical.name}: {projectModes.physical.about}</p>
      </header>
      {(Object.keys(projectLevels) as ProjectLevel[]).map((level) => { const list = projects.filter((p) => p.level === level && fits(p.mode)); return list.length ? (
        <section key={level} className={`wrap ${s.rowsHead}`}>
          <div><h2>{projectLevels[level].name}</h2><p>{projectLevels[level].about}</p></div>
          <ul className={s.rows}>{list.map((p) => <li key={p.id}><Go to={projectHref(p)}><strong>{p.number}. {p.title}</strong><span>{p.summary}</span><em>{ticked[p.id]?.length ? 'Begun. ' : ''}{projectModes[p.mode].name}, {p.board === 'No board' ? 'no board' : p.board}, about {p.hours} h</em></Go></li>)}</ul>
        </section>) : null })}
      <div className={c.end} />
    </div>
  )
}
