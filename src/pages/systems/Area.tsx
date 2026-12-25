import { useParams } from 'react-router'
import { getSystemArea, systemAreas } from '@/systems'
import { NotFound } from '../Fallback'
import { AreaView } from '../engineering/AreaView'

export function Component() { const a = getSystemArea(useParams().id!); return a ? <AreaView key={a.id} a={a} areas={systemAreas} home={{ label: 'Computers and systems', to: '/systems' }} tone={['computer-fundamentals', 'digital-architecture', 'processor-architecture', 'instruction-sets', 'assembly', 'memory-architecture', 'gpu-computing', 'motherboard-architecture'].includes(a.id) ? 'logic' : 'code'} /> : <NotFound /> }
