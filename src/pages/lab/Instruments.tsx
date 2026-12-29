import { domain, labs } from '@/content'
import { inkOf } from '@/components/stage/kit'
import { Go } from '@/components/ui/Go'
import { LabArt } from '@/illustrations/LabArt'
import { useTheme, useTokens } from '@/lib/hooks'
import PixelCard from '@/reactbits/PixelCard/PixelCard'
import s from './instruments.module.css'

/** Six small ones on one tray. Their screens come on when somebody points at them: PixelCard of React Bits. */
export function Instruments() {
  const c = useTokens(['amber', 'violet', 'blue', 'cyan', 'mint', 'rose']), theme = useTheme()
  return (
    <section className={`wrap ${s.instruments}`}>
      <div className={s.head}><h2>Quick instruments</h2><p>Six small ones, each built around one question. No steps, just a few controls.</p></div>
      <ul>{labs.map((lab) => { const tone = domain(lab.domain).stratum, ink = c[inkOf[tone]]; return (
        <li key={lab.id} data-tone={tone}><Go to={`/lab/${lab.id}`}>
          <PixelCard className={s.screen} colors={[ink, ink]} gap={8} pixelSize={2} speed={30} opacity={0.4} glow={0} radius={13} noFocus clickPulse={false} theme={theme}><LabArt id={lab.id} /></PixelCard>
          <h3>{lab.name}</h3><p>{lab.question}</p>
        </Go></li>
      ) })}</ul>
    </section>
  )
}
