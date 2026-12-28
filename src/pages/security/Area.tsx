import { useParams } from 'react-router'
import { levels } from '@/content'
import { getSecurityArea, securityAreas } from '@/security'
import { NotFound } from '../Fallback'
import { AreaView } from '../engineering/AreaView'

export function Component() {
  const a = getSecurityArea(useParams().id!)
  if (!a) return <NotFound />
  return <AreaView key={a.id} a={a} areas={securityAreas} home={{ label: 'Security', to: '/security' }} tone="connection" more={<div className="wrap"><p className="muted">Level: {levels[a.level].name}. {levels[a.level].meaning}</p></div>} />
}
