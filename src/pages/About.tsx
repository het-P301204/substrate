import { about } from '@/content/about'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import c from './common.module.css'
import s from './about.module.css'

export function Component() {
  usePage('About, privacy and security', [{ label: 'About' }])
  return (
    <>
      <header className={`wrap ${c.head}`}><RisingText>About Substrate</RisingText><p className="lead">What it is, how far to trust it, and what happens with your data.</p></header>
      <div className={`wrap ${s.body}`}>
        <nav aria-label="On this page"><ul>{about.map((x) => <li key={x.id}><Go to={`#${x.id}`}>{x.title}</Go></li>)}</ul></nav>
        <div>
          {about.map((x) => <section key={x.id} id={x.id}><h2>{x.title}</h2>{x.text.map((t) => <p key={t}><Rich text={t} /></p>)}{x.list && <ul>{x.list.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>}</section>)}
          <div className={c.buttons}><ButtonLink to="/learning/data">Your data</ButtonLink><ButtonLink variant="quiet" to="/learning/preferences">Preferences</ButtonLink></div>
          <p className="small muted" style={{ marginTop: 'var(--s5)' }}>Version {__VERSION__}. Built with React, React Router, Zustand, Motion, Three.js, React Flow, Recharts, KaTeX, Mermaid and CodeMirror, all open source.</p>
        </div>
      </div>
      <div className={c.end} />
    </>
  )
}
