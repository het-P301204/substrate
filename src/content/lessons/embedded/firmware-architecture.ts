import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'firmware-architecture',
  intro: {
    what: 'Architecture is the plan of a program: which parts it has, who may talk to whom, and what happens when something goes wrong. For [[firmware]], it begins before your own code, at the first instruction after power-on.',
    why: 'Forty lines need no plan. Four thousand do. Without one, everything knows everything, and each change breaks something in another corner.',
    problem: 'A device has nobody to restart it, and often nobody to watch it. It must start safely, react on time, survive a broken sensor, take an update and, if it crashes, leave a message that somebody can understand later.',
    where: 'In every product that stays in use: heating controllers, medical devices, car electronics, smart meters. You notice good architecture by the fact that nothing happens.',
    engineer: 'This is where a programmer becomes the engineer of a device. Most of the ideas are simple. The difficulty is to use them before the program has become untidy.',
  },
  simple: [
    { type: 'statement', text: 'A good restaurant works even when a cook is ill, a pan breaks and forty guests arrive at once. That is not luck. It is organisation.' },
    'There are **people with clear jobs**. The waiter talks to guests and does not cook. The cook does not talk to guests. The buyer knows the suppliers. If the supplier changes, only the buyer notices. In firmware, these are the **layers**: one part knows the pins, one knows the sensor, one knows what the device is for.',
    'There is a **board with orders**. Nobody stands in the kitchen waiting for one dish while others burn. Everyone looks at the board, does the next small thing, and looks again. That is the **event loop**.',
    'There is always a **known situation**: closed, preparing, open, clearing up. In “closed” nobody takes an order. That is the **state** of the device.',
    'And there is a **plan for bad days**. If the stove fails, there are cold dishes, and somebody writes down what happened and when. A device needs that too: a safe state, and a note for whoever repairs it.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Start-up code', body: 'A short program that runs before yours and prepares the memory.' },
      { name: 'Bootloader', body: 'A small program of its own that decides which firmware starts, and can load a new one.', term: 'bootloader' },
      { name: 'Driver', body: 'The part that knows one piece of hardware, and hides its peculiarities.' },
      { name: 'State', body: 'The situation the device is in now, such as heating or fault. It is always exactly one.', term: 'state-machine' },
      { name: 'Event', body: 'Something that happened: a button, a time that ran out, a message, a reading.' },
      { name: 'Log', body: 'Short notes about what the device did and why.' },
    ] },
    'The heart of most small devices is the state machine. Write it down before you write any code. A garage door has five states: closed, opening, open, closing, stopped. For each one, ask: which events matter here, and where do they lead? “Button” means open in one state, and stop in another. If you try to express this with a pile of true-and-false variables, you get combinations that should not exist, such as opening and closing at once.',
    { type: 'mermaid', label: 'States of a garage door: closed, opening, open, closing and stopped. The button starts or stops the movement. An end switch ends it. An obstacle while closing makes it open again.', caption: 'Five states and their events. An obstacle has only one arrow, and it leads to safety.', code: 'stateDiagram-v2\n  [*] --> Closed\n  Closed --> Opening: button\n  Opening --> Open: end switch\n  Opening --> Stopped: button\n  Open --> Closing: button\n  Closing --> Closed: end switch\n  Closing --> Opening: obstacle\n  Closing --> Stopped: button\n  Stopped --> Opening: button' },
  ],
  inside: [
    'What happens in the first milliseconds after power-on, before your first line runs?',
    { type: 'walk', title: 'From power to the main loop', diagram: {
      label: 'Reset leads to the ROM or vector table, then to a bootloader that checks the firmware in two slots, then to start-up code that fills RAM, then to initialisation of drivers, and finally to the main loop.',
      nodes: { reset: ['Reset', 0, 0, 'matter'], rom: ['First address', 1, 0, 'connection'], boot: ['Bootloader', 2, 0, 'code'], slots: ['Two firmware slots', 2, 1, 'connection'], crt: ['Start-up code', 1, 1, 'code'], init: ['Drivers and self-test', 0, 1, 'code'], loop: ['Main loop', 0, 2, 'machines'], fault: ['Safe state', 1, 2, 'logic'] },
      links: ['reset>rom', 'rom>boot', 'boot<>slots: check', 'boot>crt: start', 'crt>init: main', 'init>loop', 'init>fault: failed', 'loop>fault: failed'],
    }, steps: [
      { title: 'Reset', body: 'The supply is steady, and the reset line lets go. All pins are inputs, and everything is off.', technical: 'Read the reset reason first: power-on, watchdog, brown-out or software. The chip keeps it in a register, and it is the most valuable line in any log.', at: ['reset'] },
      { title: 'The first address', body: 'The processor always begins at the same place. What lies there cannot be chosen by software.', technical: 'A Cortex-M reads two values from the beginning of its vector table: the start of the stack, and the address of the reset handler. An ESP32 runs a small program in ROM, which loads a second bootloader from flash.', at: ['reset', 'rom'] },
      { title: 'The bootloader decides', body: 'It looks at the stored firmware. Is it complete, is it genuine, and which of the two versions should run?', technical: 'On the ESP32, the second-stage bootloader reads the partition table and a small area called otadata, which names the slot to start.', at: ['boot', 'slots', 'rom'] },
      { title: 'Start-up code', body: 'It copies first values into RAM, sets the other variables to zero, and calls main.', technical: 'Until then, no global variable is valid. Constructors of global C++ objects also run here. Your compiler supplies this code, or the maker of the chip does.', at: ['crt', 'boot'] },
      { title: 'Prepare and test', body: 'Now your code runs. Set the outputs to safe values first. Then start the drivers one by one, and ask each part whether it answers.', at: ['init', 'crt'] },
      { title: 'Go, or fail safely', body: 'If all is well, the main loop begins. If something important is missing, the device goes to a safe state and says so.', technical: 'Decide for each part: can the device work without it? A thermostat can live without its display. It must not heat without its temperature sensor.', at: ['init', 'loop', 'fault'] },
    ] },
  ],
  deep: [
    ...simply(
      '**One rule keeps the layers clean: talk downwards only.** The part that decides asks the driver for a temperature. The driver asks the bus. The driver never decides whether it is too warm. That way you can change the sensor without touching the decision, and test the decision without a sensor.',
      '**Never wait.** A program with `delay(5000)` is deaf for five seconds. Write down the time instead, go on, and look at the clock again later. With this one change, a device seems to do five things at once.',
      '**Expect that things break.** A sensor that is unplugged often reports the highest or the lowest possible value. If you believe it, the heater runs all night. So check every reading: is it possible, and did it not jump?',
      { type: 'expand', title: 'How do two firmware slots work?', text: 'The flash holds two places for firmware, A and B. While A runs, the new version is written to B. Only when it has arrived completely and has been checked does the device restart with B. If B does not work, the bootloader goes back to A. A power cut at any moment does no harm, because one of the two is always whole.' },
    ),
    ...technically(
      'A state machine as a pure function: it gets a state and an event, and returns the new state. It touches no hardware, so it can be tested on your computer in a millisecond.',
      { type: 'code', language: 'c', title: 'The garage door, without a garage', code: `typedef enum { CLOSED, OPENING, OPEN, CLOSING, STOPPED } door_t;
typedef enum { EV_BUTTON, EV_END_SWITCH, EV_OBSTACLE } event_t;

door_t door_next(door_t s, event_t e)
{
    switch (s) {
    case CLOSED:  return e == EV_BUTTON ? OPENING : s;
    case OPENING: return e == EV_END_SWITCH ? OPEN
                       : e == EV_BUTTON ? STOPPED : s;
    case OPEN:    return e == EV_BUTTON ? CLOSING : s;
    case CLOSING: return e == EV_OBSTACLE ? OPENING
                       : e == EV_END_SWITCH ? CLOSED
                       : e == EV_BUTTON ? STOPPED : s;
    case STOPPED: return e == EV_BUTTON ? OPENING : s;
    }
    return STOPPED;
}`, notes: [
        { line: 1, text: 'All states in one list. There is no way to be in two of them.' },
        { line: 7, text: 'In this state only the button matters. Every other event leaves things as they are.' },
        { line: 11, text: 'The obstacle comes first. The order in this line is a safety decision.' },
        { line: 15, text: 'No default case, on purpose. If somebody adds a state, the compiler warns that it is missing here.' },
        { line: 16, text: 'Reached only if memory was corrupted. Then stopping is the safest thing to do.' },
      ] },
      'The main loop collects events, feeds the state machine, and turns the state into outputs. In one place, and nowhere else, is it decided when the motor runs:',
      { type: 'code', language: 'c', title: 'A loop that never waits', code: `#include <stdbool.h>
#include <stdint.h>

typedef enum { CLOSED, OPENING, OPEN, CLOSING, STOPPED } door_t;
typedef enum { EV_BUTTON, EV_END_SWITCH, EV_OBSTACLE } event_t;

door_t door_next(door_t s, event_t e);
bool next_event(event_t *e);          /* from a queue, never blocks */
void motor_set(int direction);        /* -1 down, 0 off, 1 up */
void watchdog_feed(void);
void sleep_until_interrupt(void);

void run(void)
{
    door_t state = STOPPED;
    for (;;) {
        event_t e;
        while (next_event(&e)) state = door_next(state, e);
        motor_set(state == OPENING ? 1 : state == CLOSING ? -1 : 0);
        watchdog_feed();
        sleep_until_interrupt();
    }
}`, notes: [
        { line: 8, text: 'Handlers put events into a queue. The loop takes them out in the same order.' },
        { line: 15, text: 'After a restart, the device does not know where the door is. “Stopped” is the honest answer.' },
        { line: 18, text: 'All waiting events are handled before anything is moved.' },
        { line: 19, text: 'The output is calculated from the state every time. It cannot get out of step with it.' },
        { line: 20, text: 'Only here. If the loop hangs, the watchdog restarts the device.' },
        { line: 21, text: 'A timer wakes the loop regularly, so that the watchdog is fed even when nothing happens. An event that arrives just before this line must not be slept through, so check the queue once more with interrupts off.' },
      ] },
      '**Crash records.** When something impossible happens, do three things: switch the outputs to safe, write down what you know, and restart. What to write: a number for the kind of fault, the program counter, the firmware version and the time since start. Put it into a part of RAM that start-up code does not clear, or into flash. At the next start, send it. The ESP32 framework can save a whole core dump, with the registers and stacks of all tasks.',
      '**Slots need room.** The size of the flash decides early whether updates are possible:',
      { type: 'formula', tex: 'F = B + 2A + D', inputs: [
        { symbol: 'A', name: 'size of the application', unit: '', min: 20000, max: 2e6, value: 900000, log: true },
        { symbol: 'B', name: 'size of the bootloader', unit: '', min: 2000, max: 100000, value: 30000, log: true },
        { symbol: 'D', name: 'settings, logs and other data', unit: '', min: 1000, max: 1e6, value: 60000, log: true },
      ], result: { symbol: 'F', name: 'flash that is needed, in bytes', unit: '', of: (v) => v.B + 2 * v.A + v.D }, say: (_v, f) => { const next = [64e3, 128e3, 256e3, 512e3, 1024e3, 2048e3, 4096e3, 8192e3].find((x) => x * 1.024 >= f); return `${next ? `The next common size is ${next >= 1024e3 ? `${next / 1024e3} MB` : `${next / 1e3} KB`}` : 'That needs a large external flash chip'}. Plan a reserve, because applications only ever grow.` } },
      'After an update, the new version should have to **prove itself**. The ESP32 framework starts it on probation. If it does not confirm that it works before the next restart, the bootloader goes back to the old one. [[secure-boot|Signature checks]] come on top of that. MCUboot, an open bootloader for many microcontrollers, works with a primary and a secondary slot in a similar way.',
      '**Logging** has levels: error, warning, information, debug. In the field, only the first two are usually on. Keep messages short and add a time stamp. Store them in a ring, so that the newest are always there and the flash does not wear out.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smart thermostat', body: 'It keeps heating by its own rules when the internet is gone. The connection is a layer on top, not a condition.', to: '/how-things-work/smart-thermostat' },
      { title: 'Smart lock', body: 'A state machine with very few states, each checked with great care. Its safe state is a hard decision: open or locked?', to: '/how-things-work/smart-lock' },
      { title: 'Electric car', body: 'Many control units, each with a bootloader, two slots and a record of faults that the garage can read.', to: '/how-things-work/electric-car' },
      { title: 'An update that fails', body: 'Try it without risk: cut the power in the middle of an update, and see what one slot and two slots make of it.', to: '/lab/hardware-security/firmware-update' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Layers of firmware: application with state machine, services such as settings, log and update, device drivers, and the hardware layer. Bootloader and fault handler stand beside them.',
      nodes: { app: ['State machine', 1, 0, 'machines'], events: ['Event queue', 0, 0, 'connection'], services: ['Services', 2, 0, 'code'], drivers: ['Device drivers', 1, 1, 'code'], log: ['Log', 2, 1, 'connection'], fault: ['Fault handler', 0, 1, 'logic'], hal: ['Hardware layer', 1, 2, 'code'], boot: ['Bootloader', 2, 2, 'logic'], hardware: ['Hardware', 0, 2, 'matter'] },
      links: ['events>app', 'app>services', 'app>drivers: asks', 'services>log', 'drivers>hal', 'hal>hardware', 'fault>hardware: safe', 'boot>log: reset reason', 'drivers>fault'],
    }, components: [
      { id: 'app', name: 'State machine', purpose: 'Decides what the device does.', how: 'It takes one event after another and moves from state to state.', technical: 'Keep it free of hardware and of time. Pass the time in as an event.', inputs: 'Events', outputs: 'A new state', connects: 'Drivers and services', topic: 'finite-state-machines' },
      { id: 'events', name: 'Event queue', purpose: 'Joins the fast world and the calm one.', how: 'Handlers put events in. The main loop takes them out.', technical: 'Decide what happens when it is full, and count how often that is the case.', inputs: 'Interrupts, timers, messages', outputs: 'One event at a time', connects: 'Handlers and state machine', common: '8 to 32 entries', topic: 'timers-interrupts' },
      { id: 'services', name: 'Services', purpose: 'Things that several parts need: settings, time, connection, updates.', how: 'Each has a small front and keeps its details to itself.', technical: 'Store settings with a version number and a checksum. If they are damaged, use safe defaults.', inputs: 'Requests', outputs: 'Results', connects: 'Application, log, network', topic: 'ota-updates' },
      { id: 'drivers', name: 'Device drivers', purpose: 'Know one part each.', how: 'They speak in degrees and percent upwards, and in bytes downwards.', technical: 'Every function returns a status. A driver with no way to say “I do not know” forces the application to believe nonsense.', inputs: 'Requests from above', outputs: 'Values with a status', connects: 'Hardware layer', topic: 'device-drivers' },
      { id: 'hal', name: 'Hardware layer', purpose: 'Hides the chip.', how: 'A dozen functions for pins, buses and time. For another chip, only this is written again.', inputs: 'Simple calls', outputs: 'Register accesses', connects: 'Drivers and chip', topic: 'hardware-abstraction' },
      { id: 'log', name: 'Log', purpose: 'Tells afterwards what happened.', how: 'A ring of short messages with a time and a level.', technical: 'Numbers with a table on your computer take less room than texts, and give nothing away to strangers.', inputs: 'Messages from all layers', outputs: 'A history', connects: 'Serial line, flash, network', topic: 'hardware-debugging' },
      { id: 'fault', name: 'Fault handler', purpose: 'Makes the device safe when nothing else works.', how: 'It switches off outputs, stores a short record and restarts.', technical: 'It must rely on nothing: no heap, no queue, no driver that may itself be broken. Limit the restarts, or a permanent fault becomes an endless loop.', inputs: 'Crash, watchdog, failed check', outputs: 'Safe outputs, a record', connects: 'Pins and protected RAM', topic: 'firmware-architecture' },
      { id: 'boot', name: 'Bootloader', purpose: 'Chooses and checks the firmware.', how: 'It starts first, checks the slots, and hands over.', technical: 'Keep it small, because it can hardly ever be updated. A fault in it is there for good.', inputs: 'Slots and markers', outputs: 'A running application', connects: 'Flash and start-up code', common: '4 to 64 KB', topic: 'bootloaders' },
      { id: 'hardware', name: 'Hardware', purpose: 'The real world.', how: 'Pins, sensors and motors, which can fail at any time.', technical: 'Resistors at the outputs keep them safe while no firmware is running at all.', inputs: 'Commands', outputs: 'Readings and effects', connects: 'Hardware layer', topic: 'circuit-protection' },
    ] },
  ],
  system: [
    'A firmware never stands alone. Beside it are the tests on your computer, the tool that builds it, the server that hands out updates, and the page on which you see what devices report. Give each firmware a **version number** that follows a simple rule: the first number changes when something is incompatible, the second for new abilities, the third for corrections. Print it at the start, and send it with every report.',
    ...technically('Test in layers. The state machine and all calculations run on your computer after every change, hundreds of cases in a second. Drivers are tested with a pretend bus that also gives wrong answers. The whole device is tested on a bench, including pulled plugs and power cuts. A useful question for every module: could I run it without the board? If not, something from a lower layer has leaked into it.'),
    ...simply('Begin with a drawing: boxes for the parts, arrows for who asks whom. If an arrow points upwards, or if everything is joined to everything, change the drawing. That costs a minute. Later it would cost a week.'),
    { type: 'note', title: 'When do you need an operating system?', text: 'A loop with events is enough for most small devices. If you have several jobs with very different urgency, such as a radio stack beside a control loop, a small real-time operating system keeps them apart. The layers, the states and the events stay exactly as they are.' },
  ],
  security: [
    'Architecture also decides how far an attacker gets. If one part falls, the others should stand.',
    { type: 'concepts', items: [
      { name: 'Only genuine firmware', body: 'The bootloader checks a signature before each start, not only when an update arrives. Otherwise someone writes to the flash directly.' },
      { name: 'No way back to old faults', body: 'An old version may be genuine and still have a known weakness. A counter that only goes up prevents going back to it.' },
      { name: 'Logs without secrets', body: 'Crash records and logs leave the device. They must not contain passwords, keys or private data. A core dump contains all of RAM, so encrypt it or leave it out.' },
      { name: 'One gate for data from outside', body: 'Check messages in one place, before they become events. Everything behind it may rely on them.' },
    ] },
  ],
  takeaways: [
    'Before main, a bootloader chooses the firmware and start-up code fills the memory.',
    'Divide firmware into layers, and let requests go downwards only.',
    'Describe the device as states and events. Calculate the outputs from the state.',
    'Never wait in the main loop. Note the time and come back.',
    'Plan for failure: a safe state, a crash record, a watchdog and a second firmware slot.',
  ],
  check: { questions: [
    ask('before-main', 'choice', 'What does the start-up code do before it calls main?',
      wrong('It starts the operating system', 'Many devices have none. If there is one, main usually starts it.'),
      right('It copies first values into RAM and clears the rest', 'Until then, global variables hold whatever happened to be in memory.'),
      wrong('It checks for updates on the network', 'At this point there is not even a valid variable, let alone a network.')),
    ask('flags', 'concept', 'Why is one state variable better than five flags such as is_open, is_moving and has_error?',
      right('Flags allow combinations that make no sense', 'Five flags have 32 combinations. A list of states contains only those that can really exist.'),
      wrong('Flags use too much memory', 'Five bits are next to nothing. The problem is in people’s heads, not in RAM.'),
      wrong('Flags are slower', 'The difference in speed cannot be measured. It is about faults.')),
    ask('slots', 'scenario', 'During an update, the battery runs out. The device has two firmware slots. What happens at the next start?',
      right('The old version starts', 'The new one was written to the other slot and was never marked as complete.'),
      wrong('The device is dead', 'That would happen with a single slot whose content was half overwritten.'),
      wrong('It starts the half-written version', 'The bootloader checks completeness first, and refuses.')),
    ask('layer', 'choice', 'Where does the rule “switch off the heater above 28 degrees” belong?',
      wrong('In the driver of the temperature sensor', 'It knows how to read degrees. What they mean for the device is not its business.'),
      wrong('In the hardware layer', 'That one knows pins and buses, but not even that there is a heater.'),
      right('In the application', 'It is a decision about the device. Here it can be tested without any hardware.')),
    ponder('states', 'practice', 'Draw the states and events of a toothbrush with one button, a timer of two minutes and a battery warning. What is its safe state?', 'States: off, brushing, low battery, charging. Events: button, two minutes over, battery below limit, on the charger, off the charger. Off to brushing with the button, back with the button or after two minutes. If the battery falls below the limit while brushing, finish the two minutes if possible, then go to “low battery”, blink and refuse to start. On the charger, every state goes to “charging”. The safe state is off: the motor stands still, and it is also what must hold while the firmware is starting.'),
  ] },
  related: [
    { label: 'Build a traffic light', to: '/lab/digital-logic/state-machine', why: 'A state machine made of gates and flip-flops, before any software.' },
    { label: 'Project: secure firmware update', to: '/engineering/projects/secure-update', why: 'Two slots, a signature and a way back, step by step.' },
    { label: 'What an RTOS does', to: '/learn/rtos-tasks', why: 'What to do when one loop is no longer enough.' },
    { label: 'The engineering lifecycle', to: '/engineering/lifecycle', why: 'Where firmware stands between circuit and finished product.' },
  ],
  references: [
    cite('idfStartup', 'The stages from ROM bootloader to application on the ESP32, and the filling of RAM.'),
    cite('idfPartitions', 'The partition table and the otadata area that names the slot to start.'),
    cite('idfOta', 'Two application slots, confirmation of a new version and rollback.'),
    cite('idfFatal', 'What happens on a fatal error, and saving a core dump.'),
    cite('mcuboot', 'A bootloader with a primary and a secondary slot.'),
  ],
} satisfies Lesson
