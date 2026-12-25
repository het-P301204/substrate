import { addressTranslation, cacheCoherence, instructionExplorer, memoryBytes } from './systems'
import { hasWebGL } from '@/components/diagrams/Stage3D'
import { processorModel } from '../components'
import { define, type Visualization } from '../types'
import { caching, cells, cellStory, cycle, flash, lineup, LEVELS, pipeline, race, storage, styles, translate, type CacheState, type CellKind, type CellState, type Cycle, type Flash, type Job, type Pattern, type Program, type Race, type Sample, type Storage, type Styles, type Task, type Virtual } from './models'
import { BoardScene, CacheScene, CellScene, CycleScene, FlashScene, LevelTable, PipelineScene, RaceScene, StorageScene, StylesScene, VirtualScene } from './scenes'

const time = (ms: number) => (ms < 1 ? `${(ms * 1000).toFixed(0)} µs` : ms < 1000 ? `${ms.toFixed(ms < 10 ? 1 : 0)} ms` : `${(ms / 1000).toFixed(1)} s`)

const cpuCycle = define<Cycle>({
  id: 'cpu-cycle', size: [860, 440], Scene: CycleScene,
  look: 'The inside of a small processor as a plan, with its memory on the right. Every value you see is calculated by a working model.',
  together: 'The program counter says where the next instruction is. The control unit reads it and tells the other parts what to do. Registers hold the values, the ALU calculates, and the buses carry everything between them. Then the loop starts again.',
  change: ['Choose another instruction, and other parts take part.', 'Change the numbers, and the result changes with them.', 'Run the short program, and the cache begins to help: it remembers the neighbours of what was fetched.'],
  limits: 'This is a teaching processor, not a real product, and the moments shown are not clock cycles. A modern core works on many instructions at once, guesses jumps, and has several levels of cache.',
  parameters: [{ key: 'sample', name: 'Run', type: 'choice', value: 'add', options: [['add', 'Add two registers'], ['load', 'Load from memory'], ['store', 'Store to memory'], ['jump', 'Jump'], ['program', 'A short program']] }, { key: 'a', name: 'First number', type: 'range', value: 7, min: -50, max: 99, show: String, when: (p) => ['add', 'load', 'program'].includes(p.sample as string) }, { key: 'b', name: 'Second number', type: 'range', value: 5, min: -50, max: 99, show: String, when: (p) => ['add', 'store', 'program'].includes(p.sample as string) }],
  model: { kind: 'frames', frames: (p) => cycle(p.sample as Sample, p.a as number, p.b as number), pace: 2100 },
  readings: (s) => [['Stage', { ready: 'waiting', fetch: 'fetch', decode: 'decode', execute: 'execute', write: 'write back' }[s.stage]], ['Instruction', s.asm || 'none yet'], ['Finished', String(s.done)]],
  legend: [{ tone: 'violet', mark: 'dot', text: 'Address' }, { tone: 'cyan', mark: 'dot', text: 'Data on its way' }, { tone: 'amber', mark: 'dot', text: 'Command' }, { tone: 'mint', mark: 'dot', text: 'Result' }],
  components: [
    { id: 'pc', name: 'Program counter', purpose: 'Holds the address of the next instruction.', how: 'It moves on by one after every fetch. A jump puts another address into it.', connects: 'It feeds the address bus. The control unit can overwrite it.', fails: 'If a wrong address gets in, the processor runs whatever lies there.', security: 'Many attacks aim at exactly this: getting a chosen address into the program counter.', term: 'program-counter', topic: 'cpu-registers', now: (s) => `Holds ${s.pc}` },
    { id: 'ir', name: 'Instruction register', purpose: 'Holds the instruction being worked on.', how: 'It keeps the pattern of bits steady while the control unit reads it.', term: 'instruction', topic: 'cpu-registers', now: (s) => s.asm || 'Empty' },
    { id: 'control', name: 'Control unit', purpose: 'Reads the instruction and directs all other parts.', how: 'It takes the first bits, the operation code, and switches on the signals that this operation needs.', connects: 'Its lines lead to every other part.', term: 'control-unit', topic: 'alu-control-unit' },
    { id: 'registers', name: 'Registers', purpose: 'A few places for the values in use.', how: 'They are the fastest memory of all, and there are only a handful.', connects: 'They hand numbers to the ALU and take back results.', term: 'register', topic: 'cpu-registers', now: (s) => `R0 = ${s.registers[0]}, R1 = ${s.registers[1]}` },
    { id: 'alu', name: 'ALU', purpose: 'Calculates and compares.', how: 'Adders and gates work on all bits at once. The control unit picks which result counts.', connects: 'It takes two numbers from the registers and gives one back.', term: 'alu', topic: 'alu-control-unit', now: (s) => (s.alu ? `${s.alu.a} + ${s.alu.b}${s.alu.result !== undefined ? ` = ${s.alu.result}` : ''}` : 'Idle') },
    { id: 'cache', name: 'Cache and memory interface', purpose: 'Answers from nearby, or asks the memory.', how: 'It keeps small groups of cells that were used lately. If the wanted one is there, that is a hit.', connects: 'Every access to memory passes through it.', term: 'cache', topic: 'cache-memory', now: (s) => (s.hit === undefined ? 'Nothing asked' : s.hit ? 'Hit' : 'Miss') },
    { id: 'memory', name: 'Memory', purpose: 'Holds the program and its data.', how: 'Both lie in the same row of numbered cells. Only the way they are used tells them apart.', connects: 'Over the bus. The address goes out, and data comes back.', term: 'ram', topic: 'ram-rom' },
  ],
  steps: [
    { title: 'Everything starts here', text: 'The program counter holds one number: the address of the next instruction.', frames: [0, 0], lit: ['pc'] },
    { title: 'Fetch', text: 'The address travels to memory, and the instruction comes back. To the memory it is just a number like any other.', frames: [1, 2] },
    { title: 'Decode', text: 'The control unit splits the pattern: the first bits say what to do, the rest say with what.', technical: 'Here five bits name the operation, three the register and eight the operand: 16 bits for the whole instruction.', frames: [3, 3] },
    { title: 'Execute', text: 'Two registers hand their numbers to the ALU, and it adds them.', frames: [4, 5] },
    { title: 'Write back', text: 'The result goes into a register, and the loop starts again. Every program ever written runs this way.', frames: [6, -1], offer: ['a', 'b'] },
    { title: 'A trip to memory', text: 'This instruction needs memory twice: once to fetch the instruction, and once more for the number. That is why programs keep values in registers while they can.', set: { sample: 'load' }, frames: [0, -1] },
    { title: 'A whole program', text: 'Load two numbers, add them, store the result, stop. Watch the cache: after the first miss, the next three instructions are already there.', set: { sample: 'program' }, frames: [0, -1], offer: ['sample', 'a', 'b'] },
  ],
})

type Pipe = ReturnType<typeof pipeline> & { now: number }
const pipelineView = define<Pipe>({
  id: 'cpu-pipeline', size: [850, 404], Scene: PipelineScene,
  look: 'Six instructions, one per row, moving through five stages. Each column is one clock cycle.',
  together: 'While one instruction is executed, the next is decoded and the one after it is fetched, as on an assembly line. Ideally one instruction is finished in every cycle.',
  change: ['Without forwarding, an instruction waits until the result it needs has been written back.', 'With forwarding, results are handed on directly. Only a value loaded from memory still costs a wait.', 'A wrong guess at a branch means that work already begun is thrown away.'],
  limits: 'The classic five-stage design used in textbooks. Memory always answers in one cycle here. Modern cores have more stages, handle several instructions in each of them, and run them out of order.',
  parameters: [{ key: 'forward', name: 'Hand results on directly', type: 'switch', value: true }, { key: 'guess', name: 'Branch guessed right', type: 'switch', value: true }],
  model: { kind: 'frames', pace: 800, frames: (p) => { const x = pipeline(p.forward as boolean, p.guess as boolean); return [{ text: 'Nothing has started yet. Press Play, or step through cycle by cycle.', state: { ...x, now: 0 } }, ...Array.from({ length: x.cycles }, (_, i) => { const now = i + 1, busy = x.rows.filter((r) => !r.dropped && r.slots.some((c) => c.at === now)), wait = busy.filter((r) => r.slots.some((c) => c.at === now && c.waits)), done = x.rows.filter((r) => !r.dropped && r.slots.at(-1)!.at === now); return { text: `Cycle ${now}: ${busy.length} ${busy.length === 1 ? 'instruction is' : 'instructions are'} in progress${wait.length ? `, and ${wait.length === 1 ? `“${wait[0].text.replace(/\s+/g, ' ')}” waits` : `${wait.length} wait`}` : ''}${done.length ? `. “${done[0].text.replace(/\s+/g, ' ')}” is finished` : ''}.`, lit: wait.length ? ['stages', 'waits'] : undefined, state: { ...x, now } } })] } },
  readings: (s) => [['All six take', `${s.cycles} cycles`], ['Each on average', `${(s.cycles / lineup.length).toFixed(1)} cycles`], ['Without a pipeline', `${lineup.length * 5} cycles`]],
  legend: [{ tone: 'violet', mark: 'fill', text: 'F, fetch' }, { tone: 'cyan', mark: 'fill', text: 'D, decode, and M, memory' }, { tone: 'amber', mark: 'fill', text: 'X, execute' }, { tone: 'mint', mark: 'fill', text: 'W, write back' }, { tone: 'rose', mark: 'fill', text: 'Thrown away' }],
  components: [
    { id: 'stages', name: 'Stages', purpose: 'Split the work into equal pieces.', how: 'Each stage does one small thing, so the clock can tick faster. Every tick, everything moves one stage on.', term: 'pipeline', topic: 'cpu-pipelines', now: (s) => (s.now ? `Cycle ${s.now} of ${s.cycles}` : 'Not started') },
    { id: 'waits', name: 'Waits', purpose: 'Hold an instruction back until its input exists.', how: 'The second instruction needs R1, which the first is still fetching from memory. It waits in place, and everything behind it waits too.', topic: 'cpu-pipelines', now: (s) => `${s.rows.flatMap((r) => r.slots).filter((c) => c.slot === 'D' && c.waits).length} waiting cycles in decode` },
    { id: 'branch', name: 'The branch', purpose: 'Decides which way the program goes on.', how: 'The answer is known only in the execute stage. To avoid idling, the processor guesses and goes on.', fails: 'After a wrong guess, two instructions are dropped here. In a modern core it can be more than a dozen.', security: 'Work that was thrown away can still leave traces in the cache. Spectre, found in 2018, reads them.', term: 'branch-prediction', topic: 'cpu-pipelines', now: (s) => (s.rows.some((r) => r.dropped) ? 'Guessed wrong' : 'Guessed right') },
  ],
  steps: [
    { title: 'An assembly line', text: 'Five stages, and an instruction in each. From cycle 5 on, nearly every cycle finishes one.', frames: [0, -1] },
    { title: 'Wait for me', text: 'Without shortcuts, an instruction that needs a result must wait until it is written back. Count the dots.', set: { forward: false }, frames: [0, -1] },
    { title: 'The shortcut', text: 'Forwarding hands a result straight to the next instruction. One wait is left, because memory is slower than the ALU.', technical: 'This is the load-use hazard. Compilers try to put an unrelated instruction into the gap.', frames: [0, -1], lit: ['waits'] },
    { title: 'Guessed wrong', text: 'The branch went the other way. Two instructions were already on their way, and are dropped. Good guessing matters: programs branch about every fifth instruction.', set: { guess: false }, frames: [0, -1], offer: ['forward', 'guess'] },
  ],
})

const memoryHierarchy = define<CacheState>({
  id: 'memory-hierarchy', size: [850, 370], Scene: CacheScene, Beside: LevelTable,
  look: 'A processor, a small cache and a larger RAM. The processor asks for one word after another, in an order you choose.',
  together: 'The cache keeps copies of a few lines of RAM, each four words long. If the wanted word is there, the answer takes about a nanosecond. If not, a whole line comes from RAM, and that takes about 80 times as long.',
  change: ['In order: one miss brings four words, so three hits follow.', 'With wide jumps, every access misses, unless the cache is large enough for all of them.', 'A loop over few words hits every time, once all of them fit into the cache. Make the cache smaller, and it is no better than reading in order.'],
  limits: 'One small cache with four words to a line, which throws out what was not used for longest. Real processors have three levels, lines of 64 bytes, and circuits that fetch ahead when they notice a pattern. The times are typical, not measured.',
  parameters: [{ key: 'pattern', name: 'Order of the words', type: 'choice', value: 'row', options: [['row', 'In order'], ['jumps', 'With wide jumps'], ['loop', 'The same few again and again'], ['random', 'Anywhere'], ] }, { key: 'size', name: 'Lines in the cache', type: 'range', value: 4, min: 1, max: 8, show: String }],
  model: { kind: 'frames', frames: (p) => caching(p.pattern as Pattern, p.size as number), pace: 420 },
  readings: (s) => [['Hits', s.count ? `${Math.round((s.hits / s.count) * 100)}%` : '–'], ['Average', s.count ? `${(s.ns / s.count).toFixed(1)} ns` : '–'], ['RAM alone', `${LEVELS[2].ns} ns`]],
  legend: [{ tone: 'mint', mark: 'fill', text: 'Hit' }, { tone: 'amber', mark: 'fill', text: 'Miss, a line is on its way' }, { tone: 'cyan', mark: 'fill', text: 'In the cache now' }],
  components: [
    { id: 'cpu', name: 'Processor', purpose: 'Asks for data all the time.', how: 'It could finish several instructions in every nanosecond, and has to wait when data is not there.', topic: 'cpu-architecture', now: (s) => (s.at < 0 ? 'About to begin' : `Asks for word ${s.at}`) },
    { id: 'cache', name: 'Cache', purpose: 'Keeps what was used lately close by.', how: 'It stores whole lines, because a program that needs one word usually needs its neighbours next.', connects: 'It sits on the same chip as the processor, and is made of [[sram]].', fails: 'A program that jumps around gets little out of it.', security: 'How long an answer takes reveals whether data was in the cache. Some attacks measure just that.', term: 'cache', topic: 'cache-memory', now: (s) => (s.hit === undefined ? 'Empty' : s.hit ? 'Hit' : 'Miss') },
    { id: 'ram', name: 'RAM', purpose: 'Holds everything that is running.', how: 'It is large and cheap for each bit, but further away, and its cells have to be read a row at a time.', term: 'dram', topic: 'ram-rom', now: (s) => (s.hit === false ? 'Sending a line' : 'Not needed at the moment') },
    { id: 'time', name: 'Average time', purpose: 'Says what the processor really notices.', how: 'With 75% hits, the average is still about 20 times that of a hit. The last few percent matter most.', topic: 'cache-memory', now: (s) => (s.count ? `${(s.ns / s.count).toFixed(1)} ns for each access` : 'Nothing measured yet') },
  ],
  steps: [
    { title: 'The first one is slow', text: 'The cache is empty, so the first word has to come from RAM. Its three neighbours come along.', frames: [0, 1] },
    { title: 'The next ones are fast', text: 'Three hits, then a miss, and so on. Reading in order makes good use of every line.', frames: [1, 24] },
    { title: 'Jumping around', text: 'The same number of accesses, but each one lands in another line. Every single one has to wait for RAM. The program did not change, only its order.', set: { pattern: 'jumps' }, frames: [0, 24] },
    { title: 'Again and again', text: 'A loop that uses 12 words fits into four lines. After the first round, every access is a hit.', set: { pattern: 'loop' }, frames: [0, -1], offer: ['size'] },
    { title: 'Too small by one line', text: 'With only two lines, each round throws out just what the next round needs. This is why the size of a cache can matter so much.', technical: 'This is called thrashing. A least-recently-used cache is at its worst when a loop is slightly larger than the cache.', set: { pattern: 'loop', size: 2 }, frames: [0, -1], offer: ['pattern', 'size'] },
  ],
})

const cpuGpu = define<Race>({
  id: 'cpu-and-gpu', size: [800, 390], Scene: RaceScene,
  look: 'The same work on two processors: eight fast cores on the left, two thousand slow ones on the right.',
  together: 'Work that can be split goes to all cores at once. Work in which each step needs the one before stays on a single core, and there only the speed of that core counts.',
  change: ['More jobs favour the GPU, once there are enough to keep its cores busy.', 'Even a few percent that cannot be split hold the GPU back.', 'Copying data to the GPU costs time, so very small jobs are not worth it.'],
  limits: 'Round numbers that show the idea, not two products: a GPU core here has a tenth of the speed of a CPU core. In practice the part that cannot be split stays on the CPU, so both work together. Memory speed is left out.',
  parameters: [{ key: 'jobs', name: 'Small jobs to do', type: 'range', value: 8000, min: 10, max: 20000, step: 10, show: (v) => v.toLocaleString('en-GB') }, { key: 'alone', name: 'Cannot be split', type: 'range', value: 0, min: 0, max: 50, show: (v) => `${v}%` }],
  model: { kind: 'clock', state: (p, t) => race(p.jobs as number, (p.alone as number) / 100, t), length: 1, rate: 0.2, step: 0.05, show: (t) => `${Math.round(t * 100)}%` },
  readings: (s) => [['CPU', time(s.cpu)], ['GPU', time(s.gpu)]],
  says: (s) => s.gpu < s.cpu ? `The GPU is ${(s.cpu / s.gpu).toFixed(s.cpu / s.gpu < 10 ? 1 : 0)} times as fast here.` : `The CPU is ${(s.gpu / s.cpu).toFixed(s.gpu / s.cpu < 10 ? 1 : 0)} times as fast here.`,
  legend: [{ tone: 'violet', mark: 'fill', text: 'CPU core at work' }, { tone: 'cyan', mark: 'fill', text: 'GPU core at work' }],
  components: [
    { id: 'cpu', name: 'CPU', purpose: 'Good at one thing after another.', how: 'Few cores, each with much effort spent on guessing ahead and avoiding waits.', term: 'core', topic: 'cpu-architecture', now: (s) => `${s.cpuBusy} of 8 cores busy` },
    { id: 'gpu', name: 'GPU', purpose: 'Good at the same thing many times.', how: 'Thousands of simple units. Groups of them carry out the same instruction on different data.', connects: 'Its data has to be copied over from main memory first, unless both share one memory.', topic: 'gpu-architecture', now: (s) => `${s.gpuBusy.toLocaleString('en-GB')} of 2,000 cores busy` },
    { id: 'alone', name: 'The part that cannot be split', purpose: 'Limits what more cores can do.', how: 'If a tenth of the work must run alone, even endless cores make the whole only ten times as fast. This is Amdahl’s law.', topic: 'parallel-processing', now: (s) => `${Math.round(s.alone * 100)}%` },
    { id: 'time', name: 'Time', purpose: 'Shows who finishes first.', how: 'The bars run on the same scale.', topic: 'gpu-computing' },
  ],
  steps: [
    { title: 'Many small jobs', text: 'Eight thousand jobs that do not depend on each other, such as the pixels of a picture. The GPU spreads them out and wins clearly.', lit: ['gpu', 'time'] },
    { title: 'Only a handful', text: 'With 50 jobs, most of the GPU has nothing to do. Its cores are slow, and copying the data comes on top.', set: { jobs: 50 }, lit: ['cpu', 'time'], offer: ['jobs'] },
    { title: 'What cannot be split', text: 'Ten percent of the work must run one after the other. On a slow core that takes so long that the GPU loses.', technical: 'Speed-up = 1 ÷ (s + (1 − s) ÷ n), with s the share that cannot be split and n the number of cores.', set: { alone: 10 }, lit: ['alone', 'time'], offer: ['jobs', 'alone'] },
  ],
})

const riscCisc = define<Styles>({
  id: 'risc-and-cisc', size: [800, 340], Scene: StylesScene,
  look: 'The same small task on two kinds of processor. The left one has rich instructions, the right one simple ones.',
  together: 'Both have to read, add and write. CISC packs that into one instruction. RISC writes the three parts out, and its instructions have one or two fixed lengths.',
  change: ['For a value in memory, CISC needs fewer instructions and less code.', 'For values already in registers, the two look almost the same.'],
  limits: 'Instruction counts and code sizes are typical for x86 and for 32-bit ARM or RISC-V instructions. The steps are not clock cycles. On a real RISC processor, the address must first be put into a register, which takes another instruction or two. Today’s x86 processors turn their instructions into simple ones inside, so the old border has become thin.',
  parameters: [{ key: 'task', name: 'The number is in', type: 'choice', value: 'memory', options: [['memory', 'Memory'], ['registers', 'A register']] }],
  model: { kind: 'frames', frames: (p) => styles(p.task as Task), pace: 2200 },
  readings: (s) => [['Instructions', `${s.cisc.length} against ${s.risc.length}`], ['Code', `${s.ciscBytes} against ${s.riscBytes} bytes`]],
  legend: [{ tone: 'amber', mark: 'fill', text: 'CISC' }, { tone: 'cyan', mark: 'fill', text: 'RISC' }, { tone: 'mint', mark: 'fill', text: 'Memory' }],
  components: [
    { id: 'cisc', name: 'CISC', purpose: 'Complex instruction set: one instruction can do a lot.', how: 'Instructions have different lengths, on x86 from 1 to 15 bytes. The decoder has to find out where each one ends.', connects: 'It dates from a time when memory was scarce, and short programs were worth a lot.', term: 'instruction-set', topic: 'risc-cisc', now: (s) => s.ciscNow ?? 'Nothing yet' },
    { id: 'risc', name: 'RISC', purpose: 'Reduced instruction set: many simple instructions.', how: 'Only loads and stores touch memory. Everything else works on registers, so instructions flow evenly through the pipeline.', connects: 'Phones, most microcontrollers and many newer laptops use it.', term: 'instruction-set', topic: 'arm-x86', now: (s) => s.riscNow ?? 'Nothing yet' },
    { id: 'memory', name: 'Memory', purpose: 'Holds the number to change.', how: 'Whatever the style, the number has to come in and go out again.', term: 'ram', topic: 'ram-rom', now: (s) => `Holds ${s.stored ? s.sum : s.price}` },
  ],
  steps: [
    { title: 'The same job', text: 'Add 5 to a number in memory. On the left that is one instruction, on the right it is three.', frames: [0, 0], lit: ['cisc', 'risc'] },
    { title: 'The same work', text: 'Watch both sides: read, add, write. The rich instruction does not make the work disappear, it only hides the parts.', frames: [0, -1] },
    { title: 'Already in a register', text: 'Now both need one instruction. Compilers keep values in registers whenever they can, so most of a program looks like this.', set: { task: 'registers' }, frames: [0, -1], offer: ['task'] },
  ],
})

const memoryCells = define<CellState>({
  id: 'memory-cells', size: [780, 410], Scene: CellScene,
  look: 'One single bit, stored in four different ways. Choose the kind of memory and follow its bit through writing, waiting, reading and a power cut.',
  together: 'The word line chooses the cell. The bit line carries the value in or out. What lies between them decides how fast the cell is, how small, and whether it remembers without power.',
  change: ['Choose another kind of memory, and see what happens at the power cut.', 'Change the bit. In flash, a 0 means that charge is trapped.'],
  limits: 'Cells are drawn as circuits, not as they look on a chip. Flash is shown with one bit to a cell. Real drives keep three or four by measuring how much charge is trapped.',
  parameters: [{ key: 'kind', name: 'Memory', type: 'choice', value: 'dram', options: (Object.keys(cells) as CellKind[]).map((k): [string, string] => [k, k === 'rom' ? 'ROM' : cells[k].name]) }, { key: 'bit', name: 'The bit', type: 'choice', value: '1', options: [['1', '1'], ['0', '0']] }],
  model: { kind: 'frames', frames: (p) => cellStory(p.kind as CellKind, Number(p.bit)), pace: 2600 },
  readings: (s) => [['Made of', cells[s.kind].made], ['Read in', cells[s.kind].read], ['Without power', cells[s.kind].volatile ? 'forgets' : 'remembers'], ['Used for', cells[s.kind].use]],
  legend: [{ tone: 'violet', mark: 'line', text: 'Word line, chooses' }, { tone: 'cyan', mark: 'line', text: 'Bit line, carries the value' }, { tone: 'amber', mark: 'fill', text: 'Charge, or power' }],
  components: [
    { id: 'word', name: 'Word line', purpose: 'Chooses a row of cells.', how: 'It opens the transistors of thousands of cells at once.', topic: 'ram-rom' },
    { id: 'bit', name: 'Bit line', purpose: 'Carries a value to the cell or away from it.', how: 'A sensitive amplifier at its end decides whether it sees a 1 or a 0.', topic: 'ram-rom' },
    { id: 'cell', name: 'The cell', purpose: 'Keeps one bit.', how: 'SRAM: a loop of transistors. DRAM: a tiny capacitor. Flash: trapped electrons. ROM: a wire that is there or missing.', term: 'dram', topic: 'ram-rom', now: (s) => (s.lost ? 'Its bit is lost' : `Holds ${s.bit}`) },
    { id: 'power', name: 'Power', purpose: 'Keeps volatile memory alive.', how: 'SRAM and DRAM need it all the time. Flash and ROM need it only for reading and writing.', term: 'volatile', topic: 'storage-systems', security: 'DRAM fades within seconds, not at once. An attacker who cools the chips can sometimes read them after switching off, which is one reason to encrypt memory.', now: (s) => (s.powered ? 'On' : 'Off') },
  ],
  steps: [
    { title: 'DRAM: a leaky bucket', text: 'A bit is a little charge on a capacitor. It leaks, so it must be topped up again and again. In return the cell is tiny, and gigabytes fit on a chip.', frames: [0, -1] },
    { title: 'SRAM: a loop', text: 'Two inverters hold each other in place. No topping up, and very fast, but six transistors for each bit. So it is used where little memory has to be very fast: caches, registers and small chips.', set: { kind: 'sram' }, frames: [0, -1] },
    { title: 'Flash: a trap', text: 'Electrons are forced through an insulator into a trap, and stay there for years without power. Writing is slow, and wears the insulator.', set: { kind: 'flash', bit: '0' }, frames: [0, -1] },
    { title: 'ROM: built in', text: 'The bit was decided in the factory. It can never change, which is useful for the first code that a chip runs.', set: { kind: 'rom' }, frames: [0, -1], offer: ['kind', 'bit'] },
  ],
})

const storageDrives = define<Storage>({
  id: 'storage-drives', size: [870, 380], Scene: StorageScene,
  look: 'A hard disk with its spinning platter and moving arm, and next to it the chips of an SSD. The bars compare how long the same job takes.',
  together: 'A hard disk has to move its arm and then wait until the right spot comes round. An SSD has no moving parts. NVMe is a faster way to talk to an SSD, and lets it work on many requests at the same time.',
  change: ['Many small pieces: the disk spends nearly all its time moving and waiting.', 'One large file in a row: the disk is far better, because it only has to find the beginning.', 'Several requests at once help SSDs, because different chips can answer side by side.'],
  limits: 'Typical figures for each kind, not a test of products. Caches in the drive and the system are left out, and the disk is drawn far slower than it turns. It always reads 200 MB/s here, whatever its speed.',
  parameters: [{ key: 'job', name: 'Job', type: 'choice', value: 'random', options: [['random', 'Many small pieces'], ['stream', 'One large file']] }, { key: 'rpm', name: 'Speed of the disk', type: 'choice', value: '7200', options: [['5400', '5,400 /min'], ['7200', '7,200 /min'], ['15000', '15,000 /min']] }, { key: 'atOnce', name: 'Requests at the same time', type: 'range', value: 1, min: 1, max: 32, show: String, when: (p) => p.job === 'random' }],
  model: { kind: 'clock', state: (p, t) => storage(p.job as Job, Number(p.rpm), p.atOnce as number, t), length: 12, rate: 0.45, loop: true, step: 0.25, show: (t) => `piece ${Math.floor(t) + 1}` },
  readings: (s) => [['Move the arm', `${s.seek} ms`], ['Wait for the spot', `${s.wait.toFixed(1)} ms`], ['Hard disk', time(s.hdd)], ['NVMe', time(s.nvme)]],
  says: (s) => s.job === 'random' ? `The hard disk needs ${Math.round(s.hdd / s.nvme).toLocaleString('en-GB')} times as long as the NVMe drive. This is why an old computer feels new with an SSD.` : `In a row, the hard disk needs ${Math.round(s.hdd / s.nvme)} times as long. For films and backups it still does its job, and costs less for each terabyte.`,
  legend: [{ tone: 'amber', mark: 'line', text: 'Moving or waiting' }, { tone: 'mint', mark: 'line', text: 'Reading' }, { tone: 'cyan', mark: 'fill', text: 'Flash chip at work' }],
  components: [
    { id: 'platter', name: 'Platter', purpose: 'Holds the data as magnetic marks.', how: 'A disc of glass or metal with a very thin magnetic layer. It never stops while the drive works.', topic: 'hdd-ssd', now: (s) => `Half a turn takes ${s.wait.toFixed(1)} ms` },
    { id: 'arm', name: 'Arm and head', purpose: 'Goes to the right track.', how: 'The head floats on a cushion of air, some nanometres above the platter.', fails: 'A knock can make it touch the surface and destroy it. That is a head crash.', topic: 'hdd-ssd', now: (s) => ({ seek: 'Moving', wait: 'In place, waiting', read: 'Reading' })[s.phase] },
    { id: 'flash', name: 'Flash chips', purpose: 'Hold the data of an SSD.', how: 'Any place can be reached without moving anything, and several chips can work side by side.', term: 'flash', topic: 'nand-flash' },
    { id: 'times', name: 'Comparison', purpose: 'Shows the same job on three drives.', how: 'SATA was made for disks: about 550 MB/s, and one queue with 32 places. NVMe uses PCI Express and has up to 65,535 queues.', topic: 'nvme' },
  ],
  steps: [
    { title: 'Find it first', text: 'For every small piece the arm has to move, and then wait for the disc to turn. The reading itself takes almost no time.', lit: ['arm', 'platter'] },
    { title: 'All in a row', text: 'With one large file the arm stays where it is. Data flows without a break.', set: { job: 'stream' }, lit: ['platter', 'times'], offer: ['job'] },
    { title: 'Nothing moves', text: 'An SSD answers in less than a tenth of a millisecond. With several requests at once it gets faster still, because its chips share the work.', set: { atOnce: 16 }, lit: ['flash', 'times'], offer: ['job', 'atOnce', 'rpm'] },
  ],
})

const flashBlocks = define<Flash>({
  id: 'flash-blocks', size: [800, 330], Scene: FlashScene,
  look: 'Inside an SSD: three blocks of flash with six pages each. Follow a few files as they are written, changed and moved.',
  together: 'Flash can be written page by page, but erased only block by block. So the controller never overwrites. It writes to a fresh place, remembers where that is, and cleans up later.',
  change: ['Step through, and watch how changing a small file leaves an old copy behind.', 'Notice that cleaning up means writing again. This hidden extra work wears the drive.'],
  limits: 'Real blocks have hundreds of pages, and a drive has many thousands of blocks. The controller here cleans up in the open. A real one does it in quiet moments.',
  parameters: [], model: { kind: 'frames', frames: flash, pace: 2600 },
  readings: (s) => [['Free pages', String(s.blocks.flat().filter((p) => p.kind === 'empty').length)], ['Old copies', String(s.blocks.flat().filter((p) => p.kind === 'old').length)]],
  legend: [{ tone: 'mint', mark: 'fill', text: 'Valid data' }, { tone: 'plain', mark: 'dash', text: 'Old copy, waiting to be erased' }],
  components: [
    { id: 'controller', name: 'Controller', purpose: 'Decides where everything goes.', how: 'It keeps a table from the addresses that the computer uses to the pages where the data really is.', connects: 'The computer never learns where its files lie.', fails: 'If the table is lost, so is the data, even though the chips still hold it.', topic: 'storage-controllers' },
    { id: 'page', name: 'Page', purpose: 'The smallest piece that can be written.', how: 'Often 16 kilobytes. Once written, it cannot be written again until its block has been erased.', topic: 'nand-flash' },
    { id: 'block', name: 'Block', purpose: 'The smallest piece that can be erased.', how: 'Erasing takes some milliseconds, far longer than reading.', topic: 'nand-flash', security: 'A deleted file can survive as an old copy for a while. Encrypting the drive solves that: throw away the key, and all copies are worthless.' },
    { id: 'wear', name: 'Wear', purpose: 'Every block can be erased only so often.', how: 'Some hundred to some thousand times, depending on the type. Spreading the work evenly is called wear levelling.', topic: 'nand-flash', now: (s) => `Erased ${s.wear.join(', ')} times` },
  ],
  steps: [
    { title: 'Write', text: 'Fresh pages are filled one after the other.', frames: [0, 1] },
    { title: 'Change without overwriting', text: 'A changed file goes to a new page. The old one stays behind as waste.', frames: [2, 3] },
    { title: 'Clean up', text: 'To win space, valid pages are moved, and then the whole block is erased at once.', frames: [4, 6] },
    { title: 'Share the wear', text: 'New data goes to the block that was used least. A good controller makes all blocks grow old together.', frames: [7, 7] },
  ],
})

const virtualMemory = define<Virtual>({
  id: 'virtual-memory', size: [770, 390], Scene: VirtualScene,
  look: 'Two programs, each with its own private view of memory. On the right is the real memory that they share.',
  together: 'Each program uses addresses of its own, starting from 0. The memory unit of the processor looks up, in a table that belongs to the program, where the page really lies. If it is not in RAM, the operating system fetches it.',
  change: ['Change the program: the same address leads to another place in RAM.', 'Choose a page that is not in RAM, and see how the system deals with it.'],
  limits: 'Six frames instead of millions, and a table with one level. Real tables have four or five, and a small cache for recent look-ups. The page that is thrown out is assumed to be unchanged. Otherwise it would have to be saved first.',
  parameters: [{ key: 'program', name: 'Program', type: 'choice', value: 'music', options: [['music', 'Music player'], ['browser', 'Browser']] }, { key: 'page', name: 'Page', type: 'range', value: 0, min: 0, max: 3, show: String }, { key: 'offset', name: 'Position in the page', type: 'range', value: 100, min: 0, max: 4095, show: (v) => v.toLocaleString('en-GB') }],
  model: { kind: 'frames', frames: (p) => translate(p.program as Program, p.page as number, p.offset as number), pace: 2600 },
  readings: (s) => [['The program says', s.address.toLocaleString('en-GB')], ['Really at', s.real?.toLocaleString('en-GB') ?? 'not known yet']],
  legend: [{ tone: 'violet', mark: 'line', text: 'What the program asks for' }, { tone: 'mint', mark: 'line', text: 'Where it really is' }, { tone: 'amber', mark: 'line', text: 'Page being loaded' }],
  components: [
    { id: 'program', name: 'Program', purpose: 'Uses memory as if it were alone.', how: 'Its addresses always begin at 0, wherever it was loaded.', topic: 'virtual-memory', now: (s) => `Asks for page ${s.page}` },
    { id: 'table', name: 'Page table', purpose: 'Says where each page really is.', how: 'The operating system writes it, and the processor reads it on every access.', connects: 'Each program has its own. Switching programs means switching tables.', security: 'A program cannot name a page that is not in its table. That is what keeps programs apart.', topic: 'virtual-memory' },
    { id: 'ram', name: 'Real memory', purpose: 'Is divided into frames of the same size as pages.', how: 'Pages of different programs lie mixed up, in any order.', term: 'ram', topic: 'ram-rom' },
    { id: 'disk', name: 'Drive', purpose: 'Holds pages that do not fit.', how: 'Reaching it takes about a thousand times as long as reading RAM, even with a fast SSD.', fails: 'If too many programs share too little RAM, the computer does little more than swap pages.', topic: 'memory-management' },
  ],
  steps: [
    { title: 'A private view', text: 'The music player asks for address 100, in its page 0. It has no idea where that really is.', frames: [0, 0], lit: ['program'] },
    { title: 'Look it up', text: 'The table says: page 0 is in frame 2. The position inside the page stays the same.', frames: [1, -1] },
    { title: 'Same address, other place', text: 'The browser asks for exactly the same address, and lands elsewhere. The two cannot see each other’s data.', set: { program: 'browser' }, frames: [0, -1] },
    { title: 'Not there', text: 'This page is not in RAM. The program is stopped, the system loads the page, and the program goes on as if nothing had happened.', technical: 'This is a page fault. The processor raises an exception, and the kernel handles it.', set: { page: 2 }, frames: [0, -1], offer: ['program', 'page', 'offset'] },
  ],
})

const pc = 'motherboards-chipsets'
const motherboardExplorer = define<{ view: string }>({
  id: 'motherboard-explorer', Scene: BoardScene, model: { kind: 'still', state: (p) => ({ view: p.view as string }) },
  look: 'A typical desktop motherboard. Choose any part, or show only where power goes, or only where data goes.',
  together: 'The processor sits in the middle, because nearly everything needs a short way to it. Fast parts are joined to it directly. Slower ones share the chipset, which has one link to the processor. Power comes in at the edges and is converted close to where it is used.',
  change: ['Show the flow of data: the fast lines meet at the processor, the slower ones at the chipset.', 'Show the flow of power: 12 volts come in, and about 1 volt reaches the processor.', 'Choose a part to see only its own connections.'],
  limits: 'A representative layout, not a standard and not a product. Real boards differ in what they have and in where it sits. On some, the BIOS chip is joined to the processor instead of the chipset. The cooler is drawn as an outline, so you can see the socket.',
  parameters: [{ key: 'view', name: 'Show', type: 'choice', value: 'all', options: [['all', 'Parts'], ['data', 'Data'], ['power', 'Power']] }, { key: 'as', name: 'As', type: 'choice', value: 'flat', options: [['flat', 'Drawing'], ['3d', 'Model']], when: hasWebGL }],
  says: (s) => ({ all: 'Choose a part. Its connections light up in the drawing.', data: 'Every cyan line is a data connection. The memory bus and the PCIe lanes of the processor are the busiest.', power: 'Every amber line carries power. The voltage falls and the current rises on the way to the processor.' })[s.view]!,
  legend: [{ tone: 'cyan', mark: 'dash', text: 'Data' }, { tone: 'amber', mark: 'dash', text: 'Power' }],
  components: [
    { id: 'cpu', name: 'CPU socket', purpose: 'Holds the processor and joins its contacts to the board.', how: 'More than a thousand springy contacts press against the processor. A lever holds it down.', connects: 'Directly to RAM, the graphics card, one or more SSDs and the chipset. Power comes from the regulators.', fails: 'A bent contact can disable a memory channel or stop the computer from starting.', security: 'The processor holds the first keys and checks that start a [[secure-boot]].', term: 'core', topic: 'cpu-architecture' },
    { id: 'ram', name: 'RAM slots', purpose: 'Hold the memory modules.', how: 'Two modules in the right slots work side by side as two channels, which doubles the width of the road.', connects: 'Only to the processor, over lines of carefully matched length.', fails: 'A loose module is the most common reason why a new computer stays dark.', security: 'Rapidly reading one row can disturb its neighbours, an effect known as Rowhammer. Error-correcting memory helps.', term: 'dram', topic: 'ram-rom' },
    { id: 'vrm', name: 'Voltage regulators, VRM', purpose: 'Turn 12 volts into about 1 volt for the processor.', how: 'Several switching converters work in turns, so that the current stays smooth. Coils and capacitors store energy between the pulses.', connects: 'From the CPU power connector to the socket. The way is short, because the current can exceed 100 amps.', fails: 'Overheated or aged parts make the computer unstable under load.', security: 'Software can ask for lower voltages. Doing that on purpose has been used to provoke errors, so makers have locked it.', topic: 'power-regulation' },
    { id: 'eps', name: 'CPU power connector', purpose: 'Brings 12 volts for the processor alone.', how: 'Four or eight pins, straight from the power supply.', connects: 'To the voltage regulators.', fails: 'If it is forgotten, fans turn but nothing else happens.', topic: 'power-regulation' },
    { id: 'atx', name: 'Main power connector', purpose: 'Brings power for everything else.', how: '24 pins with 3.3, 5 and 12 volts, and a small standby supply that is always on.', connects: 'To RAM, chipset, slots and sockets, partly through smaller regulators.', fails: 'A loose plug causes random restarts.', topic: 'power-regulation' },
    { id: 'gpu', name: 'Graphics card in its PCIe slot', purpose: 'Calculates pictures, and anything else that can be done in parallel.', how: 'It has its own processor, its own memory and its own regulators: a computer on a card.', connects: 'Over 16 PCIe lanes to the processor. The slot gives at most 75 watts, so strong cards have extra power plugs.', fails: 'Heavy cards bend, and a loose contact shows as a black screen.', security: 'Cards on this bus can read main memory by themselves. The processor has a unit, the IOMMU, that limits what they may reach.', topic: 'gpu-architecture' },
    { id: 'pcie', name: 'Smaller PCIe slots', purpose: 'Take other cards: sound, network, capture.', how: 'The same protocol with fewer lanes. A short card also works in a longer slot.', connects: 'Usually to the chipset.', topic: 'bus-architecture', security: 'An unknown card is as trusted as the processor lets it be. Only fit what you know.' },
    { id: 'm2', name: 'M.2 slot with an NVMe SSD', purpose: 'Holds a small, fast drive.', how: 'The drive lies flat on the board and speaks NVMe over four PCIe lanes.', connects: 'Often directly to the processor. Further M.2 slots hang on the chipset.', fails: 'It slows itself down when it gets hot.', security: 'Anyone with a screwdriver can take it out. Encryption protects what is on it.', topic: 'nvme' },
    { id: 'sata', name: 'SATA connectors', purpose: 'Join larger or older drives by cable.', how: 'Each one serves one drive, at up to about 550 megabytes a second.', connects: 'To the chipset.', fails: 'A bad cable causes errors that look like a dying drive.', topic: 'sata' },
    { id: 'chipset', name: 'Chipset', purpose: 'Gathers slower connections.', how: 'Think of it as a hub: USB, SATA, network and sound share its one link to the processor.', connects: 'To the processor over a link that is itself much like PCIe.', fails: 'Without it, keyboard, drives and network all disappear.', security: 'It often contains a small separate processor for management. Its firmware needs updates too.', topic: pc },
    { id: 'bios', name: 'BIOS/UEFI chip', purpose: 'Holds the first code that runs.', how: 'A small flash chip. The processor reads it before there is any operating system.', connects: 'Over a simple serial line, SPI.', fails: 'If an update is interrupted, the board may not start. Many boards keep a second copy.', security: 'Whoever changes this code controls everything that comes later. That is why updates are signed, and why the chip can be locked against writing.', term: 'uefi', topic: 'bios-uefi' },
    { id: 'battery', name: 'Coin cell', purpose: 'Keeps the clock running, and on some boards the settings.', connects: 'To the clock, usually inside the chipset.', how: 'It lasts for years, because it only has to supply a tiny clock circuit.', fails: 'When it is empty, the computer wakes up with the wrong date. Secure websites then refuse to work.', topic: 'bios-uefi' },
    { id: 'network', name: 'Network controller', purpose: 'Turns data into Ethernet signals.', how: 'It stores and checks frames by itself, and tells the processor when something has arrived.', connects: 'To the chipset over a PCIe lane, and to the socket at the back.', fails: 'Its small lights are the first thing to look at when there is no connection.', security: 'It can start a sleeping computer from the network. Switch that off if you do not need it.', term: 'ethernet', topic: 'ethernet' },
    { id: 'audio', name: 'Audio controller', purpose: 'Turns numbers into sound and back.', how: 'It contains converters in both directions. It sits in a corner, away from noisy parts, often behind a gap in the copper.', connects: 'To the chipset, and to the sockets for loudspeakers and microphone.', fails: 'Hum and hiss mostly come from the supply or from bad grounding.', term: 'adc', topic: 'adc-dac' },
    { id: 'rear', name: 'Rear connections', purpose: 'Join the computer to the outside.', how: 'USB, network, sound and picture. The metal shield around them also keeps interference in.', connects: 'To the chipset, the network controller and the audio controller. Picture sockets here belong to the graphics inside the processor. A graphics card has sockets of its own.', fails: 'These sockets take force every day, and wear out first.', security: 'A strange USB stick can pretend to be a keyboard.', topic: pc },
    { id: 'cooler', name: 'CPU cooler', purpose: 'Carries heat away from the processor.', how: 'Metal takes up the heat, pipes with a little liquid spread it, and a fan blows it off.', connects: 'It is pressed onto the processor, with paste in between to fill tiny gaps.', fails: 'Dust or dried paste make the processor slow itself down.', topic: 'cooling-power' },
    { id: 'pcb', name: 'The board itself', purpose: 'Carries and joins everything.', how: 'Six or more layers of copper. Only the outer two are visible.', term: 'pcb', topic: 'pcb-fundamentals' },
  ],
  steps: [
    { title: 'Everything meets here', text: 'The processor sits in this socket. Look at what lies around it: whatever needs to be fast is close.', lit: ['cpu'] },
    { title: 'The fast neighbours', text: 'RAM, the graphics card and the SSD have lines of their own to the processor.', lit: ['cpu', 'ram', 'gpu', 'm2'], set: { view: 'data' } },
    { title: 'The hub', text: 'Drives on cables, network, sound and USB share the chipset, and its single link to the processor.', lit: ['chipset'], set: {} },
    { title: 'Where the power goes', text: '12 volts arrive at the top left. The regulators turn them into about 1 volt, with a very high current, right next to the processor.', set: { view: 'power' }, lit: ['eps', 'vrm', 'cpu'], offer: ['view'] },
    { title: 'The first code', text: 'This small chip holds the firmware. When you press the power button, the processor starts reading here.', lit: ['bios'] },
    { title: 'Take a walk', text: 'Turn the model, and choose anything you like. Each part tells you what it does, what it is joined to, and what goes wrong with it.', set: { as: '3d' }, offer: ['as', 'view'] },
  ],
})

export const visualizations: Visualization[] = [cpuCycle, pipelineView, memoryHierarchy, cpuGpu, riscCisc, memoryCells, storageDrives, flashBlocks, virtualMemory, instructionExplorer, memoryBytes, addressTranslation, cacheCoherence, motherboardExplorer, processorModel]
