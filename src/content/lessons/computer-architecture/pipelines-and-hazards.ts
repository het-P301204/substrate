import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'pipelines-and-hazards',
  intro: {
    what: 'A **[[pipeline]]** is an assembly line for instructions. The work on each one is cut into stages, and while one instruction is in the third stage, the next is already in the second. A **hazard** is anything that forces the line to wait.',
    why: 'The parts of a processor would stand idle most of the time if each instruction had to finish before the next could start. Overlapping them keeps every part busy, without a faster clock.',
    problem: 'Instructions are not independent like cars in a factory. One may need the result of the one just before it. And after an “if”, nobody knows yet which instruction comes next. The line has to cope with both and still give the right answer.',
    where: 'In almost every processor, from a microcontroller with two or three stages to a desktop core with well over ten.',
    engineer: 'It explains why two programs with the same number of instructions can take very different times, what a compiler is trying to do when it reorders your code, and why sorted data is sometimes processed faster than unsorted data.',
  },
  simple: [
    { type: 'statement', text: 'Four friends are making sandwiches. One slices bread, one butters, one adds cheese, one wraps.' },
    'If one friend made each sandwich from start to finish, the bread knife would lie idle most of the time. On a line, everybody does one thing and passes the plate on. The first sandwich takes just as long as before. But after that, a finished one arrives at **every** step.',
    'So a line does not make one sandwich faster. It makes **many** sandwiches faster. Engineers call the time for one the **latency**, and the number finished in a given time the **throughput**. A pipeline improves the second and leaves the first alone, or makes it a little worse.',
    'Now the trouble. What if a sandwich needs a sauce that the person ahead is still stirring? The line behind it has to wait. What if the order says “if the customer is a vegetarian, leave out the ham”, and nobody has asked yet? Someone can wait for the answer, or **guess** and throw the sandwich away if the guess was wrong.',
    'A processor meets exactly these situations, billions of times a second. It has a short way for passing results along the line, and it has become astonishingly good at guessing.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Stage', body: 'One part of the work, done in one tick of the [[clock]]. The classic line has five: fetch, decode, execute, memory, write back.' },
      { name: 'Latency', body: 'How long one instruction takes from the first stage to the last.', term: 'latency' },
      { name: 'Throughput', body: 'How many instructions are finished in a given time. This is what a pipeline improves.' },
      { name: 'Hazard', body: 'A situation in which the next instruction cannot go on as planned.' },
      { name: 'Stall', body: 'A stage that waits for one tick. The gap travels down the line like an empty plate, and is called a bubble.' },
      { name: 'Prediction', body: 'A guess about which way a [[branch-prediction|branch]] will go, made before the answer is known.' },
    ] },
    'Two measures belong together. **Cycles per instruction** (CPI) says how many ticks an instruction costs on average. **Instructions per cycle** (IPC) is the same thing turned round. An ideal simple pipeline reaches 1 for both. Every hazard pushes the first one up and the second one down.',
    'The five stages are those of the loop you already know, **fetch, decode, execute**, with two more made visible: a visit to memory for the instructions that need one, and putting the result into its register.',
  ],
  inside: [
    { type: 'walk', title: 'A line that has to wait', diagram: {
      label: 'Five stages in a row: fetch, decode, execute, memory and write back. A shortcut leads from the later stages back to execute, and a predictor sits before fetch.',
      nodes: { predictor: ['Predictor', 0, 1, 'code'], fetch: ['Fetch', 0, 0, 'code'], decode: ['Decode', 1, 0, 'code'], execute: ['Execute', 2, 0, 'logic'], memory: ['Memory', 3, 0, 'connection'], back: ['Write back', 3, 1, 'logic'], shortcut: ['Shortcut', 2, 1, 'logic'] },
      links: ['predictor>fetch: next address', 'fetch>decode', 'decode>execute: values', 'execute>memory', 'memory>back', 'shortcut<>execute: fresh result', 'back>shortcut: loaded value'],
    }, steps: [
      { title: 'All stages busy', body: 'Five instructions are inside at once, each in a different stage. With every tick, all of them move one place, and one leaves finished.', technical: 'Between the stages lie registers that catch everything on the clock edge: the instruction, its operands, its result so far. The slowest stage sets the clock period.', at: ['fetch', 'decode', 'execute', 'memory', 'back'] },
      { title: 'The next one needs my result', body: 'The first instruction adds two numbers. The second wants to use the sum. But the sum is put into its register only at the very end of the line, and the second instruction has read the registers long before.', technical: 'This is a read-after-write dependency, or data hazard. Without any help, the second instruction waits in decode until the value has been written.', at: ['decode', 'execute'] },
      { title: 'Take the shortcut', body: 'The sum exists as soon as the calculator has made it. So a wire carries it straight back to the calculator’s own input, for the instruction just behind. No waiting.', technical: 'Forwarding, also called bypassing: multiplexers in front of the ALU choose between the register file and the results still travelling through the later stages.', at: ['execute', 'shortcut'] },
      { title: 'When the shortcut is too late', body: 'If the value has to come from memory, it does not exist yet when the next instruction wants it. Here the line really has to wait for one tick.', technical: 'The load-use hazard. The value arrives at the end of the memory stage, but the following instruction needs it at the start of execute, in the same cycle. One bubble is unavoidable in this design. A compiler tries to move an unrelated instruction into the gap.', at: ['memory', 'back', 'shortcut'] },
      { title: 'Which way does the road go?', body: 'An “if” comes along. Which instruction is next depends on a comparison that has not been made. Instead of waiting, the predictor names the likely way, and fetching goes on there.', technical: 'A control hazard. The predictor is asked with nothing but the address of the current instruction, before it has even been decoded, so it must also remember where the branch leads.', at: ['predictor', 'fetch'] },
      { title: 'Right or wrong', body: 'Some ticks later the comparison is done. If the guess was right, nothing was lost at all. If it was wrong, the instructions fetched after it are thrown away, and the line fills again from the right place.', technical: 'The wrong instructions must not have written a register or memory by then. In five stages the loss is one to three cycles. In a deep pipeline it is the whole distance from fetch to the unit that decides branches.', at: ['execute', 'predictor', 'fetch'] },
    ] },
    'That makes three families of hazards. A **structural** hazard means that two instructions want the same part at the same moment. A **data** hazard means that a value is not ready. A **control** hazard means that the next address is not known. The first is mostly removed by building the part twice. The other two are what the rest of processor design is about.',
  ],
  deep: [
    ...simply(
      'How can anyone guess the future? By remembering the past. Most decisions in a program are boring. A loop that runs a thousand times says “go round again” 999 times. So the simplest rule already does well: **expect the same as last time.**',
      'A slightly better rule needs a little stubbornness. If a loop ends once and then starts again, that single exception should not change your mind. So the processor keeps a small score for each decision: strongly yes, weakly yes, weakly no, strongly no. One surprise moves the score by one step. Only two in a row change the guess.',
      'Modern processors go further and look for **patterns**: “this one is yes, no, yes, no”, or “whenever that decision was yes, this one is no”. With such tricks they are right well over nine times out of ten in ordinary programs.',
      { type: 'expand', title: 'Why not make the line longer and longer?', text: 'Shorter stages allow a faster clock, so for a while processors got more and more of them. But the longer the line, the more work is lost with every wrong guess, and the more heat a fast clock makes. Around 2004 the longest designs turned out to be a dead end. Today’s cores have a moderate length, and work on several instructions side by side instead.' },
    ),
    ...technically(
      'Follow four RISC-V instructions through five stages. F is fetch, D decode, X execute, M memory, W write back, and a dash marks a stall:',
      { type: 'code', language: 'text', title: 'One load-use stall, everything else forwarded', code: 'cycle            1  2  3  4  5  6  7  8  9\nlw  x5, 0(x10)   F  D  X  M  W\nadd x6, x5, x7      F  D  -  X  M  W\nsub x8, x6, x9         F  -  D  X  M  W\nor  x11, x5, x6              F  D  X  M  W', notes: [
        { line: 3, text: 'x5 leaves memory at the end of cycle 4, so the addition can begin in cycle 5 at the earliest. One bubble.' },
        { line: 4, text: 'x6 is forwarded from the end of X in cycle 5 to the start of X in cycle 6. No stall of its own; it only waits because the instruction ahead does.' },
        { line: 5, text: 'Nine cycles for four instructions: four to fill the line, four instructions, and one stall. Without forwarding it would be twelve.' },
      ] },
      'For N instructions and k stages the ideal time is k + N − 1 cycles. A thousand instructions on five stages need 1,004 cycles instead of 5,000. The speed-up tends to k, and real programs stay below it because of hazards. In terms of averages:',
      { type: 'formula', tex: 'CPI = 1 + l + b\\,m\\,p', inputs: [
        { symbol: 'l', name: 'load-use stalls for each instruction', unit: '', min: 0, max: 0.3, value: 0.08, step: 0.01 },
        { symbol: 'b', name: 'share of instructions that are branches', unit: '', min: 0.05, max: 0.3, value: 0.2, step: 0.01 },
        { symbol: 'm', name: 'share of branches guessed wrong', unit: '', min: 0, max: 0.5, value: 0.05, step: 0.01 },
        { symbol: 'p', name: 'cycles lost by a wrong guess', unit: 'cycles', min: 1, max: 25, value: 15, step: 1 },
      ], result: { symbol: 'CPI', name: 'average cycles for each instruction', unit: '', of: (v) => 1 + v.l + v.b * v.m * v.p }, say: (v, r) => `That is ${(1 / r).toFixed(2)} instructions per cycle. Wrong guesses add ${(v.b * v.m * v.p).toFixed(2)} cycles to each instruction, and waiting for loads adds ${v.l.toFixed(2)}.` },
      'Put numbers to a wrong guess. A program of one billion instructions has 200 million branches, and 5% of them are mispredicted: 10 million. At 15 cycles each that is 150 million cycles, or 50 ms at 3 GHz, on top of 333 ms for the work itself. Agner Fog’s measurements give 15 to 18 cycles for AMD’s Zen 4 and 15 to 25 for Zen 5.',
      '**Predictors.** A one-bit predictor repeats the last outcome. For a loop of ten turns, entered again and again, it is wrong twice each time: at the exit, and at the next first turn. A **two-bit saturating counter** has four states and predicts “taken” in the upper two. One exit moves it from strongly to weakly taken, so it is wrong only once: 90% instead of 80%. For a branch that alternates, both are poor. The answer is **history**: keep the last n outcomes in a shift register, and use a separate counter for each of the 2ⁿ patterns. With two outcomes of history, an alternating branch is learned perfectly after a few turns.',
      'A **branch target buffer** remembers where each branch led, because the address is needed one cycle later, long before decoding. Returns have a small stack of their own. Current predictors combine histories of very different lengths and choose the longest one that has proved itself.',
      { type: 'code', language: 'c', title: 'The same sum with and without a decision', code: 'long count_big(const int *a, int n, int limit) {\n  long sum = 0;\n  for (int i = 0; i < n; i++)\n    if (a[i] >= limit) sum += a[i];\n  return sum;\n}\n\nlong count_big_flat(const int *a, int n, int limit) {\n  long sum = 0;\n  for (int i = 0; i < n; i++)\n    sum += (a[i] >= limit) ? a[i] : 0;\n  return sum;\n}', notes: [
        { line: 4, text: 'With random data and a limit in the middle, this branch cannot be predicted. If the data is sorted, it is wrong about once.' },
        { line: 11, text: 'Written this way, a compiler will usually choose a conditional move: no branch, no guess. It may do the same for line 4, so look at the machine code before you draw conclusions.' },
      ] },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop and desktop', body: 'Cores have well over ten stages, and predict one or two branches in every cycle. Sorting data before a long loop with an “if” can make it much faster.', to: '/how-things-work/laptop' },
      { title: 'Microcontroller', body: 'A small core such as a Cortex-M has only a few stages. Wrong guesses cost little, and the time a piece of code takes is easy to foresee. That matters more than speed when a motor has to stop in time.', to: '/engineering/handbook/cortex-m' },
      { title: 'Compilers', body: 'They move instructions around so that a load is not followed directly by the instruction that needs its value. Your program is rarely executed in the order you wrote it.' },
      { title: 'Signal processors and GPUs', body: 'They avoid the problem. A graphics processor switches to another group of threads while one is waiting, so it needs no guessing.', to: '/learn/inside-a-gpu' },
      { title: 'A pipeline you can watch', body: 'Six instructions on the line, with waits and wrong guesses that you can switch on.', to: '/visualizations/cpu-pipeline' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a pipelined processor: five stages, and three helpers that forward results, hold instructions back and predict branches.',
      nodes: { fetch: ['Fetch', 0, 0, 'code'], decode: ['Decode', 1, 0, 'code'], execute: ['Execute', 2, 0, 'logic'], memory: ['Memory', 3, 0, 'connection'], write: ['Write back', 3, 1, 'logic'], forward: ['Forwarding', 2, 1, 'logic'], hazard: ['Hazard unit', 1, 1, 'code'], predictor: ['Branch predictor', 0, 1, 'code'] },
      links: ['fetch>decode', 'decode>execute', 'execute>memory', 'memory>write', 'write>forward', 'forward<>execute', 'hazard>decode: wait', 'predictor>fetch: guess'],
    }, components: [
      { id: 'fetch', name: 'Fetch', purpose: 'Brings in the next instruction.', how: 'Reads the instruction at the address the predictor gives, and works out the one after it.', technical: 'Served by the level 1 instruction cache. A miss here starves the whole line.', inputs: 'An address', outputs: 'An instruction', connects: 'Predictor and decode', topic: 'fetch-decode-execute' },
      { id: 'decode', name: 'Decode', purpose: 'Finds out what is asked for, and reads the registers.', how: 'Splits the bits into operation, sources and target.', technical: 'On x86-64, decoding takes several stages of its own, because instructions have different lengths.', inputs: 'An instruction', outputs: 'Values and control signals', connects: 'Fetch, execute and the hazard unit', topic: 'instruction-sets' },
      { id: 'execute', name: 'Execute', purpose: 'Calculates.', how: 'The ALU adds, compares, or works out an address for memory. Branches are decided here.', inputs: 'Two values', outputs: 'A result, an address, or a verdict on a branch', connects: 'Decode, memory and forwarding', topic: 'alu-control-unit' },
      { id: 'memory', name: 'Memory', purpose: 'Loads and stores.', how: 'Instructions that do not touch memory pass through without doing anything.', technical: 'One cycle is only true for a hit in a small cache of a simple core. A miss stalls a simple pipeline for a hundred cycles or more.', inputs: 'An address, perhaps a value', outputs: 'A loaded value', connects: 'The data cache', topic: 'cache-memory' },
      { id: 'write', name: 'Write back', purpose: 'Puts the result into its register.', how: 'Only here does an instruction become final.', inputs: 'A result', outputs: 'A changed register', connects: 'The register file', topic: 'cpu-registers' },
      { id: 'forward', name: 'Forwarding', purpose: 'Hands fresh results to those who need them.', how: 'Compares the target of the instructions ahead with the sources of the one in execute, and switches the newest value through.', technical: 'Wires and comparators grow quickly with the number of stages and parallel units, which is one limit on how wide a core can be.', inputs: 'Results from later stages', outputs: 'An operand for the ALU', connects: 'Execute, memory, write back', topic: 'cpu-pipelines' },
      { id: 'hazard', name: 'Hazard unit', purpose: 'Stops the line when nothing else helps.', how: 'If a load is directly followed by an instruction that needs its value, it holds fetch and decode for one tick.', technical: 'It inserts a bubble, an instruction that does nothing. Early RISC designs left this to the compiler.', inputs: 'Register numbers of neighbouring instructions', outputs: 'A wait signal', connects: 'Fetch and decode', topic: 'cpu-pipelines' },
      { id: 'predictor', name: 'Branch predictor', purpose: 'Guesses where the program goes next.', how: 'Remembers how each branch went before, and where it led.', technical: 'Direction and target are separate problems. The direction comes from counters chosen by address and history, the target from a buffer.', inputs: 'The current address, and the outcomes of past branches', outputs: 'The next address', connects: 'Fetch, and execute for corrections', topic: 'cpu-pipelines' },
    ] },
  ],
  system: [
    'A pipeline makes promises to its neighbours. To software it promises that everything looks as if instructions ran one after the other, although they do not. To the [[cache]] it makes a demand: an instruction and often a piece of data in every single cycle.',
    { type: 'mermaid', label: 'A flowchart of what happens to a branch: predict, fetch on, check, and either carry on or flush the pipeline and train the predictor.', caption: 'Every branch ends by teaching the predictor something. That is why code runs faster the second time.', code: `flowchart LR
  B["Branch arrives"] --> P["Predict<br/>direction and target"]
  P --> F["Fetch on<br/>without waiting"]
  F --> C{"Guess right?"}
  C -->|yes| G["Nothing lost"]
  C -->|no| X["Throw away,<br/>start again"]
  G --> T["Train the predictor"]
  X --> T` },
    'An [[interrupt]] is one more thing that breaks the flow. The processor lets the older instructions finish, drops the younger ones, and remembers exactly where it stopped. When the kernel returns, the line fills again. Part of the price of a [[system-call]] or a [[context-switch]] is simply this: an empty pipeline and a predictor trained on something else.',
  ],
  security: [
    'A guess is harmless as long as nobody can see what was guessed. In 2018, researchers showed that this was not so.',
    { type: 'concepts', items: [
      { name: 'Traces of a wrong guess', body: 'Instructions on the wrong path are undone, but data they loaded may stay in the cache. By measuring times, a program can find out what was loaded. The attacks called Spectre build on this.' },
      { name: 'What is done about it', body: 'Processors keep the predictions of kernel and programs apart, and offer instructions that stop guessing at delicate places. Kernels and browsers use them. This costs some speed.' },
      { name: 'What you can do', body: 'Install updates of system, browser and firmware. The defences are spread over all three.' },
      { name: 'Times that tell', body: 'If code takes a different path depending on a secret, its running time gives a hint. Good encryption code therefore contains no branches that depend on a key.', term: 'side-channel' },
    ] },
    ...technically('The Linux kernel documents its measures in detail: barriers and masked array indexes against trained bounds checks, and separate or restricted prediction for indirect branches.'),
  ],
  takeaways: [
    'A pipeline does not shorten the time for one instruction. It finishes more of them in the same time.',
    'Data hazards are mostly solved by forwarding a result before it is written. A load followed at once by its user still costs a tick.',
    'After a branch the processor guesses. A right guess costs nothing, and a wrong one costs the length of the line, often 15 cycles or more.',
    'Two-bit counters forgive one exception, and history finds patterns.',
    'CPI gathers everything: one, plus stalls, plus branches × wrong guesses × penalty.',
  ],
  check: { questions: [
    ask('faster-what', 'concept', 'What does a pipeline with five stages improve?',
      wrong('The time that a single instruction takes', 'One instruction still passes through all five stages. It may even take slightly longer.'),
      right('The number of instructions finished in a given time', 'Up to one in each tick, because five are in progress at once.'),
      wrong('The number of instructions a program needs', 'That is decided by the program and the instruction set, not by the pipeline.')),
    ask('load-use', 'choice', 'An instruction loads x5 from memory, and the very next one adds x5 to something. What happens in the five-stage pipeline with forwarding?',
      wrong('Nothing special. Forwarding solves it', 'Forwarding needs a value that exists. The loaded value arrives one tick too late.'),
      right('One tick of waiting, then the value is forwarded', 'It leaves memory at the end of a cycle, and is used at the beginning of the next.'),
      wrong('The addition works with the old value of x5', 'That would be a wrong result. The hazard unit exists to prevent it.')),
    ask('sorted', 'scenario', 'A loop adds up all numbers above 500. It runs several times faster after the list has been sorted, although it does the same number of additions. Why?',
      wrong('Sorted numbers are smaller in memory', 'Each takes the same number of bytes, wherever it is in the list.'),
      wrong('The processor skips the numbers below 500', 'It still looks at every one of them.'),
      right('The “if” became predictable', 'First always no, then always yes. In random order, half of the guesses are wrong, and each costs many cycles.')),
    ponder('ten-turns', 'practice', 'A loop runs ten turns and is started a million times. How many wrong guesses does a one-bit predictor make, and how many a two-bit counter?', 'One bit remembers only the last outcome. It is wrong at the exit, and then wrong again at the first turn of the next run, because it remembers the exit. That makes about two million. The two-bit counter is moved only one step by the exit and still expects another turn, so it is wrong only at the exit: about one million.'),
    ponder('why-not-fifty', 'concept', 'If five stages are good, why does nobody build fifty?', 'Each stage needs registers between it and the next, and those take time and energy themselves. The more stages, the smaller the gain from each. The penalty for a wrong guess grows with the length, and so does the number of instructions that depend on one still in progress. A very high clock also makes heat that no cooler can carry away. Somewhere in between lies an optimum, and it has moved with the technology.'),
  ] },
  related: [
    { label: 'Pipeline', to: '/visualizations/cpu-pipeline', why: 'Watch the line stall, forward and guess.' },
    { label: 'Loops and decisions', to: '/lab/assembly/riscv-loop', why: 'Write the kind of branch that predictors live from.' },
    { label: 'Fetch, decode, execute', to: '/learn/how-a-cpu-executes-instructions', why: 'The loop that this lesson overlaps with itself.' },
  ],
  references: [
    cite('mitPipeline', 'Stalling, bypassing and speculation in a classic pipeline.'),
    cite('agner', 'Saturating counters, history, and measured penalties of real processors.'),
    cite('rv32i', 'The instructions used in the example.'),
    cite('kernelSpectre', 'How Linux protects against misuse of branch prediction.'),
  ],
} satisfies Lesson
