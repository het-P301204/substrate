import type { Reference } from '@/content'
import s from './blocks.module.css'

/** Where the facts come from, and which fact each source supports. */
export const References = ({ list }: { list: Reference[] }) => (
  <ul className={s.references}>{list.map((r) => <li key={r.url}><a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a>, {r.publisher}. <span>{r.supports}</span></li>)}</ul>
)
