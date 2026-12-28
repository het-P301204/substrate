import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'rtx-3050',
  intro: [
    ...simply('A graphics card has a name and a number, and most people compare only the number. This one shows why that is not enough: under the name RTX 3050 there are at least three quite different products.'),
    ...technically('NVIDIA’s product pages and its Ampere whitepaper make it possible to calculate what differs: units, clock, memory bus and power budget. Which chip sits under which cooler is not stated on those pages.'),
  ],
  facts: [
    { title: 'Desktop card with 8 GB', list: [
      { name: 'CUDA cores', value: '2,560', evidence: 'verified', source: 1 }, { name: 'Clock', value: '1.55 GHz base, 1.78 GHz boost', evidence: 'verified', source: 1 },
      { name: 'Memory', value: '8 GB GDDR6, 128 bits wide', evidence: 'verified', source: 1 }, { name: 'Power', value: '130 W, with one 8-pin plug', evidence: 'verified', source: 1 },
      { name: 'Version sold only to PC makers', value: '2,304 cores, 1.51 GHz base, 1.76 GHz boost', evidence: 'verified', source: 1, note: 'It stands in a footnote. The card in a finished PC may be this one.' },
    ] },
    { title: 'Desktop card with 6 GB', list: [
      { name: 'CUDA cores', value: '2,304', evidence: 'verified', source: 1 }, { name: 'Clock', value: '1.04 GHz base, 1.47 GHz boost', evidence: 'verified', source: 1 },
      { name: 'Memory', value: '6 GB GDDR6, 96 bits wide', evidence: 'verified', source: 1 }, { name: 'Power', value: '70 W, with no extra plug', evidence: 'verified', source: 1, note: 'The slot itself can deliver 75 W. That is why it fits into almost any PC.' },
    ] },
    { title: 'Laptop version', list: [
      { name: 'CUDA cores', value: '2,048 to 2,560', evidence: 'verified', source: 2 }, { name: 'Boost clock', value: '990 to 1,740 MHz', evidence: 'verified', source: 2, note: 'Depends on the laptop. The upper end is 76% faster than the lower one.' },
      { name: 'Memory', value: '4 or 6 GB GDDR6, 64 to 128 bits wide', evidence: 'verified', source: 2 }, { name: 'Power', value: '35 to 80 W', evidence: 'verified', source: 2 },
    ] },
    { title: 'Common to all', list: [
      { name: 'Architecture', value: 'Ampere, with second-generation RT cores and third-generation Tensor cores', evidence: 'verified', source: 1 },
      { name: 'Video circuits', value: 'Encoder of the seventh generation, decoder of the fifth', evidence: 'verified', source: 1 },
      { name: 'Highest temperature, desktop', value: '93 °C', evidence: 'verified', source: 1 },
      { name: 'Building block (SM)', value: '128 CUDA cores, 4 Tensor cores, 1 RT core, 4 texture units, 128 KB of shared memory', evidence: 'verified', source: 3, note: 'Described for the larger chip of the same family, and labelled as valid for GA10x.' },
      { name: 'Number of building blocks', value: '20 in the 8 GB card, 18 in the 6 GB card', evidence: 'principle', note: 'Calculated: cores divided by 128.' },
      { name: 'Which chip is inside', value: 'Not named on the product pages', evidence: 'unknown', note: 'Databases on the internet name one for each version. That could not be confirmed with NVIDIA’s own pages.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'How an Ampere graphics processor is organised. The number of blocks varies between versions.', drawing: {
    label: 'A graphics card: PCI Express, scheduler, streaming multiprocessors, cache and memory.',
    nodes: { pcie: ['PCI Express 4.0', 0, 0, 'connection'], sched: ['Scheduler', 1, 0, 'logic'], sm1: ['SM: 128 cores', 2, 0, 'logic'], sm2: ['SM: 128 cores', 3, 0, 'logic'], video: ['Video circuits', 0, 1, 'logic'], display: ['Display output', 0, 2, 'machines'], cache: ['Level 2 cache', 2, 1, 'logic'], more: ['… 14 or more others', 3, 1, 'logic'], mem: ['Memory controllers', 2, 2, 'logic'], gddr: ['GDDR6 chips', 3, 2, 'matter'] },
    links: ['pcie>sched', 'sched>sm1', 'sm1<>cache', 'sm2<>cache', 'more<>cache', 'cache<>mem', 'mem<>gddr', 'pcie<>video', 'video>display'],
  } },
  lessons: [
    { title: 'Working out its strength', blocks: [
      'Each core can multiply and add in one step, which counts as two operations. Cores times clock times two gives the greatest number of sums a second.',
      { type: 'formula', tex: 'R = 2 \\times N \\times f', inputs: [{ symbol: 'N', name: 'CUDA cores', unit: '', min: 2048, max: 2560, value: 2560, step: 128 }, { symbol: 'f', name: 'Boost clock', unit: 'Hz', min: 9.9e8, max: 1.78e9, value: 1.78e9, step: 1e7 }], result: { symbol: 'R', name: 'Operations per second, at best', unit: 'FLOP/s', of: ({ N, f }) => 2 * N * f }, say: (_, R) => (R > 8.5e12 ? 'About 9 trillion: the 8 GB desktop card.' : R > 6.4e12 ? 'About the 6 GB desktop card, or a well-cooled laptop.' : 'A laptop with less power. The same name, and as little as half the strength.') },
      ...technically('Real programs reach only part of this. Memory bandwidth, branching and waiting for data are the usual limits. For games, memory size also decides whether textures fit.'),
    ] },
    { title: 'The width of the road', blocks: [
      ...simply('128 bits against 96 bits: the smaller card’s road to memory has a quarter fewer lanes. In high resolutions that is often more noticeable than the missing cores.'),
      ...technically('Bandwidth is bus width divided by eight, times the data rate of the memory. The two product pages state the width. The data rate for each version was not checked here, so no figure is given.'),
      { type: 'compare', id: 'cpu-gpu' },
    ] },
    { title: 'What to look for when you buy', blocks: [{ type: 'concepts', items: [{ name: 'In a laptop', body: 'Ask for the power in watts. The name alone says little.' }, { name: 'In a desktop', body: '6 or 8 GB are not just different amounts of memory. They are different cards.' }, { name: 'For learning', body: 'Any of them runs CUDA, and small neural networks train well with 6 to 8 GB.' }] }] },
  ],
  unknown: [
    { what: 'The chip under the cooler', why: 'NVIDIA’s product pages name cores, clock and memory, but no chip. Different versions may use different ones.' },
    { what: 'The setting in a particular laptop', why: 'Makers choose power and clock within the range. Some state it in small print, others not at all.' },
    { what: 'The scheduler’s inner rules', why: 'How work is shared out among the units is described only in outline.' },
  ],
  references: [cite('rtx3050', 'Desktop cards with 8 and 6 GB.'), cite('rtx30Laptops', 'Ranges for the laptop version.'), cite('ampere', 'What one building block contains.')],
} satisfies CaseStudy
