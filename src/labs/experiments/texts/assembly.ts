import { ask, ponder, right, wrong } from '@/content/write'
import { wordAt, type Riscv } from '../../riscv/riscv'
import { experiment, see } from '../write'

const [T0, S0, A0, A1, SP] = [5, 8, 10, 11, 2]
const well = (r: Riscv) => r.halted && !r.fault && r.exit !== undefined
const said = (r: Riscv) => r.output.trim()
const uses = (r: Riscv, name: string) => r.history.some((h) => h.text.startsWith(`${name} `))
const end = `
        li   a0, 0          # 0 means: all went well
        li   a7, 93         # call 93: end the program
        ecall
`
const first = `# Adds two numbers.
        li   t0, 25         # put 25 into register t0
        li   t1, 17         # put 17 into register t1
        add  a0, t0, t1     # a0 = t0 + t1

        li   a7, 1          # call 1: print the number in a0
        ecall
${end}`
const loop = `# Adds the numbers from 1 to 10.
        li   t0, 1          # the number to add next
        li   t1, 10         # the last one
        li   a0, 0          # the sum so far
again:
        add  a0, a0, t0     # add it
        addi t0, t0, 1      # go to the next number
        ble  t0, t1, again  # not past the last one? then again

        li   a7, 1
        ecall
${end}`
const bytes = `# One word, seen as four bytes.
        .data
number: .word 0x12345678
list:   .word 4, 8, 15, 16, 23

        .text
        la   t0, number     # the address of the word
        lw   a0, 0(t0)      # all four bytes at once
        lbu  a1, 0(t0)      # only the first byte
        lbu  a2, 3(t0)      # only the last byte

        la   t1, list
        lw   a0, 0(t1)      # the first number of the list
        li   a7, 1
        ecall
${end}`
const call = `# A function that doubles a number and adds one.
main:
        li   a0, 20         # the argument
        call twice1         # ra remembers the way back
        li   a7, 1
        ecall
${end}
twice1:
        add  a0, a0, a0     # double it
        addi a0, a0, 1
        ret                 # go to the address in ra
`
const nested = `# sum(a, b) = twice1(a) + twice1(b)
main:
        li   a0, 20
        li   a1, 5
        call sum
        li   a7, 1
        ecall
${end}
sum:
        addi sp, sp, -16    # room for a stack frame
        sw   ra, 12(sp)     # keep the way back
        sw   s0, 8(sp)      # and the register we borrow
        sw   a1, 4(sp)      # b will be needed later

        call twice1
        mv   s0, a0         # twice1(a), safe in s0
        lw   a0, 4(sp)
        call twice1
        add  a0, a0, s0

        lw   s0, 8(sp)      # give everything back
        lw   ra, 12(sp)
        addi sp, sp, 16
        ret

twice1:
        add  a0, a0, a0
        addi a0, a0, 1
        ret
`
const factorial = `# factorial(n) = n * factorial(n - 1), and factorial(0) = 1
main:
        li   a0, 4
        call factorial
        li   a7, 1
        ecall
${end}
factorial:
        addi sp, sp, -16
        sw   ra, 12(sp)
        sw   s0, 8(sp)
        mv   s0, a0         # keep n

        li   a0, 1
        beqz s0, done       # n is 0: the answer is 1

        addi a0, s0, -1
        call factorial      # the same function again
        mul  a0, a0, s0
done:
        lw   s0, 8(sp)
        lw   ra, 12(sp)
        addi sp, sp, 16
        ret
`
const hello = `# Hands a text to the system.
        .data
text:   .ascii "Hello from RISC-V\\n"

        .text
        li   a0, 1          # where to: 1 is the screen
        la   a1, text       # from which address
        li   a2, 18         # how many bytes
        li   a7, 64         # call 64: write
        ecall
${end}`

export default [
  experiment<'riscv'>({
    id: 'riscv-first-program', sim: 'riscv',
    intro: 'Assembly is as close as words can get to a processor. One line is one instruction, and one instruction is one number of 32 bits. Here you run three of them, and look at the number that the processor really gets.',
    background: ['A [[register]] is a storage place inside the processor. RISC-V has 32 of them, each with a number and a name.', 'An instruction says what to do ([[opcode]]) and with which registers.', '`li`, load immediate, puts a number into a register. `add` adds two registers and puts the sum into a third.'],
    objectives: ['Run a program one instruction at a time', 'Find opcode and registers in the machine code', 'Change a program and predict what it prints'],
    parts: ['A 32-bit RISC-V processor', 'A program of eight instructions', 'An assembler that translates while you type'],
    start: { code: first }, solution: { code: first },
    steps: [
      { text: 'Press “Next instruction” once. t0 now holds 25, and the instruction is listed under “What it did”.', when: (r) => r.regs[T0] === 25 && r.steps >= 1 },
      { text: 'Go on until the sum is in a0. Before you press, look at the fields of `add`: find the two inputs, rs1 and rs2, and the result, rd.', when: (r) => r.regs[A0] === 42 && uses(r, 'add') },
      { text: 'Run the program to its end. It prints 42, and reports 0.', when: (r) => well(r) && said(r) === '42' },
      { text: 'Turn the sum into a difference: write `sub` in place of `add`, and run it again. Compare the fields of both. Only one of them has changed.', when: (r) => well(r) && said(r) === '8' && uses(r, 'sub') },
      { text: 'Make it print 1000. Put 983 into t0, and `add` back.', hint: '983 + 17 = 1000.', when: (r) => well(r) && said(r) === '1000' },
    ],
    explanation: ['The assembler did not calculate anything. It only looked up numbers: 0x33 for “sums with registers”, 5 and 6 for t0 and t1, 10 for a0. Then it put them side by side into 32 bits.', '`sub` differs from `add` in one single bit. Inside the processor, that bit reaches the ALU and makes it subtract. This is what decoding means: bits of the instruction become signals on wires.', '`li` is not a real instruction. The assembler replaces it by `addi t0, zero, 25`, because the register zero always holds 0. Few instructions are enough when they fit together well.'],
    simplified: 'One instruction follows the other here. A real core has several in progress at once, and hides that from the program. The calls that print and end the program are answered by the bench, because there is no operating system.',
    challenges: [
      { text: 'Print 42 without `add`: use one `li`, and shift with `slli`, or combine bits with `ori`.', hint: '21 shifted left by one place is 42.', when: (r) => well(r) && said(r) === '42' && !uses(r, 'add') && ['slli', 'ori', 'xori', 'sll', 'or', 'xor'].some((n) => uses(r, n)) },
      { text: 'Put a number above 2047 into a register with `li`, and find out how many instructions it becomes. Then let the program end.', hint: 'Look into “The program as machine code”.', when: (r) => well(r) && uses(r, 'lui') },
    ],
    questions: [
      ask('fields', 'concept', 'Why does `add` need no address in memory?', right('It works with registers only', 'On RISC-V, only loads and stores reach memory. Everything is calculated in registers.'), wrong('The assembler knows the address', 'There is none. All three numbers in the instruction are register numbers.'), wrong('The sum is thrown away', 'It goes to the register named by rd.')),
      ask('twelve', 'choice', 'Why can `addi` add 2000, but not 3000?', wrong('3000 is not a round number in binary', 'Neither is 2000, and that does not matter.'), right('The number has only 12 bits of room in the instruction', '12 bits with a sign reach from −2048 to 2047. Larger numbers need two instructions.'), wrong('Registers cannot hold 3000', 'They hold up to about two thousand million.')),
      ponder('zero', 'concept', 'Why is it useful to have a register that is always 0?', 'Many small jobs become special cases of others: copying is adding 0, loading a small number is adding it to 0, and comparing with 0 needs no extra instruction. The set of instructions stays small.'),
    ],
    see: [see('Assembly language: three dialects', '/learn/assembly-language', 'The same program for three processors.'), see('Run a program', '/lab/computer-architecture/run-a-program', 'A simpler processor, with its buses in view.')],
  }),
  experiment<'riscv'>({
    id: 'riscv-loop', sim: 'riscv',
    intro: 'Processors know no loops. They know one thing: go on somewhere else, if a condition holds. That is enough to repeat, to choose and to wait. This program jumps back nine times, and you can watch it decide.',
    background: ['The [[program-counter]] holds the address of the next instruction. Normally it grows by 4.', 'A branch compares two registers. If the answer is yes, it adds a distance to the program counter.', 'A label is a name for an address. The assembler turns it into a distance.'],
    objectives: ['Follow a branch that is taken and one that is not', 'Count how many instructions a loop costs', 'Write a loop of your own'],
    parts: ['A 32-bit RISC-V processor', 'A loop of three instructions'],
    start: { code: loop }, solution: { code: loop },
    steps: [
      { text: 'Step through the first round, up to the branch. It says “yes”, and goes back to `again`.', when: (r) => !!r.last && r.last.text.startsWith('bge') && !!r.last.jumped },
      { text: 'Run to the end. The sum is 55.', when: (r) => well(r) && said(r) === '55' },
      { text: 'Change the program so that it adds the numbers from 1 to 100.', when: (r) => well(r) && said(r) === '5050' },
      { text: 'Now add only the even numbers from 2 to 100.', hint: 'Begin with 2, and go on in steps of 2.', when: (r) => well(r) && said(r) === '2550' },
    ],
    explanation: ['The line says `ble`, less or equal, but the machine code says `bge`, with the two registers exchanged. “a is at most b” and “b is at least a” mean the same, so RISC-V saves an instruction.', 'The distance in the branch is negative: −8 bytes, two instructions back. Because the distance is stored and not the address, the program works wherever it is placed in memory.', 'Each round takes three instructions, two of which only keep the loop going. Compilers often write the work out several times in a row, so that the branch is needed less often.'],
    simplified: 'Every instruction takes one step here. In a real processor, a branch can cost many cycles if the processor guessed its direction wrongly.',
    challenges: [
      { text: 'Get 5050 with at most 10 instructions in total, without a loop.', hint: 'n × (n + 1) ÷ 2. There is `mul`, and a shift to the right halves.', when: (r) => well(r) && said(r) === '5050' && r.steps <= 10 },
      { text: 'Print the numbers 5, 4, 3, 2, 1 with a loop that counts down to zero.', hint: '`bnez` needs no second register. Use t0 to count, because a0 is needed for printing.', when: (r) => well(r) && said(r).replace(/\s/g, '') === '54321' && uses(r, 'bne') },
    ],
    questions: [
      ask('times', 'choice', 'In the first version, how often is the branch taken?', right('9 times', 'After the numbers 1 to 9 it goes back. After 10, the next number is 11, and it goes on.'), wrong('10 times', 'The loop runs ten times, but after the tenth time it does not go back.'), wrong('11 times', 'That would add the number 11 as well.')),
      ask('reach', 'choice', 'What does a processor need to run a program that never ends?', wrong('Endless memory', 'The same few instructions are used again and again.'), right('One jump backwards', 'The main program of every microcontroller is such a loop.'), wrong('A special instruction', 'An ordinary jump is enough.')),
      ponder('if', 'practice', 'How would you write “if a0 is negative, make it positive” in assembly?', 'Jump over the change if it is not needed: `bgez a0, done`, then `neg a0, a0`, then the label `done:`. The condition is turned round, because a branch says when to skip.'),
    ],
    see: [see('Pipelines and hazards', '/learn/pipelines-and-hazards', 'What a branch costs in a real processor.'), see('How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions', 'The loop behind the loop.')],
  }),
  experiment<'riscv'>({
    id: 'riscv-bytes', sim: 'riscv',
    intro: 'Memory is a long row of bytes, and every byte has a number. A register holds four bytes. So a decision is needed: which of the four comes first? Store a number, take it apart, and see.',
    background: ['A word has 32 bits, which are four bytes. Its address must be divisible by 4 here.', '`lw` loads a word, `lbu` a single byte. The number in front of the bracket is added to the address in the register.', 'The order of the bytes is called [[endianness]].'],
    objectives: ['Find a number in memory, byte by byte', 'Use an address with a distance', 'Walk through a list'],
    parts: ['A 32-bit RISC-V processor', 'One word and a list of five numbers in the data part'],
    start: { code: bytes }, solution: { code: bytes },
    steps: [
      { text: 'Before you start, find 0x12345678 in the memory panel. Its bytes lie there as 78 56 34 12. Then go on until a0 holds the whole word. Switch the registers to Hex.', when: (r) => r.regs[A0] === 0x12345678 },
      { text: 'Go on until a1 and a2 are loaded. The first byte in memory is 0x78, the last 0x12.', when: (r) => r.regs[A1] === 0x78 && r.regs[12] === 0x12 },
      { text: 'Run to the end. It prints 4, the first number of the list.', when: (r) => well(r) && said(r) === '4' },
      { text: 'Print the last number of the list, 23, by changing only the distance in `lw a0, 0(t1)`.', hint: 'Every number takes four bytes. The fifth begins 16 bytes behind the first.', when: (r) => well(r) && said(r) === '23' },
      { text: 'Try the distance 2, and read why the program stops.', when: (r) => !!r.fault?.includes('divided by 4') },
      { text: 'Add up the whole list with a loop, and print the sum: 66.', hint: 'Load, add, then `addi t1, t1, 4` to point to the next number. Count five rounds in another register.', when: (r) => well(r) && said(r) === '66' && r.history.filter((h) => h.text.startsWith('lw')).length >= 5 },
    ],
    explanation: ['RISC-V, x86 and nearly all systems with ARM put the smallest part of a number first. That is called little-endian. It looks backwards to us, because we write the largest part first.', 'A list has no marks between its numbers and no length written anywhere. A program must know how large each element is and how many there are. Whoever goes on after the last one reads whatever lies there. Many holes in software are exactly that.', 'A pointer is nothing more than a register with an address in it. Adding 4 makes it point to the next word.'],
    simplified: 'This bench stops if a word does not begin at an address that can be divided by 4. Real processors often allow it, but it can be slower. There are no caches, so every access takes the same time.',
    challenges: [
      { text: 'Store the number 7 into the third place of the list with `sw`, and then print the new sum: 58.', hint: '15 lies at distance 8.', when: (r) => well(r) && said(r) === '58' && r.memory[0x80c] === 7 },
      { text: 'Turn the word round: build 0x78563412 in a register and store it over the old one.', hint: 'Load four bytes, and put each back with `sb` at the opposite place. Keep them all in registers first.', when: (r) => wordAt(r, 0x800) === 0x78563412 },
    ],
    questions: [
      ask('order', 'choice', 'The word 0x000000FF is stored at address 0x0900. What does `lbu` load from 0x0900?', wrong('0', 'That would be the answer on a big-endian machine.'), right('255', 'The smallest part comes first, so the first byte is 0xFF.'), wrong('Nothing, the address is wrong', 'A byte can be loaded from any address.')),
      ask('fifth', 'choice', 'An array of words begins at 0x0820. Where is the element with index 5?', wrong('At 0x0825', 'That would be right for bytes. Words take four bytes each.'), right('At 0x0834', '0x0820 + 5 × 4 = 0x0820 + 20 = 0x0834.'), wrong('At 0x0830', 'That is index 4: 16 bytes further.')),
      ponder('network', 'concept', 'Networks send the largest part of a number first. What does your computer have to do with every address and length it sends?', 'Turn the order of the bytes round before sending, and back after receiving. Programs do this with small functions for it, and forgetting one is a classic mistake.'),
    ],
    see: [see('Text, structures and byte order', '/learn/text-and-byte-order', 'How records and texts lie in memory.'), see('Pointers and memory', '/learn/pointers-and-memory', 'The same thing in C.')],
  }),
  experiment<'riscv'>({
    id: 'riscv-function', sim: 'riscv',
    intro: 'A function is a piece of program that can be used from many places. So it has to know where it was called from. On RISC-V, one register remembers that. Then a function calls another one, and the memory of one register is no longer enough.',
    background: ['`call` puts the address of the next instruction into ra, and jumps. `ret` jumps to the address in ra.', 'The [[calling-convention]] says: arguments go into a0 to a7, and the result comes back in a0.', 'Registers s0 to s11 must look untouched after a call. Whoever needs one saves it on the [[stack]] first.'],
    objectives: ['Follow a call and its way back', 'See why ra has to be saved', 'Read a stack frame'],
    parts: ['A 32-bit RISC-V processor', 'A function that calculates 2 × n + 1'],
    start: { code: call }, solution: { code: nested },
    steps: [
      { text: 'Step up to and through `call`. Look at ra: it holds the address of the instruction after the call.', when: (r) => r.history.some((h) => h.text.startsWith('jal ra')) },
      { text: 'Go on through `ret`, and see the program counter come back. Then run to the end: 41.', when: (r) => well(r) && said(r) === '41' },
      { text: 'Write a second function, `sum`, that calls `twice1` two times: for 20 and for 5. Save ra on the stack at its beginning. The answer is 52. The finished version is behind “Show a solution”.', hint: 'addi sp, sp, -16, then sw ra, 12(sp). At the end the same backwards.', when: (r) => well(r) && said(r) === '52' && r.deepest < 0x1000 },
      { text: 'Now see what goes wrong. In `sum`, put a # before the line that loads ra back, and run it slowly for a while. It ends with a fault, or never.', hint: 'ra still points into sum, behind the last call. The function returns to itself, and gives back the same room on the stack again.', when: (r, c) => /#\s*lw\s+ra/.test(c.code) && (!!r.fault || r.steps > 150) },
    ],
    explanation: ['One register for the way back makes simple functions fast, because nothing goes to memory. A function that calls others must save it. That is the first thing nearly every function does.', 'The saved registers lie in a stack frame, a small piece of the stack that belongs to one call. When the function ends, it moves sp back. Nothing is erased: look at the stack panel, and you see the old values, marked as given back.', 'The return address lies in memory beside other data. If a program writes past the end of a buffer there, it can change where the function returns to. Processors and compilers have learned to protect it, with secret values, signed addresses or a second stack.'],
    simplified: 'The convention asks for the stack pointer to be divisible by 16, and this bench does not check that. There is no protection of return addresses here.',
    challenges: [
      { text: 'Write a function that returns the larger of a0 and a1, and print the larger of 17 and 71.', hint: '`bge a0, a1, done`, then `mv a0, a1`.', when: (r) => well(r) && said(r) === '71' && uses(r, 'jal') },
      { text: 'Let main keep a number in s0 across the call of `sum`, and print it afterwards: 52, then 99.', hint: 'Put 99 into s0 before the call. If sum saves and restores s0, it is still there.', when: (r) => well(r) && said(r).replace(/\s/g, '') === '5299' && r.regs[S0] === 99 },
    ],
    questions: [
      ask('leaf', 'concept', 'Why does `twice1` not save ra?', right('It calls no other function', 'Nothing overwrites ra, so the way back is still there.'), wrong('It is too short', 'Length does not matter. A short function that calls another one must save it.'), wrong('main has saved it', 'main did not save anything.')),
      ask('who', 'choice', 'A function wants to use t0 and s1. What must it do?', wrong('Save both', 't0 may be changed freely. The caller expects that.'), right('Save s1, and use t0 freely', 'That is the agreement: s registers belong to the caller, t registers to nobody.'), wrong('Save neither', 'The caller may still need the value in s1.')),
      ponder('agree', 'concept', 'The processor does not enforce any of these rules. Why does everybody keep them?', 'Because programs are put together from parts: your code, a library, the operating system, written by different people and translated by different compilers. They can call one another only if all of them use the same registers for the same things.'),
    ],
    see: [see('The stack and function calls', '/learn/stack-and-function-calls', 'Frames, conventions and protection.'), see('Your first RISC-V program', '/lab/assembly/riscv-first-program', 'If the instructions are new to you.')],
  }),
  experiment<'riscv'>({
    id: 'riscv-recursion', sim: 'riscv',
    intro: 'A function that calls itself sounds like a trick. For the processor it is a call like any other: save the way back, make room, jump. What makes it possible is the stack, which gives every call its own copy of n.',
    background: ['Every call of `factorial` takes 16 bytes of the [[stack]].', 'The stack grows downwards, from the end of memory towards the data.', 'The register s0 holds n. Each call saves the n of the call before.'],
    objectives: ['Watch the stack grow and shrink', 'Relate depth and memory', 'See a stack overflow'],
    parts: ['A 32-bit RISC-V processor', 'A function that calls itself', '2,048 bytes for data and stack'],
    start: { code: factorial }, solution: { code: factorial },
    steps: [
      { text: 'Choose “Stack” in the memory panel, and step into the third call. Three frames lie on the stack, each with its own way back.', when: (r) => r.regs[SP] <= 0x1000 - 48 && r.steps < 60 },
      { text: 'Run to the end. 4 × 3 × 2 × 1 = 24.', when: (r) => well(r) && said(r) === '24' },
      { text: 'Calculate the factorial of 10. How deep does the stack get?', when: (r) => well(r) && said(r) === '3628800' },
      { text: 'Calculate the factorial of 13. The right answer is 6227020800. Compare.', hint: 'A register has 32 bits.', when: (r) => well(r) && said(r) === '1932053504' },
      { text: 'Now make a mistake on purpose: put a # before `beqz s0, done`, so that the function never stops calling itself.', when: (r) => !!r.fault?.includes('grown down into the data') },
    ],
    explanation: ['With n = 10 there are eleven calls at the same time, for 10 down to 0. Each needs 16 bytes, so the stack is 176 bytes deep.', 'The answer for 13 is wrong, and nobody complains. The product has more than 32 bits, and the upper ones are lost. Hardware does not call that an error. A program has to think of it.', 'Without an end, the frames fill the memory until they meet something else. On a computer with an operating system, a guard page lies below the stack. Touching it ends the program with a “stack overflow”.'],
    simplified: 'The bench checks every store that uses sp and stops when the stack meets the data. A small microcontroller often does not notice, and overwrites its variables. Real stacks are far larger, usually one to eight megabytes.',
    challenges: [
      { text: 'Calculate 10! without any stack, with a loop.', hint: 'Multiply from n down to 1. sp must not move.', when: (r) => well(r) && said(r) === '3628800' && r.deepest === 0x1000 },
      { text: 'Write the Fibonacci numbers as a function that calls itself twice, and print the tenth: 55.', hint: 'fib(n) = fib(n − 1) + fib(n − 2), with fib(1) = 1 and fib(0) = 0. The first result has to be saved during the second call.', when: (r) => well(r) && said(r) === '55' && r.deepest < 0x1000 - 60 && r.steps > 300 },
    ],
    questions: [
      ask('copies', 'concept', 'All calls use the same register s0 for n. Why do they not disturb each other?', wrong('Each call has its own registers', 'There is only one set of them.'), right('Each call saves the old value and brings it back', 'The values wait on the stack, one in each frame.'), wrong('The assembler renames them', 'It translates each line once, and always in the same way.')),
      ask('depth', 'choice', 'How many calls with 16 bytes each fit into 2,048 bytes?', right('128', '2,048 ÷ 16 = 128.'), wrong('2,048', 'That would be one byte for each call.'), wrong('Any number', 'Every call that has not returned yet keeps its frame.')),
      ponder('loop', 'scenario', 'In a device with 2 kilobytes of memory, would you use recursion?', 'Usually not. It is hard to prove how deep it goes, and running into other data gives strange faults. Rules for safety-critical software, such as MISRA C, forbid it. A loop needs a fixed amount of memory.'),
    ],
    see: [see('Stack, heap and memory leaks', '/learn/stack-and-heap', 'Where else data can live.'), see('The stack and function calls', '/learn/stack-and-function-calls', 'What a frame contains.')],
  }),
  experiment<'riscv'>({
    id: 'riscv-system-call', sim: 'riscv',
    intro: 'A program cannot draw letters on a screen. It does not even know whether there is one. It puts a request into a few registers, and executes one special instruction. Everything else is done by somebody with more rights.',
    background: ['`ecall` hands control to the system. The number of the wish is in a7, its details in a0, a1 and a2.', 'Call 64 is “write”, and call 93 is “exit”. Linux on RISC-V uses the same numbers.', 'The answer comes back in a0: how many bytes were written.'],
    objectives: ['Make a [[system-call]] by hand', 'Pass an address and a length', 'See that the system checks what it is given'],
    parts: ['A 32-bit RISC-V processor', 'A text in memory', 'A very small “system” inside the bench'],
    start: { code: hello }, solution: { code: hello },
    steps: [
      { text: 'Step up to the first `ecall`, and read the four registers as a sentence: write to 1, from this address, 18 bytes. Then carry it out.', when: (r) => r.output.includes('Hello from RISC-V') },
      { text: 'Look at a0 before you go on. The system has put its answer there: 18 bytes written.', when: (r) => r.regs[A0] === 18 && !!r.last && r.last.text === 'ecall' },
      { text: 'Print only “Hello”, by changing one number.', when: (r) => well(r) && r.output === 'Hello' },
      { text: 'Ask for 5000 bytes. The system refuses, because so much memory does not exist.', hint: '5000 is larger than 2047, but li can load it.', when: (r) => !!r.fault?.startsWith('The system refuses') },
      { text: 'Write your own greeting of at least 20 letters, with the right length.', when: (r) => well(r) && r.output.trim().length >= 20 && !r.output.includes('Hello from RISC-V') && !r.output.includes('\0') },
    ],
    explanation: ['On a computer with an operating system, `ecall` raises the [[privilege-level]] of the processor and jumps to a fixed place in the kernel. The program cannot choose where. That is what makes it a door and not a hole in the wall.', 'The kernel must not trust anything that comes through this door. It checks that the address and the length belong to the program. Without this check, a program could ask the kernel to print memory that belongs to others.', 'In C, all this is hidden behind `write(1, text, 18)` and `printf`. The library puts the values into the registers.'],
    simplified: 'The bench plays the system. There are no privilege levels, no other programs and no kernel. A real system would answer a wrong request with an error number in a0, and would not stop the program.',
    challenges: [
      { text: 'Print the numbers 1 to 3 with a space between them, using calls 1 and 11.', hint: "Call 11 prints one character. A space is li a0, ' '.", when: (r) => well(r) && said(r) === '1 2 3' },
      { text: 'Find the length of the text with a loop instead of counting. End the text with .asciz, and look for the byte 0.', hint: 'Start with a2 = 0. Load the byte at text + a2, and stop when it is 0.', when: (r) => well(r) && r.output.length >= 5 && r.history.some((h) => h.text.startsWith('lb')) && !r.output.includes('\0') },
    ],
    questions: [
      ask('jump', 'concept', 'Why can a program not simply jump into the kernel?', right('The processor allows the change only through one fixed entrance', 'The kernel sets the address of the entrance at the start. Any other way ends in a fault.'), wrong('The address is secret', 'Hiding it helps a little, but the protection is made by the processor.'), wrong('The kernel is on the drive', 'It is in memory all the time.')),
      ask('check', 'scenario', 'A kernel forgets to check the address that a program passes to “write”. What could happen?', wrong('Nothing, addresses are always right', 'A program can put any number into a register.'), right('A program could read memory that belongs to others', 'The kernel would read it with its own rights and print it.'), wrong('The program becomes slower', 'It is a question of protection, not of speed.')),
      ponder('cost', 'concept', 'Why do programs collect text and write it in one go, rather than letter by letter?', 'Every call costs a change to the kernel and back, often hundreds of cycles or more. Writing 1,000 letters with one call costs that once. Libraries therefore collect output in a buffer.'),
    ],
    see: [see('System calls', '/learn/system-calls', 'The same door in a real system.'), see('Words and bytes in memory', '/lab/assembly/riscv-bytes', 'Addresses and lengths.')],
  }),
]
