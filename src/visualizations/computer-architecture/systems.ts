import { define } from '../types'
import { areaOf, coherence, instructions, layout, translate, type Coherence, type Deed, type Instruction, type Isa, type Kind, type LayoutState, type Story, type Translation } from './systems-models'
import { CoherenceScene, InstructionScene, LayoutScene, TranslationScene } from './systems-scenes'

const h = (n: number, w = 4) => n.toString(16).toUpperCase().padStart(w, '0')
export const instructionExplorer = define<Instruction & { isa: Isa }>({
  id: 'instruction-explorer', size: [860, 420], Scene: InstructionScene, calm: true,
  look: 'One line of assembly, the bytes it becomes, and the fields inside those bytes. Choose one of three processors and one of seven operations.',
  together: 'The assembler looks up a pattern for the operation and puts the numbers of the registers into it. The processor does the reverse: it cuts the pattern apart again, and each field steers a different part.',
  change: ['Keep the operation and change the processor. The idea stays, and the bytes have nothing in common.', 'Compare “Add registers” with “AND”. Hardly any bits differ.', 'Look how long the instructions of x86-64 are.'],
  limits: 'Seven instructions out of hundreds or thousands. Many have further forms, with other sizes and other ways to give an address. How a processor carries them out inside is not part of the instruction set.',
  parameters: [
    { key: 'isa', name: 'Processor', type: 'choice', value: 'riscv', options: [['riscv', 'RISC-V'], ['arm64', 'ARM64'], ['x86', 'x86-64']] },
    { key: 'deed', name: 'Operation', type: 'choice', value: 'add', options: [['add', 'Add registers'], ['number', 'Add a number'], ['and', 'AND'], ['load', 'Load'], ['store', 'Store'], ['branch', 'Branch if equal'], ['call', 'Call']] },
  ],
  model: { kind: 'still', state: (p) => ({ ...instructions[p.isa as Isa][p.deed as Deed], isa: p.isa as Isa }) },
  readings: (x) => [['Length', `${x.bytes.split(' ').length} bytes`], ['Fields', String(x.pieces.length)]],
  says: (x) => `${x.asm}. ${x.does.join(' ')}`,
  components: [
    { id: 'text', name: 'Assembly', purpose: 'Say it in words.', how: 'A short name for the operation, then what it works with. Each kind of processor has its own words.', term: 'assembly', topic: 'assembly-programming' },
    { id: 'bytes', name: 'Machine code', purpose: 'What lies in memory.', how: 'RISC-V and ARM64 use four bytes for each instruction here. On x86-64 the length differs from one instruction to the next.', term: 'machine-code', topic: 'source-to-machine-code' },
    { id: 'fields', name: 'Fields', purpose: 'Tell the parts of the processor what to do.', how: 'On RISC-V, the register numbers always sit in the same places. So reading the registers can begin before it is known what the instruction does.', term: 'opcode', topic: 'instruction-sets' },
    { id: 'meaning', name: 'What the fields say', purpose: 'Read the bits like a form that was filled in.', how: 'Violet says what to do, blue and green name registers, and amber is a number inside the instruction.', topic: 'instruction-sets' },
    { id: 'does', name: 'What happens', purpose: 'The promise of the instruction set.', how: 'This much every processor of the family must do. How it does it, and what it does at the same time, is its own affair.', topic: 'fetch-decode-execute' },
  ],
  steps: [
    { title: 'A form with 32 places', text: 'RISC-V puts two inputs, one result and the kind of sum into 32 bits. Each register number takes five bits, because there are 32 registers.', set: { isa: 'riscv', deed: 'add' }, lit: ['fields', 'meaning'] },
    { title: 'The same on ARM64', text: 'Also 32 bits, also three registers, but in other places. A program for one means nothing to the other.', set: { isa: 'arm64', deed: 'add' }, lit: ['fields', 'bytes'], offer: ['isa'] },
    { title: 'Three bytes on x86-64', text: 'There is only room for two registers. The sum replaces the first one, so a program that still needs it must copy it first.', technical: 'The first byte, REX, asks for 64 bits. It was added when the instruction set grew from 32 to 64 bits, and all older programs still had to run.', set: { isa: 'x86', deed: 'add' }, lit: ['bytes', 'does'], offer: ['isa'] },
    { title: 'Reaching memory', text: 'A load gives an address as a register plus a distance. That is how a program reaches a field of a record or a place on its stack.', set: { isa: 'riscv', deed: 'load' }, lit: ['meaning', 'does'], offer: ['isa', 'deed'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'What to do' }, { tone: 'cyan', mark: 'fill', text: 'Input register' }, { tone: 'mint', mark: 'fill', text: 'Result' }, { tone: 'amber', mark: 'fill', text: 'Number' }],
})

export const memoryBytes = define<LayoutState>({
  id: 'memory-bytes', size: [860, 350], Scene: LayoutScene, calm: true,
  look: 'A few bytes of memory in a row, from address 1000 on. Colours show which bytes belong together.',
  together: 'Memory only knows bytes and addresses. That four of them are a number, or a letter, or the third item of a list, is known only by the program.',
  change: ['Change the byte order, and see which bytes move.', 'Choose the text. The byte order changes nothing there.', 'Choose the record, and count the bytes that nobody uses.'],
  limits: 'The record is laid out as compilers for C usually do it for common processors. Other languages may order the fields differently, and can be told to leave no gaps.',
  parameters: [{ key: 'kind', name: 'What lies there', type: 'choice', value: 'number', options: [['number', 'A number'], ['text', 'A text'], ['record', 'A record'], ['list', 'A list']] }, { key: 'big', name: 'Largest part first', type: 'switch', value: false }],
  model: { kind: 'still', state: (p) => layout(p.kind as Kind, p.big as boolean) },
  readings: (x) => [['Bytes', String(x.cells.length)], ['Unused', String(x.cells.filter((c) => c.gap).length)]],
  components: [
    { id: 'address', name: 'Addresses', purpose: 'Give every byte a number.', how: 'They count bytes, not numbers or letters. The next number of four bytes is four addresses further.', topic: 'ram-rom' },
    { id: 'bytes', name: 'Bytes', purpose: 'Hold the content.', how: 'Each is written here with two hexadecimal digits.', term: 'byte', topic: 'data-representation' },
    { id: 'owners', name: 'What they mean', purpose: 'Show which bytes belong together.', how: 'Only the program knows. Read with another meaning in mind, the same bytes give nonsense, or something dangerous.', security: 'If a length is wrong, a program reads on into bytes that belong to something else.', topic: 'c-memory' },
    { id: 'order', name: 'Byte order', purpose: 'Decides which end of a number comes first.', how: 'PCs, phones and most small computers put the smallest part first. Internet protocols send the largest part first.', term: 'endianness', topic: 'data-representation' },
  ],
  steps: [
    { title: 'The smallest part first', text: 'The number 0x12345678 begins with the byte 78. Strange for us, but simple for an adder, which also begins at the small end.', set: { kind: 'number', big: false }, lit: ['bytes', 'order'] },
    { title: 'The largest part first', text: 'The same number in the other order. A machine that expects one and gets the other reads 0x78563412.', set: { kind: 'number', big: true }, lit: ['order'], offer: ['big'] },
    { title: 'Letters need different amounts', text: 'In UTF-8, H takes one byte, é two and the waving hand four. So these four signs take eight bytes. The ninth is a 0 that marks the end.', set: { kind: 'text' }, lit: ['owners', 'bytes'] },
    { title: 'A record with gaps', text: 'After one byte for the grade, the points would begin at an address that cannot be divided by four. The compiler leaves three bytes empty.', technical: 'Sorting the fields by size, largest first, brings this record from 12 bytes to 8.', set: { kind: 'record' }, lit: ['owners'], offer: ['kind'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'First thing' }, { tone: 'cyan', mark: 'fill', text: 'Second' }, { tone: 'amber', mark: 'fill', text: 'Third' }, { tone: 'plain', mark: 'dash', text: 'Unused' }],
})

export const addressTranslation = define<Translation>({
  id: 'address-translation', size: [860, 390], Scene: TranslationScene,
  look: 'A small machine with addresses of 16 bits and pages of 256 bytes. An address comes in on the left. On the right is the memory that really exists.',
  together: 'The first two digits of the address say which page, and two tables say where that page lies. The last two digits are kept. The TLB remembers recent answers, so that the tables are seldom needed.',
  change: ['Try 0010, then write to it. The program’s own code may only be read.', 'Try 1234. The page exists, but it is on the drive.', 'Try 5000. Nothing belongs there.', 'Let the TLB know the page, and count the accesses to memory.'],
  limits: 'Real processors of today use pages of 4 KB and more, addresses of 48 bits, and four or five levels of tables. Their TLB holds tens to thousands of answers. The steps are the same.',
  parameters: [
    { key: 'v', name: 'Address', type: 'range', value: 0x1042, min: 0, max: 0xffff, step: 1, show: (v) => `${h(v)}, ${areaOf(v) === 'nothing' ? 'unused' : areaOf(v)}` }, { key: 'write', name: 'Write to it', type: 'switch', value: false }, { key: 'warm', name: 'The TLB knows the page', type: 'switch', value: false },
  ],
  model: { kind: 'frames', frames: (p) => translate(p.v as number, p.write as boolean, p.warm as boolean), pace: 2600 },
  readings: (x) => [['Virtual', h(x.v)], ['Physical', x.physical === undefined ? 'not known' : h(x.physical)], ['Accesses to memory', String(x.reads)]],
  components: [
    { id: 'address', name: 'Virtual address', purpose: 'What the program uses.', how: 'Every program has all addresses for itself. It never sees a physical one.', term: 'virtual-memory', topic: 'virtual-memory' },
    { id: 'tlb', name: 'TLB', purpose: 'Remembers recent translations.', how: 'It is asked first, for every single access. Because programs stay in the same few pages for a while, it nearly always knows.', term: 'tlb', fails: 'After a change to another process its answers do not apply, and the tables have to be read again. Many processors mark each answer with its process, so that they can keep it.', topic: 'virtual-memory' },
    { id: 'first', name: 'First table', purpose: 'Finds the right second table.', how: 'One entry stands for 16 pages. An empty entry needs no second table at all, and that saves a lot of memory.', term: 'page-table', topic: 'virtual-memory' },
    { id: 'second', name: 'Second table', purpose: 'Says where the page is, and what is allowed.', how: 'Each entry holds the number of a frame and a few marks: may be written, may be run, is present.', term: 'page-table', security: 'The marks make the wall between programs. Only the kernel may change them.', topic: 'memory-protection' },
    { id: 'memory', name: 'Physical memory', purpose: 'The RAM that is really there.', how: 'It is cut into frames of the size of a page. Any page can lie in any frame.', term: 'page', topic: 'ram-rom' },
    { id: 'fault', name: 'Page fault', purpose: 'Calls the kernel when something is missing or forbidden.', how: 'The kernel fetches the page, or ends the program. Afterwards the same instruction is tried again.', term: 'page-fault', topic: 'memory-management' },
  ],
  steps: [
    { title: 'Cut the address in two', text: 'The page is 10, the place in it 42. Two tables are read, and the third access gets the data.', technical: 'With four levels, as on current 64-bit processors, a miss in the TLB can cost four accesses before the data itself. Caches make most of them quick.', set: { v: 0x1042 }, frames: [0, -1] },
    { title: 'If the TLB knows the answer', text: 'No table is read. One access to memory is enough.', set: { v: 0x1042, warm: true }, frames: [0, -1], offer: ['warm'] },
    { title: 'A page that is not here', text: 'The table says that this page lies on the drive. The kernel fetches it, and the program goes on as if nothing had happened.', set: { v: 0x1234 }, frames: [2, -1] },
    { title: 'Not allowed', text: 'A program tries to change its own code. The mark in the table forbids it.', set: { v: 0x0010, write: true }, frames: [2, -1], offer: ['write', 'v'] },
  ],
  legend: [{ tone: 'violet', mark: 'line', text: 'Page number' }, { tone: 'mint', mark: 'fill', text: 'Found, and place in the page' }, { tone: 'amber', mark: 'fill', text: 'Unknown so far' }, { tone: 'rose', mark: 'fill', text: 'Fault' }],
})

export const cacheCoherence = define<Coherence>({
  id: 'cache-coherence', size: [860, 390], Scene: CoherenceScene,
  look: 'Two cores, each with a cache of its own, and the same number in memory. Every cache notes the state of its copy with one of four letters.',
  together: 'Before a core writes, all other copies have to go. Whoever has the newest value hands it over when it is asked for. So two cores never work with different values.',
  change: ['Let both cores write in turn, and count the messages.', 'Let one core work alone. After the first read the bus is quiet.', 'Two different numbers in one line: they fight as if it were one.'],
  limits: 'Two cores, one line, and the protocol MESI in its simplest form. Real processors use variants with a fifth state, and directories in place of a common bus when there are many cores.',
  parameters: [{ key: 'story', name: 'What the cores do', type: 'choice', value: 'share', options: [['share', 'Both read, one writes'], ['fight', 'Both write in turn'], ['alone', 'One core alone'], ['false', 'Two numbers in one line']] }],
  model: { kind: 'frames', frames: (p) => coherence(p.story as Story), pace: 2400 },
  readings: (x) => [['Messages on the bus', String(x.messages)], ['Core A', x.copies[0].state], ['Core B', x.copies[1].state]],
  components: [
    { id: 'a', name: 'Core A and its cache', purpose: 'Reads and writes the number.', how: 'M: only I have it, and I changed it. E: only I have it, unchanged. S: others may have it too. I: my copy is not valid.', term: 'coherence', topic: 'multicore-systems' },
    { id: 'b', name: 'Core B and its cache', purpose: 'Does the same at the same time.', how: 'It listens to the bus, so it hears when another core wants to write.', topic: 'multicore-systems' },
    { id: 'bus', name: 'Messages between the caches', purpose: 'Keep the copies in agreement.', how: '“Read” asks for the line. “Invalidate” tells all others to forget it.', fails: 'Each message takes tens of nanoseconds or more. A program whose cores fight over one line can be slower with more cores.', topic: 'bus-architecture' },
    { id: 'memory', name: 'Memory', purpose: 'Holds the line when no cache does.', how: 'It is often out of date. That is allowed, as long as the caches know who has the newest value.', topic: 'main-memory' },
  ],
  steps: [
    { title: 'Reading together', text: 'The first reader has the line for itself. When the second one asks, both note that it is shared.', set: { story: 'share' }, frames: [0, 4] },
    { title: 'One of them writes', text: 'Core A first tells the other to forget its copy. When B reads again, it gets the new value from A.', set: { story: 'share' }, frames: [5, -1] },
    { title: 'A fight', text: 'If both write in turn, the line travels to and fro. Every write waits for a message.', technical: 'This is what a shared counter does in a program with many threads. Counting separately and adding at the end avoids it.', set: { story: 'fight' }, frames: [0, -1], offer: ['story'] },
    { title: 'Neighbours by accident', text: 'Here the cores use different numbers. But both lie in the same line, and caches know nothing smaller than a line.', technical: 'This is called false sharing. Leaving 64 bytes between the two numbers, or more on some processors, repairs it.', set: { story: 'false' }, frames: [0, -1], offer: ['story'] },
  ],
  legend: [{ tone: 'amber', mark: 'fill', text: 'M, modified' }, { tone: 'violet', mark: 'fill', text: 'E, exclusive' }, { tone: 'mint', mark: 'fill', text: 'S, shared' }, { tone: 'plain', mark: 'fill', text: 'I, invalid' }],
})
