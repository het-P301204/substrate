import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'arm-cortex',
  intro: [
    ...simply('Arm does not make chips. It sells descriptions of processors, and others build them into their own chips. That is why you will find an Arm core in a phone, in its charger, in the car outside and in the SSD of the computer beside you, each time with somebody else’s name on the chip.'),
    ...technically('Three profiles of one architecture: A for applications, R for real time, M for microcontrollers. They share a history and a way of thinking, and differ in memory protection, interrupts and instruction sets. A licence can cover a finished core or the right to design one.'),
  ],
  facts: [
    { title: 'Three letters, three purposes', list: [
      { name: 'A, for applications', value: 'Phones, PCs, servers and everything that runs a large operating system', evidence: 'verified', source: 1 },
      { name: 'R, for real time', value: 'Work that must be finished in time, or where a fault is dangerous', evidence: 'verified', source: 2 },
      { name: 'M, for microcontrollers', value: 'Small devices with little energy, and quick, predictable answers', evidence: 'verified', source: 3 },
      { name: 'Memory protection', value: 'R and M usually have a simple protection unit with a few regions. A has full virtual memory', evidence: 'principle', note: 'That is why Linux runs on an A core, and a real-time system on an M core.' },
    ] },
    { title: 'Large and small cores for phones', list: [
      { name: 'Cortex-X925, A725, A520', value: 'Three classes of one generation: fastest, efficient at speed, thriftiest', evidence: 'verified', source: 4 },
      { name: 'Architecture of all three', value: 'Armv9.2', evidence: 'verified', source: 4, note: 'They understand the same instructions, so a program can move from one to another.' },
      { name: 'In one group', value: 'Up to 14 cores with up to 32 MB of shared level 3 cache', evidence: 'verified', source: 5, note: 'With the shared unit of that generation. Hardly any phone uses so much.' },
      { name: 'The newest names', value: 'C1-Ultra, C1-Premium, C1-Pro, C1-Nano', evidence: 'verified', source: 5, note: 'Arm’s newest cores for phones no longer carry the name Cortex.' },
    ] },
    { title: 'Real chips with an M core', list: [
      { name: 'RP2040, on the Raspberry Pi Pico', value: 'Two Cortex-M0+ cores', evidence: 'verified', source: 6 },
      { name: 'STM32F411', value: 'One Cortex-M4 with a unit for fractions', evidence: 'verified', source: 7 },
      { name: 'RP2350', value: 'Two Cortex-M33 cores, or two RISC-V cores in their place', evidence: 'verified', source: 8 },
      { name: 'What the M0+ understands', value: 'The Armv6-M architecture, a small part of Armv7-M', evidence: 'verified', source: 9, note: 'Programs for it also run on the larger M cores of the next architecture.' },
    ] },
    { title: 'What you can buy', list: [
      { name: 'A finished core', value: 'You get the design, and build it into your chip', evidence: 'verified', source: 10 },
      { name: 'Paying later', value: 'With Flexible Access, licence fees fall due when a chip goes into production', evidence: 'verified', source: 10, note: 'More than 70 designs belong to it, among them many Cortex-M.' },
      { name: 'Only the architecture', value: 'You may design a core of your own that understands Arm’s instructions', evidence: 'claim', source: 11, note: 'As reported by the press. Apple is one of the companies that do this.' },
      { name: 'What it costs', value: 'Not in the public pages, except for the entrance to Flexible Access', evidence: 'unknown' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'How a phone chip can be put together from bought and own parts. The names in the upper row are Arm’s, and the rest is typical.', drawing: {
    label: 'A group of large, medium and small cores with a shared cache, joined over a network on the chip to graphics, memory and other blocks, some of them with a small Cortex-M inside.',
    nodes: { big: ['Fast core', 0, 0, 'logic'], mid: ['Medium cores', 1, 0, 'logic'], little: ['Thrifty cores', 2, 0, 'logic'], dsu: ['Shared unit with level 3 cache', 1, 1, 'logic'], net: ['Network on the chip', 1, 2, 'connection'], gpu: ['Graphics, from Arm or others', 0, 2, 'logic'], mem: ['Memory controller', 2, 2, 'logic'], sensor: ['Sensor hub, often a Cortex-M', 1, 3, 'code'] },
    links: ['big<>dsu', 'mid<>dsu', 'little<>dsu', 'dsu<>net', 'gpu<>net', 'net<>mem', 'net<>sensor'],
    frames: [{ name: 'One group of cores', from: [0, 0], to: [2, 1] }],
  } },
  lessons: [
    { title: 'Sprint and sleep, or stroll?', blocks: [
      ...simply('A small core needs longer for the same work, but takes so little power that it can still be the cheaper one. A large core is finished sooner, and then the rest of the chip can go to sleep. Which is better depends on what else has to stay awake.'),
      { type: 'formula', tex: 'E = (P_c + P_r) \\times \\frac{t}{s}', inputs: [{ symbol: 'P_c', name: 'Power of the core', unit: 'W', min: 0.05, max: 5, value: 0.3, step: 0.05 }, { symbol: 'P_r', name: 'Power of everything that has to stay awake with it', unit: 'W', min: 0, max: 2, value: 0.2, step: 0.05 }, { symbol: 't', name: 'Time on a small core', unit: 's', min: 0.1, max: 10, value: 1, step: 0.1 }, { symbol: 's', name: 'Times faster than a small core', unit: '', min: 1, max: 5, value: 1, step: 0.5 }], result: { symbol: 'E', name: 'Energy for the job', unit: 'J', of: ({ P_c, P_r, t, s }) => ((P_c + P_r) * t) / s }, say: ({ P_c, P_r }) => (P_r > P_c ? 'The rest of the chip needs more than the core. Being finished quickly is worth a lot.' : 'The core itself is the largest item. Now try 3 watts at four times the speed, and compare.') },
      ...technically('Arm’s name for the mix is big.LITTLE, and for the later form, with all cores in one group and one shared cache, DynamIQ. The figures in the formula are for trying out. Arm does not publish power for its cores in general, because it depends on the process and the clock that the chip maker chooses.'),
    ] },
    { title: 'Same family, different worlds', blocks: [
      ...simply('A program for a phone does not run on a Cortex-M, although both say Arm. The M cores know only the short form of the instructions, have no virtual memory, and jump into an interrupt by themselves within a few cycles. They are made to be simple.'),
      ...technically('The M profile executes T32 instructions only. A-profile cores in their 64-bit state execute A64. The R profile sits between them: large, fast cores with a protection unit instead of page tables, because a page fault at the wrong moment would miss the deadline. In its newest form it can add 64-bit execution.'),
      { type: 'table', id: 'instruction-sets' },
      { type: 'examples', items: [{ title: 'Cortex-M in the handbook', body: 'The members, and how to choose one.', to: '/engineering/handbook/cortex-m' }, { title: 'Two kinds of core in a PC', body: 'Intel’s version of the same idea.', to: '/how-things-work/case-studies/intel-core' }] },
    ] },
    { title: 'Check it on your own devices', blocks: [{ type: 'concepts', items: [
      { name: 'Your phone', body: 'Look up its chip on the maker’s page. You will often find two or three groups of cores with different clocks. That is big.LITTLE.' },
      { name: 'Your boards', body: 'A Raspberry Pi has A cores and runs Linux. A Pico has M cores and runs one program. Compare how long each needs to start.' },
      { name: 'Who designed the core?', body: 'If the maker names a Cortex, it bought the design. If it only says “custom” or uses a name of its own, it probably holds a licence for the architecture.' },
    ] }] },
  ],
  unknown: [
    { what: 'What a licence costs', why: 'Contracts between Arm and chip makers are private. Published prices exist only for the entrance to some programmes.' },
    { what: 'Which core is in many small chips', why: 'A Wi-Fi module or an SSD may contain Arm cores that its maker never mentions.' },
    { what: 'How the caches in your phone were chosen', why: 'Arm offers sizes to choose from. Chip makers often publish only the names and the clocks.' },
  ],
  references: [cite('armProfileA', 'What the application profile is for.'), cite('armProfileR', 'Real time, safety and the protection unit.'), cite('armProfileM', 'Low energy and predictable answers.'), cite('armBigLittle', 'Which cores belong together, by generation.'), cite('armDynamiq', 'The shared unit and its limits.'), cite('rp2040', 'A microcontroller with two Cortex-M0+.'), cite('stm32f411', 'A microcontroller with a Cortex-M4.'), cite('rp2350', 'Arm and RISC-V cores in one chip.'), cite('cortexM0', 'The smallest common M core and its architecture.'), cite('armLicensing', 'Ways to license, and what each includes.'), cite('armIpo', 'Licences for the architecture, and who uses them.')],
} satisfies CaseStudy
