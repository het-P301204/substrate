import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-a-cpu',
  intro: {
    what: 'The CPU, or central processing unit, is the part of a computer that carries out instructions. It reads one small command, does it, and moves on to the next. That is all it ever does.',
    why: 'Early calculating machines were rewired for each new job. The CPU separated the machine from the job: the hardware stays the same, and a list of [[instruction|instructions]] in memory tells it what to be today.',
    problem: 'We want one device that can be a calculator, a music player and a chess partner. Building one circuit for each would be hopeless. One circuit that follows any list of instructions solves all of them at once.',
    where: 'In laptops, phones and servers, and also in washing machines, bank cards and car keys. Most people own dozens without knowing it.',
    engineer: 'Everything about performance, battery life and much of security comes from how the CPU spends its time. Software that suits the hardware can be many times faster than software that ignores it.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a cook who follows recipes perfectly and has no idea what they are cooking.' },
    'The cook reads one line of the recipe, does precisely what it says, and reads the next. “Fetch the bowl from shelf 40.” “Add these two amounts.” “If the bowl is empty, go back to line 12.” The cook never wonders whether it will taste good.',
    'A CPU is that cook. The **recipe book** is the program. The **shelves** are memory: large, but a walk away. The **worktop** is a handful of tiny spaces called [[register|registers]], right in front of the cook, where everything must be placed before it can be worked on. The **knife and scales** are the part that does the sums.',
    'Each step is almost laughably small. The CPU is powerful because it does billions of them every second and never loses its place. A film, a game and a spreadsheet are all just very long recipes.',
    { type: 'note', title: 'Where the picture stops being true', text: 'A cook finishes one line before starting the next. A modern CPU has several lines in progress at once, and even guesses which line will come next. The result is always the same as if it had taken them one by one.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Instruction', body: 'One small command, such as “add these two registers”. It is stored in memory as a number.', term: 'instruction' },
      { name: 'Program', body: 'A list of instructions, in order.' },
      { name: 'Memory', body: 'Where the program and its data are kept while they are in use. Each place has a number, called its [[address]].', term: 'ram' },
      { name: 'Register', body: 'A tiny, extremely fast storage place inside the CPU. There are only a few dozen.', term: 'register' },
      { name: 'Clock', body: 'A steady beat that keeps every part in step. A 3 GHz clock ticks three billion times a second.', term: 'clock' },
      { name: 'Core', body: 'One complete set of the parts that follow instructions. Most CPUs today have several, each working on its own program.', term: 'core' },
    ] },
    'Notice that instructions and data sit in the **same** memory, and both are just numbers. That idea, the stored program, is what makes a computer general. Loading a new program is no harder than loading a new photo.',
  ],
  inside: [
    'Follow a single instruction, “add register 2 to register 1”, through the machine.',
    { type: 'walk', title: 'One addition', diagram: {
      label: 'The control unit fetches an instruction from memory by way of the cache, then directs registers to feed the arithmetic unit, which writes a result back.',
      nodes: { memory: ['Main memory', 0, 0, 'connection'], cache: ['Cache', 1, 0, 'logic'], control: ['Control unit', 2, 0, 'code'], clock: ['Clock', 0, 1, 'matter'], registers: ['Registers', 1, 1, 'logic'], alu: ['Arithmetic unit', 2, 1, 'logic'] },
      links: ['memory<>cache: blocks', 'cache>control: instruction', 'control>alu: “add”', 'cache<>registers: data', 'registers>alu', 'clock>registers'],
    }, steps: [
      { title: 'Fetch', body: 'The control unit asks for the next instruction. It usually finds a copy in the cache, close by, and does not have to wait for main memory.', technical: 'The [[program-counter]] supplies the address. A hit in the first-level cache takes a few cycles. A trip to main memory takes hundreds.', at: ['cache', 'control'] },
      { title: 'Decode', body: 'The control unit looks at the bits and works out what they ask for: an addition, using registers 1 and 2.', technical: 'Fields in the instruction select the operation, the two sources and the destination.', at: ['control'] },
      { title: 'Read the registers', body: 'The two numbers leave their registers and arrive at the arithmetic unit.', at: ['registers', 'alu'] },
      { title: 'Do the sum', body: 'The arithmetic unit adds them. To the electrons it is just gates settling. To us it is 2 + 3 = 5.', technical: 'The [[alu|ALU]] also sets or feeds conditions such as “the result was zero”, which later instructions can use to decide where to go.', at: ['control', 'alu'] },
      { title: 'Write it back', body: 'On the next tick of the clock, the answer is stored in register 1. The CPU is ready for the next line.', technical: 'Registers change only on a clock edge, so half-finished results are never seen.', at: ['clock', 'registers', 'alu'] },
    ] },
    'The next lesson takes this loop apart in slow motion with a real, tiny program.',
  ],
  deep: [
    ...simply(
      'Is a faster clock always better? No. The clock says how often the CPU takes a step, not how much gets done in each. A newer CPU at 3 GHz can easily beat an older one at 4 GHz by finishing more instructions in every tick.',
      'And the CPU often has nothing to do but wait. Main memory is far slower than the registers. In the time it takes to bring one number from memory, the CPU could have done hundreds of additions. That is why so much of a modern chip is [[cache]]: small, fast memory that keeps likely ingredients on the worktop.',
      { type: 'expand', title: 'Why not just make the clock faster?', text: 'Every tick moves charge, and moving charge makes heat. Around 2005, chips reached the point where a faster clock would need more cooling than a computer could reasonably have. Makers changed direction. They added more cores and did more in each tick.' },
    ),
    ...technically(
      'The time a program takes has exactly three factors, sometimes called the iron law of performance:',
      { type: 'formula', tex: 'T = \\frac{N \\times CPI}{f}', inputs: [
        { symbol: 'N', name: 'instructions to run', unit: '', min: 1e6, max: 1e11, value: 1e10, log: true },
        { symbol: 'CPI', name: 'average cycles for each instruction', unit: '', min: 0.2, max: 8, step: 0.1, value: 1 },
        { symbol: 'f', name: 'clock frequency', unit: 'Hz', min: 1e8, max: 6e9, value: 3e9, log: true },
      ], result: { symbol: 'T', name: 'time', unit: 's', of: (v) => (v.N * v.CPI) / v.f }, say: (v) => (v.CPI < 1 ? 'Less than one cycle for each instruction means that several finish in the same tick.' : v.CPI > 3 ? 'A high CPI usually means waiting for memory. Better use of the cache would help more than a faster clock.' : 'A respectable figure for a simple core.') },
      'Architects attack each factor. A richer [[instruction-set]] lowers N, though it may raise CPI. **[[pipeline|Pipelining]]** overlaps the stages of successive instructions. **Superscalar** designs start several in each cycle, and **out-of-order execution** lets later ones go ahead while an earlier one waits for data. [[branch-prediction|Branch prediction]] keeps the pipeline full by guessing which way decisions will go.',
      'All this machinery is hidden behind the instruction set, which is a promise about results, not about how they are reached. That is why the same program runs on a cheap chip and an expensive one. ARM and x86 are the two families most people own. RISC-V is an open one that anybody may build.',
      { type: 'expand', title: 'What does a second core really buy?', text: 'Amdahl’s law gives the limit. If a fraction p of the work can be shared among n cores, the speed-up is 1 / ((1 − p) + p / n). With 90% shareable, even endless cores give at most ten times the speed. The part that must be done in order always wins in the end.' },
    ),
    { type: 'compare', id: 'cpu-gpu' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'The main chip mixes a few fast cores with several small, efficient ones. Scrolling wakes a big core for a moment. Playing music needs only a small one.', to: '/how-things-work/smartphone' },
      { title: 'Laptop', body: 'The CPU raises its clock when you ask for something, and lowers it again to save the battery and stay cool.', to: '/how-things-work/laptop' },
      { title: 'Server', body: 'A server’s CPU may have over a hundred cores, each a little slower than a laptop’s. It is built to serve many people at once, not one person quickly.' },
      { title: 'Washing machine', body: 'Its CPU is tiny and slow, and shares a chip with its memory. Turning a drum does not take gigahertz.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The main blocks of a processor core, with memory outside it.',
      nodes: { control: ['Control unit', 1, 0, 'code'], pc: ['Program counter', 0, 0, 'code'], registers: ['Registers', 1, 1, 'logic'], alu: ['ALU', 0, 1, 'logic'], cache: ['Cache', 2, 0, 'logic'], clock: ['Clock', 2, 1, 'matter'], memory: ['Main memory', 3, 0, 'connection'] },
      links: ['pc>control', 'cache>control', 'control>alu', 'registers<>alu', 'clock>registers', 'cache<>registers', 'memory<>cache'],
      frames: [{ name: 'Processor', from: [0, 0], to: [2, 1] }],
    }, components: [
      { id: 'pc', name: 'Program counter', purpose: 'Remembers the place in the recipe.', how: 'A register that holds the address of the next instruction. It moves on by one step each time, unless an instruction says to jump.', technical: 'With 4-byte instructions it normally increases by 4. Whoever controls this register controls the machine, so protecting it is a central aim of security.', inputs: 'The next address', outputs: 'An address to fetch from', connects: 'Control unit and cache', common: 'Called PC, or the instruction pointer on x86', topic: 'cpu-registers' },
      { id: 'control', name: 'Control unit', purpose: 'Reads instructions and directs the rest.', how: 'It does no sums itself. Like a conductor, it tells the other parts when to act and what to do.', technical: 'Simple designs decode with fixed logic. Complex x86 instructions are first split into smaller internal steps, called micro-operations.', inputs: 'An instruction', outputs: 'Control signals', connects: 'Every other part of the core', common: 'Fixed logic, or a small internal program called microcode', topic: 'alu-control-unit' },
      { id: 'registers', name: 'Registers', purpose: 'Hold what is being worked on now.', how: 'A few dozen named slots. Numbers must be here before they can be added or compared.', technical: 'RISC-V has 32 general registers, one of which always reads as zero. A large core has many more hidden ones, and renames them to let instructions overlap.', inputs: 'Data from cache, or results', outputs: 'Values for the ALU', connects: 'ALU and cache', common: '32 or 64 bits wide', topic: 'cpu-registers' },
      { id: 'alu', name: 'Arithmetic logic unit', purpose: 'Does the sums and comparisons.', how: 'Adds, subtracts, compares, and works on single bits. It is built from the same gates as the half adder.', technical: 'Multiplication, division and floating point usually have units of their own. Wide vector units handle many numbers in one instruction.', inputs: 'Two values and an operation', outputs: 'A result, and facts about it such as “zero”', connects: 'Registers and control unit', common: 'Several in each modern core', topic: 'alu-control-unit' },
      { id: 'cache', name: 'Cache', purpose: 'Keeps copies of what will probably be needed soon.', how: 'Programs tend to use the same things again. Keeping them close saves the long trip to main memory.', technical: 'Organised in lines of typically 64 bytes, over two or three levels. The first is tens of kilobytes and answers in a few cycles. The last is megabytes and is often shared between cores.', inputs: 'Blocks from memory', outputs: 'Instructions and data', connects: 'The core on one side, memory on the other', common: 'Fast SRAM on the same chip', topic: 'cache-memory' },
      { id: 'clock', name: 'Clock', purpose: 'Keeps everyone in step.', how: 'A steady beat. Results are stored only on the beat, when everything has settled.', technical: 'A crystal provides a slow, accurate reference, and a circuit called a phase-locked loop multiplies it into gigahertz. The frequency changes constantly to save power.', inputs: 'A quartz crystal', outputs: 'A regular pulse', connects: 'Every register', common: 'From 1 MHz in tiny chips to 6 GHz in desktops', topic: 'clock-signals' },
      { id: 'memory', name: 'Main memory', purpose: 'Holds the programs and data in use.', how: 'Outside the CPU, and much larger and slower.', inputs: 'Addresses and data to store', outputs: 'The data at an address', connects: 'The cache', common: 'Several gigabytes of DRAM', topic: 'ram-rom' },
    ] },
  ],
  system: [
    'A CPU on its own can do nothing useful. It needs something to follow, somewhere to work, and ways to reach the world.',
    { type: 'mermaid', label: 'Storage loads programs into RAM. The CPU works from RAM through its cache, sends drawing work to the GPU, and exchanges data with devices such as the keyboard, network and screen.', caption: 'The CPU is in the middle, but it is not the boss of the data. Many devices move data to and from memory by themselves and only tell the CPU when they have finished.', code: `flowchart LR
  S["Storage<br/>keeps programs"] -->|load| M["RAM<br/>holds what is running"]
  M <-->|instructions and data| C["CPU"]
  C -->|drawing work| G["GPU"]
  G --> D["Screen"]
  K["Keyboard, network"] -->|interrupt| C
  K <-->|data| M` },
    'When you press a key, the keyboard sends an [[interrupt]]. The CPU pauses its recipe, deals with the key, and goes back to exactly where it was. This happens so quickly that everything seems to be running at once.',
  ],
  security: [
    'The CPU obeys. It cannot tell a good instruction from a harmful one, so protection has to be built around that fact.',
    { type: 'concepts', items: [
      { name: 'Levels of privilege', body: 'The CPU runs ordinary programs with limited rights. Only the operating system may use the instructions that control memory and devices. A program that tries is stopped by the hardware itself.' },
      { name: 'Walls in memory', body: 'Each program sees only its own memory. The CPU checks every single access.' },
      { name: 'Side channels', body: 'A guess that turned out wrong is undone, but it can leave traces in the cache. In 2018, researchers showed that such traces can leak secrets. The best-known cases are called Spectre and Meltdown.' },
      { name: 'Failure', body: 'A CPU that overheats slows itself down, and in the end switches off, to avoid damage.' },
    ] },
    ...technically('Defences against speculative side channels combine microcode updates, compiler changes that stop speculation at sensitive points, and redesigned hardware. They cost some performance, which is why system administrators weigh them against what the machine is used for.'),
  ],
  takeaways: [
    'A CPU follows instructions, one tiny step after another, billions of times a second.',
    'The program is stored in memory as numbers, so the same hardware can do any job.',
    'Its main parts are the control unit, the registers, the arithmetic logic unit and the cache, kept in step by a clock.',
    'Speed depends on how many instructions there are, how many ticks each one takes, and how fast the ticks come.',
    'CPUs often wait for memory. Much of a modern chip exists to avoid that wait.',
  ],
  check: { questions: [
    ask('role', 'choice', 'Which part of the CPU works out what an instruction means?',
      right('The control unit', 'It decodes the instruction and tells the other parts what to do.'),
      wrong('The arithmetic logic unit', 'It does the sum, but only once it has been told which sum.'),
      wrong('The registers', 'They hold values. They do not interpret anything.')),
    ask('ghz', 'choice', 'Computer A runs at 4 GHz and computer B at 3 GHz. Which is faster?',
      wrong('A, because 4 is more than 3', 'The clock counts ticks, not work. B may finish more in each tick.'),
      wrong('B, because slower clocks are more efficient', 'It may use less energy, but that does not make it faster.'),
      right('You cannot tell from this alone', 'You also need to know how many instructions each finishes in a tick, and how long each waits for memory.')),
    ask('slow-program', 'scenario', 'A program runs slowly, although the CPU is a fast one. Measurements show an average of 6 cycles for each instruction. What is the likely cause?',
      wrong('The clock is too slow', 'A slow clock makes each cycle longer. It does not change how many cycles each instruction needs.'),
      right('It spends most of its time waiting for memory', 'Simple instructions take about one cycle or less. An average of six usually means data is not in the cache.'),
      wrong('It has too few instructions', 'Fewer instructions would make it finish sooner.')),
    ponder('stored-program', 'concept', 'Why was it such an important idea to keep the program in the same memory as the data?', 'Because changing what the machine does became as easy as changing its data. No rewiring, no new hardware. It also means that programs can load, translate and update other programs, which is what app stores, compilers and operating systems do all day.'),
    ponder('task-manager', 'practice', 'Open the task manager or activity monitor on a computer. How many cores does it have, and how busy are they while you do nothing?', 'You will probably see between four and twenty, almost all idle. That is normal. A CPU spends most of its life waiting for you, and saves energy by slowing down or sleeping between tasks.'),
  ] },
  related: [
    { label: 'Inside a processor', to: '/lab/cpu', why: 'Step through a program and see each part light up.' },
    { label: 'Motherboard explorer', to: '/lab/motherboard', why: 'Find the CPU on a board, and what it needs close by.' },
  ],
  references: [
    cite('rv32i', 'The number and width of registers in a real instruction set, and its zero register.'),
    cite('memoryHierarchy', 'How long registers, cache and main memory take to answer.'),
  ],
} satisfies Lesson
