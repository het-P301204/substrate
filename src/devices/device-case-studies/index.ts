import type { CaseStudy, CaseSummary } from '../types'

/** Real products as examples. Every fact says how it is known. */
export const caseStudies: CaseSummary[] = [
  { id: 'ryzen-7-6800h', name: 'AMD Ryzen 7 6800H', device: 'laptop', question: 'What does “45 W” really decide?', summary: 'A laptop processor whose maker publishes most of what matters. See how cores, caches and heat fit together.' },
  { id: 'rtx-3050', name: 'NVIDIA GeForce RTX 3050', device: 'desktop-pc', question: 'How can one name mean several different things?', summary: 'The same three letters and four digits cover several cards and laptop parts. The tables show how far apart they are.' },
  { id: 'iphone-15', name: 'iPhone 15', device: 'smartphone', question: 'What does a maker leave out?', summary: 'Cameras and radios are described in detail. Memory, battery capacity and clock speed are not mentioned at all.' },
  { id: 'infinix-32', name: 'Infinix 32-inch smart TV', device: 'smart-tv', question: 'What can you learn from a budget TV’s label?', summary: 'Several models share one size, and little is published about any of them. A lesson in reading carefully.' },
  { id: 'esp32-devices', name: 'ESP32-based smart devices', device: 'iot-sensor', question: 'What is inside so many smart gadgets?', summary: 'A chip with a thick public datasheet. Nearly everything about it can be checked.' },
  { id: 'raspberry-pi-5', name: 'Raspberry Pi 5', device: 'single-board-computer', question: 'What does a computer look like with nothing hidden?', summary: 'A small computer whose maker documents even how it starts.' },
]
const byId = new Map(caseStudies.map((x) => [x.id, x]))
export const getCase = (id: string) => byId.get(id)
export const casesOf = (device: string) => caseStudies.filter((x) => x.device === device)

const files = import.meta.glob<CaseStudy>(['./*.ts', '!./index.ts'], { import: 'default' })
export const caseIds = Object.keys(files).map((path) => path.slice(2, -3))
export const loadCase = async (id: string): Promise<CaseStudy | undefined> => files[`./${id}.ts`]?.()
