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
    case 'how-things-work': return !!getDevice(a)
    case 'lab': return b && b !== 'bench' ? getExperiment(b)?.lab === a : !!(getLab(a) ?? getRoom(a))
    case 'engineering':
      if (!a || ((a === 'lifecycle' || a === 'references' || a === 'handbook' || a === 'design' || a === 'projects') && !b)) return true
      return a === 'areas' ? areaIds.includes(b as never) : a === 'handbook' ? !!getHandbook(b) : a === 'design' ? !!getDesignSummary(b) : a === 'projects' ? !!getProject(b) : a === 'lifecycle'
    default: return false
  }
}
