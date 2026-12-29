import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { faultHref, faults } from '@/networks'
import { ipText, parseCidr, specialOf, subnet } from '@/lib/ip'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { BitCells } from './BitCells'
import s from './hub.module.css'

const calls = ['dns-failure', 'wifi-interference', 'high-latency'].map((id) => faults.find((f) => f.id === id)!)

/** Two things that a network engineer does every day: answer a call, and divide an address. Both work right here. */
export function Desk() {
  const [text, setText] = useState('192.168.10.77/26'), read = parseCidr(text), net = read && subnet(read.ip, read.bits)
  return (
    <section className={s.desk} aria-label="Two daily tasks">
      <div className="wrap">
        <div className={s.calls}>
          <h2>Somebody calls</h2>
          <ul>{calls.map((f) => <li key={f.id}><Go to={faultHref(f)}><span className="voice">{f.report}</span></Go></li>)}</ul>
          <p>You choose the tests, and name the cause.</p>
          <ButtonLink to="/networks/troubleshoot">Find the fault, {faults.length} cases<ArrowRight size={16} strokeWidth={1.9} aria-hidden /></ButtonLink>
        </div>
        <div className={s.address}>
          <h2>Address calculator</h2>
          <label><span className="sr-only">Address and prefix</span><input value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} maxLength={40} aria-invalid={!read} /></label>
          {read && net ? <>
            <BitCells rows={[{ name: 'Address', value: read.ip }]} bits={read.bits} />
            <dl><div><dt>Network</dt><dd>{ipText(net.network)}/{read.bits}</dd></div><div><dt>Room for</dt><dd>{net.usable.toLocaleString('en')} {net.usable === 1 ? 'device' : 'devices'}</dd></div><div><dt>Kind</dt><dd>{specialOf(read.ip)?.name ?? 'Public'}</dd></div></dl>
          </> : <p role="alert">Write an address and a prefix, such as 192.168.10.77/26.</p>}
          <ButtonLink variant="quiet" to={read ? `/networks/calculator?ip=${encodeURIComponent(text.trim())}` : '/networks/calculator'}>Every step of the sum<ArrowRight size={16} strokeWidth={1.9} aria-hidden /></ButtonLink>
        </div>
      </div>
    </section>
  )
}
