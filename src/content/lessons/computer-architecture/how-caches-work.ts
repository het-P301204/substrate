import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-caches-work',
  intro: {
    what: 'A **[[cache]]** is a small, fast memory that keeps copies of what the processor has used lately. If the next request is among them, that is a **hit**, and it takes a few ticks. If not, it is a **miss**, and the processor may wait for hundreds.',
    why: 'Processors became much faster than main memory. Without caches, a modern core would spend nearly all of its time waiting.',
    problem: 'The cache is thousands of times smaller than the memory behind it. It has to guess what will be needed, find it at once, and decide what to throw out, all within a nanosecond and without any help from the program.',
    where: 'In every processor above the simplest microcontrollers, usually in three levels. The same idea returns in browsers, databases, drives and whole networks.',
    engineer: 'Two programs with the same number of steps can differ tenfold in speed because of caches alone. If you know how addresses are sorted into them, you can often make a program fast by changing the order of two lines.',
  },
  simple: [
    { type: 'statement', text: 'Your desk holds ten books. The library across the street holds a million.' },
    'You are writing an essay. Fetching a book takes ten minutes, and reaching for one on the desk takes a second. So you do not carry a book back after each sentence. You keep it, because you will **probably need it again soon**.',
    'And when you go over anyway, you bring its **neighbours** from the shelf as well. If you needed volume 3, you may well want volume 4 next.',
    'Those two habits are the whole secret. Programs repeat themselves, because of loops, and they walk through things in order, because of lists. Engineers call it **locality**. A cache keeps what was used, and always fetches a whole block of 64 bytes, not just the one it was asked for.',
    'Then the desk is full. Which book goes back? A good rule is: **the one you have not touched for the longest time.** That is not always right, but it is right often enough.',
    'Now imagine a second, larger table in the next room, and a bookcase in the hall. Things that leave your desk go there first. That is why processors have three levels of cache: a tiny one, a medium one, and a large one that all cores share.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Line', body: 'The block that a cache fetches and keeps as a whole, usually 64 bytes.', term: 'cache-line' },
      { name: 'Hit and miss', body: 'Found, or not found. The share of misses is the miss rate.' },
      { name: 'Locality in time', body: 'What was used a moment ago will probably be used again.' },
      { name: 'Locality in space', body: 'What lies beside it will probably be used next.' },
      { name: 'Set', body: 'A small group of places. The address decides which group a line belongs to, and it may take any place in it.' },
      { name: 'Eviction', body: 'Throwing out a line to make room.' },
    ] },
    'Caches are made of [[sram|SRAM]], six transistors for each bit. A small one is faster than a large one, because its wires are shorter. That is why there are **levels**: L1 for each core, some tens of kilobytes, one half for instructions and one for data. L2 for each core, around a megabyte. L3 for several cores together, tens of megabytes.',
    'Agner Fog lists the times of AMD’s Zen 5: 4 ticks for L1, 14 for L2, about 55 for L3. Main memory takes hundreds. The steps are uneven, and the last one is by far the worst.',
  ],
  inside: [
    { type: 'walk', title: 'Is it there?', diagram: {
      label: 'An address is split into tag, set number and offset. The set number picks a set, the tags of its lines are compared, and on a miss the line comes from the next level.',
      nodes: { address: ['Address', 0, 0, 'code'], index: ['Set number', 1, 0, 'code'], set: ['One set of lines', 2, 0, 'logic'], compare: ['Compare tags', 2, 1, 'logic'], hit: ['Hit: pick bytes', 1, 1, 'machines'], next: ['Next level', 3, 1, 'connection'], victim: ['Choose a victim', 3, 0, 'code'] },
      links: ['address>index', 'index>set', 'set>compare', 'compare>hit: found', 'compare>next: missing', 'next>victim', 'victim>set: new line'],
    }, steps: [
      { title: 'Cut up the address', body: 'The last few bits say which byte inside a line is meant. The bits before them say in which set to look. All the rest is a name tag.', technical: 'With lines of 64 bytes, the lowest 6 bits are the offset. A cache of 32 KB with 8 places in each set has 32,768 ÷ 64 ÷ 8 = 64 sets, so the next 6 bits are the index.', at: ['address', 'index'] },
      { title: 'Go to one set', body: 'The cache does not search everywhere. It looks in one small group only, because the line could not be anywhere else.', at: ['index', 'set'] },
      { title: 'Compare the name tags', body: 'Every line in the group has a tag that says where it came from. All of them are compared at the same time.', technical: 'Eight comparators work in parallel. While they do, the data of all eight lines is already being read, and the right one is chosen at the end.', at: ['set', 'compare'] },
      { title: 'Hit', body: 'One tag fits. The wanted bytes are cut out of the line and go to the core.', at: ['compare', 'hit'] },
      { title: 'Miss', body: 'No tag fits. The request goes to the next level, and if need be all the way to main memory. The core tries to do something else in the meantime.', technical: 'Modern caches keep serving hits while misses are open, and can have a dozen or more misses under way.', at: ['compare', 'next'] },
      { title: 'Make room', body: 'The new line belongs into this one set. If all its places are taken, one has to go. If it had been changed, it is first written to the next level.', technical: 'Usually an approximation of “least recently used”. Exact order for 8 or 16 lines would need too many bits and too much time.', at: ['next', 'victim', 'set'] },
    ] },
    'Take a real address: hexadecimal `1A2C4`, in the cache of 32 KB from above. Its last 6 bits are 4, so the fifth byte of its line is meant. The next 6 bits are 11, so it belongs in set 11. What is left, `1A`, is the tag. Every address that ends in the same twelve bits falls into the same set. If a program needs more than eight of those at once, they push each other out, although the rest of the cache may be empty.',
  ],
  deep: [
    ...simply(
      'What does this mean for somebody who writes programs? Mostly one thing: **walk through your data in the order in which it lies in memory.** A table is stored row by row. If you add it up row by row, one fetch serves sixteen numbers. If you add it up column by column, you jump to a new line each time, and use one number of each fetched block.',
      'We measured this with a table of 5,000 by 5,000 numbers, on one computer. Column by column took about twenty times as long. Same numbers, same sum, same count of additions.',
      'Writing is a little more delicate. When the processor changes a number, does it go to main memory at once? Most caches say: no, I will note that my copy is newer, and write it back when I have to throw the line out. That saves many trips.',
      { type: 'expand', title: 'Why is a program faster when you start it a second time?', text: 'The first time, its files come from the drive. The system keeps them in free memory, because they might be needed again. That is a cache as well, one step further down, looked after by the operating system. The idea is the same at every level: keep a copy of what was used, close to where it is needed.' },
    ),
    ...technically(
      'The average time follows from the chain of levels. With the latencies of Zen 5 as an example:',
      { type: 'formula', tex: 't = 4 + m_1\\left(14 + m_2\\left(55 + m_3\\,t_m\\right)\\right)', inputs: [
        { symbol: 'm_1', name: 'miss rate of L1', unit: '', min: 0, max: 0.5, value: 0.05, step: 0.01 },
        { symbol: 'm_2', name: 'share of those that also miss L2', unit: '', min: 0, max: 1, value: 0.3, step: 0.05 },
        { symbol: 'm_3', name: 'share of those that also miss L3', unit: '', min: 0, max: 1, value: 0.4, step: 0.05 },
        { symbol: 't_m', name: 'extra ticks for main memory', unit: 'cycles', min: 100, max: 600, value: 300, step: 20 },
      ], result: { symbol: 't', name: 'average time of an access', unit: 'cycles', of: (v) => 4 + v.m_1 * (14 + v.m_2 * (55 + v.m_3 * v.t_m)) }, say: (v, r) => `${(100 * v.m_1 * v.m_2 * v.m_3).toPrecision(2)}% of all accesses reach main memory, and they cause ${Math.round((100 * v.m_1 * v.m_2 * v.m_3 * v.t_m) / r)}% of the time. A core that finds other work meanwhile hides a part of it.` },
      { type: 'code', language: 'c', title: 'The order of two loops', code: 'static int a[5000][5000];\n\nlong by_rows(void) {\n  long sum = 0;\n  for (int r = 0; r < 5000; r++)\n    for (int c = 0; c < 5000; c++)\n      sum += a[r][c];\n  return sum;\n}\n\nlong by_columns(void) {\n  long sum = 0;\n  for (int c = 0; c < 5000; c++)\n    for (int r = 0; r < 5000; r++)\n      sum += a[r][c];\n  return sum;\n}', notes: [
        { line: 6, text: 'Neighbours in memory. One miss for every 16 numbers, and the hardware sees the pattern and fetches ahead.' },
        { line: 14, text: 'Each step jumps 20,000 bytes. One column touches 5,000 different lines, about 320 KB, more than L1 can hold.' },
      ] },
      '**Placement.** With one place per set, a cache is **direct mapped**: quick, and prone to conflicts. With one set only, it is **fully associative**: no conflicts, and far too many comparisons except for a very small one. Eight to sixteen ways are the usual compromise. Misses fall into three kinds: **compulsory** (the first use), **capacity** (too much data) and **conflict** (too much in one set).',
      '**Replacement.** Least recently used is good for repetition, and fails badly for one pattern: a loop over nine lines in a set of eight. Each line is thrown out just before it is needed again, and nothing ever hits. Real caches therefore mix in other rules, and some insert new lines as “soon to go” until they prove useful.',
      '**Writing.** **Write-through** sends each change on at once. The next level is always up to date, and the traffic is heavy. **Write-back** marks the line as dirty and sends it on only at eviction. On a write miss, a write-back cache usually fetches the line first (**write-allocate**), because only part of it is changed.',
      '**Prefetching.** Hardware watches for steady steps through memory and fetches lines before they are asked for. It hides most of the latency for lists, and helps nothing with pointers that lead anywhere. This is why an array usually beats a linked list, even when theory calls them equal.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Games and simulations', body: 'Data that is used together is stored together: all positions in one array, all colours in another. Then each fetched line is full of useful numbers.' },
      { title: 'Processors with extra cache', body: 'Some Ryzen models carry a second chip of cache on top. Games gain, and many other programs hardly do.', to: '/how-things-work/case-studies/ryzen-family' },
      { title: 'Web browser', body: 'It keeps pictures of pages you have visited. A visit next week is a hit, if nobody has thrown them out.', to: '/learn/connecting-to-the-internet' },
      { title: 'Microcontroller', body: 'Many have no data cache at all. Their SRAM is as fast as the core, and every access takes the same known time.', to: '/engineering/handbook/cortex-m' },
      { title: 'A cache to play with', body: 'Four lines in front of a memory, and a list of addresses that you choose.', to: '/visualizations/memory-hierarchy' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The three levels of cache around a core, with a prefetcher, a write buffer and main memory.',
      nodes: { core: ['Core', 0, 0, 'logic'], l1i: ['L1 for instructions', 1, 0, 'code'], l1d: ['L1 for data', 0, 1, 'connection'], l2: ['L2', 1, 1, 'connection'], prefetch: ['Prefetcher', 2, 0, 'code'], l3: ['L3, shared', 2, 1, 'connection'], buffer: ['Write buffer', 0, 2, 'connection'], ram: ['Main memory', 3, 1, 'matter'] },
      links: ['l1i>core', 'core<>l1d', 'l2>l1i', 'l1d<>l2', 'l2<>l3', 'l3<>ram', 'prefetch>l3: fetch ahead', 'buffer<>l1d'],
    }, components: [
      { id: 'core', name: 'Core', purpose: 'Asks for data and instructions.', how: 'Up to several requests in every tick.', inputs: 'Data', outputs: 'Addresses', connects: 'Both L1 caches', topic: 'cpu-architecture' },
      { id: 'l1i', name: 'L1 for instructions', purpose: 'Feeds the pipeline.', how: 'Separate from data, so that both can be read in the same tick.', technical: 'It is only read, so it needs no write-back.', inputs: 'Lines from L2', outputs: 'Instructions', connects: 'Core and L2', common: '32 to 64 KB', topic: 'cache-memory' },
      { id: 'l1d', name: 'L1 for data', purpose: 'Answers in a few ticks.', how: 'As large as it can be without becoming slow.', technical: 'Its size per way is often exactly one [[page]] of 4 KB. The set number then lies in the part of the address that translation does not change, so the lookup can start before the translation is ready.', inputs: 'Lines, and values from the core', outputs: 'Data', connects: 'Core, L2, write buffer', common: '32 to 64 KB, 8 to 12 ways', topic: 'cache-memory' },
      { id: 'l2', name: 'L2', purpose: 'Catches most of what L1 misses.', how: 'Larger, slower, still private to the core.', inputs: 'Misses from both L1', outputs: 'Lines', connects: 'L1 and L3', common: '0.5 to 3 MB', topic: 'cache-memory' },
      { id: 'l3', name: 'L3, shared', purpose: 'The last chance before main memory.', how: 'Several cores use it together, so one can profit from what another has fetched.', technical: 'Divided into slices, one near each core. An address is spread over them by a hash.', inputs: 'Misses from L2', outputs: 'Lines', connects: 'All cores and the memory controller', common: '8 to 100 MB', topic: 'multicore-systems' },
      { id: 'prefetch', name: 'Prefetcher', purpose: 'Fetches what will be asked for.', how: 'Recognises steady steps and stays a little ahead.', technical: 'A wrong guess costs bandwidth and may push out useful lines.', inputs: 'The addresses of recent misses', outputs: 'Requests nobody has made yet', connects: 'L2 and L3', topic: 'cache-memory' },
      { id: 'buffer', name: 'Write buffer', purpose: 'Lets the core go on after a store.', how: 'Holds changed values until the cache has time or has fetched the line.', inputs: 'Stores', outputs: 'Changes to L1', connects: 'Core and L1', topic: 'cache-memory' },
      { id: 'ram', name: 'Main memory', purpose: 'Has everything, slowly.', how: 'Delivers a whole line in one burst.', inputs: 'Requests for lines', outputs: 'Lines', connects: 'L3, through the memory controller', topic: 'main-memory' },
    ] },
  ],
  system: [
    'A program never sees the cache. Ordinary instructions do not say where a value comes from, only which address is meant. The cache is there purely for speed. Everything would work without it, only many times slower.',
    { type: 'mermaid', label: 'A flowchart of a request that goes from L1 to L2 to L3 to main memory, with each answer filling the levels above.', caption: 'Each level is asked only if the one before had nothing. The answer is kept on the way back.', code: `flowchart LR
  Q["Request"] --> A{"L1?"}
  A -->|hit| D["Data"]
  A -->|miss| B{"L2?"}
  B -->|hit| D
  B -->|miss| C{"L3?"}
  C -->|hit| D
  C -->|miss| M["Main memory"]
  M --> D` },
    'It does have neighbours who must know about it. With several cores, the copies have to agree ([[coherence]]). Devices that write to memory by [[dma|DMA]] must not leave old copies behind. And after a [[context-switch]], the next program finds a cache full of somebody else’s data, and starts slowly.',
  ],
  security: [
    'A hit is faster than a miss, and that difference can be measured. So a cache can tell something about what others have done.',
    { type: 'concepts', items: [
      { name: 'Secrets in the timing', body: 'If a program looks up a table at a place that depends on a key, another program can sometimes find out which line was used. This is a [[side-channel]].' },
      { name: 'Code without tell-tale accesses', body: 'Good encryption libraries read the whole table each time, or use the processor’s built-in AES instructions, which use no table at all.' },
      { name: 'Separation', body: 'Operating systems avoid sharing memory between strangers, browsers make their clocks less exact, and some processors can divide the last level among customers.' },
      { name: 'Losing data', body: 'Changes in a write-back cache are not yet in memory, let alone on the drive. A power cut loses them. Databases therefore tell the system explicitly when something must be safe.' },
    ] },
  ],
  takeaways: [
    'Caches work because programs repeat themselves and walk through data in order.',
    'The unit is the line of 64 bytes. Fetching one byte brings its neighbours.',
    'The address decides the set, and the tag decides whether it is a hit.',
    'Average time is the time of a hit, plus the miss rate times the cost of a miss, level by level.',
    'Write-back caches keep changes until a line has to leave.',
    'Go through data in the order in which it is stored. It is the cheapest optimisation there is.',
  ],
  check: { questions: [
    ask('why-line', 'concept', 'Why does a cache fetch 64 bytes when only one was asked for?',
      right('Neighbouring bytes will probably be needed soon', 'And once a row in memory is open, the rest of the line comes almost for free.'),
      wrong('Memory cannot deliver less than 64 bytes', 'It could be built to. The size was chosen because it pays.'),
      wrong('So that the cache fills faster', 'Being full is not an aim. Holding useful things is.')),
    ask('set-conflict', 'choice', 'A program uses nine lines in turn. All nine belong to the same set of an 8-way cache with strict “least recently used”. How often does it hit?',
      wrong('Eight times out of nine', 'One would expect that. But each time, exactly the line needed next has just been thrown out.'),
      right('Never', 'The oldest line is always the one whose turn is next. One line less, and it would always hit.'),
      wrong('Half of the time', 'With strict order there is no luck involved. Every access misses.')),
    ask('slow-loop', 'scenario', 'A program works on a picture that is stored row by row. Rotating the two loops makes it ten times faster. What was wrong before?',
      wrong('It calculated too much', 'The number of calculations is the same in both versions.'),
      right('It went down the columns and used one point of each fetched line', 'Now every fetched line is used completely, and the prefetcher recognises the pattern.'),
      wrong('The picture was too large for main memory', 'Then it would have been slow in both versions.')),
    ponder('split-address', 'practice', 'A cache has 16 KB, lines of 64 bytes and 4 ways. How many sets does it have, and to which set does the address with the hexadecimal value 2F48 belong?', '16,384 ÷ 64 = 256 lines, and 256 ÷ 4 = 64 sets. The lowest 6 bits are the offset, and the next 6 are the set. Hexadecimal 2F48 is 12,104. Divided by 64 that is 189, with a rest of 8. 189 divided by 64 leaves 61. So it is byte 8 of its line, in set 61, with the tag 2.'),
    ponder('cache-at-home', 'practice', 'Find three caches in daily life that have nothing to do with processors. What is the hit, what is the miss, and what gets thrown out?', 'For example a fridge: a hit is milk in the door, a miss a trip to the shop, and what has not been touched for longest is thrown out, sometimes too late. Or the tools on a workbench against those in the cellar, or the favourite apps on the first page of a phone. In each case a small, near place holds what was used lately, and each goes wrong in the same way when you suddenly need something quite different.'),
  ] },
  related: [
    { label: 'Cache and RAM', to: '/visualizations/memory-hierarchy', why: 'Hits, misses and times for addresses of your choice.' },
    { label: 'Two cores, one number', to: '/visualizations/cache-coherence', why: 'What happens when caches hold the same line.' },
    { label: 'Memory technologies', to: '/learn/memory-technologies', why: 'Why main memory answers so late.' },
  ],
  references: [
    cite('drepper', 'Lines, sets, tags, write policies and their effect on programs.'),
    cite('mitCaches', 'Locality, associativity and replacement, step by step.'),
    cite('agner', 'Sizes and latencies of the caches in Zen 5.'),
    cite('memoryHierarchy', 'The levels of memory and why they exist.'),
  ],
} satisfies Lesson
