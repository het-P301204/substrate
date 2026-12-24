import { devices } from '@/content'
import { usePage } from '@/lib/hooks'
import { Status } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { DeviceArt } from '@/illustrations/DeviceArt'
import c from './common.module.css'
import s from './devices.module.css'

export function Component() {
  usePage('How things work', [{ label: 'How things work' }])
  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>See through the case</RisingText>
        <p className="lead">Twelve things you probably own, or have at least wondered about. Point at one to look inside, and open it to find out what each part is doing.</p>
      </header>
      <ul className={`wrap ${s.grid}`}>
        {devices.map((device) => (
          <li key={device.id} data-wide={!!device.scene}>
            <Go to={`/how-things-work/${device.id}`} data-xray>
              <div className={s.art} style={{ viewTransitionName: `device-${device.id}` }}><DeviceArt device={device} xray="hover" /></div>
              <div className={s.text}>
                <h2>{device.name}</h2>
                <p>{device.question}</p>
                {device.scene && <Status>Comes apart in 3D</Status>}
              </div>
            </Go>
          </li>
        ))}
      </ul>
      <div className={c.end} />
    </>
  )
}
