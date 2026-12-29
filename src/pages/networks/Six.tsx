import { useState } from 'react'
import { long6, parse6, prefix6, short6, special6 } from '@/lib/ip'
import { Step } from './StepsFour'
import s from './calculator.module.css'

export function Six() {
  const [text, setText] = useState('2001:0db8:0000:0000:0008:0000:0000:417a')
  const [address, rest, more] = text.trim().split('/'), fits = more === undefined && (rest === undefined || (/^\d{1,3}$/.test(rest) && Number(rest) <= 128)), g = fits ? parse6(address ?? '') : undefined, bits = rest === undefined ? 64 : Number(rest), kind = g && special6(g)
  return (
    <section id="six" className={s.part}>
      <h2>IPv6, long and short</h2>
      <div className={s.bench}>
        <label className={s.type} data-long>IPv6 address, with or without a prefix<input value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} maxLength={60} aria-invalid={!g} /></label>
        {!g ? <p className={s.wrong} role="alert">This is not an IPv6 address. It has eight groups of up to four digits, 0 to 9 and a to f, and :: may appear only once. A prefix is a number from 0 to 128.</p> : <>
          <dl className={s.answer} data-two>{[['Short form', short6(g)], ['In full', long6(g)], ['Kind', kind ? `${kind.name}, ${kind.range}` : 'not assigned for use'], [`Network, /${bits}`, `${short6(prefix6(g, bits))}/${bits}`]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          {kind && <p className={s.kind}>{kind.meaning}</p>}
        </>}
      </div>
      {g && <ol className={s.sums}>
        <Step title="All 128 bits" text="Eight groups of four hexadecimal digits. Each digit stands for four bits." rows={[['', <code key="c">{long6(g)}</code>]]} />
        <Step title="Leave out zeros at the front of each group" text="Only at the front. 0db8 becomes db8, and 0000 becomes 0. A zero at the end counts." rows={[['', <code key="c">{g.map((x) => x.toString(16)).join(':')}</code>]]} />
        <Step title="Replace the longest row of zero groups by ::" text="Once only, or nobody could tell how many zeros belong where. A single zero group stays. If two rows are equally long, the first one is replaced." rows={[['', <code key="c">{short6(g)}</code>]]} />
      </ol>}
    </section>
  )
}
