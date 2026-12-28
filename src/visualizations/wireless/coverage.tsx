import { cover, GOOD, HOUSE, rooms, walls, WEAK, type Band } from '@/labs/internet/wifi'
import { Part, Tag } from '../shared/kit'
import { define, type SceneProps, type Tone } from '../types'

type State = ReturnType<typeof cover> & { aps: { x: number; y: number }[] }
const K = 34, OX = 20, OY = 20
const px = (x: number) => OX + x * K, py = (y: number) => OY + y * K
const tone = (dbm: number): Tone => (dbm >= GOOD ? 'mint' : dbm >= WEAK ? 'amber' : 'rose')
function CoverageScene({ state: x }: SceneProps<State>) {
  return <>
    <g shapeRendering="crispEdges">{x.grid.map((g) => <rect key={`${g.x} ${g.y}`} x={px(g.x - 0.25)} y={py(g.y - 0.25)} width={K / 2} height={K / 2} stroke="none" fill={`var(--${tone(g.dbm)})`} opacity={g.dbm >= -55 ? 0.42 : 0.24} />)}</g>
    <Part id="walls" hit={[px(7) - 12, py(6.2), 24, 5.6 * K]}><rect x={OX} y={OY} width={HOUSE.w * K} height={HOUSE.h * K} fill="none" stroke="var(--text-2)" strokeWidth="4" />{walls.map((w) => <path key={w.join()} d={`M${px(w[0])} ${py(w[1])}L${px(w[2])} ${py(w[3])}`} stroke="var(--text-2)" strokeWidth={w[4] === 'brick' ? 8 : 2.5} />)}</Part>
    {x.rooms.map((r) => <Part key={r.id} id={r.id} hit={[px(r.at[0]) - 62, py(r.at[1]) - 24, 124, 52]}><rect x={px(r.at[0]) - 58} y={py(r.at[1]) - 21} width={116} height={47} rx="7" fill="var(--surface)" opacity={0.82} stroke="none" /><Tag x={px(r.at[0])} y={py(r.at[1]) - 2} strong size={14.5}>{r.name}</Tag><Tag x={px(r.at[0])} y={py(r.at[1]) + 18} size={13.5} mono>{Math.round(r.dbm)} dBm</Tag></Part>)}
    {x.aps.map((a, i) => <Part key={i} id={i ? 'second' : 'ap'}><circle cx={px(a.x)} cy={py(a.y)} r={17} fill="var(--violet)" stroke="var(--surface)" strokeWidth="2.5" /><path d={`M${px(a.x) - 8} ${py(a.y) + 1}a11 11 0 0 1 16 0M${px(a.x) - 4} ${py(a.y) + 5}a6 6 0 0 1 8 0`} stroke="var(--on-accent)" strokeWidth="2.2" /></Part>)}
  </>
}
const about: Record<string, string> = { living: 'A door joins it to the hall.', hall: 'In the middle, and free of furniture.', study: 'Here the line enters the house, so this is where most routers stand.', bedroom: 'Behind a wall of brick, seen from the living room.', kitchen: 'Behind brick again. Metal and a microwave oven do not help either.', guests: 'The corner that is farthest from the study.' }
export const wifiCoverage = define<State>({
  id: 'wifi-coverage', size: [HOUSE.w * K + 40, HOUSE.h * K + 40], Scene: CoverageScene, calm: true,
  look: 'The plan of a house of 20 by 12 metres. Thick lines are brick, thin ones plasterboard. The colour of the floor shows how strong the Wi-Fi is there.',
  together: 'The signal gets weaker with distance, and each wall takes its share at once. Low frequencies lose less in a wall. High ones have more room for data. So the best place, and the best band, depend on your walls.',
  change: ['Move the access point. The middle of the house is hard to beat.', 'Compare the bands in the same place.', 'Add a second access point, and give both their own channel.'],
  limits: 'An estimate for the direct way only: 28 dB for every tenfold distance, 8 to 16 dB for brick, and 3 to 5 dB for plasterboard, depending on the band. Real waves are reflected by walls and furniture, and neighbours, people and doors change everything. Measure at home before you buy.',
  parameters: [{ key: 'x', name: 'Place, left to right', type: 'range', value: 1, min: 1, max: 19, step: 0.5, show: (v) => `${v} m` }, { key: 'y', name: 'Place, top to bottom', type: 'range', value: 1, min: 1, max: 11, step: 0.5, show: (v) => `${v} m` }, { key: 'band', name: 'Band', type: 'choice', value: '5', options: [['2.4', '2.4 GHz'], ['5', '5 GHz'], ['6', '6 GHz']] }, { key: 'two', name: 'A second one in the guest room', type: 'switch', value: false }],
  model: { kind: 'still', state: (p) => { const aps = [{ x: p.x as number, y: p.y as number }, ...(p.two ? [{ x: 15.4, y: 8.4 }] : [])]; return { ...cover({ aps, band: p.band as Band, width: p.band === '2.4' ? 20 : 80, dbm: 20, same: false }), aps } } },
  readings: (x) => [['Well covered', `${Math.round(x.share * 100)}% of the floor`], ['Weakest room', `${x.worst.name}, ${Math.round(x.worst.dbm)} dBm`], ['Slowest room', `about ${Math.round(x.slowest)} Mbit/s`]],
  says: (x) => `${x.worst.dbm >= GOOD ? 'Every room has a good signal' : x.worst.dbm >= WEAK ? `The ${x.worst.name.toLowerCase()} is weak` : `The ${x.worst.name.toLowerCase()} is out of reach`}. ${Math.round(x.share * 100)}% of the floor is well covered.`,
  legend: [{ tone: 'mint', mark: 'fill', text: `Good, ${GOOD} dBm or more. The brighter part is very strong` }, { tone: 'amber', mark: 'fill', text: 'Weak: pages load, calls suffer' }, { tone: 'rose', mark: 'fill', text: `Too weak, below ${WEAK} dBm` }],
  components: [
    { id: 'ap', name: 'Access point', purpose: 'Sends in all directions, and listens.', how: 'At 20 dBm it sends a tenth of a watt. A phone sends less, so the way back is often the weaker one.', security: 'Its signal does not stop at your walls. The password has to do that.', term: 'access-point', topic: 'access-points' },
    { id: 'second', name: 'Second access point', purpose: 'Takes over where the first is weak.', how: 'With the same name and password, devices change over by themselves. It works best with a cable to the router.', fails: 'On the same channel as the first, both have to take turns.', term: 'roaming', topic: 'access-points' },
    { id: 'walls', name: 'Walls', purpose: 'Take a part of the signal at once.', how: 'Brick and concrete cost the most. A floor with steel in it can stop everything.', topic: 'signal-propagation' },
    ...rooms.map((r) => ({ id: r.id, name: r.name, purpose: about[r.id], how: 'The number is the strength that arrives in the middle of the room. Closer to zero is stronger.', term: 'rssi', topic: 'wifi-standards', now: (x: State) => { const y = x.rooms.find((z) => z.id === r.id)!; return `${Math.round(y.dbm)} dBm, about ${Math.round(y.mbit)} Mbit/s` } })),
  ],
  steps: [
    { title: 'Where the line comes in', text: 'The router stands in the corner of the study, because the socket is there. The kitchen pays for it.', lit: ['study', 'kitchen'] },
    { title: 'Another band', text: 'At 2.4 GHz the signal gets through nearly everywhere. It is also slower, and shared with the neighbours.', set: { band: '2.4' }, lit: ['kitchen'], offer: ['band'] },
    { title: 'In the middle', text: 'A longer cable to the middle of the house does more than any setting.', set: { x: 10, y: 5.5 }, lit: ['ap'], offer: ['x', 'y'] },
    { title: 'Two of them', text: 'Two access points, far enough apart, each on its own channel.', technical: 'At 5 and 6 GHz there are enough channels of 80 MHz for that. At 2.4 GHz only three do not overlap.', set: { x: 5.5, y: 5.5, two: true }, lit: ['ap', 'second'], offer: ['x', 'y', 'band', 'two'] },
  ],
})
