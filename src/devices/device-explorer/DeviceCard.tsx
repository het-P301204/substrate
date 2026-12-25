import type { ReactNode } from 'react'
import { levels, type Device } from '@/content'
import { Go } from '@/components/ui/Go'
import { DeviceArt } from '@/illustrations/DeviceArt'
import s from '@/pages/devices.module.css'

export const DeviceCard = ({ device, note, wide }: { device: Device; note?: ReactNode; wide?: boolean }) => (
  <li data-wide={wide}>
    <Go to={`/how-things-work/${device.id}`} data-xray>
      <div className={s.art}><DeviceArt device={device} xray="hover" /></div>
      <div className={s.text}>
        <h3>{device.name}</h3>
        <p>{device.question}</p>
        <p className="small muted">{note ?? levels[device.level].name}</p>
      </div>
    </Go>
  </li>
)
