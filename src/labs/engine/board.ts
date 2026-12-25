import type { Board, End, Item, Kind, Kinds, Prop, Settings, Value, Wire } from './types'

export const itemOf = (end: End) => end.slice(0, end.lastIndexOf('.'))
export const pinOf = (end: End) => end.slice(end.lastIndexOf('.') + 1)
export const wireId = ([a, b]: Wire) => `${a}~${b}`

/** Settings with the defaults filled in. */
export function settings(item: Item, kind: Kind): Settings {
  return { ...Object.fromEntries(kind.props.map((p) => [p.key, p.value])), ...item.set }
}

/** Groups terminals that wires join. Every terminal belongs to exactly one group. */
export function nets(board: Board, kinds: Kinds) {
  const parent = new Map<End, End>()
  const find = (end: End): End => {
    let root = end
    while (parent.get(root) !== root) root = parent.get(root)!
    while (parent.get(end) !== root) { const next = parent.get(end)!; parent.set(end, root); end = next }
    return root
  }
  for (const item of board.items) for (const pin of kinds[item.kind].pins) parent.set(`${item.id}.${pin.id}`, `${item.id}.${pin.id}`)
  for (const [a, b] of board.wires) if (parent.has(a) && parent.has(b)) parent.set(find(a), find(b))
  const groups = new Map<End, End[]>()
  for (const end of parent.keys()) { const root = find(end); groups.set(root, [...(groups.get(root) ?? []), end]) }
  return { of: find, groups }
}

export function nextId(board: Board, kind: Kind) {
  for (let n = 1; ; n++) if (!board.items.some((i) => i.id === `${kind.prefix}${n}`)) return `${kind.prefix}${n}`
}
/** The most that one board may hold. */
export const MOST = { items: 120, wires: 400 }
/** Returns the same board when there is no room left. */
export const add = (board: Board, item: Item): Board => (board.items.length >= MOST.items ? board : { ...board, items: [...board.items, item] })
export const remove = (board: Board, ids: string[], wires: string[] = []): Board => ({
  items: board.items.filter((i) => !ids.includes(i.id)),
  wires: board.wires.filter((w) => !wires.includes(wireId(w)) && !ids.includes(itemOf(w[0])) && !ids.includes(itemOf(w[1]))),
})
export const change = (board: Board, id: string, change: Partial<Item>): Board => ({ ...board, items: board.items.map((i) => (i.id === id ? { ...i, ...change } : i)) })
export const setValue = (board: Board, id: string, key: string, value: Value): Board => ({ ...board, items: board.items.map((i) => (i.id === id ? { ...i, set: { ...i.set, [key]: value } } : i)) })
export const joined = (board: Board, a: End, b: End) => board.wires.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
/** `single` is for cables: a socket holds one plug, so a new one takes the place of the old. */
export const connect = (board: Board, a: End, b: End, single = false): Board => (a === b || joined(board, a, b) || board.wires.length >= MOST.wires ? board : { ...board, wires: [...(single ? board.wires.filter((w) => !w.includes(a) && !w.includes(b)) : board.wires), [a, b]] })

/** Where a terminal sits once its part is turned, and which way it faces. */
export function placePin(kind: Kind, pin: Kind['pins'][number], turn = 0) {
  let { x, y, side } = pin
  let { w, h } = kind
  for (let n = 0; n < ((turn % 4) + 4) % 4; n++) {
    ;[x, y] = [h - y, x]
    ;[w, h] = [h, w]
    side = ({ l: 't', t: 'r', r: 'b', b: 'l' } as const)[side]
  }
  return { x, y, side, w, h }
}
export const sizeOf = (kind: Kind, turn = 0) => (turn % 2 ? { w: kind.h, h: kind.w } : { w: kind.w, h: kind.h })

function checkValue(prop: Prop, value: unknown): string | undefined {
  if (prop.type === 'number') return typeof value === 'number' && Number.isFinite(value) && value >= prop.min && value <= prop.max ? undefined : `${prop.name} must be between ${prop.min} and ${prop.max}`
  if (prop.type === 'toggle') return typeof value === 'boolean' ? undefined : `${prop.name} must be on or off`
  if (prop.type === 'choice') return prop.options.some(([v]) => v === value) ? undefined : `${prop.name} has no option “${String(value)}”`
  return typeof value === 'string' && value.length <= 600 ? undefined : `${prop.name} must be text`
}

/** Checks a board that came from outside, such as an imported file. Returns what is wrong with it, or nothing. */
export function checkBoard(raw: unknown, kinds: Kinds): string | undefined {
  const board = raw as Board
  if (!board || !Array.isArray(board.items) || !Array.isArray(board.wires)) return 'It holds no board.'
  if (board.items.length > MOST.items || board.wires.length > MOST.wires) return 'It is larger than a board can be.'
  const ids = new Set<string>()
  for (const item of board.items) {
    if (typeof item?.id !== 'string' || !/^[A-Za-z0-9 _-]{1,24}$/.test(item.id) || item.id in {} || ids.has(item.id)) return 'A part has a missing, repeated or forbidden name.'
    ids.add(item.id)
    const kind = typeof item.kind === 'string' && Object.hasOwn(kinds, item.kind) ? kinds[item.kind] : undefined
    if (!kind) return `This lab has no part called “${String(item.kind).slice(0, 40)}”.`
    if (![item.x, item.y, item.turn ?? 0].every((n) => Number.isFinite(n) && Math.abs(n) < 20000)) return `${item.id} has no proper place.`
    if (item.set !== undefined && (typeof item.set !== 'object' || item.set === null)) return `${item.id} has settings that cannot be read.`
    for (const [key, value] of Object.entries(item.set ?? {})) {
      const prop = kind.props.find((p) => p.key === key)
      if (!prop) return `${item.id} has an unknown setting.`
      const wrong = checkValue(prop, value)
      if (wrong) return `${item.id}: ${wrong}.`
    }
  }
  for (const wire of board.wires) {
    if (!Array.isArray(wire) || wire.length !== 2 || wire[0] === wire[1]) return 'A wire has no proper ends.'
    for (const end of wire) {
      const item = typeof end === 'string' && board.items.find((i) => i.id === itemOf(end))
      if (!item || !kinds[item.kind].pins.some((p) => p.id === pinOf(end))) return `A wire leads to “${String(end).slice(0, 40)}”, which does not exist.`
    }
  }
}
