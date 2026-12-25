import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'timers-and-interrupts',
  intro: {
    what: 'A **timer** is a counter in hardware that ticks by itself. An [[interrupt]] is a signal that makes the processor drop what it is doing, run a short piece of code, and then carry on as if nothing had happened.',
    why: 'A small processor can do only one thing at a time, but a device has to blink, listen, measure and answer at once. Timers and interrupts create that impression, and they let the processor sleep in between.',
    problem: 'Without them, a program has to wait by counting to a large number, and ask every button again and again. While it waits it is deaf, and while it asks it wastes energy.',
    where: 'The one-second beat of a digital clock, the pulses that dim a lamp, the exact spacing of bits on a wire, the airbag that must fire within milliseconds: all of them are timers and interrupts.',
    engineer: 'This is what makes embedded programming different. Code no longer runs only from top to bottom. It can be interrupted between any two instructions, and good firmware is written with that in mind.',
  },
  simple: [
    { type: 'statement', text: 'You put a cake in the oven. You could stare at the clock for forty minutes. Or you could set a kitchen timer and read a book.' },
    'The kitchen timer counts without you. When it is done, it rings. You put a bookmark in, take out the cake, and read on from the bookmark. That is the whole idea. The timer is the **timer**. The ringing is the **interrupt**. Taking out the cake is the **handler**, a short piece of code written for this one event. The bookmark is what the processor saves, so that it can go back.',
    'The doorbell works in the same way, without a timer. Nobody opens the door every ten seconds to see whether a guest is there. You wait to be called. A button on a microcontroller can call the processor like that.',
    'There is one rule of good manners: be quick at the door. If you start a long chat, the cake burns. A handler should note what happened, and leave the long work for later.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Tick', body: 'One step of a timer. It comes from the clock of the chip, usually divided by a chosen number so that it is slower.' },
      { name: 'Compare value', body: 'A number you choose. When the counter reaches it, something happens: an interrupt, a change on a pin, or a new start from zero.' },
      { name: 'Handler', body: 'The function that runs when an interrupt arrives. It is also called an interrupt service routine.', term: 'isr' },
      { name: 'Priority', body: 'Which interrupt wins when two arrive together, and which may interrupt the other.' },
      { name: 'Latency', body: 'The time from the event to the first line of the handler. It is short, but never zero.', term: 'latency' },
      { name: 'Watchdog', body: 'A timer that restarts the chip unless the program resets it regularly. It rescues a device that hangs.', term: 'watchdog' },
    ] },
    'Do the sum once and timers lose their mystery. A chip runs at 16 million steps a second. Divide by 64, and 250,000 ticks a second remain. Count 250 of them, and exactly one thousandth of a second has passed. A counter that starts again after every 250 ticks is therefore a clock with a beat of one millisecond.',
  ],
  inside: [
    'What really happens between an event and its handler? The hardware does more than you might expect.',
    { type: 'walk', title: 'An interrupt, step by step', diagram: {
      label: 'A timer reaches its compare value and raises a request. The interrupt controller compares priorities and calls the core. The core saves its registers on the stack, looks up the handler address in the vector table, runs the handler, restores the registers and returns to the main program.',
      nodes: { timer: ['Timer', 0, 0, 'matter'], flag: ['Request flag', 1, 0, 'code'], nvic: ['Interrupt controller', 2, 0, 'logic'], core: ['Core', 2, 1, 'logic'], stack: ['Stack in RAM', 1, 2, 'connection'], vector: ['Vector table', 3, 1, 'connection'], handler: ['Handler', 2, 2, 'code'], main: ['Main program', 0, 1, 'code'] },
      links: ['timer>flag: value reached', 'flag>nvic', 'nvic>core: now', 'main<>core', 'core<>stack: save, restore', 'vector>core: address', 'core>handler: run'],
    }, steps: [
      { title: 'Something happens', body: 'The timer reaches its compare value. It sets a flag, a single bit that means “I have something”.', technical: 'The flag stays set until somebody clears it. If the same event happens twice before that, the second one is lost.', at: ['timer', 'flag'] },
      { title: 'Who is more important?', body: 'The interrupt controller checks whether this interrupt is allowed, and whether something more urgent is already running.', technical: 'On a Cortex-M this unit is called the NVIC. The STM32F411 offers 16 priority levels, and a lower number is more urgent. An AVR has no such choice: when two requests wait, their fixed order in the vector table decides.', at: ['flag', 'nvic'] },
      { title: 'The bookmark', body: 'The core finishes its current instruction and saves its place in the main program.', technical: 'A Cortex-M saves eight registers on the stack by itself, so a handler can be an ordinary C function. An AVR saves only the return address. The compiler adds the code that saves the rest.', at: ['core', 'stack', 'main'] },
      { title: 'Where to go', body: 'A table holds the address of the handler for each interrupt. The core reads it and jumps.', technical: 'The AVR datasheet gives at least 4 clock cycles from request to vector. For the Cortex-M0+ in the RP2040, the worst case is 15 cycles for the most urgent interrupt with memory that never makes it wait.', at: ['vector', 'core'] },
      { title: 'The handler', body: 'It clears the flag, notes what happened, and ends. A few microseconds, no more.', at: ['handler', 'core'] },
      { title: 'Back again', body: 'The core restores what it had saved. The main program continues, and has no idea that it was away.', technical: 'If another interrupt is waiting, a Cortex-M goes straight to it without restoring and saving in between. This is called tail-chaining.', at: ['core', 'stack', 'main'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Timers do more than ring.** Connect one to a pin, and it can switch the pin on at zero and off at the compare value, over and over. That is [[pwm|pulse-width modulation]], and it dims lamps and drives motors without any help from the processor. Turn it round, and the timer can write down the moment at which a pin changes. That is how a device measures the length of an echo.',
      '**The processor can sleep.** If all the work happens in short bursts after an interrupt, there is nothing to do in between. The clock of the processor stops, and the current falls to a small fraction. The next interrupt wakes it.',
      '**The hardware can carry things too.** A helper called [[dma]] copies data from a sensor into memory, thousands of values, and rings only when the box is full.',
      { type: 'expand', title: 'What if an interrupt comes during an interrupt?', text: 'It depends on the chip and on the priorities. On simple chips it waits its turn. On others, an urgent one may interrupt a less urgent one. In both cases nothing gets mixed up, as long as every handler is short.' },
    ),
    ...technically(
      'The rate of a timer that starts again at its compare value C, with a prescaler N:',
      { type: 'formula', tex: 'f = \\frac{f_{clk}}{N\\,(C + 1)}', inputs: [
        { symbol: 'f_clk', name: 'clock of the timer', unit: 'Hz', min: 1e6, max: 1e8, value: 1.6e7, log: true },
        { symbol: 'N', name: 'prescaler', unit: '', min: 1, max: 1024, value: 64, step: 1 },
        { symbol: 'C', name: 'compare value', unit: '', min: 1, max: 65535, value: 249, step: 1 },
      ], result: { symbol: 'f', name: 'interrupts each second', unit: 'Hz', of: (v) => v.f_clk / (v.N * (v.C + 1)) }, say: (v, f) => `One every ${f >= 1000 ? `${(1e6 / f).toFixed(f > 1e5 ? 2 : 0)} µs` : `${(1000 / f).toFixed(1)} ms`}. ${v.C > 255 ? 'This compare value needs a 16-bit counter.' : 'An 8-bit counter is enough.'}${v.f_clk / f < 200 ? ' Fewer than 200 clock cycles lie between two interrupts, so the processor would do little else.' : ''}` },
      'The + 1 is there because the counter also spends a tick at zero. Forgetting it is the most common timer mistake. Here is the millisecond beat on an ATmega328P, with sleep in between:',
      { type: 'code', language: 'c', title: 'A blink that sleeps', code: `#include <avr/interrupt.h>
#include <avr/io.h>
#include <avr/sleep.h>
#include <stdbool.h>
#include <stdint.h>

static volatile bool half_second;

ISR(TIMER0_COMPA_vect)
{
    static uint16_t ms;
    if (++ms == 500) { ms = 0; half_second = true; }
}

int main(void)
{
    DDRB |= (1 << PB5);
    TCCR0A = (1 << WGM01);               /* start again at OCR0A */
    TCCR0B = (1 << CS01) | (1 << CS00);  /* clock / 64 */
    OCR0A = 249;                         /* 250 ticks = 1 ms */
    TIMSK0 = (1 << OCIE0A);
    sei();

    for (;;) {
        sleep_mode();
        if (half_second) {
            half_second = false;
            PORTB ^= (1 << PB5);
        }
    }
}`, notes: [
        { line: 7, text: 'volatile tells the compiler that this variable changes behind its back. The handler does that.' },
        { line: 9, text: 'This macro makes the function the handler for “timer 0 reached compare value A”.' },
        { line: 12, text: 'All the work of the handler: count, and leave a note twice a second.' },
        { line: 20, text: '249, not 250, because zero counts too.' },
        { line: 22, text: 'Interrupts are off after reset. This switches them on for the whole chip.' },
        { line: 25, text: 'The processor stops here until the next interrupt, one millisecond later at most.' },
        { line: 26, text: 'The main loop does the slow part. Toggling a light is quick, but writing to a display or a network goes in the same place.' },
      ] },
      '**Compare, capture, count.** A compare channel acts when the counter reaches a value. A capture channel copies the counter at the edge of a pin, so the time is exact even if the handler starts late. In counter mode the ticks come from a pin, which counts the pulses of a flow meter or an encoder.',
      '**Latency** has three parts: the hardware needs some cycles, higher priorities may run first, and any section of code that switches interrupts off adds its full length. The last one is under your control. Keep those sections to a few instructions.',
      '**DMA** needs to know four things: from where, to where, how many, and what triggers each step. On the STM32F411 there are 16 such streams. A common pattern is a ring of two halves. An interrupt comes when the first half is full, and the processor works on it while the DMA fills the second. If the processor is too slow, old data is overwritten without a warning.',
      '**Clocks and sleep.** A chip has several clock sources: a fast oscillator for the core, and a slow one, often 32,768 Hz, that keeps running in deep sleep. The deeper the sleep, the fewer things can wake the chip, and the longer it takes to be ready. The ATmega328P has six sleep modes. In the deepest it draws about 0.1 µA, with its main clock stopped.',
    ),
    { type: 'mermaid', label: 'Two ways to notice a button. In a loop, the program asks again and again and may miss a short press. With an interrupt, the program sleeps, the press wakes it, the handler sets a flag, and the main loop does the work.', caption: 'The pattern to remember: the handler notes, the main loop works.', code: 'sequenceDiagram\n  participant B as Button\n  participant H as Handler\n  participant M as Main loop\n  M->>M: sleep\n  B->>H: edge on the pin\n  H->>H: set a flag, a few microseconds\n  H->>M: wake up\n  M->>M: do the long work\n  M->>M: sleep' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Fitness tracker', body: 'It sleeps while the motion sensor collects samples by itself. Every second or so, the full buffer wakes the processor.', to: '/how-things-work/fitness-tracker' },
      { title: 'Drone', body: 'A timer starts the control loop at a fixed rate. If the loop were sometimes late, the drone would shake.', to: '/how-things-work/drone' },
      { title: 'Smart bulb', body: 'PWM from timers mixes warm and cold white, a few thousand pulses a second, while the processor listens to the radio.', to: '/how-things-work/smart-bulb' },
      { title: 'Parking sensor', body: 'A capture channel records when the echo returns. An error of one millisecond would be 17 centimetres.', to: '/visualizations/echo-distance' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Clock source and prescaler feed a counter. Compare and capture units watch it. They raise requests at the interrupt controller, which calls the core. DMA moves data by itself, and the watchdog can reset the core.',
      nodes: { clock: ['Clock source', 0, 0, 'matter'], prescaler: ['Prescaler', 1, 0, 'code'], counter: ['Counter', 2, 0, 'logic'], capture: ['Capture unit', 0, 1, 'code'], compare: ['Compare unit', 2, 1, 'code'], nvic: ['Interrupt controller', 1, 1, 'logic'], dma: ['DMA', 0, 2, 'connection'], core: ['Core', 1, 2, 'logic'], watchdog: ['Watchdog', 2, 2, 'machines'] },
      links: ['clock>prescaler', 'prescaler>counter', 'counter>compare', 'counter>capture', 'capture>nvic', 'compare>nvic', 'nvic>core: call', 'dma>core: done', 'watchdog>core: restart'],
    }, components: [
      { id: 'clock', name: 'Clock source', purpose: 'Gives the beat.', how: 'An oscillator inside the chip, or a crystal beside it. The crystal is far more exact.', technical: 'An internal oscillator is typically off by around a percent. That is a quarter of an hour a day, and too much for a clock on the wall.', inputs: 'Power', outputs: 'Pulses', connects: 'Core, timers, serial ports', topic: 'clock-signals' },
      { id: 'prescaler', name: 'Prescaler', purpose: 'Slows the beat down.', how: 'It passes on only every 8th, 64th or 1,024th pulse, for example.', inputs: 'Fast pulses', outputs: 'Slower ticks', connects: 'Clock and counter', common: '1 to 1,024, or any 16-bit number on many chips', topic: 'counters' },
      { id: 'counter', name: 'Counter', purpose: 'Holds the time as a number.', how: 'It goes up by one with each tick and starts again at the top.', technical: 'An 8-bit counter overflows after 256 ticks, and a 16-bit one after 65,536. For longer times, count the overflows in software.', inputs: 'Ticks, or edges on a pin', outputs: 'A number', connects: 'Compare and capture units', common: '8, 16 or 32 bits', topic: 'counters' },
      { id: 'compare', name: 'Compare unit', purpose: 'Acts at an exact moment.', how: 'It watches the counter and reports when the chosen value is reached. It can also flip a pin.', inputs: 'Counter and compare value', outputs: 'An interrupt, or a pulse on a pin', connects: 'Pins, interrupt controller', topic: 'pwm' },
      { id: 'capture', name: 'Capture unit', purpose: 'Notes when something happened.', how: 'At the edge of a signal it copies the counter into a register.', technical: 'Subtract two captures to get a duration. With unsigned numbers of the same width, the result is right even if the counter has wrapped round once.', inputs: 'An edge on a pin', outputs: 'A time stamp', connects: 'Pins, interrupt controller', topic: 'timers-interrupts' },
      { id: 'nvic', name: 'Interrupt controller', purpose: 'Decides who may interrupt whom.', how: 'It collects all requests and passes on the most urgent one that is allowed.', technical: 'Give the shortest and most urgent handler the highest priority. Leave everything else on one common level, which avoids many surprises.', inputs: 'Requests from all peripherals', outputs: 'One call to the core', connects: 'Core and vector table', topic: 'interrupt-handling' },
      { id: 'dma', name: 'DMA', purpose: 'Moves data without the core.', how: 'It copies from a peripheral to memory, or the other way, one item for each trigger.', technical: 'It writes wherever you told it to, even over your own variables. Check length and address, and keep the buffer alive until it has finished.', inputs: 'Source, target, count, trigger', outputs: 'A full buffer and an interrupt', connects: 'Memory, converters, serial ports', topic: 'clocks-sleep-dma' },
      { id: 'core', name: 'Core', purpose: 'Runs the main program and the handlers.', how: 'It checks for a request after every instruction. When it is asleep, a request wakes it.', inputs: 'Calls from the controller', outputs: 'Work', connects: 'Memory and peripherals', topic: 'fetch-decode-execute' },
      { id: 'watchdog', name: 'Watchdog', purpose: 'Rescues a program that is stuck.', how: 'It counts down. The program must reset it in time, or the chip restarts.', technical: 'Reset it in one place only, in the main loop, after checking that all parts are alive. A reset inside a timer handler would go on happily while the main program hangs.', inputs: 'A regular sign of life', outputs: 'A restart', connects: 'The reset line', common: 'Milliseconds to several seconds', topic: 'timers-interrupts' },
    ] },
  ],
  system: [
    'Put together, these parts give firmware its typical shape. Timers start work at fixed times. Peripherals and DMA do the exact and boring part. Handlers note what is ready. The main loop picks up the notes and thinks. When nothing is left, the chip sleeps.',
    'A thermostat works this way. A slow timer wakes it once a minute. It starts the converter and sleeps again. The converter reports by interrupt. The main loop compares the value with the wish, switches the heater and goes to sleep. A button press can come at any moment and gets an answer at once.',
    ...technically('To see whether the plan works, set a pin high at the start of a handler and low at its end, and look at it with an oscilloscope. You see how long the handler takes, how regular it is, and how much time is left. It is the cheapest measuring method in embedded work, and one of the best.'),
    ...simply('You can watch both ways, asking and being called, in the visualization “Interrupts”. Move the moment of the button press and compare how long each one takes to notice it.'),
  ],
  security: [
    'Whatever can call the processor can also keep it busy. That is a fault to plan for, and sometimes an attack.',
    { type: 'concepts', items: [
      { name: 'Interrupt storm', body: 'A loose wire can cause thousands of edges a second. The processor then does nothing but answer the door. Count the calls, and switch a noisy input off for a while.' },
      { name: 'Hidden hang', body: 'A device that stops silently is worse than one that restarts. Use the watchdog, and record that it was needed.' },
      { name: 'Data that writes over the program’s data', body: 'A DMA transfer with the wrong length overwrites whatever lies behind the buffer. Never take the length from a received message without checking it.' },
      { name: 'Safe output on a restart', body: 'After a watchdog reset, every pin is an input again. The heater must be off in that state.' },
    ] },
  ],
  takeaways: [
    'A timer counts by itself, so the processor does not have to wait.',
    'An interrupt saves the place, runs a short handler and returns.',
    'Handlers take notes. The main loop does the work.',
    'Interrupts per second = clock ÷ (prescaler × (compare value + 1)).',
    'DMA moves data, sleep saves energy, and the watchdog restarts a program that hangs.',
  ],
  check: { questions: [
    ask('sum', 'choice', 'A timer runs at 16 MHz with a prescaler of 64. Which compare value gives an interrupt every 2 ms?',
      wrong('500', 'That would be 501 ticks, because zero counts too. The clock would be slow by 0.2%.'),
      right('499', '16,000,000 ÷ 64 = 250,000 ticks a second. In 2 ms there are 500, counted from 0 to 499.'),
      wrong('249', 'That is 250 ticks, or 1 ms. The interrupt would come twice as often as you want.')),
    ask('long', 'scenario', 'A handler for a button writes a line to a slow display, which takes 40 ms. What goes wrong?',
      right('Everything else waits, and events are lost', 'During those 40 ms other interrupts of the same or lower priority cannot run. A second event of the same kind may vanish.'),
      wrong('The display is damaged', 'It does not mind who writes to it. The timing of the rest suffers.'),
      wrong('Nothing, because interrupts are fast', 'Entering a handler is fast. What you do inside it takes as long as it takes.')),
    ask('watchdog', 'concept', 'Why is it a mistake to reset the watchdog inside a timer interrupt?',
      wrong('The watchdog cannot be reached from a handler', 'It can. That is exactly why the mistake is easy to make.'),
      right('The timer keeps running even if the main program hangs', 'The watchdog would then never notice the fault it is there to catch.'),
      wrong('It uses too much energy', 'It costs a few instructions. The problem is that the check loses its meaning.')),
    ask('capture', 'choice', 'You measure the length of a pulse to a few microseconds. Which unit fits best?',
      right('The capture unit of a timer', 'It stores the counter at the very moment of the edge, no matter when the program looks.'),
      wrong('Asking the pin in the main loop', 'The loop has other things to do, so the time of asking varies.'),
      wrong('The watchdog', 'It has no memory of edges. It only restarts the chip.')),
    ponder('plan', 'practice', 'Plan a kitchen timer with a display, two buttons and a buzzer. Which parts use a timer, which use interrupts, and what does the main loop do?', 'One timer gives a beat every millisecond. From it come the seconds, the debouncing of the buttons and the refresh of the display. A second timer makes the tone of the buzzer on a pin. The handler of the first timer only counts and sets flags. The main loop reacts to the flags: it updates the remaining time, reads the buttons, writes to the display and sleeps until the next beat. In standby, the timer stops, and a pin interrupt from a button wakes the chip.'),
  ] },
  related: [
    { label: 'Blink an LED in the lab', to: '/lab/microcontroller/blink', why: 'First with waiting, then without.' },
    { label: 'Interrupts', to: '/visualizations/interrupts', why: 'Ask all the time, or be called: the same button press, noticed in two ways.' },
    { label: 'PWM and DAC', to: '/visualizations/pwm-and-dac', why: 'The same counter, used to dim a lamp.' },
    { label: 'Project: buzzer alarm', to: '/engineering/projects/buzzer-alarm', why: 'Timers, states and a pin interrupt in one small device.' },
    { label: 'Handbook: AVR', to: '/engineering/handbook/avr', why: 'The chip in the code above, and what else it can do.' },
  ],
  references: [
    cite('atmega328', 'Interrupt response of at least four cycles, the timers, the six sleep modes and power-down current.'),
    cite('rp2040', 'Worst-case interrupt latency of the Cortex-M0+ and tail-chaining.'),
    cite('stm32f411Manual', 'Sixteen interrupt priority levels.'),
    cite('stm32f411', 'The 16 DMA streams.'),
    cite('avrInterrupt', 'How handlers are written for AVR chips.'),
  ],
} satisfies Lesson
