import { usePage } from '@/lib/hooks'
import { IndexHead } from './engineering/frame'
import { Stories } from './machines/Editions'

export function Component() {
  usePage('Everyday stories', [])
  return <div data-tone="machines"><IndexHead title="Everyday stories"><p>No device works alone. Each of these follows one everyday action from start to finish. You can switch things off, to see what depends on them.</p></IndexHead><Stories /></div>
}
