import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'instruction-set-architecture',
  intro: {
    what: 'An instruction set architecture, or ISA, is the list of everything a processor promises to software: which instructions exist, how their bits are arranged, which registers there are, and what each instruction does.',
    why: 'Programs live longer than chips. If software relies only on the promise and not on the way a particular chip works inside, it runs on every processor that keeps the promise, including ones not yet built.',
    problem: 'Hardware makers want to change everything with each generation. Software makers want nothing to change. The ISA is the line on which both can agree: below it everything may change, above it nothing has to.',
    where: 'You meet it whenever a download asks you to choose between “x64” and “ARM64”, or when an app refuses to run on a new computer.',
    engineer: 'Compilers, operating systems and debuggers are written against this document. Knowing how to read an instruction bit by bit makes crash reports, size limits and odd performance effects understandable.',
  },
  simple: [
    { type: 'statement', text: 'Every car has a steering wheel, pedals, and the accelerator on the right. You can drive a car you have never seen, because all makers keep this agreement.' },
    'What is under the bonnet differs completely: a petrol engine, a diesel, two electric motors. The driver need not know. The pedals are the **agreement**, the engine is the **realisation**.',
    'With processors it is the same. The agreement is the **[[instruction-set|instruction set]]**: “if I give you this pattern of bits, you add these two numbers”. How the chip does it, with how many workers, how much guessing, how much heat, is its own affair. That inner side is called the **microarchitecture**.',
    'That is why a program from ten years ago still runs on a new PC, only faster. The agreement has remained, and the engine is a new one. And that is why the same program does not run on a phone: phones have another agreement. It is a car with the pedals in another order. You would have to translate.',
    'An instruction itself is like a short form with a few fields: **what** should be done, **with what**, and **where** the result goes. The “what” is called the [[opcode]]. The rest are the operands.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Machine instruction', body: 'One step in the form of bits. In some instruction sets each has 4 bytes, in others between 1 and 15.', term: 'instruction' },
      { name: 'Opcode', body: 'The bits that say what to do.', term: 'opcode' },
      { name: 'Operand', body: 'What it is done with: a register, a constant inside the instruction, or a place in memory.' },
      { name: 'Format', body: 'The plan that says which bit belongs to which field.' },
      { name: 'General-purpose registers', body: 'A handful of places inside the processor that any instruction may use: 16 on x86-64, 31 on ARM64 and RISC-V.', term: 'register' },
      { name: 'Special registers', body: 'Those with a fixed job, such as the [[program-counter]], the stack pointer and the status flags.' },
      { name: 'Microarchitecture', body: 'How one particular chip keeps the promise. It is not part of the ISA.' },
    ] },
    'Instructions fall into three families. Some **move** data between memory and registers. Some **calculate**. And some **decide** where the program goes on. A real instruction set has hundreds, but most programs live on a few dozen from these three families.',
    { type: 'table', id: 'instruction-sets' },
  ],
  inside: [
    'We take one instruction apart: “add 5 to register a0”, for RISC-V. As a number it is 0x00550513.',
    { type: 'walk', title: 'Reading 32 bits', diagram: {
      label: 'A 32-bit instruction is split into opcode, destination, function, source and constant, which go to different parts of the processor.',
      nodes: { word: ['0x00550513', 1, 0, 'code'], opcode: ['Opcode 0010011', 0, 0, 'logic'], funct: ['Function 000', 0, 1, 'logic'], rs1: ['Source 01010', 1, 1, 'logic'], imm: ['Constant 5', 2, 0, 'logic'], rd: ['Target 01010', 2, 1, 'logic'] },
      links: ['word>opcode', 'word>rs1', 'word>imm', 'opcode>funct', 'rs1>rd: same register'],
    }, steps: [
      { title: 'One word', body: 'The processor fetches four bytes. They hold everything it needs to know for this step.', at: ['word'] },
      { title: 'The opcode', body: 'The seven bits on the right say: calculate with a register and a constant. Because they are always in the same place, the processor finds them at once.', technical: 'opcode = 0010011, the group OP-IMM.', at: ['word', 'opcode'] },
      { title: 'What exactly?', body: 'Three more bits choose within the group: 000 means add. Others mean compare, AND, OR or shift.', technical: 'This field is called funct3. The format with a constant is the I-type.', at: ['opcode', 'funct'] },
      { title: 'From where, to where', body: 'Five bits name a register, since there are 32 of them. Here both source and target are number 10, which is called a0.', at: ['rs1', 'rd'] },
      { title: 'The constant', body: 'The twelve bits on the left hold the number itself: 5.', technical: 'Twelve bits in two’s complement reach from −2,048 to 2,047. Larger constants need two instructions.', at: ['imm'] },
    ] },
    { type: 'code', language: 'text', title: 'addi a0, a0, 5 in the I-type format', code: 'bits     31........20 19.15 14.12 11.7  6.....0\nfield    constant     rs1   fct3  rd    opcode\nvalue    000000000101 01010 000   01010 0010011\nmeans    5            a0    add   a0    with a constant', notes: [
      { line: 1, text: 'RISC-V has six such formats. The register fields are at the same place in all of them, so registers can be read before decoding is finished.' },
      { line: 3, text: 'Read as groups of four bits from the left: 0 0 5 5 0 5 1 3.' },
    ] },
  ],
  deep: [
    ...simply(
      'How does an instruction say where its number is? There are only a few ways. The number can be **in the instruction** itself: “add 5”. It can be **in a register**: “add what is in number 7”. Or it can be **in memory**, and then the instruction has to say where. “At the address that is in register 7.” Or “8 places behind that”, which is handy for the third entry in a list.',
      'These ways are called [[addressing-mode|addressing modes]]. A form with few ways is easy to build. One with many makes programs shorter.',
      'That was once a real dispute. One school said: give the processor powerful instructions, each doing a lot. It is called **CISC**. The other said: only simple ones, but make them fast. That is **RISC**. Today the two have come close to each other. Processors with complicated instructions break them into simple steps inside.',
      { type: 'expand', title: 'Can a computer run programs for another instruction set?', text: 'Yes, by translating. A program reads the foreign instructions and does the same with its own. When Apple changed its Macs from Intel to its own ARM processors, such a translator kept old programs running, so well that most people never noticed. It works because the ISA is written down exactly. What the old chip did inside does not matter.' },
    ),
    ...technically(
      'The common addressing modes, with what the assembler really makes of them:',
      { type: 'code', language: 'text', title: 'Five modes in three instruction sets', code: 'mode                 x86-64                   ARM64                      RISC-V\nimmediate            add eax, 5               add w0, w0, #5             addi a0, a0, 5\nregister             add eax, ecx             add w0, w0, w1             add a0, a0, a1\nbase + offset        mov eax, [rbx+8]         ldr w0, [x1, #8]           lw a0, 8(a1)\nbase + index*4       mov eax, [rbx+rcx*4]     ldr w0, [x1, x2, lsl #2]   slli, add, lw\nPC-relative          mov eax, [rip+16]        ldr w0, label              auipc, lw', notes: [
        { line: 4, text: 'Fields of a record, local variables on the stack: this is the workhorse.' },
        { line: 5, text: 'Elements of an array. RISC-V needs three instructions, unless an extension helps.' },
        { line: 6, text: 'Relative to the program counter, so that code works at any address it is loaded to.' },
      ] },
      'x86 can do in one instruction what others do in three. `add dword ptr [rbx+rcx*4+8], 5` calculates an address, loads, adds and stores, and fits into five bytes: 83 44 8B 08 05. A RISC machine calls itself a **load-store architecture**: only loads and stores touch memory, and everything else works on registers.',
      '**Fixed or variable length.** With four bytes for each instruction, a processor can cut the next 32 bytes into eight instructions without looking at them. With x86, the start of the second is known only once the length of the first is clear. Large x86 cores spend real effort on this, and keep a cache of instructions already decoded.',
      { type: 'formula', tex: 'I_{max} = 2^{\\,b-1} - 1', inputs: [{ symbol: 'b', name: 'bits for a constant', unit: '', min: 5, max: 32, step: 1, value: 12 }], result: { symbol: 'Imax', name: 'largest constant', unit: '', of: (v) => 2 ** (v.b - 1) - 1 }, say: (v) => { const left = 32 - v.b; return left < 7 ? 'Nothing is left for the opcode. A format like this cannot work.' : left < 17 ? `Only ${left} bits remain: not enough for an opcode and two registers.` : `${left} bits remain for opcode and registers. Two registers of 5 bits and a 7-bit opcode take 17.` } },
      '**What is in the contract, and what is not.** In it: instructions and encodings, registers, memory ordering, privilege levels, exceptions. Not in it: pipeline depth, cache sizes, number of execution units, how long anything takes. An AMD and an Intel processor share x86-64 and have quite different microarchitectures. The contract also has gaps on purpose, which a second agreement fills: the [[calling-convention]] and the system call numbers of an operating system.',
      '**RISC and CISC today.** Modern x86 cores translate their instructions into internal micro-operations that look much like RISC instructions, while ARM64 has instructions that load two registers at once. The difference that is left lies in decoding, code size and history more than in speed. RISC-V adds something else: a small fixed base, and named **extensions** for multiplication, fractions, vectors and more. A chip states which ones it has, for example RV32IMAC.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Two buttons for one download', body: 'x64 for most PCs, ARM64 for others. It is the same program, compiled for two contracts.' },
      { title: 'A phone app', body: 'It is delivered in a neutral form, or translated for ARM64 on the phone or in the shop, so you never see the question.', to: '/learn/android-internals' },
      { title: 'A crash report', body: 'It says “illegal instruction”. Often a program uses an extension that this older processor does not have.' },
      { title: 'A controller in a drive', body: 'Many chips that you never see contain small RISC-V cores, because nobody has to pay for the contract.', to: '/how-things-work/case-studies/risc-v-processors' },
      { title: 'A console emulator', body: 'It plays the part of a processor from the 1980s, one instruction after the other, from its manual.', to: '/systems/projects/toy-cpu' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What belongs to an instruction set: instructions, registers, memory model and privilege, between software above and hardware below.',
      nodes: { software: ['Compiler and system', 1, 0, 'code'], instructions: ['Instructions', 0, 1, 'logic'], registers: ['Registers', 1, 1, 'logic'], memory: ['Memory rules', 2, 1, 'logic'], privilege: ['Privilege levels', 3, 1, 'logic'], micro: ['Microarchitecture', 1, 2, 'matter'] },
      links: ['software>registers: uses', 'registers<>instructions', 'registers<>memory', 'memory<>privilege', 'registers>micro: is built as'],
      frames: [{ name: 'The contract', from: [0, 1], to: [3, 1] }],
    }, components: [
      { id: 'software', name: 'Compiler and system', purpose: 'Rely on the contract.', how: 'A compiler chooses instructions from the list. It may use what is promised, and nothing more.', inputs: 'A program', outputs: 'Machine code', connects: 'Everything in the contract', topic: 'source-to-machine-code' },
      { id: 'instructions', name: 'Instructions', purpose: 'The verbs.', how: 'Each has an encoding and an exact description of its effect, including on errors.', technical: 'A base set plus extensions. Programs can ask at run time which are present.', inputs: 'Registers, constants, memory', outputs: 'Changed registers or memory', connects: 'Registers and memory', topic: 'instruction-sets' },
      { id: 'registers', name: 'Registers', purpose: 'The nouns that are close at hand.', how: 'General ones for any use, special ones for program counter, stack and status.', technical: 'More registers mean fewer trips to memory, but also more bits in each instruction and more to save when programs change.', inputs: 'Results', outputs: 'Operands', connects: 'All instructions', topic: 'cpu-registers' },
      { id: 'memory', name: 'Memory rules', purpose: 'Say what a program may expect of memory.', how: 'How addresses are formed, in which order bytes lie, and in which order other cores see your writes.', technical: 'x86 promises a fairly strict order, ARM and RISC-V a looser one with explicit fences.', inputs: 'Loads and stores', outputs: 'Values', connects: 'Other cores', topic: 'multicore-systems' },
      { id: 'privilege', name: 'Privilege levels', purpose: 'Decide who may do what.', how: 'Some instructions work only for the kernel. An ordinary program that tries them is stopped.', inputs: 'The current level', outputs: 'Permission, or an exception', connects: 'The operating system', topic: 'user-kernel-space' },
      { id: 'micro', name: 'Microarchitecture', purpose: 'Keeps the promise.', how: 'Pipelines, caches, prediction: whatever makes it fast. It may do everything differently, as long as the result is the same.', inputs: 'Instructions', outputs: 'The promised effects', connects: 'Only the contract', topic: 'modern-processors' },
    ] },
  ],
  system: [
    'An instruction set is where two worlds touch. From above, a compiler translates readable text into it. From below, gates and registers carry it out.',
    { type: 'mermaid', label: 'One program is compiled for two instruction sets. Each instruction set has several processors that can run it.', caption: 'One contract, many makers. One program, several contracts.', code: `flowchart TB
  S["One program in C"] --> X["x86-64 code"]
  S --> A["ARM64 code"]
  X --> P1["Intel processor"]
  X --> P2["AMD processor"]
  A --> P3["Phone processor"]
  A --> P4["Laptop processor"]` },
    'In the next lesson you will write instructions by name, in [[assembly]]. And in the lessons on [[pipeline|pipelines]] and [[out-of-order]] execution you will see how freely a chip can act behind the contract.',
  ],
  security: [
    'All protection in a computer rests on a few rules in this contract.',
    { type: 'concepts', items: [
      { name: 'Instructions for the kernel only', body: 'Changing page tables or switching off interrupts is reserved. If ordinary programs could do it, there would be no walls at all.' },
      { name: 'What the contract does not mention', body: 'The time an instruction takes is not specified. So nobody promised that it would keep secrets. Attacks such as Spectre read traces that are perfectly legal according to the instruction set.' },
      { name: 'Protection as an extension', body: 'New instructions guard return addresses or tag memory. They help only if the processor has them, the system uses them and the program was compiled for them.' },
      { name: 'Many ways to say the same', body: 'With variable length, the same bytes read from a different starting point are different instructions. Checking a program by looking at it is harder on x86 for that reason.' },
    ] },
  ],
  takeaways: [
    'An instruction set is a contract between software and hardware. The microarchitecture is one way of keeping it.',
    'An instruction has an opcode and operands, packed into fields by a format.',
    'Operands come from the instruction itself, from registers, or from memory at an address that is worked out.',
    'RISC reaches memory only with loads and stores. CISC mixes memory access into many instructions.',
    'Speed is not part of the contract. That is why old programs run faster on new chips, and also why timing can leak secrets.',
  ],
  check: { questions: [
    ask('same-isa', 'choice', 'An AMD and an Intel processor run the same Windows. What do they have in common?',
      wrong('The same circuits inside', 'They are developed separately, and differ in caches, pipelines and units.'),
      right('The same instruction set', 'Both keep the contract called x86-64. That is all the software relies on.'),
      wrong('The same speed at the same clock', 'Speed is not part of the contract, and it does differ.')),
    ask('bits', 'concept', 'An instruction set with 32-bit instructions has 32 registers. How many bits does it need to name three registers?',
      right('15', '5 bits can tell 32 registers apart, and three times 5 is 15. Nearly half of the instruction is then used up.'),
      wrong('3', 'One bit for each could only choose between two registers.'),
      wrong('96', 'That would be the size of their contents. The instruction holds only their numbers.')),
    ask('illegal', 'scenario', 'A program starts on a new laptop and crashes with “illegal instruction” on an older one. Both have x86-64 processors. What is the likely reason?',
      wrong('The older processor is defective', 'It would then fail with other programs too.'),
      wrong('The program was made for ARM', 'Then it would not start on the new x86 laptop either.'),
      right('The program uses an extension that the older one lacks', 'x86-64 has grown over the years, for example with wider vector instructions. The program should ask which are present, or be compiled for the older base.')),
    ponder('why-stable', 'concept', 'Why do makers keep an instruction set for decades, although they would like to design some things differently?', 'Because its value lies in the software that exists for it. An operating system, compilers and millions of programs rely on every detail. A new and better set starts with none of that, and customers would have to replace everything at once. So makers extend and seldom remove. If a change is unavoidable, they provide a translator that runs old programs during the transition, as Apple did when it moved to ARM.'),
    ponder('decode', 'practice', 'Decode the RISC-V word 0x00A00293 by hand. Its opcode is 0010011.', 'In binary: 000000001010 00000 000 00101 0010011. The constant is 10, the source register is number 0, which is always zero, the function is 000 for add, and the target is register 5, called t0. So: addi t0, zero, 10. That is how a constant gets into a register, and assemblers let you write it as li t0, 10.'),
  ] },
  related: [
    { label: 'From assembly to machine code', to: '/visualizations/instruction-explorer', why: 'The same operations in three instruction sets, field by field.' },
    { label: 'Your first RISC-V program', to: '/lab/assembly/riscv-first-program', why: 'Write an instruction and see its bits.' },
    { label: 'Assembly language', to: '/learn/assembly-language', why: 'A complete small program in three dialects.' },
  ],
  references: [
    cite('rv32i', 'Registers, formats and constants of the RISC-V base set.'),
    cite('riscvEncoding', 'Opcode and function bits of addi.'),
    cite('armCalls', 'The 31 general registers of ARM64.'),
    cite('x64Windows', 'The 16 general registers of x86-64 and how they are used.'),
    cite('agner', 'How x86 processors decode instructions into micro-operations and cache them.'),
    cite('spectre', 'Traces left by speculative execution.'),
  ],
} satisfies Lesson
