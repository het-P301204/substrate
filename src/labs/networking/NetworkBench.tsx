import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Send } from 'lucide-react'
import { Button } from '@/components/ui/controls'
import { BenchFrame, Problems, type BenchProps } from '../engine/Bench'
import { BoardEditor, createLive, type WireLook } from '../engine/BoardEditor'
import { wireId } from '../engine/board'
import { Inspector } from '../engine/Inspector'
import { Network, type Action, type Event, type NetworkReading } from './network'
import { isHost, networkKinds } from './parts'
import { networkSymbols, type NetLive } from './symbols'
import b from '../engine/bench.module.css'
import s from './network.module.css'

const actions: [Action['do'], string][] = [['ping', 'Ping'], ['web', 'Open a web page (TCP)'], ['udp', 'Send log messages (UDP)'], ['dns', 'Look up a name (DNS)'], ['dhcp', 'Ask for an address (DHCP)']]
const tone = (e?: Event) => (e?.frame?.arp ? 'var(--amber)' : e?.frame?.ip?.proto === 'TCP' ? 'var(--violet)' : e?.frame?.ip?.proto === 'UDP' ? 'var(--mint)' : 'var(--cyan)')

/** The frame at this moment, with everything that changed since it was last on a cable. */
function Packet({ event, before }: { event: Event; before?: Event }) {
  const f = event.frame
  if (!f) return <p className={b.note}>Nothing is on a cable at this moment.</p>
  const old = before?.frame, p = f.ip, q = old?.ip
  const row = (name: string, value: string | number | undefined, was: string | number | undefined, hint?: string) => value === undefined || value === '' ? null : <div data-changed={was !== undefined && was !== '' && was !== value}><dt title={hint}>{name}</dt><dd>{value}{was !== undefined && was !== '' && was !== value && <small> was {was}</small>}</dd></div>
  return (
    <div className={s.packet}>
      {(f.src || f.dst) && <section data-tone="matter"><h4>Ethernet, for this link only</h4><dl>{row('From MAC', f.src, old?.src)}{row('VLAN tag', f.vlan, undefined, 'Only between switches')}{row('To MAC', f.dst === 'ff:ff:ff:ff:ff:ff' ? 'everyone' : f.dst, old?.dst === 'ff:ff:ff:ff:ff:ff' ? 'everyone' : old?.dst)}</dl></section>}
      {f.arp && <section data-tone="connection"><h4>ARP {f.arp.op}</h4><dl>{f.arp.op === 'request' ? row('Asks', `who has ${f.arp.askIp}?`, undefined) : row('Says', `${f.arp.fromIp} is at ${f.arp.fromMac}`, undefined)}</dl></section>}
      {p && <section data-tone="connection"><h4>IP, for the whole journey</h4><dl>{row('From', p.src, q?.src)}{row('To', p.dst, q?.dst)}{row('Time to live', p.ttl, q?.ttl, 'Hops left before the packet is dropped')}</dl></section>}
      {p && <section data-tone="code"><h4>{p.proto === 'ICMP' ? 'ICMP, for tests and errors' : `${p.proto}, for the right program`}</h4><dl>{p.proto !== 'ICMP' && <>{row('From port', p.sport, q?.sport)}{row('To port', p.dport, q?.dport)}</>}{row('Flags', p.flags, undefined)}{row('Number', p.seq, undefined, 'Sequence number of the first byte')}{row('Confirms up to', p.ack, undefined, 'Acknowledgement number: the next byte expected')}{row('Carries', p.text || (p.proto === 'TCP' ? 'nothing' : ''), undefined)}</dl></section>}
    </div>
  )
}

/** One table that a device keeps. A device without such a table shows nothing. */
const Rows = ({ title, rows, heads, none }: { title: string; rows?: [string, string][]; heads: [string, string]; none: string }) => rows ? <div><h3 style={{ marginTop: 14 }}>{title}</h3>{rows.length ? <table className={b.table}><thead><tr><th scope="col">{heads[0]}</th><th scope="col">{heads[1]}</th></tr></thead><tbody>{rows.map((r) => <tr key={r.join()}><td>{r[0]}</td><td>{r[1]}</td></tr>)}</tbody></table> : <p className={b.note}>{none}</p>}</div> : null

export default function NetworkBench({ config, onChange, undo, redo, report, palette, guide }: BenchProps<'network'>) {
  const { board, action, lose } = config
  const [selected, select] = useState<string>()
  const [live] = useState(createLive)
  const net = useRef<Network>(null)
  net.current ??= new Network(board)
  const [reading, setReading] = useState<NetworkReading>(() => net.current!.read())
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const events = reading.events, event = events[at] as Event | undefined
  const list = useRef<HTMLOListElement>(null)

  const take = useCallback((r: NetworkReading) => { setReading({ ...r }); report(r) }, [report])
  useEffect(() => { const n = net.current!; if (n.board !== board) { n.edit(board); setAt(0); setPlaying(false) } take(n.read()) }, [board, take])

  useEffect(() => {
    const items: Record<string, NetLive> = {}
    for (const i of board.items) items[i.id] = { address: reading.tables[i.id]?.address, at: event?.at === i.id, state: event?.kind === 'drop' ? 'drop' : event?.kind === 'done' ? 'done' : undefined }
    const wires: Record<string, WireLook> = Object.fromEntries(board.wires.map((w) => { const id = wireId(w), on = event?.wire === id; return [id, { on, tone: on ? (event!.kind === 'drop' ? 'rose' : 'cyan') : undefined }] }))
    live.setState({ items, wires, traveller: event?.wire && event.from ? { wire: event.wire, from: event.from, tone: event.kind === 'drop' ? 'var(--rose)' : tone(event), key: at } : undefined }, true)
    // Only the list scrolls, never the page.
    const row = list.current?.children[at] as HTMLElement | undefined, box = list.current
    if (row && box) { if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop; else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight }
  }, [board, reading, event, at, live])
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setAt((n) => { if (n >= events.length - 1) { setPlaying(false); return n } return n + 1 }), 950)
    return () => clearInterval(id)
  }, [playing, events.length])

  const send = () => { const r = net.current!.run(action, lose); setAt(0); setPlaying(r.events.length > 1); take(r) }
  const hosts = board.items.filter((i) => isHost(i.kind)), set = (change: Partial<Record<'from' | 'to' | 'count' | 'port', string | number>>) => onChange({ ...config, action: { ...action, ...change } as Action }, 'action')
  const kind = (value: Action['do']) => onChange({ ...config, action: (value === 'dhcp' ? { do: value, from: action.from } : { do: value, from: action.from, to: 'to' in action ? action.to : hosts.find((h) => h.id !== action.from)?.id ?? '', ...(value === 'udp' ? { count: 3 } : {}) }) as Action })
  const table = selected ? reading.tables[selected] : undefined
  const before = event?.frame && events.slice(0, at).findLast((e) => e.kind === 'travel' && (event.frame!.ip ? e.frame?.ip?.id === event.frame!.ip.id : false))
  const facts: [string, string][] = table ? [...(table.address !== undefined ? [['Uses', table.address] as [string, string]] : []), ...(table.mac ? [['MAC', table.mac] as [string, string]] : [])] : []
  const names = useMemo(() => [...new Set(board.items.flatMap((i) => (i.kind === 'server' && typeof i.set?.names === 'string' ? i.set.names.split('\n').map((l) => l.trim().split(/\s+/)[0]) : [])).filter(Boolean))], [board])
  return (
    <BenchFrame guide={guide} side={<>
      {selected && table
        ? <section className={b.panel}>
            <Inspector single board={board} id={selected} kinds={networkKinds} facts={facts} onChange={(x, key) => onChange({ ...config, board: x }, key)} />
            <Rows title="ARP table" rows={table.arp} heads={['IP address', 'MAC address']} none="Empty. It asks when it needs to." />
            <Rows title="Address table" rows={table.macs} heads={['MAC address', 'Where']} none="Empty. It learns from every frame that arrives." />
            {!!table.ports?.length && <Rows title="Spanning tree" rows={table.ports} heads={['Port', 'State']} none="" />}
            <Rows title="NAT table" rows={table.nat} heads={['Inside', 'Outside']} none="Empty. An entry appears when someone inside starts talking." />
            <Rows title="Addresses given out" rows={table.leases} heads={['MAC address', 'IP address']} none="None yet." />
          </section>
        : <section className={b.panel}><h3>The selected device</h3><p className={b.note}>Choose a device to set its addresses and to look into its tables.</p></section>}
      {event && <section className={b.panel}><h3 style={{ marginBottom: 12 }}>What the packet holds</h3><Packet event={event} before={before} /></section>}
    </>}>
      <BoardEditor board={board} onChange={(x, key) => onChange({ ...config, board: x }, key)} kinds={networkKinds} draw={networkSymbols} live={live} label="Network" single palette={palette} selected={selected} onSelect={select} undo={undo} redo={redo}>
        <span className={b.state}>Each cable joins one port to one other.</span>
      </BoardEditor>
      <Problems list={reading.problems} onPick={select} />
      <section className={b.panel}>
        <div className={s.send}>
          <label>What<select className={b.select} value={action.do} onChange={(e) => kind(e.target.value as Action['do'])}>{actions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label>From<select className={b.select} value={action.from} onChange={(e) => set({ from: e.target.value })}>{!hosts.some((h) => h.id === action.from) && <option value={action.from}>choose</option>}{hosts.map((h) => <option key={h.id}>{h.id}</option>)}</select></label>
          {action.do !== 'dhcp' && <label>{action.do === 'dns' ? 'Name' : 'To'}<input className={b.input} list="network-targets" value={action.to} spellCheck={false} maxLength={80} onChange={(e) => set({ to: e.target.value })} /><datalist id="network-targets">{[...(action.do === 'dns' ? [] : hosts.map((h) => h.id)), ...names].map((n) => <option key={n} value={n} />)}</datalist></label>}
          {action.do === 'web' && <label>Port<input className={b.input} type="number" min={1} max={65535} value={action.port ?? 80} onChange={(e) => set({ port: Math.max(1, Math.min(65535, Number(e.target.value) || 80)) })} /></label>}
          {action.do === 'udp' && <label>Messages<input className={b.input} type="number" min={1} max={9} value={action.count ?? 1} onChange={(e) => set({ count: Math.max(1, Math.min(9, Number(e.target.value) || 1)) })} /></label>}
          <label>Lose frame<select className={b.select} value={lose ?? 0} onChange={(e) => onChange({ ...config, lose: Number(e.target.value) || undefined }, 'lose')}><option value={0}>none</option>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>number {n}</option>)}</select></label>
          <Button variant="primary" onClick={send}><Send size={16} strokeWidth={2} />Send</Button>
        </div>
        {reading.outcome && <p className={s.outcome} data-ok={reading.outcome.ok} role="status">{reading.outcome.text}</p>}
        {events.length > 0 && <>
          <div className={b.row} style={{ margin: '14px 0 8px' }}>
            <Button disabled={at === 0} onClick={() => { setPlaying(false); setAt(at - 1) }}><ChevronLeft size={17} />Back</Button>
            <Button disabled={at >= events.length - 1} onClick={() => { setPlaying(false); setAt(at + 1) }}>Next<ChevronRight size={17} /></Button>
            <Button variant="quiet" onClick={() => { if (at >= events.length - 1) setAt(0); setPlaying(!playing) }}>{playing ? <><Pause size={16} />Pause</> : <><Play size={16} />Play</>}</Button>
            <Button variant="quiet" onClick={() => { net.current!.forget(); setAt(0); setPlaying(false); take(net.current!.read()) }}><RotateCcw size={16} strokeWidth={1.75} />Forget all tables</Button>
            <span className={b.state}>Step {at + 1} of {events.length}</span>
          </div>
          <ol ref={list} className={b.events} style={{ position: 'relative' }}>{events.map((e, n) => <li key={n} data-kind={e.kind}><button type="button" aria-current={n === at ? 'step' : undefined} onClick={() => { setPlaying(false); setAt(n) }}><span>{n + 1}</span><span>{e.kind === 'travel' && <strong>{e.from} → {e.at} </strong>}{e.text}</span></button></li>)}</ol>
        </>}
      </section>
    </BenchFrame>
  )
}
