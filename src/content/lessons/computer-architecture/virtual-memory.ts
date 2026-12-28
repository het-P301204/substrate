import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'virtual-memory',
  intro: {
    what: 'The addresses in a program are not real places in memory. They are **virtual addresses**. For every single access, the processor looks up in a table which real, **physical address** stands behind them.',
    why: 'Hundreds of programs share one memory. None of them knows where there is room, and none must be able to read or damage another. A layer of translation in between solves both at once.',
    problem: 'Every instruction and every piece of data needs a translation, billions of times a second. The table for it lies in memory, and memory is slow. The trick has to cost almost nothing, or it would be useless.',
    where: 'In PCs, phones, servers, televisions, routers. Small microcontrollers do without it, and that is one of the clearest lines between the two worlds.',
    engineer: 'It explains crashes with “access violation” or “segmentation fault”, how a program can be promised more memory than there is, why huge data sets are sometimes strangely slow, and what a kernel does when a page is missing.',
  },
  simple: [
    { type: 'statement', text: 'In a hotel, every guest has a key that says “Room 1”. And every key opens a different door.' },
    'Sounds like chaos, but it is practical. Each guest is told: your suite has the rooms 1, 2, 3 and so on. The guest never has to ask which rooms are free. At the reception lies a list: “Guest A, room 1, is really door 507. Guest B, room 1, is really door 212.”',
    'A computer does this with memory. Each program gets an **address space** that belongs to it alone and always looks the same, neat and empty. The list at the reception is the **[[page-table]]**, and the kernel writes it. The porter who looks things up at lightning speed is a part of the processor called the **[[mmu|memory management unit]]**.',
    'Three good things follow from it. Guest A **cannot even name** the rooms of guest B, because there is no key for them. The hotel may use any free door, and the guest never notices when things are moved. And the reception may promise a hundred rooms although only ten are ready: a room is prepared at the moment the guest first opens the door.',
    'To keep the list short, it is not kept byte by byte. Memory is handed out in blocks of 4 kilobytes, called **pages**.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Virtual address', body: 'The address a program uses. Two programs can use the same one and mean different things.', term: 'virtual-memory' },
      { name: 'Physical address', body: 'The real place in the memory chips. Ordinary programs never get to see it.' },
      { name: 'Address space', body: 'All the virtual addresses of one program, with everything that has been put there: code, data, [[heap]], [[stack]].', term: 'address-space' },
      { name: 'Page and frame', body: 'A block of virtual addresses, and the equally large block of physical memory that stands behind it. Usually 4 KB.', term: 'page' },
      { name: 'Page table', body: 'The list that leads from page to frame, with the rights for each page.', term: 'page-table' },
      { name: 'TLB', body: 'A small cache of translations used lately. It answers nearly all requests.', term: 'tlb' },
    ] },
    'An address has two parts, like a page number and a line number in a book. With pages of 4,096 bytes, the lowest 12 bits say **where in the page**. They never change. Only the upper part, the **page number**, is translated.',
    'Say a program reads address 8,200. That is page 2, byte 8, because 2 × 4,096 = 8,192. If the table says that page 2 lies in frame 7, the real address is 7 × 4,096 + 8 = 28,680. That is all there is to it.',
  ],
  inside: [
    { type: 'walk', title: 'One access, with all that can happen', diagram: {
      label: 'A program’s address goes to the memory management unit. It asks the TLB, then the page table in memory. A fault goes to the kernel. A valid translation leads to cache and memory.',
      nodes: { program: ['Program', 0, 0, 'code'], mmu: ['MMU', 1, 0, 'logic'], tlb: ['TLB', 1, 1, 'logic'], table: ['Page table', 2, 1, 'connection'], memory: ['Cache and memory', 2, 0, 'connection'], kernel: ['Kernel', 3, 1, 'code'], drive: ['Drive', 3, 2, 'matter'] },
      links: ['program>mmu: virtual', 'mmu<>tlb: known?', 'mmu>memory: physical', 'tlb<>table: page walk', 'table<>kernel: page fault', 'kernel<>drive'],
    }, steps: [
      { title: 'An address', body: 'The program wants to read something, and names a virtual address. The MMU cuts off the last twelve bits and keeps the page number.', at: ['program', 'mmu'] },
      { title: 'Ask the short list first', body: 'The TLB remembers some hundreds or thousands of pages that were used lately. If this page is among them, the answer comes in the same tick.', technical: 'The TLB is searched while the first-level cache is already being read. That works because the set number of the cache lies within the 12 bits that do not change.', at: ['mmu', 'tlb'] },
      { title: 'Otherwise, walk through the table', body: 'If not, the processor reads the page table in memory. It has several levels, like country, town, street, house. That takes four steps instead of one.', technical: 'A hardware page walker on x86-64 and Arm. Each step reads one 8-byte entry, usually from the caches. The result goes into the TLB.', at: ['tlb', 'table'] },
      { title: 'May you do that?', body: 'Each entry says what is allowed: reading, writing, running as code, and whether a program may use it at all or only the kernel.', technical: 'The bits are checked in the TLB on every access, at no extra cost. A violation raises the same exception as a missing page, with a code that names the reason.', at: ['mmu', 'tlb'] },
      { title: 'Go to the real place', body: 'With the frame number and the old last twelve bits, the real address is complete. Now the data itself is fetched.', at: ['mmu', 'memory'] },
      { title: 'If the page is not there', body: 'The table says “not present”. The processor stops the instruction and calls the kernel. This is a **[[page-fault]]**, and it is usually nothing bad.', technical: 'The kernel looks up what belongs there. A fresh page of zeros, a piece of a file, a page from [[swap]], or a private copy. It puts a frame in place, corrects the entry and lets the very same instruction run again.', at: ['table', 'kernel', 'drive'] },
      { title: 'If nothing belongs there', body: 'Sometimes the program has simply made a mistake, and nothing was ever promised at this address. Then the kernel ends it: “segmentation fault” on Linux, “access violation” on Windows.', at: ['kernel', 'program'] },
    ] },
    'A page fault that needs only a fresh page costs around a microsecond. One that has to wait for an SSD costs some hundred times more. The program notices neither, except by the clock.',
  ],
  deep: [
    ...simply(
      'Why does the table have several levels? Because one long list would be absurdly large. An address space on a modern PC has 128 terabytes for each program, and nearly all of it is empty. A list with a line for every possible page would itself be larger than your whole memory.',
      'So it works like a telephone book for the whole world that is only printed where people live. The first level has a line for each country. If a program uses nothing in “country 200”, that line is empty, and the thousands of pages below it do not exist.',
      'And the four steps? They would make every access five times slower, if it were not for the TLB. Programs stay in the same few pages for a long time, so it finds the answer in well over 99 cases out of 100. Only programs that jump wildly through gigabytes of data feel the walk.',
      { type: 'expand', title: 'Can a page be larger?', text: 'Yes. Besides 4 KB, x86-64 knows pages of 2 MB and 1 GB. One entry then covers far more, and the TLB reaches further. The price is waste: whoever needs 5 KB occupies 2 MB. Systems use them for databases, virtual machines and other programs with large, dense data.' },
    ),
    ...technically(
      'x86-64 with four levels uses 48 bits: 12 for the offset, and four times 9 for the levels. Each table fills one page with 512 entries of 8 bytes. A flat table for 2³⁶ pages would need 512 GiB. Newer processors can add a fifth level, for 57 bits. Here is how an address falls apart:',
      { type: 'code', language: 'c', title: 'Taking a virtual address apart', code: '#include <stdint.h>\n#include <stdio.h>\n\nint main(void) {\n  uint64_t a = 0x7F3A1B2C4D5E;\n  unsigned offset = a & 0xFFF;\n  printf("offset %u\\n", offset);\n  for (int level = 1; level <= 4; level++) {\n    unsigned index = (a >> (12 + 9 * (level - 1))) & 0x1FF;\n    printf("level %d entry %u\\n", level, index);\n  }\n}', notes: [
        { line: 6, text: 'The lowest 12 bits, hexadecimal D5E, or 3422. They reach physical memory unchanged.' },
        { line: 9, text: 'Nine bits for each level: 196, 217, 232 and 254, from the lowest level upwards. The walk begins at the top, with entry 254.' },
      ] },
      'How much memory can be used without a walk is the **reach** of the TLB, the number of entries times the size of a page:',
      { type: 'formula', tex: 'R = N \\cdot P', inputs: [
        { symbol: 'N', name: 'entries in the TLB', unit: '', min: 32, max: 8192, value: 1536, log: true },
        { symbol: 'P', name: 'size of a page', unit: 'B', min: 4096, max: 2097152, value: 4096, log: true },
      ], result: { symbol: 'R', name: 'memory within reach', unit: 'B', of: (v) => v.N * v.P }, say: (v, r) => `${r < 1e8 ? 'A program that jumps through more than this keeps walking the tables.' : 'Large enough for most programs.'} With pages of 2 MB, the same entries would reach ${(v.N * 2097152 / 2 ** 30).toFixed(1)} GiB.` },
      '**An entry** holds the frame number and a handful of bits: present, writable, user or kernel only, no-execute, and two that the processor sets by itself: accessed and dirty. The kernel reads those two to find out which pages are used and which have to be written back before they are given up.',
      '**Switching** to another process means loading a new address of the top-level table (register CR3 on x86-64). Old translations must not be used after that. Entries therefore carry a tag for the address space, so that the TLB need not be emptied each time. If a kernel takes a mapping away, it has to tell all other cores as well, which is called a TLB shootdown and is expensive.',
      '**Segmentation**, the older idea, worked with a start address and a length for each part of a program: one for code, one for data, one for the stack. It needs only a few registers. But parts of different size leave gaps of awkward size in memory, while pages all fit everywhere. x86 processors once combined both. In 64-bit mode, segments start at zero and have no limit, with two exceptions that systems use to find the data of the current thread. Only the name in “segmentation fault” remains.',
      'Files can be mapped into an address space as well, and several processes can share a frame. The lesson about paging and swapping follows that further.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Starting a program', body: 'Its file is not read as a whole. Its pages are only promised, and those that are touched arrive one by one. That is why a huge program can start in a moment.', to: '/learn/paging-and-swapping' },
      { title: 'Libraries', body: 'A library that fifty programs use lies in memory once. Fifty page tables point to it, and the address need not be the same in each.' },
      { title: 'Virtual machine', body: 'It has two layers: the guest’s tables, and those of the host. Processors can walk through both in one go.', to: '/learn/virtual-machines' },
      { title: 'Phone', body: 'With each app in an address space of its own, a crash in one leaves the others alone.', to: '/how-things-work/smartphone' },
      { title: 'Microcontroller', body: 'No translation. An address is a place, and a wrong one can overwrite anything. Some have at least a unit that forbids certain ranges.', to: '/learn/what-is-a-microcontroller' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of address translation: core, TLB, page walker, page tables in memory, the register that points to them, the kernel, and physical frames.',
      nodes: { core: ['Core', 0, 0, 'logic'], tlb: ['TLB', 1, 0, 'logic'], walker: ['Page walker', 2, 0, 'logic'], base: ['Table register', 2, 1, 'code'], tables: ['Page tables', 3, 0, 'connection'], kernel: ['Kernel', 3, 1, 'code'], frames: ['Frames', 1, 1, 'matter'] },
      links: ['core>tlb', 'tlb<>walker: on a miss', 'walker>tables', 'base>walker: where to begin', 'kernel>tables: writes', 'kernel>base: at a switch', 'tlb>frames: physical'],
    }, components: [
      { id: 'core', name: 'Core', purpose: 'Names virtual addresses.', how: 'For each instruction it fetches, and each value it loads or stores.', inputs: 'Data', outputs: 'Virtual addresses', connects: 'The TLB', topic: 'cpu-architecture' },
      { id: 'tlb', name: 'TLB', purpose: 'Makes translation nearly free.', how: 'Compares the page number with all entries of a set, and delivers frame and rights.', technical: 'Two levels are usual: some dozens of entries that answer at once, and one to several thousand behind them.', inputs: 'Page number', outputs: 'Frame number, or a miss', connects: 'Core, walker, caches', topic: 'virtual-memory' },
      { id: 'walker', name: 'Page walker', purpose: 'Finds what the TLB does not know.', how: 'Reads one entry for each level, and follows it to the next table.', technical: 'Small caches for the upper levels often shorten the walk to a single access.', inputs: 'Page number', outputs: 'A new entry for the TLB, or a fault', connects: 'TLB and page tables', topic: 'virtual-memory' },
      { id: 'base', name: 'Table register', purpose: 'Says which address space is active.', how: 'Holds the physical address of the top table. Changing it changes the whole world for the program.', technical: 'CR3 on x86-64, TTBR on Arm, satp on RISC-V. Only the kernel may write it.', inputs: 'A value from the kernel', outputs: 'The start of the walk', connects: 'Walker', topic: 'process-management' },
      { id: 'tables', name: 'Page tables', purpose: 'Hold the truth.', how: 'A tree of pages, each with 512 entries.', inputs: 'Changes by the kernel', outputs: 'Entries', connects: 'Walker and kernel', common: 'A few megabytes for a large program', topic: 'virtual-memory' },
      { id: 'kernel', name: 'Kernel', purpose: 'Decides who gets what.', how: 'Hands out frames, sets rights, and handles every page fault.', inputs: 'Faults and requests', outputs: 'New entries', connects: 'Page tables', topic: 'memory-management' },
      { id: 'frames', name: 'Frames', purpose: 'The real memory.', how: 'Blocks of 4 KB in the memory chips, in no particular order.', inputs: 'Physical addresses', outputs: 'Data', connects: 'Caches', topic: 'main-memory' },
    ] },
  ],
  system: [
    'Virtual memory is a joint work. The processor does the frequent part, the translation, at full speed. The kernel does the rare part, the decisions, in software. A page fault is the place where one hands over to the other.',
    { type: 'mermaid', label: 'A flowchart of a memory access: TLB hit, page walk, rights check, and page fault with its possible outcomes.', caption: 'Nearly every access ends at the first arrow. The rest happens seldom enough not to matter.', code: `flowchart TB
  A["Virtual address"] --> T{"In the TLB?"}
  T -->|yes| R{"Allowed?"}
  T -->|no| W{"In the page table?"}
  W -->|yes| R
  W -->|no| K["Page fault:<br/>kernel looks"]
  K -->|promised| L["Fetch or make the page,<br/>try again"]
  K -->|never promised| X["End the program"]
  R -->|yes| M["Physical memory"]
  R -->|no| K` },
    'The caches behind it mostly work with physical addresses, so two processes that share a frame also share its cache lines. And devices with [[dma|DMA]] can have a translation of their own, so that a network card reaches only the buffers meant for it.',
  ],
  security: [
    'Between two programs there is no wall of stone. There is only the fact that no entry in the table leads across. That is enough, as long as nobody but the kernel can write the table.',
    { type: 'concepts', items: [
      { name: 'Rights for each page', body: 'Code can be read and run, but not changed. Data can be changed, but not run. So text that somebody sends cannot simply become a program.' },
      { name: 'The guarded page', body: 'The page at address 0 is never handed out. A program that follows an empty pointer crashes at once, instead of reading nonsense.' },
      { name: 'Random places', body: 'Systems put code, stack and heap at a different place at each start. Whoever wants to abuse a mistake does not know where anything is.' },
      { name: 'Two tables', body: 'Since the Meltdown flaw of 2018, many systems show almost nothing of the kernel in a program’s table, on processors that need it. Each crossing then costs a little more.' },
    ] },
  ],
  takeaways: [
    'Programs use virtual addresses. A table that the kernel writes leads from each page to a physical frame.',
    'The last 12 bits stay as they are. Only the page number is translated.',
    'The TLB remembers translations and answers nearly always. Without it, every access would need several.',
    'Tables have several levels, so that empty regions cost nothing.',
    'A page fault is usually a page that arrives on demand. Only an address that was never promised ends the program.',
    'Rights on pages are what keeps programs apart.',
  ],
  check: { questions: [
    ask('same-address', 'concept', 'Two programs both write to address 4096. What happens?',
      wrong('The second overwrites the first', 'That would be so without virtual memory, as on a small microcontroller.'),
      right('Each writes to its own frame', 'The same virtual address leads to different physical places, because each has its own page table.'),
      wrong('The second is stopped by the kernel', 'It does nothing wrong. The address belongs to its own space.')),
    ask('fault-bad', 'choice', 'A program has just asked for 100 MB and touches the first byte. There is a page fault. What does that mean?',
      wrong('The program has a bug', 'It used an address that had been promised to it.'),
      right('The kernel now puts the first page in place, and the program goes on', 'Memory is handed out when it is touched, page by page.'),
      wrong('The memory chips are full', 'Then the kernel would have to give up another page first. The fault itself does not say so.')),
    ask('big-jumps', 'scenario', 'A program reads single numbers at random places in 20 GB of data. Nearly all the time goes into waiting. Larger pages make it clearly faster. Why?',
      wrong('Larger pages load faster from memory', 'Only one line of 64 bytes is fetched each time, whatever the size of the page.'),
      right('The TLB now covers more memory, so fewer page walks are needed', 'With small pages, nearly every access had to look through the tables first.'),
      wrong('The data becomes smaller', 'It stays at 20 GB, whatever the size of the pages.')),
    ponder('translate', 'practice', 'Pages have 4,096 bytes. The table says: page 0 in frame 5, page 1 in frame 2, page 2 missing, page 3 in frame 9. What happens at the addresses 100, 5,000, 9,000 and 12,288?', '100 is page 0, byte 100: 5 × 4,096 + 100 = 20,580. 5,000 is page 1, byte 904, because 5,000 − 4,096 = 904: 2 × 4,096 + 904 = 9,096. 9,000 is page 2, byte 808, and page 2 is missing: a page fault, and the kernel decides. 12,288 is exactly 3 × 4,096, so page 3, byte 0: 9 × 4,096 = 36,864.'),
    ponder('why-not-bytes', 'concept', 'Why is memory translated in pages of 4 KB, and not byte by byte or in blocks of 100 MB?', 'A table with a line for every byte would be larger than the memory it describes. Blocks of 100 MB would give a short table and an excellent TLB, but the smallest program would occupy 100 MB, and moving a block to the drive would take ages. 4 KB was a good middle in the 1980s. Today, with a thousand times more memory, it is rather small, which is why systems also use larger pages.'),
  ] },
  related: [
    { label: 'From a virtual to a physical address', to: '/visualizations/address-translation', why: 'Choose an address, and follow it through TLB and tables.' },
    { label: 'Virtual memory', to: '/visualizations/virtual-memory', why: 'Two programs, and a page that is missing.' },
    { label: 'Explore virtual memory', to: '/systems/projects/explore-virtual-memory', why: 'Prove it with a small program on Linux.' },
  ],
  references: [
    cite('ostepPaging', 'Pages, frames, and what an entry contains.'),
    cite('ostepTlb', 'Why translation needs a cache of its own.'),
    cite('ostepTables', 'Tables with several levels.'),
    cite('ostepSegments', 'Segmentation and the gaps it leaves.'),
    cite('kernelX86Mm', 'The size of address spaces in Linux on x86-64.'),
    cite('kernelHugepage', 'Pages of 2 MB, and when Linux uses them.'),
  ],
} satisfies Lesson
