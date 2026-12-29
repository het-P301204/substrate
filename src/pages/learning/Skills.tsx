import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useRecords } from '@/learning/records'
import { getSkill, levelFrom, levelOrder, proofOf, skillGroups, skillLevels, skills } from '@/learning/skills'
import type { SkillGroup } from '@/learning/types'
import { glideTo, useMedia, usePage } from '@/lib/hooks'
import { Head } from '@/components/learning/parts'
import { Proof, Steps } from './SkillProof'
import s from './skills.module.css'

const groups = Object.keys(skillGroups) as SkillGroup[]

export function Component() {
  usePage('Skills', [{ label: 'My learning', to: '/learning' }, { label: 'Skills' }], { href: '/learning/skills', title: 'Skills', type: 'learning' })
  const r = useRecords(), { hash, key } = useLocation(), navigate = useNavigate(), wide = useMedia('(min-width: 1001px)')
  const all = useMemo(() => new Map(skills.map((k) => { const p = proofOf(k.id, r); return [k.id, { p, level: levelFrom(p) }] })), [r]), at = (id: string) => levelOrder.indexOf(all.get(id)!.level)
  // Beside the board there is always one skill in view: the one asked for, or the one that has come furthest.
  const asked = getSkill(hash.slice(1))?.id, [closed, setClosed] = useState(false), best = useMemo(() => [...skills].sort((a, b) => at(b.id) - at(a.id))[0].id, [all]), shown = closed ? undefined : asked ?? (wide ? best : undefined)
  // A link such as /learning/skills#routing opens that skill, also when it is followed twice.
  useEffect(() => { setClosed(false); if (!asked) return; const t = glideTo(() => document.getElementById(asked), wide ? 'nearest' : 'start'); return () => clearTimeout(t) }, [hash, key])
  const open = (id: string) => (id === shown && !wide ? setClosed(true) : navigate(`#${id}`, { replace: true, preventScrollReset: true })), detail = (id: string) => { const x = all.get(id)!; return <Proof key={id} k={getSkill(id)!} p={x.p} level={x.level} /> }
  return (
    <>
      <Head title="Skills">A skill is something you can do, and reading alone does not give it. That is why no step here can be set by hand: each one follows from what you did.</Head>
      <ol className={s.stair} aria-label="The five steps, and how many skills stand on each">{levelOrder.map((x, i) => { const n = skills.filter((k) => at(k.id) === i).length; return <li key={x} data-level={x}><b data-none={!n}>{n}</b><strong>{skillLevels[x].name}</strong><span>{i ? skillLevels[levelOrder[i - 1]].needs : 'Where everything begins.'}</span><i aria-hidden /></li> })}</ol>
      <div className={s.board}>
        <div className={s.groups}>{groups.map((g) => { const own = skills.filter((k) => k.group === g), begun = own.filter((k) => at(k.id) > 0).length; return (
          <section key={g} id={`group-${g}`}><h2>{skillGroups[g]}<small>{begun ? `${begun} of ${own.length} begun` : 'none begun'}</small></h2>
            <ul>{own.map((k) => { const x = all.get(k.id)!, on = shown === k.id; return <li key={k.id} id={k.id}><button type="button" aria-expanded={on} data-level={x.level} onClick={() => open(k.id)}><Steps level={x.level} /><span>{k.name}<small>{skillLevels[x.level].name}</small></span></button>{on && !wide && detail(k.id)}</li> })}</ul>
          </section>) })}</div>
        {wide && shown && <aside className={s.aside} aria-label={`Proof for ${getSkill(shown)!.name}`} tabIndex={0}>{detail(shown)}</aside>}
      </div>
    </>
  )
}
