import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { allocate, bits32, classOf, divide, inOctets, ipText, long6, parse6, parseCidr, prefix6, short6, special6, specialOf, subnet } from '@/lib/ip'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import n from './networks.module.css'

/** Bits with the network part in one colour and the device part in another. */
function Bits({ value, bits }: { value: number; bits: number }) {
  const all = inOctets(bits32(value))
  // The dots do not count as bits.
  const cut = bits === 0 ? 0 : bits === 32 ? all.length : bits + Math.floor((bits - 1) / 8)
  return <code><b>{all.slice(0, cut)}</b><i>{all.slice(cut)}</i></code>
}
const many = (x: number) => x.toLocaleString('en')

function Four() {
  const [params, setParams] = useSearchParams(), [text, setText] = useState(params.get('ip') ?? '192.168.10.77/26')
  const [into, setInto] = useState(2), [wants, setWants] = useState('School rooms 100\nOffices 25\nPrinters 10\nLink to the router 2')
  const read = parseCidr(text)
  const type = (t: string) => { setText(t); if (parseCidr(t)) setParams({ ip: t.trim() }, { replace: true, preventScrollReset: true }) }
  const net = read && subnet(read.ip, read.bits), host = read && 32 - read.bits, kind = read && specialOf(read.ip)
  const parts = read && read.bits + into <= 32 ? divide(read.ip, read.bits, read.bits + into) : []
  const rows = wants.split('\n').flatMap((l) => { const m = /^(.*\S)\s+(\d{1,8})$/.exec(l.trim()); return m && Number(m[2]) > 0 ? [{ name: m[1], hosts: Number(m[2]) }] : [] }), skipped = wants.split('\n').filter((l) => l.trim()).length - rows.length
  const plan = read ? allocate(read.ip, read.bits, rows) : [], used = plan.reduce((sum, p) => sum + (p.net?.size ?? 0), 0)
  return <>
    <section className={`wrap ${c.section}`} aria-labelledby="four">
      <h2 id="four" className={c.sectionTitle}>IPv4, step by step</h2>
      <div className={n.inputs}><label>Address and prefix<input value={text} onChange={(e) => type(e.target.value)} spellCheck={false} maxLength={40} aria-invalid={!read} /></label></div>
      {!read && <p className={n.wrong} role="alert" style={{ marginTop: 'var(--s3)' }}>Write an address and a prefix, such as 192.168.10.77/26, or with a mask: 192.168.10.77 255.255.255.192.</p>}
      {read && net && host !== undefined && <>
        <dl className={n.answer}>
          {([['Network', `${ipText(net.network)}/${read.bits}`], ['Mask', ipText(net.mask)], ['First device', ipText(net.first)], ['Last device', ipText(net.last)], ['Broadcast', read.bits >= 31 ? 'none' : ipText(net.broadcast)], ['Room for', `${many(net.usable)} ${net.usable === 1 ? 'device' : 'devices'}`]] as const).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl>
        <p style={{ marginTop: 'var(--s4)', maxWidth: '72ch' }}>{kind ? <><strong>{kind.name}.</strong> {ipText(read.ip)} lies in {kind.range}. {kind.meaning}</> : <><strong>Public.</strong> {ipText(read.ip)} is an ordinary address of the internet. It belongs to somebody, and only its owner may use it.</>} <span className="muted">Before 1993 it would have been class {classOf(read.ip)}. Today only the prefix counts.</span></p>
        <ol className={n.sums}>
          <li><div><h3>Write the address in binary</h3><p>Each of the four numbers becomes eight bits. {ipText(read.ip).split('.')[3]} is {(read.ip & 255).toString(2).padStart(8, '0')}, for example: add up the places that hold a 1, worth 128, 64, 32, 16, 8, 4, 2 and 1.</p></div><div className={n.work} tabIndex={0}><div><span>Address</span><Bits value={read.ip} bits={read.bits} /></div></div></li>
          <li><div><h3>Draw the border</h3><p>The prefix /{read.bits} says: the first {read.bits} bits name the network, and the other {host} name the device. The mask is the same statement as an address: {read.bits} ones, then {host} zeros.</p></div><div className={n.work} tabIndex={0}><div><span>Mask</span><Bits value={net.mask} bits={read.bits} /></div><div><span /><output>{ipText(net.mask)}</output></div></div></li>
          <li><div><h3>Find the network</h3><p>Put address and mask on top of each other. Where the mask has a 1, keep the bit of the address. Where it has a 0, write 0. This is the logical AND.</p></div><div className={n.work} tabIndex={0}><div><span>Address</span><Bits value={read.ip} bits={read.bits} /></div><div><span>AND mask</span><Bits value={net.mask} bits={read.bits} /></div><div><span>Network</span><Bits value={net.network} bits={read.bits} /></div><div><span /><output>{ipText(net.network)}</output></div></div></li>
          {read.bits < 31 ? <>
            <li><div><h3>Find the broadcast address</h3><p>Now the other way round: keep the network bits, and write a 1 into all {host} device bits. A packet to this address is for everyone in the network.</p></div><div className={n.work} tabIndex={0}><div><span>Broadcast</span><Bits value={net.broadcast} bits={read.bits} /></div><div><span /><output>{ipText(net.broadcast)}</output></div></div></li>
            <li><div><h3>First and last device</h3><p>One after the network, and one before the broadcast address. {read.ip === net.network ? 'The address you typed is the network itself, so no device may have it.' : read.ip === net.broadcast ? 'The address you typed is the broadcast address, so no device may have it.' : `The address you typed is number ${many(read.ip - net.network)} in this network.`}</p></div><div className={n.work} tabIndex={0}><div><span>First</span><output>{ipText(net.first)}</output></div><div><span>Last</span><output>{ipText(net.last)}</output></div></div></li>
            <li><div><h3>Count</h3><p>{host} bits can be set in 2 to the power of {host} ways. Two of them are taken: the network and the broadcast address.</p></div><div className={n.work} tabIndex={0}><div><span>Addresses</span><output>2^{host} = {many(net.size)}</output></div><div><span>For devices</span><output>{many(net.size)} − 2 = {many(net.usable)}</output></div></div></li>
          </> : <li><div><h3>{read.bits === 31 ? 'A link between two devices' : 'One single address'}</h3><p>{read.bits === 31 ? 'A /31 has only two addresses. Between two routers there is no need for a broadcast, so both may be used, one for each end.' : 'All bits belong to the network, so exactly one address is left. Such a prefix is used in routes and in firewall rules, to mean one certain device.'}</p></div><div className={n.work} tabIndex={0}><div><span>Addresses</span><output>{net.size === 2 ? `${ipText(net.first)} and ${ipText(net.last)}` : ipText(net.first)}</output></div></div></li>}
        </ol>
      </>}
    </section>
    {read && net && <section className={`wrap ${c.section}`} aria-labelledby="equal">
      <h2 id="equal" className={c.sectionTitle}>Divide it into equal parts</h2>
      <p style={{ maxWidth: '72ch' }}>Each bit that you move from the device part to the network part doubles the number of networks, and halves their size.</p>
      <div className={n.inputs} style={{ marginBlock: 'var(--s4)' }}><label>Number of parts<select value={into} onChange={(e) => setInto(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6].map((x) => <option key={x} value={x}>{2 ** x} (/{read.bits + x})</option>)}</select></label></div>
      {parts.length ? <div className={n.scroll} tabIndex={0} role="region" aria-label="The parts"><table className={n.nets}><thead><tr><th scope="col">Network</th><th scope="col">First device</th><th scope="col">Last device</th><th scope="col">Broadcast</th><th scope="col">Devices</th></tr></thead><tbody>{parts.map((p) => <tr key={p.network}><td>{ipText(p.network)}/{p.bits}</td><td>{ipText(p.first)}</td><td>{ipText(p.last)}</td><td>{p.bits >= 31 ? 'none' : ipText(p.broadcast)}</td><td>{many(p.usable)}</td></tr>)}</tbody></table></div> : <p className="muted">A /{read.bits} is too small for that many parts.</p>}
    </section>}
    {read && net && <section className={`wrap ${c.section}`} aria-labelledby="sizes">
      <h2 id="sizes" className={c.sectionTitle}>Divide it by need</h2>
      <p style={{ maxWidth: '72ch', marginBottom: 'var(--s4)' }}>Groups are rarely equally large. Write one on each line, with the number of devices at the end. The calculator starts with the largest, and gives each group the smallest network that is large enough. This is VLSM, with masks of different lengths.</p>
      <textarea className={n.wants} value={wants} onChange={(e) => setWants(e.target.value)} spellCheck={false} maxLength={2000} aria-label="Groups and their sizes" />
      {skipped > 0 && <p className={n.wrong} role="status">{skipped === 1 ? 'One line has' : `${skipped} lines have`} no number above 0 at the end, and {skipped === 1 ? 'is' : 'are'} left out.</p>}
      {plan.length > 0 && <>
        <div className={n.strip} role="img" aria-label={`${many(used)} of ${many(net.size)} addresses are given out.`}>{plan.filter((p) => p.net).map((p, i) => <i key={`${p.name}${i}`} style={{ width: `${(p.net!.size / net.size) * 100}%` }} title={p.name}>{p.net!.size / net.size > 0.09 ? p.name : ''}</i>)}</div>
        <div className={n.scroll} tabIndex={0} role="region" aria-label="The plan"><table className={n.nets}><thead><tr><th scope="col">Group</th><th scope="col">Needs</th><th scope="col">Network</th><th scope="col">Devices from</th><th scope="col">to</th><th scope="col">Room for</th></tr></thead><tbody>{plan.map((p, i) => <tr key={`${p.name}${i}`}><th scope="row">{p.name}</th><td>{many(p.hosts)}</td>{p.net ? <><td>{ipText(p.net.network)}/{p.net.bits}</td><td>{ipText(p.net.first)}</td><td>{ipText(p.net.last)}</td><td>{many(p.net.usable)}</td></> : <td colSpan={4} className={n.wrong}>does not fit any more</td>}</tr>)}</tbody></table></div>
        <p className="muted" style={{ marginTop: 'var(--s3)' }}>{many(used)} of {many(net.size)} addresses are given out. The router of each network needs one of its addresses too, so count it among the devices.</p>
      </>}
    </section>}
  </>
}

function Six() {
  const [text, setText] = useState('2001:0db8:0000:0000:0008:0000:0000:417a')
  const [address, rest, more] = text.trim().split('/'), fits = more === undefined && (rest === undefined || (/^\d{1,3}$/.test(rest) && Number(rest) <= 128)), g = fits ? parse6(address ?? '') : undefined, bits = rest === undefined ? 64 : Number(rest), kind = g && special6(g)
  const plain = g?.map((x) => x.toString(16)).join(':')
  return (
    <section className={`wrap ${c.section}`} aria-labelledby="six">
      <h2 id="six" className={c.sectionTitle}>IPv6, long and short</h2>
      <div className={n.inputs}><label>IPv6 address, with or without a prefix<input style={{ width: 'min(100%, 520px)' }} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} maxLength={60} aria-invalid={!g} /></label></div>
      {!g ? <p className={n.wrong} role="alert" style={{ marginTop: 'var(--s3)' }}>This is not an IPv6 address. It has eight groups of up to four digits, 0 to 9 and a to f, and :: may appear only once. A prefix is a number from 0 to 128.</p> : <>
        <dl className={n.answer}>{[['Short form', short6(g)], ['In full', long6(g)], ['Kind', kind ? `${kind.name}, ${kind.range}` : 'not assigned for use'], [`Network, /${bits}`, `${short6(prefix6(g, bits))}/${bits}`]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        {kind && <p style={{ marginTop: 'var(--s4)' }}>{kind.meaning}</p>}
        <ol className={n.sums}>
          <li><div><h3>All 128 bits</h3><p>Eight groups of four hexadecimal digits. Each digit stands for four bits.</p></div><div className={n.work} tabIndex={0}><code>{long6(g)}</code></div></li>
          <li><div><h3>Leave out zeros at the front of each group</h3><p>Only at the front. 0db8 becomes db8, and 0000 becomes 0. A zero at the end counts.</p></div><div className={n.work} tabIndex={0}><code>{plain}</code></div></li>
          <li><div><h3>Replace the longest row of zero groups by ::</h3><p>Once only, or nobody could tell how many zeros belong where. A single zero group stays. If two rows are equally long, the first one is replaced.</p></div><div className={n.work} tabIndex={0}><code>{short6(g)}</code></div></li>
        </ol>
      </>}
    </section>
  )
}

export function Component() {
  usePage('Address calculator', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Address calculator' }], { href: '/networks/calculator', title: 'Address calculator', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Address calculator</RisingText>
        <p className="lead">Type an address. You get the result, and every step on the way to it, so that you could do it on paper next time.</p>
        <div className={c.buttons}><ButtonLink to="/learn/subnetting">Learn to do it by hand</ButtonLink><ButtonLink variant="quiet" to="/lab/networking/subnetting">Try it on the bench</ButtonLink></div>
      </header>
      <Four /><Six />
      <div className={c.end} />
    </div>
  )
}
