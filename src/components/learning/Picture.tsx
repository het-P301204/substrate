import { usePictureUrl } from '@/learning/images'
import s from './notes-parts.module.css'

/** A picture of the learner, from this browser. */
export function Picture({ id, alt }: { id: string; alt: string }) {
  const { url, missing } = usePictureUrl(id)
  if (missing) return <span className={s.lost} role="img" aria-label={alt || 'A picture that is missing'}>{alt ? `${alt}: this picture is not in this browser.` : 'This picture is not in this browser.'}</span>
  return url ? <img className={s.picture} src={url} alt={alt} /> : <span className={s.waiting} role="status" aria-label="Loading a picture" />
}
