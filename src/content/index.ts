export * from './types'
export * from '@/curriculum'
export * from './glossary'
export * from './labs'
export * from './lessons'
export * from './comparisons'
export * from '@/devices'

/** A name as it reads mid-sentence. Names with a second capital (AI, OFDM, Internet of Things) keep theirs. */
export const inSentence = (name: string) => (/[A-Z]/.test(name.slice(1)) ? name : name.toLowerCase())

export const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}
/** For anything long enough that minutes would be false precision. */
export const formatHours = (minutes: number) => (minutes < 90 ? formatMinutes(minutes) : `${Math.round(minutes / 60)} hours`)
