import type { RelatedLesson } from '@/content'
import { nets, settings } from '../engine/board'
import type { Board, End, Item, Kinds, Settings, SimId, Wire } from '../engine/types'
import type { Experiment } from './types'

/** Small helpers that keep experiment files readable. */
export const experiment = <S extends SimId>(e: Experiment<S>) => e as unknown as Experiment

type Row = [kind: string, x: number, y: number, set?: Settings, turn?: number]
/** Parts by name, then wires as 'BAT1.p R1.a'. */
export const board = (items: Record<string, Row>, ...wires: string[]): Board => ({
  items: Object.entries(items).map(([id, [kind, x, y, set, turn]]): Item => ({ id, kind, x, y, ...(turn ? { turn } : {}), ...(set ? { set } : {}) })),
  wires: wires.map((w) => w.split(' ') as Wire),
})
/** The same board with more wires. */
export const wired = (b: Board, ...wires: string[]): Board => ({ ...b, wires: [...b.wires, ...wires.map((w) => w.split(' ') as Wire)] })
/** The same board with other settings on one part. */
export const tuned = (b: Board, id: string, set: Settings): Board => ({ ...b, items: b.items.map((i) => (i.id === id ? { ...i, set: { ...i.set, ...set } } : i)) })

/** Are these terminals joined, directly or through other wires? 'R1.a|R1.b' accepts either. */
export function linked(b: Board, kinds: Kinds, first: End, second: End) {
  const { of } = nets(b, kinds), there = (end: End) => b.items.some((i) => end.startsWith(`${i.id}.`))
  return first.split('|').some((x) => second.split('|').some((y) => there(x) && there(y) && of(x) === of(y)))
}
/** One setting of one part, with its default. */
export function valueOf(b: Board, kinds: Kinds, id: string, key: string) { const item = b.items.find((i) => i.id === id); return item && settings(item, kinds[item.kind])[key] }
export const has = (b: Board, kind: string, count = 1) => b.items.filter((i) => i.kind === kind).length >= count
export const see = (label: string, to: string, why: string): RelatedLesson => ({ label, to, why })
export const near = (value: number | undefined, goal: number, share = 0.05) => value !== undefined && Math.abs(value - goal) <= Math.abs(goal) * share
