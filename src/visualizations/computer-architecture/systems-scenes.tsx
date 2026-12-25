import { Arrow, Box, Cells, Part, range, Tag, Traveller, Wire } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { START, tables, type Coherence, type Instruction, type Isa, type LayoutState, type Translation } from './systems-models'
import s from './systems.module.css'

const h = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
const inks: Tone[] = ['violet', 'cyan', 'amber', 'mint', 'rose', 'plain']
/** The same colour for the same job, in all three instruction sets. */
const inkOf = (name: string, means: string): Tone => (/opcode|funct|sf|size|REX|fixed|cond/i.test(name) ? 'violet' : /result|goes to|way back/.test(means) ? 'mint' : /imm|disp|rel|shift/i.test(name) ? 'amber' : name === 'mod' ? 'plain' : 'cyan')

/** One instruction as text, as bytes, and cut into its fields. */
export function InstructionScene({ state: x }: SceneProps<Instruction & { isa: Isa }>) {
  const bytes = x.bytes.split(' '), total = x.pieces.reduce((n, p) => n + p.bits.length, 0), W = 800, gap = 6, unit = (W - gap * (x.pieces.length - 1)) / total
  let at = 30
  const boxes = x.pieces.map((p, i) => { const least = 30, w = Math.max(least, p.bits.length * unit), box = { ...p, i, x: at, w }; at += w + gap; return box })
  const scale = W / (at - gap - 30)
  return (
    <>
      <Part id="text" hit={[30, 10, 800, 46]}><Tag x={430} y={42} mono strong size={24}>{x.asm}</Tag></Part>
      <Part id="bytes" hit={[250, 62, 360, 58]}><Cells x={430 - (bytes.length * 58) / 2} y={70} w={58} h={36} values={bytes} tones={bytes.map(() => 'cyan')} heads={bytes.map((_, i) => `+${i}`)} /></Part>
      <Arrow d="M430 114L430 140" /><Tag x={446} y={134} anchor="start" size={13} note>{x.isa === 'x86' ? 'read from left to right' : 'turned round: the last byte is the upper end of the word'}</Tag>
      <Part id="fields" hit={[30, 146, 800, 100]}>
        {boxes.map((p) => { const left = 30 + (p.x - 30) * scale, w = p.w * scale, ink = inkOf(p.name, p.means), long = p.bits.length * 8.2 > w - 4; return <g key={p.i} data-ink={ink} className={s.field}><rect x={left} y="150" width={w} height="42" rx="4" /><text x={left + w / 2} y="176" textAnchor="middle" style={{ fontSize: long ? Math.max(5, (w - 6) / (p.bits.length * 0.62)) : 14 }}>{p.bits}</text><circle cx={left + w / 2} cy="210" r="10" /><text x={left + w / 2} y="214.5" textAnchor="middle" className={s.no}>{p.i + 1}</text></g> })}
      </Part>
      <Part id="meaning" hit={[30, 232, 440, 180]}>{x.pieces.map((p, i) => <g key={i}><g data-ink={inkOf(p.name, p.means)} className={s.field}><circle cx="44" cy={249 + i * 27} r="10" /><text x="44" y={253.5 + i * 27} textAnchor="middle" className={s.no}>{i + 1}</text></g><Tag x={64} y={254 + i * 27} anchor="start" size={14}><tspan className={s.strong}>{p.name}</tspan>: {p.means}</Tag></g>)}</Part>
      <Part id="does" hit={[490, 232, 350, 180]}><rect x="490" y="236" width="342" height="172" rx="8" className={s.panel} /><Tag x={506} y={260} anchor="start" strong size={14.5}>What the processor does</Tag>{x.does.flatMap((t, i) => wrap(t, 42).map((l, k) => [i, k, l] as const)).map(([i, k, l], n) => <Tag key={n} x={k ? 526 : 506} y={286 + n * 20} anchor="start" size={13.5}>{k ? l : `${i + 1}. ${l}`}</Tag>)}</Part>
    </>
  )
}
function wrap(text: string, most: number) { const out = ['']; for (const w of text.split(' ')) { if (`${out.at(-1)} ${w}`.length > most) out.push(w); else out[out.length - 1] = `${out.at(-1)} ${w}`.trim() } return out }

/** A few bytes of memory, each with its address and its owner. */
export function LayoutScene({ state: x }: SceneProps<LayoutState>) {
  const W = Math.min(74, 800 / x.cells.length), X = 430 - (W * x.cells.length) / 2, owners = [...new Set(x.cells.map((c) => c.owner))], real = owners.filter((o) => o !== 'gap'), ink = (o: string): Tone => (o === 'gap' ? 'plain' : inks[real.indexOf(o) % 5])
  const runs = x.cells.reduce<{ owner: string; from: number; to: number }[]>((all, c, i) => { const last = all.at(-1); if (last?.owner === c.owner) last.to = i; else all.push({ owner: c.owner, from: i, to: i }); return all }, [])
  const says: Record<LayoutState['kind'], (o: string) => string> = { number: () => '0x12345678', text: (o) => o, record: (o) => ({ grade: 'grade = 65', points: 'points = 1000', level: 'level = 7', gap: 'unused' })[o]!, list: (o) => `${o.replace('item ', '[')}] = ${Number(o.slice(5)) + 1}` }
  return (
    <>
      <Part id="address" hit={[X, 60, W * x.cells.length, 44]}>{x.cells.map((_, i) => <text key={i} x={X + i * W + W / 2} y={92} textAnchor="middle" className={s.address}>{h(START + i, 4)}</text>)}</Part>
      <Part id="bytes" hit={[X, 104, W * x.cells.length, 70]}>{x.cells.map((c, i) => <g key={i} data-ink={ink(c.owner)} className={s.byte} data-gap={c.gap}><rect x={X + i * W + 1.5} y="104" width={W - 3} height="58" rx="4" /><text x={X + i * W + W / 2} y="140" textAnchor="middle">{h(c.byte)}</text></g>)}</Part>
      <Part id="owners" hit={[X, 170, W * x.cells.length, 70]}>{runs.map((r, n) => { const a = X + r.from * W + 5, b = X + (r.to + 1) * W - 5, low = n % 2 && (b - a) < 90; return <g key={r.from} data-ink={ink(r.owner)} className={s.owner}><path d={`M${a} 174v9H${b}v-9`} /><text x={(a + b) / 2} y={low ? 226 : 206} textAnchor="middle">{says[x.kind](r.owner)}</text></g> })}</Part>
      <Part id="order" hit={[90, 262, 680, 70]}><Tag x={430} y={290} size={15}>{x.kind === 'text' ? 'Letters are written in the order of reading. Byte order changes nothing.' : x.big ? 'Big-endian: the largest part of each number comes first.' : 'Little-endian: the smallest part of each number comes first.'}</Tag>
        <Tag x={430} y={318} size={14}>{x.kind === 'record' ? '5 bytes lie between the fields or behind them only to keep addresses even.' : x.kind === 'text' ? 'H takes one byte, é two and the hand four. A 0 marks the end, as in C.' : x.kind === 'list' ? `Item n begins at ${h(START, 4)} + 4 × n.` : `As a number of the other order, these bytes would mean ${x.big ? '0x78563412 on a little-endian machine' : '0x78563412 on a big-endian machine'}.`}</Tag></Part>
    </>
  )
}

/** Address, tables, TLB and memory of a small machine. */
export function TranslationScene({ state: x }: SceneProps<Translation>) {
  const level = ['split', 'tlb', 'first', 'second', 'fill', 'done', 'fault'].indexOf(x.stage), walk = x.reads > 0 && !x.hit, dig = h(x.v, 4), second = tables[x.first]
  const near = (n: number, count: number) => Math.max(0, Math.min(16 - count, n - 2))
  const cell = (n: number, name: string, y: number, on: boolean, value: string, bad?: boolean, X = 0) => <g key={n} className={s.entry} data-on={on} data-bad={bad}><rect x={X} y={y} width="142" height="26" rx="3" /><text x={X + 10} y={y + 18}>{name}</text><text x={X + 132} y={y + 18} textAnchor="end">{value}</text></g>
  return (
    <>
      <Part id="address" hit={[20, 14, 260, 100]}><Tag x={24} y={30} anchor="start" size={13.5}>Virtual address</Tag><Cells x={24} y={42} w={46} h={42} values={[...dig]} tones={['violet', 'cyan', 'mint', 'mint']} /><Tag x={68} y={104} size={12.5}>page</Tag><Tag x={160} y={104} size={12.5}>place in the page</Tag></Part>
      <Part id="tlb" hit={[330, 14, 210, 100]}><Box x={435} y={62} w={196} h={76} name="TLB" value={level < 1 ? 'not asked yet' : x.hit ? `${h(x.v >> 8)} is in frame ${h(x.entry!.frame)}` : x.stage === 'fill' || (x.stage === 'done' && walk) ? `new: ${h(x.v >> 8)}, frame ${h(x.entry!.frame)}` : 'not known'} tone={x.hit ? 'mint' : 'amber'} on={level >= 1} /></Part>
      <Wire d="M210 63H337" tone="violet" on={level >= 1} />
      <Part id="first" hit={[56, 134, 160, 220]}><Tag x={127} y={158} strong size={14}>First table</Tag>{range(6).map((k) => { const n = near(x.first, 6) + k; return cell(n, h(n, 1), 168 + k * 28, walk && n === x.first, tables[n] ? 'table' : 'empty', walk && n === x.first && !tables[n], 56) })}</Part>
      <Part id="second" hit={[266, 134, 160, 220]}><Tag x={337} y={158} strong size={14}>Second table {second ? h(x.first, 1) : ''}</Tag>{range(6).map((k) => { const n = near(x.second, 6) + k, e = second?.[n], on = walk && x.reads > 1 && n === x.second; return cell(n, h(n, 1), 168 + k * 28, on, !second ? '' : !e ? 'empty' : e.away ? 'on the drive' : `${h(e.frame)}${e.write ? '' : ', read only'}`, on && (!e || e.away), 266) })}</Part>
      <Wire d={`M47 88V${181 + (x.first - near(x.first, 6)) * 28}H56`} tone="violet" on={walk} soft={!walk} />
      {second && <Wire d={`M198 ${181 + (x.first - near(x.first, 6)) * 28}H232V181H266`} tone="violet" on={walk && x.reads > 1} soft={!walk} />}
      <Part id="memory" hit={[590, 14, 250, 270]}><Tag x={714} y={30} strong size={14}>Physical memory</Tag>{[0x07, 0x12, 0x13, 0x2a, 0x2b, 0x31].map((f, k) => <g key={f} className={s.entry} data-on={x.stage === 'done' && x.entry?.frame === f}><rect x="606" y={42 + k * 36} width="216" height="31" rx="3" /><text x="618" y={63 + k * 36}>frame {h(f)}</text>{x.stage === 'done' && x.entry?.frame === f && <text x="810" y={63 + k * 36} textAnchor="end" className={s.found}>{h(x.physical!, 4)}</text>}</g>)}</Part>
      {x.stage === 'done' && <Wire d={x.hit ? 'M533 62H606' : 'M408 246H566V150H606'} tone="mint" on />}
      <Part id="fault" hit={[590, 290, 250, 80]}><Box x={714} y={330} w={216} h={64} name={x.why ? 'Page fault' : 'No fault'} value={x.why ?? 'the kernel is not needed'} tone={x.why ? 'rose' : 'plain'} on={!!x.why} /></Part>
      <Tag x={440} y={376} size={14}>{x.reads} {x.reads === 1 ? 'access' : 'accesses'} to memory so far</Tag>
    </>
  )
}

const stateName = { M: 'modified', E: 'exclusive', S: 'shared', I: 'invalid' }, stateTone: Record<string, Tone> = { M: 'amber', E: 'violet', S: 'mint', I: 'plain' }
/** Two cores with a cache each, a bus and one line of memory. */
export function CoherenceScene({ state: x, p }: SceneProps<Coherence>) {
  const names = ['Core A', 'Core B'], X = [200, 660], other = x.who === undefined ? undefined : 1 - x.who, two = p.story === 'false'
  return (
    <>
      {[0, 1].map((n) => { const c = x.copies[n], ids = ['a', 'b'][n]; return (
        <Part key={n} id={ids}>
          <Box x={X[n]} y={50} w={180} h={62} name={names[n]} value={x.who === n ? x.op : 'does nothing now'} tone="violet" on={x.who === n} />
          <Wire d={`M${X[n]} 81V120`} tone="cyan" on={x.who === n} />
          <g className={s.copy} data-ink={stateTone[c.state]} data-on={c.state !== 'I'}><rect x={X[n] - 110} y="120" width="220" height="92" rx="8" /><text x={X[n] - 92} y="146" className={s.label}>its cache</text><text x={X[n]} y="182" textAnchor="middle" className={s.big}>{c.value?.join(' | ') ?? 'empty'}</text><text x={X[n] + 92} y="146" textAnchor="end" className={s.label}>{c.state}, {stateName[c.state]}</text>{c.state === 'I' && c.value !== undefined && <path d={`M${X[n] - (two ? 44 : 24)} 176h${two ? 88 : 48}`} className={s.old} />}</g>
        </Part>) })}
      <Part id="bus" hit={[80, 246, 700, 40]}><Wire d="M90 264H770" tone="cyan" on={!!x.bus} width={5} /><Tag x={430} y={250} size={14} tone={x.bus ? 'cyan' : undefined}>{x.bus ? `bus: ${x.bus}` : 'bus: quiet'}</Tag></Part>
      <Wire d="M200 212V264M660 212V264M430 264V306" on={false} />
      {x.bus && x.who !== undefined && <Traveller d={`M${X[x.who]} 214L${X[x.who]} 264L${x.from === 'memory' ? 430 : X[other!]} 264L${x.from === 'memory' ? 430 : X[other!]} ${x.from === 'memory' ? 304 : 214}`} run={x.messages} tone="cyan" />}
      <Part id="memory"><Box x={430} y={342} w={250} h={72} name={two ? 'Memory, one line of 64 bytes' : 'Memory'} value={x.memory.join(' | ')} note={x.copies.some((c) => c.state === 'M') ? 'out of date' : undefined} tone={x.copies.some((c) => c.state === 'M') ? 'rose' : 'mint'} on /></Part>
      <Tag x={740} y={346} size={14}>{x.messages} {x.messages === 1 ? 'message' : 'messages'}</Tag>
    </>
  )
}
