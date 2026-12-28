import { phoneModel, watchModel } from '../components'
import { systemScene, tell, type SystemState } from '../diagrams/SystemScene'
import { define, type SystemPlan, type Visualization } from '../types'
import { watchStory, type Sync } from './models'
import { devicePlans, type DevicePlan } from './plans'
import { smartHomeNetwork } from './smart-home'

const watchPlan: SystemPlan = {
  groups: [{ name: 'Watch', box: [10, 14, 330, 340] }, { name: 'Phone', box: [378, 14, 164, 340] }, { name: 'Internet', box: [580, 14, 290, 340] }],
  nodes: [
    { id: 'sensor', name: 'Heart sensor', at: [88, 84], size: [124, 64], tone: 'amber' }, { id: 'display', name: 'Display and tap', at: [88, 296], size: [124, 64], tone: 'amber' }, { id: 'mcu', name: 'Processor and firmware', at: [88, 190], size: [124, 68], tone: 'violet' }, { id: 'flash', name: 'Memory', at: [258, 84], size: [124, 64], tone: 'mint' }, { id: 'radio', name: 'Bluetooth radio', at: [258, 190], size: [124, 64], tone: 'cyan' },
    { id: 'ble', name: 'Bluetooth radio', at: [460, 190], size: [128, 64], tone: 'cyan' }, { id: 'app', name: 'App of the watch', at: [460, 84], size: [128, 64], tone: 'violet' }, { id: 'cloud', name: 'Service', at: [674, 84], size: [136, 64], tone: 'cyan' }, { id: 'store', name: 'Database', at: [674, 230], size: [136, 64], tone: 'mint' },
  ],
  connections: [{ from: 'sensor', to: 'mcu', tone: 'amber' }, { from: 'display', to: 'mcu', tone: 'amber' }, { from: 'mcu', to: 'flash', path: 'M150 176L176 176L176 84L196 84' }, { from: 'mcu', to: 'radio' }, { from: 'radio', to: 'ble' }, { from: 'ble', to: 'app' }, { from: 'app', to: 'cloud' }, { from: 'cloud', to: 'store' }],
}
const watchToCloud = define<SystemState>({
  id: 'watch-phone-cloud', size: [880, 370], Scene: systemScene(watchPlan),
  look: 'Three places that share your data: a watch, a phone, and a service on the internet. Each does what it is best at.',
  together: 'The watch measures and saves energy. The phone has a large screen and a connection to the internet. The service keeps everything safe and ready for a new device. Data moves on when the next place can be reached, and waits when it cannot.',
  change: ['Take the phone away: the watch keeps its values until it comes back.', 'Take the internet away: watch and phone still work together.', 'Messages go the other way, from the internet to your wrist.'],
  limits: 'A typical arrangement. Watches with a mobile network of their own can reach the internet without a phone. The numbers in the stories are examples.',
  parameters: [{ key: 'what', name: 'Follow', type: 'choice', value: 'pulse', options: [['pulse', 'Pulse'], ['message', 'A message'], ['find', 'Find my phone']] }, { key: 'near', name: 'Phone within reach', type: 'switch', value: true }, { key: 'internet', name: 'Phone has internet', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => watchStory(p.what as Sync, p.near as boolean, p.internet as boolean), pace: 2500 },
  legend: [{ tone: 'amber', mark: 'dot', text: 'Signal from a sensor, or a command' }, { tone: 'cyan', mark: 'dot', text: 'Data on its way' }, { tone: 'mint', mark: 'dot', text: 'Stored or shown' }],
  components: [
    { id: 'sensor', name: 'Heart sensor', purpose: 'Measures the pulse with light.', how: 'Blood absorbs green light. With each beat a little less comes back.', fails: 'A loose strap or cold skin make it guess.', topic: 'fitness-trackers' },
    { id: 'mcu', name: 'Processor and firmware', purpose: 'Reads sensors and decides what matters.', how: 'A small part watches all the time, and wakes the large one only when needed.', connects: 'To everything in the watch.', term: 'firmware', topic: 'smartwatches', security: 'Updates are signed, so that only the maker can replace the firmware.' },
    { id: 'flash', name: 'Memory', purpose: 'Holds values until they have been passed on.', how: 'It keeps them without power.', term: 'flash', topic: 'nand-flash' },
    { id: 'display', name: 'Display and tap', purpose: 'Shows, feels your finger, and taps your wrist.', how: 'It is the largest consumer of energy, so it is dark for most of the time.', topic: 'smartwatches' },
    { id: 'radio', name: 'Bluetooth radio in the watch', purpose: 'Talks to the phone.', how: 'It wakes for a few milliseconds at agreed moments.', term: 'bluetooth-le', topic: 'bluetooth-communication' },
    { id: 'ble', name: 'Bluetooth radio in the phone', purpose: 'The other end of the link.', how: 'Since their pairing the two share secret keys.', term: 'pairing', topic: 'bluetooth', security: 'Someone nearby can notice the link, but not read it.' },
    { id: 'app', name: 'App of the watch', purpose: 'Shows curves, and passes data on.', how: 'It is the bridge between Bluetooth and the internet.', topic: 'device-to-device', security: 'It asks for access to health data. You can say no, or take it back later.' },
    { id: 'cloud', name: 'Service', purpose: 'Joins your devices, and delivers messages.', how: 'Programs in a data centre that phones all over the world talk to.', topic: 'device-to-cloud', term: 'tls' },
    { id: 'store', name: 'Database', purpose: 'Keeps your history.', how: 'Copies in several places, so that one broken drive does not matter.', topic: 'iot-cloud-integration', security: 'Health data deserves care: use a strong password and a second factor, and delete what you no longer need.' },
  ],
  steps: [
    { title: 'Measure on the wrist', text: 'Light, a sensor and a small processor turn a heartbeat into a number.', frames: [0, 2] },
    { title: 'Hand it to the phone', text: 'The watch collects values and sends them in one go, because waking the radio costs energy.', frames: [3, 4] },
    { title: 'Keep a copy', text: 'The phone passes them on to a service. If you lose both devices, your history is still there.', frames: [5, -1] },
    { title: 'Out of reach', text: 'You go running without the phone. Nothing is lost: the watch waits.', set: { near: false }, frames: [0, -1] },
    { title: 'The other way round', text: 'A message comes from the internet, and ends as a tap on your wrist.', set: { what: 'message' }, frames: [0, -1] },
    { title: 'Without the internet', text: 'Watch and phone talk directly to each other. For finding a phone in the next room, that is enough.', set: { what: 'find', internet: false }, frames: [0, -1], offer: ['what', 'near', 'internet'] },
  ],
})

const fromPlan = (d: DevicePlan): Visualization => define<SystemState>({
  id: d.id, size: [870, 370], Scene: systemScene(d.plan), look: d.look, together: d.together, change: d.change,
  limits: 'A typical device of this kind, not a product. Many of these parts often share one chip, and makers divide the work differently. Numbers in the stories are examples.',
  parameters: [{ key: 'story', name: 'Follow', type: 'choice', value: d.stories[0].id, options: d.stories.map((x): [string, string] => [x.id, x.name]) }],
  model: { kind: 'frames', frames: (p) => tell(d.stories.find((x) => x.id === p.story)!.moments), pace: 2700 },
  legend: [{ tone: 'amber', mark: 'dot', text: 'From or to the physical world' }, { tone: 'cyan', mark: 'dot', text: 'Data' }, { tone: 'mint', mark: 'dot', text: 'Result, or stored' }],
  components: d.components,
  steps: d.steps.map((x, n) => ({ title: x.title, text: x.text, set: x.story ? { story: x.story } : undefined, frames: [x.from ?? 0, x.to ?? -1] as [number, number], ...(n === d.steps.length - 1 ? { offer: ['story'] } : {}) })),
})

export const visualizations: Visualization[] = [watchToCloud, ...devicePlans.map(fromPlan), phoneModel, watchModel, smartHomeNetwork]
