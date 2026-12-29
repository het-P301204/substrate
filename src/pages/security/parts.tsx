/** Small signs that several pages of the security field share. */
import type { Severity } from '@/security'
import { grade } from '@/security/threats'
import s from './parts.module.css'

export const severities: Severity[] = ['critical', 'high', 'medium', 'low']
const signs: Record<Severity, string> = { critical: '◆', high: '▲', medium: '●', low: '○' }
/** What the rule says, before anybody has looked: a sign of its own shape, and the word. */
export const SeverityMark = ({ is }: { is: Severity }) => <span className={s.severity} data-severity={is}><b aria-hidden>{signs[is]}</b>{is}</span>

/** A number of risk with its word. Zero means that the danger was given up together with the thing. */
export const Grade = ({ n, children }: { n: number; children?: React.ReactNode }) => <span className={s.grade} data-grade={n ? grade(n) : 'low'}>{children ?? (n ? `${n} ${grade(n)}` : 'gone')}</span>

export const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
