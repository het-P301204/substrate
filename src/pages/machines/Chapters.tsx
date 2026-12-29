import type { Device, DeviceProfile, Mode } from '@/content'
import { specNames } from '@/devices/device-architecture'
import { Anatomy } from '@/devices/device-explorer/Anatomy'
import { Computing, Electronics } from '@/devices/device-explorer/Electronics'
import { ScrollStory } from '@/components/diagrams/ScrollStory'
import { Blocks } from '@/components/lesson/Blocks'
import { Explorer } from '@/components/lesson/Explorer'
import { Rise } from '@/components/stage/kit'
import { Rich } from '@/components/ui/Prose'
import { DeviceArt } from '@/illustrations/DeviceArt'
import s from './chapters.module.css'

/** Nine values in one band, as on the last page of a manual. */
export const Specifications = ({ specs }: { specs: DeviceProfile['specs'] }) => (
  <section className={`wrap ${s.specs}`} aria-labelledby="values-title">
    <div><h2 id="values-title">Typical values</h2><p>What is usual for this kind of device. These are not the values of one product.</p></div>
    <dl>{(Object.keys(specNames) as (keyof typeof specNames)[]).map((key) => <div key={key}><dt>{specNames[key]}</dt><dd><Rich text={specs[key]} /></dd></div>)}</dl>
  </section>
)

export function Understand({ device, profile }: { device: Device; profile: DeviceProfile }) {
  const { overview, tour } = profile
  return (
    <div className={s.stack}>
      <dl className={s.about}>
        {([['What it is', overview.what], ['The problem it solves', overview.problem], ['Why it was developed', overview.why], ['Where you find it', overview.where]] as const).map(([q, a]) => <div key={q}><dt className="voice">{q}</dt><dd><Rich text={a} /></dd></div>)}
      </dl>
      <Anatomy device={device.id} views={profile.outside} />
      <div className={s.tour}>
        <div><h3>{tour.action}</h3><p>Here is what happens, in order.</p></div>
        <ScrollStory compact side="left" steps={tour.steps}>{(step) => <DeviceArt device={device} xray="on" active={tour.steps[step].parts} className={s.actor} />}</ScrollStory>
      </div>
      <div className={s.history}><h3>How it got here</h3><ol>{overview.evolution.map((x, i) => <Rise as="li" key={x.when} order={i}><strong>{x.when}</strong><span><Rich text={x.what} /></span></Rise>)}</ol></div>
    </div>
  )
}

export function Inside({ profile, mode, open, setOpen }: { profile: DeviceProfile; mode: Mode; open?: string; setOpen: (id?: string) => void }) {
  const { hardware } = profile
  return (
    <div className={s.stack}>
      <div className={s.plan}><Blocks mode={mode} blocks={hardware.intro} /><Explorer diagram={hardware.diagram} components={hardware.components} picked={open} onPick={setOpen} /></div>
      <Electronics electronics={profile.electronics} mode={mode} />
      <Computing computing={profile.computing} mode={mode} />
      {hardware.tradeoffs && <div className={s.trade}><h3>What the engineers had to trade</h3><Blocks mode={mode} blocks={hardware.tradeoffs} /></div>}
    </div>
  )
}
