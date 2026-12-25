import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-a-cpu-executes-instructions',
  intro: {
    what: 'A processor runs programs by repeating a short loop: **fetch** the next instruction, **decode** what it means, and **execute** it. Then it does the same for the next one.',
    why: 'The loop is the bargain at the heart of computing. If the hardware can do this one thing without mistakes, software can be anything.',
    problem: 'A processor has to turn a list of numbers in memory into action, with nobody to guide it. It must always know where it is in the list, what the current line asks for, and where to go next.',
    where: 'In every processor, from the one in a greetings card to those in a supercomputer. The details differ enormously. The loop does not.',
    engineer: 'Once you can trace this loop, a great deal becomes clear: what a debugger shows, why some code is fast, how operating systems switch between programs, and why attackers fight for control of one particular register.',
  },
  simple: [
    { type: 'statement', text: 'Follow a treasure hunt. Read the note, do what it says, go to the next note.' },
    'Each note is short. “Take three steps north.” “Pick up the red key.” Most of the time you simply go on to the next note. But now and then a note says, “If you have no key yet, go back to note 4.” Then you go around again.',
    'You keep a **finger on the page** so that you never lose your place. A processor does too. Its finger is a small number called the [[program-counter]], which holds the place of the next instruction.',
    'That “go back to note 4” is more powerful than it looks. It lets a short list of notes do a very long job, by repeating. And “**if** you have no key” lets the hunt go differently each time. Repeating and choosing: with those two, plus some simple sums, you can compute anything that can be computed.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Machine code', body: 'The program as numbers in memory. This is the only form a processor can run.', term: 'machine-code' },
      { name: 'Assembly', body: 'The same thing written for people, with short names such as ADD and LOAD.', term: 'assembly' },
      { name: 'Program counter', body: 'The address of the next instruction. Changing it is what “jumping” means.', term: 'program-counter' },
      { name: 'Load and store', body: 'Copy a value from memory into a register, or from a register to memory.' },
      { name: 'Branch', body: 'An instruction that may change the program counter, depending on a condition.' },
      { name: 'Flag', body: 'A single bit that remembers something about the last result, such as “it was zero”.' },
    ] },
    'Here is a complete program for a very small processor. It adds 3 + 2 + 1. Press **Step** and predict what will happen before each stage. Going around the loop three times is worth more than any paragraph.',
    { type: 'visual', visual: 'cpu', caption: 'The program counts down in register A and adds up in register C. The instruction JNZ means “jump if not zero”.' },
  ],
  inside: [
    { type: 'walk', title: 'One turn of the loop', diagram: {
      label: 'The program counter gives memory an address. The instruction goes to the instruction register, then the decoder, which steers the registers and the arithmetic unit. A branch can write back to the program counter.',
      nodes: { pc: ['Program counter', 0, 0, 'code'], memory: ['Memory', 1, 0, 'connection'], ir: ['Instruction register', 2, 0, 'code'], decoder: ['Decoder', 2, 1, 'code'], registers: ['Registers', 1, 1, 'logic'], alu: ['ALU', 1, 2, 'logic'], branch: ['Branch logic', 0, 1, 'code'] },
      links: ['pc>memory: address', 'memory>ir: instruction', 'ir>decoder', 'decoder>registers: choose', 'registers<>alu: values', 'branch>pc: new address', 'alu>branch: was it zero?'],
    }, steps: [
      { title: 'Fetch', body: 'The program counter holds 3, so memory is asked for whatever is at address 3. The instruction comes back and is kept in a register of its own.', technical: 'The address goes out, and the instruction word returns from the instruction cache. In a simple design the counter is increased in the same cycle.', at: ['pc', 'memory', 'ir'] },
      { title: 'Move the finger on', body: 'The program counter goes to 4 right away, before the instruction is even carried out. “Next” is the normal case.', at: ['pc'] },
      { title: 'Decode', body: 'The bits are split into fields. This one says: add, use registers C and A, and put the answer in C.', technical: 'Because the fields sit in fixed positions, a simple processor can read the registers at the same time as it works out the operation.', at: ['ir', 'decoder', 'registers'] },
      { title: 'Execute', body: 'The two values go to the arithmetic unit, and the sum comes back to register C. If the answer were zero, a flag would remember it.', at: ['registers', 'alu'] },
      { title: 'Or jump instead', body: 'If the instruction is a branch, the interesting result is not a number but a place. When its condition is true, a new address is written into the program counter, and the next fetch happens there.', technical: 'A taken branch in a pipelined processor means that the instructions fetched after it were the wrong ones, and must be thrown away unless the branch was predicted.', at: ['alu', 'branch', 'pc'] },
    ] },
    'So the input to the loop is one number, the address in the program counter. The output is a change: in a register, in memory, or in the counter itself.',
  ],
  deep: [
    ...simply(
      'A real processor does not wait for one instruction to finish before it starts the next. Think of a laundry. While the first load dries, the second is washing and the third is being sorted. Each load still takes the same time, but clean clothes come out far more often. This is a **[[pipeline]]**.',
      'It works beautifully until a load depends on the one before it. If the next instruction needs an answer that is not ready, it has to wait. And after an “if”, the processor does not yet know which instruction comes next, so it **guesses**, based on what happened last time. It guesses right well over nine times out of ten. When it is wrong, it throws the unfinished work away and starts again from the right place.',
      { type: 'expand', title: 'Who writes these instructions?', text: 'Almost nobody does by hand. People write in languages such as Python, C or JavaScript. Other programs, called compilers and interpreters, turn that into machine code. One line of Python may become hundreds of instructions.' },
    ),
    ...technically(
      'Here is a real encoding. In RISC-V, `add x3, x1, x2` is one 32-bit word with six fields, always in the same places:',
      { type: 'code', language: 'text', title: 'add x3, x1, x2 in RISC-V machine code', code: 'funct7   rs2    rs1    funct3  rd     opcode\n0000000  00010  00001  000     00011  0110011\n\nas a single number: 0x002081B3', notes: [
        { line: 1, text: 'rs1 and rs2 are the registers to read, and rd is the one to write. The opcode says this is an operation between registers, and the funct fields say which one.' },
        { line: 2, text: 'Change funct7 to 0100000 and the very same word means subtract. One bit separates + from −.' },
        { line: 4, text: 'This is what the processor sees. Everything else is notation for people.' },
      ] },
      'A classic [[pipeline]] has five stages: fetch, decode and read registers, execute, access memory, and write back. In the ideal case one instruction finishes in every cycle. Three things spoil the ideal. A **data hazard** is needing a result that is not ready, mostly solved by forwarding it straight from one stage to another. A **control hazard** is a branch whose outcome is not known yet. A **structural hazard** is two instructions wanting the same hardware.',
      { type: 'formula', tex: 'CPI = 1 + b\\,m\\,p', inputs: [
        { symbol: 'b', name: 'share of instructions that are branches', unit: '%', min: 0, max: 40, step: 1, value: 20 },
        { symbol: 'm', name: 'share of branches guessed wrong', unit: '%', min: 0, max: 50, step: 0.5, value: 5 },
        { symbol: 'p', name: 'cycles lost by a wrong guess', unit: 'cycles', min: 1, max: 25, step: 1, value: 15 },
      ], result: { symbol: 'CPI', name: 'cycles for each instruction', unit: '', of: (v) => 1 + (v.b / 100) * (v.m / 100) * v.p }, say: (_, cpi) => `The guesses cost ${((cpi - 1) * 100).toFixed(1)}% extra time. Deeper pipelines lose more with each mistake, so they need better predictors.` },
      'High-performance cores go further. They decode several instructions in each cycle, rename registers to remove false dependencies, run instructions as soon as their inputs are ready, and then **retire** them in program order, so that the result looks as if they had run one by one.',
      { type: 'expand', title: 'What is a precise exception?', text: 'If an instruction fails, say by dividing by zero or touching forbidden memory, the operating system must see the machine as if every earlier instruction had finished and no later one had started. Retiring in order makes that possible, even when dozens of instructions were in progress out of order.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop', body: 'When an app stops responding, it is often stuck in a loop. The processor is working perfectly, going around the same few instructions for ever.', to: '/how-things-work/laptop' },
      { title: 'Drone', body: 'A small processor runs one loop hundreds of times a second: read the sensors, work out the error, set the motors. Every turn must finish on time.', to: '/how-things-work/drone' },
      { title: 'Smartphone', body: 'The operating system pauses one app by saving its registers and program counter, then loading another’s. Dozens of apps take turns without ever noticing.', to: '/how-things-work/smartphone' },
      { title: 'Factory controller', body: 'It reads every input, runs its whole program, and sets every output, thousands of times an hour. It is the same loop, one level up.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts that take part in executing an instruction.',
      nodes: { predictor: ['Branch predictor', 0, 0, 'code'], pc: ['Program counter', 1, 0, 'code'], imem: ['Instruction memory', 2, 0, 'connection'], ir: ['Instruction register', 3, 0, 'code'], decoder: ['Decoder', 3, 1, 'code'], regs: ['Register file', 2, 1, 'logic'], alu: ['ALU', 1, 1, 'logic'], dmem: ['Data memory', 0, 1, 'connection'] },
      links: ['predictor>pc', 'pc>imem', 'imem>ir', 'ir>decoder', 'decoder>regs', 'regs>alu', 'alu<>dmem', 'alu>pc'],
    }, components: [
      { id: 'pc', name: 'Program counter', purpose: 'Says where the next instruction is.', how: 'Goes up by one instruction each time, unless a branch gives it a new place.', technical: 'In RISC-V the base instructions are 4 bytes, so it goes up by 4. The compressed extension allows 2-byte instructions as well.', inputs: 'The next address, or a branch target', outputs: 'An address', connects: 'Instruction memory and branch logic', common: 'One for each thread', topic: 'cpu-registers' },
      { id: 'imem', name: 'Instruction memory', purpose: 'Holds the program.', how: 'Give it an address and it returns the instruction stored there.', technical: 'Usually the first-level instruction cache, kept separate from the data cache so that both can be used in the same cycle.', inputs: 'An address', outputs: 'An instruction', connects: 'Program counter and instruction register', common: '32 to 64 KB of SRAM in a large core', topic: 'cache-memory' },
      { id: 'ir', name: 'Instruction register', purpose: 'Keeps the current instruction still.', how: 'The bits stay here while the other parts look at them.', inputs: 'An instruction', outputs: 'Its fields', connects: 'Decoder', common: 'Part of the pipeline registers in modern designs', topic: 'fetch-decode-execute' },
      { id: 'decoder', name: 'Decoder', purpose: 'Turns bits into orders.', how: 'Looks at the pattern and switches on the right parts: these registers, that operation, write the answer there.', technical: 'Fixed-length formats decode easily. On x86, where instructions are from 1 to 15 bytes long, finding where the next one starts is a real cost.', inputs: 'The fields of an instruction', outputs: 'Control signals', connects: 'Registers, ALU and memory', common: 'Several in parallel in a large core', topic: 'alu-control-unit' },
      { id: 'regs', name: 'Register file', purpose: 'Supplies the values and keeps the results.', how: 'A small table. The instruction names two rows to read and one to write.', technical: 'It needs several ports so that a number of reads and writes can happen in one cycle, which makes it expensive and explains why it is small.', inputs: 'Register numbers, and a value to write', outputs: 'Two values', connects: 'ALU', common: '32 registers of 64 bits', topic: 'cpu-registers' },
      { id: 'alu', name: 'ALU', purpose: 'Works out the answer.', how: 'Adds, subtracts or compares. For loads and stores it works out the address. For branches it checks the condition.', inputs: 'Two values and an operation', outputs: 'A result and flags', connects: 'Registers, data memory and branch logic', common: 'Answers in a single cycle', topic: 'alu-control-unit' },
      { id: 'dmem', name: 'Data memory', purpose: 'Holds everything that does not fit in registers.', how: 'Only load and store instructions come here. The others stay within the registers.', technical: 'This separation defines a load–store architecture such as ARM or RISC-V. On x86, arithmetic can work on memory directly, and is split into steps inside the chip.', inputs: 'An address, perhaps a value', outputs: 'The value at that address', connects: 'ALU and registers', common: 'The first-level data cache', topic: 'cache-memory' },
      { id: 'predictor', name: 'Branch predictor', purpose: 'Guesses which way a decision will go.', how: 'It remembers what each branch did recently. Loops nearly always go round again, so guessing “again” is usually right.', technical: 'Modern predictors use long histories of earlier branches and are right more than 95% of the time on typical code.', inputs: 'The address of a branch, and recent history', outputs: 'A guess', connects: 'Program counter', common: 'In every fast core, and absent from tiny ones', topic: 'cpu-pipelines' },
    ] },
  ],
  system: [
    'Trace one line of an ordinary program down to the loop and back.',
    { type: 'walk', title: 'From a line of code to a changed screen', diagram: {
      label: 'Source code is compiled to machine code, stored, loaded into memory, executed, and its result shown on screen through the operating system.',
      nodes: { source: ['A line of code', 0, 0, 'code'], compiler: ['Compiler', 1, 0, 'code'], file: ['File on storage', 2, 0, 'connection'], ram: ['RAM', 2, 1, 'connection'], cpu: ['Processor', 1, 1, 'logic'], os: ['Operating system', 0, 1, 'code'] },
      links: ['source>compiler', 'compiler>file: machine code', 'file>ram: loaded', 'ram<>cpu: fetch, load, store', 'cpu>os: please draw'],
    }, steps: [
      { title: 'Translate', body: 'The line says `total = total + 1`. A compiler turns it into three instructions: load total into a register, add 1, and store it back.', at: ['source', 'compiler'] },
      { title: 'Load', body: 'When you open the app, the operating system copies those instructions from storage into RAM and sets the program counter to the first one.', at: ['file', 'ram'] },
      { title: 'Run', body: 'Fetch, decode, execute, three times. It takes around a billionth of a second.', at: ['ram', 'cpu'] },
      { title: 'Ask for help', body: 'The program may not touch the screen itself. It asks the operating system, using a special instruction that switches the processor to its privileged mode and jumps to a fixed place.', at: ['cpu', 'os'] },
    ] },
    { type: 'expand', title: 'What if something urgent happens in the middle?', text: 'A device can raise an interrupt. The processor finishes what it must, saves the program counter, and jumps to a handler. When that is done, the saved address goes back into the program counter, and the interrupted program carries on without noticing.' },
  ],
  security: [
    'The processor runs whatever the program counter points to. So the question “who can change the program counter?” is one of the most important in computer security.',
    { type: 'concepts', items: [
      { name: 'Overwritten return address', body: 'When a function is called, the place to return to is written in memory. If a careless program lets too much input spill over it, the processor will “return” to wherever the input says. Checked languages, guard values and protected return stacks all exist to stop this.' },
      { name: 'Data that runs', body: 'Memory that holds data can be marked as not executable. If the program counter ends up there, the processor refuses and raises an error.' },
      { name: 'Endless loops', body: 'Simple devices have a [[watchdog]]: a timer that restarts them unless the program checks in regularly.' },
    ] },
    ...technically('Newer processors help further. A shadow stack keeps a protected second copy of return addresses, and compares the two. Pointer authentication signs an address with a secret key and checks the signature before using it. Both turn a silent takeover into a clean crash.'),
  ],
  takeaways: [
    'A processor repeats one loop: fetch, decode, execute.',
    'The program counter holds the address of the next instruction. Jumping means changing it.',
    'Instructions are simple: move a value, do a sum, compare, or jump.',
    'Loops and decisions come from branches, and they are what make programs powerful.',
    'Real processors overlap instructions and guess ahead, but the result is always as if they ran one at a time.',
  ],
  check: { questions: [
    ask('order', 'choice', 'What does the processor do straight after fetching an instruction?',
      wrong('Executes it', 'It cannot do so yet. It does not know what the bits mean.'),
      right('Decodes it', 'The bits have to be split into an operation and its registers before anything can happen.'),
      wrong('Stores it back in memory', 'The instruction is still in memory. Fetching only made a copy.')),
    ask('jump', 'choice', 'What does a jump instruction actually change?',
      right('The program counter', 'The next fetch uses the new address, so the program carries on from there.'),
      wrong('The order of instructions in memory', 'They stay where they are. Only the finger on the page moves.'),
      wrong('The clock speed', 'The clock keeps ticking as before.')),
    ask('stuck', 'scenario', 'In the program above, suppose register B held 0 instead of 1. What would happen?',
      wrong('It would finish sooner', 'The count in A would never go down, so the condition for stopping would never be met.'),
      right('It would go around the loop for ever', 'Taking away 0 leaves A as it was. It never reaches zero, so “jump if not zero” always jumps.'),
      wrong('The processor would report an error', 'Each instruction is perfectly valid. The processor cannot see that the program makes no progress.')),
    ponder('pipeline', 'concept', 'A pipeline does not make any single instruction faster. Why does it make programs faster?', 'Because the stages overlap. While one instruction is executing, the next is being decoded and the one after that is being fetched. Each still passes through every stage, but one finishes in nearly every tick, instead of one every five ticks.'),
    ponder('trace', 'practice', 'Reset the model above and run it by hand on paper for the first four instructions. What is in A, B and C?', 'After the three loads, A is 3, B is 1 and C is 0. The fourth instruction adds A to C, so C becomes 3. The program counter now holds 4, the address of the subtraction.'),
  ] },
  related: [
    { label: 'Inside a processor', to: '/lab/cpu', why: 'The same model on a larger bench.' },
    { label: 'Instruction sets', to: '/explore/computer-architecture/instruction-sets', why: 'The contract that says which instructions exist.' },
  ],
  references: [
    cite('riscvEncoding', 'The fields of the add instruction and its opcode.'),
    cite('rv32i', 'Fixed 32-bit instructions and the program counter in RISC-V.'),
    cite('intelSdm', 'Interrupts, exceptions and privilege on x86 processors.'),
  ],
} satisfies Lesson
