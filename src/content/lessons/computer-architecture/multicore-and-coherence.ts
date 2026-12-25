import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'multicore-and-coherence',
  intro: {
    what: 'A modern processor holds several cores, and each has [[cache|caches]] of its own. **Cache [[coherence]]** is the set of rules that makes sure they still agree on what is in memory.',
    why: 'Around 2004, clocks stopped getting faster, because the heat became too much. More transistors kept coming, so makers used them for more cores. Since then, a program becomes faster mainly by doing several things at once.',
    problem: 'Private copies are fast, and they can disagree. If core A changes a number while core B still reads its own old copy, a lock that says “occupied” would look free to somebody else.',
    where: 'In every phone, laptop and server. Even many microcontrollers now have two cores.',
    engineer: 'It explains why a program does not become eight times faster on eight cores, why two threads that never share a variable can still slow each other down, and why large servers care on which side of the board your data lies.',
  },
  simple: [
    { type: 'statement', text: 'Four people plan a party with one list on the wall. To save walking, each of them copies the part they need.' },
    'As long as they only read, copies are wonderful. Then Anna crosses out “music” on her copy and writes “band”. Ben still reads “music” and buys a stack of records. The copies have come apart.',
    'So they agree on a rule. **Before you change something, call out: everyone who has a copy of this line, tear it up!** Then you are the only one who has it, and may change it. When somebody needs the line later, you show them your new version.',
    'Cores do exactly that, by wire, for every little block of memory. It works so well that programs need not know about it. But it costs time. Shouting across the room takes far longer than looking at your own paper.',
    'You can already see what is fast and what is slow. If everybody reads the same line, nobody has to shout. If each works on lines of their own, nobody has to shout either. But if two people keep changing **the same line** in turns, they spend their time tearing and copying.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Core', body: 'A complete processor with registers, calculator and small caches of its own.', term: 'core' },
      { name: 'Hardware thread', body: 'A second set of registers in the same core. It can work when the first one waits. The technique is called simultaneous multithreading (SMT).' },
      { name: 'Private and shared cache', body: 'The small, fast levels belong to one core. The largest level is usually shared by several.' },
      { name: 'Cache line', body: 'The block, usually 64 bytes, in which data is fetched, kept and fought over.', term: 'cache-line' },
      { name: 'Coherence', body: 'All cores agree on the value of each memory location.', term: 'coherence' },
      { name: 'Atomic operation', body: 'Reading, changing and writing a value in one step that nobody can interrupt.', term: 'atomic' },
    ] },
    'Do not mix up cores and hardware threads. Two cores have two of everything. Two threads in one core share the calculators and the caches, and only fill the gaps of each other. That is why “8 cores, 16 threads” is worth clearly less than 16 cores.',
  ],
  inside: [
    { type: 'walk', title: 'One number, two cores', diagram: {
      label: 'Two cores, each with a private cache, joined by an interconnect to a shared cache and to main memory.',
      nodes: { a: ['Core A', 0, 0, 'logic'], ca: ['Cache of A', 1, 0, 'connection'], link: ['Interconnect', 1, 1, 'connection'], cb: ['Cache of B', 2, 0, 'connection'], b: ['Core B', 3, 0, 'logic'], shared: ['Shared cache', 2, 1, 'connection'], ram: ['Main memory', 3, 1, 'connection'] },
      links: ['a<>ca', 'ca<>link', 'cb<>link', 'b<>cb', 'link<>shared', 'shared<>ram'],
    }, steps: [
      { title: 'A reads first', body: 'Core A wants a number that says 5. It is in no cache, so its line comes from memory. A is the only one who has it.', technical: 'The line enters A’s cache in the state **Exclusive**: clean, and known to be the only copy.', at: ['a', 'ca', 'link', 'shared', 'ram'] },
      { title: 'B reads too', body: 'Now core B wants the same number. A’s cache notices and says: I have it as well. Both keep a copy, and both know that they are not alone.', technical: 'Both lines are now **Shared**. Reading costs nothing more, for any number of cores.', at: ['b', 'cb', 'link', 'ca'] },
      { title: 'A wants to write', body: 'A wants to make it 6. But a shared line must not be changed. So A sends a message: give up your copies.', technical: 'A “read for ownership”, or an upgrade if the data is already there. A has to wait for the answers, or at least for the certainty that the order is fixed.', at: ['a', 'ca', 'link', 'cb'] },
      { title: 'B loses its copy', body: 'B marks its line as worthless. A writes 6. Memory still says 5, and that is all right, because everybody now has to ask A.', technical: 'B’s line is **Invalid**. A’s is **Modified**: the only valid copy in the whole system.', at: ['ca', 'cb'] },
      { title: 'B reads again', body: 'B looks for the number, does not find it in its cache, and asks. A hands over the 6. Both have it again, and it is written down for all.', technical: 'A supplies the line and both go to Shared. In plain MESI the data is also written to memory or the shared cache. Variants with a fifth state avoid that.', at: ['b', 'cb', 'link', 'ca', 'shared'] },
      { title: 'If this goes on', body: 'If A and B now write in turns, the line travels back and forth each time. Every trip takes dozens to hundreds of ticks, for a sum that takes one.', technical: 'This is called ping-pong. It is the most common reason why a parallel program becomes slower with more cores.', at: ['ca', 'link', 'cb'] },
    ] },
    'The four states give the scheme its name, **MESI**: Modified, Exclusive, Shared, Invalid. Each line in each cache is in exactly one of them. If one copy is Modified or Exclusive, every other copy is Invalid. That single sentence is the whole promise.',
  ],
  deep: [
    ...simply(
      'There is a nasty special case. Remember that cores fight over **lines**, not over numbers. If Anna’s number and Ben’s number happen to be in the same line of 64 bytes, each change by one tears up the copy of the other, although they never look at each other’s number. This is **false sharing**. The cure is simple: put the two numbers further apart.',
      'We tried it. Two threads each counted to fifty million, in counters that lay side by side. Then the counters were moved into separate lines. On one computer, the second version took about an eighth of the time. Not one line of the actual work had changed.',
      'And more cores do not help with everything. If a tenth of a job can only be done by one person, then a hundred helpers make it at most ten times faster. The rest is waiting for that person.',
      { type: 'expand', title: 'Why do big servers have “near” and “far” memory?', text: 'A server can have two processors on one board, each with its own memory modules. Every core can use all of the memory. But what hangs on the other processor is a longer way off. Engineers call this NUMA, non-uniform memory access. A good operating system tries to keep a program and its data on the same side.' },
    ),
    ...technically(
      'The transitions, for one line in one cache. “Own” is an access by this core, “other” is one seen from outside:',
      { type: 'code', language: 'text', title: 'MESI in one table', code: 'state      own read   own write    other reads   other writes\nModified   stays M    stays M      -> S, supply  -> I, supply\nExclusive  stays E    -> M, quiet  -> S          -> I\nShared     stays S    -> M, ask    stays S       -> I\nInvalid    -> S or E  -> M, fetch  -             -', notes: [
        { line: 2, text: 'M is the only state in which memory is out of date. Whoever evicts such a line has to write it back.' },
        { line: 3, text: 'E exists for this one entry: a core that reads a value and then changes it needs no message, if nobody else has a copy.' },
        { line: 4, text: 'The expensive step. All other copies must be given up first.' },
      ] },
      'Small systems let every cache listen to a common ring or bus (**snooping**). With many cores that would be too much traffic, so a **directory** beside the shared cache records who holds which line, and only those are asked.',
      { type: 'code', language: 'c', title: 'False sharing, and its cure', code: '#include <stdatomic.h>\n\nstruct crowded {\n  atomic_long a;\n  atomic_long b;\n};\n\nstruct roomy {\n  _Alignas(64) atomic_long a;\n  _Alignas(64) atomic_long b;\n};', notes: [
        { line: 4, text: 'On 64-bit Linux, a and b are 8 bytes each, so both lie in one line. Two threads that count in a and in b slow each other down.' },
        { line: 9, text: 'Each counter now has a line of its own. The structure grows from 16 to 128 bytes, which is why you do this only where it matters.' },
      ] },
      'Coherence says something about **one** address. The order in which changes to **different** addresses become visible is another matter, the **memory model**. A core may let a load overtake an older store, and compilers reorder as well. So if one thread writes data and then sets a flag, another may see the flag first. The remedy is release and acquire: everything written before a release is visible to whoever has read the flag with an acquire. Locks do this for you. x86-64 keeps most orders by itself, while Arm and RISC-V allow more freedom, so a missing barrier may show up only on a phone.',
      { type: 'formula', tex: 'S = \\frac{1}{(1-p) + \\dfrac{p}{n} + c\\,(n-1)}', inputs: [
        { symbol: 'p', name: 'share of the work that can be split', unit: '', min: 0, max: 1, value: 0.95, step: 0.01 },
        { symbol: 'n', name: 'cores', unit: '', min: 1, max: 64, value: 8, step: 1 },
        { symbol: 'c', name: 'cost of coordination for each further core', unit: '', min: 0, max: 0.02, value: 0.002, step: 0.001 },
      ], result: { symbol: 'S', name: 'how many times faster', unit: '×', of: (v) => 1 / (1 - v.p + v.p / v.n + v.c * (v.n - 1)) }, say: (v, r) => `${r < 1 ? 'Slower than a single core.' : `${Math.round((100 * r) / v.n)}% of what ${v.n} ${v.n === 1 ? 'core' : 'cores'} could do.`} ${v.c > 0 ? `More than about ${Math.max(1, Math.round(Math.sqrt(v.p / v.c)))} cores would make it slower again.` : 'Without coordination this is Amdahl’s law.'}` },
      'The first two terms are Amdahl’s law. The third is a simple model of what this lesson is about: traffic that grows with the number of participants. It is an illustration and not a law, but the shape is real. Speed rises, flattens, and falls.',
      '**NUMA.** Linux groups processors and memory into nodes and publishes their distances. It prefers memory from the node on which a thread runs. A thread that is moved to another node keeps its old, now distant memory unless the kernel moves that too.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop with two kinds of core', body: 'Fast cores and thrifty cores share one memory and stay coherent. The operating system decides who works where.', to: '/how-things-work/case-studies/intel-core' },
      { title: 'Ryzen processors', body: 'The cores sit on one or two small chips of their own. Data from the cache of the other chip has a longer way.', to: '/how-things-work/case-studies/ryzen-family' },
      { title: 'Rack server', body: 'Two sockets, many cores, and memory on both sides. Databases pin their threads to one side.', to: '/how-things-work/rack-server' },
      { title: 'Web browser', body: 'It uses many processes and threads. Most of them read shared data, and write only to their own.' },
      { title: 'Graphics processor', body: 'Thousands of threads, and only loose coherence between them. It relies on work that does not need to talk.', to: '/learn/inside-a-gpu' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A processor with two cores, private caches, an interconnect with a directory, a shared cache, two memory controllers and a link to a second socket.',
      nodes: { core: ['Core with two threads', 0, 0, 'logic'], l1: ['Level 1 cache', 1, 0, 'connection'], l2: ['Level 2 cache', 2, 0, 'connection'], ring: ['Interconnect', 2, 1, 'connection'], l3: ['Shared level 3', 1, 1, 'connection'], controller: ['Memory controller', 3, 1, 'logic'], socket: ['Second processor', 2, 2, 'logic'] },
      links: ['core<>l1', 'l1<>l2', 'l2<>ring', 'ring<>l3', 'ring<>controller', 'ring<>socket'],
    }, components: [
      { id: 'core', name: 'Core with two threads', purpose: 'Runs programs.', how: 'Two sets of registers share one set of calculators. The system sees two processors.', technical: 'With SMT, buffers and caches are shared or divided. Total throughput usually rises by a fraction, and each thread alone becomes slower.', inputs: 'Instructions of two threads', outputs: 'Results', connects: 'Its private caches', topic: 'multicore-systems' },
      { id: 'l1', name: 'Level 1 cache', purpose: 'The core’s own notepad.', how: 'Tens of kilobytes, answers in a few ticks. Each line carries its MESI state.', inputs: 'Addresses', outputs: 'Data', connects: 'Core and level 2', topic: 'cache-memory' },
      { id: 'l2', name: 'Level 2 cache', purpose: 'A larger private store.', how: 'Often around a megabyte. Many messages from other cores can be answered here without disturbing the first level.', inputs: 'Misses from level 1', outputs: 'Lines', connects: 'Level 1 and the interconnect', topic: 'cache-memory' },
      { id: 'ring', name: 'Interconnect', purpose: 'Carries lines and messages between cores.', how: 'A ring, a grid or a switch in the middle.', technical: 'Requests for the same line are put into one order here. Coherence rests on that order.', inputs: 'Requests, answers, orders to invalidate', outputs: 'The same, at the right place', connects: 'All cores, shared cache, memory controllers', topic: 'bus-architecture' },
      { id: 'l3', name: 'Shared level 3 cache', purpose: 'A common store for several cores.', how: 'Tens of megabytes. What one core has fetched is close by for the next.', technical: 'It often doubles as the place of the directory, which records which core holds which line.', inputs: 'Misses from level 2', outputs: 'Lines', connects: 'The interconnect', topic: 'cache-memory' },
      { id: 'controller', name: 'Memory controller', purpose: 'Speaks to the memory modules.', how: 'Each processor has its own, so each has memory that is near.', inputs: 'Lines to read or write', outputs: 'Commands for DRAM', connects: 'Memory modules', topic: 'main-memory' },
      { id: 'socket', name: 'Second processor', purpose: 'More cores and more memory.', how: 'Joined by fast links that also carry the coherence messages.', technical: 'Together they form a NUMA system: one address space, different distances.', inputs: 'Requests from the other side', outputs: 'Lines and answers', connects: 'The first processor', common: 'Servers and workstations', topic: 'server-cpu-memory' },
    ] },
  ],
  system: [
    'Coherence is the foundation on which locks stand. A [[mutex]] is in the end a number in memory that is changed with an [[atomic]] operation. Because only one core can own the line, only one can win.',
    { type: 'mermaid', label: 'State diagram of a cache line with the states invalid, exclusive, shared and modified, and the events that lead from one to another.', caption: 'The life of one cache line, seen from one core.', code: `stateDiagram-v2
  [*] --> Invalid
  Invalid --> Exclusive: read, nobody has it
  Invalid --> Shared: read, others have it
  Invalid --> Modified: write
  Exclusive --> Modified: write, no message
  Exclusive --> Shared: another core reads
  Shared --> Modified: write, others give up
  Modified --> Shared: another core reads
  Shared --> Invalid: another core writes
  Exclusive --> Invalid: another core writes
  Modified --> Invalid: another core writes` },
    'The operating system plays along. It tries to bring a thread back to the core whose caches still know it, spreads busy threads over real cores before it uses their second threads, and keeps memory near.',
  ],
  security: [
    'Whoever shares something can also observe something. Cores share a cache, and threads in one core share nearly everything.',
    { type: 'concepts', items: [
      { name: 'Neighbours in one core', body: 'Two hardware threads compete for the same units and caches. From the delays, one can draw conclusions about the other.' },
      { name: 'Keeping strangers apart', body: 'Linux can schedule cores so that only programs that trust each other share one at the same time. Some operators of clouds switch the second threads off, or never give one core to two customers.' },
      { name: 'Races', body: 'If two threads change the same data without a lock, the result depends on luck. Such mistakes can be exploited, and they hide well, because they appear only sometimes.', term: 'race-condition' },
      { name: 'Failure', body: 'A program that is right on one core can hang or lose data on eight. Test with more threads than you expect to need.' },
    ] },
  ],
  takeaways: [
    'Each core has private copies of memory. Coherence makes them agree.',
    'Reading together is free. Before writing, a core must be the only owner of the line.',
    'MESI has four states: Modified, Exclusive, Shared, Invalid.',
    'The unit is the line of 64 bytes. Two unrelated numbers in one line slow each other down.',
    'Order between different addresses is a separate question. Locks and atomic operations answer it.',
    'More cores help only with the part that can be split, and coordination costs grow.',
  ],
  check: { questions: [
    ask('who-may-write', 'concept', 'What must a core do before it changes a line that others also hold?',
      wrong('Copy the new value into all other caches', 'Some old designs did that. MESI removes the copies, because the others may never need the value again.'),
      right('Make sure that all other copies are given up', 'Then it is the only owner. The others fetch the line again if they need it.'),
      wrong('Write the value to main memory first', 'Memory may stay out of date for a long time. The owner answers for it.')),
    ask('threads-cores', 'choice', 'A processor has 8 cores and 16 threads. What does that mean?',
      wrong('It has 16 complete processors', 'Only 8 sets of calculators and private caches exist.'),
      right('Each core keeps two sets of registers and fills the gaps of one thread with the other', 'That raises throughput somewhat, but far from double.'),
      wrong('No more than 16 programs can be open', 'The system can run thousands of threads in turns.')),
    ask('slower-with-more', 'scenario', 'A program counts events with one counter for each thread, all in one small array. With one thread it is fast, with eight it is slower. What is the likely reason?',
      wrong('The threads overwrite each other’s counts', 'Each has its own counter. The results are right, only slow.'),
      right('The counters share cache lines', 'Eight counters of 8 bytes are exactly one line of 64 bytes. It is torn from core to core with each count.'),
      wrong('Arrays cannot be used by several threads', 'They can. It depends on how their parts lie in memory.')),
    ponder('trace-mesi', 'practice', 'Core A reads x, core B writes x, core A reads x again. Write down the state of the line in both caches after each step.', 'After A reads: A Exclusive, B Invalid, because nobody else has a copy. After B writes: A Invalid, B Modified. B asked for the line and for ownership, and A had to give it up. After A reads again: both Shared. B supplied the new value, and the line is clean again in the shared cache or in memory.'),
    ponder('design-counter', 'practice', 'You need a counter that all 32 threads of a server increase millions of times a second, and that somebody reads once a minute. How would you build it?', 'Give each thread a counter of its own, in its own cache line. Adding is then a private matter and causes no traffic at all. Whoever wants the total adds up the 32 numbers. That read is slower than reading one counter, but it happens once a minute and not millions of times a second. The Linux kernel uses the same idea in its per-processor counters.'),
  ] },
  related: [
    { label: 'Two cores, one number', to: '/visualizations/cache-coherence', why: 'Read and write from both sides, and watch the states change.' },
    { label: 'Locks, races and deadlocks', to: '/learn/locks-and-deadlocks', why: 'What programs build on top of coherence.' },
    { label: 'Race condition', to: '/visualizations/race-condition', why: 'What happens without atomic operations.' },
  ],
  references: [
    cite('drepper', 'MESI, the cost of ownership, and false sharing.'),
    cite('kernelNuma', 'Nodes, distances and local memory in Linux.'),
    cite('kernelCoreSched', 'Sharing a core only between tasks that trust each other.'),
    cite('kernelBarriers', 'Order between different addresses.'),
  ],
} satisfies Lesson
