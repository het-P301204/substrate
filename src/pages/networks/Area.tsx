import { useParams } from 'react-router'
import { levels } from '@/content'
import { getNetworkArea, networkAreas } from '@/networks'
import { NotFound } from '../Fallback'
import { AreaView } from '../engineering/AreaView'

export function Component() {
  const a = getNetworkArea(useParams().id!)
  if (!a) return <NotFound />
  return <AreaView key={a.id} a={a} areas={networkAreas} home={{ label: 'Networks and internet', to: '/networks' }} tone="connection" more={<div className="wrap"><p className="muted">Level: {levels[a.level].name}. {levels[a.level].meaning}</p></div>} />
}
