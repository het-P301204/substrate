import { useState } from 'react'
import { cisNames, companyRisks, covered, csfNames, DAYS, measureList, treat, type Handling } from '@/security/risks'
import { answerNames, grade } from '@/security/threats'
import { usePage } from '@/lib/hooks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import x from './security.module.css'

/** Five by five. Each risk stands in its cell with its number, before and after. */
function Matrix({ title, at }: { title: string; at: { n: number; l: number; h: number; out: boolean }[] }) {
  return (
    <figure className={x.matrix}>
      <figcaption>{title}</figcaption>
      <table><tbody>{[5, 4, 3, 2, 1].map((l) => <tr key={l}><th scope="row">{l === 5 ? 'often 5' : l === 1 ? 'rarely 1' : l}</th>{[1, 2, 3, 4, 5].map((h) => <td key={h} data-grade={grade(l * h)}>{at.filter((r) => !r.out && r.l === l && r.h === h).map((r) => <b key={r.n}>{r.n}</b>)}</td>)}</tr>)}<tr><td />{[1, 2, 3, 4, 5].map((h) => <th key={h} scope="col">{h === 1 ? '1 light' : h === 5 ? '5 severe' : h}</th>)}</tr></tbody></table>
    </figure>
  )
}
export function Component() {
  usePage('Risk and controls', [{ label: 'Security', to: '/security' }, { label: 'Risk and controls' }], { href: '/security/risk', title: 'Risk and controls', type: 'engineering' }, 'connection')
  const [chosen, setChosen] = useState<string[]>([]), [how, setHow] = useState<Record<string, Handling>>({}), [rated, setRated] = useState<Record<string, [number, number]>>({}), r = treat(chosen, how, rated), over = r.days > DAYS
  const rate = (id: string, i: 0 | 1, v: number) => { const now = rated[id] ?? (({ likely, harm }) => [likely, harm] as [number, number])(companyRisks.find((k) => k.id === id)!); const next: [number, number] = [...now]; next[i] = v; setRated({ ...rated, [id]: next }) }
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Which danger do you live with?</RisingText>
        <p className="lead">Eight risks of an invented bakery, thirteen measures, and {DAYS} days of work. Rate the risks, spend the days, and look at what is left over.</p>
        <div className={c.buttons}><ButtonLink to="/learn/risk-and-governance">Read about risk first</ButtonLink><ButtonLink variant="quiet" to="/security/tables#standards">The frameworks compared</ButtonLink></div>
      </header>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>The risks</h2>
        <p className="muted" style={{ maxWidth: '68ch' }}>Likelihood and harm, from 1 to 5. The values are a suggestion. Set them as you would argue for them.</p>
        <ol className={x.risks}>{r.rows.map((k) => <li key={k.id}>
          <div><h3>{k.name}</h3><p>{k.story}</p>{k.by.length > 0 && <p className="small"><strong>Helped by:</strong> {k.by.join(', ')}</p>}</div>
          <div className={x.rate}>
            <label>Likelihood<select value={k.likely} onChange={(e) => rate(k.id, 0, Number(e.target.value))}>{[1, 2, 3, 4, 5].map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Harm<select value={k.harm} onChange={(e) => rate(k.id, 1, Number(e.target.value))}>{[1, 2, 3, 4, 5].map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Answer<select value={k.how} onChange={(e) => setHow({ ...how, [k.id]: e.target.value as Handling })}>{(Object.entries(answerNames) as [Handling, string][]).map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
            <p><span className={x.grade} data-grade={grade(k.before)}>{k.before} {grade(k.before)}</span> → <span className={x.grade} data-grade={k.after ? grade(k.after) : 'low'}>{k.after ? `${k.after} ${grade(k.after)}` : 'gone'}</span></p>
          </div>
        </li>)}</ol>
        <p className="muted small" style={{ maxWidth: '68ch' }}>Sharing, for example with an insurance, takes one step from the harm and nothing from the likelihood. Avoiding means giving something up: no web shop, no risk of a web shop. Living with it means that no measure is counted, and that somebody has signed it.</p>
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>The measures</h2>
        <p role="status" className={x.verdict} data-ok={over ? false : r.worst < 12 ? true : undefined}>{over ? `${r.days} days are planned, and there are ${DAYS}. Something has to wait.` : `${r.days} of ${DAYS} days are spent. ${r.worst >= 20 ? 'At least one risk is still critical.' : r.worst >= 12 ? 'At least one risk is still high.' : 'No risk is left above medium.'}`}</p>
        <ul className={x.measures}>{measureList.map((m) => { const on = chosen.includes(m.id); return <li key={m.id}><button type="button" aria-pressed={on} onClick={() => setChosen(on ? chosen.filter((y) => y !== m.id) : [...chosen, m.id])}><strong>{m.name}</strong><em>{m.days} {m.days === 1 ? 'day' : 'days'}{on ? ', chosen' : ''}</em><span>{m.why}</span></button></li> })}</ul>
        <div className={c.buttons}><Button variant="quiet" onClick={() => { setChosen([]); setHow({}); setRated({}) }}>Start again</Button></div>
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Before and after</h2>
        <div className={x.two}><Matrix title={`Before: ${r.before} in all`} at={r.rows.map((k, i) => ({ n: i + 1, l: k.likely, h: k.harm, out: false }))} /><Matrix title={`After: ${r.after} in all`} at={r.rows.map((k, i) => ({ n: i + 1, l: k.l, h: k.h, out: k.how === 'avoid' }))} /></div>
        <p className="muted small" style={{ maxWidth: '68ch', marginTop: 'var(--s4)' }}>Up: more likely. To the right: more harm. What was there before is called inherent risk, what is left is residual risk. The numbers put things in an order, and measure nothing: a 10 is not half of a 20.</p>
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>The same work in the words of three frameworks</h2>
        <p style={{ maxWidth: '72ch' }}>Whoever is asked “do you follow the framework?” has to translate. This is what such a translation looks like.</p>
        <ul className={x.functions}>{covered(chosen).map((f) => <li key={f.id} data-on={f.count > 0}><strong>{f.name}</strong><span>{f.count ? `${f.count} chosen` : 'nothing yet'}</span></li>)}</ul>
        <div className={x.scroll} tabIndex={0} role="region" aria-label="Mapping"><table className={x.threats}><thead><tr><th scope="col">Measure</th><th scope="col">NIST Cybersecurity Framework 2.0</th><th scope="col">CIS Controls 8.1</th><th scope="col">NIST SP 800-53</th></tr></thead><tbody>{measureList.map((m) => <tr key={m.id} data-on={chosen.includes(m.id)}><th scope="row">{m.name}</th><td data-name="NIST CSF">{m.csf}, {csfNames[m.csf]}</td><td data-name="CIS">{m.cis}, {cisNames[m.cis]}</td><td data-name="SP 800-53">{m.sp}</td></tr>)}</tbody></table></div>
        <p className="muted small" style={{ maxWidth: '72ch', marginTop: 'var(--s4)' }}>The assignment is ours, one entry for each measure, although most fit several. The three do not replace each other: the framework describes results, the CIS Controls are a list of work in a sensible order, and SP 800-53 is a large catalogue to choose from. Doing this exercise certifies nobody.</p>
      </section>
      <div className={c.end} />
    </div>
  )
}
