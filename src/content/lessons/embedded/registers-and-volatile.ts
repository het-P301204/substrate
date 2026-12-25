import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'registers-and-volatile',
  intro: {
    what: 'A hardware **register** is an address that is not memory. Writing to it switches something on, and reading from it asks how things are. `volatile` is the word that tells the compiler: this value can change by itself, so really look, every time.',
    why: 'All friendly functions, such as `digitalWrite`, end in a write to a register. If a library is missing, too slow or wrong, you need this level. It is also where you find out what a chip can really do.',
    problem: 'Two parts of a program can touch the same value at the same time: the main loop and an interrupt. If one is interrupted halfway, the result is nonsense. It happens once in a million times, always at the customer, and never at your desk.',
    where: 'In every driver for every chip, from the light on a kettle to the disk controller of a server. The Linux kernel does it in the same way, with other names.',
    engineer: 'This is the line between using a chip and mastering it. With registers you can read a datasheet and make it work. With volatile and atomic access you can write code that is right always, and not only nearly always.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a wall with thousands of pigeonholes. Most hold notes. A few are not pigeonholes at all, but light switches that look the same.' },
    'If you put the note “1” into an ordinary hole, it lies there until you fetch it. If you put “1” into one of the special holes, a lamp comes on somewhere in the building. And other special holes are windows: look in, and you see whether it is raining. Nobody put a note there. It is simply true right now.',
    'For the processor all of this looks the same. It writes numbers to addresses and reads numbers from addresses. That is the trick with which a program made of numbers moves real things. It is called [[mmio|memory-mapped input and output]].',
    'Now the second idea. Your assistant, the compiler, is clever and lazy. If you ask three times what is in hole 17, it looks once and tells you the same thing three times. For a note, that is fine. For the window it is a disaster: you would be told for ever that it is raining. So you put a sign on the window: **volatile**, go and look, every single time.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Register', body: 'An address that belongs to a piece of hardware. Each bit has its own meaning, which stands in the manual of the chip.' },
      { name: 'Bit mask', body: 'A number in which only the interesting bits are 1. With it you change one switch and leave the seven beside it alone.' },
      { name: 'volatile', body: 'A promise you demand from the compiler: read and write this exactly as often as I wrote it.', term: 'volatile' },
      { name: 'Shared variable', body: 'A variable that the main program and an interrupt both use.' },
      { name: 'Race condition', body: 'The result depends on who comes first. Sometimes right, sometimes wrong.', term: 'race-condition' },
      { name: 'Atomic', body: 'In one piece. Nobody can see it half done.', term: 'atomic' },
    ] },
    'Four small formulas handle single bits. Learn them once, and you can read any driver:',
    { type: 'code', language: 'c', title: 'One bit among eight', code: `#include <stdint.h>

uint8_t set_bit(uint8_t r, uint8_t n)    { return r | (uint8_t)(1u << n); }
uint8_t clear_bit(uint8_t r, uint8_t n)  { return r & (uint8_t)~(1u << n); }
uint8_t toggle_bit(uint8_t r, uint8_t n) { return r ^ (uint8_t)(1u << n); }
uint8_t test_bit(uint8_t r, uint8_t n)   { return (r >> n) & 1u; }`, notes: [
      { line: 3, text: '1u << n is a number with a single 1 at place n. OR switches that bit on and leaves the others as they are.' },
      { line: 4, text: '~ turns the mask round: all ones, with a single 0. AND lets everything through except that bit.' },
      { line: 5, text: 'XOR flips the bit: on becomes off, off becomes on.' },
      { line: 6, text: 'Move the bit to the far right, and cut off everything else. The answer is 0 or 1.' },
    ] },
  ],
  inside: [
    'Follow the switching of one light on an ATmega328P, down to the metal.',
    { type: 'walk', title: 'From a line of code to a lit pin', diagram: {
      label: 'The core reads the port register over the bus, changes one bit in its own register and writes the value back. The latch of the port drives the pin driver and the LED. An interrupt handler can write to the same port in between.',
      nodes: { code: ['PORTB |= mask', 0, 0, 'code'], core: ['Core', 1, 0, 'logic'], bus: ['Bus', 2, 0, 'connection'], port: ['Port register', 2, 1, 'logic'], driver: ['Pin driver', 2, 2, 'matter'], led: ['LED', 1, 2, 'machines'], handler: ['Interrupt handler', 1, 1, 'code'] },
      links: ['code>core', 'core<>bus: address and value', 'bus<>port', 'port>driver', 'driver>led', 'handler>port: also writes'],
    }, steps: [
      { title: 'Read', body: 'The core puts the address of the port register on the bus and gets its value: eight bits for eight pins.', technical: '`PORTB |= (1 << PB5);` means PORTB = PORTB | 0x20. So it is a reading, a change and a writing, in this order. The name for it is read-modify-write.', at: ['code', 'core', 'bus', 'port'] },
      { title: 'Change', body: 'In its own small working space, the core sets one bit. Outside, nothing has happened yet.', at: ['core'] },
      { title: 'Write', body: 'The new value goes back to the same address. The hardware behind that address stores it.', at: ['core', 'bus', 'port'] },
      { title: 'It becomes real', body: 'Each stored bit controls two transistors at a pin. The pin goes high, and the light comes on.', technical: 'For the lowest 32 I/O registers, an AVR can set or clear a single bit in one instruction, and the compiler uses it when the mask is a constant. Higher registers need all three steps.', at: ['port', 'driver', 'led'] },
      { title: 'The dangerous gap', body: 'Where all three steps are needed, an interrupt can arrive between reading and writing, and switch on another pin of the same port. The core then writes back its old copy. The other pin goes off again.', technical: 'The remedy in hardware: registers that only set or only clear bits. The STM32F411 has BSRR for this, and its manual names the reason. One write, no reading, no gap.', at: ['handler', 'port', 'core'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Why does volatile matter so much?** Because the fault it prevents is invisible in the code. This program waits for a button, and it looks right:',
      { type: 'code', language: 'c', title: 'Waits for ever, perhaps', code: `#include <stdbool.h>

bool pressed = false;        /* set by an interrupt */

void wait_for_button(void)
{
    while (!pressed) {
    }
}`, notes: [
        { line: 3, text: 'The word volatile is missing here.' },
        { line: 7, text: 'The compiler sees that nothing in the loop changes the variable. So it looks once and then turns for ever. With “volatile bool”, it looks each time.' },
      ] },
      'While you are testing, the compiler often works without its clever tricks, and the program runs. With optimisation switched on, it stops working. Many people blame the compiler. It did only what the rules allow.',
      '**And volatile is not enough.** Think of a four-digit counter in an old car, just as it turns from 1999 to 2000. If you look at the wrong moment, you read 1990 or 2999. A variable with several bytes, on a chip that reads one byte at a time, can be read half old and half new. For such values you have to stop the interrupts for a moment while you look.',
      { type: 'expand', title: 'Do I need this if I use Arduino?', text: 'For lights and buttons, no. As soon as you write your own interrupt handler, yes: mark the shared variable volatile, and if it is larger than a byte, wrap the reading in noInterrupts() and interrupts().' },
    ),
    ...technically(
      'A register is nothing more than an address with a type. Makers supply headers with structures laid over the addresses, so that `GPIOA->BSRR` works. Underneath, it is this:',
      { type: 'code', language: 'c', title: 'A register without a library', code: `#include <stdint.h>

/* STM32F411: port A begins at 0x40020000, BSRR lies at offset 0x18. */
#define GPIOA_BSRR (*(volatile uint32_t *)0x40020018u)

static inline void pin5_on(void)  { GPIOA_BSRR = 1u << 5; }
static inline void pin5_off(void) { GPIOA_BSRR = 1u << (5 + 16); }`, notes: [
        { line: 4, text: 'Read it from the inside: a number, treated as the address of a volatile 32-bit value, and then the value at that address.' },
        { line: 6, text: 'The lower 16 bits of BSRR set a pin. Zeros do nothing, so no reading is needed.' },
        { line: 7, text: 'The upper 16 bits clear a pin.' },
      ] },
      '**What volatile promises, and what it does not.** Every access happens, and volatile accesses stay in order among themselves. It does **not** make an access atomic, and it does **not** keep ordinary variables in order around it. GCC’s manual says so plainly. If you fill a buffer and then set a volatile flag “ready”, the compiler may move the filling behind the flag. A compiler barrier prevents this, and on chips with several cores or write buffers a hardware barrier is needed as well.',
      'Here is a safe hand-over of a 32-bit counter on an 8-bit AVR:',
      { type: 'code', language: 'c', title: 'Four bytes, read in one piece', code: `#include <avr/interrupt.h>
#include <avr/io.h>
#include <stdint.h>
#include <util/atomic.h>

static volatile uint32_t ticks;

ISR(TIMER0_COMPA_vect)
{
    ticks++;
}

uint32_t ticks_now(void)
{
    uint32_t copy;
    ATOMIC_BLOCK(ATOMIC_RESTORESTATE) {
        copy = ticks;
    }
    return copy;
}`, notes: [
        { line: 6, text: 'volatile, because the handler changes it.' },
        { line: 10, text: 'Here no protection is needed. On an AVR, no other interrupt runs during a handler unless you allow it.' },
        { line: 16, text: 'Interrupts are off in this block. RESTORESTATE puts them back as they were, which matters if they were off already.' },
        { line: 17, text: 'Four loads, and nobody can get in between.' },
        { line: 19, text: 'From here on you calculate with the copy. The block stays as short as possible.' },
      ] },
      'On a Cortex-M, one aligned 32-bit read is a single access, so the copy above needs no block there. But `ticks++` from two places is still a race on every chip, because it is a read, a change and a write. For that, use a critical section, or the atomic types of C11 (`stdatomic.h`), which map onto special instructions where the core has them.',
      '**The cleanest cure is not to share.** Let only the handler write and only the main loop read. Pass values through a ring buffer with one writer and one reader, or a queue if you have an RTOS. Every shared variable you avoid is a fault you never have to search for.',
      '**How long may interrupts be off?** The length of the longest critical section adds to the latency of every interrupt. A few microseconds are usually fine. Printing inside one is not. Some registers also want something done within a few cycles: to change certain settings on an ATmega328P, the second write must follow the first within four cycles, or it is ignored.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Motor control', body: 'A new pulse width with two bytes must take effect in one piece. Timers have shadow registers for this: they take over the value only at the start of the next pulse.', to: '/visualizations/motor-driver' },
      { title: 'A wheel counter', body: 'An encoder interrupt counts, and the control loop reads. Read half old and half new, a wheel seems to jump by 256 steps.', to: '/visualizations/encoder' },
      { title: 'Device drivers', body: 'Linux maps the registers of a card into its address space, and uses special functions to read and write them, for the same reasons.', to: '/learn/embedded-linux' },
      { title: 'A display that flickers', body: 'Two parts of a program use the same bus. One interrupts the other in the middle of a message. The remedy is a lock, or one owner for the bus.', to: '/engineering/projects/oled-dashboard' },
    ] },
  ],
  parts: [
    'Between your idea and the pin lie several layers. This is what each one is for.',
    { type: 'explorer', diagram: {
      label: 'Layers from application to hardware: application, device driver, hardware abstraction layer, register definitions, registers, and beside them the interrupt handler, the shared variable and the critical section.',
      nodes: { app: ['Application', 0, 0, 'machines'], driver: ['Device driver', 1, 0, 'code'], hal: ['Hardware layer', 2, 0, 'code'], defs: ['Register names', 2, 1, 'code'], regs: ['Registers', 2, 2, 'matter'], isr: ['Handler', 1, 2, 'code'], shared: ['Shared variable', 0, 2, 'connection'], critical: ['Critical section', 0, 1, 'logic'], barrier: ['Memory barrier', 1, 1, 'logic'] },
      links: ['app>driver: degrees', 'driver>hal: bytes', 'hal>defs', 'defs>regs: address', 'regs>isr: interrupt', 'isr>shared: writes', 'critical>shared: protects', 'app>critical', 'barrier>defs'],
    }, components: [
      { id: 'app', name: 'Application', purpose: 'Knows what the device is for.', how: 'It speaks of temperatures and lamps, never of bits.', inputs: 'Readings and events', outputs: 'Decisions', connects: 'Drivers', topic: 'firmware-architecture' },
      { id: 'driver', name: 'Device driver', purpose: 'Knows one part, such as a sensor.', how: 'It knows which bytes the sensor wants, and turns its answer into degrees.', inputs: 'Orders in plain units', outputs: 'Bytes to send', connects: 'Hardware layer', topic: 'device-drivers' },
      { id: 'hal', name: 'Hardware layer', purpose: 'Hides the chip.', how: 'It offers simple functions such as “send these bytes over I²C”. For another chip, only this layer is written again.', technical: 'It is called a hardware abstraction layer. Makers supply large ones. A small one of your own, with ten functions, is often enough and easy to test.', inputs: 'Simple calls', outputs: 'Register accesses', connects: 'Register names', topic: 'hardware-abstraction' },
      { id: 'defs', name: 'Register names', purpose: 'Give addresses readable names.', how: 'A header from the maker lists every register and every bit.', technical: 'CMSIS defines the form of these headers for Cortex-M chips, so they look alike for all makers.', inputs: 'The manual of the chip', outputs: 'Names such as PORTB', connects: 'Compiler and hardware layer', topic: 'embedded-c' },
      { id: 'regs', name: 'Registers', purpose: 'The switches and gauges themselves.', how: 'Flip-flops at fixed addresses, wired to the hardware.', technical: 'Some clear themselves when read, some want a 1 to clear a flag. A debugger window that reads them can therefore change what your program sees.', inputs: 'Writes over the bus', outputs: 'Effects and states', connects: 'Pins, timers, converters', topic: 'flip-flops-registers' },
      { id: 'isr', name: 'Handler', purpose: 'Reacts at once.', how: 'It reads the register, stores the result and leaves.', inputs: 'An interrupt', outputs: 'A new value and a flag', connects: 'Shared variable', topic: 'timers-interrupts' },
      { id: 'shared', name: 'Shared variable', purpose: 'Passes news from the handler to the main loop.', how: 'One side writes, the other reads.', technical: 'volatile always. Protected if it needs more than one access, or if both sides write.', inputs: 'Writes from the handler', outputs: 'Reads by the main loop', connects: 'Both worlds', topic: 'embedded-c' },
      { id: 'critical', name: 'Critical section', purpose: 'Keeps a few lines undisturbed.', how: 'Interrupts off, copy, interrupts back to what they were.', inputs: 'A short piece of code', outputs: 'A consistent value', connects: 'Shared variable', common: 'Under 10 µs', topic: 'embedded-c' },
      { id: 'barrier', name: 'Memory barrier', purpose: 'Keeps things in order.', how: 'Everything written before it is finished before anything after it begins.', technical: 'CMSIS offers __DMB and __DSB. You need them between filling a buffer and starting DMA, for example.', inputs: 'Pending writes', outputs: 'A guaranteed order', connects: 'DMA, second core', topic: 'embedded-c' },
    ] },
  ],
  system: [
    'When you bring up a new peripheral, work in the order of the manual. Switch on its clock. Set the pins. Set the mode while it is still disabled. Clear old flags. Enable interrupts. Then enable the unit itself. Most “it does nothing” problems are a missing first step: without its clock, a peripheral ignores every write, and reads as zero.',
    'Then compare. Read the registers back and check each bit against the manual. If they are right and nothing happens, the fault is in the wiring. If they are wrong, it is in your code. That cuts the problem in half within minutes.',
    ...technically('Keep registers in one or two files. If `PORTB` or `GPIOA` appears in the file that decides when to water the plants, you cannot test that decision on a computer and cannot change the chip. The rule is simple to check: search the project for register names.'),
    ...simply('A good test for your structure: could a friend read the main part of your program aloud and understand what the device does, without knowing which chip is in it?'),
  ],
  security: [
    'Registers also contain the locks of the chip. Whoever can write to them can open them.',
    { type: 'concepts', items: [
      { name: 'Settings that lock themselves', body: 'Some registers can be locked until the next restart, such as watchdog and memory protection settings. Lock them early, before any data from outside is read.' },
      { name: 'Races as weaknesses', body: 'If a value is checked first and used later, it may change in between. Copy it once, check the copy, use the copy.' },
      { name: 'Secrets in registers', body: 'Keys written into a crypto unit should be cleared after use. Better are units whose key can be used but never read.' },
      { name: 'Random faults are still faults', body: 'A crash that happens once a week will be found by someone who tries for a week. Treat rare errors as seriously as frequent ones.' },
    ] },
  ],
  takeaways: [
    'Hardware is controlled by reading and writing certain addresses.',
    'OR sets a bit, AND with an inverted mask clears it, XOR flips it.',
    'volatile makes every access happen. It does not make it atomic.',
    'A change of a register or a shared variable is read, change, write, and can be interrupted in between.',
    'Share as little as possible, copy it in one piece, and keep register names in one layer.',
  ],
  check: { questions: [
    ask('clear', 'choice', 'Which line switches off bit 3 of `REG` and leaves all others alone?',
      wrong('REG = ~(1 << 3);', 'That clears bit 3 and sets all the others to 1.'),
      right('REG &= ~(1 << 3);', 'The mask is all ones except at bit 3. AND keeps the rest as it was.'),
      wrong('REG ^= (1 << 3);', 'That flips the bit. If it was off, it is now on.')),
    ask('volatile', 'concept', 'What does volatile guarantee for a 32-bit counter on an 8-bit chip?',
      wrong('That it is read in one piece', 'The chip still needs four loads, and an interrupt can come in between.'),
      right('That it is really read each time, and nothing more', 'The compiler may not reuse an old copy. Protection against a half-changed value needs an atomic block.'),
      wrong('That the interrupt waits', 'volatile has no effect on interrupts at all.')),
    ask('works', 'scenario', 'A program works without optimisation, and hangs in a waiting loop with it. What do you check first?',
      right('Whether the variable in the loop is volatile', 'Without it, the compiler may read once and then loop for ever. Optimisation makes this visible.'),
      wrong('Whether the compiler has a bug', 'That is possible, but very rare. Almost always the program breaks a rule.'),
      wrong('Whether the clock is too fast', 'Speed can matter for timing, but it would not freeze a loop that waits for a flag.')),
    ask('port', 'choice', 'The main loop runs `OUT |= 1;` while a handler runs `OUT |= 2;` on the same register. What can happen?',
      wrong('Nothing, because they change different bits', 'They change different bits of one value, and each writes back the whole value.'),
      right('The change made by the handler can be lost', 'If it comes between the reading and the writing of the main loop, the old copy overwrites it.'),
      wrong('The chip locks up', 'Both writes are legal. One of them just disappears without a sound.')),
    ponder('handover', 'practice', 'An interrupt receives a position made of two 16-bit numbers, x and y, on an 8-bit chip. Describe how the main loop can read a pair that belongs together.', 'Mark both numbers volatile. In the main loop, switch interrupts off, copy x and y into two local variables, and restore the interrupt state. Then work with the copies only. Reading x and y in two separate blocks would be wrong: each number would be whole, but x could belong to the old position and y to the new one. An alternative without switching interrupts off: the handler raises a counter before and after each change, and the reader repeats if the counter changed or is odd.'),
  ] },
  related: [
    { label: 'Interrupts', to: '/visualizations/interrupts', why: 'See when a handler can cut into a program.' },
    { label: 'Inside a microcontroller', to: '/visualizations/microcontroller-architecture', why: 'The peripherals behind these addresses, on one bus.' },
    { label: 'What an RTOS does', to: '/learn/rtos-tasks', why: 'The same dangers between tasks, and better tools against them.' },
    { label: 'Handbook: STM32', to: '/engineering/handbook/stm32-family', why: 'The family whose BSRR register appears above.' },
  ],
  references: [
    cite('gccVolatile', 'What volatile guarantees and what it does not.'),
    cite('avrAtomic', 'Why a volatile 16-bit variable still needs an atomic block on an 8-bit chip.'),
    cite('avrFaq', 'The endless loop when volatile is missing.'),
    cite('stm32f411Manual', 'The address of port A and the purpose of the BSRR register.'),
    cite('certRaces', 'Data races and how to avoid them.'),
  ],
} satisfies Lesson
