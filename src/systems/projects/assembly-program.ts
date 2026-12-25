import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

const program = `# Finds the largest number in a list.
        .data
list:   .word  4, 19, -7, 23, 8
count:  .word  5

        .text
        la    t0, list        # where the next number is
        la    t1, count
        lw    t1, 0(t1)       # how many are left
        lw    a0, 0(t0)       # the largest so far is the first
next:   addi  t1, t1, -1      # one more is done
        beqz  t1, done
        addi  t0, t0, 4       # a word is four bytes
        lw    t2, 0(t0)
        ble   t2, a0, next    # not larger: go on
        mv    a0, t2          # larger: remember it
        j     next
done:   li    a7, 1           # print the number in a0
        ecall
        li    a0, 0           # all went well
        li    a7, 93          # end the program
        ecall`
export default {
  id: 'assembly-program',
  objective: 'Write a program that finds the largest number in a list, in the language of the processor itself, and explain every register it changes.',
  prerequisites: [need('Assembly language', '/learn/assembly-language'), need('How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions'), need('Experiment: your first RISC-V program', '/lab/assembly/riscv-first-program'), need('Experiment: loops and decisions', '/lab/assembly/riscv-loop')],
  setup: ['Open the assembly lab with an empty program. Nothing has to be installed.', 'Keep a sheet of paper beside you with one column for each of these registers: `t0`, `t1`, `t2`, `a0`.'],
  steps: [
    { title: 'Do it by hand first', text: 'Lay five cards with numbers on the table, face down. Turn the first one over and remember it. Turn over the next: if it is larger, remember that one instead. Go on until no card is left. Notice what your head had to hold: **where you are**, **how many are left**, and **the largest so far**. Those will be three registers.' },
    { title: 'Put the list into memory', text: 'The part under `.data` is not instructions. It fills memory before the program starts. Each `.word` takes four bytes, so the second number lies four bytes after the first.', code: source('The data', `        .data
list:   .word  4, 19, -7, 23, 8
count:  .word  5`, [['list:', 'A label is a name for an address. Here it stands for the address of the first number.'], ['count:', 'The length lies in memory as well, so the program works for other lists without a change.']], 'asm') },
    { title: 'Write the whole program', text: 'Type it yourself instead of copying it. Typing it once teaches more than reading it three times.', code: source('largest.s', program, [
      ['la    t0, list', 'Load address: `t0` now points to the first number. It does not hold the number.'],
      ['lw    t1, 0(t1)', 'Load word from the address in `t1`, and write it over the address. We do not need that any more.'],
      ['lw    a0, 0(t0)', 'The first number is the largest so far, because it is the only one we know. Beginning with 0 would be wrong for a list of negative numbers.'],
      ['beqz  t1, done', 'Branch if equal to zero. This is the way out of the loop.'],
      ['addi  t0, t0, 4', 'The next word is four bytes further on. Adding 1 would point into the middle of a number.'],
      ['ble   t2, a0, next', 'Branch if less or equal. The assembler turns it round and writes `bge a0, t2`, because the processor has no `ble`.'],
      ['li    a7, 1', 'The number of the service goes into `a7`, its argument into `a0`. Service 1 of this bench prints a number.'],
    ], 'asm') },
    { title: 'Go through it one instruction at a time', text: 'Before each step, write down what you expect in the four registers. Then step, and compare. Stop at the first line where you were wrong, and find out why before you go on.', output: `after the line           t1   a0    t2
lw    a0, 0(t0)           5    4     –
first time at ble         4    4    19
mv    a0, t2              4   19    19
second time at ble        3   19    -7
third time at ble         2   19    23
mv    a0, t2              2   23    23
fourth time at ble        1   23     8
beqz, and out             0   23     8` },
    { title: 'Look at the machine code', text: 'The list beside the program shows each line as a number of 32 bits. Two of the lines became two instructions each: `la` cannot fit a whole address into one. Find them.', output: `00001297 80028293   la    t0, list
00001317 80c30313   la    t1, count
00032303            lw    t1, 0(t1)
0002a503            lw    a0, 0(t0)
fff30313            addi  t1, t1, -1
00030c63            beqz  t1, done
00428293            addi  t0, t0, 4
0002a383            lw    t2, 0(t0)
fe7558e3            ble   t2, a0, next
00038513            mv    a0, t2
fe9ff06f            j     next` },
  ],
  explanation: ['The loop keeps a promise: each time it comes to `next`, `a0` holds the largest of all numbers seen so far. It is true before the first round, and every round keeps it true. So it is true at the end, when all have been seen. Programmers call that an **invariant**, and it is the best tool against mistakes in loops.', 'The program works on 37 instructions for five numbers. Five or seven of them are spent on each further number, and only one of those compares. The rest is housekeeping: move on, count, jump back.', 'There is no type in sight. `lw` fetches 32 bits, and `ble` reads them as a number that can be negative. If you used `bleu`, −7 would count as 4,294,967,289 and win.'],
  tests: [test('Run the program as it is.', 'It prints 23.'), test('Use only negative numbers: -4, -19, -7, -2, -8.', 'It prints -2. A program that begins with 0 would print 0.'), test('Put the largest number first, then last.', 'Both work. The ends of a list are where loops usually go wrong.'), test('Set the count to 1.', 'It prints the first number, and the loop ends at once.')],
  result: 'A working program of 16 lines, a filled page of register values, and the machine code of each line.',
  real: ['The program trusts its input. With a count of 0 it would read a number that does not exist, then count down past zero and walk on through memory. A real function would check first.', 'A compiler would keep more in registers, unroll the loop, or compare several numbers at once with vector instructions.', 'The printing service belongs to this bench. On Linux, a program would turn the number into letters itself, and hand them to the kernel with `write`.'],
  checked: 'The program was assembled with the LLVM assembler for RV32I, and its machine code was run in the toy processor of the project “A toy processor in software”. It printed 23 after 37 instructions, and -2 for the list of negative numbers.',
  improvements: ['Handle an empty list: print a message with service 64 and end with a result of 1.', 'Also find the position of the largest number.', 'Turn it into a function that gets the address in `a0` and the length in `a1`, and returns the result in `a0`.', 'Sort the list: find the largest, swap it to the end, and repeat with one number less.'],
  references: [cite('rv32i', 'The instructions, and how they read signed numbers.'), cite('riscvAsm', 'The short forms la, li, mv, j, beqz and ble.'), cite('riscvEncoding', 'The bits of each instruction.')],
} satisfies SystemProject
