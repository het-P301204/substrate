import { useParams } from 'react-router'
import { areas, getArea } from '@/engineering'
import { NotFound } from '../Fallback'
import { AreaView } from './AreaView'

export function Component() { const a = getArea(useParams().id!); return a ? <AreaView key={a.id} a={a} areas={areas} home={{ label: 'Hardware engineering', to: '/engineering' }} tone="matter" /> : <NotFound /> }
