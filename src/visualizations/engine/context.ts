import { createContext, useContext } from 'react'

/** What every part of a drawing needs to know, whoever draws it. */
export interface Stage {
  picked?: string
  /** Parts that matter right now. Empty means all of them. */
  lit: string[]
  labels: boolean
  /** False while paused. Moving dashes and travelling dots then hold still. */
  playing: boolean
  /** Less motion was asked for: show where things end up. */
  still: boolean
  names: Record<string, string>
  pick: (id: string) => void
}
export const StageContext = createContext<Stage>({ lit: [], labels: true, playing: false, still: true, names: {}, pick: () => {} })
export const useStage = () => useContext(StageContext)
