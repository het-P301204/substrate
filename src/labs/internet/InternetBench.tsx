import { useEffect, useMemo, type ReactNode } from 'react'
import { Check, Minus, X } from 'lucide-react'
import { long6, short6 } from '@/lib/ip'
import { Readout, type BenchProps } from '../engine/Bench'
import { SceneFrame } from '../engine/SceneFrame'
import type { Settings } from '../engine/types'
import { withDefaults } from '../wireless/scenes'
import { linksOf, nets, OWNER, PART, PREFIX, WRONG } from './bgp'
import { DEADLINE, PARCELS } from './line'
import { BACK, CRASH, LENGTH } from './services'
import { balanceOf, bgpOf, fabricOf, getScene, httpOf, lineOf, scenes, sendOf, tasks, tlsOf, v6Of, vpnOf, wifiOf } from './scenes'
import { G, P } from './web'
import { GOOD, HOUSE, WEAK, walls } from './wifi'
import b from '../engine/bench.module.css'
import s from './internet.module.css'

const Verdict = ({ ok, children }: { ok?: boolean; children: ReactNode }) => <p className={s.verdict} data-ok={ok} role="status">{children}</p>
const Key = ({ items }: { items: [string, string][] }) => <p className={s.key}>{items.map(([colour, name]) => <span key={name} style={{ '--c': colour } as React.CSSProperties}>{name}</span>)}</p>
/** The first line stands out. The rest of a message is headers and text. */
const Message = ({ side, title, text }: { side: string; title: string; text?: string }) => <div className={s.message} data-side={side}><h3>{title}</h3><pre tabIndex={0}>{text === undefined ? 'Nothing is sent.' : <><b>{text.split('\n')[0]}</b>{text.slice(text.indexOf('\n'))}</>}</pre></div>
const speed = (bits: number) => (bits >= 1e9 ? `${(bits / 1e9).toPrecision(3)} Gbit/s` : bits >= 1e6 ? `${(bits / 1e6).toPrecision(3)} Mbit/s` : `${(bits / 1e3).toPrecision(3)} kbit/s`)
const time = (x: number) => (x < 1 ? `${Math.round(x * 1000)} ms` : x < 120 ? `${x.toPrecision(3)} s` : `${(x / 60).toPrecision(3)} min`)

/** Where each network stands in the drawing. */
const places: Record<number, [number, number]> = { 64500: [190, 50], 64501: [470, 50], 64503: [330, 130], 64502: [130, 170], 64504: [530, 170], 64505: [90, 285], 64506: [570, 285] }
const NAME = Object.fromEntries(nets.map((n) => [n.id, n.name]))

const views: Record<string, (v: Settings) => ReactNode> = {
  http: (v) => {
    const r = httpOf(v)
    return <>
      <div className={s.two}><Message side="browser" title="The browser sends" text={r.request} /><Message side="server" title="The server answers" text={r.response} /></div>
      <Verdict ok={r.status < 400}>{r.from === 'cache' ? 'The browser still has a fresh copy, and shows it. No packet leaves the computer.' : r.status === 304 ? 'Nothing has changed, says the server, and sends no page. The browser shows its own copy again.' : r.status === 301 ? 'The page has moved. The browser goes to the new address by itself.' : r.status === 405 ? `This page does not accept ${v.method}. The answer says what it accepts: ${r.allowed}.` : r.status === 403 ? 'The server understands the request, and refuses it. You are not signed in.' : r.status === 404 ? 'The server is there. The page is not.' : r.status === 503 ? 'The web server answers, but the program behind it does not. Codes that begin with 5 mean: not your mistake.' : r.status === 201 ? 'Something new was made, and the answer says where it is.' : v.method === 'HEAD' ? 'Only the headers, as for GET, and no page.' : 'The page is there.'}</Verdict>
      <Readout items={[['Status', `${r.status} ${r.reason}`], ['The page comes from', r.from], ['Bytes received', r.bytes.toLocaleString('en')]]} />
    </>
  },
  tls: (v) => {
    const r = tlsOf(v)
    return <>
      <ol className={s.talk}>{r.messages.map((m) => <li key={m.name} data-side={m.from} data-secret={m.secret}><em>{m.from === 'browser' ? 'Browser' : 'Server'}{m.secret ? ', encrypted' : ', readable by everyone'}</em><strong>{m.name}</strong><p>{m.text}</p></li>)}</ol>
      <div className={s.two}>
        <div className={s.message}><h3>What the browser checks</h3><ol className={s.checks}>{r.checks.map((c) => <li key={c.name} data-state={!c.done ? 'skipped' : c.ok ? 'good' : 'bad'}><span aria-hidden>{!c.done ? <Minus size={15} /> : c.ok ? <Check size={15} strokeWidth={2.5} /> : <X size={15} strokeWidth={2.5} />}</span><div><strong>{c.name}</strong><p>{c.done ? c.text : 'Not reached.'}</p></div></li>)}</ol></div>
        <div className={s.message}><h3>The secret, worked out twice</h3><pre tabIndex={0}>{`everyone knows   p = ${P}, g = ${G}\n\nbrowser   ${G}^${v.a} mod ${P} = ${r.A}   sent openly\nserver    ${G}^${v.b} mod ${P} = ${r.B}   sent openly\n\nbrowser   ${r.B}^${v.a} mod ${P} = ${r.secret}\nserver    ${r.A}^${v.b} mod ${P} = ${r.secret}`}</pre><p className={b.note}>Someone who listens sees {r.A} and {r.B}, but neither {String(v.a)} nor {String(v.b)}. With numbers this small they could try them all. With real ones, nobody can.</p></div>
      </div>
      <Verdict ok={r.ok}>{r.ok ? `The connection is private, and the server is who it says. The first request leaves after ${r.trips === 1 ? 'one round trip' : 'two round trips'}.` : 'The browser stops. The connection would be encrypted, but nobody could say with whom.'}</Verdict>
    </>
  },
  send: (v) => {
    const r = sendOf(v), end = Math.max(700, ...r.parcels.map((p) => p.handed ?? 0)) + 20, x = (ms: number) => 34 + (ms / end) * 590
    const colour = { fine: 'var(--mint)', late: 'var(--amber)', missing: 'var(--rose)' }
    return <>
      <svg viewBox="0 0 640 250" className={s.lanes} role="img" aria-label={`${PARCELS} parcels. ${r.fine} in time, ${r.late} too late, ${r.missing} missing.`}>
        <text x={34} y={18} fontSize="13">sent</text><text x={34} y={244} fontSize="13">given to the program</text>
        <line x1={30} x2={630} y1={34} y2={34} stroke="var(--line-strong)" /><line x1={30} x2={630} y1={214} y2={214} stroke="var(--line-strong)" />
        {r.parcels.map((p) => p.handed === undefined ? <g key={p.n}><line x1={x(p.sent)} y1={34} x2={x(p.sent + Number(v.delay) * 0.5)} y2={124} stroke={colour.missing} strokeWidth="2" strokeDasharray="4 4" /><path d={`M${x(p.sent + Number(v.delay) * 0.5) - 5} 119l10 10m0-10l-10 10`} stroke={colour.missing} strokeWidth="2.5" /></g>
          : <g key={p.n}><line x1={x(p.sent)} y1={34} x2={x(p.handed)} y2={214} stroke={colour[p.state]} strokeWidth={p.lost ? 3 : 1.6} strokeDasharray={p.lost ? '7 4' : undefined} opacity={p.lost ? 1 : 0.75} />{p.state === 'late' ? <rect x={x(p.handed) - 4} y={210} width={8} height={8} fill="var(--surface)" stroke={colour.late} strokeWidth="2" /> : <circle cx={x(p.handed)} cy={214} r={4} fill={colour[p.state]} />}</g>)}
        {r.parcels.map((p) => <circle key={p.n} cx={x(p.sent)} cy={34} r={3} fill="var(--text-2)" />)}
      </svg>
      <Key items={[['var(--mint)', 'arrived in time'], ...(v.use === 'call' ? [['var(--amber)', `later than ${DEADLINE} ms, so useless (hollow square)`] as [string, string]] : []), ['var(--rose)', 'never arrived']]} />
      <Verdict ok={r.good}>{v.use === 'file' ? (r.good ? (r.repeats ? `The file is complete. ${r.repeats === 1 ? 'One parcel was' : `${r.repeats} parcels were`} sent again, and everything behind them had to wait.` : 'The file is complete, and nothing had to be repeated.') : `${r.missing} parts are missing, and nobody has told the sender. The file is damaged.`) : r.good ? 'The call is clear. A tiny gap now and then is filled in by the program.' : v.proto === 'tcp' ? `Nothing is lost, and ${r.late} of ${PARCELS} pieces come too late to be played. The call stops and starts.` : `${r.missing} of ${PARCELS} pieces are missing. The call breaks up.`}</Verdict>
      <Readout items={[['In time', `${r.fine} of ${PARCELS}`], ['Too late', r.late], ['Missing', r.missing], ['Sent again', r.repeats], ['Longest wait', `${Math.round(r.worst)} ms`]]} />
    </>
  },
  line: (v) => {
    const r = lineOf(v), wire = Number(v.mbit) * 1e6, window = ((v.scaling ? 8e6 : 65535) * 8) / (r.rtt / 1000), loss = Number(v.loss) > 0 ? ((1460 * 8) / (r.rtt / 1000)) * (1.22 / Math.sqrt(Number(v.loss) / 100)) : Infinity
    const rows: [string, number, string][] = [['The line', wire, 'the line'], ['The window', window, 'the window'], ['The loss', loss, 'the loss']], top = wire * 1.05
    return <>
      <div className={s.limits}>{rows.map(([name, value, id]) => <div key={id} data-now={r.limit === id}><span>{name}{r.limit === id && ', the limit'}</span><div><i style={{ width: `${Math.min(100, (Math.min(value, top) / top) * 100)}%` }} /></div><output>{Number.isFinite(value) ? speed(value) : 'no limit'}</output></div>)}</div>
      <div className={s.limits}><div><span>Distance</span><div><i style={{ width: `${(r.travel / r.rtt) * 100}%` }} /></div><output>{Math.round(r.travel)} ms</output></div><div data-now={r.queue > r.travel}><span>Waiting in the buffer</span><div><i style={{ width: `${(r.queue / r.rtt) * 100}%` }} /></div><output>{Math.round(r.queue)} ms</output></div></div>
      <Verdict ok={r.call && r.use > 0.5}>{r.queue > 100 ? 'The upload has filled the buffer of the router. Every packet waits behind it, also those of a call or a game. Bandwidth would not help. A smaller, smarter buffer does.' : r.limit === 'the loss' && r.use < 0.8 ? 'TCP takes every lost packet as a sign of a full line, and slows down. The longer the way, the more slowly it recovers.' : r.limit === 'the window' ? 'The sender may only have a limited amount on its way without an answer. On a long line it spends most of the time waiting.' : 'The line itself is the limit. This is how it should be.'}</Verdict>
      <Readout items={[['Round trip', `${Math.round(r.rtt)} ms`], ['Download', speed(r.rate)], ['Of the bandwidth', `${Math.round(r.use * 100)}%`], [`${v.megabytes} MB take`, time(r.file)], ['A web page takes', time(r.page)], ['On its way at once', `${(r.inFlight / 1e6).toPrecision(2)} MB`], ['A call', r.call ? 'works' : 'is hard']]} />
    </>
  },
  v6: (v) => {
    const r = v6Of(v), split = (g: number[]) => { const t = long6(g); return <code><b>{t.slice(0, 19)}</b>{t[19]}<i>{t.slice(20)}</i></code> }
    return <>
      {r.link && <div className={s.address}><span>Link-local, always there, only for neighbours</span>{split(r.link)}<code>{short6(r.link)}</code></div>}
      {r.full ? <div className={s.address}><span>{r.kind === 'Unique local' ? 'Unique local, for the inside only' : 'Global, for the whole internet. (This prefix is kept for examples.)'}</span>{split(r.full)}<code>{short6(r.full)}</code></div> : <Verdict>{r.link ? 'No router has said which network this is. The device has an address for its neighbours, and none for the world.' : 'The hardware address is not complete.'}</Verdict>}
      <Key items={[['var(--cyan)', 'network, 64 bits, from the router'], ['var(--violet)', 'device, 64 bits, chosen by itself']]} />
      {r.full && <Verdict ok={!r.reveals}>{r.reveals ? 'The end of the address contains the hardware address. It stays the same in every network, so the device can be recognised everywhere. Most systems no longer do this.' : v.how === 'stable' ? 'The end looks random. It is always the same in this network, and different in every other. Good for a server at home.' : 'The end is random, and changes regularly. Websites cannot recognise the device by its address.'}</Verdict>}
      <h3 style={{ fontSize: '1rem' }}>Shorten this address</h3>
      <div className={s.address}><span>In full</span><code>{tasks[v.task as string]}</code></div>
      <Verdict ok={r.typed ? r.best : undefined}>{!r.typed ? 'Type your short form in the settings. Leave out zeros at the front of each group, and write :: once, for the longest row of zero groups.' : r.best ? 'Right, and exactly as the recommendation asks for it.' : r.same ? 'It is the same address, but not the recommended form. Look for zeros at the front of a group, for capital letters, and for the longest row of zeros.' : r.read ? `This is another address: ${long6(r.read)}` : 'This is not an IPv6 address. Every group has at most four digits, and :: may appear only once.'}</Verdict>
    </>
  },
  wifi: (v) => {
    const r = wifiOf(v), k = 31, tone = (d: number) => (d >= -55 ? 'var(--mint)' : d >= GOOD ? 'color-mix(in srgb, var(--mint) 55%, var(--amber))' : d >= WEAK ? 'var(--amber)' : 'var(--rose)')
    return <>
      <svg viewBox={`-6 -6 ${HOUSE.w * k + 12} ${HOUSE.h * k + 12}`} className={s.lanes} role="img" aria-label={`Plan of a house with ${r.aps.length} access points. ${Math.round(r.share * 100)} percent have a good signal. The weakest room is the ${r.worst.name.toLowerCase()}.`}>
        <g shapeRendering="crispEdges">{r.grid.map((g) => <rect key={`${g.x} ${g.y}`} x={(g.x - 0.25) * k} y={(g.y - 0.25) * k} width={k / 2} height={k / 2} fill={tone(g.dbm)} opacity={0.34} />)}</g>
        <rect width={HOUSE.w * k} height={HOUSE.h * k} fill="none" stroke="var(--text-2)" strokeWidth="4" />
        {walls.map((w) => <line key={w.join()} x1={w[0] * k} y1={w[1] * k} x2={w[2] * k} y2={w[3] * k} stroke="var(--text-2)" strokeWidth={w[4] === 'brick' ? 7 : 2.5} />)}
        {r.aps.map((a, i) => <g key={i} transform={`translate(${a.x * k} ${a.y * k})`}><circle r={15} fill="var(--violet)" /><text y={5} textAnchor="middle" fontSize="14" style={{ fill: 'var(--on-accent)', fontWeight: 600 }}>{i + 1}</text></g>)}
        {r.rooms.map((x) => <g key={x.id}><text x={x.at[0] * k} y={x.at[1] * k + 26} textAnchor="middle" fontSize="14" style={{ fill: 'var(--text)' }}>{x.name}</text><text x={x.at[0] * k} y={x.at[1] * k + 44} textAnchor="middle" fontSize="13" style={{ fill: 'var(--text)' }}>{Math.round(x.dbm)} dBm</text></g>)}
      </svg>
      <Key items={[['var(--mint)', 'strong'], ['color-mix(in srgb, var(--mint) 55%, var(--amber))', `good, down to ${GOOD} dBm`], ['var(--amber)', 'weak'], ['var(--rose)', `too weak, below ${WEAK} dBm`]]} />
      <div className={s.scroll} tabIndex={0} role="region" aria-label="Rooms"><table className={s.table}><thead><tr><th scope="col">Room</th><th scope="col">Uses</th><th scope="col">Signal</th><th scope="col">Above noise</th><th scope="col">About</th></tr></thead><tbody>{r.rooms.map((x) => <tr key={x.id}><th scope="row">{x.name}</th><td>No. {x.ap + 1}</td><td>{Math.round(x.dbm)} dBm</td><td>{Math.round(x.snr)} dB</td><td>{Math.round(x.mbit)} Mbit/s</td></tr>)}</tbody></table></div>
      <Verdict ok={r.worst.dbm >= GOOD && r.isolated && !r.crossings}>{r.worst.dbm < WEAK ? `The ${r.worst.name.toLowerCase()} is out of reach.` : r.worst.dbm < GOOD ? `The ${r.worst.name.toLowerCase()} is weak: calls will suffer there.` : r.crossings ? 'Every room has a good signal, but all access points share one channel, and only one of them can speak at a time.' : 'Every room has a good signal, and the access points do not disturb each other.'} {r.isolated ? 'Guests are kept apart.' : 'Guests are in the same network as your computers and your printer.'}</Verdict>
      <Readout items={[['Well covered', `${Math.round(r.share * 100)}%`], ['Weakest room', `${r.worst.name}, ${Math.round(r.worst.dbm)} dBm`], ['Slowest room', `about ${Math.round(r.slowest)} Mbit/s`], ['Channel width', `${r.width} MHz`]]} />
    </>
  },
  vpn: (v) => {
    const r = vpnOf(v)
    return <>
      <ul className={s.views}>{r.views.map((x) => <li key={x.who} data-sees={x.sees}><strong>{x.who}</strong><dl><div><dt>Sees a sender</dt><dd>{x.source}</dd></div><div><dt>Sees a destination</dt><dd>{x.target}</dd></div><div><dt>Learns the name</dt><dd>{x.name}</dd></div><div><dt>Can read</dt><dd>{x.content}</dd></div></dl></li>)}</ul>
      {r.layers.length > 0 && <div className={s.message}><h3>The packet, as it crosses the café</h3><ol className={s.layers}>{r.layers.map((x) => <li key={x} data-secret={x.startsWith('encrypted')}>{x}</li>)}</ol></div>}
      <Verdict ok={r.blocked ? undefined : r.reached && !r.leak && (r.inside || v.site === 'web')}>{r.blocked ? 'The tunnel is down, and the kill switch lets nothing out. No internet, and no leak either.' : !r.reached ? 'The office server has a private address. Without the tunnel, nothing leads there.' : r.leak ? (r.inside ? 'The page goes through the tunnel, but the question for its name does not. The café still learns where you are going. This is a DNS leak.' : 'The tunnel is down, and everything goes out directly, without a word. This is what a kill switch is for.') : r.inside ? (v.site === 'plain' ? 'The café sees nothing. Now whoever runs the VPN can read everything, because the website itself does not encrypt.' : v.site === 'web' ? 'Two layers of encryption. The café sees only the VPN. The VPN sees which site, and not what.' : 'The office server is reached through the tunnel, as if you were sitting there.') : v.site === 'web' ? 'No tunnel, and the content is safe all the same: HTTPS encrypts it. The café learns which site you visit.' : 'Everyone on the way can read and change this page.'}</Verdict>
      <Key items={[['var(--rose)', 'sees much'], ['var(--amber)', 'sees some'], ['var(--mint)', 'sees little']]} />
    </>
  },
  balance: (v) => {
    const r = balanceOf(v), w = 600 / LENGTH, most = Math.max(...r.servers.map((x) => x.done))
    return <>
      <svg viewBox="0 0 640 190" className={s.lanes} role="img" aria-label={`90 seconds. ${v.crash ? `Server B stops at ${CRASH} s, ${r.noticed === undefined ? 'is never left out' : `is left out ${r.noticed} s later`}, and runs again at ${BACK} s. ` : ''}${r.errors} errors out of ${r.total} requests.`}>
        {['A', 'B', 'C'].map((name, i) => <g key={name} transform={`translate(30 ${20 + i * 42})`}><text x={-24} y={20} fontSize="15" style={{ fill: 'var(--text)' }}>{name}</text>{r.ticks.map((t) => <rect key={t.t} x={t.t * w} y={t.listed[i] ? 0 : 9} width={w + 0.4} height={t.listed[i] ? 28 : 10} fill={!t.up[i] ? (t.listed[i] ? 'var(--rose)' : 'var(--line-strong)') : t.listed[i] ? 'var(--mint)' : 'var(--amber)'} opacity={0.62} />)}{r.ticks.map((t) => !t.up[i] && t.listed[i] && t.t % 2 === 0 && <path key={`x${t.t}`} d={`M${t.t * w + 1} 24L${(t.t + 1.6) * w} 4`} stroke="var(--text)" strokeWidth="1.4" />)}</g>)}
        {r.ticks.map((t) => t.errors + t.repaired > 0 && <rect key={t.t} x={30 + t.t * w} y={164 - t.errors * 3 - t.repaired * 3} width={Math.max(1, w - 1)} height={(t.errors + t.repaired) * 3} fill={t.errors ? 'var(--rose)' : 'var(--amber)'} />)}
        <line x1={30} x2={630} y1={164} y2={164} stroke="var(--line-strong)" />{[0, 30, 60, 90].map((t) => <text key={t} x={30 + t * w} y={182} textAnchor={t === 90 ? 'end' : t ? 'middle' : 'start'} fontSize="12">{t} s</text>)}
      </svg>
      <Key items={[['var(--mint)', 'works, and gets requests'], ['var(--rose)', 'dead, and still gets requests (striped)'], ['var(--line-strong)', 'dead, and left out (thin)'], ['var(--amber)', 'back, and still left out (thin)']]} />
      <div className={s.limits}>{r.servers.map((x) => <div key={x.name}><span>Server {x.name}</span><div><i style={{ width: `${(x.done / most) * 100}%` }} /></div><output>{x.done} answered</output></div>)}</div>
      <Verdict ok={r.errors === 0}>{!v.crash ? (v.slow ? (v.rule === 'least' ? 'The slow server gets less work, because its requests stay open longer.' : 'The slow server gets as much work as the others, and its visitors wait.') : 'All three share the work.') : r.errors ? `Server B was dead for ${BACK - CRASH} seconds. The balancer noticed after ${r.noticed ?? 'more than that many'} seconds, and until then ${r.errors} visitors got an error.${v.rule === 'least' ? ' A dead server has no open requests, so this rule sends it even more.' : ''}` : `${r.repaired} requests met the dead server, and were quietly sent to another one. This is safe for reading a page, and not for paying twice.`}</Verdict>
      <Readout items={[['Requests', r.total], ['Errors', r.errors], ['Repaired', r.repaired], ['Average answer', time(r.wait)]]} />
    </>
  },
  bgp: (v) => {
    const r = bgpOf(v), way = r.home.way, on = (x: number, y: number) => way.some((n, i) => i > 0 && ((way[i - 1] === x && n === y) || (way[i - 1] === y && n === x)))
    return <>
      <svg viewBox="0 0 660 330" className={s.lanes} role="img" aria-label={`The way from Home: ${way.map((n) => NAME[n]).join(', then ')}.`}>
        {linksOf({ peering: v.peering as boolean }).map((l) => { const [x1, y1] = places[l.a], [x2, y2] = places[l.b], lit = on(l.a, l.b); return <line key={`${l.a} ${l.b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={lit ? 'var(--cyan)' : 'var(--line-strong)'} strokeWidth={lit ? 5 : 2.5} strokeDasharray={l.kind === 'peer' ? '8 6' : undefined} /> })}
        {nets.map((n) => { const [x, y] = places[n.id], end = r.ways[n.id].end, bad = end === 'wrong' && n.id !== WRONG; return <g key={n.id} transform={`translate(${x} ${y})`}><rect x={-52} y={-25} width={104} height={50} rx={9} fill="var(--raised)" stroke={n.id === WRONG ? 'var(--amber)' : n.id === OWNER ? 'var(--mint)' : bad ? 'var(--rose)' : way.includes(n.id) ? 'var(--cyan)' : 'var(--line-strong)'} strokeWidth={way.includes(n.id) || bad || n.id === WRONG || n.id === OWNER ? 3 : 1.5} /><text y={-3} textAnchor="middle" fontSize="15" style={{ fill: 'var(--text)', fontWeight: 550 }}>{n.name}</text><text y={14} textAnchor="middle" fontSize="12">{n.id}</text></g> })}
      </svg>
      <Key items={[['var(--cyan)', 'the way from Home to the shop'], ['var(--mint)', 'the real owner'], ['var(--amber)', 'where mistakes happen'], ['var(--rose)', 'sent to the wrong place']]} />
      <p className={b.note}>A solid line is a contract: the lower network pays the upper one. A dashed line is a free exchange. Shop owns {PREFIX}, and pays Coast.</p>
      <div className={s.scroll} tabIndex={0} role="region" aria-label="Networks"><table className={s.table}><thead><tr><th scope="col">Network</th><th scope="col">Uses for the shop</th><th scope="col">Heard from</th><th scope="col">AS path</th></tr></thead><tbody>{nets.filter((n) => n.id !== OWNER).map((n) => { const x = r.learnt[n.id][PART] ?? r.learnt[n.id][PREFIX]; return <tr key={n.id}><th scope="row">{n.name}</th><td>{x?.prefix ?? 'nothing'}</td><td>{x ? (x.via === 'own' ? 'itself, wrongly' : `${NAME[x.from!]}, a ${x.via}`) : 'nobody'}</td><td>{x?.path.join(' ') || (x ? 'empty' : '')}</td></tr> })}</tbody></table></div>
      {r.refused.length > 0 && <ul className={b.note}>{r.refused.map((x) => <li key={x}>{x}</li>)}</ul>}
      <Verdict ok={r.misled === 0 && r.detour === 0}>{r.misled ? `${r.misled} of ${r.others} networks now send the shop’s visitors to Small. ${v.hijack === 'part' ? 'The more precise prefix wins everywhere, whatever the paths look like.' : 'Those nearer to Small, or paid by it, believe it.'}` : r.detour ? `The announcement is true, but it went where it should not. Traffic of ${r.detour} networks now squeezes through Small, because a customer’s route is preferred.` : way.length === 4 ? 'The free exchange makes the way short, and nobody has to pay a large network for it.' : 'Every network reaches the shop, over those who are paid for it.'}</Verdict>
    </>
  },
  fabric: (v) => {
    const f = { ...v, port: Number(v.port), uplink: Number(v.uplink) }, r = fabricOf(f), leaves = Number(v.leaves), spines = Number(v.spines), dead = Math.min(Number(v.deadSpines), spines)
    const at = (i: number, n: number) => 320 + (i - (n - 1) / 2) * Math.min(150, 600 / n)
    return <>
      <svg viewBox="0 0 640 250" className={s.lanes} role="img" aria-label={`${leaves} leaves and ${spines} spines, ${dead} of them broken.`}>
        {Array.from({ length: leaves }, (_, l) => Array.from({ length: spines }, (_, p) => { const off = p < dead || (v.deadLeaf && l === 0); return <line key={`${l} ${p}`} x1={at(l, leaves)} y1={140} x2={at(p, spines)} y2={62} stroke={off ? 'var(--line)' : 'var(--cyan)'} strokeWidth={off ? 1 : 2} opacity={off ? 1 : 0.7} /> }))}
        {Array.from({ length: spines }, (_, p) => <g key={p} transform={`translate(${at(p, spines)} 44)`}><rect x={-38} y={-18} width={76} height={36} rx={7} fill="var(--raised)" stroke={p < dead ? 'var(--rose)' : 'var(--violet)'} strokeWidth="2.5" strokeDasharray={p < dead ? '5 4' : undefined} /><text y={5} textAnchor="middle" fontSize="13" style={{ fill: 'var(--text)' }}>Spine {p + 1}</text></g>)}
        {Array.from({ length: leaves }, (_, l) => { const off = v.deadLeaf && l === 0, size = Math.min(70, 560 / leaves); return <g key={l} transform={`translate(${at(l, leaves)} 158)`}><rect x={-size / 2} y={-18} width={size} height={36} rx={7} fill="var(--raised)" stroke={off ? 'var(--rose)' : 'var(--mint)'} strokeWidth="2.5" strokeDasharray={off ? '5 4' : undefined} /><text y={5} textAnchor="middle" fontSize="13" style={{ fill: 'var(--text)' }}>Leaf {l + 1}</text><text y={44} textAnchor="middle" fontSize="13">{v.servers as number}</text><text y={62} textAnchor="middle" fontSize="12">servers</text></g> })}
      </svg>
      <Verdict ok={r.reach < r.total ? false : r.ratio <= 3 || undefined}>{r.reach === 0 ? 'No spine is left. Servers on the same leaf still reach each other, and nobody else.' : r.lost ? `${r.lost} servers hang on the broken leaf, and are gone. Joined to two leaves, they would have gone on.` : r.ratio > 5 ? `If all servers want to send to other racks at once, each gets ${r.each.toPrecision(2)} of its ${v.port} Gbit/s.` : dead ? 'Everyone is still reachable. The remaining spines share the load, so there is less for each.' : r.ratio <= 1 ? 'No oversubscription: every server could send at full speed to any other rack. That is expensive, and used for storage and artificial intelligence.' : 'Some oversubscription. It is cheaper, and fine as long as not everyone talks at once.'}</Verdict>
      <Readout items={[['Oversubscription', Number.isFinite(r.ratio) ? `${r.ratio.toPrecision(2).replace(/\.0$/, '')} to 1` : 'no uplink'], ['Equal ways between racks', r.paths], ['Cables between switches', r.cables], ['Servers reached', `${r.reach} of ${r.total}`], ['Up from each leaf', `${r.up} Gbit/s`], ['For each server', `${r.each.toPrecision(3)} Gbit/s`]]} />
    </>
  },
}

export default function InternetBench({ config, onChange, report, guide }: BenchProps<'internet'>) {
  const scene = getScene(config.scene)
  const v = useMemo(() => withDefaults(scene.props, config.set), [scene, config.set])
  const m = useMemo(() => scene.read(v), [scene, v])
  useEffect(() => report({ ...m, scene: scene.id }), [m, scene, report])
  return (
    <SceneFrame guide={guide} props={scene.props} values={v} onSet={(key, value) => onChange({ ...config, set: { ...config.set, [key]: value } }, key)}
      choose={guide ? undefined : <label className={b.note}>Scene<select className={b.select} value={scene.id} onChange={(e) => onChange({ scene: e.target.value, set: {} })}>{scenes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}>
      <section className={`${b.panel} ${s.scene}`}>{views[scene.id](v)}</section>
      <p className={b.note}><strong>How this is calculated.</strong> {scene.formula}</p>
    </SceneFrame>
  )
}
