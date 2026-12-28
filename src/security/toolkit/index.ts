import type { SecurityToolPage } from '../types'
import { securityTools } from './catalogue'
import { networkAndWeb } from './network-web'
import { reverseAndBench } from './reverse-bench'
import { systemsAndForensics } from './systems-forensics'

const byId = new Map([...networkAndWeb, ...reverseAndBench, ...systemsAndForensics].map((t) => [t.id, t]))
/** What each tool is for, and what it asks of you. The outputs are made up, with names and addresses that are kept for examples. */
export const securityToolPages: SecurityToolPage[] = securityTools.flatMap((t) => byId.get(t.id) ?? [])
export * from './catalogue'
