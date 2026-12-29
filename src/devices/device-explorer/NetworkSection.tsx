import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import type { NetworkView } from '../types'
import s from './network.module.css'

const Named = ({ list }: { list: NetworkView['devices'] }) => <ul>{list.map((x) => <li key={x.name}>{x.to ? <Go to={x.to}>{x.name}</Go> : <strong>{x.name}</strong>}<span><Rich text={x.job} /></span></li>)}</ul>
/** The same story, as a network engineer looks at it: boxes, languages, borders, faults. */
export function NetworkSection({ view }: { view: NetworkView }) {
  return (
    <section className={s.network} aria-labelledby="network-title">
      <div className="wrap">
        <h2 id="network-title">As a network engineer sees it</h2>
        <div className={s.lists}><div><h3>Every device</h3><Named list={view.devices} /></div><div><h3>Every protocol</h3><Named list={view.protocols} /></div><div data-trust><h3>Where trust changes</h3><ul>{view.boundaries.map((x) => <li key={x.between}><strong>{x.between}</strong><span><Rich text={x.guard} /></span></li>)}</ul></div></div>
        <div className={s.fault}>
          <div><h3>What can fail, and how it looks</h3>
            <div className={s.table} tabIndex={0} role="region" aria-label="What can fail"><table><thead><tr><th scope="col">What fails</th><th scope="col">What you see</th><th scope="col">Where to look</th></tr></thead><tbody>{view.failures.map((x) => <tr key={x.what}><th scope="row">{x.what}</th><td><Rich text={x.shows} /></td><td><Rich text={x.look} /></td></tr>)}</tbody></table></div>
          </div>
          <div><h3>Finding the fault, in this order</h3><ol>{view.troubleshooting.map((x) => <li key={x}><Rich text={x} /></li>)}</ol></div>
        </div>
      </div>
    </section>
  )
}
