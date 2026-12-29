import { usePage } from '@/lib/hooks'
import { IndexHead } from './engineering/frame'
import { Dossiers } from './machines/Editions'

export function Component() {
  usePage('Real products', [])
  return <div data-tone="machines"><IndexHead title="Real products"><p>Case studies of processors, phones, boards and systems one can buy. Each fact says whether it is published, claimed, typical or unknown.</p></IndexHead><Dossiers /></div>
}
