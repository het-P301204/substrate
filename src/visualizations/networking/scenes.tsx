import { Box, Part, range, Tag, Toggle, Traveller, Wire } from '../shared/kit'
import type { SceneProps } from '../types'
import { table, type Addressing, type Forward, type Guard, type Ladder, type Travel } from './models'
import s from './networking.module.css'

/** The wrapping of the frame that is on its way. */
export function Wrapping({ state: { frame: f } }: SceneProps<Travel>) {
  if (!f) return <p className={s.quiet}>The wrapping of each frame appears here while it travels.</p>
  return (
    <div className={s.wrapping}>
      <div data-ink="amber"><h5>Outside: Ethernet, for this stretch only</h5><dl><dt>From</dt><dd>{f.src}</dd><dt>To</dt><dd>{f.dst === 'ff:ff:ff:ff:ff:ff' ? 'everyone here' : f.dst}</dd></dl>
        {f.arp ? <div data-ink="violet"><h5>Inside: ARP</h5><dl><dt>{f.arp.op === 'request' ? 'Asks for' : 'Answers'}</dt><dd>{f.arp.op === 'request' ? `who has ${f.arp.askIp}?` : `${f.arp.fromIp} is at ${f.arp.fromMac}`}</dd></dl></div>
          : f.ip && <div data-ink="cyan"><h5>Inside: IP, from end to end</h5><dl><dt>From</dt><dd>{f.ip.src}</dd><dt>To</dt><dd>{f.ip.dst}</dd><dt>Time to live</dt><dd>{f.ip.ttl}</dd></dl>
            <div data-ink="mint"><h5>{f.ip.proto}</h5><dl>{f.ip.proto !== 'ICMP' && <><dt>Ports</dt><dd>{f.ip.sport} to {f.ip.dport}</dd></>}<dt>Says</dt><dd>{f.ip.text}</dd></dl></div></div>}
      </div>
    </div>
  )
}

export function ForwardScene({ state: x }: SceneProps<Forward>) {
  const out = x.best !== undefined ? Number(table[x.best].out.slice(-1)) : 0, Y = [0, 86, 196, 306][out], leaving = x.stage === 'leave', gone = x.stage === 'expired'
  const wrapped = !!x.mac
  return (
    <>
      <rect x="196" y="20" width="450" height="370" rx="14" className={s.router} /><Tag x={214} y={44} anchor="start" strong>Router</Tag>
      <Part id="in" hit={[20, 150, 190, 90]}><Box x={84} y={196} w={116} h={64} name="Network 10.0.1.0" tone="cyan" /><Wire d="M142 196H196" tone="cyan" on={x.stage === 'arrive'} /><Tag note x={170} y={178} size={12}>port 1</Tag></Part>
      <Part id="out" hit={[646, 40, 200, 320]}>{[['Network 10.0.1.0', 86], ['Network 10.0.2.0', 196], ['Internet', 306]].map(([name, y], n) => <g key={name}><Wire d={`M646 ${y}H706`} tone="mint" on={out === n + 1 && ['choose', 'wrap', 'leave'].includes(x.stage)} /><Box x={768} y={y as number} w={124} h={58} name={name as string} tone="cyan" on={out === n + 1 && leaving} /><Tag note x={676} y={(y as number) - 18} size={12}>port {n + 1}</Tag></g>)}</Part>
      <Part id="table" hit={[404, 56, 232, 226]}><Tag x={416} y={76} anchor="start" strong size={14}>Routing table</Tag>
        {table.map((r, n) => <g key={r.range} className={s.row} data-now={x.stage === 'look' && x.row === n} data-fits={x.fits.includes(n)} data-best={x.best === n}><rect x="412" y={88 + n * 46} width="220" height="38" rx="6" /><text x="422" y={112 + n * 46}>{r.range}</text><text x="624" y={112 + n * 46} textAnchor="end">{r.out}</text></g>)}</Part>
      <Part id="packet" hit={[208, 96, 186, 230]}>
        {wrapped && x.stage !== 'arrive' && <g data-ink="amber" className={s.wrap}><rect x="212" y="120" width="180" height="186" rx="10" /><text x="222" y="140">to {x.mac![1]}</text><text x="222" y="298">from {x.mac![0]}</text></g>}
        {x.stage !== 'arrive' && !leaving && <g data-ink={gone ? 'rose' : 'cyan'} className={s.wrap}><rect x="224" y="152" width="156" height="124" rx="8" /><text x="236" y="176">to</text><text x="236" y="196" className={s.big}>{x.to}</text><text x="236" y="220">from</text><text x="236" y="238" className={s.big}>10.0.1.5</text><text x="236" y="264">time to live {x.ttl}</text></g>}
      </Part>
      {x.stage === 'arrive' && <Traveller d="M142 196L300 196" run="in" tone="amber" label="frame" />}
      {leaving && <Traveller d={`M392 216L560 ${Y}L706 ${Y}`} run="out" tone="amber" label="frame" time={1.3} />}
      {gone && <Tag x={300} y={334} strong tone="rose">dropped</Tag>}
      <Tag note x={420} y={312} anchor="start" size={12.5}>/24 means: the first 24 bits must match</Tag>
    </>
  )
}

export function LadderScene({ state: x }: SceneProps<Ladder>) {
  const L = 190, R = 610, Y = (n: number) => 104 + n * 50, last = x.messages.at(-1)
  return (
    <>
      <Part id="client" hit={[110, 14, 160, 400]}><Box x={L} y={44} w={150} h={56} name="Client" value={x.client} tone="violet" on={x.client === 'connected'} /><path d={`M${L} 72V410`} className={s.life} /></Part>
      <Part id="server" hit={[530, 14, 160, 400]}><Box x={R} y={44} w={150} h={56} name="Server" value={x.server} tone="mint" on={x.server === 'connected'} /><path d={`M${R} 72V410`} className={s.life} /></Part>
      <Part id="messages" hit={[L + 6, 84, R - L - 12, 320]}>{x.messages.map((m) => { const a = m.from === 'client' ? L : R, b = m.from === 'client' ? R : L, y = Y(m.at), end = m.lost ? a + (b - a) * 0.55 : b, d = `M${a} ${y}L${end} ${y + (m.lost ? 14 : 26)}`; return <g key={m.at}><g data-ink={m.lost ? 'rose' : m.tone} className={s.message}><path d={d} strokeDasharray={m.lost ? '6 5' : undefined} />{!m.lost && <path d={`M${b + (a < b ? -11 : 11)} ${y + 19}L${b} ${y + 26}L${b + (a < b ? -12 : 12)} ${y + 30}`} />}</g><Tag x={400} y={y + 2} strong size={14} tone={m.lost ? 'rose' : m.tone}>{m.name}{m.lost ? ', lost' : ''}</Tag><Tag note x={400} y={y + 31} size={12.5} mono>{m.detail}</Tag></g> })}</Part>
      {last && <Traveller d={(() => { const a = last.from === 'client' ? L : R, b = last.from === 'client' ? R : L, y = Y(last.at); return `M${a} ${y}L${b} ${y + 26}` })()} run={last.at + (last.lost ? 100 : 0) + x.messages.length * 1000} tone={last.tone} lost={last.lost} />}
      <Tag note x={L - 14} y={404} anchor="end" size={12.5}>time runs down</Tag>
    </>
  )
}

export function GuardScene({ state: x, p, set }: SceneProps<Guard>) {
  const rules = ['allow everything that goes out', 'allow port 443 to the web server', 'block everything else'], open = p.web as boolean, d = x.way === 'in' ? 'M690 200L520 200' : 'M130 200L290 200', on = x.way === 'in' ? 'M290 200L130 200' : 'M520 200L690 200'
  return (
    <>
      <Part id="inside" hit={[16, 100, 160, 200]}><rect x="20" y="104" width="150" height="190" rx="14" className={s.zone} /><Tag x={95} y={128} strong>Your network</Tag><Box x={95} y={176} w={122} h={44} name="Computer" tone="mint" /><Box x={95} y={238} w={122} h={44} name="Web server" tone="mint" /></Part>
      <Part id="outside" hit={[640, 100, 160, 200]}><rect x="650" y="104" width="150" height="190" rx="14" className={s.zone} /><Tag x={725} y={128} strong>Internet</Tag><Box x={725} y={200} w={122} h={60} name={x.way === 'in' ? x.from.replace(/^\w/, (c) => c.toUpperCase()) : 'Website'} tone={x.stage === 'stop' ? 'rose' : 'cyan'} /></Part>
      <rect x="250" y="20" width="320" height="350" rx="14" className={s.router} /><Tag x={270} y={46} anchor="start" strong>Firewall</Tag>
      <Part id="memory" hit={[262, 56, 296, 76]}><rect x="266" y="60" width="288" height="66" rx="8" className={s.list} data-on={x.stage === 'known'} /><Tag x={280} y={82} anchor="start" size={13}>Conversations it knows</Tag><Tag x={280} y={106} anchor="start" size={13.5} strong>{x.known[0] ?? 'none'}</Tag></Part>
      <Part id="rules" hit={[262, 220, 296, 142]}><Tag x={270} y={238} anchor="start" size={13}>Rules, from the top</Tag>{rules.map((r, n) => <g key={r} className={s.row} data-now={x.rule === n && x.stage === 'rules'} data-best={x.rule === n && x.stage !== 'rules'} data-off={n === 1 && !open}><rect x="266" y={248 + n * 38} width="288" height="32" rx="6" /><text x="276" y={269 + n * 38}>{n + 1}. {r}</text></g>)}</Part>
      <Toggle x={600} y={302} on={open} name="Rule 2" onChange={(v) => set('web', v)} />
      <Part id="packet" hit={[250, 170, 320, 50]}><Wire d="M170 200H250" tone="mint" on={x.stage === 'pass'} /><Wire d="M570 200H650" tone="cyan" on={x.way === 'in' || x.stage === 'pass'} />{!['come', 'pass', 'stop'].includes(x.stage) && <g data-ink="cyan" className={s.wrap}><rect x="330" y="146" width="160" height="60" rx="8" /><text x="342" y="170">from {x.from}</text><text x="342" y="192">{x.from === 'the website' ? 'from port' : 'to port'} {x.port}</text></g>}{x.stage === 'stop' && <Tag x={410} y={186} strong tone="rose" size={18}>dropped</Tag>}</Part>
      {x.stage === 'come' && <Traveller d={d} run={`c${x.from}`} label={x.from === 'the website' ? 'from port 443' : `port ${x.port}`} />}{x.stage === 'pass' && <Traveller d={on} run={`p${x.from}`} tone="mint" label="allowed" />}
    </>
  )
}

export function AddressScene({ state: x }: SceneProps<Addressing>) {
  const bit = (n: number, i: number) => (n >>> (31 - i)) & 1, X = (i: number) => 116 + i * 20 + Math.floor(i / 8) * 14, W = (v: number) => 116 + (v / 255) * 668, size = 2 ** (32 - x.bits), low = x.network & 255
  const row = (n: number, y: number, id: string, name: string, text: string) => <Part id={id} hit={[20, y - 20, 780, 40]}><Tag x={104} y={y + 5} anchor="end" size={13.5}>{name}</Tag>{range(32).map((i) => <g key={i} data-ink={i < x.bits ? 'violet' : 'cyan'} className={s.bit} data-on={!!bit(n, i)}><rect x={X(i)} y={y - 13} width="18" height="26" rx="3" /><text x={X(i) + 9} y={y + 5} textAnchor="middle">{bit(n, i)}</text></g>)}<Tag x={X(31) + 28} y={y + 5} anchor="start" strong mono size={13.5}>{text}</Tag></Part>
  return (
    <>
      {row(x.ip, 60, 'mine', 'Your address', x.text.ip)}{row(x.mask, 106, 'mask', 'Mask', x.text.mask)}{row(x.second, 152, 'other', 'The other', x.text.second)}
      <path d={`M${X(x.bits - 1) + 23} 34V178`} className={s.border} /><Tag note x={X(x.bits - 1) + 14} y={28} anchor="end" size={13} tone="violet">network</Tag><Tag note x={X(x.bits - 1) + 32} y={28} anchor="start" size={13} tone="cyan">device</Tag>
      <Part id="block" hit={[100, 208, 700, 100]}><rect x="116" y="246" width="668" height="26" rx="5" className={s.list} /><rect x={W(low)} y="246" width={Math.max(4, (Math.min(size, 256) / 255) * 668 - 2)} height="26" rx="4" className={s.mine} /><Tag x={116} y={234} anchor="start" size={13}>192.168.1.0 to 192.168.1.255, and your network in it</Tag><circle cx={W(x.ip & 255)} cy="259" r="8" className={s.you} /><circle cx={W(x.second & 255)} cy="259" r="8" className={s.them} data-same={x.same} /></Part>
      <Tag x={116} y={306} anchor="start" size={15} strong tone={x.same ? 'mint' : 'amber'}>{x.same ? 'Same network: send it directly.' : 'Another network: send it to the router.'}</Tag>
    </>
  )
}
