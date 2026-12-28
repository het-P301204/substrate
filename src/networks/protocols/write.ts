import type { Reference } from '@/content/types'
import type { Protocol } from '../types'
import { protocolList } from './catalogue'

/** One protocol of the catalogue, with everything its page needs. */
export const protocol = (id: string, how: string[], parts: Protocol['parts'], when: string, security: string, trouble: string, references: Reference[], see?: string): Protocol =>
  ({ ...protocolList.find((p) => p.id === id)!, how, parts, when, security, trouble, references, ...(see ? { see } : {}) })
