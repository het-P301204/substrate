import { getFault } from '@/networks/faults/catalogue'
import { networkAreaIds } from '@/networks/areas/ids'
import { getNetworkProject } from '@/networks/projects/catalogue'
import { hasProtocol } from '@/networks/protocols/catalogue'
import { hasNetworkTable } from '@/networks/tables/catalogue'
import { hasNetworkTool } from '@/networks/tools/catalogue'
import { getSystemProject } from '@/systems/projects/catalogue'
import { systemAreaIds } from '@/systems/areas/ids'
import { hasTable } from '@/systems/tables/catalogue'
import { hasTool } from '@/systems/tools/catalogue'
import { getCase } from '@/devices/device-case-studies'
import { getScenario } from '@/devices/device-scenarios'
import { hasFlaw } from '@/security/flaws/catalogue'
import { getIncident } from '@/security/incidents/catalogue'
import { getSecurityCase } from '@/security/cases/catalogue'
import { getSecurityProject } from '@/security/projects/catalogue'
import { hasSecurityTable } from '@/security/tables/catalogue'
import { hasSecurityTool } from '@/security/toolkit/catalogue'
import { securityAreaIds } from '@/security/areas/ids'
import { getDevice, getLab, getLesson, getTopic, sectionTitles } from '@/content'
import { getExperiment, getRoom } from '@/labs/experiments'
import { getVisualization } from '@/visualizations'
import { areaIds } from './areas/ids'
import { getDesignSummary } from './design/catalogue'
import { getHandbook } from './handbook/catalogue'
import { getProject } from './projects/catalogue'

/** True when an address inside the app leads to a page that exists. */
export function resolves(href: string): boolean {
  const [path, hash] = href.split('#'), [, kind, a, b] = path.split(/[/?]/)
  switch (kind) {
    case 'learn': return !!getLesson(a) && (!hash || (hash in sectionTitles && getLesson(a)!.sections.includes(hash as never)))
    case 'explore': return !!getTopic(b) && getTopic(b)!.domain === a
    case 'visualizations': return !!getVisualization(a)
    case 'how-things-work': return a === 'case-studies' ? !!getCase(b) : a === 'scenarios' ? !!getScenario(b) : !!getDevice(a)
    case 'networks':
      if (a === 'tables') return !b && (!hash || hasNetworkTable(hash))
      if (a === 'tools') return !b && (!hash || hasNetworkTool(hash))
      if (a === 'protocols') return !b && (!hash || hasProtocol(hash))
      if (!a || (['projects', 'references', 'calculator', 'troubleshoot'].includes(a) && !b)) return true
      return a === 'areas' ? networkAreaIds.includes(b as never) : a === 'projects' ? !!getNetworkProject(b) : a === 'troubleshoot' && !!getFault(b)
    case 'systems':
      if (a === 'tables') return !b && (!hash || hasTable(hash))
      if (a === 'tools') return !b && (!hash || hasTool(hash))
      if (!a || ((a === 'projects' || a === 'references') && !b)) return true
      return a === 'areas' ? systemAreaIds.includes(b as never) : a === 'projects' && !!getSystemProject(b)
    case 'security': {
      const lists: Record<string, (id: string) => boolean> = { tables: hasSecurityTable, toolkit: hasSecurityTool, flaws: hasFlaw }
      const pages: Record<string, (id: string) => boolean> = { areas: (id) => securityAreaIds.includes(id as never), projects: (id) => !!getSecurityProject(id), cases: (id) => !!getSecurityCase(id), soc: (id) => !!getIncident(id) }
      if (a in lists) return !b && (!hash || lists[a](hash))
      if (b) return !!pages[a]?.(b)
      return !a || ['projects', 'cases', 'soc', 'references', 'threat-model', 'risk', 'crypto'].includes(a)
    }
    case 'lab': return b && b !== 'bench' ? getExperiment(b)?.lab === a : !!(getLab(a) ?? getRoom(a))
    case 'engineering':
      if (!a || ((a === 'lifecycle' || a === 'references' || a === 'handbook' || a === 'design' || a === 'projects') && !b)) return true
      return a === 'areas' ? areaIds.includes(b as never) : a === 'handbook' ? !!getHandbook(b) : a === 'design' ? !!getDesignSummary(b) : a === 'projects' ? !!getProject(b) : a === 'lifecycle'
    default: return false
  }
}
