import type { ReactNode } from 'react'
import { bits32, inOctets, ipText, subnet } from '@/lib/ip'
import s from './calculator.module.css'

export const many = (x: number) => x.toLocaleString('en')
/** Bits with the network part in one colour and the device part in another. */
export function Bits({ value, bits }: { value: number; bits: number }) {
  const all = inOctets(bits32(value))
  // The dots do not count as bits.
  const cut = bits === 0 ? 0 : bits === 32 ? all.length : bits + Math.floor((bits - 1) / 8)
  return <code><b>{all.slice(0, cut)}</b><i>{all.slice(cut)}</i></code>
}
/** One step: what is done and why, and beside it the sum. */
export const Step = ({ title, text, rows }: { title: string; text: string; rows: [name: string, value: ReactNode][] }) => <li><div><h3>{title}</h3><p>{text}</p></div><div className={s.work} tabIndex={0} role="group" aria-label={title}>{rows.map(([name, value], i) => <div key={i}><span>{name}</span>{value}</div>)}</div></li>

/** The way from an address and a prefix to its network, as one would do it on paper. */
export function StepsFour({ ip, bits }: { ip: number; bits: number }) {
  const net = subnet(ip, bits), host = 32 - bits, cells = (value: number) => <Bits value={value} bits={bits} />, out = (text: string) => <output>{text}</output>
  return (
    <section id="steps" className={s.part}>
      <h2>Step by step</h2>
      <ol className={s.sums}>
        <Step title="Write the address in binary" text={`Each of the four numbers becomes eight bits. ${ipText(ip).split('.')[3]} is ${(ip & 255).toString(2).padStart(8, '0')}, for example: add up the places that hold a 1, worth 128, 64, 32, 16, 8, 4, 2 and 1.`} rows={[['Address', cells(ip)]]} />
        <Step title="Draw the border" text={`The prefix /${bits} says: the first ${bits} bits name the network, and the other ${host} name the device. The mask is the same statement as an address: ${bits} ones, then ${host} zeros.`} rows={[['Mask', cells(net.mask)], ['', out(ipText(net.mask))]]} />
        <Step title="Find the network" text="Put address and mask on top of each other. Where the mask has a 1, keep the bit of the address. Where it has a 0, write 0. This is the logical AND." rows={[['Address', cells(ip)], ['AND mask', cells(net.mask)], ['Network', cells(net.network)], ['', out(ipText(net.network))]]} />
        {bits < 31 ? <>
          <Step title="Find the broadcast address" text={`Now the other way round: keep the network bits, and write a 1 into all ${host} device bits. A packet to this address is for everyone in the network.`} rows={[['Broadcast', cells(net.broadcast)], ['', out(ipText(net.broadcast))]]} />
          <Step title="First and last device" text={`One after the network, and one before the broadcast address. ${ip === net.network ? 'The address you typed is the network itself, so no device may have it.' : ip === net.broadcast ? 'The address you typed is the broadcast address, so no device may have it.' : `The address you typed is number ${many(ip - net.network)} in this network.`}`} rows={[['First', out(ipText(net.first))], ['Last', out(ipText(net.last))]]} />
          <Step title="Count" text={`${host} bits can be set in 2 to the power of ${host} ways. Two of them are taken: the network and the broadcast address.`} rows={[['Addresses', out(`2^${host} = ${many(net.size)}`)], ['For devices', out(`${many(net.size)} − 2 = ${many(net.usable)}`)]]} />
        </> : <Step title={bits === 31 ? 'A link between two devices' : 'One single address'} text={bits === 31 ? 'A /31 has only two addresses. Between two routers there is no need for a broadcast, so both may be used, one for each end.' : 'All bits belong to the network, so exactly one address is left. Such a prefix is used in routes and in firewall rules, to mean one certain device.'} rows={[['Addresses', out(net.size === 2 ? `${ipText(net.first)} and ${ipText(net.last)}` : ipText(net.first))]]} />}
      </ol>
    </section>
  )
}
