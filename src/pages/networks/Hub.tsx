import { formatHours, getLesson } from '@/content'
import { getVisualization, visualizationHref } from '@/visualizations'
import { networkAreas, networkProjectHref, networkProjects, networkTableList, networkTools, protocolList, protocolLayers, type ProtocolLayer } from '@/networks'
import { networkReferenceCount } from '@/networks/references'
import { getCase } from '@/devices/device-case-studies'
import { getScenario } from '@/devices/device-scenarios'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Rise, SectionHead, Stage } from '@/components/stage/kit'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { hardOf, ProjectLines } from '../engineering/ProjectList'
import { Desk } from './Desk'
import { Lines, Route } from './Lines'
import s from './hub.module.css'

const see = ['encapsulation', 'dns-lookup', 'tls-handshake', 'global-journey', 'spanning-tree', 'wifi-coverage'].map((id) => getVisualization(id)!)
const first = ['two-device-lan', 'explore-dns-lookups', 'local-web-server', 'firewall-policy', 'simulate-bgp', 'load-balanced-web'].map((id) => networkProjects.find((p) => p.id === id)!)
const stories = ['open-a-website', 'smartwatch-day', 'streaming-video', 'enterprise-network', 'cloud-service', 'vpn-access'].map((id) => getScenario(id)!)
const yours = ['home-wifi-router', 'isp-connection', 'rog-strix-g15', 'iphone-15', 'infinix-32', 'esp32-devices', 'raspberry-pi-5', 'cloud-application'].map((id) => getCase(id)!)

export function Component() {
  usePage('Networks and internet', [{ label: 'Networks and internet' }], undefined, 'connection')
  const read = useStore((state) => state.lessons), ticked = useStore((state) => state.projects), lessons = [...new Set(networkAreas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="connection">
      <Stage ground="fibre" a="cyan" b="violet" className={s.top}>
        <RisingText>Networks and internet</RisingText>
        <p className={`voice ${s.line}`}>From one cable to the whole internet</p>
        <p>How a message finds its way: through a switch, a router, a sea cable and a data centre, and how strangers on that way are kept from reading it.</p>
        <div className={s.buttons}><ButtonLink variant="primary" to="/paths?path=network-engineer">Follow the learning path</ButtonLink><ButtonLink to="/lab/networking">Build a network</ButtonLink><ButtonLink variant="quiet" to="/networks/calculator">Calculate a subnet</ButtonLink></div>
        <Route />
      </Stage>

      <section className={`wrap ${s.map}`} aria-labelledby="map">
        <div className={s.mapHead}>
          <h2 id="map">Six lines, twenty-six stations</h2>
          <p>Begin at the top if you are new, or where your question is. {lessons.length} lessons are written for them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
          <Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} />
        </div>
        <Lines />
      </section>

      <Desk />

      <section className={`wrap ${s.stories}`} aria-labelledby="stories">
        <div>
          <SectionHead id="stories" title="Whole systems">Six stories from end to end, with every device, protocol and border, and what happens when a part fails.</SectionHead>
          <ol>{stories.map((x, i) => <Rise as="li" key={x.id} order={i}><Go to={`/how-things-work/scenarios/${x.id}`}><strong>{x.title}</strong><span className="voice">{x.question}</span></Go></Rise>)}</ol>
        </div>
        <aside aria-labelledby="yours">
          <h2 id="yours">What you may have at home</h2>
          <p>Real products and typical connections, with the evidence for every fact, and a list of what nobody publishes.</p>
          <ul>{yours.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`}><strong>{x.name}</strong><span>{x.question}</span></Go></li>)}</ul>
        </aside>
      </section>

      <section className={s.words} aria-labelledby="protocols">
        <div className="wrap">
          <SectionHead id="protocols" title={`Protocols, ${protocolList.length} of them`} to="/networks/protocols" more="All protocols">What each is for, how it works inside, and how it goes wrong.</SectionHead>
          <dl>{(Object.keys(protocolLayers) as ProtocolLayer[]).map((k) => <div key={k}><dt>{protocolLayers[k].name}</dt><dd>{protocolList.filter((p) => p.layer === k).map((p) => <Go key={p.id} to={`/networks/protocols#${p.id}`} title={p.purpose}>{p.name}</Go>)}</dd></div>)}</dl>
        </div>
      </section>

      <section className={`wrap ${s.build}`} aria-labelledby="build">
        <SectionHead id="build" title="Build and break it" to="/networks/projects" more="See all projects">Two benches in the lab, and {networkProjects.length} projects from one cable to a cloud network.</SectionHead>
        <ul className={s.labs}>
          <li><Go to="/lab/networking"><strong>Networking lab</strong><span>Computers, switches, routers and firewalls to plug together.</span></Go></li>
          <li><Go to="/lab/internet"><strong>Internet and services lab</strong><span>Requests, handshakes, tunnels, Wi-Fi and announcements, one scene each.</span></Go></li>
        </ul>
        <ProjectLines list={first.map((p) => ({ ...p, href: networkProjectHref(p), level: hardOf[p.level], state: ticked[p.id]?.length ? 'begun' : undefined }))} />
      </section>

      <section className={`wrap ${s.last}`}>
        <div>
          <h2>See it move</h2><p>Drawings that calculate. Change something, and follow what it does.</p>
          <ul>{see.map((v) => <li key={v.id}><Go to={visualizationHref(v)}><strong>{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
          <Go to="/visualizations#networking" className="link">All drawings about networks</Go>
        </div>
        <div>
          <h2>Look it up</h2><p>Compared on the same points, or asked on the command line.</p>
          <ul>
            <li><Go to="/networks/tables"><strong>Side by side, {networkTableList.length} tables</strong><span>Cables, addresses, routing protocols, tunnels, clouds and more.</span></Go></li>
            <li><Go to="/networks/tools"><strong>Tools, {networkTools.length} of them</strong><span>What each command answers, and what people wrongly read into it.</span></Go></li>
            <li><Go to="/networks/references"><strong>References, {networkReferenceCount} documents</strong><span>Standards, manuals and guides, each with a hint what it is good for.</span></Go></li>
          </ul>
        </div>
      </section>
    </div>
  )
}
