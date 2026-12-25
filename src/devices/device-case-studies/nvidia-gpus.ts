import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'nvidia-gpus',
  intro: [
    ...simply('A graphics processor is built like a large company: a few departments, each with many teams, and each team with many people who all do the same thing at the same moment. NVIDIA describes this structure in long white papers, one for each generation. They are written to impress, but the tables in them are precise.'),
    ...technically('The hierarchy is graphics processing cluster (GPC), texture processing cluster (TPC) and streaming multiprocessor (SM). Threads run in groups of 32, called warps. From the white papers you can follow how the SM changed from Fermi to Blackwell, and what was added beside the plain cores.'),
  ],
  facts: [
    { title: 'GB202, the largest Blackwell chip for graphics cards', list: [
      { name: 'Structure', value: '12 clusters, 96 texture clusters, 192 streaming multiprocessors', evidence: 'verified', source: 1 },
      { name: 'CUDA cores', value: '24,576 in the full chip', evidence: 'verified', source: 1, note: 'The GeForce RTX 5090 uses 21,760 of them.' },
      { name: 'Transistors', value: '92.2 billion', evidence: 'verified', source: 1 },
      { name: 'Level 2 cache', value: '128 MB in the full chip, 96 MB in the RTX 5090', evidence: 'verified', source: 1 },
      { name: 'Memory of the RTX 5090', value: '32 GB of GDDR7 on 512 wires, 1,792 GB/s', evidence: 'verified', source: 1 },
      { name: 'Power of the RTX 5090', value: '575 W', evidence: 'verified', source: 1 },
    ] },
    { title: 'Inside one streaming multiprocessor', list: [
      { name: 'CUDA cores', value: '128', evidence: 'verified', source: 1, note: 'Such a core is a unit that calculates. It does not fetch instructions by itself, as a CPU core does.' },
      { name: 'Special units', value: '4 tensor cores for matrices, 1 core for ray tracing, 4 texture units', evidence: 'verified', source: 1 },
      { name: 'Memory of its own', value: '256 KB of registers, and 128 KB that serve as cache or as shared memory', evidence: 'verified', source: 1 },
      { name: 'Four blocks', value: 'Each with its own scheduler for warps', evidence: 'verified', source: 2, note: 'Described for the generation before, Ada.' },
    ] },
    { title: 'Warps', list: [
      { name: 'Size', value: '32 threads', evidence: 'verified', source: 3, note: 'Already so in Fermi, whose paper is from 2009.' },
      { name: 'What they share', value: 'The next instruction. Each thread has its own data', evidence: 'verified', source: 3 },
      { name: 'What a programmer sees', value: 'Threads in blocks. A block always runs inside a single streaming multiprocessor', evidence: 'verified', source: 4 },
    ] },
    { title: 'Largest chips of five generations', list: [
      { name: 'Fermi', value: '512 CUDA cores, 3.0 billion transistors', evidence: 'verified', source: 3 },
      { name: 'Turing, TU102', value: '4,608 cores, 18.6 billion. The first of these with units for ray tracing', evidence: 'verified', source: 5 },
      { name: 'Ampere, GA102', value: '10,752 cores, 28.3 billion', evidence: 'verified', source: 6 },
      { name: 'Ada, AD102', value: '18,432 cores, 76.3 billion', evidence: 'verified', source: 2 },
      { name: 'Blackwell, GB202', value: '24,576 cores, 92.2 billion', evidence: 'verified', source: 1 },
    ] },
    { title: 'Speed', list: [
      { name: '“Up to twice as fast”', value: 'Usually measured with pictures that a neural network has added', evidence: 'claim', source: 1, note: 'Look at the small print beside each chart. It says which functions were switched on.' },
      { name: 'Between two cards of different generations', value: 'The number of cores alone says little', evidence: 'principle', note: 'Clock, memory and what each core can do have changed as well.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'One path through the chip, from the whole down to a single block. The names and numbers are from the white papers. The real drawing repeats each box many times.', drawing: {
    label: 'Work comes from the program to a scheduler, is spread over 12 clusters, their streaming multiprocessors and warps, and data comes from graphics memory through a level 2 cache.',
    nodes: { app: ['Program and driver', 0, 0, 'code'], front: ['Front end, shares out the work', 1, 0, 'logic'], gpc: ['1 of 12 clusters', 2, 0, 'logic'], sm: ['1 of 16 multiprocessors', 2, 1, 'logic'], warp: ['Warp of 32 threads', 3, 1, 'code'], cores: ['128 CUDA cores', 3, 2, 'logic'], tensor: ['Tensor and ray units', 2, 2, 'logic'], l2: ['Level 2 cache', 1, 1, 'logic'], vram: ['Graphics memory', 0, 1, 'logic'] },
    links: ['app>front', 'front>gpc', 'gpc>sm', 'sm>warp', 'warp>cores', 'sm>tensor', 'l2<>sm', 'vram<>l2'],
  } },
  lessons: [
    { title: 'Waiting is allowed, idling is not', blocks: [
      ...simply('A CPU core tries hard to make one thread wait as little as possible. A graphics processor takes another way. When one group of threads has to wait for memory, it simply lets another group work. As long as there are enough groups, nobody is idle.'),
      ...technically('That is why the registers of an SM are so large: 256 KB hold the state of many warps at once, and changing between them costs nothing, because nothing has to be saved. The cache can be small, because delays are hidden by other work and not by prediction. The price is that a program needs thousands of threads before the chip is busy at all.'),
      { type: 'examples', items: [{ title: 'Inside a GPU', body: 'How work is cut up, and when it pays.', to: '/learn/inside-a-gpu' }, { title: 'CPU and GPU', body: 'The same work on both.', to: '/visualizations/cpu-and-gpu' }] },
    ] },
    { title: 'Bandwidth is half of the story', blocks: [
      'More cores are useless if the data does not arrive. The rate follows from two numbers on the data sheet.',
      { type: 'formula', tex: 'B = \\frac{w \\times r}{8}', inputs: [{ symbol: 'w', name: 'Width of the memory connection', unit: 'bit', min: 64, max: 512, value: 512, step: 64 }, { symbol: 'r', name: 'Rate of each wire', unit: 'bit/s', min: 14e9, max: 32e9, value: 28e9, step: 1e9 }], result: { symbol: 'B', name: 'Bandwidth', unit: 'B/s', of: ({ w, r }) => (w * r) / 8 }, say: ({ w }, b) => (b > 1.7e12 ? 'The RTX 5090: 1,792 gigabytes in every second.' : w <= 128 ? 'A narrow connection, as in small cards. A large cache has to make up for it.' : 'Compare: two channels of DDR5 in a PC reach less than a tenth of the largest cards.') },
      ...technically('Between Ampere and Ada, the bandwidth of the largest cards hardly changed, 936 against 1,008 GB/s, while the level 2 cache grew from 6 to 72 MB. Every hit in that cache is a transfer that the memory does not have to make.'),
    ] },
    { title: 'Check it on your own card', blocks: [{ type: 'concepts', items: [
      { name: 'Watch it work', body: 'The command `nvidia-smi` shows load, memory, clock and power of an NVIDIA card. It only looks and changes nothing.' },
      { name: 'Do the sum', body: 'Divide the CUDA cores of your card by 128. For the last three generations that is the number of streaming multiprocessors.' },
      { name: 'Mind the name', body: 'The same number can stand for different chips in a desktop and in a laptop. The study of the RTX 3050 shows how far apart they can be.' },
    ] }, { type: 'examples', items: [{ title: 'GeForce RTX 3050', body: 'One name, several products.', to: '/how-things-work/case-studies/rtx-3050' }] }] },
  ],
  unknown: [
    { what: 'The real instructions', why: 'NVIDIA documents an intermediate language for programmers. What the chip executes changes between generations and is described only in outline.' },
    { what: 'How warps are chosen', why: 'The papers name the schedulers and their number. The rules by which they pick the next warp are not given.' },
    { what: 'Why parts of a chip are switched off', why: 'The RTX 5090 uses 170 of 192 multiprocessors. Damaged parts, power or price: the paper does not say.' },
  ],
  references: [cite('blackwell', 'Structure, tables and the comparison of three generations.'), cite('adaPaper', 'The four blocks of a streaming multiprocessor, and the full AD102.'), cite('fermiPaper', 'Warps of 32 threads and the first design of this kind.'), cite('cudaModel', 'Threads, blocks and where they run.'), cite('turingPaper', 'The full TU102 and the first ray tracing units.'), cite('ampere', 'The full GA102.')],
} satisfies CaseStudy
