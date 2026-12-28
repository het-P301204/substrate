/** Invented networks that announce routes to each other. Money decides first, then the length of the path. */
export interface Net { id: number; name: string; about: string }
export type Link = { a: number; b: number; /** a pays b, or both exchange freely. */ kind: 'customer' | 'peer' }
export interface Route { prefix: string; path: number[]; from?: number; /** What the neighbour is to us. */ via: 'own' | 'customer' | 'peer' | 'provider' }
export type Learnt = Record<number, Record<string, Route>>
export const PREFIX = '2001:db8:40::/44', PART = '2001:db8:40::/48'
export const OWNER = 64505, WRONG = 64503, READER = 64506
export const nets: Net[] = [
  { id: 64500, name: 'North', about: 'A large network. It pays nobody.' }, { id: 64501, name: 'South', about: 'Another large network. It exchanges traffic with North, without payment.' },
  { id: 64502, name: 'Coast', about: 'A provider. It pays North.' }, { id: 64503, name: 'Small', about: 'A small provider that pays both large ones, to be safe. Mistakes happen here.' }, { id: 64504, name: 'Valley', about: 'A provider. It pays South.' },
  { id: 64505, name: 'Shop', about: `Owns ${PREFIX}. It pays Coast.` }, { id: 64506, name: 'Home', about: 'The network of a reader. It pays Valley.' },
]
export interface BgpSetup { peering: boolean; leak: boolean; hijack: 'none' | 'same' | 'part'; check: 'nobody' | 'large' | 'all'; filter: boolean }
const links = (peering: boolean): Link[] => [{ a: 64500, b: 64501, kind: 'peer' }, { a: 64502, b: 64500, kind: 'customer' }, { a: 64503, b: 64500, kind: 'customer' }, { a: 64503, b: 64501, kind: 'customer' }, { a: 64504, b: 64501, kind: 'customer' }, { a: 64505, b: 64502, kind: 'customer' }, { a: 64506, b: 64504, kind: 'customer' }, ...(peering ? [{ a: 64502, b: 64504, kind: 'peer' } as Link] : [])]
export const linksOf = (s: Pick<BgpSetup, 'peering'>) => links(s.peering)
const worth = { own: 4, customer: 3, peer: 2, provider: 1 }
export const better = (x: Route, y: Route | undefined) => !y || worth[x.via] - worth[y.via] || y.path.length - x.path.length || (y.from ?? 0) - (x.from ?? 0)

/** Announces until nobody has anything new to say. */
export function announce(s: BgpSetup) {
  const all = links(s.peering), learnt: Learnt = Object.fromEntries(nets.map((n) => [n.id, {}]))
  // What x is, seen from y.
  const role = (x: number, y: number) => { const l = all.find((k) => (k.a === x && k.b === y) || (k.a === y && k.b === x))!; return l.kind === 'peer' ? 'peer' : l.a === x ? 'customer' : 'provider' }
  learnt[OWNER][PREFIX] = { prefix: PREFIX, path: [], via: 'own' }
  if (s.hijack === 'same') learnt[WRONG][PREFIX] = { prefix: PREFIX, path: [], via: 'own' }
  if (s.hijack === 'part') learnt[WRONG][PART] = { prefix: PART, path: [], via: 'own' }
  const checks = (id: number) => s.check === 'all' || (s.check === 'large' && (id === 64500 || id === 64501)), refused = new Set<string>()
  // The signed statement says: only the owner, and nothing smaller than /44.
  const valid = (r: Route, origin: number) => origin === OWNER && r.prefix === PREFIX
  let rounds = 0
  for (let changed = true; changed && rounds < 20; rounds++) {
    changed = false
    const before = structuredClone(learnt)
    for (const { id: y } of nets) for (const prefix of [PREFIX, PART]) {
      const own = before[y][prefix]?.via === 'own' ? before[y][prefix] : undefined
      let best = own
      for (const l of all) {
        const x = l.a === y ? l.b : l.b === y ? l.a : 0; if (!x) continue
        const r = before[x][prefix]; if (!r) continue
        const mine = r.via === 'own' || r.via === 'customer', toCustomer = role(y, x) === 'customer'
        // Routes from customers go to everyone. All others go to customers only, unless somebody makes a mistake.
        if (!mine && !toCustomer && !(s.leak && x === WRONG)) continue
        if (r.path.includes(y) || r.from === y) continue
        const path = [x, ...r.path], origin = path[path.length - 1]
        if (checks(y) && !valid(r, origin)) { refused.add(`${y} refuses ${prefix} from ${x}: the origin ${origin} is not in the signed statement.`); continue }
        if (s.filter && role(x, y) === 'customer' && (y === 64500 || y === 64501) && x === WRONG) { refused.add(`${y} refuses ${prefix} from ${x}: this customer has no business with it.`); continue }
        const route: Route = { prefix, path, from: x, via: role(x, y) }
        if ((better(route, best) as number) > 0) best = route
      }
      if (JSON.stringify(best) !== JSON.stringify(before[y][prefix])) { changed = true; if (best) learnt[y][prefix] = best; else delete learnt[y][prefix] }
    }
  }
  /** The way of a packet: every network looks up the most precise prefix for itself. */
  const walk = (from: number) => {
    const way = [from]
    for (let at = from; way.length < 12;) { const r = learnt[at][PART] ?? learnt[at][PREFIX]; if (!r) return { way, end: 'lost' as const }; if (r.via === 'own') return { way, end: at === OWNER ? 'owner' as const : 'wrong' as const }; at = r.from!; if (way.includes(at)) return { way: [...way, at], end: 'loop' as const }; way.push(at) }
    return { way, end: 'loop' as const }
  }
  const ways = Object.fromEntries(nets.map((n) => [n.id, walk(n.id)])), others = nets.filter((n) => n.id !== OWNER && n.id !== WRONG)
  return { learnt, ways, refused: [...refused], rounds, misled: others.filter((n) => ways[n.id].end === 'wrong').length, detour: others.filter((n) => ways[n.id].way.includes(WRONG) && ways[n.id].end !== 'wrong').length, others: others.length, home: ways[READER] }
}
