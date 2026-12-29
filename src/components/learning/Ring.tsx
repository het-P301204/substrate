import type { ReactNode } from 'react'
import s from './drawings.module.css'

/** A share as an arc. It opens at the foot, so it reads as an instrument and not as a finished circle. The numbers stand inside or beside it. */
export function Ring({ share, size = 96, reached, children }: { share: number; size?: number; reached?: boolean; children?: ReactNode }) {
  const part = Math.min(1, Math.max(0, share))
  return (
    <div className={s.ring} style={{ width: size, height: size }} data-reached={reached}>
      <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray="78 100" />{part > 0 && <circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={`${part * 78} 100`} />}</svg>
      <div>{children}</div>
    </div>
  )
}
