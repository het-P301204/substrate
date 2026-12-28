import type { BankQuestion, Choice } from '../../types'

const right = (text: string, why: string): Choice => ({ text, why, right: true })
const wrong = (text: string, why: string): Choice => ({ text, why })

export default [
  /* ---- The idea ---- */
  {
    id: 'bank:what-is-a-computer.power-cut', topic: 'what-is-a-computer', lesson: 'what-is-a-computer', level: 1, form: 'diagram', right: 'store',
    prompt: 'You saved a letter five minutes ago. Now the power fails. Which box still holds the letter?',
    diagram: { label: 'The parts of a computer: keyboard, memory, processor, screen and drive', nodes: { key: ['Keyboard', 0, 0, 'machines'], mem: ['Memory', 1, 0, 'logic'], cpu: ['Processor', 1, 1, 'code'], screen: ['Screen', 2, 0, 'machines'], store: ['Drive', 2, 1, 'matter'] }, links: ['key>mem: numbers', 'mem<>cpu', 'mem>screen: dots', 'mem<>store: files'] },
    why: 'Memory needs power to remember, and the processor holds only what it is working on. Saving copied the letter to the drive, which keeps it without power.',
  },
  {
    id: 'bank:what-is-a-computer.which-one', topic: 'what-is-a-computer', lesson: 'what-is-a-computer', level: 1, form: 'multi',
    prompt: 'In which of these things does a computer do the work?',
    answers: [
      right('A washing machine whose programs can be updated', 'It follows stored instructions that can be changed.'),
      right('A car key that calculates a new code for each press', 'It follows a stored program, however small the chip is.'),
      wrong('A light switch with two positions', 'It passes a decision on. It follows no instructions.'),
      wrong('A thermostat with a metal strip that bends when it gets warm', 'It reacts by its shape alone. There is no program that could be changed.'),
    ],
    why: 'A computer follows instructions that it keeps in its own memory. Neither a screen nor a keyboard is needed for that. Reacting to something is not enough.',
  },
  /* ---- History ---- */
  {
    id: 'bank:evolution-of-computing.timeline', topic: 'evolution-of-computing', lesson: 'history-of-computing', level: 1, form: 'order',
    prompt: 'Put these steps in the history of computing in order.',
    items: ['A machine of relays calculates in binary', 'ENIAC calculates with almost 18,000 valves', 'A stored program runs for the first time', 'A whole circuit is built in one piece of crystal', 'A complete processor is sold as one chip', 'The IBM PC appears'],
    why: 'The dates are 1941, 1945, 1948, 1958, 1971 and 1981. Each step removed a limit of the one before: slow contacts, moving cables, wiring by hand, and at last the price of a processor.',
  },
  {
    id: 'bank:evolution-of-computing.clock', topic: 'evolution-of-computing', lesson: 'history-of-computing', level: 1, form: 'truefalse', right: false,
    prompt: 'Clock rates have hardly risen since about 2005 because transistors could no longer be made smaller.',
    why: 'Transistors went on shrinking for many years after that. What stopped the clock was heat: the voltage could not fall further without leakage, so a faster clock would have needed too much cooling.',
  },
  {
    id: 'bank:evolution-of-computing.doubling', topic: 'evolution-of-computing', lesson: 'history-of-computing', level: 1, form: 'blanks',
    prompt: 'Suppose the number of transistors on a chip doubles every two years.',
    text: 'After 10 years it has grown by a factor of ___, and after 16 years by a factor of ___.', gaps: [['32'], ['256']],
    why: 'Ten years are five doublings, and 2⁵ is 32. Sixteen years are eight, and 2⁸ is 256. Adding instead of multiplying is the usual mistake.',
  },
  /* ---- CPU ---- */
  {
    id: 'bank:cpu-architecture.time', topic: 'cpu-architecture', lesson: 'what-is-a-cpu', level: 2, form: 'blanks',
    prompt: 'A program carries out 6 billion instructions on a processor with 3 GHz.',
    text: 'With 1.5 cycles for each instruction on average it takes ___ seconds. With 0.5 cycles it would take ___ second.', gaps: [['3'], ['1', 'one']],
    why: 'Time is instructions times cycles per instruction, divided by the clock rate. 6 × 1.5 / 3 = 3 seconds, and 6 × 0.5 / 3 = 1 second, at the same clock.',
  },
  {
    id: 'bank:cpu-architecture.parts', topic: 'cpu-architecture', lesson: 'what-is-a-cpu', level: 2, form: 'match',
    prompt: 'Which part of a processor does which job?',
    pairs: [['Control unit', 'Works out what an instruction asks for'], ['Registers', 'Hold the few values in use at this moment'], ['Arithmetic logic unit', 'Adds and compares'], ['Cache', 'Keeps copies of memory close by'], ['Clock', 'Keeps all parts in step']],
    why: 'The control unit gives orders and calculates nothing. Registers and cache both store, but a program names a register itself, while the cache works unseen. The clock carries no data at all.',
  },
  /* ---- ALU ---- */
  {
    id: 'bank:alu-control-unit.idle', topic: 'alu-control-unit', lesson: 'building-an-alu', level: 2, form: 'truefalse', right: false,
    prompt: 'While a simple ALU adds two numbers, its AND and OR circuits rest, because their results are not needed.',
    why: 'All circuits get the same inputs and all of them answer. The multiplexer at the end lets one result through and ignores the others. Choosing afterwards is simpler and quicker than switching circuits on and off.',
  },
  {
    id: 'bank:alu-control-unit.who-chooses', topic: 'alu-control-unit', lesson: 'building-an-alu', level: 2, form: 'diagram', right: 'mux',
    prompt: 'This is one bit of an ALU. The instruction is “and”. Which box makes sure that only this answer leaves the ALU?',
    diagram: { label: 'One bit of an ALU with an inverter, an AND gate, an OR gate, an adder and a selector', nodes: { a: ['Bit a', 0, 0], b: ['Bit b', 0, 2], inv: ['Switchable inverter', 1, 2, 'logic'], and: ['AND gate', 2, 0, 'logic'], or: ['OR gate', 2, 1, 'logic'], add: ['Full adder', 2, 2, 'logic'], mux: ['Multiplexer', 3, 1, 'code'], out: ['Result bit', 4, 1] }, links: ['a>and', 'b>and', 'a>or', 'b>or', 'a>add', 'b>inv', 'inv>add', 'and>mux', 'or>mux', 'add>mux', 'mux>out'] },
    why: 'The gates and the adder calculate all the time. The multiplexer connects one of its inputs to the output, and the control unit tells it which.',
  },
  {
    id: 'bank:alu-control-unit.bench', topic: 'alu-control-unit', lesson: 'building-an-alu', level: 2, form: 'lab', experiment: 'simple-alu',
    prompt: 'Build the simple ALU on the bench. Keep both input numbers still and change only the selection. What changes, and what does not?',
    why: 'Only the output changes. The four circuits in front of the selector keep the results they already had, because their inputs have not moved. An operation is nothing but a setting of the control wires.',
  },
  /* ---- Instruction sets ---- */
  {
    id: 'bank:instruction-sets.names', topic: 'instruction-sets', lesson: 'instruction-set-architecture', level: 2, form: 'blanks',
    prompt: 'An invented instruction set has 64 registers, and an addition names three of them.',
    text: 'Each name needs ___ bits, so the three together take ___ bits of the instruction.', gaps: [['6'], ['18']],
    why: 'Six bits give 2⁶ = 64 different names. Three names take 18 bits, which leaves only 14 of 32 for everything else. That is why many instruction sets stay with 32 registers.',
  },
  {
    id: 'bank:instruction-sets.contract', topic: 'instruction-sets', lesson: 'instruction-set-architecture', level: 2, form: 'multi',
    prompt: 'Which of these belong to the contract that an instruction set makes with programs?',
    answers: [
      right('How many registers there are and what they are called', 'Every program relies on them.'),
      right('Which bit pattern stands for which instruction', 'Without it, no program could run on two different chips.'),
      right('What happens when a program divides by zero', 'Exceptions, or the result in their place, are written down.'),
      wrong('How large the first-level cache is', 'That may differ from chip to chip. Programs run correctly with any size.'),
      wrong('How many stages the pipeline has', 'That is a choice of the microarchitecture, and can change with each generation.'),
    ],
    why: 'The contract says what results a program can rely on. How a chip gets there, and how quickly, is left open. That freedom is why old programs run faster on new processors.',
  },
  {
    id: 'bank:instruction-sets.translate', topic: 'instruction-sets', lesson: 'instruction-set-architecture', level: 3, form: 'short',
    prompt: 'A program was compiled for x86-64, and a new laptop has an ARM processor. Explain how the program can still run, and why nobody needs to know the inside of the old processor for that.',
    model: 'A translator reads the x86-64 instructions and carries out ARM instructions that have the same effect, either while the program runs or in advance. This works because the instruction set is written down exactly: for each instruction it is fixed what happens to registers, memory and flags. How the old chip did it inside was never part of that promise. The results are the same, only the time it takes may differ.',
    must: ['Foreign instructions are translated or imitated', 'The instruction set describes every effect exactly', 'The inside of the chip and its speed are not part of the contract'],
    why: 'An instruction set is a description of behaviour. Anything that behaves in this way can run the program, whether it is a chip or another program.',
  },
  /* ---- Fetch, decode, execute ---- */
  {
    id: 'bank:fetch-decode-execute.add', topic: 'fetch-decode-execute', lesson: 'how-a-cpu-executes-instructions', level: 2, form: 'order',
    prompt: 'A simple processor carries out one addition. Put the steps in order.',
    items: ['Memory delivers the instruction at the address in the program counter', 'The program counter moves on to the next instruction', 'The bits are split into operation and registers', 'The arithmetic unit adds the two values', 'The sum is written into its register'],
    why: 'The counter moves on right after fetching, before anybody knows what the instruction means. If it turns out to be a jump, a new address simply replaces the one that was prepared.',
  },
  {
    id: 'bank:fetch-decode-execute.jump', topic: 'fetch-decode-execute', lesson: 'how-a-cpu-executes-instructions', level: 2, form: 'truefalse', right: true,
    prompt: 'A plain jump instruction changes only the program counter. The program itself stays where it is in memory.',
    why: 'The program counter holds the address of the next instruction. Writing another address there is all that jumping means. Loops and decisions are built from it.',
  },
  {
    id: 'bank:fetch-decode-execute.bench', topic: 'fetch-decode-execute', lesson: 'how-a-cpu-executes-instructions', level: 2, form: 'lab', experiment: 'run-a-program',
    prompt: 'Run the small program on the bench, stage by stage. Before each instruction, write down which register will change, and to what.',
    why: 'Each instruction changes very little: one register, one place in memory, or the program counter. If your notes and the bench agree to the end, you have followed the loop of a processor by hand.',
  },
  /* ---- Assembly ---- */
  {
    id: 'bank:assembly-programming.words', topic: 'assembly-programming', lesson: 'assembly-language', level: 3, form: 'match',
    prompt: 'What are these parts of an assembly program?',
    pairs: [['add a0, a0, t0', 'An instruction for the processor'], ['next:', 'A name for a place in the program'], ['.word 5', 'An order to the assembler'], ['# count down', 'A note for people']],
    why: 'Only the first line ends up as an instruction. The label becomes a distance in the jumps that use it, the directive puts a number into memory, and the comment disappears.',
  },
  {
    id: 'bank:assembly-programming.bits', topic: 'assembly-programming', lesson: 'assembly-language', level: 3, form: 'blanks',
    prompt: 'A register holds 0x35. Work with logical instructions.',
    text: 'An `and` with 0x0F leaves 0x___. Shifting the original value left by three places multiplies it by ___.', gaps: [['5', '05'], ['8', 'eight']],
    why: 'The mask 0x0F keeps the lowest four bits, and those of 0x35 are 5, or 0101. Each place to the left doubles a number, so three places make a factor of eight.',
  },
  {
    id: 'bank:assembly-programming.large-limit', topic: 'assembly-programming', lesson: 'assembly-language', level: 3, form: 'trouble',
    prompt: 'A loop in RISC-V assembly for 32 bits counts from zero up to a limit in a register. For large limits it ends at once.',
    tests: [{ do: 'Run it with a limit of 2,000,000,000', shows: 'The right number of turns' }, { do: 'Run it with a limit of 3,000,000,000', shows: 'It leaves after the first comparison' }, { do: 'Look at the jump at the end of the loop', shows: '`blt t0, a0, next`' }],
    answers: [
      wrong('The label is too far away for the jump', 'The distance is the same for every limit, and the smaller one works.'),
      right('The jump compares signed numbers', 'As a signed number, 3,000,000,000 has its top bit set and is negative, so no counter from zero upwards is below it. `bltu` compares without sign.'),
      wrong('The counter register is overwritten in the loop', 'Then the smaller limit would give a wrong number of turns too.'),
    ],
    why: 'The register does not know whether a pattern is signed. The programmer says so by choosing the jump. The fault stays hidden until the first number with its top bit set.',
  },
  {
    id: 'bank:assembly-programming.bench-loop', topic: 'assembly-programming', lesson: 'assembly-language', level: 3, form: 'lab', experiment: 'riscv-loop',
    prompt: 'Add the numbers from 1 to 10 on the RISC-V bench. How often is the jump taken, and when is it not?',
    why: 'It is taken 9 times, after each of the numbers 1 to 9, and not taken once, after the 10. The loop is nothing but a comparison and a new address in the program counter.',
  },
  /* ---- Stack ---- */
  {
    id: 'bank:assembly-programming.call', topic: 'assembly-programming', lesson: 'stack-and-function-calls', level: 3, form: 'order',
    prompt: 'One function calls another. Put the steps in order.',
    items: ['The caller puts the arguments into the agreed registers', 'The call notes the return address and jumps', 'The function makes room on the stack and saves registers', 'The function does its work', 'It restores the registers and gives the room back', 'It jumps to the noted address'],
    why: 'Some registers may be changed by any function. The others must look the same afterwards, so a function that needs them saves them first and restores them before it leaves. The return comes last, because the address it needs may itself have been saved on the stack.',
  },
  {
    id: 'bank:assembly-programming.after-return', topic: 'assembly-programming', lesson: 'stack-and-function-calls', level: 3, form: 'truefalse', right: true,
    prompt: 'After a function has returned, the old values of its local variables may still lie in memory for a while.',
    why: 'Returning only moves the stack pointer. Nothing is erased. The values stay until the next call uses the same space, which is why a pointer to a local variable can seem to work and then suddenly fail.',
  },
  {
    id: 'bank:assembly-programming.strange-variable', topic: 'assembly-programming', lesson: 'stack-and-function-calls', level: 3, form: 'trouble',
    prompt: 'On a microcontroller with 2 KB of memory, a global variable sometimes changes, although no line of the program writes to it at that moment.',
    tests: [{ do: 'Let the recursive function go 5 calls deep', shows: 'The variable keeps its value' }, { do: 'Let it go 60 calls deep', shows: 'The variable changes' }, { do: 'Stop at the moment of the change', shows: 'The entry of the recursive function is saving a register' }],
    answers: [
      wrong('An interrupt handler writes to the variable', 'The debugger caught another place, and depth would make no difference to an interrupt.'),
      right('The stack has grown into the global variables', 'Each call takes another piece of the stack. Without a guard, it runs over whatever lies next to it.'),
      wrong('The variable was never given a first value', 'Then it would be wrong from the start and would not change later.'),
    ],
    why: 'Small controllers usually have no guard page that would stop the program. A limit on the depth, a loop in place of the recursion, or a check of the stack pointer prevents this.',
  },
  /* ---- Pipelines ---- */
  {
    id: 'bank:cpu-pipelines.cycles', topic: 'cpu-pipelines', lesson: 'pipelines-and-hazards', level: 3, form: 'blanks',
    prompt: 'A pipeline has five stages and starts one instruction in each cycle.',
    text: '100 instructions without any hazard need ___ cycles. If ten of them each cause one stall, it is ___ cycles.', gaps: [['104'], ['114']],
    why: 'The first instruction needs five cycles, and each of the other 99 finishes one cycle later: 5 + 99 = 104. Every stall delays all that follow by one, so ten stalls add ten.',
  },
  {
    id: 'bank:cpu-pipelines.stages', topic: 'cpu-pipelines', lesson: 'pipelines-and-hazards', level: 3, form: 'order',
    prompt: 'Put the stages of the classic pipeline in order.',
    items: ['Fetch the instruction', 'Decode it and read its registers', 'Calculate', 'Access data memory', 'Write the result into a register'],
    why: 'An address has to be calculated before memory can be reached, so execute comes before memory. The register is written last, which is why the following instructions need the shortcut called forwarding.',
  },
  {
    id: 'bank:cpu-pipelines.forwarding', topic: 'cpu-pipelines', lesson: 'pipelines-and-hazards', level: 3, form: 'truefalse', right: false,
    prompt: 'In a five-stage pipeline with forwarding, an instruction never has to wait for the result of the one directly before it.',
    why: 'A sum can be forwarded in time. A value loaded from memory cannot: it arrives only at the end of the memory stage, one cycle after the next instruction would need it. That one stall remains.',
  },
  /* ---- Out of order ---- */
  {
    id: 'bank:modern-processors.what-waits', topic: 'modern-processors', lesson: 'out-of-order-execution', level: 4, form: 'multi',
    prompt: 'Four instructions: (1) load x1. (2) x2 = x1 + 1. (3) load x1 from another place. (4) x3 = x1 + 2. Which waits remain when the core renames registers?',
    answers: [
      right('2 waits for 1', 'It needs the value that 1 loads. No renaming can replace a value.'),
      right('4 waits for 3', 'It needs the value of the second load.'),
      wrong('3 waits until 2 has read x1', 'The second load gets a fresh register, so it cannot destroy the old value.'),
      wrong('4 waits for 2', 'It uses nothing that 2 produces.'),
    ],
    why: 'After renaming, the four form two independent chains, 1 to 2 and 3 to 4. Both can run at the same time. Only true dependencies are left.',
  },
  {
    id: 'bank:modern-processors.thrown-away', topic: 'modern-processors', lesson: 'out-of-order-execution', level: 4, form: 'truefalse', right: true,
    prompt: 'In an out-of-order processor, an instruction can finish its calculation and still have its result thrown away.',
    why: 'A result becomes final only when everything before it is final. If an earlier branch was guessed wrongly or an earlier instruction causes an exception, all later results are discarded, finished or not.',
  },
  /* ---- GPU ---- */
  {
    id: 'bank:gpu-architecture.picture', topic: 'gpu-architecture', lesson: 'inside-a-gpu', level: 3, form: 'order',
    prompt: 'A game draws one picture. Put the steps in order.',
    items: ['The processor writes a list of what is to be drawn', 'The corners of all triangles are placed on the screen', 'The points inside each triangle are found', 'A small program works out the colour of each point', 'The finished picture is sent to the screen'],
    why: 'A triangle covers points only once its corners have a place, and only covered points need a colour. The processor starts the work and then leaves it to the graphics chip.',
  },
  {
    id: 'bank:gpu-architecture.slow-kernel', topic: 'gpu-architecture', lesson: 'inside-a-gpu', level: 3, form: 'trouble',
    prompt: 'A calculation on a graphics card is far slower than expected. Every one of a million threads treats one number, by one of eight very different ways.',
    tests: [{ do: 'Measure the copying to and from the card', shows: '2% of the time' }, { do: 'Look at the use of the memory bandwidth', shows: 'Low during the whole calculation' }, { do: 'Sort the numbers first, so that neighbours take the same way', shows: 'It runs about six times faster' }],
    answers: [
      wrong('The journey over PCI Express takes too long', 'Copying takes only 2% of the time.'),
      wrong('The memory of the card is the limit', 'Its bandwidth is hardly used.'),
      right('Threads of one group take different branches', 'A group carries out every way that at least one member needs, while the others wait. Sorting makes the groups agree.'),
    ],
    why: 'Threads run in step in groups, of 32 on NVIDIA chips. If they disagree, the branches run one after another. Work for a GPU should be arranged so that neighbours do the same.',
  },
  {
    id: 'bank:gpu-architecture.who-fits', topic: 'gpu-architecture', lesson: 'inside-a-gpu', level: 3, form: 'match',
    prompt: 'Which processor suits which job best?',
    pairs: [['CPU', 'Working through a program full of decisions'], ['GPU', 'Shading eight million points of a picture'], ['NPU', 'Blurring the background of a call on battery power']],
    why: 'A CPU is made for long chains of decisions. A GPU is made for many equal and independent pieces. An NPU does little else but multiply tables of small numbers, but needs very little energy for it.',
  },
  /* ---- RAM ---- */
  {
    id: 'bank:ram-rom.read', topic: 'ram-rom', lesson: 'what-is-ram', level: 2, form: 'order',
    prompt: 'The processor needs a byte that is in no cache. Put the steps in main memory in order.',
    items: ['The memory controller splits the address into row and column', 'A whole row of cells is switched onto its wires', 'Amplifiers decide for each cell whether it held a 1 or a 0', 'The wanted part of the row is picked out', 'The bytes travel to the processor'],
    why: 'Memory always opens a whole row, because the tiny charges can only be sensed that way. The wanted bytes are chosen afterwards, from the amplifiers. That is why the next byte of the same row comes much faster.',
  },
  {
    id: 'bank:ram-rom.kinds', topic: 'ram-rom', lesson: 'what-is-ram', level: 2, form: 'match',
    prompt: 'What describes each kind of storage best?',
    pairs: [['DRAM', 'One transistor and a small charge for each bit'], ['SRAM', 'A loop of about six transistors for each bit'], ['Flash', 'Keeps its contents without power']],
    why: 'DRAM is dense, but its charge leaks and has to be refreshed. SRAM is fast and needs far more room, so it serves as cache. Flash remembers for years, and is much slower to write.',
  },
  {
    id: 'bank:ram-rom.bench', topic: 'ram-rom', lesson: 'what-is-ram', level: 2, form: 'lab', experiment: 'memory-and-pointers',
    prompt: 'Add up the list on the bench by letting a register hold an address. What has to change from one turn of the loop to the next?',
    why: 'The address moves on by one entry, the counter goes down by one, and the sum grows. The instruction that loads stays the same, because it says “load from where this register points”. That is all a pointer is.',
  },
  /* ---- Memory technologies ---- */
  {
    id: 'bank:main-memory.bandwidth', topic: 'main-memory', lesson: 'memory-technologies', level: 3, form: 'blanks',
    prompt: 'A module is labelled DDR5-4800. A channel moves 8 bytes with each transfer.',
    text: 'One channel delivers at most ___ GB/s, and two channels ___ GB/s.', gaps: [['38.4'], ['76.8']],
    why: '4,800 million transfers a second × 8 bytes are 38.4 GB/s. A second channel is a second road, so the amounts add up. The wait for the first byte stays the same.',
  },
  {
    id: 'bank:main-memory.second-module', topic: 'main-memory', lesson: 'memory-technologies', level: 3, form: 'truefalse', right: false,
    prompt: 'A second memory module in the second channel halves the time until the first byte arrives.',
    why: 'Opening a row and sensing its charge takes as long as before. A second channel doubles how much flows once it flows. It improves bandwidth and leaves latency as it is.',
  },
  {
    id: 'bank:main-memory.nand', topic: 'main-memory', lesson: 'memory-technologies', level: 3, form: 'multi',
    prompt: 'Which statements about NAND flash are right?',
    answers: [
      right('It can be erased only in large blocks', 'Pages are written one by one, but erased many at a time.'),
      right('Each erase wears it a little', 'The insulator suffers, so controllers spread the work over all blocks.'),
      wrong('It has to be refreshed every few milliseconds', 'That is DRAM. Flash keeps its charge for years without power.'),
      wrong('A processor can run code from any single byte of it', 'That needs NOR flash. NAND is read in whole pages.'),
    ],
    why: 'NAND puts many cells in series, which makes it dense and cheap, and allows access only in pages and blocks. The charge sits behind an insulator, so it stays without power, but every erase does a little damage.',
  },
  /* ---- Caches ---- */
  {
    id: 'bank:cache-memory.average', topic: 'cache-memory', lesson: 'how-caches-work', level: 3, form: 'blanks',
    prompt: 'A hit in the cache takes 4 cycles. A miss costs 100 cycles on top.',
    text: 'With 5% misses, an access takes ___ cycles on average. With 2% it is ___ cycles.', gaps: [['9'], ['6']],
    why: 'The average is 4 + 0.05 × 100 = 9, and 4 + 0.02 × 100 = 6. Three misses fewer in a hundred save a third of the time, because each of them is so expensive.',
  },
  {
    id: 'bank:cache-memory.spacing', topic: 'cache-memory', lesson: 'how-caches-work', level: 3, form: 'trouble',
    prompt: 'A program with one thread reads the same nine numbers again and again. The cache has 32 KB, 8 ways and lines of 64 bytes, yet nearly every access misses.',
    tests: [{ do: 'Look at the distance between the numbers', shows: 'Exactly 4,096 bytes' }, { do: 'Move them to a distance of 4,160 bytes', shows: 'Nearly every access hits' }, { do: 'Count the memory that is really used', shows: 'Nine lines, 576 bytes' }],
    answers: [
      wrong('The data is too large for the cache', '576 bytes fit into 32 KB more than fifty times.'),
      right('All nine lines belong to the same set', 'The cache has 64 sets, and neighbouring lines of 64 bytes go into neighbouring sets. After 64 × 64 = 4,096 bytes the same set comes round again, and it has only eight places.'),
      wrong('Another core keeps taking the lines away', 'The program has one thread, and a small change of distance would not help against that.'),
    ],
    why: 'This is a conflict miss: too much in one set, while the rest of the cache is empty. It happens with tables whose rows are a power of two long. A little padding moves the rows into different sets.',
  },
  {
    id: 'bank:cache-memory.older', topic: 'cache-memory', lesson: 'how-caches-work', level: 3, form: 'truefalse', right: true,
    prompt: 'With a write-back cache, main memory can hold an older value than the cache for a while.',
    why: 'The change is only marked in the cache and written on when the line has to leave. That saves many trips. Whoever reads main memory directly, a device for example, needs help from the hardware or the system to see the newest value.',
  },
  /* ---- Coherence ---- */
  {
    id: 'bank:multicore-systems.states', topic: 'multicore-systems', lesson: 'multicore-and-coherence', level: 4, form: 'match',
    prompt: 'What does each state of a cache line mean?',
    pairs: [['Modified', 'The only copy, and newer than memory'], ['Exclusive', 'The only copy, and the same as memory'], ['Shared', 'Other caches may hold it too, so it is only for reading'], ['Invalid', 'Worthless, and must be fetched again']],
    why: 'A core may write only when it is the sole owner. From Exclusive it can do so silently. From Shared it first has to tell the others to give up their copies.',
  },
  {
    id: 'bank:multicore-systems.apart', topic: 'multicore-systems', lesson: 'multicore-and-coherence', level: 4, form: 'multi',
    prompt: 'Eight threads each count in a number of their own. The eight counters lie side by side, and the program is slow. What helps?',
    answers: [
      right('Give each counter a line of its own', 'Then no core tears up the copy of another.'),
      right('Count in a local variable and add up at the end', 'The shared memory is then touched once for each thread.'),
      wrong('Use smaller numbers, so that more of them fit into one line', 'Then even more threads would fight over the same line.'),
      wrong('Protect all counters with one lock', 'The line would still travel, and the threads would also wait for each other.'),
    ],
    why: 'The threads share no number, but they share a line, and lines are the unit of coherence. This is false sharing. Distance or private counting removes it.',
  },
  {
    id: 'bank:multicore-systems.limit', topic: 'multicore-systems', lesson: 'multicore-and-coherence', level: 4, form: 'blanks',
    prompt: 'Of a job, 80% can be shared among cores and 20% cannot. Ignore the cost of coordination.',
    text: 'Four cores make it ___ times as fast. However many cores there are, it never gets more than ___ times as fast.', gaps: [['2.5'], ['5', 'five']],
    why: 'With four cores, 0.2 + 0.8 / 4 = 0.4 of the time is left, and 1 / 0.4 = 2.5. With endless cores the shared part vanishes, and the 0.2 that remain allow a factor of five.',
  },
  /* ---- Virtual memory ---- */
  {
    id: 'bank:virtual-memory.translate', topic: 'virtual-memory', lesson: 'virtual-memory', level: 3, form: 'blanks',
    prompt: 'Pages have 4,096 bytes. A program reads the virtual address 12,300. The table says that page 3 lies in frame 5.',
    text: 'The address lies ___ bytes into its page, and the physical address is ___.', gaps: [['12'], ['20492', '20,492', '20 492']],
    why: 'Page 3 begins at 3 × 4,096 = 12,288, so the offset is 12. Frame 5 begins at 5 × 4,096 = 20,480, and 12 more make 20,492. The offset is never translated.',
  },
  {
    id: 'bank:virtual-memory.without-tlb', topic: 'virtual-memory', lesson: 'virtual-memory', level: 3, form: 'order',
    prompt: 'A program reads from a page that is in memory, but was not used lately. Put the steps in order.',
    items: ['The address is cut into page number and offset', 'The TLB is asked and has no entry', 'The page table is read, level by level', 'The rights in the entry are checked', 'The physical address is put together and the data fetched'],
    why: 'The short list is always asked first. Only without an entry does the processor walk through the table in memory. No data is delivered before the rights are checked. The new translation then goes into the TLB.',
  },
  {
    id: 'bank:virtual-memory.no-mistake', topic: 'virtual-memory', lesson: 'virtual-memory', level: 3, form: 'truefalse', right: true,
    prompt: 'A program without any mistake can cause thousands of page faults.',
    why: 'Memory is handed out only at the first touch, and parts of the program file are read only when they are needed. Each of these moments is a page fault that the kernel settles. Only an address that was never promised ends the program.',
  },
  /* ---- Motherboard ---- */
  {
    id: 'bank:motherboards-chipsets.one-road', topic: 'motherboards-chipsets', lesson: 'motherboards-and-buses', level: 2, form: 'diagram', right: 'hub',
    prompt: 'You copy files from the second SSD while a download arrives and a USB drive is read. All three get slower. Which box has the single road that they share?',
    diagram: { label: 'The connections on a motherboard, from the processor to memory, graphics, drives and ports', nodes: { cpu: ['Processor', 1, 0, 'code'], ram: ['Memory', 0, 0, 'logic'], gpu: ['Graphics card', 2, 0, 'machines'], ssd: ['First SSD', 0, 1, 'matter'], hub: ['Chipset', 1, 1, 'connection'], ssd2: ['Second SSD', 0, 2, 'matter'], usb: ['USB ports', 1, 2, 'machines'], net: ['Network chip', 2, 2, 'connection'] }, links: ['cpu<>ram', 'cpu<>gpu', 'cpu<>ssd', 'cpu<>hub', 'hub<>ssd2', 'hub<>usb', 'hub<>net'] },
    why: 'Memory, graphics and the first drive have lanes of their own to the processor. Everything else goes through the chipset, whose one link to the processor is shared by all of them.',
  },
  {
    id: 'bank:motherboards-chipsets.plug', topic: 'motherboards-chipsets', lesson: 'motherboards-and-buses', level: 2, form: 'truefalse', right: false,
    prompt: 'If a cable fits into the USB-C sockets of two devices, both can exchange pictures and data at the full USB4 speed.',
    why: 'USB-C is only the shape of the plug. Which languages and speeds are possible depends on both devices and on the cable. Many USB-C sockets carry only slow data, and some no picture at all.',
  },
  {
    id: 'bank:motherboards-chipsets.lanes', topic: 'motherboards-chipsets', lesson: 'motherboards-and-buses', level: 2, form: 'blanks',
    prompt: 'A lane of PCI Express 4.0 carries almost 2 GB/s in each direction, and each version doubles the speed.',
    text: 'An SSD with four lanes of version 4.0 gets about ___ GB/s. With version 5.0 it would be about ___ GB/s.', gaps: [['8', '7.9', '7.88'], ['16', '15.8', '15.75']],
    why: 'Bandwidth is the number of lanes times the speed of each: 4 × 2 = 8. The next version doubles that to 16. If card and slot differ, both use the lower version and the smaller number of lanes.',
  },
  /* ---- UEFI ---- */
  {
    id: 'bank:bios-uefi.to-the-kernel', topic: 'bios-uefi', lesson: 'uefi-and-bootloaders', level: 2, form: 'order',
    prompt: 'A PC with UEFI is switched on. Put the steps in order.',
    items: ['The firmware begins without any memory', 'Memory works, and the firmware loads its drivers', 'The first boot entry is read', 'The EFI system partition is found', 'The signature of the bootloader is checked', 'The bootloader loads the kernel'],
    why: 'Drivers need memory, drives need drivers, and the entry says on which partition the file lies. The check has to come before the bootloader runs, because afterwards it would be too late.',
  },
  {
    id: 'bank:bios-uefi.only-the-new-one', topic: 'bios-uefi', lesson: 'uefi-and-bootloaders', level: 3, form: 'trouble',
    prompt: 'A PC had Windows. Since Linux was installed on a second drive, it starts straight into Linux, without a menu.',
    tests: [{ do: 'Look at the Windows partition from Linux', shows: 'All files are there' }, { do: 'Look into the EFI system partition', shows: 'The loaders of both systems lie in their folders' }, { do: 'Open the boot menu of the firmware', shows: 'Both are listed, Linux first' }],
    answers: [
      wrong('The installation has overwritten Windows', 'Its files are complete.'),
      wrong('The bootloader of Windows was deleted', 'It still lies in its folder.'),
      right('The new entry stands first in the list of the firmware', 'The firmware takes the first entry unless somebody chooses another one.'),
    ],
    why: 'With UEFI, systems do not overwrite each other’s start. Each has a file and an entry. Changing the order in the firmware menu, or choosing at the start, brings Windows back.',
  },
  {
    id: 'bank:bios-uefi.words', topic: 'bios-uefi', lesson: 'uefi-and-bootloaders', level: 2, form: 'match',
    prompt: 'What are these pieces of the start for?',
    pairs: [['GPT', 'Lists the partitions of a drive, in two copies'], ['EFI system partition', 'Holds bootloaders as ordinary files'], ['Boot entry', 'Tells the firmware which file to start'], ['Secure boot', 'Refuses a loader without a trusted signature']],
    why: 'GPT describes the drive. The EFI system partition is one of the partitions, simple enough for any firmware. The entry lives in the firmware and points at a file in it. Secure boot decides whether that file may run.',
  },
] satisfies BankQuestion[]
