import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'memory-technologies',
  intro: {
    what: 'A computer contains many kinds of memory: SRAM in its caches, DRAM as main memory, flash in its drive and its firmware chip. They differ in how a [[bit]] is held, and that decides speed, price, and what happens when the power goes.',
    why: 'If one kind were fast, large, cheap and permanent, there would be only one. No such thing exists. Each technology pays for its strength with a weakness.',
    problem: 'A processor wants a new piece of data every fraction of a nanosecond. The memory that is large enough for its programs needs almost a hundred nanoseconds for the first byte. Something has to bridge the gap.',
    where: 'In everything with a chip. A phone has at least five kinds of memory, and even a bank card has three.',
    engineer: 'You will be able to read the label on a memory module, calculate what it can deliver, say why two modules beat one, and choose a memory for a design instead of guessing.',
  },
  simple: [
    { type: 'statement', text: 'Think of three ways to remember a number: hold it in your hand, write it on a steamy window, or carve it into wood.' },
    '**Holding it** is instant, but your hands are soon full. That is **SRAM**: a tiny loop of six transistors that keeps pushing itself into the same position. It is quick, and takes a lot of room.',
    '**The steamy window** has space for a great deal, but the writing fades, and you have to go over it again and again. That is **DRAM**, the main memory. Each bit is a little electric [[charge]] in a tiny bucket that leaks. The whole window has to be redrawn many times a second.',
    '**Carving** takes effort, and stays for years without any help. That is **flash**. Charge is trapped inside a transistor, behind a wall of glass. It is slow to write, and every carving wears the wood a little.',
    'So a computer uses all three. A little SRAM next to the processor, a lot of DRAM on the board, and even more flash in the drive. The art is to have the right thing in the right place at the right moment.',
    'There is one more idea to take along: a memory can be **slow to begin and quick once it flows**, like a long garden hose. Main memory is like that. The first byte takes ages, and the next sixty-three come almost for free.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Volatile', body: 'Forgets everything without power. SRAM and DRAM are volatile, flash and ROM are not.', term: 'volatile' },
      { name: 'Latency', body: 'The time from asking to the first byte.', term: 'latency' },
      { name: 'Bandwidth', body: 'How many bytes arrive in a second, once they flow.' },
      { name: 'Refresh', body: 'Reading and rewriting DRAM before its charge has leaked away.' },
      { name: 'Channel', body: 'An independent road between processor and memory. Two channels can carry twice as much.' },
      { name: 'Controller', body: 'The part of the processor that speaks the language of the memory chips.' },
    ] },
    'Here they are side by side. Read the table by columns: what is fast is not large, and what is permanent is not fast.',
    { type: 'table', id: 'memory-kinds' },
    'The names of the modern DRAM kinds only say what they were tuned for. **DDR** is the all-rounder on modules that you can exchange. **LPDDR** saves energy and is soldered beside the processor. **GDDR** trades energy for bandwidth, on graphics cards. **HBM** stacks chips on top of each other and connects them with thousands of short wires.',
  ],
  inside: [
    { type: 'walk', title: 'Reading 64 bytes from main memory', diagram: {
      label: 'A core asks the memory controller. Commands go over a channel to a bank in a DRAM chip. A row is copied into the row buffer, and columns from it travel back.',
      nodes: { core: ['Core and caches', 0, 0, 'logic'], controller: ['Controller', 1, 0, 'logic'], channel: ['Channel', 2, 0, 'connection'], decoder: ['Row decoder', 3, 0, 'logic'], cells: ['Grid of cells', 3, 1, 'matter'], buffer: ['Row buffer', 2, 1, 'matter'], column: ['Column select', 1, 1, 'logic'] },
      links: ['core<>controller', 'controller>channel: commands', 'channel>decoder', 'decoder>cells: open a row', 'cells<>buffer: whole row', 'buffer>column', 'column>controller: 64 bytes'],
    }, steps: [
      { title: 'Nobody has it', body: 'The data is in no cache. The request goes to the memory controller, which sits in the processor itself today.', technical: 'The controller splits the address into channel, bank, row and column, and puts the request into a queue. It may answer requests in another order than they came.', at: ['core', 'controller'] },
      { title: 'Open a row', body: 'A DRAM chip is a huge grid. One command opens a whole row. All its thousands of little buckets are emptied onto their wires at once.', technical: 'ACTIVATE. Each cell shifts the voltage of its bit line by a small amount, and a sense amplifier decides whether it was a 1 or a 0. This takes the time tRCD.', at: ['channel', 'decoder', 'cells'] },
      { title: 'Catch it in the row buffer', body: 'Reading has emptied the buckets, so the row is caught in a strip of SRAM-like amplifiers, which fill the buckets again. As long as the row stays open, it can be read from there.', technical: 'A row holds 1 to 2 kilobytes per chip in DDR5. The open row acts like a small cache.', at: ['cells', 'buffer'] },
      { title: 'Pick the columns', body: 'A second command says which part of the row is wanted. After a short wait, 64 bytes come out in one quick burst.', technical: 'READ, then the CAS latency. DDR5 sends 16 transfers over a 32-bit half of the module: 64 bytes, exactly one [[cache-line]].', at: ['buffer', 'column', 'controller'] },
      { title: 'If the next one is close by', body: 'If the next request falls into the same row, the first step can be left out. It is answered in half the time.', technical: 'A row hit costs only the CAS latency. If another row of the same bank is open, that one has to be closed first (PRECHARGE, tRP), which makes three waits instead of one.', at: ['buffer', 'column'] },
      { title: 'Keep it fresh', body: 'Every few microseconds, the chip pauses to refill some rows, whether anybody has asked or not.', technical: 'The DDR5 data sheet asks for 8,192 refresh commands in 32 ms at normal temperature, one every 3.9 µs, and twice as many when hot.', at: ['cells', 'buffer'] },
    ] },
    'Writing goes the same way: open the row, put the new bytes into the row buffer, and let it refill the cells. Banks make it bearable. While one [[dram|DRAM]] bank is opening a row, others can deliver, so a chip with 32 banks is rarely idle.',
  ],
  deep: [
    ...simply(
      'Why does nobody simply build faster main memory? Because the slow part is physics. A bucket that is small enough to fit billions of them on a chip holds very little charge, and it has to be sensed through a long wire. That has hardly become faster in twenty years. What has grown enormously is the width of the hose.',
      'That is why two memory modules are better than one. Each has its own road to the processor. Nothing starts sooner, but twice as much flows. For graphics built into the processor, this can decide whether a game runs smoothly.',
      { type: 'expand', title: 'What do the numbers on a module mean?', text: '“DDR5-5600 CL46, 16 GB”: fifth generation, 5,600 million transfers a second, and 46 ticks from the read command to the first data. A higher first number means more bandwidth. A lower CL means less waiting, but only when you compare modules of the same speed, because the ticks have different lengths.' },
      { type: 'expand', title: 'Where is ROM today?', text: 'True read-only memory, whose content is fixed when the chip is made, survives in one important place: the first few kilobytes of code inside a processor or phone chip. Because nobody can change it, trust can begin there. Nearly everything else that is called ROM is really flash or EEPROM.' },
    ),
    ...technically(
      'Micron’s data sheet for a DDR5-5600 chip gives 46-45-45 clocks, each at least 16 ns, for CAS latency, row-to-column delay and precharge. So, inside the chip alone:',
      { type: 'code', language: 'text', title: 'Latency and bandwidth of one DDR5-5600 module', code: 'row already open      CL                    16 ns\nbank closed           tRCD + CL             32 ns\nwrong row open        tRP + tRCD + CL       48 ns\n\none burst             16 transfers / 5.6 GT/s   2.9 ns\nbandwidth             5.6 GT/s x 8 bytes        44.8 GB/s\ntwo channels                                    89.6 GB/s', notes: [
        { line: 3, text: 'The way through caches, controller and board is not in these figures. Measured from a program, 60 to 100 ns are typical.' },
        { line: 5, text: 'The transfer itself is short. Nearly all of the time is waiting for the first bit.' },
        { line: 7, text: 'A second channel doubles the bandwidth and does nothing for the three lines at the top.' },
      ] },
      'To use the bandwidth despite the latency, many requests must be on their way at the same time. The product of the two says how many:',
      { type: 'formula', tex: 'N = \\frac{B \\cdot t}{64}', inputs: [
        { symbol: 'B', name: 'bandwidth', unit: 'B/s', min: 1e10, max: 1e12, value: 8.96e10, log: true },
        { symbol: 't', name: 'latency', unit: 's', min: 2e-8, max: 3e-7, value: 8e-8, log: true },
      ], result: { symbol: 'N', name: 'cache lines that must be on their way', unit: '', of: (v) => (v.B * v.t) / 64 }, say: (v, r) => `A program that waits for each line before it asks for the next gets only ${(64 / v.t / 1e9).toFixed(2)} GB/s, ${((100 * 64) / v.t / v.B).toPrecision(2)}% of what is there. ${r > 500 ? 'Only thousands of threads can keep this busy, as in a graphics processor.' : 'Cores reach it by prefetching, and by having many misses open at once.'}` },
      '**DDR** transfers on both edges of the clock, and fetches a whole burst from the cells at once, so the cells may be slow while the pins are fast. **LPDDR** lowers voltages and can put parts to sleep. **GDDR** drives fewer chips at much higher rates: NVIDIA states 760 GB/s for the GeForce RTX 3080. **HBM** goes wide instead of fast, with 1,024 data lines per stack in its third generation. Micron promises more than 1.2 TB/s for one stack of HBM3E.',
      '**Flash.** Charge is pushed through an insulator onto a gate or into a trap, and shifts the transistor’s threshold. **NOR** connects each cell directly to its line: any byte can be read at once, so a processor can run code from it. **NAND** puts cells in series: much denser, readable only in pages, erasable only in blocks of many pages. Each erase damages the insulator a little, which is why controllers spread the wear. **EEPROM** is the same principle, erasable byte by byte, at the price of larger cells.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Desktop PC', body: 'Two or four modules in long slots. For two modules, the manual says which slots belong to different channels. With the wrong ones, half of the bandwidth is lost.', to: '/how-things-work/desktop-pc' },
      { title: 'Phone', body: 'LPDDR sits directly on top of the processor, in the same package. It saves space and energy, and can never be extended.', to: '/how-things-work/smartphone' },
      { title: 'Graphics and AI', body: 'GDDR or HBM feed thousands of small calculators. Bandwidth, not calculation, is often the limit.', to: '/learn/inside-a-gpu' },
      { title: 'Microcontroller', body: 'NOR flash for the program and a little SRAM for data, all in one chip. Nothing to refresh, so it can sleep on almost no current.', to: '/how-things-work/iot-sensor' },
      { title: 'Server', body: 'Twelve channels are not unusual today, with modules that detect and correct errors.', to: '/how-things-work/rack-server' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The memories of a computer from the processor outwards: SRAM caches, a memory controller, DRAM modules on two channels, NOR flash with firmware, a small ROM, and NAND flash in the drive.',
      nodes: { rom: ['Boot ROM', 0, 0, 'code'], sram: ['SRAM caches', 1, 0, 'logic'], controller: ['Memory controller', 1, 1, 'logic'], channelA: ['DRAM, channel A', 0, 1, 'matter'], channelB: ['DRAM, channel B', 2, 1, 'matter'], nor: ['NOR flash', 2, 0, 'code'], nand: ['NAND flash', 1, 2, 'matter'] },
      links: ['rom>sram', 'sram<>controller', 'controller<>channelA', 'controller<>channelB', 'nor>sram: at start', 'nand<>controller: blocks'],
    }, components: [
      { id: 'sram', name: 'SRAM caches', purpose: 'Keep the processor busy.', how: 'Six transistors for each bit hold it without refreshing.', technical: 'Two inverters in a loop, and two access transistors. Large SRAM arrays are slower than small ones, because their wires are longer.', inputs: 'Lines from DRAM', outputs: 'Data in a few cycles', connects: 'Cores and controller', common: 'Tens of kilobytes to tens of megabytes', topic: 'cache-memory' },
      { id: 'controller', name: 'Memory controller', purpose: 'Turns addresses into commands.', how: 'Opens and closes rows, keeps all waiting times, refreshes, and sorts requests so that open rows are used well.', technical: 'It spreads neighbouring lines over channels and banks. That way a long read uses all of them.', inputs: 'Requests from the caches', outputs: 'Commands and data', connects: 'Caches and DRAM', topic: 'main-memory' },
      { id: 'channelA', name: 'DRAM, channel A', purpose: 'Main memory.', how: 'One transistor and one capacitor for each bit, in rows and columns.', technical: 'Several chips, often eight, work in step, and each gives a part of every word.', inputs: 'Commands', outputs: 'Bursts of 64 bytes', connects: 'The controller', topic: 'main-memory' },
      { id: 'channelB', name: 'DRAM, channel B', purpose: 'A second road.', how: 'Works independently of the first, so both can deliver at the same time.', inputs: 'Commands', outputs: 'Bursts of 64 bytes', connects: 'The controller', topic: 'main-memory' },
      { id: 'rom', name: 'Boot ROM', purpose: 'The very first instructions.', how: 'Its content is part of the chip’s wiring, and can never change.', inputs: 'Nothing, after production', outputs: 'Code', connects: 'The processor', common: 'Phones, microcontrollers', topic: 'root-of-trust' },
      { id: 'nor', name: 'NOR flash', purpose: 'Holds the firmware.', how: 'Can be read byte by byte, and rewritten slowly in blocks.', inputs: 'Updates', outputs: 'Firmware', connects: 'The processor, usually over SPI', common: '16 to 32 MB on a PC', topic: 'bios-uefi' },
      { id: 'nand', name: 'NAND flash', purpose: 'Keeps files.', how: 'Several bits in each cell, read in pages and erased in blocks. A controller of its own hides this.', technical: 'Three or four bits per cell mean eight or sixteen levels of charge to tell apart, which is why error correction is always needed.', inputs: 'Blocks', outputs: 'Blocks', connects: 'The processor, over PCI Express', common: 'SSDs, phones, cards', topic: 'nand-flash' },
    ] },
  ],
  system: [
    'The kinds of memory form a ladder, and each step hides the slowness of the next. The [[cache]] hides DRAM, and DRAM hides the drive. When you start a program, it climbs: from NAND into DRAM, from there line by line into SRAM, and for a moment into registers.',
    { type: 'mermaid', label: 'A ladder from registers through SRAM caches and DRAM to NAND flash, with typical times and sizes growing from step to step.', caption: 'Orders of magnitude. Each step is larger, slower and cheaper for each byte.', code: `flowchart LR
  R["Registers<br/>below 1 ns<br/>bytes"] --> S["SRAM caches<br/>1 to 15 ns<br/>megabytes"]
  S --> D["DRAM<br/>about 80 ns<br/>gigabytes"]
  D --> F["NAND flash<br/>about 80 µs<br/>terabytes"]` },
    'Between DRAM and flash the time grows a thousandfold. That is why a computer that runs out of memory and has to use its drive instead becomes so painfully slow.',
  ],
  security: [
    'Memory chips are so dense that their cells influence each other, and radiation or a weak cell can turn a bit round by itself.',
    { type: 'concepts', items: [
      { name: 'ECC memory', body: 'Error-correcting memory stores eight extra bits for every 64. With them, one wrong bit is repaired on the spot, and two are at least noticed. Servers use it, most home computers do not.' },
      { name: 'It really happens', body: 'In a large study of Google’s servers, more than 8% of memory modules showed errors within a year. Most were repaired by ECC and nobody noticed.' },
      { name: 'Disturbed neighbours', body: 'If one row is opened extremely often, neighbouring rows can lose charge and bits can flip. The effect is known as Rowhammer.' },
      { name: 'The answers', body: 'Memory chips count or sample activity and refresh endangered neighbours early. ECC catches many of the remaining flips. A higher refresh rate helps, at some cost in speed.' },
    ] },
    ...technically('The group that described Rowhammer in 2014 found flips in 110 of 129 tested DDR3 modules. ECC is no complete defence, because several bits in one word can flip. Note also that the “on-die ECC” of DDR5 repairs errors inside a chip, but does not protect the way to the processor. For that, a module needs its own extra chips.'),
  ],
  takeaways: [
    'SRAM is fast and large in area, DRAM is dense and must be refreshed, flash is permanent and wears out.',
    'Main memory answers late and delivers fast: tens of nanoseconds for the first byte, then tens of gigabytes a second.',
    'An open row is answered in a third of the time that a wrong open row takes.',
    'More channels mean more bandwidth, and the same latency.',
    'DDR, LPDDR, GDDR and HBM have the same cells, and differ in how they are connected.',
    'ECC repairs one wrong bit in a word and detects two.',
  ],
  check: { questions: [
    ask('two-modules', 'choice', 'You replace one 16 GB module by two of 8 GB with the same speed, in the right slots. What changes?',
      wrong('The first byte arrives sooner', 'Latency depends on the chips, not on their number.'),
      right('Twice as many bytes can flow per second', 'Two channels work side by side. Programs that move much data profit most.'),
      wrong('The computer has twice as much memory', 'Two times 8 GB is still 16 GB.')),
    ask('why-refresh', 'concept', 'Why does DRAM need refreshing and SRAM not?',
      right('A DRAM bit is a charge that leaks, an SRAM bit is a loop that renews itself', 'As long as there is power, the loop keeps pushing itself back into place.'),
      wrong('DRAM is older and less well made', 'Both are built with the best processes. The difference lies in the principle.'),
      wrong('SRAM is permanent', 'It forgets at once without power. It only needs no refreshing.')),
    ask('choose-memory', 'scenario', 'A sensor must keep its calibration values for ten years without a battery, and change them once a year. Which memory?',
      wrong('SRAM', 'It would lose them as soon as the power goes.'),
      right('EEPROM or a small area of flash', 'Permanent without power, and one write a year does not wear it out.'),
      wrong('Mask ROM', 'It is permanent, but the values could never be changed.')),
    ponder('calculate-module', 'practice', 'A module is labelled DDR4-3200 CL22. Calculate its bandwidth and its CAS latency in nanoseconds.', '3,200 million transfers of 8 bytes make 25.6 GB/s. The clock is half the transfer rate, 1,600 MHz, so one tick lasts 0.625 ns. 22 ticks are 13.75 ns. Compare that with DDR5-5600 CL46: 46 ticks of 0.357 ns are about 16.4 ns. The newer module has 75% more bandwidth, and its first byte comes no sooner.'),
    ponder('ladder', 'concept', 'If HBM is so fast, why is it not used as main memory in every computer?', 'It is expensive to stack chips and to connect them with thousands of tiny wires on a special carrier. The stack sits in the same package as the processor, so it can be neither exchanged nor extended. Its strength is bandwidth, and its latency is not much better than that of ordinary memory. A normal program waits for single scattered pieces of data and would hardly notice. A processor for neural networks reads enormous blocks, and there the price is worth it.'),
  ] },
  related: [
    { label: 'How a bit is stored', to: '/visualizations/memory-cells', why: 'SRAM, DRAM, flash and ROM, one bit each.' },
    { label: 'Cache and RAM', to: '/visualizations/memory-hierarchy', why: 'Watch what latency costs.' },
    { label: 'How caches work', to: '/learn/how-caches-work', why: 'The SRAM that hides the waiting.' },
  ],
  references: [
    cite('drepper', 'Cells of SRAM and DRAM, rows, columns and refreshing.'),
    cite('ddr5', 'Timing, bursts, page sizes and refresh of a real chip.'),
    cite('micronHbm', 'The maker’s figure for the bandwidth of one stack.'),
    cite('ampere', 'Bandwidth of the memory on one graphics card.'),
    cite('dramErrors', 'How often memory errors happen in servers.'),
    cite('rowhammer', 'Bits that flip because of activity in neighbouring rows.'),
    cite('flashWear', 'Blocks, pages and wear of flash.'),
  ],
} satisfies Lesson
