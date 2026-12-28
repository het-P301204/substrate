import type { CaseStudy, CaseSummary } from '../types'

/** Real products as examples. Every fact says how it is known. */
export const caseStudies: CaseSummary[] = [
  { id: 'ryzen-7-6800h', name: 'AMD Ryzen 7 6800H', device: 'laptop', question: 'What does “45 W” really decide?', summary: 'A laptop processor whose maker publishes most of what matters. See how cores, caches and heat fit together.' },
  { id: 'rtx-3050', name: 'NVIDIA GeForce RTX 3050', device: 'desktop-pc', question: 'How can one name mean several different things?', summary: 'The same three letters and four digits cover several cards and laptop parts. The tables show how far apart they are.' },
  { id: 'iphone-15', name: 'iPhone 15', device: 'smartphone', question: 'What does a maker leave out?', summary: 'Cameras and radios are described in detail. Memory, battery capacity and clock speed are not mentioned at all.' },
  { id: 'infinix-32', name: 'Infinix 32-inch smart TV', device: 'smart-tv', question: 'What can you learn from a budget TV’s label?', summary: 'Several models share one size, and little is published about any of them. A lesson in reading carefully.' },
  { id: 'esp32-devices', name: 'ESP32-based smart devices', device: 'iot-sensor', question: 'What is inside so many smart gadgets?', summary: 'A chip with a thick public datasheet. Nearly everything about it can be checked.' },
  { id: 'raspberry-pi-5', name: 'Raspberry Pi 5', device: 'single-board-computer', question: 'What does a computer look like with nothing hidden?', summary: 'A small computer whose maker documents even how it starts.' },
  { id: 'ryzen-family', name: 'AMD Ryzen processors', device: 'desktop-pc', question: 'Why is one processor made of several chips?', summary: 'From Zen to its successors: what AMD publishes about cores, chiplets and caches, and what the names mean.' },
  { id: 'intel-core', name: 'Intel Core processors', device: 'laptop', question: 'Why put two kinds of core into one processor?', summary: 'Performance cores, efficient cores and a hardware guide for the scheduler, from Intel’s own documents.' },
  { id: 'arm-cortex', name: 'Arm Cortex processors', device: 'smartphone', question: 'How can one company be in nearly every phone without making a chip?', summary: 'Three letters, three purposes: Cortex-A, Cortex-R and Cortex-M, and what a licence buys.' },
  { id: 'risc-v-processors', name: 'RISC-V processors', device: 'iot-sensor', question: 'What does “open” mean for a processor?', summary: 'A free specification, open and closed designs behind it, and chips you can buy.' },
  { id: 'nvidia-gpus', name: 'NVIDIA graphics processors', device: 'desktop-pc', question: 'How do you keep thousands of threads busy?', summary: 'Clusters, streaming multiprocessors and warps, as the maker’s white papers describe them.' },
  { id: 'apple-silicon', name: 'Apple silicon', device: 'laptop', question: 'What changes when processor and graphics share one memory?', summary: 'Two kinds of core, unified memory and special units: what Apple says, and where it stops.' },
  { id: 'linux-system', name: 'A Linux system', device: 'rack-server', question: 'Who makes a system that nobody owns?', summary: 'Kernel, libraries, services and packages: how a distribution is put together from parts that are all public.' },
  { id: 'windows-system', name: 'A Windows system', device: 'desktop-pc', question: 'How does a system from 1993 run on today’s processors?', summary: 'The documented structure of Windows, its layers, and what it carries along for old programs.' },
  { id: 'android-device', name: 'An Android device', device: 'smartphone', question: 'How does one system run on thousands of different phones?', summary: 'What comes from the open source project, what from the maker of the chip, and where the line runs.' },
  { id: 'ios-device', name: 'An iOS device', device: 'smartphone', question: 'What can you know about a system that is closed?', summary: 'Apple’s security guide, its open kernel source and its documentation for developers, read side by side.' },
  { id: 'rog-strix-g15', name: 'ASUS ROG Strix G15', device: 'laptop', question: 'How does one laptop speak three networks?', summary: 'A name that covers many models. What ASUS publishes about its network parts, and what your own machine can tell you.' },
  { id: 'home-wifi-router', name: 'A home Wi-Fi router', device: 'wifi-router', question: 'What is inside a box that never sleeps?', summary: 'Not one product, but what nearly all of them share, shown with an open system that anyone can read.' },
  { id: 'isp-connection', name: 'A connection from an internet provider', device: 'modem', question: 'What do you really get for your monthly fee?', summary: 'Fibre, cable or mobile: the line, the shared part, the address, and what a contract does not say.' },
  { id: 'cloud-application', name: 'An application in the cloud', device: 'rack-server', question: 'Where does it run, if nobody can point at it?', summary: 'A small application in a rented network, described with what the providers publish, and with what they do not.' },
]
const byId = new Map(caseStudies.map((x) => [x.id, x]))
export const getCase = (id: string) => byId.get(id)
export const casesOf = (device: string) => caseStudies.filter((x) => x.device === device)

const files = import.meta.glob<CaseStudy>(['./*.ts', '!./index.ts'], { import: 'default' })
export const caseIds = Object.keys(files).map((path) => path.slice(2, -3))
export const loadCase = async (id: string): Promise<CaseStudy | undefined> => files[`./${id}.ts`]?.()
