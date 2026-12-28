import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, ChevronsRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Button, Slider } from '@/components/ui/controls'
import { Readout, type BenchProps } from '../engine/Bench'
import { Field } from '../engine/Inspector'
import { SceneFrame } from '../engine/SceneFrame'
import type { Settings } from '../engine/types'
import { withDefaults } from '../wireless/scenes'
import { access, faults, MOST_ASKS, pageRules, PAGE, pagesOf, readAsks, SIDE, sizeName, sizes, space, spells, tally, writeAsk, type Access, type Do, type Miss, type Moment, type Pattern } from './model'
import { getScene, jobNames, jobsOf, momentsOf, pagingOf, planOf, scenes, setsOf, setsShape, slotsAt, stepOf, walkOf, walkShape, whole } from './scenes'
import b from '../engine/bench.module.css'
import s from '../internet/internet.module.css'
import own from './system.module.css'

type Set = (change: Settings, key: string) => void
interface View { v: Settings; now: number; set: Set }
const figures = (n: number) => Number(n.toPrecision(3)).toLocaleString('en-GB')
const time = (ns: number) => `${figures(ns)} ns`
const percent = (x: number) => `${figures(x * 100)}%`
const bits = (n: number, width: number) => (width > 0 ? n.toString(2).padStart(width, '0') : '')
const Verdict = ({ ok, children }: { ok?: boolean; children: ReactNode }) => <p className={s.verdict} data-ok={ok}>{children}</p>
const Table = ({ name, head, children }: { name: string; head: string[]; children: ReactNode }) => <div className={s.scroll} tabIndex={0} role="region" aria-label={name}><table className={s.table}><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
const Legend = ({ items }: { items: [mark: string, state: string, words: string][] }) => <ul className={own.legend}>{items.map(([mark, state, words]) => <li key={words}><span className={own.swatch} data-state={state} aria-hidden>{mark}</span>{words}</li>)}</ul>
/** A wide picture in a box of its own, which keeps the present moment in view. */
function Follow({ name, now, children }: { name: string; now: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!, here = el.querySelector('[data-now="true"]')
    if (!here) { if (now === 0) el.scrollLeft = 0; return }
    const a = here.getBoundingClientRect(), z = el.getBoundingClientRect()
    if (a.right > z.right - 8) el.scrollLeft += a.right - z.right + z.width / 3; else if (a.left < z.left + 40) el.scrollLeft -= z.left - a.left + z.width / 3
  }, [now])
  return <div ref={box} className={own.wide} tabIndex={0} role="region" aria-label={name}>{children}</div>
}

/** Forwards by hand, by itself, or straight to the end. */
function Stepper({ now, most, pace, unit, text, onStep }: { now: number; most: number; pace: number; unit: string; text: string; onStep: (now: number) => void }) {
  const [running, setRunning] = useState(false)
  const go = useRef(onStep)
  go.current = onStep
  const active = running && now < most
  useEffect(() => {
    if (!running) return
    if (now >= most) { setRunning(false); return }
    const id = setTimeout(() => go.current(now + 1), pace)
    return () => clearTimeout(id)
  }, [running, now, most, pace])
  const by = (n: number) => { setRunning(false); onStep(n) }
  return (
    <div className={own.stepper}>
      <div className={b.row} role="group" aria-label="Move through the run">
        <Button variant="primary" disabled={most === 0} onClick={() => { if (active) { setRunning(false); return } if (now >= most) onStep(0); setRunning(true) }}>{active ? <Pause size={16} strokeWidth={1.75} /> : <Play size={16} strokeWidth={1.75} />}{active ? 'Pause' : 'Run'}</Button>
        <Button disabled={now >= most} onClick={() => by(now + 1)}><ChevronRight size={16} strokeWidth={1.75} />One step</Button>
        <Button variant="quiet" disabled={now <= 0} onClick={() => by(now - 1)}><ChevronLeft size={16} strokeWidth={1.75} />One back</Button>
        <Button variant="quiet" disabled={now >= most} onClick={() => by(most)}><ChevronsRight size={16} strokeWidth={1.75} />To the end</Button>
        <Button variant="quiet" disabled={now <= 0} onClick={() => by(0)}><RotateCcw size={16} strokeWidth={1.75} />Reset</Button>
        <span className={b.state}>{unit} {now} of {most}</span>
      </div>
      <p className={own.story} aria-live={active ? 'off' : 'polite'}>{text}</p>
    </div>
  )
}

const marks: Record<Miss | 'hit', string> = { hit: 'H', first: 'F', conflict: 'C', capacity: 'S' }
const missWords: Record<Miss, string> = { first: 'It was never asked for before.', conflict: 'It was here, but another address wanted the same set.', capacity: 'It was here, but the cache is too small for all of them.' }
const range = (line: number, words: number) => (words === 1 ? `${line * words}` : `${line * words} to ${line * words + words - 1}`)
const fetched = (a: Access, words: number) => `RAM sends ${words === 1 ? 'number' : 'numbers'} ${range(a.line, words)}.${a.out === undefined ? '' : ` ${words === 1 ? 'Number' : 'Numbers'} ${range(a.out, words)} had to go.`}`

/** What has just happened, in one or two sentences. */
const stories: Record<string, (v: Settings, now: number) => string> = {
  walk: (v, now) => {
    const a = walkOf(v)[now - 1]
    return a ? `Row ${Math.floor(a.at / SIDE)}, column ${a.at % SIDE}, stored at address ${a.at}. ${a.hit ? 'A hit: its line is in the cache.' : `A miss. ${fetched(a, Number(v.words))}`}` : 'The cache is empty. The program is about to add up all 64 numbers.'
  },
  sets: (v, now) => {
    const a = setsOf(v)[now - 1]
    return a ? `Address ${a.at} belongs to line ${a.line}, and line ${a.line} belongs to set ${a.set}. ${a.hit ? 'A hit.' : `A miss. ${missWords[a.miss!]} ${fetched(a, 4)}`}` : `The program will ask for ${whole(v, 'count')} addresses in turn, four times over.`
  },
  translate: (v, now) => momentsOf(v)[now].text,
  replace: (v, now) => pagingOf(v)[now].text,
  schedule: (v, now) => {
    const p = planOf(v), c = p.core[now - 1], queue = p.queue[now - 1]
    if (!now) return 'Time 0. Nobody has had the core yet.'
    const waiting = queue.filter((i) => c !== -2 || i !== queue.at(-1)).map((i) => jobNames[i])
    return `From ${now - 1} to ${now}: ${c === -1 ? 'nobody is there, and the core is idle' : c === -2 ? `the core is made ready for ${jobNames[queue.at(-1)!]}, and does no work` : `${jobNames[c]} runs`}. ${waiting.length ? `Waiting: ${waiting.join(', ')}.` : 'Nobody waits.'}`
  },
  levels: (v, now) => {
    const r = access(sizes[now], v.pattern as Pattern, Number(v.last)), home = r.levels[r.home]
    return `${sizeName(sizes[now])} of data. ${home.id === 'ssd' ? 'Not even RAM can hold all of it.' : `The first level that can hold all of it is ${home.name.replace(' cache', '')}.`} One access takes about ${time(r.ns)} on average.`
  },
}

const views: Record<string, (p: View) => ReactNode> = {
  walk: ({ v, now }) => {
    const list = walkOf(v), words = Number(v.words), lines = slotsAt(list, now, walkShape(v)).flat(), seen = new Map(list.slice(0, now).map((a) => [a.at, a])), t = tally(list.slice(0, now)), here = list[now - 1]
    return <>
      <div><h3 className={own.title}>The array, as you would draw it</h3><table className={own.array}><thead><tr><td />{Array.from({ length: SIDE }, (_, c) => <th key={c} scope="col"><span className="sr-only">Column </span>{c}</th>)}</tr></thead><tbody>{Array.from({ length: SIDE }, (_, r) => <tr key={r}><th scope="row"><span className="sr-only">Row </span>{r}</th>{Array.from({ length: SIDE }, (_, c) => { const at = r * SIDE + c, a = seen.get(at); return <td key={c} data-state={a ? (a.hit ? 'hit' : 'miss') : 'none'} data-kept={lines.includes(Math.floor(at / words))} data-now={here?.at === at}><small>{at}</small><b>{a ? (a.hit ? 'H' : 'M') : <span aria-hidden>·</span>}</b></td> })}</tr>)}</tbody></table></div>
      <Legend items={[['H', 'hit', 'hit'], ['M', 'miss', 'miss'], ['', 'kept', 'in the cache now'], ['', 'now', 'this access']]} />
      <div><h3 className={own.title}>The cache, {lines.length} lines of {words}</h3><ul className={own.lines}>{lines.map((l, i) => <li key={i} data-now={here !== undefined && l === here.line}>{l === undefined ? <span className="muted">empty</span> : <><strong>{range(l, words)}</strong>{here && l === here.line && <em>{here.hit ? 'just read' : 'just fetched'}</em>}</>}</li>)}</ul></div>
      <Readout items={[['Hits', t.hits], ['Misses', t.misses], ['Hit rate', now ? percent(t.rate) : 'none yet'], ['Average access', now ? time(t.ns) : 'none yet']]} />
    </>
  },
  sets: ({ v, now }) => {
    const list = setsOf(v), shape = setsShape(v), slots = slotsAt(list, now, shape), here = list[now - 1], t = tally(list.slice(0, now)), most = Math.max(...list.map((a) => a.at)), setBits = Math.log2(slots.length), all = Math.max(5, most.toString(2).length)
    return <>
      <div className={s.address}><span>{here ? `Address ${here.at} in binary` : 'No address yet'}</span><code>{here ? <>{bits(here.tag, all - 2 - setBits)}{setBits > 0 && <> <b>{bits(here.set, setBits)}</b></>} <i>{bits(here.offset, 2)}</i></> : '–'}</code><span>{here ? `Tag ${here.tag}, ${setBits ? `set ${here.set}` : 'no set number, because there is only one'}, place ${here.offset} in the line.` : 'It will be cut into tag, set, and place in the line.'}</span></div>
      <Table name="The sets of the cache" head={['Set', ...Array.from({ length: shape.ways }, (_, i) => `Way ${i + 1}`)]}>{slots.map((row, i) => <tr key={i} className={own.row} data-now={here?.set === i}><th scope="row">{i}{here?.set === i && <em> here</em>}</th>{row.map((l, n) => <td key={n}>{l === undefined ? <span className="muted">empty</span> : l === here?.line ? <strong>{range(l, 4)}</strong> : range(l, 4)}</td>)}</tr>)}</Table>
      <div><h3 className={own.title}>All accesses in order</h3><ol className={own.strip}>{list.map((a, i) => <li key={i} data-state={i < now ? (a.hit ? 'hit' : a.miss) : 'none'} data-now={i === now - 1}><small>{a.at}</small><b>{i < now ? marks[a.miss ?? 'hit'] : <span aria-hidden>·</span>}</b></li>)}</ol></div>
      <Legend items={[['H', 'hit', 'hit'], ['F', 'first', 'miss, asked for the first time'], ['C', 'conflict', 'miss, pushed out by a neighbour in the same set'], ['S', 'capacity', 'miss, the cache is too small']]} />
      <Readout items={[['Hits', `${t.hits} of ${t.count}`], ['Hit rate', now ? percent(t.rate) : 'none yet'], ['Conflicts', t.conflict], ['Too small', t.capacity], ['Average access', now ? time(t.ns) : 'none yet']]} />
    </>
  },
  translate: ({ v, now, set }) => {
    const list = momentsOf(v), m = list[now], asks = readAsks(String(v.asks)), full = asks.length >= MOST_ASKS, address = whole(v, 'v'), scene = getScene('translate'), field = (key: string) => <Field prop={scene.props.find((p) => p.key === key)!} value={v[key]} onChange={(x) => set({ [key]: x }, key)} />
    const past = list.slice(1, now + 1).filter((x) => x.end), can: Record<Do, string> = { read: 'read', write: 'write', run: 'run' }, result = (x: Moment) => (x.end === 'found' ? `real address ${x.real!.toLocaleString('en-GB')}` : x.end === 'protection' ? 'protection fault' : 'nothing there')
    const place = m.stage !== 'start' && m.page
    return <>
      <div className={own.ask} role="group" aria-label="Ask for an address">{field('v')}{field('what')}<div className={b.row}><Button disabled={full} onClick={() => set({ asks: [...asks, { v: address, what: v.what as Do }].map(writeAsk).join(' '), at: list.length }, '')}>Ask</Button><Button variant="quiet" disabled={!asks.length} onClick={() => set({ asks: '', at: 0 }, '')}>Clear the requests</Button></div>{full && <p className={b.note}>The list is full. Clear it to go on.</p>}</div>
      <div className={s.address}><span>{m.stage === 'start' ? 'Ask for an address, and it is cut in two here' : `Virtual address ${m.v.toLocaleString('en-GB')}, in binary`}</span><code>{m.stage === 'start' ? '–' : <><b>{bits(m.page, 3)}</b> <i>{bits(m.offset, 12)}</i></>}</code>{m.stage !== 'start' && <span>Page {m.page}, position {m.offset.toLocaleString('en-GB')} of {PAGE.toLocaleString('en-GB')}. In hexadecimal: {m.v.toString(16).toUpperCase().padStart(4, '0')}, and the last three digits are the position.</span>}</div>
      <div className={s.two}>
        <div><h3 className={own.title}>TLB, {v.tlb} {v.tlb === '1' ? 'entry' : 'entries'}</h3><ul className={own.lines}>{Array.from({ length: Number(v.tlb) }, (_, i) => { const p = m.tlb[i]; return <li key={i} data-now={p !== undefined && p === place}>{p === undefined ? <span className="muted">empty</span> : <strong>page {p} in frame {m.frames[p]}</strong>}</li> })}</ul></div>
        <div><h3 className={own.title}>Real memory, 8 frames</h3><ol className={own.frames}>{Array.from({ length: 8 }, (_, f) => { const p = m.frames.indexOf(f); return <li key={f} data-now={m.end === 'found' && m.frame === f}><small>{f}</small>{f === 0 ? 'kernel' : f === 4 ? 'another program' : p < 0 ? <span className="muted">free</span> : `page ${p}`}</li> })}</ol></div>
      </div>
      <div><h3 className={own.title}>Page table of the program</h3><Table name="Page table" head={['Page', 'Holds', 'May', 'Where']}>{space.map((e, i) => <tr key={i} className={own.row} data-now={i === place}><th scope="row">{i}{i === place && <em> here</em>}</th><td>{e?.holds ?? <span className="muted">nothing</span>}</td><td>{e?.can.map((x) => can[x]).join(', ')}</td><td>{!e ? <span className="muted">no entry</span> : m.frames[i] === undefined ? 'on the drive' : `frame ${m.frames[i]}`}</td></tr>)}</Table></div>
      {past.length > 0 && <div><h3 className={own.title}>Requests so far</h3><Table name="Requests so far" head={['Request', 'TLB', 'Result']}>{past.map((x) => <tr key={x.ask}><th scope="row">{x.what} {x.v.toLocaleString('en-GB')}</th><td>{x.known ? 'hit' : 'miss'}</td><td>{result(x)}{x.fetched && ', after a page fault'}</td></tr>)}</Table></div>}
      <Readout items={[['TLB hits', m.hits], ['TLB misses', m.misses], ['Page faults', m.faults], ['Refused', m.refused], ['Looks into the table', m.reads]]} />
    </>
  },
  replace: ({ v, now }) => {
    const asks = pagesOf(String(v.pages)), size = whole(v, 'frames'), x = pagingOf(v)[now].state, counts = [2, 3, 4, 5]
    return <>
      <Follow name="Requests and what is in memory after each" now={now}><table className={own.pages}><thead><tr><th scope="row">Request</th>{asks.map((p, i) => <th key={i} scope="col" data-now={i === now - 1}>{p}</th>)}</tr></thead><tbody>
        {Array.from({ length: size }, (_, f) => <tr key={f}><th scope="row">Frame {f + 1}</th>{asks.map((p, i) => { const y = x.past[i], q = y?.frames[f]; return <td key={i} data-now={i === now - 1} data-new={!!y && !y.hit && q === p}>{q ?? ''}</td> })}</tr>)}
        <tr><th scope="row">Result</th>{asks.map((_, i) => <td key={i} data-now={i === now - 1} data-state={x.past[i] && (x.past[i].hit ? 'hit' : 'miss')}>{x.past[i] && (x.past[i].hit ? 'H' : 'F')}</td>)}</tr>
      </tbody></table></Follow>
      <Legend items={[['F', 'miss', 'page fault'], ['H', 'hit', 'hit, the page was there'], ['', 'new', 'just brought in']]} />
      <Readout items={[['Requests', `${now} of ${asks.length}`], ['Page faults', x.faults], ['Hits', x.hits], ['Sent away now', x.out === undefined ? 'no page' : `page ${x.out}`]]} />
      {v.compare && <div><h3 className={own.title}>Page faults of the whole list</h3><Table name="Page faults of each rule" head={['Rule', ...counts.map((n) => `${n} frames`)]}>{pageRules.map(([id, name]) => <tr key={id} className={own.row}><th scope="row">{name}</th>{counts.map((n) => <td key={n}>{id === v.rule && n === size ? <strong>{faults(asks, n, id)}, shown</strong> : faults(asks, n, id)}</td>)}</tr>)}</Table></div>}
    </>
  },
  schedule: ({ v, now, set }) => {
    const jobs = jobsOf(v), p = planOf(v), pick = (key: string, name: string, low: number, high: number) => <select className={b.select} aria-label={name} value={whole(v, key)} onChange={(e) => set({ [key]: Number(e.target.value) }, key)}>{Array.from({ length: high - low + 1 }, (_, i) => <option key={i} value={low + i}>{low + i}</option>)}</select>
    const words = { runs: 'runs', waits: 'waits', change: 'is being changed to', away: 'is not there' }, all = now === p.total, tick = p.total > 120 ? 20 : p.total > 40 ? 10 : 5
    return <>
      <div><h3 className={own.title}>The jobs</h3><Table name="The jobs" head={['Job', 'Arrives at', 'Length', 'Rank, 1 goes first']}>{jobNames.map((n) => <tr key={n}><th scope="row">{n}</th><td>{pick(`${n}-arrives`, `Arrival of job ${n}`, 0, 20)}</td><td>{pick(`${n}-needs`, `Length of job ${n}`, 1, 20)}</td><td>{pick(`${n}-rank`, `Rank of job ${n}`, 1, 4)}</td></tr>)}</Table></div>
      <Follow name="Who has the core, over time" now={now}><div className={own.gantt} style={{ minWidth: p.total * 7 + 34 }}>
        {jobs.map((j, i) => { const list = spells(p, i, j.arrives).filter((x) => x.from < now && x.who !== 'away').map((x) => ({ ...x, long: Math.min(x.long, now - x.from) })); return <div key={j.name}><strong>{j.name}</strong><div className={own.track} role="img" aria-label={`Job ${j.name}: ${list.map((x) => `${words[x.who]} from ${x.from} to ${x.from + x.long}`).join(', ') || 'nothing yet'}.`}>{list.map((x) => <i key={x.from} data-who={x.who} style={{ left: `${(x.from / p.total) * 100}%`, width: `${(x.long / p.total) * 100}%` }} />)}{i === 0 && now > 0 && <u data-now="true" style={{ left: `${(now / p.total) * 100}%` }} />}</div></div> })}
        <div aria-hidden><span /><div className={own.axis}>{Array.from({ length: Math.floor(p.total / tick) + 1 }, (_, i) => <span key={i} style={{ left: `${((i * tick) / p.total) * 100}%` }}>{i * tick}</span>)}</div></div>
      </div></Follow>
      <Legend items={[['', 'runs', 'runs'], ['', 'waits', 'waits'], ['', 'change', 'the core is changing to it']]} />
      <Table name="What each job got" head={['Job', 'First turn after', 'Waited', 'Done at']}>{jobs.map((j, i) => { const r = p.results[i], begun = r.first + j.arrives < now, done = r.done <= now; return <tr key={j.name}><th scope="row">{j.name}</th><td>{begun ? r.first : <span className="muted">not yet</span>}</td><td>{done ? r.waits : <span className="muted">not done</span>}</td><td>{done ? r.done : ''}</td></tr> })}</Table>
      {all ? <Readout items={[['Average waiting time', figures(p.waits)], ['Average response time', figures(p.response)], ['Changes', p.switches], ['Lost by changing', `${p.lost} of ${p.total}, ${percent(p.share)}`]]} /> : <p className={b.note}>The averages appear when all four are done.</p>}
    </>
  },
  levels: ({ v, now, set }) => {
    const pattern = v.pattern as Pattern, last = Number(v.last), r = access(sizes[now], pattern, last), W = 420, H = 236, x = (i: number) => 52 + (i / (sizes.length - 1)) * (W - 66), y = (ns: number) => 196 - (Math.log10(ns) / 5) * 168
    const line = sizes.slice(0, now + 1).map((n, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(access(n, pattern, last).ns).toFixed(1)}`).join('')
    return <>
      <Slider label="Size of the data" value={now} min={0} max={sizes.length - 1} show={(i) => sizeName(sizes[i])} onChange={(i) => set({ at: i }, 'at')} />
      <svg className={own.curve} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Average time of one access, from ${sizeName(sizes[0])} to ${sizeName(sizes[now])}. It is now about ${time(r.ns)}.`}>
        {([[1, '1 ns'], [10, '10 ns'], [100, '100 ns'], [1000, '1 µs'], [10_000, '10 µs'], [100_000, '100 µs']] as const).map(([ns, name]) => <g key={ns}><path className={own.grid} d={`M52 ${y(ns)}H${W - 14}`} /><text x="46" y={y(ns) + 4} textAnchor="end">{name}</text></g>)}
        {r.levels.filter((l) => l.id !== 'ssd').map((l) => { const at = x(Math.log2(l.bytes / sizes[0])); return <g key={l.id}><path className={own.edge} d={`M${at} 28V196`} /><text x={at} y="20" textAnchor="middle">{l.name.replace(' cache', '')}</text></g> })}
        {[0, 8, 16, 24].map((i) => <text key={i} x={x(i)} y="216" textAnchor={i === 24 ? 'end' : 'middle'}>{sizeName(sizes[i])}</text>)}
        <path className={own.line} d={line} /><circle className={own.point} cx={x(now)} cy={y(r.ns)} r="5" />
      </svg>
      <p className={b.note}>A dashed line marks the size of each level. Every step upwards is ten times as long, and every step to the right doubles the data.</p>
      <Table name="Which level answers" head={['Level', 'Holds', 'One access, typical', 'Answers']}>{r.levels.map((l, i) => <tr key={l.id} className={own.row} data-now={i === r.home}><th scope="row">{l.name}</th><td>{l.id === 'ssd' ? 'all of it' : sizeName(l.bytes)}</td><td>{time(l.ns)}</td><td><span className={own.share} style={{ '--w': `${l.share * 100}%` } as CSSProperties}>{l.share > 0 && l.share < 0.001 ? 'under 0.1%' : percent(l.share)}</span></td></tr>)}</Table>
      <Verdict>{r.home === 0 ? 'Everything fits into the smallest and fastest level.' : r.levels[r.home].id === 'ssd' ? 'Now pages come and go between RAM and the drive. A few such accesses outweigh all the others.' : pattern === 'random' ? `${percent(1 - r.levels[r.home].share)} of the accesses are answered by a level closer to the core.` : 'Seven of eight numbers are already in L1, because they came with the first number of their line.'}</Verdict>
    </>
  },
}
const units: Record<string, [name: string, pace: number]> = { walk: ['Access', 160], sets: ['Access', 450], translate: ['Step', 1100], replace: ['Request', 800], schedule: ['Time', 260], levels: ['Doubling', 450] }

export default function SystemBench({ config, onChange, report, guide }: BenchProps<'system'>) {
  const scene = getScene(config.scene)
  const v = useMemo(() => withDefaults(scene.props, config.set), [scene, config.set])
  const now = stepOf(scene, v), most = scene.most(v)
  const m = useMemo(() => scene.read(v, now), [scene, v, now])
  useEffect(() => report({ ...m, scene: scene.id }), [m, scene, report])
  const set: Set = (change, key) => onChange({ ...config, set: { ...config.set, ...change } }, key)
  const [unit, pace] = units[scene.id]
  return (
    <SceneFrame guide={guide} props={scene.props.filter((p) => !scene.inside.includes(p.key))} values={v} onSet={(key, value) => set({ [key]: value }, key)}
      choose={guide ? undefined : <label className={b.note}>Bench<select className={b.select} value={scene.id} onChange={(e) => onChange({ scene: e.target.value, set: {} })}>{scenes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}>
      <section className={`${b.panel} ${s.scene}`}>
        <Stepper key={scene.id} now={now} most={most} pace={pace} unit={unit} text={stories[scene.id](v, now)} onStep={(n) => set({ at: n }, 'at')} />
        {views[scene.id]({ v, now, set })}
      </section>
      <p className={b.note}><strong>How this works.</strong> {scene.formula}</p>
    </SceneFrame>
  )
}
