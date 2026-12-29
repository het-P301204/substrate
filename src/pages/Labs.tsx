import { experiments } from '@/labs/experiments'
import { LogicBoard, useLogic } from '@/labs/LogicBoard'
import { usePage } from '@/lib/hooks'
import { builtCircuits } from '@/lib/logic'
import { Doors } from '@/components/shell/Doors'
import { Stage } from '@/components/stage/kit'
import { ButtonLink } from '@/components/ui/controls'
import { RisingText } from '@/components/ui/TextMotion'
import { Directory } from './lab/Directory'
import { YourWork } from './lab/YourWork'
import s from './labs.module.css'

/** The first thing to turn on: five gates that add. */
function Adder() {
  const circuit = builtCircuits[1], { signals, set } = useLogic(circuit)
  const inputs = circuit.inputs.map((i) => Number(signals[i.id])), total = inputs[0] + inputs[1] + inputs[2]
  return (
    <section className={s.adder} data-glass="elevated">
      <LogicBoard circuit={circuit} signals={signals} onSet={set} />
      <div className={s.about}>
        <h2>This circuit is adding</h2>
        <p className={s.sum} aria-live="polite">{inputs.join(' + ')} = {total}<small>in binary, {Number(signals.carry)}{Number(signals.sum)}</small></p>
        <p>Flip any switch. Five gates work out the answer, and that is all a calculator does, repeated once for each digit.</p>
        <ButtonLink to="/lab/digital-logic/binary-adder">Build it yourself</ButtonLink>
      </div>
    </section>
  )
}

export function Component() {
  usePage('Labs', [])
  return (
    <>
      <Stage ground="cells" a="violet" b="mint" className={s.top}>
        <div className={s.words}>
          <RisingText>Labs</RisingText>
          <p>Try it yourself: {experiments.length} experiments in fourteen laboratories. Build it, run it, break it, and find out why. Everything is simulated, so nothing can be damaged, and each lab says what its simulation leaves out.</p>
        </div>
        <Adder />
        <div className={s.doors}><Doors of="labs" /></div>
        <div className={s.work}><YourWork /></div>
      </Stage>
      <Directory />
    </>
  )
}
