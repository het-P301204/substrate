import { getSystemProject } from '@/systems/projects/catalogue'
import { systemAreaIds } from '@/systems/areas/ids'
import { hasTable } from '@/systems/tables/catalogue'
import { hasTool } from '@/systems/tools/catalogue'
import { getCase } from '@/devices/device-case-studies'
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
    case 'how-things-work': return a === 'case-studies' ? !!getCase(b) : !!getDevice(a)
    case 'systems':
      if (a === 'tables') return !b && (!hash || hasTable(hash))
      if (a === 'tools') return !b && (!hash || hasTool(hash))
      if (!a || ((a === 'projects' || a === 'references') && !b)) return true
      return a === 'areas' ? systemAreaIds.includes(b as never) : a === 'projects' && !!getSystemProject(b)
    case 'lab': return b && b !== 'bench' ? getExperiment(b)?.lab === a : !!(getLab(a) ?? getRoom(a))
    case 'engineering':
      if (!a || ((a === 'lifecycle' || a === 'references' || a === 'handbook' || a === 'design' || a === 'projects') && !b)) return true
      return a === 'areas' ? areaIds.includes(b as never) : a === 'handbook' ? !!getHandbook(b) : a === 'design' ? !!getDesignSummary(b) : a === 'projects' ? !!getProject(b) : a === 'lifecycle'
    default: return false
  }
}
