import { rooms } from '@/labs/experiments'
import { usePage } from '@/lib/hooks'
import { IndexHead } from './engineering/frame'
import { Index } from './lab/Index'

export function Component() {
  usePage('Experiments', [])
  return <div data-tone="logic"><IndexHead title="Experiments"><p>Each has a question, steps that tick themselves, and an explanation at the end. They belong to {rooms.length} laboratories.</p></IndexHead><Index /></div>
}
