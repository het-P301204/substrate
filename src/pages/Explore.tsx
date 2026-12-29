import { Shuffle } from 'lucide-react'
import { useNavigate } from 'react-router'
import { devices } from '@/content'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { usePage, useTokens } from '@/lib/hooks'
import { Doors } from '@/components/shell/Doors'
import { Inside, SectionHead, Stage } from '@/components/stage/kit'
import { Button } from '@/components/ui/controls'
import { RisingText } from '@/components/ui/TextMotion'
import LogoLoop from '@/reactbits/LogoLoop/LogoLoop'
import { Descent, Features, Spotlight, Universe } from './explore/Sections'
import s from './explore.module.css'

/** A taste of them. The strip repeats itself, and with all of them it grew so wide that Safari's engine crashed when the page was left. */
const taste = devices.filter((_, i) => i % 3 === 0).slice(0, 12)

/** The front page of curiosity: five doors, and then things to stumble upon. Nothing here has an order. */
export function Component() {
  usePage('Explore', [])
  const c = useTokens(['bg']), navigate = useNavigate(), surprise = () => navigate(`/how-things-work/${devices[Math.floor(Math.random() * devices.length)].id}`, { viewTransition: true })
  return (
    <>
      <Stage ground="waves" a="mint" b="cyan" size="low" className={s.top}>
        <div className={s.words}><RisingText>Explore</RisingText><p>See how things work. Open a device, follow a message around the world, or turn a drawing on. There is no order to follow here.</p></div>
        <Button onClick={surprise}><Shuffle size={17} strokeWidth={1.8} aria-hidden />Surprise me</Button>
        <div className={s.doors}><Doors of="explore" /></div>
      </Stage>
      <section className={s.parade} aria-labelledby="parade-name">
        <div className="wrap"><SectionHead id="parade-name" title="Things you can take apart" to="/how-things-work" more={`All ${devices.length} devices`} /></div>
        <Inside><LogoLoop logos={taste.map((d) => ({ node: <span className={s.device}><DeviceArt device={d} xray="on" /><span>{d.name}</span></span>, href: `/how-things-work/${d.id}`, title: d.name, ariaLabel: d.name }))} speed={34} logoHeight={164} gap={46} pauseOnHover fadeOut fadeOutColor={c.bg} ariaLabel="Devices" /></Inside>
      </section>
      <Spotlight />
      <Features />
      <Descent />
      <Universe />
    </>
  )
}
