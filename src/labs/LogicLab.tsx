import { useState } from 'react'
import { builtCircuits, gateCircuits } from '@/lib/logic'
import { Figure } from '@/components/ui/blocks'
import { LogicBoard, TruthTable, useLogic } from './LogicBoard'
import s from './labs.module.css'

export default function LogicLab() {
  const [id, setId] = useState('AND')
  const circuit = [...gateCircuits, ...builtCircuits].find((c) => c.id === id)!
  const { inputs, signals, set } = useLogic(circuit)
  const choose = (list: typeof gateCircuits) => (
    <div className={s.chips}>{list.map((c) => <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>{c.name}</button>)}</div>
  )
  return (
    <div className={s.bench}>
      <Figure className={s.stage} caption={circuit.blurb}><LogicBoard circuit={circuit} signals={signals} onSet={set} /></Figure>
      <div className={s.controls}>
        <div className={s.group}><h3>Single gates</h3>{choose(gateCircuits)}</div>
        <div className={s.group}><h3>Built from gates</h3>{choose(builtCircuits)}</div>
        <TruthTable circuit={circuit} inputs={inputs} onSet={set} />
      </div>
    </div>
  )
}
