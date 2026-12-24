import { useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'motion/react'
import type { To } from 'react-router'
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

/** Built on radio inputs, so arrow keys and screen readers work without extra code. */
export function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { value: T; label: ReactNode }[]
  onChange: (value: T) => void
}) {
  const id = useId()
  return (
    <fieldset className={s.segmented} style={{ minWidth: 0, margin: 0 }}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className={s.segment}>
          <input type="radio" name={id} checked={option.value === value} onChange={() => onChange(option.value)} />
          {option.value === value && <motion.span layoutId={id} className={s.thumb} transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} />}
          {option.label}
        </label>
      ))}
    </fieldset>
  )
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

export function Switch({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={s.switch}>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={s.track} />
      {label}
    </label>
  )
}
