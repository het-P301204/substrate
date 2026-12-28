import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { getSystemProject, loadSystemProject, systemProjects } from '@/systems'
import { NotFound } from '../Fallback'
import { ProjectView } from './ProjectView'

export const loader = ({ params }: LoaderFunctionArgs) => loadSystemProject(params.id!)
export function Component() { const p = useLoaderData<typeof loader>(), summary = p && getSystemProject(p.id); return summary ? <ProjectView key={p.id} p={p} summary={summary} all={systemProjects} home={{ label: 'Computers and systems', to: '/systems' }} /> : <NotFound /> }
