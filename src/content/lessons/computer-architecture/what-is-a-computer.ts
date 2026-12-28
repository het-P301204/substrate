import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-a-computer',
  intro: {
    what: 'A computer is a machine that follows a list of instructions which it keeps in its own memory. Change the list, and the same machine does a different job.',
    why: 'Most machines are built for one purpose. A kettle heats water, and nothing you tell it will make it play music. A computer is the one machine whose purpose is left open.',
    problem: 'Building a new machine for every calculation is slow and expensive. If the job itself can be written down and stored like any other information, one machine is enough for all of them.',
    where: 'On desks and in pockets, of course. But most computers have no screen at all. They sit in cars, bank cards, lamps, lifts and hearing aids.',
    engineer: 'Everything else in this field, from processors to operating systems, answers one question: how do you keep this simple machine supplied with instructions and data? Know the five parts, and you have a map for all of it.',
  },
  simple: [
    { type: 'statement', text: 'A music box plays one tune, for ever. A piano player with a shelf of sheet music can play anything.' },
    'In a music box, the tune is **built in**. The pins on the drum are the melody, and to change it you need another drum, made by hand. The piano player is different. The player has a skill, which is to read notes and press keys. The tune is on paper. Swap the paper, and you get another tune from the same player.',
    'A calculator that can only add is a music box. A computer is the player. Its skill is tiny: it can read an instruction, do it, and go on to the next. The instructions are the sheet music. We call such a list a **program**, or **software**.',
    'Now comes the clever part. The computer keeps the sheet music in the same place as everything else, in its **memory**. To the machine, a program is just more information. It can be copied, sent over the internet, and swapped in a moment. This idea is called the **stored program**, and it is what makes a computer a computer.',
    { type: 'note', title: 'Where the picture stops being true', text: 'A piano player understands music and corrects a wrong note without thinking. A computer understands nothing. If the list says something silly, it does something silly, just as quickly and just as carefully.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Hardware', body: 'Everything you can touch: chips, wires, screens, drives. It decides what is possible and how fast.' },
      { name: 'Software', body: 'The instructions. You cannot touch them, only the thing they are stored on. They decide what actually happens.' },
      { name: 'Program', body: 'One list of instructions for one job. Each [[instruction]] is a very small step, such as “add these two numbers”.', term: 'instruction' },
      { name: 'Data', body: 'What the program works on: numbers, letters, sounds, pictures. In memory it looks exactly like the program, because both are patterns of [[bit|bits]].', term: 'bit' },
      { name: 'General-purpose', body: 'Able to do any job that can be written as instructions, given enough time and memory.' },
      { name: 'Firmware', body: 'Software that lives inside a device and is seldom changed. It stands between the two worlds.', term: 'firmware' },
    ] },
    '**Hardware versus software** is not a contest, but it explains many everyday things. Hardware is fixed when it leaves the factory. Software can still be changed years later. A phone that takes better pictures after an update has the same lens as before, and a better program behind it.',
    'The border can be moved, too. The same job, say decoding a film, can be done by a program, or by a special circuit that can do nothing else. The program is flexible. The circuit is faster and uses less energy. Engineers choose between the two again and again.',
  ],
  inside: [
    'Every computer, from a key fob to a data centre, does four things: it takes something in, works on it, keeps it, and gives something out. These are **input, processing, storage and output**. To do that it needs five kinds of parts.',
    { type: 'walk', title: 'From a key to a letter on the screen', diagram: {
      label: 'A keyboard sends to memory, the processor works with memory and storage, and a screen shows the result.',
      nodes: { input: ['Input: keyboard', 0, 0, 'machines'], memory: ['Memory', 1, 0, 'logic'], output: ['Output: screen', 2, 0, 'machines'], processor: ['Processor', 1, 1, 'logic'], storage: ['Storage: drive', 2, 1, 'connection'], program: ['Program: text editor', 0, 1, 'code'] },
      links: ['input>memory: 65', 'memory>output: picture', 'memory<>processor', 'program>processor: instructions', 'processor<>storage: save'],
    }, steps: [
      { title: 'A program is ready', body: 'You opened a text editor. Its instructions were copied from the drive into memory, and the processor is following them. At the moment, they say: wait for a key.', at: ['program', 'processor'] },
      { title: 'Input', body: 'You press A. The keyboard does not send a letter. It sends a number, and that number ends up in memory.', technical: 'The keyboard reports the position of the key. The operating system turns that into a character code, 65 for a capital A in ASCII and Unicode.', at: ['input', 'memory'] },
      { title: 'Processing', body: 'The processor reads the number, follows the instructions for “a key was pressed”, and puts the letter behind the others in the text.', technical: 'A few thousand instructions run between the key and the change in the document. At billions a second, you never notice.', at: ['processor', 'memory'] },
      { title: 'Output', body: 'The program also works out what the letter looks like, as a pattern of dots, and puts the pattern where the screen can find it.', technical: 'The picture is rendered into a region of memory called a frame buffer, which the display hardware reads many times a second.', at: ['memory', 'output'] },
      { title: 'Storage', body: 'When you save, the text is copied to the drive. Memory forgets when the power goes. The drive does not.', at: ['processor', 'storage'] },
    ] },
    'Notice who does the work. The keyboard, the screen and the drive only carry things in and out. Every decision is made in the middle, by a processor that reads instructions from memory.',
  ],
  deep: [
    ...simply(
      'What makes a computer more than a calculator? Two small abilities. It can **decide**: “if the password is right, open the door, otherwise sound the alarm”. And it can **repeat**: “do this for every photo”. A calculator waits for you after each sum. A computer looks at the result itself, and chooses its next step.',
      'With only these abilities, plus simple sums and a memory, a machine can do everything that any other computer can. A cheap old phone could work out the same weather forecast as a supercomputer. It would only take so long that the weather would be over.',
      { type: 'expand', title: 'Is the brain a computer?', text: 'It takes in, works on, keeps and gives out information, so the comparison is tempting. But it has no list of instructions, no separate memory and no clock, and it changes itself while it works. The word fits a machine that somebody can program. For the brain, it is a picture and not a description.' },
      { type: 'expand', title: 'What about analog computers?', text: 'Not all computing is done with numbers. In an **analog** computer, a quantity stands for another one: a voltage for a speed, or the turning of a wheel for a distance. It answers at once, but only as exactly as you can build and read it. A **digital** computer turns everything into numbers with a fixed set of steps. That makes it slower for each sum, but exact, repeatable and easy to reprogram. That is why nearly all computers today are digital.' },
    ),
    ...technically(
      'The stored-program design was described in 1945 in a widely read paper by John von Neumann. Its core is one memory for instructions and data, and a processor that fetches from it in sequence. Since then the term **von Neumann architecture** has been used for it.',
      { type: 'code', language: 'text', title: 'One memory, two meanings', code: 'address  content     read as an instruction   read as a number\n0        0x00550513  addi a0, a0, 5           5571859\n4        0x00000073  ecall                    115\n8        0x00000005  not a valid one          5', notes: [
        { line: 2, text: 'RISC-V machine code for “add 5 to register a0”. Nothing in the bits says that it is an instruction.' },
        { line: 3, text: 'A request to the operating system. As a number, the same bits are 115.' },
        { line: 4, text: 'Meant as data. If the program counter ever arrived here, the processor would report an illegal instruction.' },
      ] },
      'The design has a price. Instructions and data share the way to memory, so the processor can never work faster than that way can deliver. This is the **von Neumann bottleneck**. Caches exist to widen it, and most processors have separate first-level caches for instructions and data. That arrangement is borrowed from the **Harvard architecture**, which uses two separate memories. Many microcontrollers still do.',
      { type: 'formula', tex: 't = \\frac{N}{f / CPI} + \\frac{M}{B}', inputs: [
        { symbol: 'N', name: 'instructions to run', unit: '', min: 1e6, max: 1e11, value: 1e9, log: true },
        { symbol: 'f', name: 'clock frequency', unit: 'Hz', min: 1e6, max: 5e9, value: 3e9, log: true },
        { symbol: 'CPI', name: 'cycles for each instruction', unit: '', min: 0.25, max: 10, step: 0.25, value: 1 },
        { symbol: 'M', name: 'data to move', unit: 'B', min: 1e6, max: 1e11, value: 1e10, log: true },
        { symbol: 'B', name: 'speed of the memory', unit: 'B/s', min: 1e8, max: 1e11, value: 2e10, log: true },
      ], result: { symbol: 't', name: 'time, if nothing overlaps', unit: 's', of: (v) => (v.N * v.CPI) / v.f + v.M / v.B }, say: (v) => { const work = (v.N * v.CPI) / v.f, move = v.M / v.B; return move > work ? `Most of the time, ${Math.round((100 * move) / (work + move))}%, goes into moving data. A faster processor would hardly help.` : `Most of the time, ${Math.round((100 * work) / (work + move))}%, goes into calculating.` } },
      'What “general” means can be stated exactly. A machine with a small set of operations, a conditional jump and enough memory can imitate any other such machine. Alan Turing showed this for an abstract machine in the 1930s, before a real one existed. In practice: an emulator is always possible, and only time and memory set limits. There are also questions that no program can answer for every case, such as whether another program will ever stop.',
      '**Analog versus digital.** An analog computer solves an equation by being a physical system that obeys the same equation: integrators made of capacitors and amplifiers, for instance. Its precision is limited by its parts and by noise, and in practice reaches a few digits. A digital computer reaches any precision by using more bits, and copies without loss. Analog computing survives where the input is analog anyway, and is being studied again for neural networks, where a little error does no harm.',
    ),
  ],
  world: [
    'Once you know what to look for, computers turn up everywhere. The test is simple: does it follow a program?',
    { type: 'examples', items: [
      { title: 'Bank card', body: 'The gold contacts lead to a tiny computer with its own memory. It has no battery and wakes up only when a terminal feeds it.' },
      { title: 'Washing machine', body: 'Input: buttons, water level, temperature. Output: motor, valve, heater. The programme you choose really is a program.', to: '/learn/what-is-a-microcontroller' },
      { title: 'Car', body: 'Dozens of computers, each with one job, talk to one another over a few shared wires.', to: '/learn/can-bus' },
      { title: 'Smartphone', body: 'A general computer with a radio, surrounded by smaller ones: in the display, in the camera, in the battery.', to: '/how-things-work/smartphone' },
      { title: 'Data centre', body: 'Thousands of ordinary computers without screens. What people call the cloud is somebody else’s computers.', to: '/how-things-work/data-centre-rack' },
    ] },
    'A light switch, a mechanical clock and a simple kettle are not computers. They respond to you, but no program decides how.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The five parts of a computer, joined by buses.',
      nodes: { control: ['Control unit', 0, 0, 'logic'], alu: ['Arithmetic unit', 0, 1, 'logic'], memory: ['Memory', 1, 0, 'logic'], input: ['Input', 2, 0, 'machines'], output: ['Output and storage', 1, 1, 'machines'] },
      links: ['memory<>control: instructions, data', 'control<>alu: orders, results', 'memory<>output: results', 'input>memory: data'],
      frames: [{ name: 'Processor', from: [0, 0], to: [0, 1] }],
    }, components: [
      { id: 'control', name: 'Control unit', purpose: 'Reads instructions and gives orders.', how: 'It fetches the next instruction, works out what it means, and tells the others what to do.', technical: 'Together with the arithmetic unit and the registers it forms the central processing unit.', inputs: 'Instructions from memory', outputs: 'Control signals', connects: 'Every other part', common: 'One in each core', topic: 'alu-control-unit' },
      { id: 'alu', name: 'Arithmetic unit', purpose: 'Adds, subtracts and compares.', how: 'A block of logic gates that turns two numbers into a third.', inputs: 'Two numbers and an order', outputs: 'A result, and notes about it such as “it was zero”', connects: 'Registers and control unit', topic: 'alu-control-unit' },
      { id: 'memory', name: 'Memory', purpose: 'Holds the program and its data while they are in use.', how: 'A long row of numbered places. Each holds eight bits.', technical: 'Main memory is dynamic RAM, with several levels of cache in front of it.', inputs: 'Addresses, and values to keep', outputs: 'The values kept there', connects: 'Processor and devices', common: 'From 2 kilobytes in a small microcontroller to terabytes in a large server', topic: 'ram-rom' },
      { id: 'input', name: 'Input', purpose: 'Brings the world in.', how: 'Turns a key press, a touch, a sound or a temperature into numbers.', inputs: 'Something physical', outputs: 'Numbers', connects: 'Memory, through a controller', common: 'Keyboards, cameras, microphones, sensors, network cards', topic: 'sensor-integration' },
      { id: 'output', name: 'Output and storage', purpose: 'Lets results out, or keeps them.', how: 'Turns numbers into light, sound or movement, or writes them somewhere that needs no power.', technical: 'To the processor, a drive is a device like any other. It is reached through a controller, and is both input and output.', inputs: 'Numbers from memory', outputs: 'Something you can see, hear, feel, or read again tomorrow', connects: 'Memory, through a controller', common: 'Screens, loudspeakers, motors, drives', topic: 'storage-systems' },
    ] },
  ],
  system: [
    'The five parts say what a computer is. The layers above them say how it is used.',
    { type: 'mermaid', label: 'You use an application, which asks the operating system, which controls the hardware. Results come back the same way.', caption: 'Each layer uses only the one below it, and hides it from the one above.', code: `flowchart TB
  U["You"] --> A["Application"]
  A --> O["Operating system"]
  O --> H["Hardware:<br/>processor, memory, devices"]
  H --> G["Logic gates"]
  G --> T["Transistors"]` },
    'You will meet each layer in its own lessons. [[logic-gate|Gates]] make the arithmetic unit, a [[register]] holds the numbers in use, a [[bus]] joins the parts, and the operating system shares them out among programs. None of the layers needs to know all the others. That is how people can build something this complicated at all.',
  ],
  security: [
    'A computer does what its instructions say. It cannot ask whether they are good ones. Nearly all of computer security follows from that.',
    { type: 'concepts', items: [
      { name: 'Wrong instructions', body: 'A malicious program is not a defect of the machine. The machine works perfectly, for somebody else. So the first question is always who may put instructions into it.' },
      { name: 'Data taken for a program', body: 'Program and data share one memory. If something you received can be made to run, the sender decides what happens. Systems therefore mark data as “never run this”.' },
      { name: 'Hidden computers', body: 'A lamp or a camera with a program can be given a wrong one, like any computer. It needs updates too, and is often forgotten.' },
      { name: 'Honest mistakes', body: 'Most failures come from nobody’s bad intentions. A program does exactly what was written, including the part its author got wrong. Backups protect against both kinds.' },
    ] },
    ...technically('The separation is enforced by hardware: pages of memory carry permissions to read, write and execute, and a sensible system never allows writing and executing at once. Code signing adds a second question, namely who wrote the program.'),
  ],
  takeaways: [
    'A computer follows instructions that it keeps in its own memory. Change them, and it does another job.',
    'Every computer takes in, works on, keeps and gives out information.',
    'Five parts are enough: control, arithmetic, memory, input and output.',
    'Hardware sets the limits. Software decides what happens within them.',
    'In memory, programs and data look the same. That is a computer’s strength, and its oldest weakness.',
  ],
  check: { questions: [
    ask('what-makes-it', 'choice', 'What makes a machine a computer?',
      right('It follows a program that is stored and can be changed', 'The job is information and not part of the construction. That is the difference from every other machine.'),
      wrong('It has a screen and a keyboard', 'Most computers have neither. Think of the one in a washing machine or in a bank card.'),
      wrong('It uses electricity and calculates quickly', 'A simple calculator does both, and can still do only what it was built for.')),
    ask('which-part', 'concept', 'A phone gets an update, and its photos look better in the dark. What was changed?',
      wrong('The hardware of the camera', 'Nobody opened the phone. Lens and sensor are the same as before.'),
      right('The software that works on the picture', 'The same sensor delivers the same numbers. A better program makes more of them.'),
      wrong('The input', 'The light that comes in is the same. What happens to it afterwards is different.')),
    ask('thermostat', 'scenario', 'A room thermostat reads a sensor, compares the value with a table for the time of day, and switches the heating. Its table can be changed with an app. Is there a computer inside?',
      right('Yes, a small one that runs a program', 'Input from the sensor, a decision that follows stored instructions, output to the heating. It is a complete computer.'),
      wrong('No, because it does only one job', 'It does one job because it has been given one program. The chip inside could do many others.'),
      wrong('Only if it is connected to the internet', 'A network connection is one more input and output. A computer works without it.')),
    ponder('same-memory', 'concept', 'Why is it useful that programs are stored in the same memory as data? And why is it dangerous?', 'It is useful because a program can then be handled like any other information: loaded, copied, sent, updated, and even written by another program, which is what a compiler does. It is dangerous because the machine cannot tell the two apart by looking. If an attacker manages to have their data treated as a program, the machine obeys. That is why modern processors let the system mark which parts of memory may be run.'),
    ponder('find-five', 'practice', 'Find five things in your home that contain a computer but have no keyboard. Name the input and the output of each.', 'For example: a microwave oven (buttons and door switch in, magnetron, lamp and beep out), a remote control (keys in, infrared light out), a bathroom scale (force in, display out), wireless earbuds (radio and microphones in, sound out) and an electric toothbrush (button and pressure in, motor and light out). If something reacts differently depending on time, history or settings, there is almost certainly a program inside.'),
  ] },
  related: [
    { label: 'Fetch, decode, execute', to: '/visualizations/cpu-cycle', why: 'Watch the five parts work together on one instruction.' },
    { label: 'Run a program', to: '/lab/computer-architecture/run-a-program', why: 'Six instructions on a small processor that you can stop at any moment.' },
    { label: 'From gears to chips', to: '/learn/history-of-computing', why: 'How people arrived at this machine.' },
  ],
  references: [
    cite('chmTimeline', 'Von Neumann’s 1945 paper on a stored-program computer, and the first one to run.'),
    cite('rv32i', 'The instruction addi, used as an example of code in memory.'),
    cite('riscvEncoding', 'The bits of the instructions in the memory example.'),
    cite('atmega328', 'A small computer with 2 kilobytes of RAM, and program memory of its own.'),
  ],
} satisfies Lesson
