import { evidence, type Evidence } from '@/content'
import s from './explorer.module.css'

/** How a fact is known. Shape and word differ, not only colour. */
export const EvidenceBadge = ({ is }: { is: Evidence }) => <span className={s.badge} data-is={is} title={evidence[is].meaning}><i aria-hidden />{evidence[is].name}</span>
