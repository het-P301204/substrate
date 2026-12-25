import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'assembly-language',
  intro: {
    what: 'Assembly language is machine code written with words. One line stands, with few exceptions, for one instruction of the processor. A program called an assembler turns the lines into bytes.',
    why: 'A processor runs numbers, and people read words. Assembly is the thinnest possible layer between the two. Nothing is added, and nothing is hidden.',
    problem: 'Every kind of processor has its own instructions, so there is not one assembly language but many. What you learn in one helps you to read the others, but the programs cannot be exchanged.',
    where: 'In the first lines of every operating system, in the fastest parts of video and encryption software, in crash reports, and in every debugger.',
    engineer: 'You will rarely write much of it. But you will read it: to see what a compiler has made of your code, to find out why a program stopped, or to understand a processor manual. A few dozen instructions are enough for that.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a kitchen robot that understands only numbers. 17 means “pick up”, 42 means “cut”. You could learn all the numbers. Or you could write “pick up” and “cut”, and let an assistant replace the words by numbers.' },
    'The words are **[[assembly]]**, the numbers are **[[machine-code|machine code]]**, and the assistant is the **assembler**. The assistant is not clever. It does not improve your recipe, and does not combine steps. It just looks up each word. That is why assembly is so close to the machine.',
    'In other programming languages, one line can mean hundreds of steps. “Show this picture” is one line, and a compiler decides how it is done. In assembly **you** decide everything: which number lies in which [[register]], when something is fetched from memory, and where the program goes on.',
    'Here is a complete little program in words: take the number 3. Add it to a sum. Make it one smaller. If it is not zero yet, go back to “add”. In the end, the sum is 3 + 2 + 1 = 6. A real processor needs five or six instructions for this, and you are about to see them for three different processors.',
    { type: 'note', title: 'Where the picture stops being true', text: 'The robot’s numbers are chosen freely. In a real instruction the bits have a plan: some name the operation, some the registers, some hold a constant. The assembler puts them together from parts.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Mnemonic', body: 'The short word for an operation: add, sub, mov for move, jmp for jump, ret for return.' },
      { name: 'Register name', body: 'Places inside the processor: eax and edi on x86-64, w0 and w1 on ARM64, a0 and t0 on RISC-V.', term: 'register' },
      { name: 'Label', body: 'A name for a place in the program, followed by a colon. Jumps go to labels. The assembler works out the distance.' },
      { name: 'Directive', body: 'An order to the assembler and not to the processor. It often begins with a dot: “.word 5” puts a number into memory.' },
      { name: 'Comment', body: 'A note for people. In assembly it is needed on nearly every line, because the code says what happens, but not why.' },
      { name: 'Pseudo-instruction', body: 'A convenient word for which no instruction exists. The assembler replaces it by one or two real ones.' },
    ] },
    'Compared with other languages, much is missing. There are no variables, only registers and addresses. There is no “if” and no “while”, only **compare** and **jump**. There are no types: whether a pattern is a number, a letter or an address is known only to you.',
  ],
  inside: [
    'The same function in three dialects. It gets a whole number n, at least 1, and returns n + (n − 1) + … + 1. The left column shows what the assembler makes of it: single bytes for x86-64, and whole 32-bit instructions for the other two.',
    { type: 'code', language: 'text', title: 'x86-64, Intel syntax: 9 bytes', code: '            sum:\n31 C0           xor  eax, eax     ; result = 0\n            next:\n01 F8           add  eax, edi     ; result += n\nFF CF           dec  edi          ; n -= 1, sets the flags\n75 FA           jnz  next         ; not zero? go back\nC3              ret               ; the answer is in eax', notes: [
      { line: 2, text: 'A number XOR itself is 0. This is shorter than “mov eax, 0”, and the usual way to write it.' },
      { line: 5, text: 'dec also sets the zero flag, so no separate comparison is needed.' },
      { line: 6, text: 'FA is −6: from the end of this instruction, six bytes back.' },
    ] },
    { type: 'code', language: 'text', title: 'ARM64: 24 bytes', code: '            sum:\n52800001        mov   w1, #0        // result = 0\n            next:\n0B000021        add   w1, w1, w0    // result += n\n71000400        subs  w0, w0, #1    // n -= 1, sets the flags\n54FFFFC1        b.ne  next          // not equal to zero? go back\n2A0103E0        mov   w0, w1        // the answer belongs in w0\nD65F03C0        ret', notes: [
      { line: 4, text: 'Three registers: target first, then the two sources.' },
      { line: 5, text: 'The s at the end of subs means “set the flags”. A plain sub would not.' },
      { line: 7, text: 'n arrived in w0, and the answer has to leave there too.' },
    ] },
    { type: 'code', language: 'text', title: 'RISC-V: 24 bytes, or 12 in the compressed form', code: '            sum:\n00000293        li    t0, 0         # result = 0\n            next:\n00A282B3        add   t0, t0, a0    # result += n\nFFF50513        addi  a0, a0, -1    # n -= 1\nFE051CE3        bnez  a0, next      # not zero? go back\n00028513        mv    a0, t0        # the answer belongs in a0\n00008067        ret', notes: [
      { line: 2, text: 'li is a pseudo-instruction. The bytes are those of addi t0, zero, 0.' },
      { line: 5, text: 'There is no “subtract a constant”. Adding −1 does the same.' },
      { line: 6, text: 'No flags: the branch itself compares a0 with zero.' },
    ] },
    { type: 'walk', title: 'What the assembler does with it', diagram: {
      label: 'Assembly text goes through the assembler, which builds a table of labels and writes bytes. The linker joins files into a program.',
      nodes: { text: ['Assembly text', 0, 0, 'code'], first: ['First pass', 1, 0, 'code'], labels: ['Table of labels', 1, 1, 'connection'], second: ['Second pass', 2, 0, 'code'], object: ['Object file', 3, 0, 'connection'], linker: ['Linker', 3, 1, 'code'] },
      links: ['text>first', 'first>labels', 'first>second', 'labels>second: addresses', 'second>object: bytes', 'object>linker'],
    }, steps: [
      { title: 'Read the text', body: 'Comments and empty lines are dropped. Each line is a label, a directive or an instruction.', at: ['text', 'first'] },
      { title: 'Note the places', body: 'In a first round, the assembler counts how many bytes each line will need, and writes down the address of each label.', technical: 'Here, “next” is 2 bytes after “sum” on x86-64, and 4 on the others.', at: ['first', 'labels'] },
      { title: 'Write the bytes', body: 'In a second round it looks up each word, fills in registers and constants, and calculates how far a jump has to go.', technical: 'Jumps are relative to their own position, so the code works at any address.', at: ['labels', 'second', 'object'] },
      { title: 'Join the parts', body: 'Names that are defined in other files stay open for now. The linker fills them in.', at: ['object', 'linker'] },
    ] },
  ],
  deep: [
    ...simply(
      'What do you see when you compare the three? They do the same, in the same order. But each has its habits. On x86 the result overwrites the first number: “add eax, edi” means eax becomes eax plus edi. ARM and RISC-V name the target separately. RISC-V has no notes about the last result, so its jump does the comparing.',
      'And all three say “back to next” with a **distance**, not with a place: some bytes back from here. So the little program works wherever it lies in memory.',
      'When do people still write assembly today? Rarely, and for good reasons: for the very first instructions after switching on, when nothing is ready for another language. For jobs that no other language can express, such as switching from one program to another. And for a few lines that run billions of times, in video players for example.',
      { type: 'expand', title: 'Is a program in assembly always faster?', text: 'No. Compilers know their processor very well, and never get tired. A test compiler turned our little loop, written in C, into something without any loop: it had noticed that the sum is n × (n + 1) ÷ 2. Good assembly beats a compiler only where a person knows something that the compiler cannot know, or uses special instructions that it does not find by itself.' },
    ),
    ...technically(
      '**Two spellings for x86.** Intel’s manuals write the target first. Unix tools traditionally use AT&T syntax: source first, registers with %, constants with $, and the size as a letter at the end of the word. The bytes are identical.',
      { type: 'code', language: 'text', title: 'The same instruction twice', code: 'Intel    add  dword ptr [rbx + rcx*4 + 8], 5\nAT&T     addl $5, 8(%rbx,%rcx,4)\nbytes    83 44 8B 08 05', notes: [
        { line: 1, text: 'Target on the left, as in an assignment. The brackets mean “the memory at”.' },
        { line: 2, text: 'Displacement, then base, index and scale in parentheses. The l says 32 bits.' },
      ] },
      '**Memory operands.** That one x86 instruction calculates an address, loads, adds and stores. On a load-store architecture, the same needs a load, an add and a store, plus a step for the address if index and offset are both present. The work inside the processor is much the same. The difference is who spells it out.',
      '**Conditional jumps.** x86 and ARM64 compare first (`cmp`) and jump afterwards by flags: `jl` or `b.lt` for signed, `jb` or `b.lo` for unsigned numbers. RISC-V has both in one: `blt a0, a1, label`. Choose the wrong kind, and the loop works until the first number with its top bit set.',
      '**Logical instructions** are the tools for single bits: `and eax, 0x0F` keeps the lowest four, `or eax, 0x20` sets one, `xor` flips, `shl eax, 4` multiplies by 16. They cost one cycle, and stand behind permissions, colours and hardware registers.',
      { type: 'formula', tex: 't = \\frac{n \\cdot I \\cdot CPI}{f}', inputs: [
        { symbol: 'n', name: 'rounds of the loop', unit: '', min: 1, max: 1e10, value: 1e9, log: true },
        { symbol: 'I', name: 'instructions in the loop', unit: '', min: 1, max: 20, step: 1, value: 3 },
        { symbol: 'CPI', name: 'cycles for each instruction', unit: '', min: 0.2, max: 5, step: 0.1, value: 0.4 },
        { symbol: 'f', name: 'clock frequency', unit: 'Hz', min: 1e6, max: 5e9, value: 3e9, log: true },
      ], result: { symbol: 't', name: 'time', unit: 's', of: (v) => (v.n * v.I * v.CPI) / v.f }, say: (v, r) => `${(v.I * v.CPI).toFixed(1)} cycles for each round. ${r > 1 ? 'Before saving an instruction, ask whether the loop is needed at all.' : 'Saving one instruction here would not be noticed.'}` },
      '**Inline assembly** embeds a few instructions in C. You must tell the compiler which registers and memory you touch, because it cannot see it. Get that wrong, and the program breaks at another optimisation level. Often **intrinsics** are the better choice: functions that the compiler replaces by one particular instruction, and still understands.',
      'To see what a compiler produces, ask it with `-S`, or use a disassembler such as `objdump -d` on a finished program. Compile with optimisation, or you will mostly see the shuffling of variables to and from the stack.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'The first instructions after power-on', body: 'No stack, no memory, no variables. The code that prepares all this cannot rely on it, so a few dozen lines are in assembly.', to: '/learn/how-a-computer-boots' },
      { title: 'Switching between programs', body: 'Saving all registers and loading others: no ordinary language has words for registers, so every kernel contains this piece in assembly.', to: '/visualizations/context-switch' },
      { title: 'A film on a train', body: 'Video decoders contain hand-written vector code. It halves the work, and the battery lasts longer.' },
      { title: 'A crash report', body: 'It lists registers and the instruction at which it happened. With basic assembly you can often see which value was missing.' },
      { title: 'A small microcontroller', body: 'With exact timing at the level of single clock cycles, a few lines of assembly can be the simplest answer.', to: '/learn/registers-and-volatile' },
    ] },
  ],
  parts: [
    'The parts of one line, using “next: addi a0, a0, -1  # n -= 1”.',
    { type: 'explorer', diagram: {
      label: 'A line of assembly consists of label, mnemonic, operands and comment. The assembler turns it into bytes.',
      nodes: { label: ['next:', 0, 0, 'code'], mnemonic: ['addi', 1, 0, 'code'], operands: ['a0, a0, -1', 2, 0, 'code'], comment: ['# n -= 1', 3, 0, 'code'], table: ['Label table', 0, 1, 'connection'], bytes: ['FFF50513', 1, 1, 'logic'], cpu: ['Processor', 2, 1, 'logic'] },
      links: ['label>mnemonic', 'mnemonic>operands', 'operands>comment', 'label>table: address', 'mnemonic>bytes', 'bytes>cpu'],
    }, components: [
      { id: 'label', name: 'Label', purpose: 'Gives a place a name.', how: 'It produces no bytes. The assembler only remembers the address.', inputs: 'Your choice of name', outputs: 'An address for jumps', connects: 'Label table', topic: 'assembly-programming' },
      { id: 'mnemonic', name: 'Mnemonic', purpose: 'Says what to do.', how: 'It decides opcode and format. The same word can stand for several encodings, and the assembler picks one from the operands.', inputs: 'The manual of the processor', outputs: 'Opcode bits', connects: 'Operands', topic: 'instruction-sets' },
      { id: 'operands', name: 'Operands', purpose: 'Say with what.', how: 'Here: target a0, source a0, constant −1. The order differs between dialects.', technical: 'The constant must fit into its field. If it does not, the assembler complains or uses more than one instruction.', inputs: 'Registers, constants, addresses', outputs: 'Field bits', connects: 'Mnemonic', topic: 'instruction-sets' },
      { id: 'comment', name: 'Comment', purpose: 'Tells the next reader why.', how: 'From the sign to the end of the line it is ignored. The sign is ; or # or //, depending on the assembler.', inputs: 'Your thought', outputs: 'Nothing for the machine', connects: 'People', topic: 'assembly-programming' },
      { id: 'table', name: 'Label table', purpose: 'Remembers all names.', how: 'Filled in the first pass, used in the second. It can be kept in the file for the debugger.', inputs: 'Labels', outputs: 'Addresses', connects: 'Assembler, linker, debugger', topic: 'source-to-machine-code' },
      { id: 'bytes', name: 'Machine code', purpose: 'What remains.', how: 'Four bytes for this line. Label and comment have vanished.', technical: 'FFF is −1 in twelve bits. Then come the source a0, the function, the target a0 and the opcode.', inputs: 'All fields', outputs: 'A number', connects: 'Memory', topic: 'source-to-machine-code' },
      { id: 'cpu', name: 'Processor', purpose: 'Does it.', how: 'It reads the bytes and has no idea that there ever was a text.', inputs: 'Bytes', outputs: 'A changed register', connects: 'Memory and registers', topic: 'fetch-decode-execute' },
    ] },
  ],
  system: [
    'A compiler goes through the same stations. It translates your language into something like assembly, and an assembler, often built in, makes the bytes.',
    { type: 'mermaid', label: 'Source code is compiled to assembly, assembled to machine code, and a disassembler can go back from machine code to assembly but not to the source.', caption: 'The way back is possible for one step only. Names and comments are lost for good.', code: `flowchart LR
  C["Source code"] -->|compiler| A["Assembly"]
  A -->|assembler| M["Machine code"]
  M -->|disassembler| A` },
    'What the instructions can do is set by the [[instruction-set|instruction set]]. How functions share registers is set by the [[calling-convention]]. That is the topic of the next lesson, because it needs the [[stack]].',
  ],
  security: [
    'Assembly shows what a program really does, without any intention or excuse. That makes it an important tool for defenders.',
    { type: 'concepts', items: [
      { name: 'Reading what you were given', body: 'Analysts examine suspicious programs by looking at their instructions, on isolated machines. Often there is no source code, but the instructions cannot hide.' },
      { name: 'No safety net', body: 'Assembly checks nothing: no lengths, no types. A single wrong register overwrites foreign memory. That is a reason to keep it short and well tested.' },
      { name: 'Constant time', body: 'Encryption is sometimes written in assembly so that no compiler introduces a shortcut whose duration depends on the key.' },
      { name: 'What you see is not all', body: 'The instructions say nothing about caches and guessing. A program can be right line by line and still leak through its timing.' },
    ] },
  ],
  takeaways: [
    'Assembly is machine code in words: one line, one instruction. An assembler translates it by looking things up.',
    'Every instruction set has its own assembly. The ideas carry over, the programs do not.',
    'There are only registers, memory, calculation, comparison and jumps. Everything else is built from them.',
    'Labels name places, and jumps store distances.',
    'You will read it more often than write it: in debuggers, crash reports and compiler output.',
  ],
  check: { questions: [
    ask('assembler', 'choice', 'What does an assembler do?',
      wrong('It makes a program faster', 'It changes nothing about what you wrote. Improving code is the job of a compiler.'),
      right('It translates each line into the bytes of an instruction', 'And it works out the distances for jumps to labels.'),
      wrong('It runs the program step by step', 'That is what a processor does, or an emulator.')),
    ask('portable', 'concept', 'Why does an assembly program for a PC not run on a phone?',
      wrong('Phones do not allow assembly', 'They run machine code like every computer, just of another kind.'),
      right('The two have different instruction sets', 'The words and the bytes mean something only to the processor they were made for.'),
      wrong('The phone has too little memory', 'Our example has nine bytes. Size is not the problem.')),
    ask('flags', 'scenario', 'On ARM64 someone writes “sub w0, w0, #1” and then “b.ne next”. The loop runs for ever, or ends after one round. What is missing?',
      right('sub does not set the flags, so the branch looks at old ones', 'subs sets them. The branch then sees whether this subtraction gave zero.'),
      wrong('The register is too small', 'w0 holds 32 bits, enough for this.'),
      wrong('b.ne does not exist on ARM64', 'It does, and it means “branch if not equal”, which is “if the zero flag is not set”.')),
    ponder('same-idea', 'concept', 'The three versions of “sum” have different lengths: 9, 24 and 12 or 24 bytes. Does the shortest one run fastest?', 'Not necessarily. Length decides how much memory and instruction cache a program takes, which matters for large programs. The time depends on how many cycles the loop needs, and here all three have three instructions in it: add, decrement, branch. Each round depends on the one before, so they will take about one or two cycles for each round on any modern core. Then clock frequency and the design of the core decide, not the number of bytes.'),
    ponder('trace', 'practice', 'Execute the RISC-V version by hand for n = 3. Write down a0 and t0 after each instruction.', 'Start: a0 = 3. li: t0 = 0. First round: add gives t0 = 3, addi gives a0 = 2, the branch goes back. Second round: t0 = 5, a0 = 1, back. Third round: t0 = 6, a0 = 0, the branch does not go back. mv: a0 = 6. ret. That makes 1 + 3 × 3 + 2 = 12 instructions. On the RISC-V bench you can check every step.'),
  ] },
  related: [
    { label: 'From assembly to machine code', to: '/visualizations/instruction-explorer', why: 'Choose an operation and see its fields in all three dialects.' },
    { label: 'Your first RISC-V program', to: '/lab/assembly/riscv-first-program', why: 'Write, assemble and run in the browser.' },
    { label: 'A first assembly program', to: '/systems/projects/assembly-program', why: 'Find the largest number in a list.' },
  ],
  references: [
    cite('riscvAsm', 'Pseudo-instructions, labels and directives of RISC-V.'),
    cite('rv32i', 'The branch instructions of RISC-V, signed and unsigned.'),
    cite('gasX86', 'The differences between AT&T and Intel syntax.'),
    cite('felixX86', 'The effect and the encoding of add on x86-64.'),
    cite('armCalls', 'Arguments and results in the registers of ARM64.'),
  ],
} satisfies Lesson
