import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'ryzen-7-6800h',
  intro: [
    ...simply('This is the processor of many gaming and work laptops from 2022. AMD publishes a detailed table about it, so you can check nearly everything you have learned about processors against a real one.'),
    ...technically('A monolithic mobile chip with eight Zen 3+ cores and an RDNA 2 graphics unit. The published figures allow useful conclusions about cache per core, memory bandwidth and thermal limits.'),
  ],
  facts: [
    { title: 'Processor', list: [
      { name: 'Cores and threads', value: '8 cores, 16 threads', evidence: 'verified', source: 1 },
      { name: 'Architecture', value: 'Zen 3+', evidence: 'verified', source: 1 },
      { name: 'Clock', value: '3.2 GHz base, up to 4.7 GHz boost', evidence: 'verified', source: 1, note: 'The boost figure is a maximum for one core under good conditions, not a promise.' },
      { name: 'Cache', value: '512 KB level 1, 4 MB level 2, 16 MB level 3', evidence: 'verified', source: 1, note: '4 MB for 8 cores means 512 KB of level 2 for each.' },
      { name: 'Process', value: '6 nm at TSMC', evidence: 'verified', source: 1, note: 'The name of a manufacturing generation. No part of a transistor measures exactly 6 nm.' },
      { name: 'Chip area', value: '210 mm²', evidence: 'verified', source: 1 },
    ] },
    { title: 'Heat and power', list: [
      { name: 'Default power', value: '45 W', evidence: 'verified', source: 1 },
      { name: 'Highest temperature', value: '95 °C', evidence: 'verified', source: 1 },
      { name: 'Range a laptop maker may set', value: 'No range given in the table', evidence: 'unknown', note: 'Other websites name one. It was not found in AMD’s own table.' },
      { name: 'Power in your laptop', value: 'Set by its maker', evidence: 'principle', note: 'Two laptops with this same chip can differ clearly in long tasks.' },
    ] },
    { title: 'Memory and connections', list: [
      { name: 'Memory', value: 'DDR5-4800 or LPDDR5-6400, 2 channels, up to 64 GB', evidence: 'verified', source: 1 },
      { name: 'PCI Express', value: 'Version 4.0, 20 lanes, 16 of them usable', evidence: 'verified', source: 1 },
      { name: 'USB4', value: 'Possible, if the laptop maker enables it', evidence: 'claim', source: 2, note: 'In the press release, with a footnote. The specification table does not list it.' },
    ] },
    { title: 'Graphics', list: [
      { name: 'Built-in graphics', value: 'Radeon 680M, 12 cores, 2,200 MHz', evidence: 'verified', source: 1 },
      { name: 'Architecture', value: 'RDNA 2', evidence: 'verified', source: 2 },
      { name: 'Speed against the generation before', value: 'Up to twice as fast', evidence: 'claim', source: 2, note: 'AMD’s own comparison, for the whole series.' },
    ] },
    { title: 'Security', list: [
      { name: 'Microsoft Pluton', value: 'Built into the Ryzen 6000 series', evidence: 'claim', source: 2, note: 'Whether it is switched on is up to the laptop maker.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'How a chip of this kind is usually arranged in a laptop. The blocks inside are named by AMD. The parts around them depend on the laptop.', drawing: {
    label: 'A laptop processor with cores, cache, graphics and memory controller, and the parts around it.',
    nodes: { cores: ['8 CPU cores', 0, 0, 'logic'], l3: ['16 MB level 3 cache', 1, 0, 'logic'], gpu: ['Radeon 680M', 2, 0, 'logic'], mem: ['Memory controller', 1, 1, 'logic'], pcie: ['PCI Express 4.0', 2, 1, 'connection'], power: ['Power control', 0, 1, 'matter'], ram: ['Two memory channels', 1, 2, 'logic'], dgpu: ['Separate graphics, if fitted', 2, 2, 'logic'], ssd: ['SSD', 3, 1, 'logic'], cooler: ['Heat pipes and fan', 0, 2, 'matter'] },
    links: ['cores<>l3', 'l3<>mem', 'gpu<>mem', 'mem<>ram', 'pcie<>dgpu', 'pcie<>ssd', 'power>cores', 'cooler<>power'],
    frames: [{ name: 'One chip', from: [0, 0], to: [2, 1] }],
  } },
  lessons: [
    { title: 'What 45 watts really decide', blocks: [
      ...simply('45 W is not what the chip always uses. It is what the cooling should be able to carry away for hours. For some seconds the chip takes much more. A thicker laptop can keep that up for longer, and that is why the same processor feels different in different cases.'),
      ...technically('Dynamic power goes with C·V²·f, and voltage has to rise with frequency. Going from 3.2 to 4.7 GHz is 47% more clock, but far more than 47% more power. With all eight cores busy, the sustained clock lies between the two, wherever the power limit puts it.'),
    ] },
    { title: 'Why the graphics want fast memory', blocks: [
      'The built-in graphics have no memory of their own. They share the RAM with the processor, so the speed of the RAM becomes their speed.',
      { type: 'formula', tex: 'B = 2 \\times 8 \\times f', inputs: [{ symbol: 'f', name: 'Transfers per second', unit: 'T/s', min: 3.2e9, max: 6.4e9, value: 4.8e9, step: 4e8 }], result: { symbol: 'B', name: 'Bandwidth of two channels', unit: 'B/s', of: ({ f }) => 2 * 8 * f }, say: ({ f }) => (f >= 6.2e9 ? 'With LPDDR5-6400, soldered: a third more than DDR5-4800. Games on the built-in graphics feel it.' : f >= 4.7e9 ? 'With DDR5-4800 modules in both slots. With only one module it would be half.' : 'What the generation before had with DDR4-3200, about.') },
    ] },
    { title: 'Try it on your own laptop', blocks: [{ type: 'concepts', items: [{ name: 'Watch the clock', body: 'Open Task Manager, start something demanding, and look at the speed after 5 seconds and after 5 minutes.' }, { name: 'Count the modules', body: 'Two memory modules are better than one for this chip.' }, { name: 'Clean the fan', body: 'Dust lowers the sustained clock long before anything fails.' }] }] },
  ],
  unknown: [
    { what: 'How your laptop is tuned', why: 'Power limits, fan curves and the thermal paste are decisions of the laptop maker, and are rarely published.' },
    { what: 'The wiring inside the chip', why: 'AMD names the blocks and their sizes. How they are laid out and connected in detail is a trade secret.' },
    { what: 'The motherboard around it', why: 'There is no public schematic for a laptop you buy in a shop. The drawing above is a general one.' },
  ],
  references: [cite('ryzen6800h', 'The complete specification table.'), cite('ryzen6000', 'Architecture of the graphics, USB4, Pluton and AMD’s own comparisons.')],
} satisfies CaseStudy
