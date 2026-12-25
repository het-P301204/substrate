import { Arrow, Box, Cells, clamp, Part, Plot, range, Tag, Wire } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { BLOCKS, CHANGE, HEAP, IDLE, program, type Areas, type Bug, type FileState, type Job, type LoadState, type Paging, type Plan, type Registers, type Switching } from './models'
import s from './systems.module.css'

export const jobTone: Tone[] = ['violet', 'cyan', 'amber', 'mint']
/** Who has the core, unit by unit, and what each job had to wait. */
export function SchedulingScene({ state: x }: SceneProps<Plan & { jobs: Job[]; t: number }>) {
  const X = 96, n = x.core.length, W = Math.min(26, 560 / n), H = 46, now = Math.min(n, Math.floor(x.t)), one = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))
  const step = n > 45 ? 10 : n > 22 ? 5 : 2
  return (
    <>
      <Part id="chart" hit={[X - 80, 10, 560 + 80, 210]}>
        {x.jobs.map((j, i) => <g key={i}><Tag x={24} y={48 + i * H} anchor="start" strong size={15} tone={jobTone[i]}>Job {j.name}</Tag>
          {range(n).map((t) => { const runs = x.core[t] === i, waits = x.queue[t].includes(i); return (runs || waits) && t < now ? <rect key={t} x={X + t * W + 0.6} y={runs ? 26 + i * H : 41 + i * H} width={Math.max(1, W - 1.2)} height={runs ? 32 : 5} rx={runs ? 2 : 1} data-ink={runs ? jobTone[i] : 'rose'} className={runs ? s.run : s.wait} /> : null })}
          <path d={`M${X + j.arrives * W} ${22 + i * H}v40`} className={s.arrive} /></g>)}
      </Part>
      <Part id="core" hit={[X - 80, 214, 640, 46]}><Tag x={24} y={240} anchor="start" size={14}>Core</Tag>{range(now).map((t) => <rect key={t} x={X + t * W + 0.6} y={222} width={Math.max(1, W - 1.2)} height={26} rx="2" data-ink={x.core[t] >= 0 ? jobTone[x.core[t]] : 'rose'} className={x.core[t] >= 0 ? s.run : x.core[t] === CHANGE ? s.change : s.idle} />)}</Part>
      {range(Math.floor(n / step) + 1).map((k) => <Tag key={k} x={X + k * step * W} y={270} size={12} mono>{k * step}</Tag>)}
      <path d={`M${X + clamp(x.t, 0, n) * W} 14V252`} className={s.now} />
      <Part id="waits" hit={[680, 10, 170, 210]}><Tag x={690} y={20} anchor="start" size={13}>waits</Tag><Tag x={770} y={20} anchor="start" size={13}>starts after</Tag>{x.results.map((r, i) => <g key={i}><Tag x={704} y={50 + i * H} mono strong size={18} tone={r.waits > 12 ? 'rose' : undefined}>{r.waits}</Tag><Tag x={804} y={50 + i * H} mono size={16}>{r.first}</Tag></g>)}</Part>
      <Part id="averages" hit={[90, 286, 740, 80]}>{([['Average wait', one(x.waits), 'mint'], ['Average time to first run', one(x.response), 'cyan'], ['Average time until done', one(x.turnaround), 'violet'], ['Changes', String(x.switches), 'amber']] as const).map(([name, v, tone], i) => <g key={name}><Tag x={170 + i * 180} y={312} size={13}>{name}</Tag><Tag x={170 + i * 180} y={346} mono strong size={24} tone={tone}>{v}</Tag></g>)}</Part>
      {x.core.includes(IDLE) && <Tag x={430} y={384} size={13} note>Gaps: nobody was ready.</Tag>}
    </>
  )
}

const regs = (r: Registers): [string, string][] => [['program counter', r.pc.toUpperCase()], ['stack pointer', r.sp], ['register 1', String(r.r1)], ['register 2', String(r.r2)]]
/** The registers of a core, and the copies of two processes. */
export function SwitchScene({ state: x, p }: SceneProps<Switching>) {
  const two = p.kind === 'threads' ? 'Thread' : 'Process'
  const card = (id: 'a' | 'b' | 'core', name: string, X: number, r: Registers, on: boolean, note: string, tone: Tone) => <Part id={id}><g data-ink={tone} data-on={on} className={s.card}><rect x={X} y="78" width="216" height="180" rx="8" /><text x={X + 14} y="104" className={s.title}>{name}</text><text x={X + 202} y="104" textAnchor="end" className={s.note}>{note}</text>{regs(r).map(([n, v], i) => <g key={n}><text x={X + 14} y={136 + i * 32} className={s.note}>{n}</text><text x={X + 202} y={136 + i * 32} textAnchor="end" className={s.value}>{v}</text></g>)}</g></Part>
  const from = x.moving === 'save' ? (x.ran.b > 0 ? 'b' : 'a') : undefined
  const save = x.moving === 'save', load = x.moving === 'load', toB = load && x.cpu.r1 >= 300
  const left = save ? from === 'a' : load && !toB, right = save ? from === 'b' : toB
  return (
    <>
      <Part id="timer"><Box x={430} y={38} w={150} h={44} name="Timer" value={x.ring ? 'rings' : undefined} tone="amber" on={!!x.ring} /></Part>
      {card('a', `${two} A`, 20, x.saved.a, x.owner === 'a', x.owner === 'a' ? 'running' : 'ready', 'violet')}
      {card('core', 'The core', 322, x.cpu, true, x.mode === 'user' ? 'user mode' : 'kernel mode', x.mode === 'user' ? 'mint' : 'rose')}
      {card('b', `${two} B`, 624, x.saved.b, x.owner === 'b', x.owner === 'b' ? 'running' : 'ready', 'cyan')}
      <Arrow d={save || !left ? 'M318 168L242 168' : 'M242 168L318 168'} tone={left ? 'amber' : 'plain'} width={left ? 5 : 2} /><Arrow d={save || !right ? 'M542 168L618 168' : 'M618 168L542 168'} tone={right ? 'amber' : 'plain'} width={right ? 5 : 2} />
      {(left || right) && <Tag x={left ? 280 : 580} y={150} size={13} strong tone="amber">{save ? 'save' : 'load'}</Tag>}
      <Part id="kernel"><Box x={430} y={306} w={216} h={58} name="Kernel" value={x.owner === 'kernel' ? (save ? 'saves the registers' : x.moving === 'map' ? 'changes the page table' : 'chooses who is next') : 'waits for the next ring'} tone="rose" on={x.owner === 'kernel'} /></Part>
      <Part id="map"><Box x={732} y={306} w={216} h={58} name="Page table in use" value={p.kind === 'threads' ? 'shared by A and B' : `that of ${x.map.toUpperCase()}`} tone={x.map === 'a' ? 'violet' : 'cyan'} on={x.moving === 'map'} /></Part>
      <Tag x={128} y={300} size={13}>The copies in memory are</Tag><Tag x={128} y={318} size={13}>called control blocks.</Tag>
    </>
  )
}

/** Requests, places in memory, and what was where after each request. */
export function PagingScene({ state: x }: SceneProps<Paging>) {
  const X = 130, W = Math.min(56, 690 / x.asks.length), size = x.frames.length
  return (
    <>
      <Part id="requests" hit={[20, 10, 820, 60]}><Tag x={20} y={48} anchor="start" size={14}>asks for</Tag>{x.asks.map((p, i) => <g key={i} data-now={i === x.at} data-past={i < x.at} className={s.ask}><rect x={X + i * W + 3} y="24" width={W - 6} height="36" rx="5" /><text x={X + i * W + W / 2} y="49" textAnchor="middle">{p}</text></g>)}</Part>
      <Part id="table" hit={[20, 76, 820, 34 * size + 30]}><Tag x={20} y={102} anchor="start" size={14}>in memory</Tag>{x.past.map((r, i) => <g key={i}>{r.frames.map((f, k) => <g key={k} className={s.frame} data-new={!r.hit && f === r.page} data-hit={r.hit && f === r.page}><rect x={X + i * W + 3} y={80 + k * 34} width={W - 6} height="30" rx="3" /><text x={X + i * W + W / 2} y={101 + k * 34} textAnchor="middle">{f ?? ''}</text></g>)}<Tag x={X + i * W + W / 2} y={98 + size * 34} size={12.5} tone={r.hit ? 'mint' : 'rose'}>{r.hit ? 'hit' : 'fault'}</Tag></g>)}</Part>
      <Part id="memory" hit={[120, 296, 420, 80]}><Tag x={20} y={336} anchor="start" size={14}>now</Tag>{x.frames.map((f, k) => <g key={k} className={s.place} data-new={k === x.slot && x.hit === false} data-hit={k === x.slot && x.hit}><rect x={X + k * 82} y="306" width="70" height="50" rx="6" /><text x={X + 35 + k * 82} y="339" textAnchor="middle">{f ?? ''}</text>{x.rule === 'clock' && <text x={X + 35 + k * 82} y="375" textAnchor="middle" className={s.markText}>{x.marks[k] ? 'mark' : 'no mark'}</text>}</g>)}{x.rule === 'clock' && <path d={`M${X + 35 + x.hand * 82} 302l-7 -11h14z`} className={s.hand} />}</Part>
      <Part id="victim" hit={[556, 296, 130, 80]}>{x.out !== undefined ? <g className={s.place} data-out><rect x="576" y="306" width="70" height="50" rx="6" /><text x="611" y="339" textAnchor="middle">{x.out}</text></g> : <Tag x={611} y={336} size={13}>nobody had to go</Tag>}{x.out !== undefined && <Tag x={611} y={375} size={13} tone="rose">has to go</Tag>}</Part>
      <Part id="count" hit={[700, 296, 140, 80]}><Tag x={770} y={326} mono strong size={26} tone="rose">{x.faults}</Tag><Tag x={770} y={348} size={13}>page faults</Tag><Tag x={770} y={370} size={13}>{x.hits} {x.hits === 1 ? 'hit' : 'hits'}</Tag></Part>
    </>
  )
}

/** A program, its stack and its heap. */
export function AreasScene({ state: x, p }: SceneProps<Areas>) {
  const code = program[p.bug as Bug], deep = x.stack.length > 5, FH = deep ? 34 : 58, small = deep
  let y = 40
  return (
    <>
      <Part id="code" hit={[10, 10, 330, 380]}><rect x="12" y="14" width="330" height={40 + code.length * 27} rx="8" className={s.paper} />{code.map((l, i) => <g key={i} className={s.line} data-on={i === x.line}>{i === x.line && <rect x="18" y={29 + i * 27} width="318" height="25" rx="3" />}<text x="30" y={46 + i * 27}>{l.replace(/^ +/, (m) => '\u00a0'.repeat(m.length))}</text></g>)}</Part>
      <Part id="stack" hit={[366, 10, 210, 340]}><Tag x={471} y={24} strong size={15}>Stack</Tag>
        {x.stack.map((f, i) => { const h = small ? FH : 30 + Math.max(1, f.vars.length) * 21, top = y; y += h + 5; return <g key={i} className={s.stackFrame} data-top={i === x.stack.length - 1}><rect x="372" y={top} width="198" height={h} rx="5" /><text x="384" y={top + 20} className={s.title}>{f.name}</text>{small ? <text x="558" y={top + 21} textAnchor="end" className={s.value}>{f.vars.map(([n, v]) => `${n} = ${v}`).join(', ')}</text> : f.vars.map(([n, v], k) => <text key={n} x="396" y={top + 40 + k * 21} className={s.value}>{n} = {v}</text>)}</g> })}
        {!x.stack.length && <Tag x={471} y={70} size={13.5}>empty</Tag>}
      </Part>
      <Part id="heap" hit={[606, 10, 244, 300]}><Tag x={728} y={24} strong size={15}>Heap, {HEAP} places</Tag>{range(HEAP).map((k) => { const b = x.heap.find((z) => k >= z.at && k < z.at + z.size), cx = 616 + (k % 4) * 56, cy = 40 + Math.floor(k / 4) * 56; return <g key={k} className={s.heap} data-state={b?.state ?? 'empty'}><rect x={cx} y={cy} width="52" height="50" rx="4" />{b && k === b.at ? <text x={cx + 26} y={cy + 30} textAnchor="middle" style={{ fontSize: b.name.length > 5 ? 11.5 : 13.5 }}>{b.name}</text> : <text x={cx + 26} y={cy + 30} textAnchor="middle" className={s.faint}>{k}</text>}</g> })}</Part>
      <Part id="gap" hit={[606, 280, 244, 70]}>{x.trouble ? <Box x={728} y={314} w={230} h={58} name={x.trouble} tone="rose" on /> : <Tag x={728} y={318} size={13.5}>no trouble so far</Tag>}</Part>
    </>
  )
}

/** Directory, inodes, map, blocks and journal of a tiny drive. */
export function FileScene({ state: x }: SceneProps<FileState>) {
  const hot = (id: string) => x.touched.includes(id), owner = (b: number) => x.inodes.findIndex((i) => i.blocks.includes(b)), tone = (n: number): Tone => (n < 0 ? 'plain' : (['violet', 'cyan', 'mint'] as Tone[])[(x.inodes[n]?.id ?? 1) - 1])
  return (
    <>
      <Part id="names" hit={[16, 10, 220, 170]}><Tag x={20} y={26} anchor="start" strong size={15}>Directory</Tag>{x.names.map(([name, id], i) => <g key={name} className={s.row} data-ink={tone(x.inodes.findIndex((n) => n.id === id))} data-hot={hot(`name ${name}`)}><rect x="20" y={38 + i * 42} width="206" height="35" rx="5" /><text x="32" y={61 + i * 42}>{name}</text><text x="214" y={61 + i * 42} textAnchor="end">{id}</text></g>)}</Part>
      <Part id="inodes" hit={[300, 10, 270, 170]}><Tag x={304} y={26} anchor="start" strong size={15}>Inodes</Tag>{[1, 2, 3].map((id, i) => { const n = x.inodes.find((z) => z.id === id); return <g key={id} className={s.row} data-ink={n ? tone(i) : 'plain'} data-hot={hot(`inode ${id}`)}><rect x="304" y={38 + i * 42} width="262" height="35" rx="5" /><text x="316" y={61 + i * 42}>{id}</text><text x="554" y={61 + i * 42} textAnchor="end">{n ? `blocks ${n.blocks.join(', ')}` : 'free'}</text></g> })}</Part>
      {x.names.map(([name, id], i) => <Wire key={name} d={`M226 ${55 + i * 42}L304 ${55 + (id - 1) * 42}`} tone={tone(x.inodes.findIndex((n) => n.id === id))} on />)}
      <Part id="journal" hit={[630, 10, 220, 170]}><Tag x={634} y={26} anchor="start" strong size={15}>Journal</Tag><rect x="634" y="38" width="206" height="119" rx="5" className={s.paper} data-full={x.journal.length > 0} />{x.journal.length ? x.journal.map((j, i) => <Tag key={j} x={648} y={64 + i * 26} anchor="start" size={14} strong={j === 'complete'} tone={j === 'complete' ? 'mint' : undefined}>{j}</Tag>) : <Tag x={737} y={102} size={13.5}>empty</Tag>}</Part>
      <Part id="map" hit={[16, 192, 830, 50]}><Tag x={20} y={222} anchor="start" size={14}>Map</Tag><Cells x={74} y={202} w={64} h={28} values={x.used.map((u) => (u ? 'taken' : 'free'))} tones={x.used.map((u, b) => (hot(`block ${b}`) ? 'amber' : u ? 'cyan' : undefined))} /></Part>
      <Part id="blocks" hit={[16, 246, 830, 80]}><Tag x={20} y={288} anchor="start" size={14}>Blocks</Tag>{range(BLOCKS).map((b) => <g key={b} className={s.block} data-ink={tone(owner(b))} data-hot={hot(`block ${b}`)} data-used={x.used[b]}><rect x={74 + b * 64} y="250" width="59" height="58" rx="5" /><text x={103.5 + b * 64} y="284" textAnchor="middle">{x.blocks[b]}</text><text x={103.5 + b * 64} y="326" textAnchor="middle" className={s.faint}>{b}</text></g>)}</Part>
      {x.broken && <Box x={430} y={356} w={240} h={40} name="The power has failed" tone="rose" on />}
    </>
  )
}

export interface Sharing { kind: 'process' | 'container' | 'vm2' | 'vm1'; count: number }
export const sharingOf = (kind: Sharing['kind'], count: number) => { const vm = kind.startsWith('vm'); return { kind, count, kernels: vm ? count + (kind === 'vm2' ? 1 : 0) : 1, /** Megabytes beside the programs themselves: rough, typical amounts. */ extra: vm ? count * 300 : kind === 'container' ? count * 10 : 0 } }
/** Layers of one machine, shared in four ways. */
export function SharingScene({ state: x }: SceneProps<ReturnType<typeof sharingOf>>) {
  const W = 810 / x.count, vm = x.kind.startsWith('vm'), layer = (id: string, y: number, h: number, name: string, tone: Tone, on = true, note?: string) => <Part id={id}><g data-ink={tone} data-on={on} className={s.layer}><rect x="30" y={y} width="800" height={h} rx="8" /><text x="430" y={y + h / 2 + (note ? -3 : 5)} textAnchor="middle" className={s.title}>{name}</text>{note && <text x="430" y={y + h / 2 + 17} textAnchor="middle" className={s.note}>{note}</text>}</g></Part>
  return (
    <>
      {range(x.count).map((i) => { const X = 29 + i * W, w = W - 10; return <g key={i}>
        {x.kind !== 'process' && <rect x={X + 1} y="8" width={w} height={vm ? 214 : 152} rx="10" className={s.wall} data-strong={vm} />}
        <Part id="app"><g data-ink="violet" data-on className={s.layer}><rect x={X + 10} y="18" width={w - 18} height="56" rx="6" /><text x={X + 1 + w / 2} y="51" textAnchor="middle" className={s.title}>Program {i + 1}</text></g></Part>
        {x.kind !== 'process' ? <Part id="files"><g data-ink="cyan" data-on className={s.layer}><rect x={X + 10} y="84" width={w - 18} height="64" rx="6" /><text x={X + 1 + w / 2} y="113" textAnchor="middle" className={s.title}>{x.count > 3 ? 'Files' : 'Own files'}</text><text x={X + 1 + w / 2} y="133" textAnchor="middle" className={s.note}>{x.count > 3 ? 'libraries' : 'and libraries'}</text></g></Part> : null}
        {vm && <Part id="guest"><g data-ink="amber" data-on className={s.layer}><rect x={X + 10} y="158" width={w - 18} height="54" rx="6" /><text x={X + 1 + w / 2} y="190" textAnchor="middle" className={s.title}>{x.count > 3 ? 'Kernel' : 'Own kernel'}</text></g></Part>}
      </g> })}
      {x.kind === 'process' && <Part id="files"><g data-ink="cyan" data-on className={s.layer}><rect x="30" y="84" width="800" height="64" rx="8" /><text x="430" y="121" textAnchor="middle" className={s.title}>Shared files and libraries</text></g></Part>}
      {x.kind === 'process' && layer('host', 230, 54, 'One kernel', 'amber', true, 'keeps the programs apart by address spaces and rights')}
      {x.kind === 'container' && layer('host', 230, 54, 'One kernel, shared by all', 'amber', true, 'shows each container only its own part')}
      {x.kind === 'vm2' && <><Part id="hypervisor"><g data-ink="rose" data-on className={s.layer}><rect x="30" y="230" width="500" height="54" rx="8" /><text x="280" y="262" textAnchor="middle" className={s.title}>Hypervisor, a program of the host</text></g></Part><Part id="host"><g data-ink="amber" data-on className={s.layer}><rect x="30" y="292" width="800" height="44" rx="8" /><text x="430" y="319" textAnchor="middle" className={s.title}>Operating system of the host</text></g></Part><Tag x={690} y={262} size={13.5}>other programs of the host</Tag></>}
      {x.kind === 'vm1' && layer('hypervisor', 230, 54, 'Hypervisor, directly on the hardware', 'rose', true, 'gives each kernel a processor, memory and drives that look real')}
      {layer('hardware', x.kind === 'vm2' ? 344 : 306, 46, 'Hardware: processor, memory, drive, network', 'plain')}
    </>
  )
}

export interface Seen { pid: boolean; net: boolean; files: boolean; user: boolean; limit: boolean }
/** What a process sees, with walls that can be switched on. */
export const lookOut = (x: Seen) => ({
  ...x, walls: [x.pid, x.net, x.files, x.user].filter(Boolean).length,
  list: x.pid ? ['1 web server', '7 web worker'] : ['1 systemd', '812 database', '1204 mail', '2310 web server', '2317 web worker'], network: x.net ? 'only its own card, 172.17.0.2' : 'all cards of the machine, 192.168.1.20',
  tree: x.files ? ['/app', '/etc, its own', '/lib, its own'] : ['/home of all users', '/etc of the machine', '/var, with the database'], who: x.user ? 'root inside, user 100000 outside' : 'root, inside and outside', memory: x.limit ? '512 MB, then it is stopped' : 'all 32 GB',
})
export function ContainerScene({ state: x }: SceneProps<ReturnType<typeof lookOut>>) {
  const pane = (id: string, X: number, Y: number, w: number, h: number, title: string, on: boolean, rows: string[]) => <Part id={id}><g data-on={on} className={s.pane}><rect x={X} y={Y} width={w} height={h} rx="8" /><text x={X + 14} y={Y + 25} className={s.title}>{title}</text><text x={X + w - 14} y={Y + 25} textAnchor="end" className={s.note}>{on ? 'own view' : 'that of the machine'}</text>{rows.map((r, i) => <text key={r} x={X + 14} y={Y + 51 + i * 22} className={s.value}>{r}</text>)}</g></Part>
  return (
    <>
      <Tag x={430} y={24} size={15} strong>What the web server sees when it looks around</Tag>
      {pane('pid', 30, 42, 390, 166, 'Running programs', x.pid, x.list)}
      {pane('files', 440, 42, 390, 122, 'Files', x.files, x.tree)}
      {pane('net', 440, 176, 390, 66, 'Network', x.net, [x.network])}
      {pane('user', 30, 220, 390, 66, 'Who it is', x.user, [x.who])}
      {pane('limit', 440, 254, 390, 66, 'Memory it may use', x.limit, [x.memory])}
      <Part id="kernel"><g data-ink="amber" data-on className={s.layer}><rect x="30" y="336" width="800" height="50" rx="8" /><text x="430" y="358" textAnchor="middle" className={s.title}>The same kernel for everybody</text><text x="430" y="376" textAnchor="middle" className={s.note}>{x.walls === 4 && x.limit ? 'a container' : x.walls === 0 && !x.limit ? 'an ordinary process' : 'something in between'}</text></g></Part>
    </>
  )
}

/** How busy each part is, and what more programs would bring. */
export function LoadScene({ state: x }: SceneProps<LoadState>) {
  const bar = (id: string, y: number, name: string, share: number, note: string, narrow: boolean) => <Part id={id}><Tag x={30} y={y + 18} anchor="start" strong size={15}>{name}</Tag><rect x="140" y={y} width="260" height="26" rx="5" className={s.trough} /><rect x="140" y={y} width={Math.max(2, 260 * Math.min(1, share))} height="26" rx="5" data-ink={narrow ? 'rose' : share > 0.7 ? 'amber' : 'mint'} className={s.level} /><Tag x={390} y={y + 18} anchor="end" mono size={14}>{Math.round(share * 100)}%</Tag><Tag x={140} y={y + 46} anchor="start" size={13}>{note}</Tag></Part>
  const peak = Math.max(...x.curve.map(([, y]) => y)), top = peak * 1.12
  return (
    <>
      {bar('processor', 40, 'Processor', x.cpu, `${x.cores} ${x.cores === 1 ? 'core' : 'cores'}`, x.narrow === 'processor')}
      {bar('memory', 118, 'Memory', x.memory, `${x.need.toFixed(1)} of ${x.ram} GB wanted`, x.narrow === 'memory')}
      {bar('drive', 196, 'Drive', x.drive, `${x.fast ? 'SSD' : 'hard disk'}, ${x.disk < 10 ? x.disk.toFixed(1) : Math.round(x.disk)} ms for each task`, x.narrow === 'drive')}
      <Part id="narrow"><Box x={215} y={312} w={370} h={72} name={x.narrow === 'none' ? 'Nothing is full' : x.narrow === 'memory' ? 'Too little memory' : `The ${x.narrow} is the narrow place`} note={x.narrow === 'none' ? 'more programs would get more done' : x.narrow === 'memory' ? (x.drive > 0.85 ? 'the drive is busy fetching pages' : 'pages have to be fetched from the drive') : 'more programs only wait longer'} tone={x.narrow === 'none' ? 'mint' : 'rose'} on /></Part>
      <Part id="work" hit={[460, 20, 390, 280]}><Plot x={510} y={44} w={320} h={220} across={[1, 24]} up={[0, top]} curves={[{ points: x.curve, tone: 'cyan' }]} mark={x.programs} xName="programs" yName="tasks finished in a second" ticks={[[0, '0'], [peak, peak < 10 ? peak.toFixed(1) : String(Math.round(peak))]]} /></Part>
      <Part id="answer" hit={[500, 296, 340, 80]}><Tag x={585} y={322} size={13}>tasks in a second</Tag><Tag x={585} y={354} mono strong size={22} tone="cyan">{x.tasks < 10 ? x.tasks.toFixed(1) : Math.round(x.tasks)}</Tag><Tag x={755} y={322} size={13}>time for one task</Tag><Tag x={755} y={354} mono strong size={22} tone="violet">{x.answer < 1000 ? `${Math.round(x.answer)} ms` : `${(x.answer / 1000).toFixed(1)} s`}</Tag></Part>
    </>
  )
}
