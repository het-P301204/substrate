import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'out-of-order-execution',
  intro: {
    what: 'A fast core does not wait at the first obstacle. It looks ahead in the program, finds instructions whose inputs are ready, and runs several of them at once, in whatever order suits. This is called **[[out-of-order]] execution**.',
    why: 'A simple pipeline stops for everyone when one instruction has to wait. A load that misses the cache can take hundreds of cycles, and most of what follows does not even need its result.',
    problem: 'The program was written as a list, and everybody relies on it: the programmer, the debugger, the operating system. The core must break the order inside and still show the old order outside, even if something goes wrong halfway.',
    where: 'In desktop, laptop and server processors, in the fast cores of phones, and hardly ever in microcontrollers, where low cost and exact timing count for more.',
    engineer: 'It explains why clock frequency says so little about speed, why a chain of dependent steps is slow and independent ones are nearly free, and where a whole family of security problems came from.',
  },
  simple: [
    { type: 'statement', text: 'You are cooking from a recipe with twelve steps. Step 3 says: wait until the water boils.' },
    'A beginner stands beside the pot. A cook reads on. Step 4, chop the onions, has nothing to do with the water. Step 5, grate the cheese, neither. By the time the water boils, half the later steps are done, and the meal is the same as if the recipe had been followed line by line.',
    'A fast processor cooks like that. It reads far ahead, sees which instructions are waiting for something, and lets the others go first. It also has several hands: a few units for sums, some for memory, some for fractions. So three or four instructions can start in the same tick. A core that does this is called **superscalar**.',
    'But the guests must not notice. If a step fails, say the cheese is mouldy, the kitchen must look as if everything before that step had been done, and nothing after it. So the cook keeps the finished pieces on a side table, and only puts them on the plates **in the order of the recipe**.',
    'And one more trick. Suppose the recipe uses “the small bowl” twice, for two different things. A cook with one small bowl has to wait until it is empty. A cook with a full cupboard just takes another bowl. Processors have such a cupboard too.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Superscalar', body: 'Able to start more than one instruction in the same cycle.' },
      { name: 'True dependency', body: 'One instruction needs the result of another. Nothing can remove this. It has to wait.' },
      { name: 'False dependency', body: 'Two instructions only use the same register name, for different values. With more registers, the conflict disappears.' },
      { name: 'Register renaming', body: 'Giving every new value a register of its own, behind the back of the program.' },
      { name: 'Reorder buffer', body: 'The list of all instructions in progress, in program order. They leave it in that order.' },
      { name: 'Speculation', body: 'Working ahead on a guess, usually behind a [[branch-prediction|predicted branch]]. Wrong work is thrown away.', term: 'speculation' },
    ] },
    'Notice the difference between the two kinds of dependency. “Add the milk to the sauce” truly needs the sauce. “Use the small bowl again” needs only **a** bowl. A program has just 16 or 31 register names for thousands of values, so false conflicts are everywhere.',
  ],
  inside: [
    { type: 'walk', title: 'Six instructions, two at a time', diagram: {
      label: 'The front end sends instructions to renaming, from there to a waiting room and to the reorder buffer. Execution units take what is ready. The reorder buffer makes results final in program order.',
      nodes: { front: ['Fetch and decode', 0, 0, 'code'], rename: ['Rename', 1, 0, 'code'], waiting: ['Waiting room', 2, 0, 'logic'], units: ['Several units', 3, 0, 'logic'], state: ['What software sees', 0, 1, 'machines'], rob: ['Reorder buffer', 1, 1, 'code'], registers: ['Many registers', 2, 1, 'logic'], memory: ['Load and store', 3, 1, 'connection'] },
      links: ['front>rename: in order', 'rename>waiting', 'rename>rob: note the order', 'waiting>units: when ready', 'units<>memory', 'registers<>waiting: values', 'rob>state: in order'],
    }, steps: [
      { title: 'Read ahead', body: 'Several instructions come in with every tick, still in the order of the program. Behind an “if”, they come from the side that was guessed.', technical: 'Current cores fetch and decode between four and about ten instructions in a cycle.', at: ['front'] },
      { title: 'Hand out fresh registers', body: 'Each instruction that produces a value gets an unused register for it. Whoever reads that value later is told the new name. The word “x1” in two unrelated places now means two different registers.', technical: 'A table maps the names in the program to physical registers. An old one is free again when the next writer of the same name has become final.', at: ['rename', 'registers'] },
      { title: 'Note the order', body: 'At the same time, every instruction gets a line in the reorder buffer. This is the memory of what the program really looked like.', at: ['rename', 'rob'] },
      { title: 'Wait for the inputs', body: 'In the waiting room, each instruction watches for the values it needs. As soon as all of them exist, it may go, no matter who was there first.', technical: 'The scheduler, also called the reservation station, compares the names of finished results with those its entries are waiting for, and wakes them up. Among the ready ones, usually the oldest goes first.', at: ['waiting', 'registers'] },
      { title: 'Work side by side', body: 'Sums, comparisons and memory accesses run at the same time. One load may wait for main memory while dozens of later instructions finish.', at: ['units', 'memory'] },
      { title: 'Become final, in order', body: 'A result counts only when its instruction has reached the head of the list and everything before it is final. If something went wrong earlier, all that follows is erased.', technical: 'This is called retirement or commit. Stores wait in a buffer and reach the cache only now, so a wrong guess can never change memory.', at: ['rob', 'state'] },
    ] },
    'Here are six instructions in RISC-V. They do the same thing to two numbers, one after the other, and the compiler has used the same two registers for both.',
    { type: 'code', language: 'text', title: 'Before and after renaming', code: 'as written             after renaming\n1  lw  x1, 0(x10)      p40 <- load [x10]\n2  add x2, x1, x5      p41 <- p40 + x5\n3  sw  x2, 0(x11)      store p41 -> [x11]\n4  lw  x1, 4(x10)      p42 <- load [x10 + 4]\n5  add x2, x1, x6      p43 <- p42 + x6\n6  sw  x2, 4(x11)      store p43 -> [x11 + 4]', notes: [
      { line: 3, text: 'A true dependency: the addition needs what line 1 has loaded. Renaming cannot help.' },
      { line: 5, text: 'Line 4 writes x1 again. On paper it must wait until line 2 has read the old value. After renaming it writes p42, and need not wait for anything.' },
      { line: 7, text: 'Two independent chains remain, 1-2-3 and 4-5-6. They can run at the same time.' },
    ] },
    'Suppose a load takes four ticks, and an addition or a store one. One after the other, the six need 4 + 1 + 1 + 4 + 1 + 1 = 12 ticks. With renaming and two of everything, both chains run side by side and are finished after 6. The core has found the parallel work by itself. The programmer wrote nothing special.',
  ],
  deep: [
    ...simply(
      'How far ahead can a core look? A few hundred instructions. That sounds like a lot, but fetching something from main memory takes hundreds of ticks. When the oldest instruction waits that long, the list fills up behind it, and in the end even the fastest core stands still. That is why memory matters so much for speed.',
      'There is another way to do more at once, and here the programmer or the compiler helps. Instead of adding one pair of numbers, a single instruction can add **eight pairs**, or sixteen. It is like a rubber stamp with eight letters. For pictures, sound and video, where the same sum is done for millions of values, this is a gift. It is called **[[simd|SIMD]]**.',
      { type: 'expand', title: 'Then why not build a core that does a hundred things at once?', text: 'Because programs do not contain a hundred independent things within a few hundred instructions. Typical ones allow a handful. The machinery that searches for them also grows much faster than the gain. So makers took another road as well: several cores, each of moderate width.' },
    ),
    ...technically(
      'The most visible limit is the size of the window. If the oldest instruction is a load that goes to main memory, the core can continue only until the reorder buffer is full:',
      { type: 'formula', tex: 't_{idle} = \\max\\left(0,\\; L - \\frac{W}{w}\\right)', inputs: [
        { symbol: 'L', name: 'cycles until the data arrives', unit: 'cycles', min: 20, max: 500, value: 300, step: 10 },
        { symbol: 'W', name: 'entries in the reorder buffer', unit: '', min: 32, max: 600, value: 256, step: 16 },
        { symbol: 'w', name: 'instructions taken in for each cycle', unit: '', min: 1, max: 10, value: 4, step: 1 },
      ], result: { symbol: 't_idle', name: 'cycles in which nothing new can enter', unit: 'cycles', of: (v) => Math.max(0, v.L - v.W / v.w) }, say: (v, r) => r === 0 ? 'The window hides the whole delay. This is what happens with hits in the second and third level of cache.' : `The buffer is full after ${Math.round(v.W / v.w)} cycles. A larger window helps a little. Avoiding the miss helps far more.` },
      'Fog’s manual gives 168 entries for Intel’s Sandy Bridge and 192 for Haswell; newer cores have more. The same manual finds that AMD’s Zen 5 could in theory complete 8 instructions in a cycle, and that most of his tests stayed at 6 or below. Ordinary programs reach much less, because of dependencies, wrong guesses and [[cache]] misses.',
      '**Precise state.** An [[exception]] such as a [[page-fault]] is only noted in the buffer when it happens. It takes effect when its instruction reaches the head. Then all older instructions are final and no younger one has left a visible trace, so the kernel can repair the cause and start again at exactly that instruction. The same mechanism undoes a mispredicted branch, usually without even waiting for the head.',
      '**Memory order.** Loads may overtake each other and older stores to other addresses. A load that turns out to have overtaken a store to the **same** address is repeated. Other cores can sometimes see such changes of order, which is why programs with threads need atomic operations and barriers.',
      '**SIMD.** One instruction works on a register of 128, 256 or 512 bits, divided into lanes. RISC-V’s vector extension and Arm’s SVE leave the width open: the program asks how many elements fit, and works through its data in portions of that size.',
      { type: 'code', language: 'c', title: 'A loop that a compiler can turn into vectors', code: 'void add_all(float *restrict out, const float *a, const float *b, int n) {\n  for (int i = 0; i < n; i++)\n    out[i] = a[i] + b[i];\n}\n\nfloat chain(const float *a, int n) {\n  float x = 0;\n  for (int i = 0; i < n; i++)\n    x = x * 0.5f + a[i];\n  return x;\n}', notes: [
        { line: 1, text: '`restrict` promises that the arrays do not overlap. Without it, the compiler has to add a check or give up.' },
        { line: 3, text: 'Every turn is independent. With 256-bit registers, eight of them fit into one instruction.' },
        { line: 9, text: 'Every turn needs the one before. Neither a wide core nor wide registers help. The chain sets the pace.' },
      ] },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Phone', body: 'The fast cores reorder heavily, the small ones often do not. The small ones are slower, and need far less energy for the same task.', to: '/how-things-work/smartphone' },
      { title: 'AMD Ryzen', body: 'What the maker publishes about width, windows and caches of its cores, from one generation to the next.', to: '/how-things-work/case-studies/ryzen-family' },
      { title: 'Video calls', body: 'Compressing a picture is the same sum for thousands of points. SIMD instructions do a large part of it, beside special circuits.' },
      { title: 'Spreadsheet or game', body: 'Both are full of decisions and scattered data. Here the ability to look ahead and guess counts more than wide registers.' },
      { title: 'Microcontroller', body: 'It works in order. That makes it small and cheap, and its timing can be foreseen.', to: '/how-things-work/iot-sensor' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'An out-of-order core: front end, renaming, scheduler, execution units, load and store unit, physical registers and the reorder buffer.',
      nodes: { front: ['Front end', 0, 0, 'code'], rename: ['Rename unit', 1, 0, 'code'], scheduler: ['Scheduler', 2, 0, 'logic'], units: ['Execution units', 3, 0, 'logic'], rob: ['Reorder buffer', 1, 1, 'code'], registers: ['Physical registers', 2, 1, 'logic'], loads: ['Load/store unit', 3, 1, 'connection'] },
      links: ['front>rename', 'rename>scheduler', 'rename<>rob', 'scheduler>units', 'registers<>scheduler', 'units<>loads'],
    }, components: [
      { id: 'front', name: 'Front end', purpose: 'Keeps the core supplied.', how: 'Predicts, fetches and decodes several instructions in every cycle.', technical: 'On x86-64, complex instructions are split into micro-operations here. A cache of already decoded ones saves work and energy.', inputs: 'Machine code', outputs: 'Simple operations, in order', connects: 'Instruction cache and rename unit', topic: 'cpu-pipelines' },
      { id: 'rename', name: 'Rename unit', purpose: 'Removes false conflicts.', how: 'Gives every result a free physical register, and keeps a table of who has which.', inputs: 'Operations with register names', outputs: 'Operations with physical registers', connects: 'Front end, scheduler, reorder buffer', topic: 'modern-processors' },
      { id: 'scheduler', name: 'Scheduler', purpose: 'Picks what can run now.', how: 'Each waiting operation listens for its inputs. When all are there, it is sent to a free unit.', technical: 'It has far fewer entries than the reorder buffer, because comparing every result with every waiting entry is expensive.', inputs: 'Waiting operations', outputs: 'Ready operations', connects: 'All units', topic: 'modern-processors' },
      { id: 'units', name: 'Execution units', purpose: 'Do the work.', how: 'Several of each common kind: whole numbers, fractions and vectors, branches.', technical: 'Most are pipelines themselves, so they can start a new operation every cycle although one takes several.', inputs: 'Ready operations', outputs: 'Results', connects: 'Registers and the load/store unit', topic: 'alu-control-unit' },
      { id: 'registers', name: 'Physical registers', purpose: 'Hold all values in flight.', how: 'Many more than the instruction set has names for, often several hundred.', inputs: 'Results', outputs: 'Operands', connects: 'Scheduler and units', topic: 'cpu-registers' },
      { id: 'loads', name: 'Load/store unit', purpose: 'Talks to memory.', how: 'Keeps stores back until they are final, and checks whether a load should have waited for one.', technical: 'A load can take its value directly from a waiting store to the same address. This is called store forwarding.', inputs: 'Addresses and values', outputs: 'Loaded values', connects: 'The first-level cache', topic: 'cache-memory' },
      { id: 'rob', name: 'Reorder buffer', purpose: 'Remembers the order of the program.', how: 'A ring. New instructions enter at one end, and finished ones leave at the other, never out of turn.', inputs: 'Every instruction', outputs: 'Final results, or a command to start again', connects: 'Rename unit, and all units report to it', topic: 'modern-processors' },
    ] },
  ],
  system: [
    'All of this hides behind the [[instruction-set]]. A program for x86-64 from twenty years ago runs on a new core without a change, and faster, because the contract speaks only of results, never of how they come about.',
    { type: 'mermaid', label: 'Timeline from fetching in order, through executing out of order, to retiring in order.', caption: 'In order at both ends, free in the middle.', code: `flowchart LR
  A["Fetch, decode,<br/>rename<br/><b>in order</b>"] --> B["Wait and execute<br/><b>any order</b>"]
  B --> C["Retire<br/><b>in order</b>"]
  C --> D["Registers and memory<br/>as the program expects"]
  B -.wrong guess.-> A` },
    'Two threads can share one core of this kind. When one of them waits, the other fills the gaps. That is simultaneous multithreading, and it belongs to the lesson about many cores.',
  ],
  security: [
    'Wrong work is undone completely, as far as registers and memory go. But not quite everything goes back. A cache line that was loaded on a wrong path stays loaded.',
    { type: 'concepts', items: [
      { name: 'Spectre, in outline', body: 'An attacker trains the predictor so that a victim briefly works on a path it would never really take, and touches a secret there. The result is discarded. Which cache line was touched depends on the secret, and that can be timed.' },
      { name: 'Barriers and masks', body: 'At delicate places, software tells the core not to run ahead, or limits an index so that even a wrong guess stays inside the table.' },
      { name: 'Separation', body: 'Predictions learned in one program or in a virtual machine are not used in the kernel. Current processors have settings for this.' },
      { name: 'Walls that hold', body: 'Browsers give each site a process of its own, so that a wrong guess has nothing of value within reach.' },
    ] },
    ...technically(
      'The Linux kernel closes the first variant with a mask that is computed without a branch, so it holds on the wrong path as well:',
      { type: 'code', language: 'c', title: 'A bounds check that also holds during speculation', code: 'if (index < size) {\n  index = array_index_nospec(index, size);\n  value = table[index];\n}', notes: [
        { line: 1, text: 'Enough for the result to be right. Not enough for what is loaded during a wrong guess.' },
        { line: 2, text: 'If the index is too large, this turns it into 0 by calculation. There is nothing to guess.' },
      ] },
      'Whether these measures are active can be read on a Linux system under `/sys/devices/system/cpu/vulnerabilities`. They only look, and change nothing.',
    ),
  ],
  takeaways: [
    'A fast core starts several instructions per cycle, in the order in which their inputs become ready.',
    'True dependencies set the pace. False ones disappear when every value gets a register of its own.',
    'Everything enters in order and becomes final in order. Outside, nobody notices the disorder.',
    'The window holds a few hundred instructions. A miss in main memory lasts longer than that.',
    'SIMD does one operation on many values, and needs data that is independent.',
    'Discarded work can leave traces in the cache, and defences have to be built into hardware and software.',
  ],
  check: { questions: [
    ask('false-dep', 'concept', 'Instruction 2 reads register x1. Instruction 3 loads something quite different into x1. What does renaming change?',
      right('Instruction 3 can run before instruction 2', 'It writes to another physical register, so the old value stays available for instruction 2.'),
      wrong('Instruction 2 no longer needs a value', 'It still needs the old value, and gets it.'),
      wrong('Nothing, because they depend on each other', 'They only share a name. That is a false dependency, and more registers remove it.')),
    ask('retire', 'choice', 'Instruction 9 is finished, and instruction 5 then causes a page fault. What happens to the result of 9?',
      wrong('It stays, because it was correct', 'Then the program would continue after the fault in a state it never should have had.'),
      right('It is thrown away, and 9 runs again later', 'It was never final. The kernel sees a state in which 1 to 4 are done and nothing else.'),
      wrong('The processor waits until 9 is final, then handles the fault', '9 cannot become final before 5. The order of the program decides.')),
    ask('chain-or-not', 'scenario', 'Two loops do a million additions each. One adds up pairs into a new list, the other computes a running value in which each step needs the last. The first is many times faster. Why?',
      wrong('Its numbers are smaller', 'The size of the numbers makes no difference to the time of an addition.'),
      wrong('It has fewer instructions', 'Per element it even has more, because it loads two values and stores one.'),
      right('Its steps are independent, so many can run at once', 'Several units and SIMD can share the work. The other loop is one long chain.')),
    ponder('rename-yourself', 'practice', 'Take these three lines: a = b + c; b = d + e; f = a + b. Which dependencies are true, which are false, and what can run at the same time after renaming?', 'Line 3 truly depends on both others, because it reads their results. Line 2 writes b, which line 1 reads: that is a false dependency, a write after a read. After renaming, line 2 writes a new register, so lines 1 and 2 can run in the same tick, and line 3 in the next. Without renaming, line 2 would have to wait until line 1 has read b.'),
    ponder('why-hide', 'concept', 'Why does a processor go to such lengths to pretend that it works in order?', 'Because everything built on it relies on that. Compilers and programmers reason line by line. A debugger must be able to stop between two instructions. The kernel has to repair a missing page and carry on as if nothing had happened. If each new processor showed its own inner order, no program would survive a new generation. The pretence is what lets old software become faster without being changed.'),
  ] },
  related: [
    { label: 'Pipelines and hazards', to: '/learn/pipelines-and-hazards', why: 'What happens when a core cannot look ahead.' },
    { label: 'Pipeline', to: '/visualizations/cpu-pipeline', why: 'Watch the waits that reordering avoids.' },
    { label: 'Intel Core processors', to: '/how-things-work/case-studies/intel-core', why: 'Two kinds of core in one processor, one wide and one narrow.' },
  ],
  references: [
    cite('agner', 'Reorder buffers, renaming, and measured throughput of real cores.'),
    cite('riscvVector', 'Vector registers whose length the program does not need to know.'),
    cite('spectre', 'How speculation can reveal data.'),
    cite('kernelSpectre', 'Masks, barriers and separate prediction in Linux.'),
  ],
} satisfies Lesson
