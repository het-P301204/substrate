import { useState } from 'react'
import { allocate, divide, ipText } from '@/lib/ip'
import { many } from './StepsFour'
import s from './calculator.module.css'

/** One range cut into pieces: equal ones first, then ones that fit the need. */
export function Divide({ ip, bits, size }: { ip: number; bits: number; size: number }) {
  const [into, setInto] = useState(2), [wants, setWants] = useState('School rooms 100\nOffices 25\nPrinters 10\nLink to the router 2')
  const parts = bits + into <= 32 ? divide(ip, bits, bits + into) : []
  const rows = wants.split('\n').flatMap((l) => { const m = /^(.*\S)\s+(\d{1,8})$/.exec(l.trim()); return m && Number(m[2]) > 0 ? [{ name: m[1], hosts: Number(m[2]) }] : [] }), skipped = wants.split('\n').filter((l) => l.trim()).length - rows.length
  const plan = allocate(ip, bits, rows), used = plan.reduce((sum, p) => sum + (p.net?.size ?? 0), 0)
  return (
    <>
      <section id="equal" className={s.part}>
        <h2>Divide it into equal parts</h2>
        <div className={s.split}>
          <div><p>Each bit that you move from the device part to the network part doubles the number of networks, and halves their size.</p><label className={s.field}>Number of parts<select value={into} onChange={(e) => setInto(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6].map((x) => <option key={x} value={x}>{2 ** x} (/{bits + x})</option>)}</select></label></div>
          {parts.length ? <div className={s.scroll} tabIndex={0} role="region" aria-label="The parts"><table className={s.nets}><thead><tr><th scope="col">Network</th><th scope="col">First device</th><th scope="col">Last device</th><th scope="col">Broadcast</th><th scope="col">Devices</th></tr></thead><tbody>{parts.map((p) => <tr key={p.network}><td>{ipText(p.network)}/{p.bits}</td><td>{ipText(p.first)}</td><td>{ipText(p.last)}</td><td>{p.bits >= 31 ? 'none' : ipText(p.broadcast)}</td><td>{many(p.usable)}</td></tr>)}</tbody></table></div> : <p>A /{bits} is too small for that many parts.</p>}
        </div>
      </section>
      <section id="sizes" className={s.part}>
        <h2>Divide it by need</h2>
        <div className={s.split}>
          <div><p>Groups are rarely equally large. Write one on each line, with the number of devices at the end. The calculator starts with the largest, and gives each group the smallest network that is large enough. This is VLSM, with masks of different lengths.</p><textarea className={s.wants} value={wants} onChange={(e) => setWants(e.target.value)} spellCheck={false} maxLength={2000} aria-label="Groups and their sizes" />{skipped > 0 && <p className={s.wrong} role="status">{skipped === 1 ? 'One line has' : `${skipped} lines have`} no number above 0 at the end, and {skipped === 1 ? 'is' : 'are'} left out.</p>}</div>
          {plan.length > 0 && <div>
            <div className={s.strip} role="img" aria-label={`${many(used)} of ${many(size)} addresses are given out.`}>{plan.filter((p) => p.net).map((p, i) => <i key={`${p.name}${i}`} style={{ width: `${(p.net!.size / size) * 100}%` }} title={p.name}>{p.net!.size / size > 0.09 ? p.name : ''}</i>)}</div>
            <div className={s.scroll} tabIndex={0} role="region" aria-label="The plan"><table className={s.nets}><thead><tr><th scope="col">Group</th><th scope="col">Needs</th><th scope="col">Network</th><th scope="col">Devices from</th><th scope="col">to</th><th scope="col">Room for</th></tr></thead><tbody>{plan.map((p, i) => <tr key={`${p.name}${i}`}><th scope="row">{p.name}</th><td>{many(p.hosts)}</td>{p.net ? <><td>{ipText(p.net.network)}/{p.net.bits}</td><td>{ipText(p.net.first)}</td><td>{ipText(p.net.last)}</td><td>{many(p.net.usable)}</td></> : <td colSpan={4} className={s.wrong}>does not fit any more</td>}</tr>)}</tbody></table></div>
            <p>{many(used)} of {many(size)} addresses are given out. The router of each network needs one of its addresses too, so count it among the devices.</p>
          </div>}
        </div>
      </section>
    </>
  )
}
