import { useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import type { To } from 'react-router'
import RubberSegment from '@/reactbits/RubberSegment/RubberSegment'
import SquishSwitch from '@/reactbits/SquishSwitch/SquishSwitch'
import { Go } from './Go'
import s from './ui.module.css'

type Variant = 'primary' | 'secondary' | 'quiet'

export function Button({ variant = 'secondary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`${s.button} ${s[variant]} ${className}`} {...rest} />
}

export function ButtonLink({ variant = 'secondary', to, children }: { variant?: Variant; to: To; children: ReactNode }) {
  return <Go to={to} className={`${s.button} ${s[variant]}`}>{children}</Go>
}

export function IconButton({ label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" className={`${s.icon} ${className}`} aria-label={label} title={label} {...rest} />
}

/** RubberSegment of React Bits: a group of radio buttons whose thumb stretches to the next choice. Arrow keys and swiping work as well. */
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: ReactNode }[]; onChange: (value: T) => void }) {
  return <RubberSegment aria-label={label} className={s.segmented} items={options} value={value} onChange={(x) => onChange(x as T)} equalSlots={options.length < 4} size="sm" radius={12} inset={3} trackColor="color-mix(in srgb, var(--text) 7%, var(--bg))" thumbColor="var(--chosen)" textColor="var(--text-2)" activeTextColor="var(--text)" />
}

export function Slider({ label, value, min, max, step = 1, show, onChange }: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  show: (value: number) => string
  onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <div className={s.slider}>
      <div className={s.sliderHead}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{show(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show(value)}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange(e.target.valueAsNumber)} />
    </div>
  )
}

/** SquishSwitch of React Bits. It can be pressed or pushed. */
export function Switch({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (on: boolean) => void }) {
  return <SquishSwitch className={s.switch} label={label as string} checked={checked} onChange={onChange} width={42} height={25} trackColor="color-mix(in srgb, var(--text) 16%, var(--bg))" trackOnColor="var(--mint)" thumbColor="var(--text-2)" thumbOnColor="var(--on-accent)" />
}
