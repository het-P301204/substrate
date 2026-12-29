import { categories, category, devicesIn, levels, type CategoryId, type Device } from '@/content'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { Rise } from '@/components/stage/kit'
import { Go } from '@/components/ui/Go'
import s from './vitrines.module.css'

/** How much of a row each case takes. The order of the categories stays. */
const width: Record<CategoryId, 'full' | 'more' | 'less'> = {
  'personal-computing': 'more', mobile: 'less', wearables: 'full', 'smart-home': 'full', networking: 'full', 'consumer-electronics': 'less', robotics: 'more', automotive: 'less', servers: 'more', industrial: 'full',
}

const Entry = ({ device, lead }: { device: Device; lead?: boolean }) => (
  <li data-lead={lead}>
    <Go to={`/how-things-work/${device.id}`} data-xray><DeviceArt device={device} xray="hover" /><span className={s.name}><strong>{device.name}</strong><em className="voice">{device.question}</em><small className="data">{levels[device.level].name}</small></span></Go>
  </li>
)

/** Ten glass cases, one for each category, and no two of the same build. */
export function Vitrines() {
  return (
    <div className={s.hall}>
      {categories.map((x) => {
        const list = devicesIn(x.id), size = width[x.id], [first, ...rest] = list, led = size === 'full' && list.length > 2
        return (
          <Rise as="section" key={x.id} className={s.vitrine}>
            <div id={x.id} className={s.case} data-width={size} data-n={list.length} data-led={led}>
              <div className={s.head}><h3>{x.name}</h3><p>{x.summary}</p></div>
              {led && <ul className={s.first}><Entry device={first} lead /></ul>}
              <ul className={s.shelf}>{(led ? rest : list).map((d) => <Entry key={d.id} device={d} lead={list.length === 1} />)}</ul>
            </div>
          </Rise>
        )
      })}
    </div>
  )
}

/** What a search leaves over: plain rows, so that many fit on one screen. */
export const Found = ({ list }: { list: Device[] }) => (
  <ul className={s.found}>{list.map((d) => <li key={d.id}><Go to={`/how-things-work/${d.id}`} data-xray><DeviceArt device={d} xray="hover" /><span className={s.name}><strong>{d.name}</strong><em className="voice">{d.question}</em><small className="data">{category(d.category).name}, {levels[d.level].name}</small></span></Go></li>)}</ul>
)
