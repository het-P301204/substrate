import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'history-of-computing',
  intro: {
    what: 'The history of computing is the story of one idea, a machine that follows instructions, and of the parts it was built from: first gears, then relays, valves, transistors, and finally chips.',
    why: 'The idea is much older than the parts that made it practical. Each new part made the machine smaller, faster, cheaper and more reliable, and each time people found uses that nobody had planned.',
    problem: 'A calculating machine needs thousands of switches that never fail. For a century, no switch was good enough. The history of computers is mostly the search for a better switch.',
    where: 'You use the results every day, and the traces too: letters for drives that begin at C, keyboards arranged like typewriters, and processors that still start as if it were 1981.',
    engineer: 'Many odd things in today’s systems make sense only when you know what came before. And the pattern repeats: a limit appears, someone changes the part or the arrangement, and a new limit appears elsewhere.',
  },
  simple: [
    { type: 'statement', text: 'Imagine you want to build a railway with thousands of points, and every point must switch correctly, every time.' },
    'With points made of wood, the railway jams on the first day. With iron ones it runs for a week. The plan of the railway is good all along. What is missing is a **good enough switch**.',
    'That is how it went with computers. In the nineteenth century, Charles Babbage designed calculating machines of brass wheels. One of his designs could even have followed a program from punched cards, and Ada Lovelace wrote down how it might be used, and that it could work on more than numbers. The plans were right. A team at the Science Museum in London proved it for one of his calculating engines much later: they built it with methods of his own time, and it worked. In his lifetime, it was never finished.',
    'A hundred years later came electric switches. First **relays**, which click. Then **valves**, glass tubes in which electrons fly, without any moving part. Then the **[[transistor]]**, a grain of crystal that does the same job, stays cool and lasts. And then someone had the idea of making many transistors at once, already connected, on one small piece of silicon: the **chip**.',
    { type: 'note', title: 'Where the picture stops being true', text: 'It was not one straight road. Many people in several countries had similar ideas at the same time, some of them in secret and some during a war. Any list of “firsts” depends on what exactly you count.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Relay', body: 'A switch moved by an electromagnet. Reliable, but it has to move, so it manages perhaps a hundred operations a second.', term: 'relay' },
      { name: 'Valve, or vacuum tube', body: 'A glass tube without air, in which a small voltage controls a stream of electrons. Very fast, but hot, large and short-lived.' },
      { name: 'Transistor', body: 'The same function in a solid crystal. Small, cool, and with nothing to wear out.', term: 'transistor' },
      { name: 'Integrated circuit', body: 'Many transistors and their wires, made together in one piece of [[semiconductor]]. In short: a chip.', term: 'semiconductor' },
      { name: 'Microprocessor', body: 'A complete processor on one chip.' },
      { name: 'Compatibility', body: 'A new machine can run the programs of the old one. It protects what people have paid for, and it keeps old decisions alive.' },
    ] },
    'Two kinds of progress went hand in hand. The **parts** became better, as just described. And the **organisation** became better: programs moved from cables and cards into memory, and people stopped setting switches and began to write.',
  ],
  inside: [
    { type: 'walk', title: 'Seven steps from wheels to pockets', diagram: {
      label: 'Gears, relays, valves, the stored program, transistors, integrated circuits, the microprocessor and the phone, in order.',
      nodes: { gears: ['Gears and cards', 0, 0, 'machines'], relays: ['Relays', 1, 0, 'matter'], valves: ['Valves', 2, 0, 'matter'], stored: ['Stored program', 3, 0, 'code'], transistors: ['Transistors', 3, 1, 'matter'], chips: ['Integrated circuits', 2, 1, 'matter'], micro: ['Microprocessor', 1, 1, 'logic'], everyone: ['PC and phone', 0, 1, 'machines'] },
      links: ['gears>relays', 'relays>valves', 'valves>stored', 'stored>transistors', 'transistors>chips', 'chips>micro', 'micro>everyone'],
    }, steps: [
      { title: 'Gears and punched cards', body: 'Calculating machines with wheels came first. Punched cards came from weaving looms, where the holes chose the pattern. A hole or no hole: that is already one [[bit]].', technical: 'Cards stayed in use for a remarkably long time. In the 1960s, most programs still reached a computer on cards or paper tape.', at: ['gears'] },
      { title: 'Relays', body: 'In 1941, Konrad Zuse finished the Z3 in Berlin. It calculated in binary and was built from about 2,300 relays.', technical: 'It worked in floating point, with words of 22 bits. The original was destroyed in a bombing raid in 1943.', at: ['relays'] },
      { title: 'Valves', body: 'ENIAC, built from 1943 to 1945 in Philadelphia, had almost 18,000 valves. It was over a thousand times faster than anything before. A new problem meant days of moving cables and setting switches.', technical: 'A valve failed every day or two. The engineers ran them well below their limits to make them last, a trick that is still used for parts today.', at: ['valves'] },
      { title: 'The stored program', body: 'Why not keep the instructions in memory, like numbers? On 21 June 1948 a small machine in Manchester, nicknamed “Baby”, did exactly that for the first time. Its first program had 17 instructions.', technical: 'John von Neumann had described the arrangement in a paper in 1945. EDSAC in Cambridge was the first practical machine of this kind with a regular service, in 1949.', at: ['stored'] },
      { title: 'Transistors', body: 'The transistor was invented in 1947. Six years later a prototype in Manchester calculated with 92 of them. No more glowing tubes.', technical: 'The first ones were point-contact transistors, hard to make alike. Better types and purer crystals followed during the 1950s.', at: ['transistors'] },
      { title: 'Integrated circuits', body: 'Each transistor still had to be wired by hand. In September 1958, Jack Kilby built a whole circuit from one kind of crystal. Soon, all parts and their wires were made in one go, by light and chemistry.', technical: 'Kilby still joined his parts with fine gold wires. Making the wiring part of the chip turned the idea into a product.', at: ['chips'] },
      { title: 'A processor on a chip', body: 'In 1971 Intel advertised the 4004: a processor in one chip, made for a Japanese calculator. It had about 2,250 transistors.', technical: 'It worked on four bits at a time and could do up to 90,000 operations a second.', at: ['micro'] },
      { title: 'For everybody', body: 'Computers became things that one person could own. The Apple II came in 1977, the IBM PC in 1981 and the iPhone in 2007. Each time, a machine for specialists turned into one for everyone.', technical: 'The first IBM PC ran an Intel 8088 at 4.77 MHz. The processors in many of today’s PCs can still run its instructions.', at: ['everyone'] },
    ] },
  ],
  deep: [
    ...simply(
      'In 1965, Gordon Moore looked at the chips made so far, and saw that the number of parts on a chip doubled every year. He drew the line a little further. Ten years later he corrected it to every **two** years. People began to call this **Moore’s law**. It is not a law of nature. It was a promise that a whole industry worked to keep.',
      'Doubling sounds harmless, but it is not. Double something every two years, and after twenty years you have a thousand times as much. After forty years it is a million times.',
      'Nothing can double for ever. The switches are now so small that you could count the atoms across some of their layers. Chips still grow, but more slowly, and each step costs more. Speed has a second limit: heat. Around 2005, clocks stopped getting much faster. Since then, computers have become quicker mainly by doing **several things at once**.',
      { type: 'expand', title: 'Who were the first programmers?', text: 'For ENIAC they were six women, who had worked as “computers” before. That was a job title: people who calculated by hand. They got wiring diagrams and no manual, and had to find out how to turn a problem into cables and switches. For decades, hardly anyone mentioned their names. Two of them, Betty Jean Jennings and Frances Bilas, are on the best-known photographs.' },
    ),
    ...technically(
      'Moore’s first paper extrapolated from five points between 1959 and 1964 and predicted 65,000 components on a chip for 1975. That year he set the future rate to a doubling every two years. From the 2,250 transistors of the 4004 in 1971 to the 16 billion that Apple stated for the M1 in 2020, there are 22.8 doublings in 49 years: one about every 2.2 years.',
      { type: 'formula', tex: 'N = N_0 \\cdot 2^{\\,t/T}', inputs: [
        { symbol: 'N0', name: 'transistors at the start', unit: '', min: 1000, max: 1e6, value: 2250, log: true },
        { symbol: 't', name: 'years', unit: 'years', min: 0, max: 60, step: 1, value: 49 },
        { symbol: 'T', name: 'time to double', unit: 'years', min: 1, max: 4, step: 0.1, value: 2 },
      ], result: { symbol: 'N', name: 'transistors on a chip', unit: '', of: (v) => v.N0 * 2 ** (v.t / v.T) }, say: (v) => `That is ${(v.t / v.T).toFixed(1)} doublings. ${v.T < 1.5 ? 'This was the pace of the first years.' : v.T <= 2.5 ? 'About the pace that the industry kept up for decades.' : 'A slower pace makes an enormous difference in the end.'}` },
      'For about thirty years a second rule made this doubly useful. **Dennard scaling** says that if you shrink a transistor and lower its voltage in proportion, power for each area stays the same. So chips became denser *and* faster at no cost in heat. It ended in the mid-2000s, because voltage could not go much lower without transistors leaking when they are off. That is why clock rates have stayed at a few gigahertz.',
      'The answers shape today’s machines: several cores instead of a faster one, graphics processors and other specialised units for work that suits them, and chips assembled from smaller dies. Transistors are still added, but no longer make old programs faster by themselves.',
      { type: 'expand', title: 'Why old choices never die', text: 'In 1964 IBM announced System/360, five models that could all run the same software. Customers could buy a larger machine without writing their programs again. It was a great success, and ever since, an instruction set has been a promise that outlives the hardware. The price is that mistakes are kept as well. x86 processors still begin in a mode from the time of the 8086, and leave it within the first moments of start-up.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'The letter C', body: 'Drives A and B were for floppy disks. The disks are gone, and the first hard drive in Windows is still called C.' },
      { title: 'Eight bits', body: 'A byte has eight bits because that turned out practical for text and numbers in the 1960s. Other sizes existed. Today everything is built around eight.', to: '/learn/understanding-binary' },
      { title: 'Text without accents', body: 'The first common character code had 128 places, enough for English. The rest of the world has been added since, very cleverly.', to: '/learn/text-and-byte-order' },
      { title: 'A computer for lunar landing', body: 'The computer that flew to the Moon was one of the earliest large uses of integrated circuits. Its program was woven into its memory by hand, wire by wire.' },
      { title: 'A computer for a school desk', body: 'In 2012 the Raspberry Pi appeared: a whole computer on a card, sold for 25 to 35 dollars.', to: '/how-things-work/single-board-computer' },
    ] },
  ],
  parts: [
    'The same switch, built four times. Compare what each generation could do, and what stopped it.',
    { type: 'explorer', diagram: {
      label: 'Four generations of switches: relay, valve, transistor and integrated circuit.',
      nodes: { relay: ['Relay', 0, 0, 'matter'], valve: ['Valve', 1, 0, 'matter'], transistor: ['Transistor', 1, 1, 'matter'], chip: ['Integrated circuit', 0, 1, 'logic'] },
      links: ['relay>valve: no moving parts', 'valve>transistor: no glass, no heat', 'transistor>chip: many at once'],
    }, components: [
      { id: 'relay', name: 'Relay', purpose: 'Lets a small current switch another one.', how: 'A coil pulls a piece of iron, and the iron moves a contact.', technical: 'Switching takes milliseconds, and contacts wear out after many operations.', inputs: 'Current in a coil', outputs: 'An open or closed contact', connects: 'Other relays, by wires', common: 'Still used where a circuit must be truly separated', topic: 'relays-switches' },
      { id: 'valve', name: 'Valve', purpose: 'Switches and amplifies without moving parts.', how: 'A hot wire gives off electrons. A grid in their way lets them through or not, depending on its voltage.', technical: 'Fast enough for a million operations a second and more, but each needs watts just to stay hot.', inputs: 'A small voltage on the grid', outputs: 'A large change in current', connects: 'Sockets, so that it can be replaced', common: 'Today in some amplifiers and high-power transmitters', topic: 'evolution-of-computing' },
      { id: 'transistor', name: 'Transistor', purpose: 'Does the same in a crystal.', how: 'A voltage or current at one contact controls the flow between two others.', technical: 'Without a heater, power falls to a tiny fraction. Nothing burns out in normal use.', inputs: 'A small voltage or current', outputs: 'A controlled current', connects: 'At first by hand, later on a board', common: 'Everywhere', topic: 'diodes-transistors' },
      { id: 'chip', name: 'Integrated circuit', purpose: 'Makes many transistors and their connections together.', how: 'Light draws the pattern of each layer on a disc of silicon. All parts are made at the same time.', technical: 'The cost of a step is almost independent of the number of parts it makes. That single fact drives the whole history since 1960.', inputs: 'Signals on a few pins', outputs: 'The work of thousands to billions of switches', connects: 'A circuit board', common: 'In everything that has a plug or a battery', topic: 'chip-fabrication' },
    ] },
  ],
  system: [
    'Progress in one place moved the problem to another. That is the pattern to remember.',
    { type: 'mermaid', label: 'Faster switches made programming the bottleneck, stored programs made memory the bottleneck, denser chips made heat the bottleneck, and many cores made software the bottleneck.', caption: 'Each solution uncovered the next limit.', code: `flowchart TB
  A["Valves make<br/>calculating fast"] --> B["Setting up a problem<br/>takes days"]
  B --> C["Programs move<br/>into memory"]
  C --> D["Memory is too small<br/>and too slow"]
  D --> E["Chips make memory<br/>and processors dense"]
  E --> F["Heat stops<br/>the clock"]
  F --> G["Many cores:<br/>software must share work"]` },
    'You will meet each of these limits again. [[cache|Caches]] are the answer to slow memory. Pipelines and several cores are the answer to a clock that stands still. The stored program is the reason why an operating system can exist at all.',
  ],
  security: [
    'Old decisions were often made for a world that no longer exists. Some of today’s weaknesses are that old.',
    { type: 'concepts', items: [
      { name: 'Made before networks', body: 'Many early systems served a few people in one room who knew one another. Passwords, encryption and walls between programs came later, and had to be fitted to what was there.' },
      { name: 'Kept for compatibility', body: 'A feature that old programs need cannot simply be removed. It also remains available to attackers. Switching off what nobody uses is one of the cheapest protections.' },
      { name: 'Machines that stay', body: 'Factories, hospitals and power stations run equipment for decades. Updates end long before the machine does. Such systems need to be kept apart from networks.' },
      { name: 'Memory of the past', body: 'A tape, a disk or a chip may outlive every machine that can read it. Archives are lost in this way too, without any attacker.' },
    ] },
    ...technically('A documented example is the start-up of a PC. For decades it began by running the first 512 bytes of a disk, unchecked. Checking signatures at this point became usual only with UEFI and secure boot, about thirty years after the first IBM PC.'),
  ],
  takeaways: [
    'The idea of a programmable machine is older than electronics. What was missing was a switch that is fast and does not fail.',
    'Relays, valves, transistors and chips each removed the limit of the one before.',
    'The stored program, first run in 1948, turned the job of a machine into information.',
    'Moore’s law was an observation and a goal. Doubling every two years gives a thousandfold in twenty.',
    'Since about 2005, heat has limited the clock, so computers grow by doing several things at once.',
  ],
  check: { questions: [
    ask('stored', 'choice', 'What did the Manchester “Baby” do in 1948 that ENIAC at first could not?',
      wrong('Calculate with electrons and not with wheels', 'ENIAC did that already, with almost 18,000 valves.'),
      right('Keep its program in the same memory as its numbers', 'A new program no longer meant moving cables. It meant writing other numbers into memory.'),
      wrong('Work with transistors', 'Those came into computers some years later. The Baby used valves.')),
    ask('doubling', 'concept', 'The number of transistors doubles every two years. By what factor has it grown after 20 years?',
      wrong('About 20', 'That would be growth by the same amount each time. Doubling is faster.'),
      wrong('About 100', 'Count the doublings: there are ten of them, and 2 multiplied by itself ten times is more than 100.'),
      right('About 1,000', 'Ten doublings give 1,024. After another twenty years it is a million.')),
    ask('faster-pc', 'scenario', 'Someone replaces an eight-year-old PC by a new one with twice as many cores and the same clock. One old program runs no faster. What is the most likely reason?',
      right('The program uses only one core', 'More cores help only software that shares its work among them. Since clocks stopped rising, that is no longer free.'),
      wrong('Moore’s law has ended', 'The new chip has more transistors. This program just cannot use them.'),
      wrong('The old PC was broken', 'Two cores of about the same speed run one task in about the same time.')),
    ponder('switch', 'concept', 'Why did it matter so much that a transistor has no moving parts and no hot wire?', 'A computer needs thousands of switches that all work at the same time. If each fails rarely but there are 18,000 of them, something fails every day or two, as in ENIAC. Moving parts wear out and are slow, and hot wires burn out and need power. A transistor has neither, so far more of them can be used together before failures, heat and cost stop you. Reliability of the part decides the size of the machine.'),
    ponder('your-timeline', 'practice', 'Ask someone older than you which computers they used first, and write down year, memory and storage. How many doublings lie between their first machine and your phone?', 'Someone may remember a home computer from 1984 with 64 kilobytes of memory. A phone with 8 gigabytes has 131,072 times as much, if you count in powers of two. That is 2 to the power of 17, so 17 doublings. Over 40 years this is one doubling in about 2.4 years, which fits Moore’s observation surprisingly well for such different machines.'),
  ] },
  related: [
    { label: 'How a transistor is made', to: '/visualizations/chip-making', why: 'The step that made switches almost free.' },
    { label: 'What is a transistor?', to: '/learn/what-is-a-transistor', why: 'The switch that the whole story was waiting for.' },
    { label: 'Multicore, coherence and NUMA', to: '/learn/multicore-and-coherence', why: 'What came when the clock stopped rising.' },
  ],
  references: [
    cite('chmTimeline', 'Dates and figures for the Z3, ENIAC, the Manchester Baby, EDSAC, the 4004, the IBM PC, the iPhone and the Raspberry Pi, and the rebuilt engine of Babbage.'),
    cite('eniac', 'Valves, failures and set-up times of ENIAC, and its programmers.'),
    cite('firstTransistor', 'The invention of the transistor in 1947.'),
    cite('integratedCircuit', 'Jack Kilby’s circuit of September 1958.'),
    cite('mooreLaw', 'Moore’s prediction of 1965 and his correction of 1975.'),
    cite('appleM1', 'The 16 billion transistors of the M1.'),
  ],
} satisfies Lesson
