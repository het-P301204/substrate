import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

export default {
  id: 'toy-cpu',
  objective: 'Write an emulator that runs real RISC-V machine code, and understand every bit it takes apart.',
  prerequisites: [need('Instruction sets', '/learn/instruction-set-architecture'), need('How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions'), need('Negative numbers', '/learn/negative-numbers'), need('Drawing: from assembly to machine code', '/visualizations/instruction-explorer')],
  setup: ['Python 3, and nothing else.', 'The assembly bench in this app, which shows the machine code of anything you write. That gives you test programs without installing an assembler.'],
  steps: [
    { title: 'Take one instruction apart', text: 'Every instruction has 32 bits. The lowest seven say which family it belongs to. The registers always stand in the same places, so a processor can fetch their values before it even knows what to do with them.', output: `0x00a00293   addi x5, x0, 10

0000 0000 1010   00000   000   00101   0010011
constant 10      rs1 x0  add   rd x5   opcode: calculate with a constant` },
    { title: 'Write the processor', text: 'The whole machine is one class: memory, 32 registers, and a program counter. `step` is the loop that every processor runs: fetch, decode, execute, write back.', code: source('toy_cpu.py', `"""A toy RISC-V processor: the 32-bit base instructions, without fences and control registers."""
import sys


def signed(x, bits=32):
    """The lowest bits of x, read as a number that can be negative."""
    x &= (1 << bits) - 1
    return x - (1 << bits) if x >> (bits - 1) else x


class Cpu:
    def __init__(self, image, size=4096):
        self.memory = bytearray(size)
        self.memory[:len(image)] = image
        self.x = [0] * 32
        self.x[2] = size                       # sp: the stack grows down from the end
        self.pc = 0
        self.running, self.steps, self.output = True, 0, ""

    def load(self, address, size, sign=False):
        if address + size > len(self.memory):
            raise MemoryError(f"no memory at {address:#x}, pc = {self.pc:#x}")
        return int.from_bytes(self.memory[address:address + size], "little", signed=sign)

    def store(self, address, size, value):
        self.load(address, size)               # the same check
        self.memory[address:address + size] = (value & (1 << 8 * size) - 1).to_bytes(size, "little")

    def step(self):
        i = self.load(self.pc, 4)                                  # fetch
        opcode, rd, f3, f7 = i & 0x7F, i >> 7 & 31, i >> 12 & 7, i >> 25   # decode
        a, b = self.x[i >> 15 & 31], self.x[i >> 20 & 31]
        imm = signed(i >> 20, 12)
        result, following = None, self.pc + 4

        if opcode == 0x37:                                         # lui
            result = i & 0xFFFFF000
        elif opcode == 0x17:                                       # auipc
            result = self.pc + (i & 0xFFFFF000)
        elif opcode == 0x6F:                                       # jal
            jump = i >> 31 << 20 | i & 0xFF000 | (i >> 20 & 1) << 11 | (i >> 21 & 0x3FF) << 1
            result, following = following, self.pc + signed(jump, 21)
        elif opcode == 0x67:                                       # jalr
            result, following = following, a + imm & ~1
        elif opcode == 0x63:                                       # branches
            jump = i >> 31 << 12 | (i >> 7 & 1) << 11 | (i >> 25 & 63) << 5 | (i >> 8 & 15) << 1
            less = a < b if f3 & 2 else signed(a) < signed(b)
            if (less if f3 & 4 else a == b) != bool(f3 & 1):
                following = self.pc + signed(jump, 13)
        elif opcode == 0x03:                                       # lb lh lw lbu lhu
            result = self.load(a + imm & 0xFFFFFFFF, 1 << (f3 & 3), sign=f3 < 4)
        elif opcode == 0x23:                                       # sb sh sw
            self.store(a + signed(f7 << 5 | rd, 12) & 0xFFFFFFFF, 1 << f3, b)
        elif opcode in (0x13, 0x33) and (f7 in (0, 32) or opcode == 0x13):
            other = b if opcode == 0x33 else imm & 0xFFFFFFFF
            turn = other & 31
            if f3 == 0:                                            # add, addi, sub
                result = a - b if opcode == 0x33 and f7 == 32 else a + other
            elif f3 == 5:                                          # srl, sra and with a constant
                result = (signed(a) if f7 == 32 else a) >> turn
            else:
                result = {1: a << turn, 2: signed(a) < signed(other), 3: a < other,
                          4: a ^ other, 6: a | other, 7: a & other}[f3]
        elif i == 0x73:                                            # ecall
            self.system_call()
        else:
            raise ValueError(f"unknown instruction {i:08x} at {self.pc:#x}")

        if result is not None and rd:                              # write back. x0 stays 0
            self.x[rd] = int(result) & 0xFFFFFFFF
        self.pc = following & 0xFFFFFFFF
        self.steps += 1

    def system_call(self):
        number, a0, a1, a2 = self.x[17], *self.x[10:13]
        if number == 1:
            self.output += str(signed(a0))
        elif number == 11:
            self.output += chr(a0 & 127)
        elif number == 64:
            self.output += self.memory[a1:a1 + a2].decode("utf8", "replace")
        elif number == 93:
            self.running = False
        else:
            raise ValueError(f"unknown system call {number}")

    def run(self, limit=100_000):
        while self.running and self.steps < limit:
            self.step()
        return self.output


if __name__ == "__main__":
    words = [int(w, 16) for w in open(sys.argv[1]).read().split()]
    cpu = Cpu(b"".join(w.to_bytes(4, "little") for w in words))
    print(cpu.run())
    print(f"{cpu.steps} instructions, stopped at {cpu.pc:#x}")`, [
      ['return x - (1 << bits)', 'Two’s complement. If the highest bit is set, the pattern stands for a negative number.'],
      ['self.x[2] = size', 'Register 2 is the stack pointer. By agreement it starts at the end of memory.'],
      ['i = self.load(self.pc, 4)', 'Fetch. Instructions and data lie in the same memory.'],
      ['opcode, rd, f3, f7 =', 'Decode. Shifting moves a field to the right end, and `&` cuts off the rest.'],
      ['elif opcode == 0x6F', 'The bits of a jump distance are mixed up. In hardware this saves wires, because most bits stay in the same place in all formats.'],
      ['if (less if f3 & 4', 'Six branches in two lines: the lowest bit of f3 turns the answer round.'],
      ['elif opcode in (0x13, 0x33)', 'With a constant, or with a second register. The sum is the same.'],
      ['elif i == 0x73', 'The program asks its environment for something. Here that is Python.'],
      ['if result is not None and rd', 'Register 0 is always zero. Writing to it is allowed, and has no effect.'],
    ]) },
    { title: 'Give it a program', text: 'This one adds the numbers from 1 to 10. On the left the machine code, on the right what it was written as. Save the left column as `sum.hex`.', code: source('sum.hex, with its meaning beside it', `00000513    li    a0, 0
00a00293    li    t0, 10
00550533    add   a0, a0, t0      again:
fff28293    addi  t0, t0, -1
fe029ce3    bnez  t0, again
00100893    li    a7, 1
00000073    ecall
05d00893    li    a7, 93
00000073    ecall`, [['00550533', 'Take it apart with the picture from the first step: rs2 is x5, rs1 is x10, rd is x10.'], ['fe029ce3', 'A branch back by 8 bytes. The distance is negative, so its highest bits are all 1.']], 'asm') },
    { title: 'Run it', text: 'Start it with the file that has only the left column.', output: `$ python toy_cpu.py sum.hex
55
36 instructions, stopped at 0x24` },
    { title: 'Compare with the bench', text: 'Write a program in the assembly bench, copy its machine code, and run it here. If the two disagree, one of them is wrong. Finding out which one is the best exercise of this project.' },
    { title: 'Look inside', text: 'Print the program counter and the registers after each step. You have now built a debugger as well.', code: source('Step by step', `cpu = Cpu(image)
while cpu.running:
    before = cpu.pc
    cpu.step()
    print(f"{before:04x}  a0={cpu.x[10]:4}  t0={cpu.x[5]:4}")`, [['before = cpu.pc', 'Keep it before the step, because the step changes it.']]) },
  ],
  explanation: ['An emulator is an interpreter for machine code. Nothing in it is electrical: the registers are a list, and the arithmetic unit is Python’s own. Yet the program cannot tell the difference, because an instruction set only promises **what** happens, and not how.', 'The mask `& 0xFFFFFFFF` appears again and again. Python’s numbers can grow without end, and registers cannot. Forgetting one mask gives results that are right most of the time, which is the worst kind of wrong.', '36 instructions for a sum of ten numbers: two at the start, three for each round, four at the end. A formula would need three or four, and no loop.'],
  tests: [test('Run the sum.', '55, after 36 instructions.'), test('Run the program from the project “A first assembly program”.', '23, after 37 instructions. Put its data at address 0x800.'), test('Load a byte with the value 0xFF, once with `lb` and once with `lbu`.', '−1 and 255.'), test('Let a program jump to an address beyond the memory.', 'A `MemoryError` that names the address and the program counter.'), test('Give it the word 00000000.', '“unknown instruction”. RISC-V reserves it on purpose, so that running into empty memory is noticed.')],
  result: 'An emulator of about 100 lines that runs the base instruction set RV32I.',
  real: ['Real emulators translate whole blocks into machine code of the host and keep them. That is hundreds of times faster than taking each instruction apart again.', 'To start an operating system, you would also need privilege levels, page tables, interrupts, a timer and a serial port.', 'It knows nothing of time. A real processor has pipelines and caches, and those decide how fast it is.'],
  checked: 'Run with Python 3.12. Test programs were assembled with the LLVM assembler: the sum, the largest number in a list, and one that checks 25 results of loads, stores, shifts, comparisons, logic, jumps and calls. All passed.',
  improvements: ['Add multiplication and division, the extension M: opcode 0x33 with f7 = 1. Mind the division by zero, for which the specification gives an answer.', 'Write the opposite direction: a disassembler that turns words back into text.', 'Count how often each instruction is used, and guess which ones a real design should make fast.', 'Add a pipeline that only counts cycles, with one lost cycle after each load that is used at once.'],
  references: [cite('rv32i', 'What each instruction does.'), cite('riscvEncoding', 'The table of all bit patterns.'), cite('riscvCalls', 'Which register is for what.')],
} satisfies SystemProject
