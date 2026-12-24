import { labs, plannedLabs } from '@/content'
import { usePage } from '@/lib/hooks'
import { builtCircuits } from '@/lib/logic'
import { Status } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { LabArt } from '@/illustrations/LabArt'
import { LogicBoard, useLogic } from '@/labs/LogicBoard'
import c from './common.module.css'
import s from './labs.module.css'

export function Component() {
  usePage('Interactive lab', [{ label: 'Interactive lab' }])
  const circuit = builtCircuits[1]
  const { signals, set } = useLogic(circuit)
  const inputs = circuit.inputs.map((i) => Number(signals[i.id]))
  const total = inputs[0] + inputs[1] + inputs[2]
  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>Turn it on and see</RisingText>
        <p className="lead">Six instruments, each built around one question. Nothing here can break, so change things until something surprises you.</p>
      </header>
      <section className={s.live}>
        <div className={`wrap ${s.liveInner}`}>
          <LogicBoard circuit={circuit} signals={signals} onSet={set} />
          <div>
            <h2>This circuit is adding</h2>
            <p className={s.sum} aria-live="polite">{inputs.join(' + ')} = {total}<small>in binary, {Number(signals.carry)}{Number(signals.sum)}</small></p>
            <p className="muted">Flip any switch. Five gates work out the answer, and that is all a calculator does, repeated once for each digit.</p>
            <div className={c.buttons}><ButtonLink variant="primary" to="/lab/logic">Take it to the bench</ButtonLink></div>
          </div>
        </div>
      </section>
      <section className={`wrap ${c.section}`}>
        <ul className={s.instruments}>
          {labs.map((lab) => (
            <li key={lab.id}>
              <Go to={`/lab/${lab.id}`}>
                <div className={s.screen}><LabArt id={lab.id} /></div>
                <h3>{lab.name}</h3>
                <p>{lab.question}</p>
              </Go>
            </li>
          ))}
        </ul>
      </section>
      <section className={`wrap ${s.planned}`}>
        <div><h2>Next on the bench</h2><Status>Not built yet</Status></div>
        <dl>{plannedLabs.map((lab) => <div key={lab.name}><dt>{lab.name}</dt><dd>{lab.summary}</dd></div>)}</dl>
      </section>
      <div className={c.end} />
    </>
  )
}
