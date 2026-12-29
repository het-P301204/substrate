import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { devices, getDevice, type Device } from '@/content'
import { Callouts } from '@/devices/device-explorer/Callouts'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { useReducedMotion } from '@/lib/hooks'
import { Stage, Strip } from '@/components/stage/kit'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import TiltedCard, { TiltedCardLayer } from '@/reactbits/TiltedCard/TiltedCard'
import s from './opening.module.css'

/** One device on the light table. Its case floats above what is inside: TiltedCard moves the two against each other. */
function Specimen({ device }: { device: Device }) {
  const still = useReducedMotion()
  return (
    <div key={device.id} className={s.specimen} style={{ viewTransitionName: `device-${device.id}` }}>
      <TiltedCard trackWindow showTooltip={false} containerWidth="100%" containerHeight="100%" imageWidth="100%" imageHeight="100%" scaleOnHover={1} rotateAmplitude={still ? 0 : 7} parallax={still ? 0 : 1} glare={0} shadow={0} radius={0}>
        <TiltedCardLayer depth={-5}><DeviceArt device={device} xray="bare" /></TiltedCardLayer>
        <TiltedCardLayer depth={13} className={s.shell}><DeviceArt device={device} /></TiltedCardLayer>
      </TiltedCard>
      <Callouts plan={device} />
    </div>
  )
}

/** The first screen: one large device, its question, and all the others as a film to choose from. */
export function Opening({ first }: { first: string }) {
  const [id, setId] = useState(first), device = getDevice(id)!
  return (
    <Stage ground="rays" a="mint" b="cyan" size="tall" className={s.opening}>
      <div className={s.words}>
        <RisingText>See through the case</RisingText>
        <p className={s.about}>{devices.length} things you probably own, use or depend on. Take one apart and follow what it does, from the button you press to the server far away.</p>
        <div className={s.chosen} aria-live="polite">
          <p className="data">{device.name}</p>
          <p className={`voice ${s.question}`}>{device.question}</p>
        </div>
        <div className={s.buttons}><ButtonLink variant="primary" to={`/how-things-work/${device.id}`}>Open the {device.name}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink></div>
        <p className={s.ways}><Go to="#scenarios">Follow a whole story</Go><Go to="#case-studies">See real products</Go><Go to="/how-things-work/compare">Compare two devices</Go></p>
      </div>
      <Specimen device={device} />
      <div className={s.film} role="radiogroup" aria-label="Device on the table">
        <Strip label="All devices">{devices.map((d) => (
          <li key={d.id}><label><input type="radio" name="device-on-stage" className="sr-only" checked={d.id === id} onChange={() => setId(d.id)} /><DeviceArt device={d} xray={d.id === id ? 'on' : 'off'} /><span>{d.name}</span></label></li>
        ))}</Strip>
      </div>
    </Stage>
  )
}
