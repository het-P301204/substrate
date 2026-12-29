import type { ReactNode } from 'react'
import { RisingText } from '@/components/ui/TextMotion'
import s from './benchhead.module.css'

/** The heading of a page that is a workspace: one line for its name, one for its question, and the facts beside it. */
export const BenchHead = ({ title, question, children }: { title: string; question: string; children?: ReactNode }) => (
  <div className={s.head}>
    <RisingText>{title}</RisingText>
    <p className={`voice ${s.question}`}>{question}</p>
    {children && <p className={s.facts}>{children}</p>}
  </div>
)
