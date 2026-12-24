export * from './types'
export * from './domains'
export * from './glossary'
export * from './devices'
export * from './paths'
export * from './labs'
export * from './lessons'

/** A name as it reads mid-sentence. Names with a second capital (AI, OFDM, Internet of Things) keep theirs. */
export const inSentence = (name: string) => (/[A-Z]/.test(name.slice(1)) ? name : name.toLowerCase())
