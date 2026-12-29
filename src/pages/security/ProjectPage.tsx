import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { loadSecurityProject, securityProjects } from '@/security/projects'
import { NotFound } from '../Fallback'
import { ProjectView } from '../systems/ProjectView'

export const loader = ({ params }: LoaderFunctionArgs) => loadSecurityProject(params.id!)
export function Component() { const p = useLoaderData<typeof loader>(), summary = p && securityProjects.find((x) => x.id === p.id); return summary ? <ProjectView key={p.id} p={p} summary={summary} all={securityProjects} home={{ label: 'Security', to: '/security' }} tone="connection" /> : <NotFound /> }
