import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'intel-core',
  intro: [
    ...simply('For decades, all cores in a PC processor were alike. Since the 12th generation of Intel Core, most models mix two kinds: a few large ones for speed and more small ones for everything that can wait. The hard part is not building them. It is deciding who works where.'),
    ...technically('Intel publishes datasheets for its processor lines, with the caches of both kinds of core and a description of the hardware that advises the scheduler. Linux documents the other side: what an operating system receives from that hardware, and what it does with it.'),
  ],
  facts: [
    { title: 'Core Ultra 200S, a desktop line', list: [
      { name: 'Cores', value: 'Up to 8 performance cores and 16 efficient cores', evidence: 'verified', source: 1 },
      { name: 'Base power', value: '35, 65 or 125 W', evidence: 'verified', source: 1 },
      { name: 'Building style', value: '“Disaggregated”: several pieces of silicon in one package', evidence: 'verified', source: 1, note: 'Intel calls the pieces tiles. The one with the cores is the compute tile.' },
      { name: 'Its companion', value: 'A second chip on the board for slower connections', evidence: 'verified', source: 1, note: 'What most people call the chipset.' },
    ] },
    { title: 'Two kinds of core, measured in cache', list: [
      { name: 'Performance core, nearest data', value: '48 KB, and 192 KB behind it', evidence: 'verified', source: 2, note: 'Intel calls the smallest one level 0.' },
      { name: 'Performance core, level 2', value: '3 MB for each core', evidence: 'verified', source: 2 },
      { name: 'Efficient core, level 1 for data', value: '32 KB', evidence: 'verified', source: 2 },
      { name: 'Efficient core, level 2', value: '4 MB, shared by four cores', evidence: 'verified', source: 2 },
      { name: 'Level 3', value: 'Up to 3 MB for each performance core and for each group of four efficient cores, open to all', evidence: 'verified', source: 2 },
    ] },
    { title: 'Who decides where a program runs', list: [
      { name: 'Thread Director', value: 'Hardware that watches the instructions of each thread and the state of each core, and tells the operating system', evidence: 'claim', source: 3, note: 'Intel says it uses machine learning. How it was trained is not described.' },
      { name: 'What Linux receives', value: 'Two numbers from 0 to 255 for each processor: speed and thrift', evidence: 'verified', source: 4, note: 'They can change every few tens of milliseconds, for example when the chip gets hot.' },
      { name: 'Who has the last word', value: 'The scheduler of the operating system', evidence: 'verified', source: 4, note: 'The hardware gives advice, not orders.' },
      { name: 'Its effect in your programs', value: 'Depends on the system, the load and the energy settings', evidence: 'principle' },
    ] },
    { title: 'How it began: the 12th generation', list: [
      { name: 'Cores', value: 'Performance cores of the Golden Cove design, efficient cores of the Gracemont design', evidence: 'verified', source: 5 },
      { name: 'What was lost', value: 'The instructions for very wide sums, AVX-512, are switched off', evidence: 'verified', source: 5, note: 'The efficient cores do not have them. A program that moved between cores in the middle of its work would have crashed.' },
      { name: 'Best case of the large core', value: 'Six instructions in every clock cycle', evidence: 'verified', source: 5, note: 'Measured by an independent author, not taken from advertising.' },
    ] },
    { title: 'Core Ultra Series 3, for laptops', list: [
      { name: 'Cores', value: 'Up to 16, of three kinds: performance, efficient, and efficient at low power', evidence: 'verified', source: 6 },
      { name: 'Neural processor', value: 'Up to 50 trillion operations a second', evidence: 'claim', source: 6 },
      { name: 'Names', value: 'X9, 9, X7, 7 and so on, then a number, then a letter such as H', evidence: 'verified', source: 6, note: 'The letter tells more about a laptop than the number: it stands for the power class.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The compute tile as the datasheet describes it, reduced to two performance cores and one group of efficient ones. The exact layout on the silicon is not shown there.', drawing: {
    label: 'Two performance cores with their own level 2 cache and four efficient cores that share one, all joined to a level 3 cache, with a hardware adviser that reports to the operating system.',
    nodes: { p1: ['Performance core, 3 MB level 2', 0, 0, 'logic'], p2: ['Performance core, 3 MB level 2', 0, 1, 'logic'], e: ['4 efficient cores, 4 MB level 2', 0, 2, 'logic'], l3: ['Level 3 cache', 1, 1, 'logic'], mem: ['Memory and other tiles', 2, 1, 'connection'], td: ['Thread Director', 1, 2, 'code'], os: ['Scheduler', 2, 2, 'code'] },
    links: ['p1<>l3', 'p2<>l3', 'e<>l3', 'l3<>mem', 'e>td: what runs where', 'td>os: advice'],
    frames: [{ name: 'Compute tile', from: [0, 0], to: [1, 2] }],
  } },
  lessons: [
    { title: 'Why not simply eight more large cores?', blocks: [
      ...simply('A large core is a sprinter. It needs a lot of room and a lot of energy for the last bit of speed. For work that can be split into many equal pieces, a group of runners is better. So the chip has both: sprinters for the one thing you are waiting for, and runners for the rest.'),
      ...technically('In this datasheet, one performance core and one group of four efficient cores are each given 3 MB of level 3 cache. That says something about their size and their needs. How much a mixed chip gains depends on the share of the work that can be spread.'),
      { type: 'formula', tex: 'S = \\frac{1}{(1-p) + \\frac{p}{P + r \\times E}}', inputs: [{ symbol: 'p', name: 'Share of the work that can be spread', unit: '', min: 0, max: 1, value: 0.9, step: 0.05 }, { symbol: 'P', name: 'Performance cores', unit: '', min: 1, max: 8, value: 8, step: 1 }, { symbol: 'E', name: 'Efficient cores', unit: '', min: 0, max: 16, value: 16, step: 4 }, { symbol: 'r', name: 'Speed of an efficient core, compared with a large one', unit: '', min: 0.3, max: 0.9, value: 0.6, step: 0.05 }], result: { symbol: 'S', name: 'Times faster than one large core', unit: '', of: ({ p, P, E, r }) => 1 / (1 - p + p / (P + r * E)) }, say: ({ p }, s) => (p < 0.5 ? 'Most of the work cannot be spread. One fast core decides, and all others wait.' : s > 10 ? 'Nearly everything runs side by side. Here the small cores earn their place.' : 'The part that cannot be spread already sets the limit. More cores of any kind would bring little.') },
      'The relative speed is a setting to play with. It is different for every program, and Intel’s datasheet does not name one.',
    ] },
    { title: 'The scheduler has to know', blocks: [
      ...simply('If the system believes that all cores are equal, it may put your game on a small one and a virus scan on a large one. So the processor tells it what each core can do right now, and the system decides.'),
      ...technically('Without simultaneous multithreading, Linux can work with the capacity of each core: a task goes to a small core as long as it has room to spare. With multithreading the capacity of a half-used core is hard to state, so the scheduler simply prefers the faster ones. The kernel’s documentation says that this costs energy in video playback, for example.'),
      { type: 'examples', items: [{ title: 'Who runs next?', body: 'Scheduling rules, side by side.', to: '/learn/cpu-scheduling' }, { title: 'Arm’s answer', body: 'Phones mixed large and small cores years earlier.', to: '/how-things-work/case-studies/arm-cortex' }] },
    ] },
    { title: 'Check it on your own computer', blocks: [{ type: 'concepts', items: [
      { name: 'Count both kinds', body: 'Task Manager in Windows shows the number of cores and of logical processors. If there are fewer than two logical processors for each core, not all cores run two threads, or none does.' },
      { name: 'Watch the work move', body: 'Set the processor graph to show logical processors. Start one demanding program, then many, and see which ones fill first.' },
      { name: 'Read the letter', body: 'H, HX, U or V behind the number of a laptop processor says more about heat and battery than the big number in front of it.' },
    ] }] },
  ],
  unknown: [
    { what: 'How Thread Director judges a thread', why: 'Intel describes its purpose and its output. The rules inside are not public.' },
    { what: 'How fast an efficient core is, compared with a large one', why: 'There is no single number, and the datasheet does not give one. It depends on the program and on the clock.' },
    { what: 'How your computer was tuned', why: 'Makers of boards and laptops set power limits of their own. The datasheet gives the base values.' },
  ],
  references: [cite('coreUltra200', 'Processor lines, core counts, power and the two-chip platform.'), cite('coreUltraCache', 'Every cache of both kinds of core.'), cite('threadDirector', 'What Thread Director does, in Intel’s words.'), cite('kernelHfi', 'What an operating system receives from the hardware.'), cite('agner', 'Independent description and measurements of the 12th generation.'), cite('coreUltra3Guide', 'Models and features of the laptop line.'), cite('kernelPstate', 'How Linux places work on processors with two kinds of core.')],
} satisfies CaseStudy
