import { Part, range, Tag, Wire } from '../shared/kit'
import { define, type SceneProps, type Tone } from '../types'
import s from '../networking/carry.module.css'

interface Unit { id: string; name: string; u: number; watts: number; tone: Tone; /** Where its power comes from. */ feeds: 'AB' | 'A' | 'none'; count?: number }
export const units: Unit[] = [
  { id: 'patch', name: 'Patch panel', u: 1, watts: 0, tone: 'plain', feeds: 'none' }, { id: 'leaf', name: 'Two leaf switches', u: 2, watts: 500, tone: 'violet', feeds: 'AB' }, { id: 'manage', name: 'Management switch', u: 1, watts: 50, tone: 'violet', feeds: 'AB' },
  { id: 'servers', name: 'Servers, ten of them', u: 10, watts: 0, tone: 'cyan', feeds: 'AB', count: 10 }, { id: 'old', name: 'Old server, one supply', u: 2, watts: 250, tone: 'rose', feeds: 'A' }, { id: 'storage', name: 'Storage', u: 4, watts: 600, tone: 'mint', feeds: 'AB' }, { id: 'empty', name: 'Blank panels', u: 4, watts: 0, tone: 'plain', feeds: 'none' },
]
/** What one feed may carry for long: 32 A at 230 V, and 80% of that. */
export const LIMIT = 32 * 230 * 0.8
export interface Rack { on: Record<string, boolean>; a: number; b: number; total: number; tripped: boolean; feedA: boolean; feedB: boolean }
export function power(feedA: boolean, feedB: boolean, each: number): Rack {
  const want = (u: Unit) => (u.count ? u.count * each : u.watts), sum = (list: Unit[]) => list.reduce((n, u) => n + want(u), 0)
  const both = sum(units.filter((u) => u.feeds === 'AB')), alone = sum(units.filter((u) => u.feeds === 'A'))
  // With both feeds, every device with two supplies draws half from each. With one, that one carries it all.
  let a = feedA ? (feedB ? both / 2 : both) + alone : 0, b = feedB ? (feedA ? both / 2 : both) : 0
  const outA = a > LIMIT, outB = b > LIMIT, tripped = outA || outB
  if (outA) { b = feedB ? both : 0; a = 0; if (b > LIMIT) b = 0 } else if (outB) { a = feedA ? both + alone : 0; b = 0; if (a > LIMIT) a = 0 }
  const on = Object.fromEntries(units.map((u) => [u.id, u.feeds === 'none' ? true : u.feeds === 'A' ? a > 0 : a > 0 || b > 0]))
  return { on, a, b, total: a + b, tripped, feedA, feedB }
}
const U = 15, X = 300, W = 290, TOP = 40
function RackScene({ state: x }: SceneProps<Rack>) {
  let y = TOP + 6
  const kw = (w: number) => `${(w / 1000).toFixed(1)} kW`
  return <>
    <rect x={X - 16} y={TOP} width={W + 32} height={24 * U + 12} rx="8" className={s.frame} />
    {units.map((u) => { const top = y, h = u.u * U, ok = x.on[u.id]; y += h; return <Part key={u.id} id={u.id}><g data-ink={ok ? u.tone : 'plain'} className={s.part} opacity={ok ? 1 : 0.5}>
      {u.count ? range(u.count).map((i) => <rect key={i} x={X} y={top + i * U + 1} width={W} height={U - 2} rx="2" />) : u.id === 'leaf' ? [0, 1].map((i) => <rect key={i} x={X} y={top + i * U + 1} width={W} height={U - 2} rx="2" />) : <rect x={X} y={top + 1} width={W} height={h - 2} rx="3" />}
      {u.feeds !== 'none' && range(u.count ?? 1).map((i) => <circle key={i} cx={X + W - 12} cy={top + (u.count ? i * U : 0) + U / 2} r={3} fill={ok ? 'var(--mint)' : 'var(--rose)'} stroke="none" />)}
    </g><Tag x={X + W + 34} y={top + h / 2 + 5} anchor="start" size={13.5}>{u.name}{ok ? '' : ', off'}</Tag><Tag x={X + W + 34} y={top + h / 2 + 21} anchor="start" size={12}>{h > 40 ? `${u.u} units` : ''}</Tag></Part> })}
    {(['A', 'B'] as const).map((f, i) => { const live = f === 'A' ? x.feedA : x.feedB, w = f === 'A' ? x.a : x.b, bar = 24 * U * Math.min(1, w / LIMIT); return <Part key={f} id={`feed${f}`} hit={[30 + i * 120, TOP, 96, 24 * U + 50]}><g data-ink={!live || !w ? 'rose' : w > LIMIT * 0.85 ? 'amber' : 'mint'}>
      <rect x={58 + i * 120} y={TOP + 6} width={34} height={24 * U} rx="6" className={s.frame} /><rect x={58 + i * 120} y={TOP + 6 + 24 * U - bar} width={34} height={bar} rx="6" className={s.fill} /></g>
      <Tag x={75 + i * 120} y={TOP + 24 * U + 28} strong size={14}>Feed {f}</Tag><Tag x={75 + i * 120} y={TOP + 24 * U + 47} size={13} mono>{!live ? 'off' : w ? kw(w) : 'tripped'}</Tag>
      <Wire d={i ? `M212 220L${X - 16} 220` : `M75 ${TOP + 6}L75 ${TOP - 14}L${X - 40} ${TOP - 14}L${X - 40} 100L${X - 16} 100`} tone={live && w ? 'amber' : 'rose'} flow={live && w ? w / LIMIT : 0} dash={!live || !w} /></Part> })}
    <Tag x={135} y={TOP + 24 * U + 70} size={12.5}>limit {kw(LIMIT)} each</Tag>
    <Tag x={X + W / 2} y={TOP + 24 * U + 36} size={13}>24 of 42 units are shown</Tag>
  </>
}
export const rackExplorer = define<Rack>({
  id: 'rack-explorer', size: [860, 480], Scene: RackScene,
  look: 'The upper part of a rack, seen from the front, and its two power feeds on the left. The height of a bar shows how much a feed carries, compared with what it may carry.',
  together: 'Every server has two power supplies, one on each feed. While both work, they share the load. If one fails, the other has to carry all of it, at once. That only works if it was never more than half full.',
  change: ['Switch off a feed, and look for the device that goes dark.', 'Give the servers more work, and switch off a feed again.'],
  limits: 'Round values for power, and a limit of 80% of 32 amperes at 230 volts. Other countries and data centres use other voltages and limits. The device names stand for kinds, and not for products.',
  parameters: [{ key: 'a', name: 'Feed A', type: 'switch', value: true }, { key: 'b', name: 'Feed B', type: 'switch', value: true }, { key: 'each', name: 'Power of each server', type: 'range', value: 350, min: 150, max: 900, step: 10, show: (v) => `${v} W` }],
  model: { kind: 'still', state: (p) => power(p.a as boolean, p.b as boolean, p.each as number) },
  readings: (x) => [['Feed A', x.feedA ? `${(x.a / 1000).toFixed(1)} kW` : 'off'], ['Feed B', x.feedB ? `${(x.b / 1000).toFixed(1)} kW` : 'off'], ['The whole rack', `${(x.total / 1000).toFixed(1)} kW`]],
  says: (x) => (!x.a && !x.b ? (x.tripped ? 'The feed that was left had to carry everything. Its fuse tripped, and the whole rack is dark.' : 'Without power, everything is dark.') : !x.on.old ? 'One feed is gone. Everything runs on the other one, except the old server with a single power supply.' : x.a && x.b ? 'Both feeds share the load.' : 'One feed carries the whole rack.'),
  legend: [{ tone: 'violet', mark: 'fill', text: 'Network' }, { tone: 'cyan', mark: 'fill', text: 'Servers' }, { tone: 'mint', mark: 'fill', text: 'Storage' }, { tone: 'rose', mark: 'fill', text: 'Only one power supply' }],
  components: [
    { id: 'patch', name: 'Patch panel', purpose: 'Where the cables of the building end.', how: 'It has sockets and no electronics. Short cables lead from here to the switches, so the long ones never have to be touched.', topic: 'network-media' },
    { id: 'leaf', name: 'Leaf switches', purpose: 'Join the servers of this rack to the rest.', how: 'There are two, and every server has a cable to each. They sit at the top, so this is often called top of rack.', term: 'spine-leaf', topic: 'data-centres' },
    { id: 'manage', name: 'Management switch', purpose: 'Leads to the small computers inside the servers.', how: 'Each server has a second, tiny computer that can switch it on, and show its screen from afar, even when the server itself is off.', security: 'Whoever gets into this network owns the hardware. It must be separate from everything else.', topic: 'server-hardware' },
    { id: 'servers', name: 'Servers', purpose: 'Do the work.', how: 'One unit is 44.45 mm high. In that height fit two processors, memory, a few drives, and two power supplies. The fans blow from the cold front to the warm back.', term: 'rack-unit', topic: 'server-hardware' },
    { id: 'old', name: 'Old server', purpose: 'Still needed by somebody.', how: 'It has only one power supply, so it hangs on one feed.', fails: 'When that feed is switched off for repairs, it goes dark. Somebody has to know that beforehand. A small switch box in front of it can choose between both feeds.', topic: 'redundancy' },
    { id: 'storage', name: 'Storage', purpose: 'Keeps data for many servers.', how: 'Two controllers and many drives. Any single drive may fail without loss.', term: 'replication', topic: 'raid' },
    { id: 'empty', name: 'Blank panels', purpose: 'Close the gaps.', how: 'Without them, warm air from the back would flow through the gap to the front, and be drawn in again.', topic: 'cooling-power' },
    { id: 'feedA', name: 'Feed A', purpose: 'First way for power.', how: 'It comes from its own battery system and its own generator, over its own cables.', topic: 'cooling-power', now: (x: Rack) => (x.feedA ? `${Math.round((x.a / LIMIT) * 100)}% of its limit` : 'Switched off') },
    { id: 'feedB', name: 'Feed B', purpose: 'Second way for power.', how: 'It shares nothing with feed A, up to the edge of the building.', fails: 'If each feed carries more than half of its limit, the second one is no help. It trips as well.', topic: 'redundancy', now: (x: Rack) => (x.feedB ? `${Math.round((x.b / LIMIT) * 100)}% of its limit` : 'Switched off') },
  ],
  steps: [
    { title: 'From the top down', text: 'Network at the top, then servers, storage at the bottom, where the weight belongs.', lit: ['patch', 'leaf', 'servers', 'storage'] },
    { title: 'Two feeds', text: 'Each carries half. Everything with two power supplies hangs on both.', lit: ['feedA', 'feedB'] },
    { title: 'One is switched off', text: 'The other one takes over. One old device was forgotten.', set: { a: false }, lit: ['old', 'feedB'], offer: ['a', 'b'] },
    { title: 'Too full for that', text: 'Both feeds looked fine. Then one failed, the other had to carry everything, and gave up too.', technical: 'Never load one of two redundant feeds beyond half of what it may carry. The sum of both is what counts.', set: { a: false, each: 620 }, lit: ['feedA', 'feedB'], offer: ['each', 'a', 'b'] },
  ],
})
