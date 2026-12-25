import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'pointers-and-memory',
  intro: {
    what: 'Memory is a long row of numbered bytes. A [[pointer]] is a variable that holds such a number: not the thing itself, but the place where it is. With pointers, one part of a program can work on data that belongs to another part.',
    why: 'Copying is slow and wastes memory. If a function gets the address of a message, it can read or change that message wherever it lies, no matter whether it has ten bytes or ten thousand.',
    problem: 'A microcontroller may have 2 kilobytes of RAM for everything: variables, buffers and the notes the processor keeps for each function. Whoever does not know what lives where will run out of room without any warning.',
    where: 'In every driver, every message that is sent or received, every text on a display and every library you call. Hardware registers are also reached through addresses.',
    engineer: 'Most crashes and most security holes in C come from an address that was wrong by a little, or used a moment too late. Engineers who can draw the memory of their program find such faults quickly. The others search for days.',
  },
  simple: [
    { type: 'statement', text: 'A letter can contain a book. It can also contain the number of a shelf.' },
    'Imagine a street with thousands of small, equal houses, numbered from 0. In each house lives one number between 0 and 255. That street is the memory of your chip. A larger number takes two or four houses in a row.',
    'Now you want a friend to repair something in house 1,204. You could take the house apart, carry it to your friend, and carry it back. Or you write **1,204** on a piece of paper. The paper is small, and your friend goes to the right place alone. That piece of paper is a **pointer**.',
    'Two things can go wrong. The number on the paper can be wrong, and your friend repairs a stranger’s house. Or the number was right yesterday, but the house has been pulled down since and somebody else lives there now. Both happen in programs, and in both cases nobody notices at first.',
    'So handle addresses with care: know where they come from, and know how long the thing they point to will exist.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Address', body: 'The number of a byte in memory. Every variable has one.', term: 'address' },
      { name: 'Pointer', body: 'A variable that holds an address. Its type says what is found there.', term: 'pointer' },
      { name: 'Array', body: 'Values of one type in a row without gaps. Its name stands for the address of the first one.' },
      { name: 'Structure', body: 'Several values that belong together, under one name: temperature, humidity and time of one reading.', term: 'struct' },
      { name: 'Stack', body: 'Memory for functions that are running now. It grows with every call and shrinks with every return.', term: 'stack' },
      { name: 'Heap', body: 'Memory that a program borrows and gives back by hand. Many small devices do without it.', term: 'heap' },
    ] },
    'Two signs are all you need. `&` means “the address of”. `*` in front of a pointer means “what is at that address”.',
    { type: 'code', language: 'c', title: 'A function that changes two variables of somebody else', code: `#include <stdint.h>

void swap(uint8_t *a, uint8_t *b)
{
    uint8_t keep = *a;
    *a = *b;
    *b = keep;
}

void example(void)
{
    uint8_t left = 10, right = 20;
    swap(&left, &right);        /* now left is 20 and right is 10 */
}`, notes: [
      { line: 3, text: 'The star in a type means “address of a uint8_t”. The function receives two addresses, not two numbers.' },
      { line: 5, text: 'Go to the first address, read what is there, and keep it.' },
      { line: 6, text: 'Read from the second address, write to the first.' },
      { line: 13, text: '& hands over the addresses. Without it, swap would only get copies and could change nothing out here.' },
    ] },
  ],
  inside: [
    'Where does everything live? Here is the memory of a small microcontroller, and what happens in it when a function is called.',
    { type: 'walk', title: 'A call, seen from the memory', diagram: {
      label: 'Flash holds code and constants. RAM holds initialised globals, zeroed globals, an optional heap growing upwards and the stack growing downwards. The free space between heap and stack shrinks from both sides.',
      nodes: { code: ['Code in flash', 0, 0, 'connection'], consts: ['Constants in flash', 0, 1, 'connection'], data: ['Globals with a value', 1, 0, 'logic'], bss: ['Globals that start at 0', 1, 1, 'logic'], heap: ['Heap', 1, 2, 'code'], free: ['Free space', 2, 2, 'matter'], stack: ['Stack', 2, 1, 'code'], core: ['Core', 2, 0, 'machines'] },
      links: ['code>data: first values', 'core<>stack', 'heap>free: grows up', 'stack>free: grows down', 'consts>core: read directly'],
      frames: [{ name: 'RAM', from: [1, 0], to: [2, 2] }],
    }, steps: [
      { title: 'Before main', body: 'Start-up code copies the first values of your global variables from flash to RAM, and sets all others to zero.', technical: 'These areas are called .data and .bss. Constants stay in flash, in .rodata, on chips that can read flash like memory. An AVR cannot do that directly, so its constants also take up RAM unless you use PROGMEM.', at: ['code', 'data', 'bss'] },
      { title: 'A function is called', body: 'The processor puts the return address and the variables of the function on the stack. They get a place at its end.', technical: 'This place is called a stack frame. A local array of 200 bytes takes 200 bytes of stack at once, even if you use only ten of them.', at: ['core', 'stack'] },
      { title: 'It calls another', body: 'The next function gets its place below the first. The deeper the calls, the lower the end of the stack.', at: ['stack', 'free'] },
      { title: 'It returns', body: 'The place is free again. The old numbers are still lying there until somebody overwrites them.', technical: 'This is why the address of a local variable must never be returned. It points to a place that belongs to the next function call.', at: ['stack', 'core'] },
      { title: 'It gets tight', body: 'If the stack grows too far, it runs into the other variables and overwrites them. No alarm sounds.', technical: 'Small chips have no wall there. Some Cortex-M chips can guard it with a memory protection unit or a stack limit register. A simple check: fill the free space with a known pattern at the start, and see later how much of it is left.', at: ['stack', 'free', 'heap'] },
    ] },
  ],
  deep: [
    ...simply(
      '**An array and a pointer are close relatives.** `readings[3]` means: go to the start of the array and three elements further. So the first element has number 0, because it is zero steps from the start.',
      '**An array does not know its own length.** If you give an array to a function, the function receives only the address of the start. You must tell it the length as well. If you forget, or if the length is wrong, the function walks on into other variables.',
      '**A structure keeps things together.** Instead of three variables called temperature1, humidity1 and time1, you have one reading with three parts. You can pass it on, store it, or make an array of fifty readings.',
      { type: 'expand', title: 'What is a null pointer?', text: 'A pointer with the special value 0, written NULL, which means “points to nothing”. It is a polite way to say “there is no result”. Before you use a pointer that may be NULL, you have to ask. On a small chip, address 0 is often real memory, so a forgotten check does not crash. It quietly reads nonsense.' },
    ),
    ...technically(
      'Adding 1 to a pointer moves it by one **element**, not by one byte. The address of element i is:',
      { type: 'formula', tex: 'address = base + i \\cdot size', inputs: [
        { symbol: 'base', name: 'address of the first element', unit: '', min: 0, max: 2048, value: 512, step: 1 },
        { symbol: 'i', name: 'index', unit: '', min: 0, max: 100, value: 10, step: 1 },
        { symbol: 'size', name: 'bytes in one element', unit: '', min: 1, max: 32, value: 4, step: 1 },
      ], result: { symbol: 'address', name: 'address of element i', unit: '', of: (v) => v.base + v.i * v.size }, say: (v) => v.i > 7 ? `An array of 8 elements ends before this address. C would use it anyway, ${(v.i - 7) * v.size} bytes past the last valid element.` : `Inside an array of 8 elements, which takes ${8 * v.size} bytes.` },
      'So a safe function takes an address **and** a length, and checks before it writes:',
      { type: 'code', language: 'c', title: 'A buffer that cannot overflow', code: `#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

typedef struct {
    uint32_t time_s;
    int16_t  tenths;        /* degrees Celsius x 10 */
    uint8_t  humidity;      /* percent */
} reading_t;

#define SLOTS 32
static reading_t slots[SLOTS];
static size_t count;

bool store(const reading_t *r)
{
    if (r == NULL || count >= SLOTS) return false;
    slots[count++] = *r;
    return true;
}`, notes: [
        { line: 5, text: 'A structure with its own name. Units stand in the names or beside them.' },
        { line: 12, text: 'Room for 32 readings, reserved when the program is built. If it does not fit, you find out at your desk and not in the field.' },
        { line: 15, text: 'const promises that store will only read through this pointer. The compiler holds you to it.' },
        { line: 17, text: 'Two checks before anything is written: is there a reading, and is there a free slot?' },
        { line: 18, text: '*r copies the whole structure, all its parts at once.' },
      ] },
      '**Padding.** That structure has 4 + 2 + 1 = 7 bytes of content, but on a 32-bit chip `sizeof` says 8. The compiler adds a byte so that `time_s` always lies at an address divisible by four. If you order the members from large to small, little is lost. Never send a structure over a wire as it lies in memory: another chip may lay it out differently. Write the bytes one by one.',
      '**Why there is often no malloc.** Memory from the heap can be refused at any time, and after months of borrowing and returning in different sizes, it consists of many small gaps, none of which is large enough. This is called fragmentation. How long malloc takes also varies. So firmware that must run for years usually reserves everything at the start, as above. If the number changes, a pool of equal blocks does the job without gaps.',
      '**const and pointers** come in two forms. `const uint8_t *p` may move, but must not change what it points to. `uint8_t *const p` stays where it is, and may change what is there. Read such types from right to left, and they explain themselves.',
      'A few habits prevent most accidents: `sizeof(buffer)` instead of a typed number, `snprintf` instead of `sprintf`, a length next to every pointer, and no address of a local variable that outlives its function.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Received messages', body: 'A radio fills a buffer and passes on an address and a length. Whoever reads the message must respect both.', to: '/how-things-work/iot-sensor' },
      { title: 'Text on a display', body: 'A text in C is an array of characters with a 0 at the end. Every function that prints one follows an address until it finds that 0.', to: '/engineering/projects/oled-dashboard' },
      { title: 'Large computers', body: 'There, each program sees an address space of its own, and a forbidden access stops that program only. A small microcontroller has no such wall.', to: '/visualizations/virtual-memory' },
      { title: 'Ring buffers', body: 'Between a fast interrupt and a slow main loop, two indexes chase each other round an array. Serial ports nearly always work this way.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What lives in memory: constants, globals, static locals, stack frames, heap, arrays, structures and pointers that refer to any of them.',
      nodes: { pointer: ['Pointer', 1, 1, 'code'], consts: ['Constants', 0, 0, 'connection'], globals: ['Global variables', 1, 0, 'logic'], statics: ['Static locals', 2, 0, 'logic'], frame: ['Stack frame', 0, 1, 'code'], heap: ['Heap block', 2, 1, 'code'], array: ['Array', 0, 2, 'connection'], structure: ['Structure', 1, 2, 'connection'], buffer: ['Ring buffer', 2, 2, 'machines'] },
      links: ['pointer>consts', 'pointer>globals', 'pointer>statics', 'pointer>frame', 'pointer>heap', 'pointer>array', 'pointer>structure', 'pointer>buffer'],
    }, components: [
      { id: 'pointer', name: 'Pointer', purpose: 'Says where something is.', how: 'It holds an address and knows the type of what lies there.', technical: '2 bytes on an AVR, 4 on a 32-bit chip. The size of the thing it points to makes no difference.', inputs: 'An address, taken with &', outputs: 'Access to the data, with *', connects: 'Anything in memory', topic: 'c-memory' },
      { id: 'consts', name: 'Constants', purpose: 'Values that never change.', how: 'Tables and texts marked const can stay in flash and take up no RAM.', technical: 'On an AVR this needs PROGMEM and special functions to read them, because flash has its own address space.', inputs: 'Your source code', outputs: 'Values to read', connects: 'Flash', topic: 'ram-rom' },
      { id: 'globals', name: 'Global variables', purpose: 'State that lives as long as the device runs.', how: 'They have a fixed address from the beginning. Make them static, so that only one file can touch them.', inputs: 'First values from flash', outputs: 'Shared state', connects: 'Every function in the file', topic: 'c-memory' },
      { id: 'statics', name: 'Static locals', purpose: 'A private memory for one function.', how: 'Visible only inside it, but kept between calls.', technical: 'They make a function harder to test and unsafe to call from two tasks at once.', inputs: 'One first value', outputs: 'A remembered value', connects: 'One function', topic: 'c-language' },
      { id: 'frame', name: 'Stack frame', purpose: 'Working space for one call.', how: 'It appears when the function is called and is gone when it returns.', technical: 'Recursion multiplies it, and large local arrays blow it up. The compiler option -fstack-usage lists the size for each function.', inputs: 'Arguments and return address', outputs: 'Room for local variables', connects: 'The function that called', common: '10 to 200 bytes', topic: 'c-memory' },
      { id: 'heap', name: 'Heap block', purpose: 'Memory for things whose number is not known in advance.', how: 'malloc borrows it, free returns it.', technical: 'Forgetting to return it is a leak. Returning it twice, or using it afterwards, corrupts the heap.', inputs: 'A size', outputs: 'An address, or NULL', connects: 'Whoever keeps the address', topic: 'memory-management' },
      { id: 'array', name: 'Array', purpose: 'Many values of one type.', how: 'They lie side by side, so the address of each can be calculated.', inputs: 'An index', outputs: 'One element', connects: 'Loops', topic: 'c-memory' },
      { id: 'structure', name: 'Structure', purpose: 'Things that belong together.', how: 'A dot reaches a member. With a pointer it is an arrow: `r->tenths`.', inputs: 'Members of any type', outputs: 'One unit to pass on', connects: 'Arrays and functions', topic: 'c-memory' },
      { id: 'buffer', name: 'Ring buffer', purpose: 'Joins a fast source and a slow reader.', how: 'One index writes, the other reads. At the end of the array both start again at 0.', technical: 'Decide what happens when it is full: refuse the new value, or overwrite the oldest one. Count how often that occurs.', inputs: 'Values from an interrupt', outputs: 'The same values, later', connects: 'Handler and main loop', common: '16 to 1,024 elements', topic: 'uart' },
    ] },
  ],
  system: [
    'Before you write a program for a small chip, make a memory plan. List every buffer with its size. Add the library’s needs, and the stack for the deepest chain of calls, plus the deepest interrupt on top. Then leave a reserve of at least a quarter.',
    'For an Arduino Uno with its 2 kilobytes, a display driver with a buffer of 1,024 bytes already takes half. Add a serial buffer, some texts and a stack, and the device begins to restart at random. It looks like a broken power supply. It is arithmetic.',
    ...technically('The linker tells you the fixed part: `size firmware.elf` prints text, data and bss. RAM at the start is data + bss, and flash is text + data, because the first values of the variables have to be stored too. The stack is not in that list, so you have to estimate or measure it.'),
    ...simply('Texts are the hidden cost on an Uno. Every message that you print lies in RAM. The Arduino library offers `F("text")`, which leaves it in flash.'),
  ],
  security: [
    'An attacker who can write past the end of a buffer can often replace the return address on the stack. When the function returns, the processor jumps to a place the attacker has chosen. This is called a buffer overflow.',
    { type: 'concepts', items: [
      { name: 'Trust no length', body: 'If a message says “I have 200 bytes”, compare that with the size of your buffer and with the number of bytes that really arrived.' },
      { name: 'Use after free', body: 'A pointer to memory that has been returned can point to somebody else’s data by now. Set pointers to NULL when you give the memory back.' },
      { name: 'Old secrets', body: 'Passwords and keys stay in RAM after use. Overwrite them, with a function that the compiler may not remove.' },
      { name: 'Walls in hardware', body: 'A memory protection unit can forbid writing to code and running code from data. If your chip has one, switch it on.' },
    ] },
    ...technically('Compilers help too: `-fstack-protector` puts a secret value before the return address and checks it at the end of the function, and `-Warray-bounds` finds some mistakes already while building. Run the parts that parse messages on your computer with an address checker, and feed them random data. That finds what reading does not.'),
  ],
  takeaways: [
    'A pointer holds an address. & takes the address, and * goes there.',
    'Arrays do not know their length, so pass it along and check it.',
    'Globals live for ever, stack variables until the function returns, and heap memory until you give it back.',
    'Firmware for years of use reserves its memory at build time.',
    'Never let the address of a local variable outlive its function.',
  ],
  check: { questions: [
    ask('last', 'choice', 'An array is declared as `uint8_t b[16]`. Which access is wrong?',
      wrong('b[0]', 'That is the first element.'),
      wrong('b[15]', 'That is the last of the 16 elements.'),
      right('b[16]', 'The elements are numbered 0 to 15. This one lies just behind the array and belongs to something else.')),
    ask('local', 'scenario', 'A function builds a text in a local array and returns its address. Often the text is right, and sometimes it is garbage. Why?',
      right('The array is gone when the function returns', 'Its place on the stack is free for the next call. Until then the old text happens to be still there.'),
      wrong('Texts cannot be returned in C', 'A function can return an address. It just has to point to something that still exists.'),
      wrong('The array was too small', 'Then it would fail at the same length each time, not at random moments.')),
    ask('step', 'choice', '`uint32_t *p` holds the address 100. What does it hold after `p++`?',
      wrong('101', 'That would be the middle of the first number.'),
      right('104', 'The pointer moves by one element, and a uint32_t has 4 bytes.'),
      wrong('132', 'A uint32_t has 32 bits, which is 4 bytes.')),
    ask('heap', 'concept', 'Why do many firmware teams forbid malloc after start-up?',
      wrong('Small chips do not support it', 'Most do. It usually works, at first.'),
      right('It can fail after months, when free memory has broken into small pieces', 'Memory reserved in advance is either there from the first second, or the build fails on your desk.'),
      wrong('It stores data in flash and wears it out', 'The heap is in RAM, which does not wear out.')),
    ponder('plan', 'practice', 'Your device stores one reading a minute: time, temperature and humidity in 8 bytes. It must survive six hours without a network. How much memory do you need, and does it fit into the 2 KB of an Arduino Uno?', 'Six hours are 360 minutes, and 360 × 8 = 2,880 bytes. That does not fit into 2,048 bytes, and the stack and everything else need room as well. Options: store one reading every five minutes (576 bytes), store differences of one byte and not full values, keep the data in EEPROM or an external memory chip, or choose a chip with more RAM.'),
  ] },
  related: [
    { label: 'Walk through memory in the lab', to: '/lab/computer-architecture/memory-and-pointers', why: 'Follow addresses step by step on a small processor.' },
    { label: 'How a bit is stored', to: '/visualizations/memory-cells', why: 'What RAM and flash are, one level further down.' },
    { label: 'Registers and shared data', to: '/learn/registers-and-volatile', why: 'Some addresses are not memory at all, but switches.' },
    { label: 'Project: environmental monitoring', to: '/engineering/projects/environment-station', why: 'A buffer that keeps readings through an outage.' },
  ],
  references: [
    cite('atmega328', 'The 2 KB of SRAM and separate flash address space of the ATmega328P.'),
    cite('avrFaq', 'Why constants take up RAM on an AVR, and other memory questions.'),
    cite('linker', 'The sections .text, .data and .bss, and where the linker puts them.'),
  ],
} satisfies Lesson
