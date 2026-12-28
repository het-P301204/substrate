import { useSearchParams } from 'react-router'
import { categories, caseStudies, devices, devicesIn, getSubject, levels, scenarios, topic, type CategoryId } from '@/content'
import { DeviceCard } from '@/devices/device-explorer/DeviceCard'
import { recommend, visited } from '@/devices/device-explorer/recommend'
import { timeAgo, usePage, useTyped } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { normalise } from '@/lib/text'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import t from '@/components/curriculum/topics.module.css'
import c from './common.module.css'
import s from './devices.module.css'

const haystack = new Map(devices.map((d) => [d.id, normalise([d.name, d.question, d.summary, d.keywords, ...d.parts.map((p) => p.name), ...(d.inner?.parts.map((p) => p.name) ?? []), ...d.topics.map((id) => `${topic(id).name} ${getSubject(topic(id).subject)!.name}`)].join(' '))]))

export function Component() {
  usePage('How things work', [{ label: 'How things work' }])
  const [params, setParams] = useSearchParams()
  const { history, topics } = useStore()
  const get = (key: string) => params.get(key) ?? ''
  const set = (key: string, value: string) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old }, { replace: true, preventScrollReset: true })
  const [text, setText] = useTyped(get('q'), (q) => set('q', q))
  const words = normalise(get('q')).split(' ').filter(Boolean)
  const found = devices.filter((d) => (!get('category') || d.category === get('category')) && (!get('level') || d.level === Number(get('level'))) && words.every((w) => haystack.get(d.id)!.includes(w)))
  const active = !!(words.length || get('category') || get('level'))
  const lately = visited(history).slice(0, 5)
  const levelsUsed = [...new Set(devices.map((d) => d.level))].sort()
  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>See through the case</RisingText>
        <p className="lead">{devices.length} things you probably own, use or depend on. Point at one to look inside. Open it to take it apart and follow what it does, from the button you press to the server far away.</p>
        <div className={c.buttons}><ButtonLink to="#scenarios">Follow a whole story</ButtonLink><ButtonLink to="/how-things-work/compare">Compare two devices</ButtonLink><ButtonLink to="#case-studies">See real products</ButtonLink></div>
      </header>
      <div className={`wrap ${t.index}`}>
        <div className={`${t.filters} ${s.filters}`} role="group" aria-label="Filter devices">
          <label><span>Words</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="A device, a part or a topic" /></label>
          <label><span>Category</span><select value={get('category')} onChange={(e) => set('category', e.target.value)}><option value="">All ten</option>{categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label><span>Difficulty</span><select value={get('level')} onChange={(e) => set('level', e.target.value)}><option value="">Any level</option>{levelsUsed.map((n) => <option key={n} value={n}>{levels[n].name}</option>)}</select></label>
        </div>
        <p className={t.count}><span role="status">{active ? `${found.length} of ${devices.length} devices` : `All ${devices.length} devices`}</span>{active && <button type="button" className="link" onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>Clear filters</button>}</p>
      </div>
      {!active && (
        <div className={`wrap ${s.top}`}>
          <section><h2>{lately.length ? 'You might open next' : 'Start with one of these'}</h2><ul className={s.suggest}>{recommend(history, topics).map(({ device, why }) => <DeviceCard key={device.id} device={device} note={why} />)}</ul></section>
          <section className={s.lately}><h2>Recently explored</h2>{lately.length
            ? <ul>{lately.map((d) => <li key={d.id}><Go to={`/how-things-work/${d.id}`}>{d.name}<time>{timeAgo(history.find((h) => h.href === `/how-things-work/${d.id}`)!.at)}</time></Go></li>)}</ul>
            : <p className="muted">Devices you open will be listed here.</p>}</section>
        </div>
      )}
      {categories.map((shelf) => {
        const list = devicesIn(shelf.id as CategoryId).filter((d) => found.includes(d))
        return list.length > 0 && (
          <section key={shelf.id} id={shelf.id} className={`wrap ${s.shelf}`}>
            <div><h2>{shelf.name}</h2><p>{shelf.summary}</p></div>
            <ul className={s.grid}>{list.map((d) => <DeviceCard key={d.id} device={d} wide={list.length === 1 || (!active && !!d.scene)} />)}</ul>
          </section>
        )
      })}
      {!found.length && <p className={`wrap ${t.none}`}>No device fits all of these. Try another word, or clear a filter.</p>}
      <section id="scenarios" className={`wrap ${s.shelf}`}>
        <div><h2>Whole stories</h2><p>No device works alone. Each of these follows one everyday action from start to finish. You can switch things off, to see what depends on them.</p></div>
        <ul className={s.stories}>{scenarios.map((x) => <li key={x.id}><Go to={`/how-things-work/scenarios/${x.id}`}><strong>{x.question}</strong><span>{x.summary}</span></Go></li>)}</ul>
      </section>
      <section id="case-studies" className={`wrap ${s.shelf}`}>
        <div><h2>Real products, and what is known about them</h2><p>{caseStudies.length} case studies. Each fact says whether it is published, claimed, typical or unknown.</p></div>
        <ul className={s.stories}>{caseStudies.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`}><strong>{x.name}</strong><span>{x.summary}</span></Go></li>)}</ul>
      </section>
      <div className={c.end} />
    </>
  )
}
