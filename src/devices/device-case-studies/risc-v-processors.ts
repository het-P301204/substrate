import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'risc-v-processors',
  intro: [
    ...simply('RISC-V is not a processor. It is a document that says what a processor should understand. Anybody may read it, and anybody may build to it, without asking and without paying. What they build may be open or secret, tiny or fast. So “RISC-V” on a box tells you the language, not the quality.'),
    ...technically('A small base of integer instructions, extensions with one letter or a longer name, and profiles that bundle them, so that finished software can rely on them. Behind the same contract stand a three-stage core for microcontrollers and a six-wide one that works out of order.'),
  ],
  facts: [
    { title: 'The specification', list: [
      { name: 'Began', value: 'May 2010, at the University of California in Berkeley', evidence: 'verified', source: 1 },
      { name: 'Looked after by', value: 'RISC-V International, a non-profit association in Switzerland', evidence: 'verified', source: 1 },
      { name: 'Price', value: 'Free of royalties, for open and for closed designs', evidence: 'verified', source: 2, note: 'Only the name RISC-V as a trademark needs a licence, which members receive.' },
      { name: 'What it does not include', value: 'Any finished processor', evidence: 'verified', source: 2, note: 'The association publishes specifications. Designs come from others.' },
    ] },
    { title: 'Base, extensions, profiles', list: [
      { name: 'The base', value: 'A small set of integer instructions that is enough to run a compiler’s output', evidence: 'verified', source: 3 },
      { name: 'Letters', value: 'M multiplies, A shares memory safely, C shortens instructions, V calculates with vectors', evidence: 'verified', source: 3 },
      { name: 'Profile RVA23', value: 'Settled in October 2024. Demands vectors and support for virtual machines, among much else', evidence: 'verified', source: 4 },
      { name: 'Who relies on it', value: 'Android, for example, takes RVA23 as its baseline for RISC-V', evidence: 'claim', source: 4 },
    ] },
    { title: 'Small cores in chips you can buy', list: [
      { name: 'ESP32-C3', value: 'One core, RV32IMC, up to 160 MHz', evidence: 'verified', source: 5, note: 'In many Wi-Fi gadgets. The datasheet says what the core understands, not how it is built.' },
      { name: 'RP2350', value: 'Two Hazard3 cores at 150 MHz, RV32IMAC and more, as an alternative to two Arm cores', evidence: 'verified', source: 6, note: 'You choose when the chip starts. Both see the same memory and pins.' },
      { name: 'Hazard3', value: 'Three stages. Its description is public, so you can read the very core that runs on your board', evidence: 'verified', source: 7 },
      { name: 'Inside other chips', value: 'NVIDIA uses a RISC-V processor to plan the work of its Blackwell graphics chips', evidence: 'verified', source: 8 },
    ] },
    { title: 'Larger ones, open and closed', list: [
      { name: 'CVA6', value: 'Open. 64 bits, six stages, one instruction at a time and in order. Can run a system such as Linux', evidence: 'verified', source: 9 },
      { name: 'BOOM', value: 'Open. A family of cores from Berkeley that work out of order', evidence: 'verified', source: 10 },
      { name: 'SiFive P870', value: 'For sale. Six instructions wide, out of order, up to 32 cores in one group, follows RVA23', evidence: 'claim', source: 11 },
      { name: 'VisionFive 2, a small board', value: 'Four 64-bit cores at up to 1.5 GHz, for Linux', evidence: 'verified', source: 12 },
      { name: 'Speed against Arm and x86', value: 'No maker publishes a fair comparison', evidence: 'unknown' },
    ] },
  ],
  diagram: { evidence: 'principle', caption: 'One specification in the middle. Above it are those who write software, below it those who build cores. Neither has to know the other.', drawing: {
    label: 'The RISC-V specification with its profiles joins compilers and operating systems on one side with open and closed cores on the other, which end up in chips.',
    nodes: { compiler: ['Compilers', 0, 0, 'code'], linux: ['Linux, Android', 1, 0, 'code'], rtos: ['Small real-time systems', 2, 0, 'code'], spec: ['RISC-V specification and profiles', 1, 1, 'connection'], open: ['Open cores: Hazard3, CVA6, BOOM', 0, 2, 'logic'], closed: ['Closed cores: Espressif, SiFive', 2, 2, 'logic'], chip1: ['RP2350', 0, 3, 'machines'], chip2: ['ESP32-C3 and others', 2, 3, 'machines'] },
    links: ['spec>compiler', 'spec>linux', 'spec>rtos', 'spec>open', 'spec>closed', 'open>chip1: Hazard3', 'closed>chip2'],
  } },
  lessons: [
    { title: 'Open like a standard, not like a recipe book', blocks: [
      ...simply('Everybody may build a bicycle that fits standard tyres. That does not make every bicycle free, and it does not tell you which one is good. RISC-V is the tyre size. What the frame looks like is up to the maker.'),
      ...technically('Three things are easily mixed up. The instruction set is an open standard. A core can be open hardware, such as Hazard3 or CVA6, or a product with a licence, such as those of SiFive. And a chip with an open core still contains closed parts, for example its radio.'),
      { type: 'concepts', items: [
        { name: 'What openness gives you', body: 'No single company can end it, and teaching, checking and changing are allowed. Extensions of your own are allowed as well.' },
        { name: 'What it does not give you', body: 'A guarantee that two chips understand the same extensions. That is what profiles are for.' },
      ] },
    ] },
    { title: 'Shorter instructions, smaller memories', blocks: [
      ...simply('Every base instruction takes four bytes. The letter C adds two-byte forms for the most frequent ones. In a chip that stores its program in a few hundred kilobytes, that is a lot of room.'),
      { type: 'formula', tex: 'S = N \\times (4 - 2c)', inputs: [{ symbol: 'N', name: 'Instructions in the program', unit: '', min: 1000, max: 200000, value: 50000, log: true }, { symbol: 'c', name: 'Share of them in the short form', unit: '', min: 0, max: 0.8, value: 0.5, step: 0.05 }], result: { symbol: 'S', name: 'Size of the program', unit: 'B', of: ({ N, c }) => N * (4 - 2 * c) }, say: ({ c }) => (c === 0 ? 'Without the letter C. All instructions have the same length, which is easier for the hardware.' : `${Math.round(c * 50)}% smaller than without the short forms. The processor now has to find out where each instruction begins.`) },
      ...technically('Arm made the same trade with Thumb. On x86-64 the length varies from 1 to 15 bytes. That does not make programs smaller than with C or Thumb, and it is much harder to decode several at a time.'),
      { type: 'table', id: 'instruction-sets' },
    ] },
    { title: 'Try it', blocks: [
      { type: 'examples', items: [
        { title: 'Write RISC-V assembly', body: 'On the bench in this app, with registers, memory and machine code in view.', to: '/lab/assembly/riscv-first-program' },
        { title: 'Take an instruction apart', body: 'The same operation for RISC-V, ARM64 and x86-64.', to: '/visualizations/instruction-explorer' },
        { title: 'Boards for the table', body: 'What to look for in a RISC-V microcontroller.', to: '/engineering/handbook/risc-v-mcu' },
      ] },
      { type: 'concepts', items: [{ name: 'If you own a Pico 2', body: 'Build the same program once for Arm and once for RISC-V. The board runs both, so any difference comes from the cores and the compilers.' }, { name: 'Read the name of the target', body: 'A compiler setting such as `rv32imc` is a list: 32 bits, integer base, multiplication, compressed.' }] },
    ] },
  ],
  unknown: [
    { what: 'What is inside closed cores', why: 'Espressif and SiFive publish what their cores understand, and some figures. The designs themselves are not public.' },
    { what: 'How many RISC-V cores exist', why: 'Many sit unseen inside other chips. Published totals are estimates by market researchers.' },
    { what: 'Whether your chip follows the specification to the letter', why: 'Datasheets list extensions. Mistakes are found later and collected in errata, which are worth reading.' },
  ],
  references: [cite('riscvAbout', 'History and home of RISC-V.'), cite('riscvFaq', 'What is free, what is not, and what the association does not do.'), cite('riscvIntro', 'The base and the idea of extensions.'), cite('rva23', 'What the profile demands, and who takes it as a baseline.'), cite('esp32c3', 'A microcontroller with one RISC-V core.'), cite('rp2350', 'A microcontroller with two kinds of core.'), cite('hazard3', 'The source of the core in the RP2350.'), cite('blackwell', 'A RISC-V processor inside a graphics chip.'), cite('cva6', 'An open 64-bit core.'), cite('boom', 'An open core that works out of order.'), cite('sifiveP870', 'A core that can be licensed.'), cite('visionFive2', 'A board with four 64-bit cores.')],
} satisfies CaseStudy
