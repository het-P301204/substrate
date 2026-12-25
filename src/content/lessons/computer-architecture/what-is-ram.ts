import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-ram',
  intro: {
    what: '[[ram|RAM]], or random-access memory, is where a computer keeps the programs that are running and the things they are working on. It is fast to read and fast to write. When the power goes, it forgets everything.',
    why: 'A processor needs its instructions and data immediately. Storage such as a drive keeps things safely, but it is thousands of times too slow to work from directly.',
    problem: 'Fast memory is expensive, and cheap memory is slow. RAM is the compromise in the middle: quick enough to work from, and large enough to hold what you are doing now.',
    where: 'In every computer, phone, television and router. When a phone is sold with “8 GB of memory”, this is what it means.',
    engineer: 'Most programs spend more time waiting for memory than calculating. Knowing how RAM is arranged explains why some code is fast, why computers slow down when they have too many windows open, and why secrets should not be left lying about.',
  },
  simple: [
    { type: 'statement', text: 'Storage is a filing cabinet. RAM is your desk.' },
    'To work on something, you take it out of the cabinet and put it on the desk. Everything on the desk is within reach. A bigger desk does not make you think faster, but it means fewer trips to the cabinet. That is why adding memory can make a struggling computer feel new again.',
    'There is one odd rule. Every evening, someone sweeps the desk clean. Whatever you did not put back in the cabinet is gone. That is what happens to unsaved work in a power cut, and it is why “save” means copying from RAM to storage.',
    'And “random access”? It does not mean that anything is left to chance. It means you can reach **any** spot on the desk equally quickly. A cassette tape is the opposite: to hear the last song, you have to wind past all the others.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Address', body: 'Every byte in RAM has a number. The processor asks for a place by its number.', term: 'address' },
      { name: 'Volatile', body: 'Losing its contents without power. RAM is volatile. Flash storage is not.', term: 'volatile' },
      { name: 'Cell', body: 'The tiny circuit that holds one [[bit]].' },
      { name: 'DRAM', body: 'The kind used for main memory. Each cell is one transistor and one [[capacitor]], which holds a little charge for a 1 and none for a 0.', term: 'dram' },
      { name: 'SRAM', body: 'The kind used for [[cache]]. Each cell is a loop of about six transistors. Faster, but it takes much more room.', term: 'sram' },
      { name: 'Refresh', body: 'Reading each row and writing it back before its charge leaks away.' },
    ] },
    { type: 'visual', visual: 'dram', caption: 'Each box is a cell, and its amber level is the charge inside. Turn the refresh off for a while, then on again. What was lost stays lost.' },
    'That is the surprise about main memory: it is always forgetting. The charge in a cell leaks away in a fraction of a second. The memory survives only because every row is read and rewritten many times each second, whether anyone needs it or not.',
  ],
  inside: [
    'Here is what happens when the processor asks for one byte and it is not in the cache.',
    { type: 'walk', title: 'Reading one byte', diagram: {
      label: 'A processor asks the memory controller, which opens a row in the grid of cells. Sense amplifiers read the row, and a column is chosen and sent back.',
      nodes: { cpu: ['Processor', 0, 0, 'logic'], controller: ['Memory controller', 1, 0, 'code'], rows: ['Row decoder', 2, 0, 'logic'], cells: ['Grid of cells', 2, 1, 'matter'], sense: ['Sense amplifiers', 1, 1, 'matter'], column: ['Column select', 0, 1, 'logic'] },
      links: ['cpu>controller: address', 'controller>rows: row', 'rows>cells: open', 'cells>sense: tiny charge', 'sense>column: whole row', 'column>cpu: 64 bytes'],
    }, steps: [
      { title: 'Ask', body: 'The processor sends an address. A memory controller splits it into parts, like a street and a house number.', technical: 'The controller maps the physical address to a channel, bank, row and column. It also puts waiting requests in a better order.', at: ['cpu', 'controller'] },
      { title: 'Open a row', body: 'One whole row of the grid is switched on at once. Thousands of cells let go of their charge together.', technical: 'An activate command raises one word line. Each cell’s capacitor shares its charge with a long bit line, and changes its voltage only slightly.', at: ['controller', 'rows', 'cells'] },
      { title: 'Feel the difference', body: 'The charge from one cell is tiny. Sensitive amplifiers decide for each one: was that a 1 or a 0?', technical: 'The bit lines are first set to half the supply. A sense amplifier then pushes the small difference all the way to a full 1 or 0.', at: ['cells', 'sense'] },
      { title: 'Put it back', body: 'Reading emptied the cells. So the amplifiers write the whole row back, at full strength. This is also exactly how refreshing works.', at: ['sense', 'cells'] },
      { title: 'Send the part you wanted', body: 'From the open row, the right bytes are picked out and sent to the processor. Neighbouring bytes come along too, because they will probably be wanted next.', technical: 'A burst delivers a whole cache line, usually 64 bytes. Reading more from the same open row is much quicker than opening another.', at: ['sense', 'column', 'cpu'] },
    ] },
    'From request to answer takes somewhere around 50 to 100 billionths of a second. That sounds quick, but a processor could have done a few hundred additions in the meantime.',
  ],
  deep: [
    ...simply(
      'Why not build all memory from the faster kind? Space and money. A cell of the fast kind needs about six transistors, and a cell of main memory needs only one, plus its little bucket of charge. So a computer uses a small amount of fast memory near the processor and a large amount of slower memory further away.',
      'Order matters more than you might expect. Reading things that sit next to each other is quick, because a whole row is already open. Jumping all over memory is slow. Two programs that do the same sums can differ several times in speed, just because of the order in which they visit their data.',
      { type: 'expand', title: 'What happens when RAM is full?', text: 'The operating system moves things you have not used lately out to storage, and brings them back when they are needed. This is called swapping, or paging. It keeps things working, but every trip is slow, so the computer feels sluggish. Phones often do something simpler: they close apps that you are not looking at.' },
    ),
    ...technically(
      'The average time to reach memory depends on how often the caches save you the trip:',
      { type: 'formula', tex: 't_{avg} = t_{cache} + m\\,t_{memory}', inputs: [
        { symbol: 't_cache', name: 'time to check the cache', unit: 's', min: 5e-10, max: 2e-8, value: 1e-9, log: true },
        { symbol: 'm', name: 'share of requests that miss', unit: '%', min: 0, max: 30, step: 0.5, value: 3 },
        { symbol: 't_memory', name: 'extra time for main memory', unit: 's', min: 4e-8, max: 2e-7, value: 8e-8, log: true },
      ], result: { symbol: 't_avg', name: 'average access time', unit: 's', of: (v) => v.t_cache + (v.m / 100) * v.t_memory }, say: (v) => `Only ${v.m}% of requests reach main memory, yet they account for ${Math.round((100 * (v.m / 100) * v.t_memory) / (v.t_cache + (v.m / 100) * v.t_memory))}% of the average time.` },
      'DRAM is described by **bandwidth** (how much per second) and **latency** (how long until the first byte). Bandwidth has grown enormously over the generations. Latency has hardly changed, because it is set by the physics of small charges on long wires. More channels and longer bursts help the first and not the second.',
      'Manufacturers guarantee how long a cell can hold its charge. Every row of a DDR4 chip must be refreshed within 64 milliseconds, or 32 when it is hot. For DDR5 it is 32 and 16. While a bank is refreshing it cannot answer, so refresh costs a few percent of the bandwidth.',
      { type: 'expand', title: 'What do names like DDR5-5600 mean?', text: 'DDR stands for double data rate: data moves on both the rising and the falling edge of the clock. The 5 is the generation, and 5600 is the number of transfers each second, in millions. Multiply by 8 bytes for a standard channel and you get the peak bandwidth, 44.8 GB/s. LPDDR is a low-power version, soldered close to the chip in phones and thin laptops.' },
    ),
    { type: 'compare', id: 'ram-rom' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'Coming back to an app that is still in RAM is instant. If the phone needed the space, the app was closed, and it has to start from the beginning.', to: '/how-things-work/smartphone' },
      { title: 'Laptop', body: 'Sleep keeps the RAM powered, so it wakes in a second. Hibernation copies RAM to storage and switches everything off. It starts more slowly but uses no power.', to: '/how-things-work/laptop' },
      { title: 'Smart TV', body: 'A few seconds of video wait in RAM, so that a brief hiccup in the network does not stop the picture.', to: '/how-things-work/smart-tv' },
      { title: 'Server', body: 'Large databases keep as much as they can in RAM, sometimes terabytes, because a trip to storage would make thousands of people wait.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The levels of memory from registers to storage, with the parts of a DRAM cell below.',
      nodes: { registers: ['Registers', 0, 0, 'logic'], cache: ['Cache, SRAM', 1, 0, 'logic'], dram: ['Main memory, DRAM', 2, 0, 'connection'], storage: ['Storage, flash', 2, 1, 'code'], transistor: ['Access transistor', 0, 1, 'matter'], capacitor: ['Capacitor', 1, 1, 'matter'] },
      links: ['registers<>cache', 'cache<>dram', 'dram<>storage', 'dram>capacitor: made of', 'transistor<>capacitor'],
    }, components: [
      { id: 'registers', name: 'Registers', purpose: 'What the processor is holding right now.', how: 'A few dozen values, inside the processor itself.', inputs: 'Results, and values from cache', outputs: 'Values for the next sum', connects: 'The arithmetic unit', common: 'Under a kilobyte, ready at once', topic: 'cpu-registers' },
      { id: 'cache', name: 'Cache', purpose: 'Copies of what was used lately.', how: 'Small and fast, on the same chip as the processor. Checked first, every time.', technical: 'SRAM: two inverters hold each other’s state for as long as there is power, so no refresh is needed. Six transistors for each bit.', inputs: 'Blocks from main memory', outputs: 'Data in about 1 to 20 billionths of a second', connects: 'Registers and main memory', common: 'From 32 KB to tens of megabytes', topic: 'cache-memory' },
      { id: 'dram', name: 'Main memory', purpose: 'Everything that is running.', how: 'What people mean when they say RAM.', technical: 'Organised as channels, ranks, banks, rows and columns. Banks can work at the same time, which hides some of the latency.', inputs: 'Addresses, and data to keep', outputs: 'Data in around 50 to 100 billionths of a second', connects: 'The memory controller in the processor', common: '4 to 64 GB, DDR5 or LPDDR5', topic: 'ram-rom' },
      { id: 'storage', name: 'Storage', purpose: 'Everything you want to keep.', how: 'Large, and remembers without power. Programs are copied from here to RAM before they run.', inputs: 'Files to save', outputs: 'Files to open, in tens of millionths of a second or more', connects: 'Main memory, through a controller', common: '128 GB to several terabytes of flash', topic: 'storage-systems' },
      { id: 'transistor', name: 'Access transistor', purpose: 'The door to one cell.', how: 'When its row is chosen, it opens and connects the tiny capacitor to a wire.', technical: 'Its leakage when closed is the main reason that cells need refreshing.', inputs: 'The row signal', outputs: 'A path to the bit line', connects: 'Row line, bit line and capacitor', common: 'One for each bit, billions on a chip', topic: 'diodes-transistors' },
      { id: 'capacitor', name: 'Capacitor', purpose: 'Holds the bit.', how: 'A microscopic bucket for charge. Full means 1 and empty means 0. It leaks.', technical: 'Around 10 femtofarads, built as a deep, narrow cylinder to fit enough area above a tiny footprint.', inputs: 'Charge when written', outputs: 'Charge when read', connects: 'The access transistor', common: 'One for each bit of DRAM', topic: 'capacitors-inductors' },
    ] },
  ],
  system: [
    'See how the levels work together when you open a photo, edit it and save it.',
    { type: 'mermaid', label: 'A sequence between you, the operating system, RAM and storage while a photo is opened, edited and saved.', caption: 'Between opening and saving, the only up-to-date copy of your work is in RAM.', code: `sequenceDiagram
  participant Y as You
  participant O as Operating system
  participant R as RAM
  participant S as Storage
  Y->>O: open the photo
  O->>S: read the file
  S-->>R: a copy of the photo
  Y->>R: make it brighter
  Note over R: Only RAM holds the change
  Y->>O: save
  R-->>S: write the new version
  S-->>O: done` },
    'The processor itself never touches storage directly. A controller moves the file into RAM and sends an [[interrupt]] when it is there. The processor then works on the copy in RAM, with the parts it is using at that moment in cache and registers.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Secrets left behind', body: 'Passwords and keys must be in RAM while they are used. Good software wipes them straight afterwards.' },
      { name: 'Forgetting is not instant', body: 'In 2008, researchers showed that chilled memory chips keep their contents for minutes after the power is cut, long enough to read encryption keys. Some processors now encrypt everything they write to RAM.' },
      { name: 'Disturbed neighbours', body: 'Opening the same row over and over can leak charge from the rows beside it and flip bits there. This effect is known as Rowhammer. Memory makers add extra refreshes for rows at risk.' },
      { name: 'Random errors', body: 'Now and then a bit flips by itself. Servers use memory with extra check bits that can correct a single wrong bit.' },
    ] },
  ],
  takeaways: [
    'RAM is the working space of a computer: fast, within reach, and empty when the power goes.',
    'More RAM means fewer trips to slow storage. It does not make the processor itself faster.',
    'Main memory stores each bit as a little charge, which leaks and must be refreshed many times a second.',
    'Cache is a smaller, faster kind of memory that spares the processor most trips to RAM.',
    'Saving a file means copying it from RAM to storage.',
  ],
  check: { questions: [
    ask('unsaved', 'choice', 'Why is unsaved work lost in a power cut?',
      right('It existed only in RAM, which needs power to remember', 'Saving would have made a copy in storage, which does not.'),
      wrong('The drive is erased when the power goes', 'Storage keeps its contents. The work had simply never been written there.'),
      wrong('The processor deletes it for safety', 'Nothing deletes it. The charge that held it leaks away.')),
    ask('refresh', 'choice', 'What does refreshing do?',
      wrong('Clears old data to make space', 'It keeps the data. Without it, everything would be lost.'),
      right('Reads each row and writes it back before the charge fades', 'It has to happen many times a second, for every row.'),
      wrong('Copies RAM to storage', 'That is hibernation, or saving.')),
    ask('more-ram', 'scenario', 'A computer has 8 GB of RAM, and 3 GB is in use. It feels slow. Would adding another 8 GB help?',
      wrong('Yes, more memory is always faster', 'Only if there was too little. An empty part of a desk does not speed up your work.'),
      right('Probably not, because it is not running out', 'The slowness comes from somewhere else, perhaps the processor, the storage or the network.'),
      wrong('No, because RAM cannot be added', 'In many computers it can. The point is that it would not help here.')),
    ponder('layers', 'concept', 'Why do computers have several levels of memory instead of one?', 'No single kind is fast, large and cheap at the same time. A small amount of very fast memory near the processor holds what is needed right now, and larger, slower levels hold the rest. It works because programs keep coming back to the same few things.'),
    ponder('measure', 'practice', 'Open the task manager on a computer and look at the memory. Open a browser with ten tabs. What changes, and what happens when you close them?', 'The memory in use climbs as each page is loaded into RAM and falls again when the tabs close. It may not fall all the way. The system often keeps recently used files in spare memory, in case you want them again, and gives the space up when something else needs it.'),
  ] },
  related: [
    { label: 'Motherboard explorer', to: '/lab/motherboard', why: 'Notice how close the memory sits to the processor, and think about why.' },
    { label: 'Cache memory', to: '/explore/computer-architecture/cache-memory', why: 'The topic that explains how the fast copies are chosen.' },
  ],
  references: [
    cite('ddr4', 'How often DDR4 rows must be refreshed.'),
    cite('ddr5', 'The shorter refresh interval of DDR5.'),
    cite('memoryHierarchy', 'Typical access times of cache and main memory.'),
    cite('coldBoot', 'Memory keeps its contents for a while without power.'),
    cite('rowhammer', 'Repeated access to one row can disturb its neighbours.'),
  ],
} satisfies Lesson
