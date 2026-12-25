import type { DeviceScenario, ScenarioSummary } from '../types'

/** Seven stories that cross from one device to the next. The text of each is its own file. */
export const scenarios: ScenarioSummary[] = [
  { id: 'smartwatch-day', title: 'How a smartwatch works', question: 'How does a heartbeat end up in a chart?', summary: 'From the skin on your wrist to a graph on another screen, in nine stages.', devices: ['smartwatch', 'smartphone', 'rack-server'], lessons: ['smartwatch-and-smartphone', 'how-sensors-work'], topics: ['smartwatches', 'device-to-cloud', 'bluetooth-communication'] },
  { id: 'connect-to-wifi', title: 'What happens when you connect to Wi-Fi', question: 'Why does Wi-Fi say “connected” when nothing loads?', summary: 'Finding a network, proving you may join, and getting an address. Being on Wi-Fi and being online are two different things.', devices: ['smartphone', 'wifi-router', 'modem'], lessons: ['how-wifi-works', 'connecting-to-the-internet'], topics: ['wifi-communication', 'dhcp', 'dns'] },
  { id: 'open-a-website', title: 'What happens when you open a website', question: 'What happens between Enter and the page?', summary: 'A name becomes an address, a stranger proves who it is, and a server far away puts a page together.', devices: ['laptop', 'wifi-router', 'enterprise-router', 'rack-server'], lessons: ['connecting-to-the-internet'], topics: ['dns', 'tls', 'http-https', 'data-across-internet'] },
  { id: 'smart-home', title: 'How a smart home works', question: 'Who actually turns on the light?', summary: 'A door opens in the dark. Follow the message, then pull out the internet and see what still works.', devices: ['iot-sensor', 'smart-home-hub', 'smart-bulb', 'smart-speaker'], lessons: ['what-is-a-microcontroller', 'how-wifi-works'], topics: ['home-automation', 'smart-home-ecosystems', 'matter'] },
  { id: 'laptop-boot', title: 'How a laptop boots', question: 'What wakes up first?', summary: 'From one button to a login screen, with every stage checking the next.', devices: ['laptop', 'desktop-pc'], lessons: ['how-a-computer-boots'], topics: ['boot-sequence', 'bios-uefi', 'secure-boot'] },
  { id: 'streaming-video', title: 'How a streaming video reaches a smart TV', question: 'Why does the film start blurry and then turn sharp?', summary: 'You press one button. Thousands of small files begin to arrive from a machine near your town.', devices: ['smart-tv', 'streaming-box', 'wifi-router', 'rack-server'], lessons: ['how-wifi-works', 'connecting-to-the-internet'], topics: ['cdn', 'smart-tvs', 'http-https'] },
  { id: 'cloud-service', title: 'How a cloud service works', question: 'What is “the cloud”, when you point at it?', summary: 'One request, many machines. Switch some of them off and see why nobody notices.', devices: ['rack-server', 'storage-array', 'data-centre-rack', 'smartphone'], lessons: ['connecting-to-the-internet'], topics: ['cloud-architecture', 'high-availability', 'distributed-systems'] },
]
const byId = new Map(scenarios.map((x) => [x.id, x]))
export const getScenario = (id: string) => byId.get(id)
export const scenariosWith = (device: string) => scenarios.filter((x) => x.devices.includes(device))

const files = import.meta.glob<DeviceScenario>(['./*.ts', '!./index.ts'], { import: 'default' })
export const scenarioIds = Object.keys(files).map((path) => path.slice(2, -3))
export const loadScenario = async (id: string): Promise<DeviceScenario | undefined> => files[`./${id}.ts`]?.()
