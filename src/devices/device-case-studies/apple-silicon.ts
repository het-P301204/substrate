import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'apple-silicon',
  intro: [
    ...simply('In 2020, Apple began to replace the Intel processors in its Macs with chips of its own. They are close relatives of the chips in an iPhone: processor, graphics, special units and the way to memory are all on one piece. Apple tells a good story about them, and leaves out a good deal.'),
    ...technically('Two kinds of cores that run ARM64, graphics that draw in tiles, a neural engine, media units and one memory for all. The sources are press releases, specification pages and documents for developers. There is no datasheet, so nearly every figure is a maker’s statement.'),
  ],
  facts: [
    { title: 'M1, the first for the Mac, 2020', list: [
      { name: 'Processor', value: '4 fast and 4 thrifty cores', evidence: 'verified', source: 1 },
      { name: 'Transistors', value: '16 billion, in a 5 nm process', evidence: 'verified', source: 1 },
      { name: 'Graphics', value: 'Up to 8 cores, close to 25,000 threads at once', evidence: 'verified', source: 1 },
      { name: 'Neural engine', value: '16 cores, 11 trillion operations a second', evidence: 'verified', source: 1, note: 'What counts as one operation is not explained.' },
      { name: 'The thrifty cores', value: 'Take a tenth of the power', evidence: 'claim', source: 1, note: 'In Apple’s own comparison.' },
    ] },
    { title: 'M5, five years later', list: [
      { name: 'Processor', value: 'Up to 4 fast and 6 thrifty cores', evidence: 'verified', source: 2 },
      { name: 'Graphics', value: 'Up to 10 cores, each with a unit for neural networks', evidence: 'verified', source: 3 },
      { name: 'Memory', value: '16 to 32 GB in the MacBook Pro, 153 GB/s', evidence: 'verified', source: 2 },
      { name: 'Many threads against the M4', value: 'Up to 15% faster', evidence: 'claim', source: 3 },
      { name: 'The name of the fast cores', value: 'First “performance cores”, since 2026 “super cores”', evidence: 'verified', source: 4, note: 'M5 Pro and M5 Max call another design “performance core”. Read the words together with the year.' },
    ] },
    { title: 'Larger ones, put together from two', list: [
      { name: 'M1 Ultra, 2022', value: 'Two M1 Max joined by more than 10,000 connections, 114 billion transistors', evidence: 'verified', source: 5 },
      { name: 'Between the halves', value: '2.5 TB/s', evidence: 'verified', source: 5 },
      { name: 'M5 Pro and M5 Max, 2026', value: 'Two pieces of silicon in one package, 18 processor cores', evidence: 'verified', source: 4 },
      { name: 'M5 Pro', value: 'Up to 64 GB of memory at up to 307 GB/s', evidence: 'verified', source: 4 },
    ] },
    { title: 'What developers are told', list: [
      { name: 'Which core runs what', value: 'Programs say how urgent a task is. Background work tends to go to the slower cores', evidence: 'verified', source: 6 },
      { name: 'Drawing', value: 'The picture is cut into tiles. Each is finished in fast memory on the chip before it goes to main memory', evidence: 'verified', source: 7 },
      { name: 'Old Intel programs', value: 'Are translated when they are started', evidence: 'verified', source: 8, note: 'Apple says that the full translator stays until macOS 27. After that, only a part for old games remains.' },
    ] },
    { title: 'What is missing', list: [
      { name: 'Clock speeds', value: 'Not in the announcements or on the specification pages used here', evidence: 'unknown' },
      { name: 'Sizes of the caches', value: 'Not there either', evidence: 'unknown' },
      { name: 'Highest power', value: 'Not stated for the chips', evidence: 'unknown' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The blocks that Apple names, around one shared memory. Their arrangement on the silicon is not published in this form.', drawing: {
    label: 'Processor cores, graphics, neural engine and media units all reach the same memory through one controller, with a secure enclave beside them.',
    nodes: { fast: ['Fast cores', 0, 0, 'logic'], thrifty: ['Thrifty cores', 1, 0, 'logic'], gpu: ['Graphics', 2, 0, 'logic'], fabric: ['Connections on the chip', 1, 1, 'connection'], neural: ['Neural engine', 0, 1, 'logic'], media: ['Media engine', 2, 1, 'logic'], enclave: ['Secure Enclave', 0, 2, 'connection'], mem: ['Unified memory', 2, 2, 'logic'], io: ['SSD, Thunderbolt, displays', 3, 2, 'machines'] },
    links: ['fast<>fabric', 'thrifty<>fabric', 'gpu<>fabric', 'neural<>fabric', 'media<>fabric', 'enclave<>fabric', 'fabric<>mem', 'fabric<>io'],
    frames: [{ name: 'One package', from: [0, 0], to: [2, 2] }],
  } },
  lessons: [
    { title: 'One memory for all', blocks: [
      ...simply('In a PC with a graphics card, a picture lies in the main memory first, and is then carried over to the card. In these chips there is only one memory. The processor writes the picture, the graphics part reads it, and nobody carries anything.'),
      { type: 'formula', tex: 't = \\frac{S}{B}', inputs: [{ symbol: 'S', name: 'Data to be handed over', unit: 'B', min: 1e6, max: 2e10, value: 1e9, log: true }, { symbol: 'B', name: 'Speed of the connection', unit: 'B/s', min: 4e9, max: 6.4e10, value: 3.2e10, log: true }], result: { symbol: 't', name: 'Time lost by copying', unit: 's', of: ({ S, B }) => S / B }, say: (_, t) => (t > 0.0167 ? 'Longer than one picture of a film at 60 pictures a second. Without copying, this time does not exist.' : 'Hardly noticeable, if it happens once. Done for every picture, it adds up.') },
      ...technically('The price: the memory is part of the package, so you cannot add more later. Processor and graphics also share the same bandwidth. 153 GB/s is a lot for a processor, and little beside a large graphics card with more than 1,000.'),
      { type: 'examples', items: [{ title: 'Kinds of memory', body: 'What LPDDR, GDDR and HBM are made for.', to: '/learn/memory-technologies' }, { title: 'NVIDIA graphics processors', body: 'The other way: a memory of their own.', to: '/how-things-work/case-studies/nvidia-gpus' }] },
    ] },
    { title: 'A program does not choose its core', blocks: [
      ...simply('A program on a Mac cannot simply demand a fast core. It says what kind of work it has: something the user is waiting for, or something that has time. The system decides where it runs.'),
      ...technically('Apple calls this quality of service, with classes from “user interactive” to “background”. Its advice to developers includes a sentence worth remembering on every system: cut parallel work into many more pieces than there are cores, because the cores are not equally fast, and the fast ones can then take more of the pieces.'),
      { type: 'examples', items: [{ title: 'Who runs next?', body: 'The rules behind scheduling.', to: '/learn/cpu-scheduling' }] },
    ] },
    { title: 'Reading a press release', blocks: [
      'Apple’s texts are a good exercise. Every comparison has a small number behind it, and at the end of the page it says what was compared with what.',
      { type: 'concepts', items: [
        { name: 'Up to', body: 'The best of several tests. The typical gain is smaller, and is not mentioned.' },
        { name: 'Peak', body: 'What the units could do if data were always there.' },
        { name: 'On your own Mac', body: 'Open “About This Mac” for the name of the chip and the memory. Activity Monitor can show the load of each core, and you will see the two groups behave differently.' },
      ] },
    ] },
  ],
  unknown: [
    { what: 'The inside of the cores', why: 'Apple speaks of wider decoding and better prediction, without numbers. Independent people have measured a lot, but their figures are estimates.' },
    { what: 'The width of the memory connection', why: 'The specification page gives the bandwidth, not how it comes about.' },
    { what: 'The instructions of the special units', why: 'Developers reach the neural engine only through Apple’s libraries.' },
  ],
  references: [cite('appleM1', 'The first chip for the Mac.'), cite('macbookM5', 'The specification page of a MacBook Pro with M5.'), cite('appleM5', 'The announcement of the M5.'), cite('appleM5Pro', 'Two pieces of silicon, and the new names of the cores.'), cite('appleM1Ultra', 'How two chips became one.'), cite('appleSilicon', 'How developers should tell the system what is urgent.'), cite('appleTiles', 'How the graphics part draws.'), cite('rosetta', 'What is translated, what is not, and until when.')],
} satisfies CaseStudy
