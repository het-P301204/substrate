import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

export default {
  id: 'cpu-by-hand',
  objective: 'Execute a program with a pencil, exactly as a processor would, and find out how much of its work is not calculating.',
  prerequisites: [need('What is a CPU?', '/learn/what-is-a-cpu'), need('How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions'), need('Experiment: run a program', '/lab/computer-architecture/run-a-program'), need('Drawing: fetch, decode, execute', '/visualizations/cpu-cycle')],
  setup: ['Take a sheet of paper and draw boxes for the program counter, the instruction register, R0, R1, and the zero flag. Leave room under each for many values.', 'Draw a column for memory: cells 0 to 7 for the program, and cell 20.', 'Open the S16 bench in the computer architecture lab, for checking later. Do not look at it yet.'],
  steps: [
    { title: 'Read the program', text: 'S16 is the teaching processor of this app. Every instruction fits in one cell. What do you think this program calculates?', code: source('Eight cells', `        MOV   R0, #0
        MOV   R1, #3
again:  ADD   R0, R1
        SUB   R1, #1
        JNZ   again
        STORE R0, [20]
        OUT   R0
        HALT`, [['MOV   R0, #0', 'Cell 0. The sign # means: the number itself, not a cell with that number.'], ['again:', 'Cell 2. A label is only a name for a cell. The processor sees the number 2.'], ['SUB   R1, #1', 'Also sets the zero flag, if the result is 0.'], ['JNZ   again', 'Jump if not zero. It looks at the flag, and not at R1.'], ['STORE R0, [20]', 'The brackets mean: the cell with this number.']], 'asm') },
    { title: 'Fill in memory', text: 'The program lies in memory as numbers. Write them into your column. The first five bits are the operation, the next three the register, the last eight the rest. Take cell 3 apart: `5101` is `01010 001 00000001`: operation 10, register 1, number 1.', output: `cell   word   instruction
00     3000   MOV   R0, #0
01     3103   MOV   R1, #3
02     3801   ADD   R0, R1
03     5101   SUB   R1, #1
04     A802   JNZ   2
05     1814   STORE R0, [20]
06     B800   OUT   R0
07     0000   HALT` },
    { title: 'Be the processor', text: 'Set the program counter to 0, and repeat three moves without skipping any. **Fetch:** copy the word from the cell in the program counter into the instruction register, and add 1 to the program counter. **Decode:** say aloud what it means. **Execute:** change one register, one cell, the flag or the program counter. Cross out old values, never erase them.' },
    { title: 'Compare with this table', text: 'Cover it with a sheet and uncover one line at a time. If you differ, the mistake is in that line, and not later.', output: `no  cell  instruction     R0  R1  zero  next cell
 1   0    MOV R0, #0       0   0   no     1
 2   1    MOV R1, #3       0   3   no     2
 3   2    ADD R0, R1       3   3   no     3
 4   3    SUB R1, #1       3   2   no     4
 5   4    JNZ 2            3   2   no     2
 6   2    ADD R0, R1       5   2   no     3
 7   3    SUB R1, #1       5   1   no     4
 8   4    JNZ 2            5   1   no     2
 9   2    ADD R0, R1       6   1   no     3
10   3    SUB R1, #1       6   0   yes    4
11   4    JNZ 2            6   0   yes    5
12   5    STORE R0, [20]   6   0   yes    6
13   6    OUT R0           6   0   yes    7
14   7    HALT             6   0   yes    –` },
    { title: 'Let the bench check you', text: 'Type the program into the bench and go through it with “One stage”. It has three stages for each instruction, 42 in all. Watch the program counter: it already points to the next instruction while the current one is being executed.' },
  ],
  explanation: ['The program adds 3 + 2 + 1 = 6. Only three of the fourteen instructions add anything to the sum. The others prepare, count, decide and store.', 'The processor never sees a loop. It sees a jump that puts a smaller number into the program counter. Repeating is what we call it.', 'The flag is a messenger between two instructions. `SUB` leaves a note, and `JNZ` reads it. If another instruction that sets flags came in between, the note would be overwritten. That is a common mistake in assembly programs.'],
  tests: [test('Count to 5 instead of 3. Before you run it, calculate the result and the number of instructions.', '15, and 20 instructions: two at the start, three for each round, and three at the end.'), test('Swap the instructions ADD and SUB. The label again: stays in front of the first of the two.', 'It prints 0, after 20 instructions. ADD now stands between SUB and JNZ and changes the flag, so the loop ends when the sum is zero, and not when R1 is: 2, 3, 3, 2, 0.'), test('Begin with R1 = 0.', 'The first SUB makes −1. The loop goes on through all negative numbers until R1 comes round to 0 again. Stop it by hand.')],
  result: 'A page with every value that ever stood in a register, and a feeling for how small one step of a processor is.',
  real: ['A real processor does not take three separate stages for each instruction. It works on many at once, in a pipeline.', 'It also has dozens of registers, several flags, instructions of its own for the kernel, and it is interrupted hundreds of times a second.', 'At 4 GHz it would finish your page in a few billionths of a second.'],
  checked: 'The words, the table and the 42 stages come from the simulation of S16 in this app.',
  improvements: ['Write a program of your own that multiplies two numbers by adding, and execute it by hand.', 'Work with a friend: one is memory and only answers “what is in cell …”, the other is the processor.', 'Take the first RISC-V experiment and do the same with real instructions of 32 bits.'],
  references: [cite('mitBeta', 'How a simple processor is put together from these steps.'), cite('rv32i', 'A real instruction set of a similar kind.')],
} satisfies SystemProject
