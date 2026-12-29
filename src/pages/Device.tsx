import { useState, type ReactNode } from 'react'
import { ArrowUpDown } from 'lucide-react'
import { useLoaderData, useParams, useSearchParams, type LoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { category, getDevice, levels, loadProfile, type Device, type DeviceProfile } from '@/content'
import { stages, type StageId } from '@/devices/device-architecture'
import { Connections } from '@/devices/device-explorer/Connections'
import { Flows } from '@/devices/device-explorer/Flows'
import { Security } from '@/devices/device-explorer/Security'
import { Software } from '@/devices/device-explorer/Software'
import { Viewer } from '@/devices/device-explorer/Viewer'
import { securityCaseHref, securityCases } from '@/security/cases/catalogue'
import { Contents, useReading } from '@/components/lesson/Reading'
import { HeaderTools } from '@/components/shell/Shell'
import { Dialog } from '@/components/ui/blocks'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { glideTo, usePage } from '@/lib/hooks'
import { NotFound } from './Fallback'
import { Inside, Specifications, Understand } from './machines/Chapters'
import { NextDevice, Onward } from './machines/Onward'
import l from './lesson.module.css'
import s from './device.module.css'

/** The full text of a device loads with its page. */
export const loader = async ({ params }: LoaderFunctionArgs) => (await loadProfile(params.id!)) ?? null
export const shouldRevalidate = ({ currentParams, nextParams }: ShouldRevalidateFunctionArgs) => currentParams.id !== nextParams.id

function Page({ device, profile }: { device: Device; profile: DeviceProfile }) {
  const shelf = category(device.category)
  usePage(device.name, [{ label: 'How things work', to: '/how-things-work' }, { label: shelf.name, to: `/how-things-work?category=${shelf.id}#devices` }, { label: device.name }], { href: `/how-things-work/${device.id}`, title: device.name, type: 'device' }, 'machines')
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState<string>()
  const [contents, setContents] = useState(false)
  const { mode, change, current } = useReading(stages)
  const part = params.get('part') ?? undefined
  const pick = (id?: string) => setParams(!id || id === part ? {} : { part: id }, { replace: true, preventScrollReset: true })
  const explain = (component: string) => {
    setOpen(profile.hardware.components.some((x) => x.id === component) ? component : undefined)
    glideTo(() => document.querySelector(`#components [data-part="${component}"]`) ?? document.getElementById('components'), 'start')
  }
  const at = stages.findIndex((x) => x.id === current)
  const seen = stages.slice(0, at + 1).map((x) => x.id)
  const switcher = <Segmented label="Explanation level" value={mode} onChange={change} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
  const bodies: Record<StageId, ReactNode> = {
    understand: <Understand device={device} profile={profile} />,
    components: <Inside profile={profile} mode={mode} open={open} setOpen={setOpen} />,
    flow: <Flows profile={profile} />,
    software: <Software software={profile.software} />,
    connections: <Connections profile={profile} mode={mode} />,
    security: <><Security security={profile.security} mode={mode} />{securityCases.filter((x) => x.device === device.id).map((x) => <p key={x.id} className={s.case}><Go className="link" to={securityCaseHref(x)}>{x.title}, layer by layer</Go>: borders, threats and what is worth doing.</p>)}</>,
    next: <Onward device={device} profile={profile} />,
  }
  return (
    <article data-tone="machines" className={s.page}>
      <HeaderTools><div className={l.headerSwitch}>{switcher}</div></HeaderTools>
      <Viewer device={device} part={part} onPart={pick} onExplain={explain}>
        <h1 className={`voice ${s.question}`}>{device.question}</h1>
        <p className={s.summary}>{device.summary} <span className="data">{levels[device.level].name}</span></p>
      </Viewer>
      <Specifications specs={profile.specs} />
      <nav className={s.reel} aria-label="On this page"><div className="wrap"><Contents sections={stages} seen={seen} current={current} /></div></nav>
      {/* On a phone the bar with the parts stays inside of this box, and so off the first shot. */}
      <div>
        {stages.map((x, i) => (
          <section key={x.id} id={x.id} data-section={x.id} className={s.chapter} aria-labelledby={`${x.id}-title`}>
            <div className="wrap"><div className={s.body}><div><span className="data" aria-hidden>{i + 1}</span><h2 id={`${x.id}-title`}>{x.title}</h2></div>{bodies[x.id]}</div></div>
          </section>
        ))}
        <div className={l.float}>
          <button type="button" onClick={() => setContents(true)} aria-label={`Part ${at + 1} of ${stages.length}: ${stages[at].title}. Show all parts.`}><ArrowUpDown size={16} strokeWidth={1.75} /><span>{stages[at].title}</span></button>
          {switcher}
        </div>
      </div>
      <NextDevice device={device} />
      <Dialog title="On this page" open={contents} onClose={() => setContents(false)}><Contents sections={stages} seen={seen} current={current} onPick={() => setContents(false)} /></Dialog>
    </article>
  )
}

export function Component() {
  const device = getDevice(useParams().id!)
  const profile = useLoaderData<typeof loader>()
  return device && profile?.id === device.id ? <Page key={device.id} device={device} profile={profile} /> : <NotFound />
}
