import { about } from '@/content/about'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Atmosphere } from '@/components/stage/Atmosphere'
import { useReducedMotion, useTokens } from '@/lib/hooks'
import TextPressure from '@/reactbits/TextPressure/TextPressure'
import s from './about.module.css'

export function Component() {
  usePage('About, privacy and security', [{ label: 'About' }])
  const still = useReducedMotion(), c = useTokens(['text', 'violet'])
  return (
    <>
      <header className={s.top}>
        <Atmosphere id="aurora" a="violet" b="cyan" />
        <div className="wrap">
          {still ? <h1>Substrate</h1> : <div className={s.word}><TextPressure text="Substrate" fontFamily="Mona Sans Variable" fontUrl="" width weight italic={false} flex={false} idle="wave" textColor={c.text} pressureColor={c.violet} minFontSize={52} /></div>}
          <p className="voice">What it is, how far to trust it, and what happens with your data.</p>
        </div>
      </header>
      <div className={`wrap ${s.body}`}>
        <nav aria-label="On this page"><ul>{about.map((x) => <li key={x.id}><Go to={`#${x.id}`}>{x.title}</Go></li>)}</ul></nav>
        <div>
          {about.map((x) => <section key={x.id} id={x.id}><h2>{x.title}</h2>{x.text.map((t) => <p key={t}><Rich text={t} /></p>)}{x.list && <ul>{x.list.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>}</section>)}
          <div className={s.buttons}><ButtonLink to="/learning/data">Your data</ButtonLink><ButtonLink variant="quiet" to="/learning/preferences">Preferences</ButtonLink></div>
          <p className="small muted" style={{ marginTop: 'var(--s5)' }}>Version {__VERSION__}. Built with React, React Router, Zustand, Motion, Three.js, React Flow, Recharts, KaTeX, Mermaid and CodeMirror. Moving parts of the interface come from React Bits and GSAP. All licences are in the file licences.md of the build.</p>
        </div>
      </div>
    </>
  )
}
