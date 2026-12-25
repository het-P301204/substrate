import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'ryzen-family',
  intro: [
    ...simply('Since 2017, AMD has sold its desktop processors under the name Ryzen. Open one of the large ones, and you find not one chip but three under the same lid. AMD publishes detailed tables for each model, so the family is a good place to see how a processor grows up.'),
    ...technically('Five generations of the Zen core on the desktop, from 14 to 4 nm. From the published tables you can read how AMD separates cores from input and output, how the level 3 cache follows the number of core chips, and where stacked cache comes in.'),
  ],
  facts: [
    { title: 'Five generations on the desktop', list: [
      { name: 'Ryzen 1000', value: 'Zen, 14 nm', evidence: 'verified', source: 1, note: 'The first Ryzen, in 2017.' },
      { name: 'Ryzen 3000', value: 'Zen 2, 7 nm', evidence: 'verified', source: 1 },
      { name: 'Ryzen 5000', value: 'Zen 3, 7 nm', evidence: 'verified', source: 1 },
      { name: 'Ryzen 7000 and 8000', value: 'Zen 4, 5 or 4 nm', evidence: 'verified', source: 1 },
      { name: 'Ryzen 9000', value: 'Zen 5, 4 nm', evidence: 'verified', source: 1 },
      { name: 'Zen 6', value: 'In AMD’s table for servers (EPYC 9006, 2 nm), but not yet for the desktop', evidence: 'verified', source: 1, note: 'As the table stood in December 2026.' },
    ] },
    { title: 'Work done in each clock cycle', list: [
      { name: 'Zen 2 against the generation before', value: 'About 15% more', evidence: 'claim', source: 1 },
      { name: 'Zen 3 against Zen 2', value: 'About 19% more', evidence: 'claim', source: 1 },
      { name: 'Zen 4 against Zen 3', value: 'About 13% more', evidence: 'claim', source: 1 },
      { name: 'Zen 5 against Zen 4', value: 'About 16% more', evidence: 'claim', source: 1, note: 'Each figure is an average over programs that AMD chose. Yours may gain more, or nothing.' },
    ] },
    { title: 'Ryzen 9 9950X: three chips under one lid', list: [
      { name: 'Cores and threads', value: '16 cores, 32 threads', evidence: 'verified', source: 2 },
      { name: 'Chips in the package', value: '3', evidence: 'verified', source: 2 },
      { name: 'Made in', value: 'Cores in 4 nm, the chip for input and output in 6 nm, both at TSMC', evidence: 'verified', source: 2 },
      { name: 'Cache', value: '16 MB level 2, 64 MB level 3', evidence: 'verified', source: 2 },
      { name: 'Clock', value: '4.3 GHz base, up to 5.7 GHz boost', evidence: 'verified', source: 2, note: 'The boost is the highest clock of a single core under a short load.' },
      { name: 'Default power', value: '170 W', evidence: 'verified', source: 2 },
    ] },
    { title: 'The same bricks, other buildings', list: [
      { name: 'Ryzen 7 9700X', value: '8 cores, 32 MB level 3, 2 chips in the package, 65 W', evidence: 'verified', source: 3, note: 'One chip with cores instead of two. The other one is for input and output.' },
      { name: 'Ryzen 7 9800X3D', value: '8 cores, 96 MB level 3, 120 W', evidence: 'verified', source: 4 },
      { name: 'Where the extra cache sits', value: 'On a separate piece of silicon of 64 MB, beneath the cores', evidence: 'claim', source: 5, note: 'In the first generation it lay on top, and kept the heat in.' },
      { name: 'Ryzen AI 9 HX 370, for laptops', value: '4 Zen 5 and 8 Zen 5c cores, 24 MB level 3, all on 1 chip, 15 to 54 W', evidence: 'verified', source: 6, note: 'The table gives 3.3 GHz as the highest clock of the Zen 5c cores, and 5.1 GHz for the others.' },
    ] },
    { title: 'What the names say', list: [
      { name: 'Ryzen 3, 5, 7, 9', value: 'Rising classes within one generation', evidence: 'principle', note: 'A new Ryzen 5 can beat an old Ryzen 7.' },
      { name: 'First digit on the desktop', value: 'The series. It tells the generation only with a table beside it', evidence: 'verified', source: 1, note: '7000 and 8000 are both Zen 4.' },
      { name: 'Laptops from 2023', value: 'The first digit was the year, and the third one the generation of the core', evidence: 'claim', source: 7, note: 'So two laptops of the 7000 series could hold cores that were years apart. The newer “Ryzen AI” names work differently again.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The arrangement that follows from AMD’s table for the Ryzen 9 9950X: two chips with cores, one for everything else. How the links between them are laid out in detail is not in the table.', drawing: {
    label: 'Two chips with eight cores and 32 megabytes of cache each, joined to a third chip that connects memory, graphics card, drives and the chipset.',
    nodes: { ccd1: ['8 cores, 32 MB level 3', 0, 0, 'logic'], ccd2: ['8 cores, 32 MB level 3', 0, 1, 'logic'], iod: ['Input and output chip', 1, 1, 'connection'], ram: ['DDR5 memory', 2, 0, 'logic'], gpu: ['Graphics card', 2, 1, 'machines'], ssd: ['SSD', 2, 2, 'logic'], chipset: ['Chipset on the board', 1, 2, 'connection'], usb: ['USB, SATA, network', 0, 2, 'machines'] },
    links: ['ccd1<>iod', 'ccd2<>iod', 'iod<>ram', 'iod<>gpu: PCI Express', 'iod<>ssd', 'iod<>chipset', 'chipset<>usb'],
    frames: [{ name: 'Under one lid', from: [0, 0], to: [1, 1] }],
  } },
  lessons: [
    { title: 'Why several small chips instead of a large one', blocks: [
      ...simply('Imagine baking biscuits on a tray with a few grains of sand on it. Large biscuits nearly always catch one. Small ones are mostly clean. Chips are made on discs of silicon in the same way, and one grain of dust can ruin a whole chip. Two small ones are cheaper than one large one, although they have to be joined afterwards.'),
      ...technically('With D defects per area and a chip of area A, the share of good chips falls roughly as e to the power of −A·D. The parts that profit little from a finer process, such as drivers for memory and PCI Express, can stay in an older and cheaper one. That is why the 9950X mixes 4 and 6 nm.'),
      { type: 'formula', tex: 'Y = e^{-A \\times D}', inputs: [{ symbol: 'A', name: 'Area of one chip', unit: 'cm²', min: 0.3, max: 8, value: 0.7, step: 0.1 }, { symbol: 'D', name: 'Defects in each square centimetre', unit: '/cm²', min: 0.02, max: 0.5, value: 0.1, step: 0.01 }], result: { symbol: 'Y', name: 'Share of good chips, in percent', unit: '', of: ({ A, D }) => 100 * Math.exp(-A * D) }, say: (_, y) => (y > 90 ? 'Almost every chip can be sold. Small chips pay off.' : y > 60 ? 'A good part is lost. Makers often sell chips with a broken core as a smaller model.' : 'More than a third is waste. Splitting the design would help a great deal.') },
      'The figures are examples. Neither AMD nor TSMC publishes how many defects there are.',
    ] },
    { title: 'What a mountain of cache is good for', blocks: [
      ...simply('The 9800X3D has three times the level 3 cache of the 9700X, and the same number of cores. Some games run clearly faster on it, because they look up many scattered things. Rendering a film hardly notices.'),
      ...technically('Extra level 3 cache helps when the data a program touches repeatedly fits into 96 MB but not into 32. If it already fitted, or never will, nothing changes. The older arrangement with cache above the cores limited the clock because of heat. AMD says that is why it moved the cache below.'),
      { type: 'examples', items: [{ title: 'See a cache at work', body: 'Choose a pattern of reads, and count what has to come from memory.', to: '/visualizations/memory-hierarchy' }, { title: 'How caches work', body: 'Lines, sets, hits and misses.', to: '/learn/how-caches-work' }] },
    ] },
    { title: 'Check it on your own computer', blocks: [{ type: 'concepts', items: [
      { name: 'Find the generation', body: 'Read the full model name in the system settings, open AMD’s page for that model, and look for “Processor Architecture”. Do not trust the first digit alone.' },
      { name: 'Count the chips', body: 'The line “Package Die Count” on the same page says how many pieces of silicon are under the lid.' },
      { name: 'Share the level 3 cache out', body: 'Divide it by the cores. The 9950X and the 9700X both have 4 MB for each core. The 9800X3D has 12.' },
    ] }] },
  ],
  unknown: [
    { what: 'What the links between the chips cost in time', why: 'AMD’s product tables do not give the delay between cores on different chips. Reviewers measure it, and their numbers differ with the memory and the settings.' },
    { what: 'How many chips are good', why: 'The share of working chips is one of the best kept figures of the whole industry.' },
    { what: 'Which core in your processor is weak', why: 'A model with 6 cores can come from a chip with 8. Which ones were switched off, and why, is not told.' },
  ],
  references: [cite('amdZen', 'Generations, manufacturing processes and AMD’s own comparisons.'), cite('ryzen9950x', 'The complete table for this model.'), cite('ryzen9700x', 'The same family with one chip of cores.'), cite('ryzen9800x3d', 'The model with stacked cache.'), cite('amdVcache', 'Where the additional cache sits, and why it was moved.'), cite('ryzenAi370', 'Two kinds of Zen 5 cores on one chip.'), cite('ryzenNames', 'AMD’s naming of laptop processors from 2023, as reported at its announcement.')],
} satisfies CaseStudy
