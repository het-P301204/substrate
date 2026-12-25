import { Arrow, Box, Cells, Part, range, Tag, Toggle, Wire } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { flip, halfValue, type AluState, type ByteState, type HalfState, type RingState } from './numbers-models'
import s from './numbers.module.css'

/** Eight switches, what each is worth, and four ways to read them. */
export function ByteScene({ state: x, set }: SceneProps<ByteState>) {
  const X = 90, W = 88
  return (
    <>
      <Part id="weights" hit={[X - 40, 14, 8 * W, 30]}>{range(8).map((i) => <Tag key={i} x={X + i * W} y={34} mono size={15} strong={!!x.bits[i]} tone={x.bits[i] ? 'amber' : undefined}>{2 ** (7 - i)}</Tag>)}</Part>
      {range(8).map((i) => <Toggle key={i} x={X + i * W} y={74} on={!!x.bits[i]} name={`Bit worth ${2 ** (7 - i)}`} onChange={() => set('n', flip(x.n, 7 - i))} />)}
      <Part id="bits" hit={[X - 36, 100, 8 * W, 50]}>{range(8).map((i) => <Tag key={i} x={X + i * W} y={136} mono strong size={30} tone={x.bits[i] ? 'mint' : undefined}>{x.bits[i]}</Tag>)}</Part>
      <Part id="hex" hit={[X - 40, 156, 8 * W, 74]}>{[0, 1].map((n) => { const x0 = X + n * 4 * W, mid = x0 + 1.5 * W; return <g key={n}><path d={`M${x0 - 26} 156v10H${x0 + 3 * W + 26}v-10`} className={s.brace} /><Tag x={mid} y={206} mono strong size={30} tone="cyan">{x.hex[n]}</Tag><Tag x={mid} y={226} size={13} note>{x.bits.slice(n * 4, n * 4 + 4).join('')} = {parseInt(x.hex[n], 16)}</Tag></g> })}</Part>
      <Part id="sum" hit={[40, 246, 780, 42]}><Tag x={430} y={272} mono size={16}>{x.weights.filter(Boolean).join(' + ') || '0'} = {x.n}</Tag></Part>
      <Part id="number"><Box x={150} y={344} w={180} h={78} name="Without a sign" value={String(x.n)} tone="amber" on /></Part>
      <Part id="signed"><Box x={430} y={344} w={210} h={78} name="As two’s complement" value={String(x.signed)} tone={x.signed < 0 ? 'rose' : 'amber'} on /></Part>
      <Part id="letter"><Box x={710} y={344} w={180} h={78} name="As a letter in ASCII" value={x.letter === ' ' ? 'space' : x.letter ?? (x.n < 32 || x.n === 127 ? 'a control code' : 'not in ASCII')} tone="violet" on={!!x.letter} /></Part>
    </>
  )
}

const spot = (n: number, r: number): [number, number] => { const a = (n / 16) * 2 * Math.PI - Math.PI / 2; return [212 + r * Math.cos(a), 208 + r * Math.sin(a)] }
/** A ring of sixteen numbers. Adding goes clockwise. */
export function RingScene({ state: x }: SceneProps<RingState>) {
  const arc = () => { if (!x.b) return ''; const from = x.a, to = x.a + x.b, [x1, y1] = spot(from, 118), [x2, y2] = spot(to - Math.sign(x.b) * 0.12, 118), [x3, y3] = spot(to, 118); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A118 118 0 ${Math.abs(x.b) >= 8 ? 1 : 0} ${x.b > 0 ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}` }
  const rows: [string, number[], string, Tone | undefined][] = [['a', x.bitsA, String(x.a), 'violet'], ['b', x.bitsB, String(x.b), 'cyan'], ['a + b', x.bitsSum, String(x.sum), x.overflow ? 'rose' : 'mint']]
  return (
    <>
      <Part id="ring">{range(16).map((k) => { const n = k > 7 ? k - 16 : k, [cx, cy] = spot(n, 158), [ox, oy] = spot(n, 194), here = n === x.a, there = n === x.sum; return <g key={k} className={s.spot} data-ink={there ? (x.overflow ? 'rose' : 'mint') : here ? 'violet' : 'plain'} data-on={here || there}><circle cx={cx} cy={cy} r="19" /><text x={cx} y={cy + 5} textAnchor="middle">{n}</text><text x={ox} y={oy + 4} textAnchor="middle" className={s.bits}>{(n & 15).toString(2).padStart(4, '0')}</text></g> })}</Part>
      {x.b !== 0 && <Arrow d={arc()} tone={x.overflow ? 'rose' : 'cyan'} width={3} />}
      <Tag x={212} y={204} size={14} note>{x.b === 0 ? 'stay' : `${Math.abs(x.b)} ${x.b > 0 ? 'forward' : 'back'}`}</Tag>
      <Part id="edge" hit={[216, 326, 34, 80]}><path d={`M${spot(7.5, 132).join(' ')}L${spot(7.5, 186).join(' ')}`} className={s.edge} /></Part>
      <Part id="sum" hit={[450, 40, 380, 200]}>{rows.map(([name, bits, value, tone], n) => <g key={name}><Tag x={510} y={84 + n * 58 + (n === 2 ? 14 : 0)} anchor="end" size={16}>{name}</Tag><Cells x={530} y={62 + n * 58 + (n === 2 ? 14 : 0)} w={42} h={36} values={bits} tones={bits.map((b) => (b ? tone : undefined))} /><Tag x={740} y={86 + n * 58 + (n === 2 ? 14 : 0)} mono strong size={20} tone={tone}>{value}</Tag></g>)}<path d="M470 164H800" className={s.rule} /></Part>
      <Part id="carry"><Tag x={640} y={284} size={15}>{x.carry ? 'A fifth bit comes out, and is dropped.' : 'No fifth bit comes out.'}</Tag></Part>
      <Part id="overflow"><Tag x={640} y={318} size={15} tone={x.overflow ? 'rose' : 'mint'} strong>{x.overflow ? `Overflow: ${x.exact} is not on the ring.` : 'The result is right.'}</Tag></Part>
    </>
  )
}

const raised = (n: number) => String(n).replace(/./g, (c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]))
const tidy = (n: number) => (Number.isNaN(n) ? 'not a number' : !Number.isFinite(n) ? (n < 0 ? '−infinity' : 'infinity') : n === 0 ? '0' : Math.abs(n) >= 1e-3 && Math.abs(n) < 1e6 ? String(Number(n.toPrecision(12))) : n.toExponential(4).replace(/\.?0*e\+?(-?\d+)/, (_, e: string) => ` × 10${raised(Number(e))}`))
/** Sixteen bits as sign, exponent and fraction, and the neighbours of the number. */
export function HalfScene({ state: x, set }: SceneProps<HalfState>) {
  const X = 46, W = 48, tone = (i: number): Tone => (i === 0 ? 'rose' : i < 6 ? 'amber' : 'cyan'), size = x.word & 0x7fff, around = range(5).map((k) => size - 2 + k).filter((n) => n >= 0 && n < 0x7c00)
  const id = (i: number) => (i === 0 ? 'sign' : i < 6 ? 'exponent' : 'fraction')
  const usable = x.kind === 'usual' || x.kind === 'tiny' || x.kind === 'zero'
  return (
    <>
      {['sign', 'exponent', 'fraction'].map((part) => <Part key={part} id={part}>{range(16).filter((i) => id(i) === part).map((i) => <g key={i} data-ink={tone(i)} className={s.cell} data-on={!!x.bits[i]} onClick={(e) => { e.stopPropagation(); set('word', flip(x.word, 15 - i)) }}><rect x={X + i * W} y="40" width={W - 4} height="46" rx="4" /><text x={X + i * W + (W - 4) / 2} y="70" textAnchor="middle">{x.bits[i]}</text></g>)}</Part>)}
      <Tag x={X + 22} y={28} size={13.5}>sign</Tag><Tag x={X + 3.5 * W} y={28} size={13.5}>exponent: {x.e}</Tag><Tag x={X + 11 * W} y={28} size={13.5}>fraction: {x.f} of 1024</Tag>
      <Part id="value" hit={[60, 108, 740, 100]}>
        <Tag x={430} y={142} mono size={18}>{x.kind === 'none' ? 'exponent 31, fraction not 0' : x.kind === 'infinite' ? 'exponent 31, fraction 0' : `${x.sign ? '−' : '+'}${x.lead}.${String((x.f / 1024).toFixed(10)).slice(2).replace(/0+$/, '') || '0'} × 2${raised(x.power)}`}</Tag>
        <Tag x={430} y={184} mono strong size={26} tone="mint">{tidy(x.value)}</Tag>
      </Part>
      <Part id="gap" hit={[40, 226, 780, 160]}>
        <Tag x={430} y={246} size={14}>{usable ? 'Its nearest neighbours. There is nothing in between.' : 'This pattern has no place on the line of numbers.'}</Tag>
        {usable && <><path d="M60 306H800" className={s.rule} />{around.map((n) => { const at = 430 + (n - size) * 165; return <g key={n} className={s.mark} data-on={n === size}><path d={`M${at} ${n === size ? 286 : 294}V${n === size ? 326 : 318}`} /><text x={at} y={n === size ? 350 : 340} textAnchor="middle">{tidy((x.sign ? -1 : 1) * halfValue(n))}</text></g> })}{x.gap !== undefined && <Tag x={430} y={382} size={14} tone="amber">Distance to the next one: {tidy(x.gap)}</Tag>}</>}
      </Part>
    </>
  )
}

const opName = { add: 'a + b', sub: 'a − b', and: 'a AND b', or: 'a OR b', xor: 'a XOR b' }
/** Four slices in a row, and one of them opened. */
export function AluScene({ state: x, set }: SceneProps<AluState>) {
  const cut = x.slices[x.bit], sums = x.op === 'add' || x.op === 'sub', on = (v: number): Tone => (v ? 'mint' : 'plain')
  const W = 150, left = (n: number) => 620 - n * 176
  const picks: [string, number, boolean, number][] = [['sum', cut.sum, sums, 210], ['AND', cut.and, x.op === 'and', 258], ['OR', cut.or, x.op === 'or', 306], ['XOR', cut.xor, x.op === 'xor', 354]]
  return (
    <>
      <Part id="slices" hit={[70, 6, 750, 116]}>
        {x.slices.map((c, n) => <g key={n} className={s.slice} data-on={n === x.bit} onClick={(e) => { e.stopPropagation(); set('bit', n) }}><rect x={left(n)} y={30} width={W} height={62} rx="8" /><text x={left(n) + 42} y={24} textAnchor="middle" data-ink={on(c.a)}>{c.a}</text><text x={left(n) + 108} y={24} textAnchor="middle" data-ink={on(c.b)}>{c.b}</text><text x={left(n) + W / 2} y={56} textAnchor="middle" className={s.small}>bit {n}</text><text x={left(n) + W / 2} y={80} textAnchor="middle" data-ink={on(c.out)}>{c.out}</text></g>)}
        {sums && x.slices.map((c, n) => <g key={`c${n}`}><Wire d={n < 3 ? `M${left(n)} 61H${left(n + 1) + W}` : `M${left(n)} 61H70`} tone={on(c.carryOut)} on={!!c.carryOut} /><Tag x={left(n) - 13} y={52} size={13} mono tone={on(c.carryOut)}>{c.carryOut}</Tag></g>)}
        {sums && <Wire d="M800 61H770" tone={on(x.slices[0].carryIn)} on={!!x.slices[0].carryIn} />}
        {sums && <Tag x={808} y={66} anchor="start" size={14} mono tone={on(x.slices[0].carryIn)}>{x.slices[0].carryIn}</Tag>}
      </Part>
      <path d={`M${left(x.bit)} 96L30 142H640L${left(x.bit) + W} 96`} className={s.lens} />
      <rect x="30" y="142" width="610" height="248" rx="10" className={s.inside} />
      <Tag x={46} y={210} anchor="start" size={15}>a = <tspan>{cut.a}</tspan></Tag><Tag x={46} y={306} anchor="start" size={15}>b = <tspan>{cut.b}</tspan></Tag>
      <Part id="invert"><Box x={168} y={256} w={116} h={52} name="XOR" note={x.op === 'sub' ? `turns b: ${cut.b2}` : 'lets b pass'} tone="amber" on={x.op === 'sub'} /></Part>
      <Wire d="M84 301H100V256H110" tone={on(cut.b)} on={!!cut.b} soft={!sums} /><Wire d="M226 256H262V218H286" tone={on(cut.b2)} on={!!cut.b2} soft={!sums} /><Wire d="M84 205H286" tone={on(cut.a)} on={!!cut.a} />
      <Part id="adder"><Box x={350} y={210} w={128} h={52} name="Full adder" note={sums ? `carry in ${cut.carryIn}` : 'not used now'} tone="violet" on={sums} /></Part>
      <Part id="gates">{(['AND', 'OR', 'XOR'] as const).map((name, n) => <Box key={name} x={350} y={264 + n * 46} w={128} h={38} name={name} tone="cyan" on={x.op === name.toLowerCase()} />)}</Part>
      <Part id="mux"><path d="M500 186L560 212V356L500 382Z" className={s.mux} /><Tag x={530} y={280} size={13}>choose</Tag><Tag x={530} y={298} size={13}>one</Tag></Part>
      {picks.map(([name, v, used, y]) => <g key={name}><Wire d={`M414 ${name === 'sum' ? 210 : y + 6}H500`} tone={used ? on(v) : 'plain'} on={used && !!v} soft={!used} /><Tag x={478} y={(name === 'sum' ? 210 : y + 6) - 7} size={13} mono tone={used ? on(v) : undefined}>{v}</Tag></g>)}
      <Wire d="M560 284H616" tone={on(cut.out)} on={!!cut.out} /><Tag x={596} y={274} size={18} mono strong tone={on(cut.out)}>{cut.out}</Tag>
      <Part id="result" hit={[660, 140, 170, 110]}><Tag x={745} y={164} size={14}>{opName[x.op]}</Tag><Tag x={745} y={198} size={26} mono strong tone="mint">{x.result.toString(2).padStart(4, '0')}</Tag><Tag x={745} y={224} size={14}>{x.a} and {x.b} give {x.result}</Tag></Part>
      <Part id="flags" hit={[660, 256, 170, 130]}>{([['Z', 'zero', x.zero], ['N', 'negative', x.negative], ['C', 'carry', x.carry], ['V', 'overflow', x.overflow]] as const).map(([l, name, v], n) => <g key={l} className={s.flag} data-on={v}><rect x={676} y={262 + n * 31} width="28" height="25" rx="4" /><text x={690} y={280 + n * 31} textAnchor="middle">{l}</text><text x={716} y={280 + n * 31} className={s.small}>{name}: {v ? 1 : 0}</text></g>)}</Part>
    </>
  )
}
