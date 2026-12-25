import type { DeviceScenario, ScenarioStage } from '../types'

export interface Played { stage: ScenarioStage; state: 'works' | 'changed' | 'stops' | 'never'; instead?: string }

/** Runs a scenario with some things switched off. After a stage that stops it, nothing else happens. */
export function play(scenario: DeviceScenario, off: string[]): Played[] {
  let stopped = false
  return scenario.stages.map((stage) => {
    if (stopped) return { stage, state: 'never' as const }
    const keys = Object.keys(stage.without ?? {}).filter((key) => key.split('+').every((id) => off.includes(id)))
    // “a+b” replaces what is said about a and b alone.
    const hits = keys.filter((key) => !keys.some((other) => other !== key && key.split('+').every((id) => other.split('+').includes(id)))).map((key) => stage.without![key])
    const end = hits.find((x) => x.stops)
    if (end) { stopped = true; return { stage, state: 'stops' as const, instead: end.text } }
    return hits.length ? { stage, state: 'changed' as const, instead: hits.map((x) => x.text).join(' ') } : { stage, state: 'works' as const }
  })
}
