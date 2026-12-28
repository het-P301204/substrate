import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type SystemPlan } from '../types'

const plan = (p: Record<string, unknown>): SystemPlan => ({
  groups: p.apart ? [{ name: 'Your devices', box: [226, 14, 390, 140] }, { name: 'Gadgets, a network of their own', box: [12, 172, 604, 200] }] : [{ name: 'One home network for everything', box: [12, 14, 604, 358] }],
  nodes: [
    { id: 'laptop', name: 'Laptop', at: [310, 84], size: [136, 62], tone: 'violet' }, { id: 'phone', name: 'Phone', at: [526, 84], size: [136, 62], tone: 'violet' },
    { id: 'router', name: 'Router', at: [716, 190], size: [130, 66], tone: 'amber' }, { id: 'cloud', name: 'Service of the maker', at: [716, 330], size: [150, 62], tone: 'cyan' },
    { id: 'hub', name: 'Hub', at: [526, 240], size: [136, 62], tone: 'mint' }, { id: 'camera', name: 'Camera', at: [526, 330], size: [136, 56], tone: 'rose' }, { id: 'sensor', name: 'Door sensor', at: [96, 240], size: [136, 62], tone: 'cyan' }, { id: 'lamp', name: 'Lamp', at: [310, 240], size: [136, 62], tone: 'cyan' },
  ],
  connections: [{ from: 'laptop', to: 'router', path: 'M310 53L310 40L716 40L716 157' }, { from: 'phone', to: 'router', path: 'M594 84L690 84L690 157' }, { from: 'router', to: 'cloud' }, { from: 'hub', to: 'router', path: 'M594 230L625 230L625 200L651 200' }, { from: 'camera', to: 'router', path: 'M594 330L632 330L632 212L651 212' }, { from: 'sensor', to: 'lamp', label: 'mesh' }, { from: 'lamp', to: 'hub', label: 'mesh' }],
})
export type Event = 'door' | 'away' | 'camera'
export function atHome(event: Event, online: boolean, apart: boolean) {
  const off = online ? [] : ['cloud']
  const act = (m: Moment[]) => tell([{ ...m[0], off }, ...m.slice(1)])
  if (event === 'door') return act([
    { text: 'Somebody opens the door. The sensor wakes up, says one word, and goes back to sleep. That is how its small battery lasts for years.', flows: ['violet sensor>lamp: open'], values: { sensor: 'awake for a moment' } },
    { text: 'The lamp hangs on the mains, so it is always awake. It passes messages on for others. This is how a mesh reaches the far corners.', flows: ['violet lamp>hub: open'], values: { lamp: 'passes it on' } },
    { text: `The hub has a rule: if the door opens at night, switch on the light. ${online ? 'It decides here, at home.' : 'The internet is gone, and the rule does not care.'}`, at: ['hub'], values: { hub: 'rule: light on' } },
    { text: 'The command goes back over the mesh.', flows: ['mint hub>lamp: on'], values: { lamp: 'on' } },
    ...(online ? [{ text: 'The hub also tells the service, so that you can see it from afar. This is extra. The light did not wait for it.', flows: ['amber hub>router: report', 'amber router>cloud: report'], values: { cloud: 'stores it' } }] : [{ text: 'The report to the service has to wait, or gets lost. The light is on.', flows: ['amber hub>router: report', 'rose router>xcloud: report'] }]),
  ])
  if (event === 'away') return act(online ? [
    { text: 'You are at work, and ask your phone whether the light is off. The phone is not in the house. Imagine it out in the mobile network.', at: ['phone'], values: { phone: 'far away' } },
    { text: 'The service of the maker holds a connection that the hub opened from inside. So nobody has to open a port in the router.', flows: ['violet cloud>router: light off?'], values: { cloud: 'passes on your wish' } },
    { text: 'The router lets it in, because it is the answer in a conversation that began inside.', flows: ['violet router>hub: light off?'] },
    { text: 'The hub sends the command over the mesh.', flows: ['mint hub>lamp: off'], values: { lamp: 'off' } },
    { text: 'And the confirmation goes back the same way. If the maker closes this service one day, this part stops working for ever.', flows: ['mint hub>router: done', 'mint router>cloud: done'], values: { hub: 'done' } },
  ] : [
    { text: 'You are at work, and want to switch the light off. Your phone reaches the service, and the service does not reach your home.', at: ['phone', 'cloud'], values: { phone: 'far away' } },
    { text: 'The line is down. Nothing gets through from outside.', flows: ['rose cloud>xrouter: light off?'] },
    { text: 'Inside the house everything goes on: switch, sensor, hub and lamp.', at: ['sensor', 'lamp', 'hub'], values: { hub: 'works alone' } },
  ])
  const start: Moment[] = [
    { text: 'The camera is five years old, and its maker no longer sends updates. Suppose that somebody has taken it over.', at: ['camera'], values: { camera: 'taken over' } },
    { text: 'It now looks round in its network, and asks who else is there.', flows: ['rose camera>router: who is there?'] },
  ]
  return act(apart ? [...start,
    { text: 'It hears about other gadgets, and about nothing else. Your devices are in another network, and the router has a rule: gadgets may not begin a conversation with them.', at: ['router'], values: { router: 'rule: refuse' } },
    { text: 'It tries anyway. The router drops it, and writes that down. This line in the record is worth reading.', flows: ['rose router>xlaptop: open?'], values: { laptop: 'hears nothing', router: 'refused, noted' } },
    { text: 'The other way round still works: your phone may look at the picture of the camera, because you began.', flows: ['mint phone>router: picture?', 'mint router>camera: picture?'], values: { phone: 'may ask' } },
    { text: 'The camera is still taken over, and has to go. But it has harmed nothing else.', at: ['camera'], values: { camera: 'alone' } },
  ] : [...start,
    { text: 'Everything is in one network, so everything answers: laptop, phone, printer, storage.', flows: ['rose router>laptop: open?'], values: { laptop: 'answers' } },
    { text: 'If the laptop shares a folder without a password, or is missing an update, the camera can use that. Nothing stands between them.', at: ['laptop', 'camera'], values: { laptop: 'in danger' } },
    { text: 'This is why cheap devices deserve a network of their own. Many home routers offer it as a guest network.', at: ['router'], values: { router: 'no rule' } },
  ])
}
export const smartHomeNetwork = define<SystemState>({
  id: 'smart-home-network', size: [860, 390], Scene: systemScene(plan),
  look: 'A home with a few smart devices. Sensor and lamp speak by a low-power mesh, and the hub translates. The camera uses Wi-Fi. Everything meets at the router.',
  together: 'Small devices talk to the hub, and the hub decides. The service on the internet is needed for control from afar, and for some makers even for the light switch. Who may talk to whom is decided by the router, if you let it.',
  change: ['Cut the internet, and see what still works.', 'Put the gadgets into a network of their own, and let a camera be taken over.'],
  limits: 'One possible arrangement. Some systems have no hub, some do everything on the internet. Thread devices have addresses of their own, and a border router in place of the hub. With gadgets apart, finding devices with an app can need an extra setting.',
  parameters: [{ key: 'event', name: 'What happens', type: 'choice', value: 'door', options: [['door', 'A door opens'], ['away', 'You are far away'], ['camera', 'A camera is taken over']] }, { key: 'online', name: 'The internet works', type: 'switch', value: true }, { key: 'apart', name: 'Gadgets have their own network', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => atHome(p.event as Event, p.online as boolean, p.apart as boolean), pace: 2700 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'Event or question' }, { tone: 'mint', mark: 'dot', text: 'Command or answer' }, { tone: 'amber', mark: 'dot', text: 'Report' }, { tone: 'rose', mark: 'dot', text: 'Not wanted, or not delivered' }],
  components: [
    { id: 'sensor', name: 'Door sensor', purpose: 'Notices one thing, and says so.', how: 'It sleeps nearly all the time. A radio that listened all day would empty its battery in days.', term: 'mqtt', topic: 'iot-sensors-actuators' },
    { id: 'lamp', name: 'Lamp', purpose: 'Gives light, and carries messages for others.', how: 'Every device on the mains strengthens the mesh.', fails: 'If somebody turns it off at the wall switch, a piece of the mesh is missing.', topic: 'zigbee' },
    { id: 'hub', name: 'Hub', purpose: 'Translates between the mesh and the home network, and keeps the rules.', how: 'It is a small computer with two kinds of radio.', term: 'border-router', topic: 'smart-home-ecosystems' },
    { id: 'camera', name: 'Camera', purpose: 'Watches the door.', how: 'Pictures need Wi-Fi or a cable. A mesh is far too slow for them.', security: 'Ask before you buy: how long will there be updates? Does it work without the maker’s service?', topic: 'smart-cameras' },
    { id: 'router', name: 'Router', purpose: 'Joins the networks, and may separate them.', how: 'Two networks and one rule are enough: from your devices to the gadgets, yes. The other way round, only answers.', term: 'segmentation', topic: 'iot-security' },
    { id: 'laptop', name: 'Laptop', purpose: 'Holds what is worth protecting.', how: 'It has a firewall of its own. That is the second wall, not the first.', topic: 'network-defence' },
    { id: 'phone', name: 'Phone', purpose: 'Remote control for everything.', how: 'At home it can talk to the hub directly. Outside it needs the service of the maker, or a VPN to your home.', topic: 'device-to-cloud' },
    { id: 'cloud', name: 'Service of the maker', purpose: 'Lets you in from outside, and stores the history.', how: 'The hub keeps a connection to it open, from the inside.', fails: 'If it is down, everything that depends on it stops.', security: 'It knows when you are at home.', topic: 'device-to-cloud' },
  ],
  steps: [
    { title: 'A door opens', text: 'Sensor, lamp, hub, and back again. Everything stays in the house.', frames: [0, 3] },
    { title: 'Without the internet', text: 'The light comes on all the same.', set: { online: false }, frames: [2, -1], offer: ['online'] },
    { title: 'From far away', text: 'Now the service is needed.', set: { event: 'away' }, frames: [0, -1] },
    { title: 'A bad neighbour', text: 'One old device is taken over. In one common network it reaches everything.', set: { event: 'camera' }, frames: [0, -1] },
    { title: 'A wall between them', text: 'The same camera, and a network of its own.', set: { event: 'camera', apart: true }, frames: [2, -1], offer: ['apart', 'event'] },
  ],
})
