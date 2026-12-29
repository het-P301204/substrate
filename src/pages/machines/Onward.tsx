import { casesOf, comparisons, deviceAfter, getDevice, getTerm, scenariosWith, topic, topicHref, type Device, type DeviceProfile } from '@/content'
import { deviceComparisons } from '@/devices/device-comparisons'
import { Connected } from '@/components/connected/Connected'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { TermLink } from '@/components/ui/Prose'
import { DeviceArt } from '@/illustrations/DeviceArt'
import s from './onward.module.css'

const TopicLinks = ({ title, ids }: { title: string; ids: string[] }) => ids.length > 0 && <div><h3>{title}</h3><ul>{ids.map((id) => <li key={id}><Go to={topicHref(topic(id))}>{topic(id).name}</Go><span>{topic(id).summary}</span></li>)}</ul></div>

/** Drawings in a row, each leading to its device. */
export const Devices = ({ ids }: { ids: string[] }) => <ul className={s.devices}>{ids.flatMap((id) => getDevice(id) ?? []).map((d) => <li key={d.id}><Go to={`/how-things-work/${d.id}`} data-xray><DeviceArt device={d} xray="hover" />{d.name}</Go></li>)}</ul>

export function Onward({ device, profile }: { device: Device; profile: DeviceProfile }) {
  const { learn } = profile
  /** Topics of this device, the most important first. Lessons follow the same order. */
  const about = [...new Set([...device.topics, ...learn.first, ...learn.further, ...learn.security, ...profile.hardware.components.flatMap((x) => x.topic ?? [])])]
  const pairs = [...deviceComparisons.filter((x) => x.devices.includes(device.id)), ...comparisons.filter((x) => profile.hardware.tradeoffs?.some((b) => typeof b !== 'string' && b.type === 'compare' && b.id === x.id))]
  const cases = casesOf(device.id), stories = scenariosWith(device.id)
  return (
    <div className={s.onward}>
      <Connected title="Learn it, see it, try it" chosen={learn.see.map((x) => ({ to: x.to, label: x.label, why: x.why }))} topics={about} self={`/how-things-work/${device.id}`} most={5} />
      <div className={s.more}>
        {stories.length > 0 && <div><h3>Its part in a larger story</h3><ul>{stories.map((x) => <li key={x.id}><Go to={`/how-things-work/scenarios/${x.id}`}>{x.title}</Go><span>{x.summary}</span></li>)}</ul></div>}
        {(cases.length > 0 || pairs.length > 0) && <div><h3>Compare, and see a real one</h3><ul>{cases.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`}>Case study: {x.name}</Go><span>{x.question}</span></li>)}{pairs.map((x) => <li key={x.id}><Go to={`/how-things-work/compare?pair=${x.id}`}>{x.title}</Go></li>)}<li><Go to={`/how-things-work/compare?a=${device.id}&b=${device.related[0]}`}>Compare it with another device</Go></li></ul></div>}
        <TopicLinks title="Helps to know first" ids={learn.first} />
        <TopicLinks title="To go deeper" ids={learn.further} />
        <TopicLinks title="Keeping it safe" ids={learn.security} />
        <div><h3>Words used here</h3><p className={s.terms}>{learn.terms.map((id) => <TermLink key={id} id={id}>{getTerm(id)!.name}</TermLink>)}</p></div>
      </div>
      <div><h3>Similar devices</h3><Devices ids={device.related} /></div>
      <Expand title="Sources"><References list={profile.references} /></Expand>
    </div>
  )
}

/** The end of the film: the next device, across the whole width. */
export function NextDevice({ device }: { device: Device }) {
  const next = deviceAfter(device)
  return (
    <Go to={`/how-things-work/${next.id}`} className={s.next} data-xray>
      <span className="wrap"><span><span>Next, the {next.name}</span><strong className="voice">{next.question}</strong></span><DeviceArt device={next} xray="hover" /></span>
    </Go>
  )
}
