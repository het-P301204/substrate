import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type Frame, type SystemPlan, type Visualization } from '../types'
import { rackExplorer } from './rack'

const plan: SystemPlan = {
  groups: [{ name: 'Data centre', box: [180, 14, 680, 350] }],
  nodes: [
    { id: 'users', name: 'Visitors', at: [82, 190], size: [120, 66], tone: 'violet' }, { id: 'main', name: 'Load balancer', at: [286, 110], size: [136, 66], tone: 'amber' }, { id: 'spare', name: 'Second balancer', at: [286, 270], size: [136, 66], tone: 'amber', note: 'stands by' },
    ...['A', 'B', 'C'].map((x, i) => ({ id: `s${x}`, name: `Server ${x}`, at: [514, 84 + i * 106] as [number, number], size: [128, 62] as [number, number], tone: 'cyan' as const })), { id: 'db', name: 'Database', at: [762, 120], size: [132, 66], tone: 'mint' }, { id: 'copy', name: 'Copy of it', at: [762, 270], size: [132, 66], tone: 'mint' },
  ],
  connections: [{ from: 'users', to: 'main', path: 'M142 176L166 176L166 110L218 110' }, { from: 'users', to: 'spare', path: 'M142 204L166 204L166 270L218 270' }, { from: 'main', to: 'spare', tone: 'amber' }, ...['A', 'B', 'C'].map((x, i) => ({ from: 'main', to: `s${x}`, path: `M354 110L402 110L402 ${84 + i * 106}L450 ${84 + i * 106}` })), ...['A', 'B', 'C'].map((x, i) => ({ from: 'spare', to: `s${x}`, path: `M354 270L418 270L418 ${96 + i * 106}L450 ${96 + i * 106}` })), ...['A', 'B', 'C'].map((x, i) => ({ from: `s${x}`, to: 'db', path: `M578 ${84 + i * 106}L632 ${84 + i * 106}L632 120L696 120` })), { from: 'db', to: 'copy' }],
}
type Fault = 'none' | 'server' | 'balancer' | 'database'
/** The same three requests, while something breaks. */
export function requests(fault: Fault, spare: boolean): Frame<SystemState>[] {
  const first: Moment[] = [{ text: 'Three visitors ask for a page. They all use the same address, that of the load balancer.', flows: ['users>main: 3 requests'], values: { main: 'in charge' } }]
  const normal: Moment[] = [{ text: 'It gives each request to another server, so that none has too much to do.', flows: ['main>sA: 1', 'main>sB: 2', 'main>sC: 3'] }, { text: 'All servers read from the same database. So it does not matter which one answers.', flows: ['mint sA>db: read', 'mint sB>db: read', 'mint sC>db: read'], values: { db: 'in charge' } }, { text: 'Every change is also written to a copy, which stands ready.', flows: ['mint db>copy: changes'], values: { copy: 'up to date' } }]
  if (fault === 'none') return tell([...first, ...normal])
  if (fault === 'server') return tell([...first, { text: 'Server B breaks down.', at: ['sB'], off: ['sB'] }, { text: 'Every few seconds the balancer asks each server “are you well?”. B does not answer any more.', flows: ['amber main>sA: well?', 'amber main>xsB: well?', 'amber main>sC: well?'] }, { text: 'B is taken off the list. The others share its work, and new visitors notice nothing.', flows: ['main>sA: 1, 3', 'main>sC: 2'], values: { sA: 'busier', sC: 'busier' } }, { text: 'Whoever was just being served by B gets an error, and has to ask again. Then it works.', at: ['users', 'main'] }])
  if (fault === 'balancer') return tell(spare ? [...first, { text: 'The load balancer breaks down. All requests go through it, so everything stops for a moment.', at: ['main'], off: ['main'] }, { text: 'The second one has been listening for a sign of life. After a few seconds of silence it takes over the address.', at: ['spare'], values: { spare: 'in charge' } }, { text: 'Visitors use the same address as before, and reach the second balancer. The gap was a few seconds.', flows: ['users>spare: 3 requests', 'spare>sA: 1', 'spare>sB: 2', 'spare>sC: 3'] }]
    : [...first.map((m) => ({ ...m, off: ['spare'] })), { text: 'The load balancer breaks down, and there is no second one.', at: ['main'], off: ['main', 'spare'] }, { text: 'Three healthy servers have nothing to do, because nobody can reach them. A single part that everything depends on is called a single point of failure.', flows: ['users>xmain: request'] }])
  return tell([...first, normal[0], { text: 'The database breaks down in the middle of the work.', at: ['db'], off: ['db'] }, { text: 'The copy has every change up to a moment ago. It becomes the new main database.', at: ['copy'], values: { copy: 'in charge' } }, { text: 'What was written in the last fraction of a second may be missing. Whoever cannot accept that has to wait for the copy with every single change, and pays for it with speed.', at: ['copy'] }])
}
const failover = define<SystemState>({
  id: 'load-balancing', size: [870, 380], Scene: systemScene(plan),
  look: 'A website that must not go down: two load balancers, three servers, and a database with a copy.',
  together: 'The balancer spreads visitors over the servers and checks that they are well. Each part exists more than once, and for each one it is settled who takes over.',
  change: ['Break a server, a balancer or the database, and see who steps in.', 'Take the second balancer away, and one fault stops everything.'],
  limits: 'Only one thing breaks at a time, and each failure is noticed cleanly. In reality half-broken parts are the hardest: they answer, but wrongly or slowly. For a real failure of the building, all of this would have to exist somewhere else again.',
  parameters: [{ key: 'fault', name: 'Break', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['server', 'A server'], ['balancer', 'The balancer'], ['database', 'The database']] }, { key: 'spare', name: 'There is a second balancer', type: 'switch', value: true, when: (p) => p.fault === 'balancer' }],
  model: { kind: 'frames', frames: (p) => requests(p.fault as Fault, p.spare as boolean), pace: 2600 },
  legend: [{ tone: 'cyan', mark: 'dot', text: 'Request' }, { tone: 'amber', mark: 'dot', text: 'Check' }, { tone: 'mint', mark: 'dot', text: 'Data' }, { tone: 'rose', mark: 'dot', text: 'No answer' }],
  components: [
    { id: 'users', name: 'Visitors', purpose: 'Want an answer now.', how: 'They know one address, and nothing about what stands behind it.', topic: 'servers' },
    { id: 'main', name: 'Load balancer', purpose: 'Shares out the work.', how: 'It gives every request to a healthy server, in turn or to the one with least to do.', fails: 'If it stood alone, everything would depend on it.', topic: 'high-availability' },
    { id: 'spare', name: 'Second balancer', purpose: 'Takes over.', how: 'The two exchange signs of life several times a second. When they stop, the second one takes the address.', fails: 'If only the line between them breaks, both may believe they are in charge.', topic: 'redundancy' },
    ...['A', 'B', 'C'].map((x) => ({ id: `s${x}`, name: `Server ${x}`, purpose: 'Makes the pages.', how: 'It keeps nothing important itself. So any server can answer any visitor, and more can be added at any time.', topic: 'server-hardware' })),
    { id: 'db', name: 'Database', purpose: 'Holds everything that must not be lost.', how: 'It is the hardest part to double, because two copies have to agree.', topic: 'distributed-systems', security: 'A copy is not a backup. A deleted record is deleted in the copy a moment later.' },
    { id: 'copy', name: 'Copy of the database', purpose: 'Stands ready.', how: 'It receives every change, usually a few milliseconds later.', topic: 'redundancy' },
  ],
  steps: [
    { title: 'Share the work', text: 'One address outside, several servers inside.', frames: [0, -1] },
    { title: 'A server breaks', text: 'The balancer notices within seconds, and sends nobody there any more.', set: { fault: 'server' }, frames: [0, -1] },
    { title: 'The balancer breaks', text: 'It is needed for everything, so there are two. The second one takes over the address.', set: { fault: 'balancer' }, frames: [0, -1] },
    { title: 'If it stood alone', text: 'Without a second balancer, one broken device stops a whole website.', set: { fault: 'balancer', spare: false }, frames: [0, -1], offer: ['fault', 'spare'] },
  ],
})
export const visualizations: Visualization[] = [failover, rackExplorer]
