import { toast } from '@/components/ui/blocks'
import { DAMAGED } from '@/lib/store'

/** Words and small checks that the parts of “Your data” share. */
export const size = (bytes: number) => (bytes < 1e5 ? `${Math.max(1, Math.round(bytes / 1000))} kB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0)} MB` : `${(bytes / 1e9).toFixed(1)} GB`)
export const moment = (at: number) => new Date(at).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })
/** Names of texts that the app could not read when it started. */
export const damagedKeys = (): string[] | undefined => { const all = Object.keys(localStorage).filter((k) => k.startsWith(DAMAGED)); return all.length ? all : undefined }
export const failed = (text = 'That did not work. Try once more.') => () => toast(text)
