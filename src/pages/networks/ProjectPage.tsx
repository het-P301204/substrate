import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { loadNetworkProject, networkProjects } from '@/networks/projects'
import { NotFound } from '../Fallback'
import { ProjectView } from '../systems/ProjectView'

export const loader = ({ params }: LoaderFunctionArgs) => loadNetworkProject(params.id!)
export function Component() { const p = useLoaderData<typeof loader>(), summary = p && networkProjects.find((x) => x.id === p.id); return summary ? <ProjectView key={p.id} p={p} summary={summary} all={networkProjects} home={{ label: 'Networks and internet', to: '/networks' }} tone="connection" /> : <NotFound /> }
