import { ask, ponder, right, wrong } from '@/content/write'
import { signed } from '../../cpu-simulator/cpu'
import { experiment, see } from '../write'

const first = `; Adds two numbers from memory and stores the sum.
        LOAD  R0, [a]      ; fetch the first number
        LOAD  R1, [b]      ; fetch the second
        ADD   R0, R1       ; add them in the ALU
        STORE R0, [sum]    ; keep the result
        OUT   R0           ; show it
        HALT

a:      DATA  25
b:      DATA  17
sum:    DATA  0
`
const loop = `; Prints 3, 2, 1.
        MOV   R0, #3
again:  OUT   R0
        SUB   R0, #1       ; sets the zero flag when R0 reaches 0
        JNZ   again        ; not zero yet? go back
        HALT
`
const list = `; Adds up the list. R1 holds the address of the next number.
        MOV   R0, #0       ; the sum
        MOV   R1, #list    ; the address of the first number
        MOV   R2, #5       ; how many are left
next:   LOAD  R3, [R1]     ; fetch the number that R1 points to
        ADD   R0, R3
        ADD   R1, #1       ; point to the next cell
        SUB   R2, #1
        JNZ   next
        STORE R0, [sum]
        OUT   R0
        HALT

sum:    DATA  0
list:   DATA  4
        DATA  8
        DATA  15
        DATA  16
        DATA  23
`
const empty = `; Multiply R0 by R1. Put the result in R2 and print it.
        LOAD  R0, [a]
        LOAD  R1, [b]
        MOV   R2, #0

        ; your program goes here

        OUT   R2
        HALT

a:      DATA  6
b:      DATA  7
`
const multiply = empty.replace('        ; your program goes here\n', `again:  ADD   R2, R0       ; add R0 once more
        SUB   R1, #1       ; one addition fewer to go
        JNZ   again
`)
const last = (r: { output: number[] }) => r.output.at(-1)

export default [
  experiment<'cpu'>({
    id: 'run-a-program', sim: 'cpu',
    intro: 'A program is a row of numbers in memory. The processor takes one, works out what it means, does it, and takes the next. That is all it ever does, billions of times a second. This time you hold the clock in your hand.',
    background: ['The [[program-counter]] holds the address of the next instruction.', 'Every instruction passes through three stages: fetch, decode and execute.', 'Two groups of wires lead to memory. The address bus says which cell, and the data bus carries what is in it.'],
    objectives: ['Follow an instruction through the processor', 'Tell apart registers and memory', 'See that a program is data as well'],
    parts: ['S16, a small teaching processor', 'A program that adds two numbers', '64 cells of memory'],
    start: { code: first }, solution: { code: first },
    steps: [
      { text: 'Press “One stage”. The first instruction is fetched: its address goes out on the address bus, and its 16 bits come back on the data bus.', when: (r) => r.cycles >= 1 },
      { text: 'Go on for two more stages, until the instruction is finished. R0 now holds 25.', when: (r) => r.instructions >= 1 && r.registers[0] === 25 },
      { text: 'Go on instruction by instruction, up to the end. Before each one, say aloud what will change.', when: (r) => r.halted && last(r) === 42 },
      { text: 'Look at cell 08 in memory. The sum has been stored there: 002A, which is 42 in hexadecimal.', when: (r) => r.halted && r.memory[8] === 42 },
      { text: 'Change the program so that it prints 100. Change one of the numbers behind DATA, and run it again.', when: (r) => r.halted && !r.fault && last(r) === 100 },
    ],
    explanation: [
      'Fetch: the program counter puts its value on the address bus, memory answers on the data bus, and the word lands in the instruction register. The counter already moves on to the next cell. Decode: the control unit reads the first bits and knows which parts are needed. Execute: the parts do their work.',
      'LOAD and STORE are the only instructions here that touch memory for data. ADD works between registers. Many real processors, among them those in almost every phone, are built the same way, because registers are much faster than memory.',
      'In the memory grid, program and numbers look alike. A cell holds 16 bits, and nothing in it says “I am an instruction”. It becomes one when the program counter points at it.',
    ],
    simplified: 'S16 does one stage at a time, and memory answers at once. A real processor fetches the next instructions while it still works on this one, and keeps copies of memory close by, because main memory would be far too slow.',
    challenges: [
      { text: 'Make the program calculate 25 − 17 instead.', when: (r) => r.halted && !r.fault && last(r) === 8 },
      { text: 'Delete HALT. The program stops all the same, by luck: the next cell holds 25, and read as an instruction that is HALT. Now change 25 to −1, and see what the processor makes of it.', hint: 'It fetches whatever comes next. −1 is FFFF, and no instruction looks like that.', when: (r) => !!r.fault },
      { text: 'Add three numbers.', when: (r, c) => r.halted && !r.fault && (c.code.match(/^\s*(?:\w+\s*:)?\s*(ADD)\b/gim) ?? []).length >= 2 && r.output.length > 0 && r.instructions >= 8 },
    ],
    questions: [
      ask('q1', 'choice', 'What does the program counter hold after an instruction was fetched from cell 04?', right('05', 'It moves on during the fetch, before the instruction is even carried out.'), wrong('04', 'It pointed there before the fetch.'), wrong('The result of the instruction', 'Results go into registers or memory.')),
      ask('q2', 'scenario', 'A program writes a number into a cell from which it is about to fetch an instruction. What happens?', right('The processor treats the number as an instruction', 'It cannot tell the difference. This is why most modern systems normally mark memory as either writable or executable, and not both.'), wrong('The processor notices, and skips it', 'It has no way to notice.'), wrong('The number turns into zero', 'The cell holds exactly what was written.')),
      ponder('q3', 'concept', 'Why are there registers at all, when everything could stay in memory?', 'Speed. A register answers within one clock cycle. Main memory needs hundreds of cycles in a modern computer. So values that are needed right now are kept close.'),
    ],
    see: [see('How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions', 'The same cycle, with what real processors add to it.'), see('What is a CPU?', '/learn/what-is-a-cpu', 'The parts, and why they are there.')],
  }),
  experiment<'cpu'>({
    id: 'loops-and-jumps', sim: 'cpu',
    intro: 'A processor walks through memory in a straight line. To repeat something, or to skip it, the line has to bend. Jumps do that, and flags decide whether they are taken. Every “if” and every “while” in every language ends up as this.',
    background: ['A jump puts another address into the program counter.', 'The ALU leaves notes after every calculation, called flags. Two matter here: Z, the result was zero, and N, it was negative.', 'CMP subtracts, keeps only the notes, and throws the result away.'],
    objectives: ['Follow a loop', 'Use flags to decide when to stop', 'Turn an “if” into jumps'],
    parts: ['A program that counts down', 'The jumps JMP, JZ, JNZ and JN'],
    start: { code: loop }, solution: { code: '        MOV   R0, #10\nagain:  OUT   R0\n        SUB   R0, #1\n        JNZ   again\n        HALT\n' },
    steps: [
      { text: 'Go through the program instruction by instruction. Watch the program counter when JNZ is carried out: it goes back.', when: (r) => r.history.some((h) => h.effect === 'jumped to 01') },
      { text: 'Go on until the program stops. The last time, Z is 1, and the jump is not taken.', when: (r) => r.halted && last(r) === 1 && r.flags.zero },
      { text: 'Make it count down from 10.', when: (r) => r.halted && !r.fault && r.output.length === 10 && r.output[0] === 10 && last(r) === 1 },
      { text: 'Now make it count up, from 1 to 5. Use CMP to find out when to stop.', hint: 'After ADD R0, #1 write CMP R0, #6, and jump back while they are not equal.', when: (r) => r.halted && !r.fault && r.output.join() === '1,2,3,4,5' },
    ],
    explanation: [
      'JNZ asks one question: was the last result something other than zero? If so, it writes the address of “again” into the program counter, and the next fetch happens there. If not, it does nothing, and the line goes on.',
      'The label exists only for you. The assembler replaces it with a cell number before the program starts. Look at the memory grid: the jump holds the number 01 in its last bits.',
      'A loop needs three things: a start value, a change in every round, and a test. If the change or the test is wrong, the loop never ends. A processor does not get bored. It would go on until the power is switched off.',
    ],
    simplified: 'Every jump costs the same here. In a real processor, a jump that goes the unexpected way throws away work that was started in advance, so processors guess which way each jump will go.',
    challenges: [
      { text: 'Print only the even numbers from 2 to 10.', when: (r) => r.halted && !r.fault && r.output.join() === '2,4,6,8,10' },
      { text: 'Load two different numbers from memory, and print the larger one.', hint: 'CMP R0, R1 sets N when R0 is smaller. JN then jumps to the part that prints R1.', when: (r, c) => r.halted && !r.fault && r.output.length === 1 && /JN\b/i.test(c.code) && /CMP/i.test(c.code) && [...c.code.matchAll(/DATA\s+(-?\d+)/gi)].length >= 2 && Math.max(...[...c.code.matchAll(/DATA\s+(-?\d+)/gi)].map((m) => Number(m[1]))) === last(r) },
    ],
    questions: [
      ask('q1', 'choice', 'What does CMP R0, #5 leave behind?', right('Only the flags', 'It subtracts to find out, and throws the difference away. R0 is unchanged.'), wrong('The difference, in R0', 'That is what SUB does.'), wrong('The larger of the two numbers', 'It only says how they relate.')),
      ask('q2', 'scenario', 'A program hangs, and the fan starts to roar. What is the processor probably doing?', right('Running a loop whose end is never reached, at full speed', 'It is not stuck at all. It is very busy with the same few instructions.'), wrong('Nothing, it has stopped', 'A stopped processor would stay cool.'), wrong('Waiting for the user', 'While it waits, a processor sleeps, and hardly gets warm.')),
      ponder('q3', 'practice', 'How would you write “if R0 equals 7, print R1” with jumps?', 'CMP R0, #7, then JNZ skip, then OUT R1, and then the label skip. You jump over the part when the condition does not hold, so the test is the opposite of what the sentence says.'),
    ],
    see: [see('How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions', 'Branch prediction, and what a wrong guess costs.')],
  }),
  experiment<'cpu'>({
    id: 'memory-and-pointers', sim: 'cpu',
    intro: 'How do you add up a thousand numbers without writing a thousand instructions? You let a register hold not a number, but the place where the number is. That is a pointer. It is feared by beginners, and it is nothing more than an address that can be changed.',
    background: ['LOAD R3, [20] always reads cell 20. LOAD R3, [R1] reads the cell whose number is in R1.', 'If R1 grows by one in every round, the same instruction walks through memory.', 'A list is a row of cells, one after the other.'],
    objectives: ['Tell apart an address and the value stored there', 'Walk through a list with one instruction', 'See what a wrong address does'],
    parts: ['A list of five numbers in memory', 'A program that adds them up'],
    start: { code: list }, solution: { code: list },
    steps: [
      { text: 'Go through the first round of the loop. R1 holds 12, the address of the first number, and R3 receives 4, the number itself.', when: (r) => r.registers[3] === 4 && r.registers[1] === 12 },
      { text: 'Go on to the second round. R1 has become 13, and the same LOAD now brings 8.', when: (r) => r.registers[3] === 8 && r.registers[1] === 13 },
      { text: 'Let it run to the end. The sum is 66.', when: (r) => r.halted && last(r) === 66 },
      { text: 'Add a sixth number, 34, to the end of the list, and change the program so that it is included. The sum must be 100.', when: (r) => r.halted && !r.fault && last(r) === 100 },
    ],
    explanation: [
      'The brackets make the difference. R1 is a number. [R1] is the cell with that number. In languages like C the same thing is written with a star, and in most others it hides behind the word “list”.',
      'The loop never mentions how long the list is, except in one place: the start value of R2. If that value is wrong, the program goes on reading past the end. It gets numbers, too. They just belong to something else.',
      'Reading past the end is called a buffer over-read. Writing past it is a buffer overflow, one of the oldest security holes there is: a program can then overwrite its own instructions, or the address where it should return. Many modern languages check every access, and stop instead.',
    ],
    simplified: 'One number fills one cell. In a real computer a cell is one byte, so a pointer to 32-bit numbers has to move on by four.',
    challenges: [
      { text: 'Set R2 to 7 with the original list, or higher, and see what is added up. Where do the extra numbers come from?', hint: 'Watch R3 in the extra rounds. After the list come empty cells, which hold 0, so the sum is right by luck. Go much further, and the program runs out of memory.', when: (r, c) => (r.halted || !!r.fault) && Number(c.code.match(/MOV\s+R2\s*,\s*#(\d+)/i)?.[1] ?? 0) >= 7 },
      { text: 'Find the largest number in the list.', when: (r, c) => r.halted && !r.fault && /CMP/i.test(c.code) && r.output.length === 1 && last(r) === Math.max(...[...c.code.matchAll(/DATA\s+(-?\d+)/gi)].map((m) => Number(m[1]))) },
      { text: 'Double every number in the list, in place.', hint: 'STORE R3, [R1] writes back to where you read.', when: (r) => r.halted && !r.fault && [8, 16, 30, 32, 46].every((n) => r.memory.includes(n)) },
    ],
    questions: [
      ask('q1', 'choice', 'R1 holds 20, and cell 20 holds 7. What does LOAD R0, [R1] put into R0?', right('7', 'It reads the cell that R1 points to.'), wrong('20', 'That would be MOV R0, R1.'), wrong('27', 'Nothing is added.')),
      ask('q2', 'scenario', 'A web server sometimes answers with bits of other people’s messages. What kind of mistake does this look like?', right('It reads past the end of a message in memory', 'The famous Heartbleed bug of 2014 worked just like this: a length was believed and not checked.'), wrong('It has too little memory', 'Then it would fail, and not leak.'), wrong('Its processor is too fast', 'Speed does not mix up data.')),
      ponder('q3', 'concept', 'Why can the program and the list not simply lie on top of each other?', 'They share one memory. If the list began inside the program, a STORE would overwrite instructions, and the processor would fetch numbers as if they were instructions.'),
    ],
    see: [see('What is RAM?', '/learn/what-is-ram', 'What an address means to a memory chip.')],
  }),
  experiment<'cpu'>({
    id: 'write-a-program', sim: 'cpu',
    intro: 'S16 cannot multiply. Neither could many early processors, and some small ones still cannot. What a processor lacks in hardware, a program can make up for, with time. This is your turn: the frame is there, and the middle is empty.',
    background: ['6 × 7 means: add 6 seven times.', 'A loop with a counter repeats something a fixed number of times.', 'Real compilers do this too when they translate for a chip without a multiplier.'],
    objectives: ['Plan a small program before writing it', 'Find mistakes by stepping', 'Count what a missing instruction costs'],
    parts: ['A program with a gap', 'R0 and R1 hold the two factors, R2 the result'],
    start: { code: empty }, solution: { code: multiply },
    steps: [
      { text: 'Write a loop that adds R0 to R2, and takes one away from R1, until R1 is zero. The result must be 42.', hint: 'You need three instructions: ADD, SUB and JNZ, and a label for the first of them.', when: (r) => r.halted && !r.fault && last(r) === 42 && r.instructions > 10 },
      { text: 'Test it with other numbers: change the data to 12 and 11.', when: (r) => r.halted && !r.fault && last(r) === 132 },
      { text: 'Now try 9 times 0. If your loop runs almost for ever, find out why, and repair it.', hint: 'Zero minus one is not zero. Test R1 before the first round, with CMP R1, #0 and JZ.', when: (r, c) => r.halted && !r.fault && last(r) === 0 && /DATA\s+0\b/i.test(c.code) && r.instructions < 20 },
    ],
    explanation: [
      'The loop takes three instructions for each round, so 6 × 7 needs 21 instructions and a few around them. A processor with a multiplier does it in one. That is the bargain in every chip: more transistors, or more time.',
      'The zero case is the classic trap. The loop does its work first and asks afterwards, so it always runs at least once. With 0, R1 becomes −1, and counts down through 65,535 values before it meets zero again. Programs should ask before they act whenever “not at all” is a possible answer.',
      'You have also done what a tester does: tried an ordinary case, another ordinary case, and then the edge. Most mistakes live at edges.',
    ],
    simplified: 'Results above 32,767 do not fit, and wrap around. A real multiplication gives a result twice as wide as its factors.',
    challenges: [
      { text: 'Make it faster for 3 times 50: add the larger number fewer times. The whole program should need fewer than 30 instructions.', hint: 'Swap the factors if R1 is larger than R0.', when: (r, c) => r.halted && !r.fault && last(r) === 150 && r.instructions < 30 && /a:\s*DATA\s+3\b/i.test(c.code) },
      { text: 'Write a division: how often does 5 fit into 47? Print the result and the remainder.', when: (r) => r.halted && !r.fault && r.output.slice(-2).join() === '9,2' },
      { text: 'Print the first ten Fibonacci numbers: 1, 1, 2, 3, 5 and so on.', when: (r) => r.halted && r.output.join() === '1,1,2,3,5,8,13,21,34,55' && signed(r.output[0]) === 1 },
    ],
    questions: [
      ask('q1', 'choice', 'How many times does the loop body run for 6 × 7, if R1 counts?', right('7', 'R1 starts at 7, and loses one in each round.'), wrong('6', 'That would be so if R0 were the counter.'), wrong('42', 'That is the result, not the number of rounds.')),
      ask('q2', 'scenario', 'Your program works for every number you tried. Is it correct?', right('Not certain. The cases you did not try may be the ones that fail', 'Tests can show mistakes, and cannot prove that there are none. Choose them where trouble is likely: zero, one, the largest and negative values.'), wrong('Yes, if you tried at least ten numbers', 'Ten ordinary numbers may all take the same path.'), wrong('Yes, the processor would report a mistake', 'It does exactly what it is told, right or wrong.')),
      ponder('q3', 'concept', 'What is the advantage of a processor with very few instructions?', 'It is smaller, simpler to design and test, and each instruction can be fast. The compiler combines them. This is the idea behind RISC. Processors with many instructions do more in one step, and pay for it with complexity.'),
    ],
    see: [see('Build a simple ALU', '/lab/digital-logic/simple-alu', 'Where the instructions that do exist come from.')],
  }),
]
