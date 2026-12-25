import { systemScene, type SystemState } from '../diagrams/SystemScene'
import { define, type SystemPlan } from '../types'
import { arbitrate, BITS, build, calibrate, DEADLINE, race, schedule, SPAN, type Arbitration, type Calibration, type Mistake, type Race, type Scenario, type Schedule } from './engineering-models'
import { ArbitrationScene, CalibrationScene, RaceScene, ScheduleScene } from './engineering-scenes'

export const rtosScheduler = define<Schedule & { t: number }>({
  id: 'rtos-scheduler', size: [860, 400], Scene: ScheduleScene,
  look: 'Sixty milliseconds in the life of a processor that three tasks share. Each task has a row. Below them you see who holds a lock.',
  together: 'The scheduler always runs the most important task that is able to run. When something more urgent wakes up, the one that is running is interrupted at once, and goes on later.',
  change: ['Let the urgent task wait for a lock that the least important one holds.', 'Switch on priority inheritance, and compare how long it waits.', 'Let the urgent task work for too long, and see who starves.'],
  limits: 'One core, whole milliseconds, and no cost for switching. A real switch takes some microseconds. The tasks and their times are made up.',
  parameters: [{ key: 'scenario', name: 'What happens', type: 'choice', value: 'normal', options: [['normal', 'A normal day'], ['inversion', 'A lock in the way'], ['inherit', 'The lock, with inheritance'], ['greedy', 'A greedy task']] }],
  model: { kind: 'clock', state: (p, t) => ({ ...schedule(p.scenario as Scenario), t: Math.min(t, SPAN - 0.01) }), length: SPAN, rate: 7, step: 1, show: (t) => `${Math.floor(t)} ms` },
  readings: (x) => [['Sampler needs at most', `${x.worst} ms`], ['Allowed', `${DEADLINE} ms`], ['Processor busy', `${Math.round(x.load * 100)}%`]],
  says: (x) => (x.late ? `At its worst, the urgent task is finished ${x.worst} ms after it was called. That is too late.` : `Even at its worst, the urgent task is finished after ${x.worst} ms. It is always in time.`),
  legend: [{ tone: 'mint', mark: 'fill', text: 'Running' }, { tone: 'amber', mark: 'fill', text: 'Ready, but must wait' }, { tone: 'rose', mark: 'line', text: 'Waiting for the lock' }, { tone: 'violet', mark: 'fill', text: 'Holds the lock' }],
  components: [
    { id: 'high', name: 'Sampler, the urgent task', purpose: 'Reads a sensor at fixed times.', how: 'Short, frequent and with the highest priority. A late sample is a wrong sample.', term: 'task', topic: 'rtos', now: (x) => `At worst ${x.worst} ms` },
    { id: 'mid', name: 'Protocol', purpose: 'Handles messages.', how: 'It may be interrupted by the sampler at any time, and does not notice.', topic: 'rtos' },
    { id: 'low', name: 'Logger', purpose: 'Writes a record whenever there is time.', how: 'It gets what is left over. In a healthy system that is most of the time.', topic: 'rtos' },
    { id: 'lock', name: 'Lock', purpose: 'Lets only one task at a time use something they share.', how: 'A mutex. Whoever finds it taken must wait, however important it is.', fails: 'If two tasks each hold one lock and wait for the other’s, both wait for ever.', term: 'mutex', topic: 'rtos' },
    { id: 'cpu', name: 'Processor', purpose: 'Can do one thing at a time.', how: 'At every switch it saves the registers of one task and loads those of the next.', term: 'rtos', topic: 'rtos' },
  ],
  steps: [
    { title: 'The most urgent one runs', text: 'The logger works in the background. Whenever the sampler wakes up, it takes over at once.', technical: 'This is called pre-emptive scheduling with fixed priorities.', lit: ['high', 'low', 'cpu'] },
    { title: 'A lock in the way', text: 'The logger holds a lock. The sampler needs it and waits. Now the protocol task wakes up, pushes the logger aside, and so holds up the sampler, which is far more important.', technical: 'This is priority inversion. In 1997 it made the computer of a Mars lander restart again and again.', set: { scenario: 'inversion' }, lit: ['high', 'mid', 'lock'] },
    { title: 'Lend it the priority', text: 'With inheritance, the logger runs with the priority of the sampler for as long as the sampler waits for it. The protocol task cannot push in.', set: { scenario: 'inherit' }, lit: ['high', 'low', 'lock'], offer: ['scenario'] },
    { title: 'Too greedy', text: 'The urgent task suddenly works for 18 ms. Everybody else stands still, and its own next samples come late too. A high priority is a promise to be brief.', set: { scenario: 'greedy' }, lit: ['high', 'mid', 'low'], offer: ['scenario'] },
  ],
})

export const raceCondition = define<Race>({
  id: 'race-condition', size: [850, 350], Scene: RaceScene,
  look: 'A counter in memory, and two pieces of code that both add one to it: the main program, and an interrupt handler that can break in at any moment.',
  together: 'Adding one takes three instructions: load, add, store. Between them the number exists twice, in memory and in a register. If the handler changes the one in memory, the main program does not know, and overwrites it.',
  change: ['Choose the moment at which the interrupt arrives. Two of the four lose a count.', 'Switch interrupts off around the three instructions. Then every moment is safe.'],
  limits: 'A processor that needs three instructions for this. Some can do it in one, and there it cannot happen on a single core. The real chance of hitting the gap is tiny, which is what makes such faults so hard to find.',
  parameters: [{ key: 'moment', name: 'Interrupt arrives', type: 'choice', value: '1', options: [['0', 'Before'], ['1', 'After load'], ['2', 'After add'], ['3', 'After store']] }, { key: 'guard', name: 'Hold interrupts back', type: 'switch', value: false }],
  model: { kind: 'frames', pace: 2300, frames: (p) => race(Number(p.moment), p.guard as boolean) },
  readings: (x) => [['In memory', String(x.memory)], ['Should become', '7']],
  legend: [{ tone: 'cyan', mark: 'fill', text: 'Main program' }, { tone: 'violet', mark: 'fill', text: 'Interrupt handler' }, { tone: 'rose', mark: 'fill', text: 'Wrong result' }],
  components: [
    { id: 'main', name: 'Main program', purpose: 'Counts something, with one line of C.', how: 'One line is not one step. The processor can be interrupted between any two instructions.', term: 'atomic', topic: 'embedded-c', now: (x) => (x.mine === null ? 'Its register is empty' : `Its register holds ${x.mine}`) },
    { id: 'isr', name: 'Interrupt handler', purpose: 'Counts too, when something happens outside.', how: 'It runs to its end, then the main program goes on. The registers are saved and put back, so the old copy comes back too.', term: 'isr', topic: 'timers-interrupts', now: (x) => (x.isr < 0 ? 'Not running' : 'Running now') },
    { id: 'memory', name: 'Counter in memory', purpose: 'The number that both share.', how: 'It should be declared volatile, so that the compiler really reads it each time. But volatile does not prevent this fault.', term: 'volatile', topic: 'embedded-c', now: (x) => `Holds ${x.memory}` },
    { id: 'guard', name: 'Interrupt lock', purpose: 'Makes the three steps one.', how: 'Interrupts that arrive meanwhile are remembered and served right afterwards. Keep such a section as short as possible.', term: 'race-condition', topic: 'embedded-c', now: (x) => (x.masked ? 'On' : 'Off') },
  ],
  steps: [
    { title: 'Bad luck', text: 'The interrupt arrives just after the main program has loaded the number. Watch what happens to the count of the handler.', frames: [0, -1] },
    { title: 'Good luck', text: 'The same program, with the interrupt a moment earlier. All is well. That is why tests rarely find this.', set: { moment: '0' }, frames: [0, -1], offer: ['moment'] },
    { title: 'No luck needed', text: 'Interrupts are held back for three instructions. Now the moment no longer matters.', set: { guard: true }, frames: [0, -1], offer: ['moment', 'guard'] },
  ],
})

const pipeline: SystemPlan = {
  groups: [{ name: 'On your computer', box: [10, 12, 600, 366] }, { name: 'The chip', box: [630, 12, 220, 366] }],
  nodes: [
    { id: 'main', name: 'main.c', at: [84, 96], size: [116, 58], tone: 'violet' }, { id: 'led', name: 'led.c', at: [84, 206], size: [116, 58], tone: 'violet' }, { id: 'compiler', name: 'Compiler', at: [258, 150], size: [136, 66], tone: 'cyan' }, { id: 'objects', name: 'Object files', at: [452, 150], size: [138, 66], tone: 'cyan' },
    { id: 'linker', name: 'Linker', at: [452, 296], size: [168, 66], tone: 'cyan' }, { id: 'script', name: 'Linker script', at: [258, 262], size: [136, 54] }, { id: 'elf', name: 'ELF file', at: [258, 338], size: [136, 56], tone: 'mint' }, { id: 'hex', name: 'HEX or BIN', at: [84, 338], size: [116, 56], tone: 'mint' },
    { id: 'flash', name: 'Flash', at: [740, 250], size: [150, 66], tone: 'cyan' }, { id: 'light', name: 'Light', at: [740, 110], size: [150, 66], tone: 'amber' },
  ],
  connections: [{ from: 'main', to: 'compiler', path: 'M142 96L166 96L166 138L190 138' }, { from: 'led', to: 'compiler', path: 'M142 206L166 206L166 162L190 162' }, { from: 'compiler', to: 'objects' }, { from: 'objects', to: 'linker' }, { from: 'script', to: 'linker', path: 'M326 262L346 262L346 284L368 284' }, { from: 'linker', to: 'elf', path: 'M368 310L346 310L346 338L326 338' }, { from: 'elf', to: 'hex' }, { from: 'hex', to: 'flash', path: 'M84 366L84 372L740 372L740 283', mark: [420, 372] }, { from: 'flash', to: 'light' }],
}
export const buildPipeline = define<SystemState>({
  id: 'build-pipeline', size: [860, 390], Scene: systemScene(pipeline),
  look: 'The way of a small program from two text files to a blinking light, with every tool that touches it.',
  together: 'The compiler translates each file alone. The linker joins the pieces and gives everything an address. A last tool takes out the bare bytes, and a programmer writes them into the chip.',
  change: ['Make a mistake, and see which tool finds it.', 'One of the mistakes is found by nobody, until the light stays dark.'],
  limits: 'The assembler, which sits between compiler and object file, is not shown as a box of its own. Sizes and addresses are examples. A bootloader would be a second program in the same flash.',
  parameters: [{ key: 'mistake', name: 'Mistake', type: 'choice', value: 'none', options: [['none', 'None'], ['typo', 'A typing error'], ['missing', 'A file forgotten'], ['large', 'Too large'], ['volatile', 'volatile forgotten']] }],
  model: { kind: 'frames', pace: 3000, frames: (p) => build(p.mistake as Mistake) },
  legend: [{ tone: 'cyan', mark: 'dot', text: 'Files on their way' }, { tone: 'violet', mark: 'dot', text: 'Instructions for a tool' }, { tone: 'mint', mark: 'dot', text: 'It runs' }],
  components: [
    { id: 'main', name: 'main.c', purpose: 'Decides what happens when.', how: 'It includes the header of led.c, which says only that a function “led_on” exists.', topic: 'c-language' },
    { id: 'led', name: 'led.c', purpose: 'Knows the hardware.', how: 'It contains the function itself. Another board gets another version of this file, and main.c stays the same.', topic: 'embedded-c' },
    { id: 'compiler', name: 'Compiler', purpose: 'Turns C into instructions.', how: 'It runs on your computer, but makes code for another processor. That is why it is called a cross compiler.', term: 'compiler', topic: 'firmware-development', fails: 'It trusts you. What the language allows, it accepts, even if it makes no sense.' },
    { id: 'objects', name: 'Object files', purpose: 'Translated pieces with open ends.', how: 'Each has a list of names that it offers, and one of names that it still needs.', topic: 'firmware-development' },
    { id: 'linker', name: 'Linker', purpose: 'Makes one program out of many pieces.', how: 'It fills in the open addresses, and drops functions that nobody calls if it is told to.', term: 'linker', topic: 'firmware-development' },
    { id: 'script', name: 'Linker script', purpose: 'Describes the memory of the chip.', how: 'Where flash and RAM begin, how large they are, and what goes where. It usually comes with the chip.', topic: 'firmware-development' },
    { id: 'elf', name: 'ELF file', purpose: 'The complete result.', how: 'Program, start values, names and line numbers. The debugger reads this file, and the chip never sees it.', term: 'elf', topic: 'hardware-debugging' },
    { id: 'hex', name: 'HEX or BIN file', purpose: 'Only the bytes for the flash.', how: 'HEX is text with addresses and checksums. BIN is the bare content.', topic: 'firmware-development', security: 'Sign this file before you send it to devices in the field.' },
    { id: 'flash', name: 'Flash of the chip', purpose: 'Keeps the program without power.', how: 'It is erased in blocks, written, and compared.', term: 'flash', topic: 'nand-flash' },
    { id: 'light', name: 'Light', purpose: 'The proof.', how: 'Before main begins, start-up code copies start values into RAM and sets the rest to zero.', topic: 'firmware-architecture' },
  ],
  steps: [
    { title: 'Translate each file', text: 'Headers are copied in, then the compiler makes instructions. Each file is on its own.', frames: [0, 3] },
    { title: 'Join them', text: 'The linker brings the pieces together and decides where everything will lie in memory.', frames: [4, 5] },
    { title: 'Into the chip', text: 'Take out the bytes, write them into the flash, start.', frames: [6, 8] },
    { title: 'A mistake nobody finds', text: 'One word is missing, and no tool complains. Go through it, then try the other mistakes.', set: { mistake: 'volatile' }, frames: [2, -1], offer: ['mistake'] },
  ],
})

export const canArbitration = define<Arbitration>({
  id: 'can-arbitration', size: [850, 384], Scene: ArbitrationScene,
  look: 'Three devices on one CAN bus that begin to send at the same moment. Each row shows what one of them puts on the wires, and the lowest what the bus really carries.',
  together: 'A 0 pulls the two wires apart and wins over a 1, which only lets go. Every device compares what it sends with what it reads. Whoever sends a 1 and reads a 0 stops at once.',
  change: ['Change the numbers. The lowest one always wins.', 'Give two devices the same number, and see why that is forbidden.'],
  limits: 'Identifiers with 11 bits. The bits after the identifier, the extra bits for timing (bit stuffing) and errors are left out. The delay along the cable is why a fast bus must be short.',
  parameters: (['a', 'b', 'c'] as const).map((key, i) => ({ key, name: `Number of ${'ABC'[i]}`, type: 'range' as const, value: [420, 385, 389][i], min: 0, max: 2047, step: 1, show: (v: number) => `${v}, or 0x${v.toString(16).toUpperCase()}` })),
  model: { kind: 'frames', pace: 1500, frames: (p) => arbitrate([p.a, p.b, p.c] as number[]) },
  readings: (x) => [['Bits decided', `${x.at} of ${BITS}`], ['Still sending', String(x.out.filter((o) => o === undefined).length)]],
  legend: [{ tone: 'cyan', mark: 'line', text: 'Sending' }, { tone: 'plain', mark: 'dash', text: 'Gave way' }, { tone: 'amber', mark: 'line', text: 'On the bus' }, { tone: 'mint', mark: 'line', text: 'Winner' }],
  components: [
    ...(['a', 'b', 'c'] as const).map((id, i) => ({ id, name: `Device ${'ABC'[i]}`, purpose: ['Say, the window lifter.', 'Say, the brakes.', 'Say, the engine.'][i], how: 'Its number stands for the message, not for the device. A low number means a more important message.', topic: 'can-bus', now: (x: Arbitration) => (x.winner === i ? 'Won' : x.out[i] !== undefined ? `Gave way at bit ${BITS - 1 - x.out[i]!}` : 'Still sending') })),
    { id: 'bus', name: 'Bus', purpose: 'Two twisted wires that everybody shares.', how: 'It carries a 0 as soon as one single device sends a 0. Only when all let go does it show a 1.', term: 'can', topic: 'can-bus', security: 'Nobody checks who is sending. A strange device with a very low number can block everybody else.' },
  ],
  steps: [
    { title: 'All at once', text: 'Three devices begin together. As long as they send the same bits, nobody notices.', frames: [0, 3] },
    { title: 'One after another gives way', text: 'Where the numbers differ, a 0 wins. The loser stops in the middle of a bit, and the winner never knows that there was a contest.', frames: [4, -1] },
    { title: 'Your turn', text: 'Change the numbers. Before you play it, say who will win, and at which bit.', set: { a: 1000, b: 512, c: 768 }, frames: [0, -1], offer: ['a', 'b', 'c'] },
  ],
})

export const sensorCalibration = define<Calibration>({
  id: 'sensor-calibration', size: [860, 390], Scene: CalibrationScene, calm: true,
  look: 'A thermometer that is wrong in several ways at once. On the left, what it shows against the truth. On the right, only the error. Hollow circles are raw readings, and filled ones are corrected.',
  together: 'An offset shifts all readings by the same amount. A wrong slope makes the error grow. Noise scatters them. Correction with known points removes the first two. Averaging reduces the third.',
  change: ['Correct at one point, then at two, and watch the error.', 'Add noise, then average more readings.', 'Add a bend. Two points cannot remove it.'],
  limits: 'A made-up sensor. The noise is a fixed list of numbers, so that the picture stays still. The two reference points are taken as exact, which they never are.',
  parameters: [
    { key: 'mode', name: 'Correction', type: 'choice', value: 'raw', options: [['raw', 'None'], ['one', 'One point'], ['two', 'Two points']] }, { key: 'offset', name: 'Offset', type: 'range', value: 6, min: -10, max: 10, step: 0.5, show: (v) => `${v.toFixed(1)} °C` }, { key: 'slope', name: 'Slope', type: 'range', value: 0.94, min: 0.85, max: 1.15, step: 0.01, show: (v) => v.toFixed(2) },
    { key: 'noise', name: 'Noise', type: 'range', value: 0.4, min: 0, max: 3, step: 0.1, show: (v) => `±${v.toFixed(1)} °C` }, { key: 'readings', name: 'Average of', type: 'range', value: 1, min: 1, max: 64, step: 1, show: (v) => (v === 1 ? '1 reading' : `${v} readings`) }, { key: 'bend', name: 'Bend', type: 'range', value: 0, min: 0, max: 6, step: 0.5, show: (v) => `${v.toFixed(1)} °C` },
  ],
  model: { kind: 'still', state: (p) => calibrate({ offset: p.offset as number, slope: p.slope as number, noise: p.noise as number, bend: p.bend as number, readings: p.readings as number, mode: p.mode as 'raw' }) },
  readings: (x) => [['Largest error', `${x.worst.toFixed(1)} °C`], ['Average error', `${x.average.toFixed(1)} °C`.replace('-', '−')], ['Spread of one value', `±${x.spread.toFixed(2)} °C`]],
  says: (x) => (x.mode === 'raw' ? 'Uncorrected. The readings may agree well with each other, and still all be wrong.' : x.mode === 'one' ? 'One point removes the offset there. Further away, the wrong slope still shows.' : x.worst > 2 ? 'Offset and slope are gone. What is left is noise, or a bend that two points cannot see.' : 'Offset and slope are gone. Only a little scatter remains.'),
  legend: [{ tone: 'plain', mark: 'dash', text: 'The truth' }, { tone: 'plain', mark: 'dot', text: 'Raw reading, hollow' }, { tone: 'mint', mark: 'dot', text: 'Within 2 °C' }, { tone: 'rose', mark: 'dot', text: 'More than 2 °C off' }],
  components: [
    { id: 'ideal', name: 'The truth', purpose: 'Where every reading should lie.', how: 'In practice you never know it exactly. You compare with something better: melting ice, boiling water, a certified thermometer.', term: 'accuracy', topic: 'sensor-integration' },
    { id: 'readings', name: 'Readings', purpose: 'What the device says.', how: 'Close together means precise. Close to the line means accurate. A sensor can be one without the other.', term: 'precision', topic: 'sensor-integration', now: (x) => `Largest error ${x.worst.toFixed(1)} °C` },
    { id: 'points', name: 'Reference points', purpose: 'Where truth and reading are compared.', how: 'Two points give offset and slope. They should lie near the ends of the range you care about.', term: 'calibration', topic: 'sensor-integration' },
    { id: 'error', name: 'Error', purpose: 'The same data, with the truth taken away.', how: 'An offset is a flat line, a wrong slope a slanted one, a bend a curve. Its shape tells you what to correct.', topic: 'sensor-integration' },
  ],
  steps: [
    { title: 'Wrong, but steady', text: 'The readings follow a clean line, only not the right one. In boiling water it happens to be right. In ice water it shows six degrees too many.', lit: ['readings', 'ideal'] },
    { title: 'One point', text: 'Compared at 25 °C, the offset disappears there. At 100 °C the error is still several degrees.', set: { mode: 'one' }, lit: ['points', 'error'], offer: ['mode'] },
    { title: 'Two points', text: 'Ice water and boiling water give offset and slope. Now it fits everywhere.', technical: 'shown = (raw − raw₀) · 100 ÷ (raw₁₀₀ − raw₀).', set: { mode: 'two' }, lit: ['points', 'error'], offer: ['mode', 'slope'] },
    { title: 'What stays', text: 'With strong noise, single readings scatter by several degrees. The average of 16 scatters four times less.', set: { mode: 'two', noise: 2.5 }, lit: ['readings', 'error'], offer: ['noise', 'readings', 'bend'] },
  ],
})
