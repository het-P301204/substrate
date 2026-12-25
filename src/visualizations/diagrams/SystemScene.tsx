import { Tag } from '../shared/kit'
import type { DataFlow, Frame, SceneProps, SystemPlan } from '../types'
import { SystemDiagram } from './SystemDiagram'

/** What a system diagram shows at one moment. */
export interface SystemState { flows: DataFlow[]; values: Record<string, string | undefined>; off: string[]; run: string | number; /** A line of text in the corner. */ note?: string }
export const systemScene = (plan: SystemPlan | ((p: Record<string, unknown>) => SystemPlan), note?: [x: number, y: number]) => function SystemScene({ state, p }: SceneProps<SystemState>) {
  return <><SystemDiagram plan={typeof plan === 'function' ? plan(p) : plan} flows={state.flows} run={state.run} values={state.values} off={state.off} />{note && state.note && <Tag x={note[0]} y={note[1]} anchor="start" size={14}>{state.note}</Tag>}</>
}

/** One moment, written briefly. `flows` are 'from>to: label', with a colour in front if it is not cyan: 'mint from>to: label'. An x after the arrow means that it is lost: 'from>xto'. */
export interface Moment { text: string; at?: string[]; flows?: string[]; values?: Record<string, string | undefined>; off?: string[]; note?: string }
export function tell(moments: Moment[]): Frame<SystemState>[] {
  let values: SystemState['values'] = {}, off: string[] = []
  return moments.map((m, run) => {
    values = { ...values, ...m.values }; off = m.off ?? off
    const flows = (m.flows ?? []).map((f): DataFlow => { const [, tone, from, lost, to, label] = f.match(/^(?:(amber|cyan|mint|violet|rose) )?([\w-]+)>(x?)([\w-]+)(?::\s(.*))?$/)!; return { from, to, tone: (tone ?? 'cyan') as DataFlow['tone'], label: label ?? '', lost: !!lost } })
    return { text: m.text, lit: m.at ?? [...new Set(flows.flatMap((f) => [f.from, f.to]))], state: { flows, values, off, run, note: m.note } }
  })
}
