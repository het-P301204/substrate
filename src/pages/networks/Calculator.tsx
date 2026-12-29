import { useSearchParams } from 'react-router'
import { useState } from 'react'
import { classOf, ipText, parseCidr, specialOf, subnet } from '@/lib/ip'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import { BitCells } from './BitCells'
import { Divide } from './Divide'
import { Six } from './Six'
import { many, StepsFour } from './StepsFour'
import s from './calculator.module.css'

export function Component() {
  usePage('Address calculator', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Address calculator' }], { href: '/networks/calculator', title: 'Address calculator', type: 'engineering' }, 'connection')
  const [params, setParams] = useSearchParams(), [text, setText] = useState(params.get('ip') ?? '192.168.10.77/26'), read = parseCidr(text)
  const type = (t: string) => { setText(t); if (parseCidr(t)) setParams({ ip: t.trim() }, { replace: true, preventScrollReset: true }) }
  const net = read && subnet(read.ip, read.bits), kind = read && specialOf(read.ip)
  return (
    <div data-tone="connection">
      <IndexHead title="Address calculator" tools={<><ButtonLink to="/learn/subnetting">Learn to do it by hand</ButtonLink><ButtonLink variant="quiet" to="/lab/networking/subnetting">Try it on the bench</ButtonLink></>}><p>Type an address. You get the result, and every step on the way to it, so that you could do it on paper next time.</p></IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Parts of the calculator" groups={[{ items: [{ id: 'four', name: 'IPv4' }, ...(read ? [{ id: 'steps', name: 'Step by step' }, { id: 'equal', name: 'Equal parts' }, { id: 'sizes', name: 'Parts by need' }] : []), { id: 'six', name: 'IPv6' }] }]} />
        <div className={s.parts}>
          <section id="four" className={s.bench} aria-labelledby="four-name">
            <h2 id="four-name" className="sr-only">IPv4, step by step</h2>
            <label className={s.type}>Address and prefix<input value={text} onChange={(e) => type(e.target.value)} spellCheck={false} maxLength={40} aria-invalid={!read} /></label>
            {!read || !net ? <p className={s.wrong} role="alert">Write an address and a prefix, such as 192.168.10.77/26, or with a mask: 192.168.10.77 255.255.255.192.</p> : <>
              <BitCells bits={read.bits} rows={[{ name: 'Address', value: read.ip }, { name: 'Mask', value: net.mask }, { name: 'Network', value: net.network }]} onBorder={(b) => type(`${ipText(read.ip)}/${b}`)} />
              <dl className={s.answer}>{([['Network', `${ipText(net.network)}/${read.bits}`], ['Mask', ipText(net.mask)], ['First device', ipText(net.first)], ['Last device', ipText(net.last)], ['Broadcast', read.bits >= 31 ? 'none' : ipText(net.broadcast)], ['Room for', `${many(net.usable)} ${net.usable === 1 ? 'device' : 'devices'}`]] as const).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
              <p className={s.kind}>{kind ? <><strong>{kind.name}.</strong> {ipText(read.ip)} lies in {kind.range}. {kind.meaning}</> : <><strong>Public.</strong> {ipText(read.ip)} is an ordinary address of the internet. It belongs to somebody, and only its owner may use it.</>} Before 1993 it would have been class {classOf(read.ip)}. Today only the prefix counts.</p>
            </>}
          </section>
          {read && net && <><StepsFour ip={read.ip} bits={read.bits} /><Divide ip={read.ip} bits={read.bits} size={net.size} /></>}
          <Six />
        </div>
      </div>
    </div>
  )
}
