import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'stack-and-heap',
  intro: {
    what: 'The memory of a running program is divided into regions. The stack holds what belongs to the functions that are running right now. The heap holds what the program asks for while it runs, and has to give back.',
    why: 'Data has different lifetimes. A counter in a loop is needed for a moment. A document you opened is needed until you close it, and nobody knows its size in advance. One kind of memory cannot serve both well.',
    problem: 'The stack looks after itself, but it is small and strict. The heap is large and free, but somebody has to keep track of every piece. Forget to return one, and memory leaks away. Use one after returning it, and anything can happen.',
    where: 'In every program, in every language. Some languages hide the heap behind a garbage collector, but it is still there, and it can still fill up.',
    engineer: 'Slow programs, growing programs and a large share of all serious security holes have their cause here. If you know where a variable lives and who gives it back, you can find most of them by reading.',
  },
  simple: [
    { type: 'statement', text: 'Picture a desk with a pile of trays on it, and a storage hall next door.' },
    'Whenever you begin a task, you put a new tray on the pile and lay your notes in it. If the task needs a smaller task, another tray goes on top. When that is finished, you take its tray off, and the one below appears just as you left it. You never have to tidy up. Taking the tray away does it. That pile is the **[[stack]]**.',
    'It has two limits. You can only take from the top. And the pile must not reach the ceiling.',
    'Now you need room for something large that should stay after the task is finished. So you go to the storage hall and ask the keeper for a space of ten square metres. You get a slip with the number of the space. You may keep it as long as you like, pass the slip on, and give the space back when you choose. The hall is the **[[heap]]**, and the slip is a [[pointer]].',
    'Three things can go wrong in the hall. You lose the slip: the space stays taken for ever, and nobody can use it. That is a **memory leak**. You give the space back, but keep using it, although somebody else has moved in. Or you give it back twice, and the keeper’s book is in a muddle. The desk knows none of these troubles.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Address space', body: 'All the addresses a program can use. Every process has its own, divided into regions.', term: 'address-space' },
      { name: 'Static memory', body: 'Global variables and fixed texts. They exist from the first moment to the last, and their size is known before the program starts.' },
      { name: 'Stack', body: 'Grows with every function call, shrinks with every return. Each thread has one.', term: 'stack' },
      { name: 'Stack frame', body: 'The part of the stack that belongs to one call: its local variables, saved registers and the way back.' },
      { name: 'Heap', body: 'Memory that is requested while running, in any size and any order.', term: 'heap' },
      { name: 'Allocator', body: 'The keeper of the heap: the code behind malloc and free, or behind “new” in other languages.' },
      { name: 'Memory leak', body: 'Memory that is no longer needed, but was never given back.' },
    ] },
    '**Static memory** is the simplest of the three. The compiler reserves it, and the program file even contains its first values. It never grows and never leaks. In small devices without an operating system, careful engineers use almost nothing else, because then nothing can run out while the device is working.',
    'Which region does a variable live in? Ask how long it lives. As long as the program: static. As long as one call: stack. Until someone decides: heap.',
    'And who pays attention? For static memory and the stack, the compiler does. For the heap it is you, in languages such as C. In Python, Java or JavaScript a **garbage collector** looks for pieces that nobody can reach any more, and returns them for you.',
  ],
  inside: [
    { type: 'walk', title: 'One function call, one request', diagram: {
      label: 'A program calls a function, which gets a stack frame. It asks the allocator for heap memory. The allocator takes a free block or asks the kernel for more. A pointer on the stack points to the block.',
      nodes: { program: ['Program', 0, 0, 'code'], frame: ['Stack frame', 1, 0, 'connection'], pointer: ['Pointer', 2, 0, 'connection'], alloc: ['Allocator', 1, 1, 'code'], free: ['List of free blocks', 0, 1, 'code'], block: ['Block on the heap', 2, 1, 'connection'], kernel: ['Kernel', 1, 2, 'code'], pages: ['New pages', 2, 2, 'logic'] },
      links: ['program>frame: call', 'frame>pointer', 'frame>alloc: malloc(100)', 'alloc<>free', 'alloc>block', 'pointer>block', 'alloc>kernel: only if needed', 'kernel>pages', 'pages>block'],
    }, steps: [
      { title: 'The call makes a frame', body: 'The function gets its place on top of the stack: room for its local variables and the way back.', technical: 'One subtraction from the stack pointer. That is the whole cost, whatever the size.', at: ['program', 'frame'] },
      { title: 'A request', body: 'The function needs 100 bytes that should outlive it. It asks the allocator.', at: ['frame', 'alloc'] },
      { title: 'Look for a gap', body: 'The allocator keeps a list of free blocks. It searches for one that is large enough.', technical: 'Real allocators keep separate lists for common sizes, and one set for each thread, so that most requests are answered without a search and without a lock.', at: ['alloc', 'free'] },
      { title: 'Or ask for more', body: 'If nothing fits, the allocator gets a larger piece from the kernel, and cuts it up. This is rare.', technical: 'On Linux with `brk` or `mmap`. Large requests often get pages of their own, which go straight back to the kernel when they are freed.', at: ['alloc', 'kernel', 'pages'] },
      { title: 'A label in front', body: 'Just before the block, the allocator notes its size. That is how it will know later how much is coming back.', technical: 'This header, typically 8 or 16 bytes, explains why `free` needs only the address. It also explains why writing just before a block destroys the allocator’s books.', at: ['block'] },
      { title: 'The pointer', body: 'The function gets the address and keeps it in its frame. The pointer is on the stack, what it points to is on the heap.', at: ['frame', 'pointer', 'block'] },
      { title: 'Return', body: 'The frame disappears, and the pointer in it. The block stays. If nobody else has the address by now, it is lost: a leak.', at: ['frame', 'block'] },
      { title: 'Give it back', body: 'If the address was handed on, somebody calls free one day. The block goes into the list, and joins its neighbours if they are free as well.', technical: 'Joining neighbours is called coalescing. Without it, the heap would crumble into ever smaller pieces.', at: ['alloc', 'free', 'block'] },
    ] },
    'This is **dynamic allocation**: memory in a size and at a moment that only the running program knows. The stack needs a single step for its work. The heap needs a search, a record and sometimes a trip to the kernel. That is why programmers prefer the stack for everything small and short-lived.',
  ],
  deep: [
    ...simply(
      'After a while, the storage hall looks strange. Many spaces are taken, many are free, but the free ones are small and scattered. Someone comes and wants ten square metres. There are fifty free in all, but no ten in one place. That is called **fragmentation**.',
      'There is a second kind. If the keeper only rents out spaces of 16, 32 or 64 square metres, and you need 17, you get 32. The rest is yours, but useless. Waste inside a space is called internal, waste between spaces external.',
      { type: 'formula', tex: 'M = r \\cdot b \\cdot t', inputs: [
        { symbol: 'r', name: 'forgotten blocks each second', unit: '1/s', min: 0.01, max: 1000, value: 5, log: true },
        { symbol: 'b', name: 'size of each', unit: 'B', min: 16, max: 1e6, value: 2000, log: true },
        { symbol: 't', name: 'time the program runs', unit: 's', min: 60, max: 2.6e6, value: 86400, log: true },
      ], result: { symbol: 'M', name: 'memory lost', unit: 'B', of: ({ r, b, t }) => r * b * t }, say: ({ r, b }) => `A small leak is patient. At this rate a gigabyte is gone after ${Math.max(0.1, 1e9 / (r * b) / 3600).toFixed(1)} hours. That is why “restart it once a week” sometimes helps, and never cures.` },
      'What does a garbage collector do about it? From time to time it starts at the variables that are in use, follows every pointer, and marks what it reaches. Everything without a mark is free. You can no longer forget anything. But a list that you keep filling and never empty can still leak, because the program could reach it, if it wanted to.',
      { type: 'expand', title: 'What is a stack overflow?', text: 'The pile reaches the ceiling. The usual cause is a function that calls itself and never stops. Below the stack lies a page that may not be touched. The first step into it is caught by the processor, and the program is ended. A popular website for programmers is named after this mistake.' },
    ),
    ...technically(
      'You can see the regions with a small program. It prints where a global variable, a heap block and three nested calls lie:',
      { type: 'code', language: 'c', title: 'Where do things live?', code: '#include <stdio.h>\n#include <stdlib.h>\n\nstatic int counter = 7;\n\nstatic void deeper(int level) {\n    int here = level;\n    printf("stack, call %d  %p\\n", level, (void *)&here);\n    if (level < 3) deeper(level + 1);\n}\n\nint main(void) {\n    int *box = malloc(40 * sizeof *box);\n    if (!box) return 1;\n    printf("static         %p\\n", (void *)&counter);\n    printf("heap           %p\\n", (void *)box);\n    deeper(1);\n    free(box);\n    return 0;\n}', notes: [
        { line: 4, text: 'Static: one address for the whole run.' },
        { line: 7, text: 'A new “here” for each call, in its own frame.' },
        { line: 13, text: 'The pointer “box” is on the stack of main. The 160 bytes are on the heap.' },
        { line: 14, text: 'Memory can run out. A request without this check is a crash waiting for a bad day.' },
      ] },
      { type: 'code', language: 'text', title: 'Output on one Windows PC', code: 'static         00007FF6444C0028\nheap           000001F3E3AB0C80\nstack, call 1  0000000AB45FF884\nstack, call 2  0000000AB45FF834\nstack, call 3  0000000AB45FF7E4', notes: [
        { line: 4, text: '0x50 lower than the first call, so this frame is 80 bytes. The stack grows towards smaller addresses.' },
        { line: 5, text: 'Another 80 bytes. Run it again, and heap and stack are somewhere else, because the system shuffles them at each start. On Windows, the static address usually stays the same until the computer is restarted.' },
      ] },
      '**Finding a block.** The classic rules are *first fit*, which takes the first gap that is large enough, and *best fit*, which takes the smallest that is. Best fit sounds clever, but searches longer and leaves tiny useless rests. Modern allocators avoid the question with **size classes**: requests are rounded up to one of some dozens of sizes, and each size has its own list. That trades a little internal fragmentation for speed and for much less external fragmentation. The **buddy** method works with powers of two, so that two neighbours can be found and joined with one bit operation. The Linux kernel uses it for whole pages, with a second allocator on top for small objects of equal size.',
      'With rounding up to powers of two, the average waste is easy to estimate: a request that is equally likely to be anywhere between 2^k and 2^(k+1) wastes a quarter of the block it gets. With finer classes, eight steps between two powers, it falls to a few percent.',
      '**The classic mistakes** in languages with free memory management are always the same four. Writing past the end of a block. Using a block after `free`. Freeing it twice. Never freeing it. Three of them corrupt data somewhere else, often much later, which is what makes them so hard to find by looking. Tools find them quickly: build with `-fsanitize=address`, and the program stops at the exact line, with the place where the block was allocated and freed. It runs around half as fast, so it is for testing, not for daily use.',
      '**Garbage collection** pays for its comfort with some memory and with pauses. Generational collectors make use of the fact that most objects die young: new ones go into a small region that is searched often and quickly. Reference counting, as in Python and Swift, frees an object the moment its last reference is gone, but needs help with circles. Rust takes a third way. The compiler works out who owns each block, and inserts the `free` itself. If the owner is not clear, the program does not compile.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A browser after three days', body: 'Hundreds of megabytes more than on the first. Some of it is cache, some of it are pages that hold on to objects they no longer need.' },
      { title: 'A game that stutters', body: 'Often a garbage collector at the wrong moment. Good games reuse their objects instead of making new ones for every shot.' },
      { title: 'A heart monitor', body: 'Takes all its memory at the start and never again. If it does not fit, that shows on the first day and not after eleven months.' },
      { title: 'An Arduino', body: 'Two kilobytes for everything. Heap and stack grow towards each other, and when they meet, strange things happen without any warning.', to: '/learn/pointers-and-memory' },
      { title: 'A server', body: 'If it leaks a little with each request, busy days are worse than quiet ones. That pattern in a chart is the typical sign.', to: '/how-things-work/rack-server' },
    ] },
  ],
  parts: [
    'The regions of a process, from low to high addresses, as they are usually arranged. The exact order depends on the system, and the starting points are shuffled.',
    { type: 'explorer', diagram: {
      label: 'The address space of a process: code, constants, global data, heap, mapped files and libraries, stack, and the kernel’s part that the program cannot touch.',
      nodes: { code: ['Code', 0, 0, 'code'], constants: ['Constants', 1, 0, 'code'], data: ['Global data', 2, 0, 'connection'], heap: ['Heap', 2, 1, 'connection'], mapped: ['Mapped files, libraries', 1, 1, 'code'], stack: ['Stack', 0, 1, 'connection'], kernel: ['Kernel’s part', 0, 2, 'logic'] },
      links: ['code>constants: higher', 'constants>data: higher', 'data>heap: higher', 'heap>mapped: grows up', 'stack>mapped: grows down', 'stack>kernel: higher'],
    }, components: [
      { id: 'code', name: 'Code', purpose: 'The instructions.', how: 'Read and run, never written. Shared between all copies of the program.', inputs: 'The program file', outputs: 'Instructions', connects: 'Constants next to it', common: 'Kilobytes to some hundred megabytes', topic: 'source-to-machine-code' },
      { id: 'constants', name: 'Constants', purpose: 'Texts and tables that never change.', how: 'Read only. Trying to change one ends the program.', inputs: 'The program file', outputs: 'Values', connects: 'Code', topic: 'c-memory' },
      { id: 'data', name: 'Global data', purpose: 'Variables that live as long as the program.', how: 'Static memory. Those with a first value are stored in the file. The others begin as zero and take no room in it.', technical: 'The sections are called .data and .bss.', inputs: 'First values', outputs: 'State of the program', connects: 'All functions, all threads', topic: 'c-memory' },
      { id: 'heap', name: 'Heap', purpose: 'Memory on request.', how: 'Managed by the allocator inside the program, not by the kernel. The kernel only sees large pieces.', technical: 'In practice an allocator uses several areas, and mapped pages as well.', inputs: 'malloc, new', outputs: 'Addresses', connects: 'Pointers from everywhere', common: 'The largest region in most programs', topic: 'memory-management' },
      { id: 'mapped', name: 'Mapped files and libraries', purpose: 'Files that appear as memory.', how: 'Shared libraries are placed here, and files that the program asked to see in this way.', inputs: 'Files', outputs: 'Memory that mirrors them', connects: 'The page cache of the kernel', topic: 'memory-management' },
      { id: 'stack', name: 'Stack', purpose: 'Room for running functions.', how: 'Grows downwards on nearly all systems. Each further thread gets a stack of its own among the mapped regions.', technical: 'Reserved in full, but only touched pages exist. Below it lies a guard page.', inputs: 'Calls', outputs: 'Returns', connects: 'The core’s stack pointer', common: 'Typically 1 to 8 MB', topic: 'assembly-programming' },
      { id: 'kernel', name: 'The kernel’s part', purpose: 'Belongs to the system.', how: 'High addresses that the program cannot use. Touching one ends it.', inputs: 'Nothing from the program', outputs: 'A fault', connects: 'Nothing the program can reach', topic: 'user-kernel-space' },
    ] },
  ],
  system: [
    'Two keepers work one above the other. The **allocator** in your program deals in bytes and knows nothing about RAM. The **kernel** deals in [[page|pages]] and knows nothing about your variables. When you free a small block, the allocator usually keeps the page for later. That is why a program often does not shrink when you close a document.',
    { type: 'mermaid', label: 'A flowchart of a memory request: the program asks the allocator, which answers from its lists or asks the kernel, which gives addresses and later real pages when they are touched.', caption: 'Even new addresses are only a promise. Real memory arrives when the program first touches a page.', code: 'flowchart TB\n  P["Program: 100 bytes, please"] --> A{"Free block<br/>in the lists?"}\n  A -->|yes| G["Return its address"]\n  A -->|no| K["Ask the kernel for pages"]\n  K --> V["New addresses,<br/>nothing behind them yet"]\n  V --> G\n  G --> T["First touch:<br/>page fault, real memory"]' },
    'What a tool shows as the memory of a process depends on which keeper it asks. “Virtual” counts promises, “resident” counts real pages, and what your program believes to be using is a third number. The lesson on paging explains the difference.',
  ],
  security: [
    'A block that is too small for what is written into it, or one that is used after it was returned: for many years these were the most common causes of serious holes in large programs written in C and C++. An attacker who controls what lands in the wrong place may be able to steer the program.',
    { type: 'concepts', items: [
      { name: 'Languages that check', body: 'For new programs, choose a language that rules these mistakes out. For old ones, large projects now write new parts in such a language.' },
      { name: 'Do not carry on', body: 'If a program notices that its heap is damaged, it should stop. Continuing with broken books is worse than a crash.' },
      { name: 'Clear secrets', body: 'Freed memory keeps its content until someone else writes to it. Overwrite passwords and keys before you give a block back.' },
      { name: 'Update', body: 'You cannot see such a mistake in a program you use. The update that repairs it is your only protection.' },
    ] },
    ...technically('Several walls reduce the damage. The stack and the heap cannot be executed. Addresses are shuffled at each start. A secret value in front of the return address, a canary, shows that a buffer on the stack has overflowed. Hardened allocators check their own lists and delay the reuse of freed blocks. Note that a compiler may remove a `memset` just before `free`, because nobody reads the result. Use a function made for the purpose, such as `explicit_bzero` or `memset_s`.'),
  ],
  takeaways: [
    'Static memory lives as long as the program, the stack as long as a call, and the heap as long as someone decides.',
    'The stack costs one step and cleans up by itself. It is limited, and strictly last in, first out.',
    'The heap is managed by an allocator with lists of free blocks, and only sometimes by a trip to the kernel.',
    'Leaks, use after free, double free and writing past the end are the four classic mistakes.',
    'Test with tools that watch every access, and prefer languages in which these mistakes cannot be written.',
  ],
  check: { questions: [
    ask('where', 'choice', 'A function reads a file of unknown size and returns its content. Where must the content be kept?',
      wrong('In a local array on the stack', 'It would disappear with the return, and a large file would not fit anyway.'),
      right('On the heap', 'Its size is known only at run time, and it has to outlive the function that made it.'),
      wrong('In a constant', 'Constants are fixed before the program starts.')),
    ask('fragment', 'concept', 'The heap has 10 MB free in all, but a request for 1 MB fails. How is that possible?',
      right('The free memory lies in many small pieces', 'External fragmentation: the sum is large, but no single gap is large enough.'),
      wrong('The stack has used it up', 'The stack has a region of its own.'),
      wrong('The other 9 MB are a leak', 'Leaked memory is not free. It counts as taken.')),
    ask('leak', 'scenario', 'A server uses 200 MB after starting. Each day it uses 300 MB more, even on quiet nights a little. After a restart it is back at 200. What do you suspect first?',
      wrong('A stack overflow', 'That ends the program at once. It does not grow for days.'),
      right('A memory leak in something that runs with every request', 'It grows with use, never shrinks, and a restart hides it. Look for blocks that are allocated for each request.'),
      wrong('Fragmentation of the hard disk', 'That concerns files, not the memory of a process.')),
    ponder('dangling', 'concept', 'Why does using a block after freeing it often seem to work at first?', 'Because freeing changes only the allocator’s records. The bytes are still there, until the block is given to somebody else. So the old pointer still finds the old data, and the test passes. Later, with more going on, the same block belongs to another part of the program. Now two owners write into it, and each destroys the other’s data. The mistake is in one place, and the damage appears in a completely different one.'),
    ponder('draw', 'practice', 'Take a small program you know, in any language. For each variable, note where it lives and who gives it back.', 'Typical answers: loop counters and parameters live on the stack and vanish with the call. Lists, texts and objects are on the heap, and in Python or JavaScript the collector returns them once nothing refers to them. Global settings are static, or refer to something on the heap for the whole run. Look out for lists that are global and only ever grow. They are the usual leak in languages where you cannot forget to free.'),
  ] },
  related: [
    { label: 'Stack and heap', to: '/visualizations/stack-and-heap-map', why: 'A small program, line by line, with both regions in view.' },
    { label: 'A small memory manager', to: '/systems/projects/memory-manager', why: 'Write your own malloc and free, and try to break them.' },
    { label: 'Call a function', to: '/lab/assembly/riscv-function', why: 'A stack frame, made by hand.' },
    { label: 'Pointers and memory', to: '/learn/pointers-and-memory', why: 'What an address is, and how C works with it.' },
  ],
  references: [
    cite('ostepAddress', 'The regions of an address space.'),
    cite('ostepMalloc', 'Stack and heap memory, and the common mistakes.'),
    cite('ostepFree', 'Free lists, headers, splitting, joining and the search rules.'),
    cite('slab', 'How the Linux kernel serves small objects.'),
    cite('buddy', 'Pages and zones, from which the kernel allocates.'),
    cite('kernelRust', 'A language with checked memory in the Linux kernel.'),
  ],
} satisfies Lesson
