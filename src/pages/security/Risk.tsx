import { useState } from 'react'
import { cisNames, companyRisks, covered, csfNames, DAYS, measureList, treat, type Handling } from '@/security/risks'
import { answerNames, grade } from '@/security/threats'
import { usePage } from '@/lib/hooks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { IndexHead } from '../engineering/frame'
import { Grade } from './parts'
import s from './risk.module.css'
import t from './threats.module.css'

/** Five by five. Each risk stands in its cell with its number, before and after. */
const Matrix = ({ title, at }: { title: string; at: { n: number; l: number; h: number; out: boolean }[] }) => (
  <figure className={s.matrix}>
    <figcaption>{title}</figcaption>
    <table><tbody>{[5, 4, 3, 2, 1].map((l) => <tr key={l}><th scope="row">{l === 5 ? 'often' : l === 1 ? 'rarely' : <span className="sr-only">{l}</span>}</th>{[1, 2, 3, 4, 5].map((h) => <td key={h} data-grade={grade(l * h)}>{at.filter((r) => !r.out && r.l === l && r.h === h).map((r) => <b key={r.n}>{r.n}</b>)}</td>)}</tr>)}<tr><td />{[1, 2, 3, 4, 5].map((h) => <th key={h} scope="col">{h === 1 ? 'light' : h === 5 ? 'severe' : <span className="sr-only">{h}</span>}</th>)}</tr></tbody></table>
  </figure>
)
const Pick = ({ label, value, onValue, options }: { label: string; value: string | number; onValue: (v: string) => void; options: [string, string][] }) => <label>{label}<select value={value} onChange={(e) => onValue(e.target.value)}>{options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
const five: [string, string][] = [1, 2, 3, 4, 5].map((v) => [String(v), String(v)])

/** Rate on the left, and see on the right at once what it does. */
export function Component() {
  usePage('Risk and controls', [{ label: 'Security', to: '/security' }, { label: 'Risk and controls' }], { href: '/security/risk', title: 'Risk and controls', type: 'engineering' }, 'connection')
  const [chosen, setChosen] = useState<string[]>([]), [how, setHow] = useState<Record<string, Handling>>({}), [rated, setRated] = useState<Record<string, [number, number]>>({}), r = treat(chosen, how, rated), over = r.days > DAYS
  const rate = (id: string, i: 0 | 1, v: number) => { const now = rated[id] ?? (({ likely, harm }) => [likely, harm] as [number, number])(companyRisks.find((k) => k.id === id)!); const next: [number, number] = [...now]; next[i] = v; setRated({ ...rated, [id]: next }) }
  const toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter((y) => y !== id) : [...chosen, id])
  return (
    <div data-tone="connection">
      <IndexHead title="Which danger do you live with?" tools={<><ButtonLink to="/learn/risk-and-governance">Read about risk first</ButtonLink><ButtonLink variant="quiet" to="/security/tables#standards">The frameworks compared</ButtonLink></>}>
        <p>Eight risks of an invented bakery, thirteen measures, and {DAYS} days of work. Rate the risks, spend the days, and look at what is left over.</p>
      </IndexHead>
      <div className={`wrap ${s.desk}`}>
        <div>
          <section aria-labelledby="risks">
            <h2 id="risks">The risks</h2><p className={s.hint}>Likelihood and harm, from 1 to 5. The values are a suggestion. Set them as you would argue for them.</p>
            <ol className={s.risks}>{r.rows.map((k) => <li key={k.id}>
              <div><h3>{k.name}</h3><p>{k.story}</p>{k.by.length > 0 && <p className={s.by}>Helped by: {k.by.join(', ')}</p>}</div>
              <div className={s.rate}>
                <Pick label="Likelihood" value={k.likely} options={five} onValue={(v) => rate(k.id, 0, Number(v))} /><Pick label="Harm" value={k.harm} options={five} onValue={(v) => rate(k.id, 1, Number(v))} />
                <Pick label="Answer" value={k.how} options={Object.entries(answerNames)} onValue={(v) => setHow({ ...how, [k.id]: v as Handling })} />
                <p><Grade n={k.before} /><span aria-hidden>→</span><span className="sr-only">becomes</span><Grade n={k.after} /></p>
              </div>
            </li>)}</ol>
            <p className={s.small}>Sharing, for example with an insurance, takes one step from the harm and nothing from the likelihood. Avoiding means giving something up: no web shop, no risk of a web shop. Living with it means that no measure is counted, and that somebody has signed it.</p>
          </section>
          <section aria-labelledby="measures">
            <h2 id="measures">The measures</h2><p className={s.hint}>Each block is a day of work. {r.days} of {DAYS} are spent.</p>
            <ul className={s.measures}>{measureList.map((m) => { const on = chosen.includes(m.id); return <li key={m.id}><button type="button" aria-pressed={on} onClick={() => toggle(m.id)}><i aria-hidden>{Array.from({ length: m.days }, (_, i) => <b key={i} />)}</i><strong>{m.name}</strong><em>{m.days} {m.days === 1 ? 'day' : 'days'}{on ? ', chosen' : ''}</em><span>{m.why}</span></button></li> })}</ul>
          </section>
        </div>
        <aside className={s.result} aria-label="What it adds up to">
          <div className={s.budget} data-over={over}><h2>{r.days} of {DAYS} days</h2><i aria-hidden>{Array.from({ length: Math.max(DAYS, r.days) }, (_, i) => <b key={i} data-on={i < r.days} data-over={i >= DAYS} />)}</i>
            <p role="status">{over ? `${r.days} days are planned, and there are ${DAYS}. Something has to wait.` : `${r.days} of ${DAYS} days are spent. ${r.worst >= 20 ? 'At least one risk is still critical.' : r.worst >= 12 ? 'At least one risk is still high.' : 'No risk is left above medium.'}`}</p></div>
          <Matrix title={`Before: ${r.before} in all`} at={r.rows.map((k, i) => ({ n: i + 1, l: k.likely, h: k.harm, out: false }))} />
          <Matrix title={`After: ${r.after} in all`} at={r.rows.map((k, i) => ({ n: i + 1, l: k.l, h: k.h, out: k.how === 'avoid' }))} />
          <Button variant="quiet" onClick={() => { setChosen([]); setHow({}); setRated({}) }}>Start again</Button>
        </aside>
      </div>
      <section className={`wrap ${s.words}`} aria-labelledby="words">
        <p className={s.small}>In the two pictures, up means more likely, and to the right more harm. What was there before is called inherent risk, what is left is residual risk. The numbers put things in an order, and measure nothing: a 10 is not half of a 20.</p>
        <h2 id="words">The same work in the words of three frameworks</h2>
        <p className={s.hint}>Whoever is asked “do you follow the framework?” has to translate. This is what such a translation looks like.</p>
        <ul className={s.functions}>{covered(chosen).map((f) => <li key={f.id} data-on={f.count > 0}><strong>{f.name}</strong><span>{f.count ? `${f.count} chosen` : 'nothing yet'}</span></li>)}</ul>
        <div className={t.scroll} tabIndex={0} role="region" aria-label="Mapping"><table className={t.threats}><thead><tr><th scope="col">Measure</th><th scope="col">NIST Cybersecurity Framework 2.0</th><th scope="col">CIS Controls 8.1</th><th scope="col">NIST SP 800-53</th></tr></thead><tbody>{measureList.map((m) => <tr key={m.id} data-on={chosen.includes(m.id)}><th scope="row">{m.name}</th><td data-name="NIST CSF">{m.csf}, {csfNames[m.csf]}</td><td data-name="CIS">{m.cis}, {cisNames[m.cis]}</td><td data-name="SP 800-53">{m.sp}</td></tr>)}</tbody></table></div>
        <p className={s.small}>The assignment is ours, one entry for each measure, although most fit several. The three do not replace each other: the framework describes results, the CIS Controls are a list of work in a sensible order, and SP 800-53 is a large catalogue to choose from. Doing this exercise certifies nobody.</p>
      </section>
    </div>
  )
}
