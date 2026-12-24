import { useState } from 'react'
import { Stage3D } from '@/components/diagrams/Stage3D'
import { Figure } from '@/components/ui/blocks'
import { DomainArt } from '@/illustrations/DomainArt'
import { boardParts } from './boardParts'
import s from './labs.module.css'

export default function MotherboardLab() {
  const [id, setId] = useState('cpu')
  const part = boardParts.find((p) => p.id === id)!
  const name = (other: string) => boardParts.find((p) => p.id === other)!.name
  return (
    <div className={s.bench}>
      <Figure className={s.stage} caption="Drag to turn the board. The layout is typical rather than a specific product. Cyan arcs show what the selected part talks to.">
        <div style={{ position: 'relative', height: 'min(620px, 70vh)' }}>
          <Stage3D scene="motherboard" selected={id} onSelect={setId} label="A motherboard. Choose a part to learn about it, or use the list." fallback={<DomainArt id="computer-architecture" />} />
        </div>
      </Figure>
      <div className={s.controls}>
        <div className={s.group}><h3>Parts</h3><div className={s.chips}>{boardParts.map((p) => <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}>{p.name}</button>)}</div></div>
        <div className={s.group} aria-live="polite">
          <h2 style={{ fontSize: '1.8rem' }}>{part.name}</h2>
          <p>{part.role}</p>
          <p className="muted">{part.why}</p>
        </div>
        <div className={s.group}><h3>Talks to</h3><div className={s.chips}>{part.talksTo.map((o) => <button key={o} type="button" onClick={() => setId(o)}>{name(o)}</button>)}</div></div>
      </div>
    </div>
  )
}
