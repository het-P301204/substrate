import { cell, hex, signed } from '@/labs/cpu-simulator/cpu'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { useStage } from '../engine/context'
import { Viewport } from '../engine/Viewport'
import { SystemDiagram } from '../diagrams/SystemDiagram'
import { Box, Cells, clamp, lines, Part, range, Tag, Traveller, Wire } from '../shared/kit'
import type { SceneProps, SystemPlan, Tone } from '../types'
import { BOARD, boardParts, dataTracks, motherboard, powerTracks } from './board'
import { CPU, DATA_AT, GPU, LEVELS, LINE, PAGE, PIECES, WORDS, type CacheState, type CellState, type Cycle, type Flash, type pipeline, type Race, type Storage, type Styles, type Virtual } from './models'
import b from './board.module.css'
import s from './computer.module.css'

const cpuPlan: SystemPlan = {
  groups: [{ name: 'Processor', box: [16, 14, 572, 410] }, { name: 'Outside', box: [640, 14, 204, 410] }],
  nodes: [
    { id: 'pc', name: 'Program counter', at: [118, 88], size: [150, 60], tone: 'violet' }, { id: 'cache', name: 'Cache', at: [490, 88], size: [130, 66], tone: 'cyan' }, { id: 'memory', name: 'Memory', at: [742, 88], size: [150, 66], tone: 'cyan' },
    { id: 'control', name: 'Control unit', at: [118, 216], size: [150, 60], tone: 'amber' }, { id: 'ir', name: 'Instruction register', at: [340, 216], size: [150, 60], tone: 'violet' },
    { id: 'alu', name: 'ALU', at: [118, 354], size: [150, 74], tone: 'mint' }, { id: 'registers', name: 'Registers', at: [350, 354], size: [170, 104], tone: 'violet' },
  ],
  connections: [
    { from: 'pc', to: 'cache', tone: 'violet', label: 'address bus', path: 'M193 74L425 74' }, { from: 'cache', to: 'memory', label: 'bus', path: 'M555 88L667 88' },
    { from: 'cache', to: 'ir', label: 'data', path: 'M465 121L465 216L415 216', mark: [441, 236] }, { from: 'ir', to: 'control' }, { from: 'control', to: 'pc', tone: 'amber' }, { from: 'control', to: 'alu', tone: 'amber' },
    { from: 'control', to: 'cache', tone: 'violet', path: 'M193 200L228 200L228 102L425 102' }, { from: 'registers', to: 'alu', path: 'M265 340L193 340' }, { from: 'alu', to: 'registers', tone: 'mint', path: 'M193 372L265 372' },
    { from: 'cache', to: 'registers', path: 'M515 121L515 340L435 340' }, { from: 'registers', to: 'cache', path: 'M435 366L535 366L535 121' },
  ],
}
export function CycleScene({ state: x }: SceneProps<Cycle>) {
  const values = { pc: cell(x.pc), ir: x.asm || 'empty', cache: x.hit === undefined ? undefined : x.hit ? 'hit' : 'miss', alu: x.alu ? `${x.alu.a} ${x.alu.sign} ${x.alu.b}${x.alu.result !== undefined ? ` = ${x.alu.result}` : ''}` : 'idle', control: { ready: 'waiting', fetch: 'fetch', decode: 'decode', execute: 'execute', write: 'write back' }[x.stage], registers: ' ' }
  return (
    <>
      <SystemDiagram plan={{ ...cpuPlan, nodes: cpuPlan.nodes.map((n) => (n.id === 'registers' ? { ...n, name: ' ' } : n)) }} flows={x.flows} run={`${x.pc}${x.stage}${x.flows.map((f) => f.label).join()}${x.done}`} values={values} />
      <g pointerEvents="none"><Tag x={350} y={320} size={14.5}>Registers</Tag>{range(4).map((n) => <g key={n}><Tag x={278 + (n % 2) * 82} y={347 + Math.floor(n / 2) * 30} anchor="start" size={13}>R{n}</Tag><Tag x={344 + (n % 2) * 82} y={347 + Math.floor(n / 2) * 30} anchor="end" mono strong size={14} tone={x.touched.register === n ? 'mint' : undefined}>{signed(x.registers[n])}</Tag></g>)}</g>
      <g pointerEvents="none">
        {[...range(5), DATA_AT, DATA_AT + 1, DATA_AT + 2].map((at, n) => <g key={at} className={s.memory} data-on={x.address === at}><rect x="664" y={140 + n * 33 + (n > 4 ? 12 : 0)} width="156" height="28" rx="4" /><text x="676" y={159 + n * 33 + (n > 4 ? 12 : 0)}>{cell(at)}</text><text x="808" y={159 + n * 33 + (n > 4 ? 12 : 0)} textAnchor="end">{at < 5 ? hex(x.memory[at]) : signed(x.memory[at])}</text></g>)}
      </g>
    </>
  )
}

const slotName = { F: 'fetch', D: 'decode', X: 'execute', M: 'memory', W: 'write' }
const slotTone: Record<string, Tone> = { F: 'violet', D: 'cyan', X: 'amber', M: 'cyan', W: 'mint' }
export function PipelineScene({ state: x }: SceneProps<ReturnType<typeof pipeline> & { now: number }>) {
  // As many columns as this run needs, so that its end can be seen.
  const X = 190, columns = Math.max(15, x.cycles), W = 645 / columns, H = 40
  return (
    <>
      <Part id="stages" hit={[X, 6, 640, 34]}>{range(columns).map((n) => <Tag key={n} x={X + n * W + W / 2} y={30} size={12.5} mono strong={n + 1 === x.now}>{n + 1}</Tag>)}<Tag x={X - 14} y={30} anchor="end" size={13}>clock cycle</Tag></Part>
      {x.now > 0 && <rect x={X + (x.now - 1) * W} y={38} width={W} height={x.rows.length * H + 6} className={s.here} />}
      {x.rows.map((r, n) => <g key={n} opacity={r.dropped ? 0.6 : 1}><Tag x={X - 14} y={66 + n * H} anchor="end" size={13} mono={!r.dropped} tone={r.dropped ? 'rose' : undefined}>{r.text}</Tag>
        {r.slots.filter((c) => c.at <= x.now).map((c) => <g key={c.at} data-ink={r.dropped ? 'rose' : slotTone[c.slot]} className={s.slot} data-waits={c.waits}><rect x={X + (c.at - 1) * W + 2} y={44 + n * H} width={W - 4} height={H - 7} rx="4" /><text x={X + (c.at - 1) * W + W / 2} y={66 + n * H} textAnchor="middle">{c.waits ? '·' : c.slot}</text></g>)}</g>)}
      <Part id="waits" hit={[X, 366, 500, 30]}><Tag x={X} y={388} anchor="start" size={13.5}>A dot is a wait. Letters: {Object.entries(slotName).map(([k, v]) => `${k} ${v}`).join(', ')}.</Tag></Part>
      <Part id="branch"><Tag x={X - 14} y={388} anchor="end" size={13.5} tone={x.rows.some((r) => r.dropped) ? 'rose' : undefined}>{x.rows.some((r) => r.dropped) ? '2 thrown away' : 'none thrown away'}</Tag></Part>
    </>
  )
}

export function CacheScene({ state: x, p }: SceneProps<CacheState>) {
  const size = p.size as number, X = 470, now = Math.floor(x.at / LINE)
  return (
    <>
      <Part id="cpu" hit={[20, 120, 130, 90]}><Box x={86} y={165} w={124} h={78} name="Processor" value={x.at < 0 ? 'waiting' : `word ${x.at}`} tone="violet" on={x.at >= 0} /></Part>
      <Part id="cache" hit={[206, 40, 190, 300]}><rect x="208" y="50" width="184" height={46 + size * 32} rx="8" className={s.shelf} /><Tag x={300} y={74} strong>Cache</Tag>{range(size).map((n) => { const line = x.lines[n]; return <Cells key={n} x={220} y={86 + n * 32} w={40} h={26} values={range(LINE).map((k) => (line === undefined ? '' : line * LINE + k))} tones={range(LINE).map((k) => (line === undefined ? undefined : line * LINE + k === x.at ? (x.hit ? 'mint' : 'amber') : n === 0 && !x.hit ? 'amber' : 'cyan'))} /> })}</Part>
      <Part id="ram" hit={[X - 10, 40, 370, 320]}><Tag x={X} y={36} anchor="start" strong>RAM, {WORDS} words</Tag>{range(WORDS).map((w) => { const c = w % 12, r = Math.floor(w / 12), line = Math.floor(w / LINE); return <g key={w} className={s.word} data-cached={x.lines.includes(line)} data-now={w === x.at} data-line={line === now && x.at >= 0 && !x.hit} data-seen={x.seen.includes(w)}><rect x={X + c * 29 + Math.floor(c / LINE) * 5} y={48 + r * 36} width="26" height="30" rx="3" /><text x={X + 13 + c * 29 + Math.floor(c / LINE) * 5} y={68 + r * 36} textAnchor="middle">{w}</text></g> })}</Part>
      <Wire d="M148 165H208" tone={x.hit ? 'mint' : 'amber'} on={x.at >= 0} />{x.at >= 0 && <Traveller d="M208 165L148 165" run={x.count} tone={x.hit ? 'mint' : 'amber'} label={String(x.at)} />}
      <Wire d="M392 165H456" tone="amber" on={x.hit === false} />{x.hit === false && <Traveller d="M456 165L392 165" run={x.count} tone="amber" label="line" />}
      <Part id="time" hit={[20, 232, 160, 110]}><Tag x={24} y={256} anchor="start" size={13}>On average</Tag><Tag x={24} y={284} anchor="start" size={22} strong mono tone={x.count && x.ns / x.count < 25 ? 'mint' : 'amber'}>{x.count ? `${(x.ns / x.count).toFixed(1)} ns` : '–'}</Tag><Tag x={24} y={306} anchor="start" size={13}>{x.hits} hits, {x.count - x.hits} misses</Tag></Part>
    </>
  )
}
/** What the distances would feel like if the cache took one second. */
export function LevelTable() {
  const human = ['a blink', '1 second', 'over a minute', 'almost a day']
  return <table className={s.table}><caption>The levels, from near and small to far and large. Typical values.</caption><thead><tr><th>Level</th><th>Holds</th><th>Takes</th><th>If the cache took a second</th></tr></thead><tbody>{LEVELS.map((l, n) => <tr key={l.id}><td>{l.name}</td><td>{l.holds}</td><td className="mono">{l.ns < 1000 ? `${l.ns} ns` : `${l.ns / 1000} µs`}</td><td>{human[n]}</td></tr>)}</tbody></table>
}

export function RaceScene({ state: x }: SceneProps<Race>) {
  const show = (ms: number) => (ms < 1000 ? `${ms.toFixed(ms < 10 ? 1 : 0)} ms` : `${(ms / 1000).toFixed(1)} s`)
  const bar = (y: number, done: number, total: number, tone: Tone) => <g data-ink={tone} className={s.bar}><rect x="60" y={y} width="700" height="22" rx="4" /><rect x="60" y={y} width={700 * Math.min(1, x.now / x.longest, total / x.longest)} height="22" rx="4" /><path d={`M${60 + (700 * total) / x.longest} ${y - 4}v30`} /><text x={Math.min(700, 66 + (700 * total) / x.longest)} y={y + 40}>{done >= 1 ? 'finished after' : 'will take'} {show(total)}</text></g>
  const lit = x.gpuBusy >= GPU.cores ? 1 : x.gpuBusy / GPU.cores
  return (
    <>
      <Part id="cpu" hit={[50, 20, 330, 170]}><rect x="60" y="40" width="310" height="140" rx="10" className={s.shelf} /><Tag x={60} y={30} anchor="start" strong>CPU: {CPU.cores} fast cores</Tag>{range(CPU.cores).map((n) => <rect key={n} x={76 + (n % 4) * 71} y={54 + Math.floor(n / 4) * 58} width="64" height="50" rx="6" data-ink="violet" className={s.core} data-on={n < x.cpuBusy} />)}</Part>
      <Part id="gpu" hit={[440, 20, 330, 170]}><rect x="450" y="40" width="310" height="140" rx="10" className={s.shelf} /><Tag x={450} y={30} anchor="start" strong>GPU: {GPU.cores.toLocaleString('en-GB')} simple cores</Tag>{range(200).map((n) => <rect key={n} x={462 + (n % 25) * 11.6} y={52 + Math.floor(n / 25) * 15} width="9" height="11" rx="1.5" data-ink="cyan" className={s.core} data-on={x.gpuBusy === 1 ? n === 0 : n < Math.ceil(lit * 200)} />)}</Part>
      <Part id="alone" hit={[50, 196, 710, 24]}><Tag x={60} y={214} anchor="start" size={13.5}>{Math.round(x.alone * 100)}% of the work must run one after the other, on a single core.</Tag></Part>
      <Part id="time" hit={[50, 226, 720, 150]}><Tag x={60} y={246} anchor="start" size={13.5} tone="violet">CPU</Tag>{bar(252, x.cpuDone, x.cpu, 'violet')}<Tag x={60} y={322} anchor="start" size={13.5} tone="cyan">GPU, with the copying</Tag>{bar(328, x.gpuDone, x.gpu, 'cyan')}</Part>
    </>
  )
}

export function StylesScene({ state: x }: SceneProps<Styles>) {
  const side = (id: string, x0: number, name: string, lines: string[], at: number, now: string | undefined, bytes: number, tone: Tone) => (
    <Part id={id} hit={[x0, 20, 260, 300]}><rect x={x0} y="24" width="260" height="292" rx="10" className={s.shelf} /><Tag x={x0 + 16} y={50} anchor="start" strong>{name}</Tag><Tag x={x0 + 244} y={50} anchor="end" size={13}>{bytes} bytes of code</Tag>
      {lines.map((l, n) => <g key={l} data-ink={tone} className={s.slot} data-waits={n !== at}><rect x={x0 + 14} y={64 + n * 40} width="232" height="33" rx="5" /><text x={x0 + 26} y={86 + n * 40} textAnchor="start">{l}</text></g>)}
      <Box x={x0 + 130} y={222} w={200} h={54} name="Working on" value={now ?? 'nothing yet'} tone={tone} on={!!now} />
      <Tag x={x0 + 130} y={282} size={14} mono>{x.sum !== undefined ? `result ${x.sum}` : x.loaded !== undefined ? `value ${x.loaded}` : ' '}</Tag></Part>
  )
  const cisc = x.ciscNow !== undefined
  return (
    <>
      {side('cisc', 20, 'CISC, as in x86', x.cisc, cisc ? 0 : -1, x.ciscNow, x.ciscBytes, 'amber')}{side('risc', 520, 'RISC, as in ARM', x.risc, x.riscAt, x.riscNow, x.riscBytes, 'cyan')}
      <Part id="memory" hit={[316, 120, 168, 100]}><Box x={400} y={170} w={150} h={76} name="Memory: price" value={String(x.stored ? x.sum : x.price)} tone="mint" on={x.ciscNow?.includes('memory')} /></Part>
      {x.task === 'memory' && x.ciscNow?.includes('memory') && <><Traveller d={x.stored ? 'M280 222L325 222L325 180' : 'M325 180L325 222L280 222'} run={`c${x.tick}`} tone="amber" /><Traveller d={x.stored ? 'M520 222L475 222L475 180' : 'M475 180L475 222L520 222'} run={`r${x.tick}`} tone="cyan" /></>}
      <Tag note x={400} y={260} size={13}>R1 holds {x.extra}</Tag>
    </>
  )
}

export function CellScene({ state: x }: SceneProps<CellState>) {
  const on = x.powered, word = x.action === 'write' || x.action === 'read', w = { tone: 'violet' as const, on: word && on }, b = { tone: 'cyan' as const, on: word && on }
  return (
    <>
      <Part id="word" hit={[40, 48, 620, 36]}><Wire d="M60 66H640" {...w} /><Tag x={60} y={52} anchor="start" size={13.5} tone={w.on ? 'violet' : undefined}>word line: {w.on ? 'this cell is chosen' : 'at rest'}</Tag></Part>
      <Part id="bit" hit={[110, 96, 60, 300]}><Wire d="M140 90V390" {...b} /><Tag x={128} y={384} anchor="end" size={13.5} tone={b.on ? 'cyan' : undefined}>bit line</Tag>{x.kind === 'sram' && <Wire d="M560 90V390" {...b} />}</Part>
      <Part id="cell" hit={[180, 96, 360, 270]}>
        {x.kind === 'sram' && <><path d="M140 230H212V220M206 220h48M248 220V230M210 208h40M230 208V66M560 230H488V220M446 220h48M452 220V230M450 208h40M470 208V66" className={s.ink} /><path d="M250 230H290M410 230H450" className={s.ink} /><path d="M290 190H330M330 170l44 20l-44 20zM382 190H410V230" className={s.gate} data-on={x.level > 0.6} /><circle cx="378" cy="190" r="4" className={s.gate} /><path d="M410 270H370M370 250l-44 20l44 20zM318 270H290V230M290 230V190" className={s.gate} data-on={x.level < 0.4} /><circle cx="322" cy="270" r="4" className={s.gate} /><Tag x={284} y={222} anchor="end" strong mono size={18} tone={x.lost ? 'rose' : 'mint'}>{x.lost ? '?' : x.bit}</Tag><Tag x={418} y={222} anchor="start" strong mono size={18} tone={x.lost ? 'rose' : undefined}>{x.lost ? '?' : 1 - x.bit}</Tag><Tag note x={350} y={334} size={13.5}>two inverters in a loop hold each other</Tag></>}
        {x.kind === 'dram' && <><rect x="352" y={240 - x.level * 56} width="96" height={x.level * 56} className={s.charge} /><path d="M140 200H282V190M272 190h66M328 190V200H400V240M276 178h58M305 178V66M356 240h88M360 262h80M400 262V330M380 330h40M388 338h24" className={s.ink} /><rect x="352" y="184" width="96" height="56" className={s.tank} /><Tag x={468} y={218} anchor="start" size={13.5}>charge {Math.round(x.level * 100)}%</Tag><Tag note x={305} y={228} size={13}>transistor</Tag><Tag note x={468} y={258} anchor="start" size={13}>capacitor</Tag></>}
        {x.kind === 'flash' && <><rect x="240" y="300" width="260" height="46" rx="5" className={s.shelf} /><Tag x={370} y={328} size={13}>channel</Tag><rect x="270" y="150" width="200" height="34" rx="4" className={s.plate} /><Tag x={370} y={172} size={13.5}>control gate</Tag><rect x="270" y="214" width="200" height="46" rx="4" className={s.trap} /><Tag x={284} y={208} anchor="start" size={12.5}>trap for charge</Tag>{range(Math.round(x.level * 11)).map((n) => <circle key={n} cx={286 + n * 17} cy={230 + (n % 2) * 14} r="5" className={s.electron} />)}<path d="M370 150V66M140 323H240M500 323H540V380" className={s.ink} />{x.action === 'read' && x.bit === 1 && <Wire d="M140 323H500" tone="cyan" flow={0.6} />}<Tag note x={370} y={280} size={12.5}>insulation</Tag></>}
        {x.kind === 'rom' && <><path d="M400 66V120" className={s.ink} /><circle cx="400" cy="200" r="54" className={s.shelf} /><path d="M400 120V200H140" className={x.bit ? s.ink : s.gap} data-on={x.bit === 1} /><Tag x={400} y={286} size={13.5}>{x.bit ? 'a wire was made here: 1' : 'no wire was made here: 0'}</Tag></>}
      </Part>
      <Part id="power" hit={[600, 150, 150, 130]}><Box x={676} y={196} w={124} h={64} name="Power" value={on ? 'on' : 'off'} tone={on ? 'amber' : 'rose'} on={on} /><Tag x={676} y={268} size={14} strong tone={x.lost ? 'rose' : 'mint'}>{x.lost ? 'bit lost' : 'bit kept'}</Tag></Part>
    </>
  )
}

export function StorageScene({ state: x }: SceneProps<Storage>) {
  const turn = x.t * (x.rpm / 7200) * 200, radius = 34 + (1 - x.track) * 82, angle = -0.62 + x.track * 0.5
  const time = (ms: number) => (ms < 1 ? `${(ms * 1000).toFixed(0)} µs` : ms < 1000 ? `${ms.toFixed(ms < 10 ? 1 : 0)} ms` : `${(ms / 1000).toFixed(1)} s`), long = (ms: number) => clamp((Math.log10(ms) - 0) / 4.6, 0.02, 1) * 330
  return (
    <>
      <Part id="platter" hit={[40, 60, 260, 260]}><circle cx="170" cy="196" r="126" className={s.shelf} />{range(6).map((n) => <circle key={n} cx="170" cy="196" r={36 + n * 16} className={s.track} />)}<circle cx="170" cy="196" r={radius} className={s.now} data-read={x.phase === 'read'} /><g transform={`rotate(${turn} 170 196)`}><path d={`M170 ${196 - radius}a${radius} ${radius} 0 0 1 ${radius * 0.5} ${radius * 0.134}`} className={s.sector} /><path d="M170 196V80" className={s.spoke} /></g><circle cx="170" cy="196" r="22" className={s.plate} /></Part>
      <Part id="arm" hit={[270, 200, 90, 150]}><g transform={`rotate(${(angle * 180) / Math.PI} 330 326)`}><path d="M330 326L214 214" className={s.arm} /><rect x="204" y="206" width="18" height="14" rx="3" className={s.head} data-read={x.phase === 'read'} /></g><circle cx="330" cy="326" r="13" className={s.plate} /></Part>
      <Tag x={170} y={346} size={14} strong tone={x.phase === 'read' ? 'mint' : 'amber'}>{{ seek: 'the arm moves to the track', wait: 'waiting for the spot to come round', read: 'reading' }[x.phase]}</Tag>
      <Tag note x={170} y={48} size={13.5}>hard disk, slowed down a lot</Tag>
      <Part id="flash" hit={[410, 40, 420, 110]}><Tag x={420} y={56} anchor="start" size={13.5}>In an SSD nothing moves: every chip can answer</Tag>{range(8).map((n) => <rect key={n} x={420 + n * 50} y={68} width="44" height="62" rx="5" data-ink="cyan" className={s.core} data-on={Math.floor(x.t * 6 + n * 3) % 8 < Math.max(1, Math.min(8, x.atOnce))} />)}</Part>
      <Part id="times" hit={[410, 160, 440, 190]}><Tag x={420} y={180} anchor="start" size={13.5}>{x.job === 'random' ? `${PIECES.toLocaleString('en-GB')} pieces from all over, 4 KB each` : 'One gigabyte in a row'}</Tag>
        {([['Hard disk', x.hdd, 'amber'], ['SATA SSD', x.sata, 'violet'], ['NVMe SSD', x.nvme, 'cyan']] as [string, number, Tone][]).map(([name, ms, tone], n) => <g key={name} data-ink={tone} className={s.bar}><text x="420" y={208 + n * 48}>{name}</text><rect x="420" y={214 + n * 48} width="330" height="16" rx="3" /><rect x="420" y={214 + n * 48} width={long(ms)} height="16" rx="3" /><text x={420 + long(ms) + 8} y={227 + n * 48} className={s.value}>{time(ms)}</text></g>)}
        <Tag note x={420} y={364} anchor="start" size={12.5}>Each step to the right on these bars is many times longer.</Tag></Part>
    </>
  )
}

export function FlashScene({ state: x }: SceneProps<Flash>) {
  return (
    <>
      <Part id="controller" hit={[300, 16, 200, 66]}><Box x={400} y={48} w={180} h={54} name="Controller" note="keeps the list of places" tone="violet" /></Part>
      {x.blocks.map((block, b) => { const X = 60 + b * 245; return <g key={b}>
        <Part id="block" hit={[X - 6, 104, 222, 214]}><rect x={X} y="110" width="210" height="200" rx="10" className={s.shelf} /><Tag x={X + 12} y={132} anchor="start" size={13.5}>Block {b + 1}</Tag></Part>
        <Part id="page">{block.map((p, i) => <g key={i} data-ink={p.kind === 'data' ? 'mint' : 'plain'} className={s.page} data-kind={p.kind} data-now={x.at?.[0] === b && x.at[1] === i}><rect x={X + 14 + (i % 3) * 62} y={144 + Math.floor(i / 3) * 62} width="56" height="54" rx="5" /><text x={X + 42 + (i % 3) * 62} y={178 + Math.floor(i / 3) * 62} textAnchor="middle">{p.kind === 'empty' ? '' : p.name}</text></g>)}</Part>
        <Part id="wear" hit={[X, 270, 210, 36]}><Tag x={X + 12} y={294} anchor="start" size={13}>erased {x.wear[b]} {x.wear[b] === 1 ? 'time' : 'times'}</Tag></Part>
      </g> })}
      {x.moved.length > 0 && <Traveller d="M165 200L400 200" run="move" tone="mint" label={x.moved.join(', ')} time={1.2} />}
    </>
  )
}

export function VirtualScene({ state: x }: SceneProps<Virtual>) {
  const names = { music: 'Music player', browser: 'Browser' }, table = x.tables[x.program], Y = (n: number) => 104 + n * 46, F = (n: number) => 72 + n * 42
  const spot = table[x.page], target = 'frame' in spot ? spot.frame : undefined, fault = x.stage === 'fault'
  return (
    <>
      <Part id="program" hit={[20, 40, 190, 260]}><Tag x={34} y={58} anchor="start" strong>{names[x.program]}</Tag><Tag x={34} y={80} anchor="start" size={13}>believes it is alone</Tag>{range(4).map((n) => <g key={n} data-ink="violet" className={s.page} data-kind={n === x.page ? 'data' : 'empty'}><rect x="34" y={Y(n) - 4} width="150" height="38" rx="5" /><text x="46" y={Y(n) + 20}>page {n}</text>{n === x.page && <text x="176" y={Y(n) + 20} textAnchor="end" className={s.value}>+{x.offset}</text>}</g>)}</Part>
      <Part id="table" hit={[280, 40, 180, 260]}><Tag x={294} y={58} anchor="start" strong>Its page table</Tag><Tag x={294} y={80} anchor="start" size={13}>page → frame</Tag>{table.map((p, n) => <g key={n} data-ink={'disk' in p ? 'amber' : 'cyan'} className={s.page} data-kind={n === x.page && x.stage !== 'ask' ? 'data' : 'empty'}><rect x="294" y={Y(n) - 4} width="150" height="38" rx="5" /><text x="306" y={Y(n) + 20}>{n}</text><text x="436" y={Y(n) + 20} textAnchor="end">{'disk' in p ? 'not in RAM' : `frame ${p.frame}`}</text></g>)}</Part>
      <Part id="ram" hit={[550, 34, 200, 300]}><Tag x={564} y={58} anchor="start" strong>Real memory</Tag>{x.frames.map((name, n) => <g key={n} data-ink={name?.startsWith(x.program) ? 'mint' : 'plain'} className={s.page} data-kind={x.frame === n ? 'data' : name ? 'empty' : 'old'}><rect x="564" y={F(n) - 2} width="176" height="36" rx="5" /><text x="574" y={F(n) + 21} className={s.value}>{n}</text><text x="730" y={F(n) + 21} textAnchor="end">{name ?? 'free'}</text></g>)}</Part>
      <Part id="disk" hit={[290, 312, 160, 56]}><Box x={370} y={340} w={150} h={46} name="Drive" tone="amber" on={fault || x.stage === 'load'} /></Part>
      {x.stage !== 'ask' && <Wire d={`M184 ${Y(x.page) + 15}H294`} tone="violet" on />}
      {x.stage === 'table' && <Traveller d={`M184 ${Y(x.page) + 15}L294 ${Y(x.page) + 15}`} run="ask" tone="violet" label={`page ${x.page}`} />}
      {x.stage === 'found' && target !== undefined && <><Wire d={`M444 ${Y(x.page) + 15}L564 ${F(target) + 16}`} tone="mint" on /><Traveller d={`M444 ${Y(x.page) + 15}L564 ${F(target) + 16}`} run="found" tone="mint" /></>}
      {x.stage === 'load' && x.frame !== undefined && <><Wire d={`M445 340H500V${F(x.frame) + 16}H564`} tone="amber" on /><Traveller d={`M445 340L500 340L500 ${F(x.frame) + 16}L564 ${F(x.frame) + 16}`} run="load" tone="amber" label={`page ${x.page}`} /></>}
      <Tag note x={34} y={320} anchor="start" size={13}>{x.address.toLocaleString('en-GB')} = {x.page} × {PAGE.toLocaleString('en-GB')} + {x.offset}</Tag>
    </>
  )
}

export function BoardScene({ state, p, zoom }: SceneProps<{ view: string }>) {
  const { picked, lit, pick, names, labels } = useStage(), chosen = picked ?? (lit.length === 1 ? lit[0] : undefined)
  const tracks = state.view === 'power' ? powerTracks : state.view === 'data' ? dataTracks : chosen ? [...dataTracks, ...powerTracks].filter((t) => t.from === chosen || t.to === chosen) : []
  const drawing = (
    <Viewport size={[BOARD[0], BOARD[1]]} zoom={zoom} label="A desktop motherboard from above">
      <Part id="pcb"><rect x="18" y="18" width="764" height="564" rx="14" className={b.board} />{[[34, 34], [766, 34], [34, 566], [766, 566], [450, 34], [670, 566]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" className={b.hole} />)}</Part>
      {tracks.map((t) => <g key={t.path}><Wire d={t.path} tone={powerTracks.includes(t) ? 'amber' : 'cyan'} flow={0.6} width={3} /></g>)}
      {boardParts.map((x) => { const [px, py, w, h] = x.box, thin = x.id === 'cooler', words = lines(x.name, Math.max(9, Math.floor(w / 7.6))), side = h > w * 1.6 && w < 60, small = w < 60 && h < 60
        return <Part key={x.id} id={x.id}><g data-ink={x.tone} className={b.part} data-frame={thin}><rect x={px} y={py} width={w} height={h} rx="6" />{x.id === 'ram' && range(4).map((n) => <path key={n} d={`M${px + 12 + n * 23} ${py + 6}v${h - 12}`} />)}{x.id === 'rear' && range(4).map((n) => <path key={n} d={`M${px} ${py + 40 + n * 40}h${w}`} />)}{x.id === 'battery' && <circle cx={px + 25} cy={py + 25} r="20" />}</g>
          {labels && !thin && (small ? <Tag x={px + w / 2} y={py + h + 15} size={12}>{x.name.replace(' controller', '').replace('/UEFI chip', '')}</Tag> : side ? <g transform={`rotate(-90 ${px + w / 2} ${py + h / 2})`}><Tag x={px + w / 2} y={py + h / 2 + 5} size={13} strong>{x.id === 'sata' ? 'SATA' : x.name}</Tag></g> : words.map((word, n) => <Tag key={n} x={px + w / 2} y={x.id === 'pcie' ? py + 34 : py + h / 2 + 5 + (n - (words.length - 1) / 2) * 16} size={13} strong>{word}</Tag>))}
          {labels && thin && <Tag x={px + w / 2} y={py + 18} size={12}>cooler, removed</Tag>}</Part> })}
      {tracks.map((t) => { const n = t.path.match(/-?\d+/g)!.map(Number); let long = 0, spot = [n[0], n[1]]; for (let i = 0; i + 3 < n.length; i += 2) { const d = Math.hypot(n[i + 2] - n[i], n[i + 3] - n[i + 1]); if (d > long) { long = d; spot = [(n[i] + n[i + 2]) / 2, (n[i + 1] + n[i + 3]) / 2] } } return <g key={t.path} pointerEvents="none" className={b.label}><Tag note x={spot[0]} y={spot[1] - 6} size={12}>{t.label}</Tag></g> })}
    </Viewport>
  )
  if (p.as === 'flat' || !hasWebGL()) return drawing
  return <Stage3D plain scene="solids" body={motherboard} selected={chosen} onSelect={pick} names={names} labels={labels} zoom={zoom} label="A motherboard in 3D. Drag to turn it. Every part is also in the list." fallback={drawing} />
}
