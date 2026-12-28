import { formatHours, getLesson, levels } from '@/content'
import { getVisualization, visualizationHref } from '@/visualizations'
import { faults, networkAreaHref, networkAreas, networkProjectHref, networkProjects, networkTableList, networkTools, protocolList, type NetworkAreaId } from '@/networks'
import { networkReferenceCount } from '@/networks/references'
import { getCase } from '@/devices/device-case-studies'
import { getScenario } from '@/devices/device-scenarios'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'
import own from '../systems/systems.module.css'
import n from './networks.module.css'

/** From the service that somebody uses down to the cable. Each part rests on the ones below it. */
const layers: { name: string; tone: 'machines' | 'connection' | 'code' | 'logic' | 'matter'; about: string; areas: NetworkAreaId[] }[] = [
  { name: 'Run and extend', tone: 'machines', about: 'Watch it, repair it, let programs do the work.', areas: ['troubleshooting', 'automation', 'advanced', 'projects'] },
  { name: 'Services', tone: 'code', about: 'What people use, and the machines behind it.', areas: ['web-infrastructure', 'cdn-streaming', 'cloud', 'distributed-systems', 'data-centres'] },
  { name: 'Protection', tone: 'logic', about: 'Who is there, who may pass, who can read it.', areas: ['tls-certificates', 'network-security', 'vpn-tunnels'] },
  { name: 'Conversations', tone: 'connection', about: 'Names, ports, order, and the languages of programs.', areas: ['transport', 'application-protocols', 'dns'] },
  { name: 'Between networks', tone: 'connection', about: 'Addresses, routers, and the internet as a whole.', areas: ['ip-addressing', 'routing', 'internet-infrastructure'] },
  { name: 'Close to you', tone: 'matter', about: 'Cables, radio, switches, and the devices at both ends.', areas: ['fundamentals', 'models', 'physical-layer', 'ethernet-switching', 'wireless', 'home-networks', 'iot-networks', 'industrial-networks'] },
]
const byId = new Map(networkAreas.map((a) => [a.id, a]))
const see = ['encapsulation', 'dns-lookup', 'tls-handshake', 'global-journey', 'spanning-tree', 'wifi-coverage'].map((id) => getVisualization(id)!)
const first = ['two-device-lan', 'explore-dns-lookups', 'local-web-server', 'firewall-policy', 'simulate-bgp', 'load-balanced-web'].map((id) => networkProjects.find((p) => p.id === id)!)
const stories = ['open-a-website', 'smartwatch-day', 'streaming-video', 'enterprise-network', 'cloud-service', 'vpn-access'].map((id) => getScenario(id)!)
const yours = ['home-wifi-router', 'isp-connection', 'rog-strix-g15', 'iphone-15', 'infinix-32', 'esp32-devices', 'raspberry-pi-5', 'cloud-application'].map((id) => getCase(id)!)

export function Component() {
  usePage('Networks and internet', [{ label: 'Networks and internet' }], undefined, 'connection')
  const read = useStore((state) => state.lessons), lessons = [...new Set(networkAreas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>From one cable to the whole internet</RisingText>
        <p className="lead">How a message finds its way: through a switch, a router, a sea cable and a data centre, and how strangers on that way are kept from reading it.</p>
        <div className={c.buttons}><ButtonLink variant="primary" to="/paths?path=network-engineer">Follow the learning path</ButtonLink><ButtonLink to="/lab/networking">Build a network</ButtonLink><ButtonLink variant="quiet" to="/networks/calculator">Calculate a subnet</ButtonLink></div>
      </header>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Six layers, twenty-six areas</h2>
        <p className="muted" style={{ marginBottom: 'var(--s4)', maxWidth: '64ch' }}>Begin at the bottom if you are new, or where your question is. {lessons.length} lessons are written for them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
        <div style={{ maxWidth: 420, marginBottom: 'var(--s5)' }}><Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} /></div>
        <ol className={own.layers}>{layers.map((l) => <li key={l.name} data-tone={l.tone}><div><h3>{l.name}</h3><p>{l.about}</p></div><ul>{l.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={networkAreaHref(a)}><strong>{a.name}</strong><span>{a.question}</span><span className={n.level}>{levels[a.level].name}</span></Go></li> })}</ul></li>)}</ol>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div>
            <h2>See it move</h2>
            <p>Drawings that calculate. Change something, and follow what it does.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{see.map((v) => <li key={v.id}><Go to={visualizationHref(v)}><strong>{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
            <Go to="/visualizations#networking" className="link">All drawings about networks</Go>
          </div>
          <div>
            <h2>Build and break it</h2>
            <p>Two benches in the lab, and {networkProjects.length} projects from one cable to a cloud network.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>
              <li><Go to="/lab/networking"><strong>Networking lab</strong><span>Computers, switches, routers and firewalls to plug together.</span></Go></li>
              <li><Go to="/lab/internet"><strong>Internet and services lab</strong><span>Requests, handshakes, tunnels, Wi-Fi and announcements, one scene each.</span></Go></li>
              {first.map((p) => <li key={p.id}><Go to={networkProjectHref(p)}><strong>{p.title}</strong><span>{p.summary}</span></Go></li>)}
            </ul>
            <Go to="/networks/projects" className="link">See all projects</Go>
          </div>
          <div>
            <h2>Whole systems</h2>
            <p>Six stories from end to end, with every device, protocol and border, and what happens when a part fails.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{stories.map((x) => <li key={x.id}><Go to={`/how-things-work/scenarios/${x.id}`}><strong>{x.title}</strong><span>{x.question}</span></Go></li>)}</ul>
          </div>
          <div>
            <h2>Find it, look it up</h2>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>
              <li><Go to="/networks/troubleshoot"><strong>Find the fault, {faults.length} cases</strong><span>Somebody calls. You choose the tests, and name the cause.</span></Go></li>
              <li><Go to="/networks/calculator"><strong>Address calculator</strong><span>IPv4 subnets with every step, division into networks, and IPv6.</span></Go></li>
              <li><Go to="/networks/protocols"><strong>Protocols, {protocolList.length} of them</strong><span>What each is for, how it works inside, and how it goes wrong.</span></Go></li>
              <li><Go to="/networks/tables"><strong>Side by side, {networkTableList.length} tables</strong><span>Cables, addresses, routing protocols, tunnels, clouds and more.</span></Go></li>
              <li><Go to="/networks/tools"><strong>Tools, {networkTools.length} of them</strong><span>What each command answers, and what people wrongly read into it.</span></Go></li>
              <li><Go to="/networks/references"><strong>References, {networkReferenceCount} documents</strong><span>Standards, manuals and guides, each with a hint what it is good for.</span></Go></li>
            </ul>
          </div>
          <div>
            <h2>What you may have at home</h2>
            <p>Real products and typical connections, with the evidence for every fact, and a list of what nobody publishes.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{yours.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`}><strong>{x.name}</strong><span>{x.question}</span></Go></li>)}</ul>
          </div>
        </div>
      </section>
      <div className={c.end} />
    </div>
  )
}
