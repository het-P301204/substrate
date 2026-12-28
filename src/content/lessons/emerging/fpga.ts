import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'fpga',
  intro: {
    what: 'A field-programmable gate array (FPGA) is a chip with thousands to millions of small, equal building blocks and a dense net of wires between them. A file decides what each block does and which wires are joined. So the circuit is made after the chip.',
    why: 'Making a chip of your own costs a fortune and takes months, and a mistake in it stays for ever. An FPGA gives you real hardware on your desk today, and another one tomorrow, in the same piece of silicon.',
    problem: 'How can a finished chip become a different circuit without a single transistor being moved? And if the wires can be switched, how do you make sure that a signal still arrives in time?',
    where: 'In measuring instruments, mobile base stations, video equipment, network cards, satellites, medical devices, and on the desks of people who are designing a chip.',
    engineer: 'You will know what your description becomes, read a timing report, decide between FPGA, microcontroller, graphics processor and chip of your own, and protect the file that makes the product what it is.',
  },
  simple: [
    { type: 'statement', text: 'A huge wall of light switches and sockets, with cables behind it that can be plugged in anywhere. You do not write instructions for it. You wire it.' },
    'A processor is a cook who reads a recipe, line after line. An FPGA is a kitchen that you rebuild for one dish. There is no recipe left to read, because the arrangement itself does the work. Everything in it happens **at the same time**.',
    'How can one block be any kind of gate? By a simple trick: it does not calculate at all. It **looks up**. Inside is a tiny table that says for every combination of inputs what should come out. If you want an AND gate, you write the table of AND into it. If you want “at least two of three”, you write that. The block stays the same, only the entries change. Such a stored [[truth-table]] is called a **lookup table**.',
    'The other half are the wires. They run along and across the whole chip, and at each crossing there are small electronic switches. Another set of entries says which of them are closed.',
    'All these entries together are one file, the **bitstream**. When the device is switched on, the file is loaded, and within a fraction of a second the chip is a video converter, a radio or a small processor. Most FPGAs forget it when the power goes, and load it again at the next start.',
    'The freedom has a price. Switches and tables need room and energy, and signals through many switches are slower than through a straight wire. If you need ten million equal pieces, a chip made for the purpose is better.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Lookup table (LUT)', body: 'A small memory whose address is formed by the inputs. With four inputs it has 16 entries and can be any gate with four inputs.' },
      { name: 'Flip-flop', body: 'Stores one bit at the beat of the clock. Nearly every lookup table has one beside it.' },
      { name: 'Logic cell', body: 'One lookup table, one flip-flop and a fast path for the carry when adding.' },
      { name: 'Routing', body: 'The wires between the cells and the switches that join them. It takes up most of the area.' },
      { name: 'Hard block', body: 'A part that is built in for good because everybody needs it: memory, multipliers, clock circuits, sometimes whole processors.' },
      { name: 'Hardware description language (HDL)', body: 'Text that describes a circuit, for example in [[verilog|Verilog]]. It looks like a program and means something else: every line exists at the same time.' },
      { name: 'Bitstream', body: 'The file with all entries for tables, switches and hard blocks.' },
      { name: 'Slack', body: 'The time that is left over when a signal arrives before the next beat of the clock. If it is negative, the circuit is too slow.' },
    ] },
    'The sizes differ enormously. The smallest member of Lattice’s iCE40 LP/HX family has 384 logic cells, the largest 7,680. The Artix-7 35T from AMD has 5,200 so-called slices with four larger tables of six inputs in each. That is 20,800 tables, and the largest FPGAs have millions.',
  ],
  inside: [
    'An alarm should sound if at least two of three sensors agree. One sensor alone may be mistaken. We follow this wish through one single logic cell.',
    { type: 'walk', title: 'Two of three, in one cell', diagram: {
      label: 'A configuration file fills a table with 16 bits when the device starts. Three sensors choose one of the entries through a selector. A flip-flop takes over the result at the beat of a clock and passes it on to the wires.',
      nodes: { sensors: ['Three sensors', 0, 0, 'machines'], selector: ['Selector', 1, 0, 'logic'], flop: ['Flip-flop', 2, 0, 'logic'], out: ['Alarm output', 3, 0, 'machines'], file: ['Bitstream', 0, 1, 'code'], table: ['16 stored bits', 1, 1, 'logic'], clock: ['Clock', 2, 1, 'matter'] },
      links: ['file>table: at the start', 'sensors>selector: address', 'table>selector', 'selector>flop: 0 or 1', 'clock>flop: when', 'flop>out'],
    }, steps: [
      { title: 'Fill the table', body: 'At the start, 16 bits are written into the cell. They contain the answer to every question that can come.', technical: 'For this circuit the tool wrote the hexadecimal number FCC0. In binary that is 1111 1100 1100 0000.', at: ['file', 'table'] },
      { title: 'The sensors choose', body: 'The three signals together form a number, and it picks one of the entries. If the first and the third report something and the second does not, the entry for this case is read. It is 1.', technical: 'The tool connected a, b and c to the inputs 3, 2 and 1 and set input 0 to 0. So a = 1, b = 0, c = 1 gives the address 1010, which is 10. Bit 10 of FCC0 is 1.', at: ['sensors', 'selector', 'table'] },
      { title: 'All gates are equally fast', body: 'It does not matter whether the table contains a simple AND or something strange. Looking up takes the same time.', technical: 'AMD’s manual states this in so many words: the delay of a lookup table does not depend on the function in it.', at: ['selector'] },
      { title: 'Wait for the beat', body: 'While the sensors change, the output of the table may flicker for a moment. The flip-flop looks only at the beat of the clock. If everything is calm at that moment, it stores a clean 0 or 1.', technical: 'Real sensors do not keep step with the clock. In a product, each of them first passes two flip-flops in series. They are left out here to keep the example to one cell.', at: ['clock', 'flop'] },
      { title: 'On into the net', body: 'The result travels over switched wires to a pin or to other cells.', at: ['flop', 'out'] },
    ] },
    'This is the description from which the tools made it:',
    { type: 'code', language: 'verilog', title: 'The circuit as text', code: 'module vote (input clk, input a, input b, input c, output reg alarm);\n  wire most = (a & b) | (a & c) | (b & c);\n  always @(posedge clk)\n    alarm <= most;\nendmodule', notes: [
      { line: 2, text: 'Three ANDs and two ORs in the text. In the chip there is one table, and not five gates.' },
      { line: 3, text: 'At each rising edge of the clock. This is what turns “alarm” into a flip-flop.' },
      { line: 4, text: 'Take over. Between two beats, the old value stays.' },
    ] },
    'We gave this text to the open tools Yosys and nextpnr, for a Lattice iCE40 HX1K. Result: one lookup table and one flip-flop, in one of 1,280 logic cells. The bitstream has 32,220 bytes. A design that filled 227 cells gave a file of exactly the same size, because the file always describes the whole chip. (We ran the tools. We did not load the file into a real chip.)',
  ],
  deep: [
    ...simply(
      'How does text become a circuit? In four steps. First, a program works out which tables and flip-flops are needed: **synthesis**. Then it chooses a place on the chip for each: **placement**. Then it looks for a way through the net of wires for each connection: **routing**. Finally all decisions are written into a file.',
      'With a program for a processor, the translation takes seconds. Here it may take minutes, and hours for a large chip, because the tool tries out many arrangements. It is like seating thousands of guests in such a way that everybody who wants to talk sits close together.',
      'Why does nearness matter? The clock beats, for example, 125 million times a second. From one beat to the next there are 8 billionths of a second. In this time a signal has to leave a flip-flop, pass its tables, cross all wires and be at rest at the next flip-flop. If it arrives too late, the old value is stored, and the circuit is wrong: sometimes, on a hot day, in one device out of ten. Such faults are horrible to find.',
      'So the tool adds up the times for every path and reports the worst. If there is time left, all is well. If something is missing, there is a classic remedy: place a flip-flop in the middle, as a stopover. Each half is then short enough. The result arrives one beat later, but the beat can be quicker. It is the principle of an assembly line.',
      { type: 'expand', title: 'Can I put a processor into an FPGA?', text: 'Yes, and it is done often. A small processor with an open instruction set such as RISC-V fits into a cheap FPGA. It is slower than a finished one for the same money. It makes sense if you want to learn how a processor works, or if you need one with a special instruction, or a few hundred cells are left over for the simple tasks beside your real circuit.' },
    ),
    ...technically(
      '**What a tool really reports.** We described a circuit that adds four numbers of 32 bits in one clock cycle, and asked for 125 MHz, a period of 8 ns. A second version stores the two partial sums in registers and adds them in the next cycle. Both were placed and routed for the same iCE40 HX1K:',
      { type: 'code', language: 'text', title: 'Two versions, one target of 8 ns', code: '                         in one cycle     with a stopover\nin tables and flip-flops    5.59 ns           4.89 ns\nin wires                    3.30 ns           1.81 ns\nslowest path                8.88 ns           6.69 ns\nslack at 8 ns              -0.88 ns          +1.31 ns\nhighest clock              112.6 MHz         149.4 MHz\nlogic cells                  286               227\nresult after                 1 cycle           2 cycles', notes: [
        { line: 3, text: 'A good third of the time is spent on wires, and before placement nobody knows how much it will be. The two parts are rounded, so their sum may differ in the last digit.' },
        { line: 5, text: 'Negative: the circuit does not work reliably at 125 MHz. The tool ends with an error.' },
        { line: 7, text: 'It even became smaller here: 98 tables in place of 157. To add four numbers in one cycle, the tool first folds them into two with extra tables. With a stopover, three plain additions are enough, and the 64 new flip-flops lie in cells whose tables are used anyway. That is no rule.' },
        { line: 8, text: 'The price. If the result is needed at once, a stopover does not help.' },
      ] },
      'The path begins with the time from the clock edge to the output of the flip-flop, and ends with the setup time of the next, during which the input has to be calm. Both are contained in the first line. Slack is the time at which the data is **required** minus the time at which it **arrives**:',
      { type: 'formula', tex: 's = \\frac{1}{f} - t_{path}', inputs: [
        { symbol: 'f', name: 'clock frequency', unit: 'Hz', min: 1e7, max: 5e8, value: 1.25e8, log: true },
        { symbol: 'tpath', name: 'slowest path, with clock-to-output and setup', unit: 's', min: 1e-9, max: 3e-8, value: 8.88e-9, log: true },
      ], result: { symbol: 's', name: 'slack', unit: 's', of: (v) => 1 / v.f - v.tpath }, say: (v, s) => `${s < 0 ? 'Too slow. Shorten the path, insert a register, or lower the clock.' : 'The path meets its target.'} The highest clock for this path is ${(1e-6 / v.tpath).toFixed(1)} MHz.` },
      'A real report also subtracts an allowance for the clock’s own inaccuracy and considers that the clock does not reach both flip-flops at the same instant. The calculation is done for the slowest silicon, the highest temperature and the lowest voltage. A second check, for **hold**, asks whether data arrives too early. A slower clock does not cure that. Reaching positive slack on all paths is called timing closure.',
      '**The tool only checks what you tell it.** The target frequency stands in a constraints file. If it is missing, everything looks fine. Signals that come from outside or from another clock are not covered by the sum. They need two flip-flops in series, and for several bits a handshake or a queue, as described in the lesson on [circuits that remember](/learn/circuits-that-remember).',
      '**Write for the building blocks.** A table for each bit of memory would be a waste, so large arrays belong into block memory, and multiplications into the multipliers that are built in. Tools recognise both, if the text is written in the usual form. Loops do not run in time. They are unrolled into copies of hardware. Division, or a loop with a hundred copies, can fill a chip.',
      '**The price of freedom, measured.** A much cited study from 2007 compared an FPGA and standard-cell chips, both in 90 nm technology. For circuits made only of tables and flip-flops, the FPGA needed on average 35 times the area, three to four times the delay and about 14 times the dynamic power. With hard blocks, the gap in area fell to 18 for the circuits tested. The figures are old. The direction still holds, and it explains why modern FPGAs contain more and more fixed blocks.',
    ),
  ],
  world: [
    'When is an FPGA the right choice? Compare it with its three rivals.',
    { type: 'concepts', items: [
      { name: 'Against a microcontroller', body: 'A microcontroller costs little, is programmed quickly and saves energy when idle. It does one thing after another. If ten signals have to be watched at once, within billionths of a second, the FPGA wins. For a thermostat it would be a waste.' },
      { name: 'Against a graphics processor', body: 'A GPU has far more raw power for numbers and is easier to program. But it wants large portions of data, and its answer comes when it comes. An FPGA can handle each value as it arrives, with the same delay every time.' },
      { name: 'Against a chip of your own', body: 'An application-specific chip (ASIC) is smaller, faster and more frugal. It pays off only in large numbers, takes a long time, and cannot be repaired. Many are tested on FPGAs first.' },
    ] },
    { type: 'examples', items: [
      { title: 'An oscilloscope', body: 'Billions of samples a second must be stored and compared with the trigger at the same time. No processor could keep up.', to: '/learn/debugging-hardware' },
      { title: 'A mobile base station', body: 'Radio signals for many antennas are calculated in parallel. The standard goes on developing, and the circuit can be updated.' },
      { title: 'A space probe', body: 'Few pieces, long life, changes on the way. Radiation can flip bits in the configuration, so special types and constant checking are needed.' },
      { title: 'Testing a processor', body: 'Before a chip is made, its design runs in FPGAs, slower than the real one, and fast enough to start an operating system.', to: '/learn/how-chips-are-made' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Pins, logic cells, block memory and multipliers are joined by switchable wiring. A clock network drives the cells. A flash memory outside fills the configuration memory, and that sets the wiring.',
      nodes: { pins: ['Pins', 0, 0, 'machines'], wiring: ['Switchable wiring', 1, 0, 'connection'], cells: ['Logic cells', 2, 0, 'logic'], clocks: ['Clock network', 3, 0, 'matter'], flash: ['Flash memory', 0, 1, 'code'], config: ['Configuration', 1, 1, 'code'], ram: ['Block memory', 2, 1, 'logic'], mult: ['Multipliers', 3, 1, 'logic'] },
      links: ['pins<>wiring', 'wiring<>cells', 'clocks>cells: beat', 'flash>config: at the start', 'config>wiring: sets switches', 'wiring<>ram', 'wiring<>mult'],
    }, components: [
      { id: 'pins', name: 'Pins', purpose: 'Connect to the world.', how: 'Each pin can be an input or an output, with several voltages and speeds.', technical: 'Pins are grouped in banks with a common supply. Many contain registers, so that outside timing does not depend on inner wiring.', inputs: 'Signals from the board', outputs: 'Signals to the board', connects: 'Wiring', topic: 'gpio', fails: 'If a bank gets the wrong voltage, it can be damaged. Check the plan of pins before the board is made.' },
      { id: 'wiring', name: 'Switchable wiring', purpose: 'Joins everything.', how: 'Bundles of short and long wires, with switches at the crossings.', technical: 'In the iCE40, wires span 2, 5 or 13 blocks. The tool prefers long ones for distance and short ones for neighbours.', inputs: 'Outputs of all blocks', outputs: 'Inputs of all blocks', connects: 'All other parts', topic: 'fpga', fails: 'If a design is too full, there are no ways left. Above about 80% it becomes hard, as a rule of thumb.' },
      { id: 'cells', name: 'Logic cells', purpose: 'Decide and remember.', how: 'A table and a flip-flop. Several cells form a block with short connections inside.', technical: 'Eight cells with four inputs in one block of the iCE40. In AMD’s 7 series, a block has eight tables with six inputs and sixteen flip-flops.', inputs: 'Three to six signals each', outputs: 'One or two bits', connects: 'Wiring and clock', topic: 'logic-gates' },
      { id: 'clocks', name: 'Clock network', purpose: 'Gives the beat.', how: 'Its own wires bring the clock to all cells at almost the same time.', technical: 'Built-in circuits (phase-locked loops) make other frequencies from one crystal. Never lead a clock through ordinary logic.', inputs: 'A crystal', outputs: 'Clocks for all areas', connects: 'Cells', topic: 'clock-signals' },
      { id: 'flash', name: 'Flash memory', purpose: 'Keeps the bitstream.', how: 'A small chip beside the FPGA. After power-on, the FPGA reads it by itself.', technical: 'Some FPGAs carry this memory in the same package, others are fed by a processor.', inputs: 'The file from the factory or an update', outputs: 'The bitstream', connects: 'Configuration', topic: 'nand-flash', fails: 'If an update is interrupted, there is no valid circuit. Keep a second, tested version that is loaded in this case.' },
      { id: 'config', name: 'Configuration', purpose: 'Holds all decisions.', how: 'Millions of memory cells, each of which holds one switch or one entry of a table.', technical: 'The bitstream of the Artix-7 35T has 17,536,096 bits, about 2.2 MB. A small iCE40 with 1,280 cells takes typically 53 ms to load it from its own memory.', inputs: 'Bitstream', outputs: 'The circuit', connects: 'Wiring, cells, hard blocks', topic: 'ram-rom' },
      { id: 'ram', name: 'Block memory', purpose: 'Stores larger amounts.', how: 'Fixed blocks of some kilobits each, with two doors so that writing and reading can happen together.', inputs: 'Addresses and data', outputs: 'Data, one beat later', connects: 'Wiring', topic: 'ram-rom' },
      { id: 'mult', name: 'Multipliers', purpose: 'Multiply without using up tables.', how: 'Fixed circuits that multiply and add in one beat.', technical: 'Filters for radio and sound consist almost entirely of them. The smallest FPGAs have none.', inputs: 'Two numbers and a sum', outputs: 'A new sum', connects: 'Wiring', topic: 'alu-control-unit' },
    ] },
  ],
  system: [
    'From an idea to a running circuit, with the checks between the steps. A mistake costs minutes in simulation and days on the bench.',
    { type: 'mermaid', label: 'Verilog text is simulated, then synthesised, placed and routed, checked for timing, and written into a bitstream. If the timing fails, one goes back to the text.', caption: 'Simulate first. Then let the tools build.', code: `flowchart LR
  V["Text in Verilog"] --> S["Simulation:<br/>is it right?"]
  S --> Y["Synthesis:<br/>tables, flip-flops"]
  Y --> P["Place and route:<br/>where, which wires"]
  P --> T{"Slack<br/>positive?"}
  T -->|no| V
  T -->|yes| B["Bitstream"]
  B --> F["Flash memory<br/>on the board"]` },
    'The great difference from software: when something is wrong, you cannot simply print a value. You see only what reaches a pin, unless you build in a recorder for signals, which takes cells and changes the timing. That is why people who work with FPGAs spend more time on simulation than on the circuit.',
    'In many products, processor and FPGA share the work. The processor does the menus, the network and everything that is complicated and not urgent. The FPGA does the few things that must never be late. There are chips with both under one roof.',
  ],
  security: [
    'With an FPGA, the circuit is a file. It can therefore be copied, read and changed like a file, often from a flash chip that lies open on the board.',
    { type: 'concepts', items: [
      { name: 'Copying', body: 'Somebody reads the flash and builds the same product. Encryption of the bitstream prevents that, if the key is stored inside the FPGA and nowhere else.' },
      { name: 'Changing', body: 'A changed bitstream is changed hardware, and no software on the device notices. So the FPGA must check a signature or a code of authenticity before it accepts the file. Encryption alone does not replace that.' },
      { name: 'Old versions', body: 'A genuine but outdated file with a known fault also has a valid signature. Allow for a version counter if the chip offers one.' },
      { name: 'Service connections', body: 'Through the debug interface, a circuit can be loaded and read back in many devices. Switch off reading back, and close what is not needed in the finished product.' },
      { name: 'Flipped bits', body: 'Radiation or a fault can change the configuration while it is running. Critical devices keep reading it back, compare checksums, and repair it.' },
    ] },
    'Protections age, too. In 2020, researchers published a flaw in the bitstream encryption of the Xilinx 7 series (now AMD). It lies in fixed silicon and cannot be repaired with an update. Whoever reaches the configuration interface can obtain the content and change it. The newer UltraScale types were not affected by this. The remedies are around the chip: keep the interface out of reach, also from the network, and do not make the safety of the whole product depend on this one lock.',
    ...technically('Read the advisories of the maker for your exact type, and look at which fuses have to be set. An example: in 2024, AMD reported that in UltraScale and UltraScale+ FPGAs, signature checking by RSA could be bypassed if encryption was not enforced by a fuse as well. With both enforced, this problem did not occur. Such settings are made once in production and cannot be undone, so they belong in the test plan. For long-lived products, note early whether the check in the chip uses a method that a quantum computer would break: it cannot be replaced later.'),
  ],
  takeaways: [
    'An FPGA does not run a program. A file turns it into a circuit in which everything happens at once.',
    'A lookup table can be any gate, because it stores the answers. Flip-flops remember, switches join the wires.',
    'Synthesis chooses the building blocks, placement and routing give them places and wires, and all is written into the bitstream.',
    'Slack is required time minus arrival time. Negative slack means that the circuit is unreliable at this clock.',
    'A register in the middle makes the clock faster and the result one cycle later.',
    'Encrypt and authenticate the bitstream, protect the interface, and follow the advisories of the maker.',
  ],
  check: { questions: [
    ask('entries', 'choice', 'How many entries does a lookup table with six inputs have?',
      wrong('6', 'That is the number of inputs. Each combination of them needs its own answer.'),
      wrong('12', 'Two for each input would be enough only if the inputs did not act together.'),
      right('64', '2 × 2 × 2 × 2 × 2 × 2 = 64 combinations, and one stored bit for each.')),
    ask('slack-sum', 'choice', 'The clock runs at 100 MHz. The slowest path, setup time included, takes 11.2 ns. How large is the slack?',
      right('−1.2 ns', 'The period is 10 ns. 10 − 11.2 = −1.2. The circuit is not reliable at this clock.'),
      wrong('+1.2 ns', 'The size is right and the sign is not. The data comes after it is needed.'),
      wrong('11.2 ns', 'That is the path. Slack is what remains of the period.')),
    ask('sometimes', 'scenario', 'Your circuit works in simulation and on the desk. In a warm cabinet it gives a wrong result now and then. The report shows a slack of −0.4 ns. What do you do?',
      wrong('Run the simulation for longer until the fault appears', 'An ordinary simulation of the text knows nothing of delays. It will never show this fault.'),
      wrong('Load the bitstream once more, since it was probably damaged', 'A damaged file would not work better when it is cool.'),
      right('Shorten the slowest path with a register or lower the clock, until the slack is positive', 'Heat makes the path slower. The report had predicted it.')),
    ask('parallel', 'concept', 'In a Verilog text, there are two “always” blocks, one below the other. Which is carried out first?',
      wrong('The upper one, because the text is read from top to bottom', 'That holds for programs. Here the text describes hardware.'),
      right('Neither. Both are circuits and work at the same time', 'Each becomes tables and flip-flops of its own. The order in the text has no meaning in time.'),
      wrong('The shorter one, because it needs fewer cells', 'The number of cells does not decide the order. There is none.')),
    ponder('table', 'practice', 'Fill a lookup table with three inputs a, b, c for a stairway light: it is on if an odd number of the three switches is on. Write the eight entries in the order from abc = 000 to 111. How many gates did you need?', 'An odd number of ones means one or three. 000 → 0, 001 → 1, 010 → 1, 011 → 0, 100 → 1, 101 → 0, 110 → 0, 111 → 1. So the entries are 0 1 1 0 1 0 0 1. With gates, this would be two XOR gates. In the FPGA it is one table, exactly as large and as fast as for a simple AND.'),
    ponder('choose', 'scenario', 'A maker of machines wants to read twelve position sensors at the same time every microsecond and to stop a motor at once if two of them contradict each other. There will be 300 machines. The display and the network connection also have to be served. What do you recommend?', 'An FPGA for the sensors and the stop, because all twelve inputs can be watched in parallel and the reaction always takes the same few clock cycles, whatever the display is doing. For the display and the network I would use a microcontroller or a processor beside it, or a chip that contains both, since such tasks are far easier in software. A chip of our own is out of the question for 300 pieces. Before that, I would check whether a microcontroller with suitable timer inputs is enough. The stop must work even if the processor hangs, and the bitstream must be authenticated.'),
  ] },
  related: [
    { label: 'Build with logic gates', to: '/lab/digital-logic/logic-gates', why: 'Complete truth tables, the content of every lookup table.' },
    { label: 'Store a number', to: '/lab/digital-logic/memory-register', why: 'What a flip-flop does between two beats.' },
    { label: 'Flip-flop, register and counter', to: '/visualizations/clocked-circuits', why: 'Storage that looks only at the edge of the clock.' },
    { label: 'Circuits that remember', to: '/learn/circuits-that-remember', why: 'Setup time, state machines, and signals from outside.' },
    { label: 'How chips are made', to: '/learn/how-chips-are-made', why: 'What it takes to get a chip of your own.' },
    { label: 'Roots of trust', to: '/learn/roots-of-trust', why: 'Who checks the first file, and with which key.' },
  ],
  references: [
    cite('ice40', 'Sizes of the family, the logic cell with a table of four inputs, wires, and loading times.'),
    cite('amdClb', 'Tables with six inputs, slices, flip-flops, and the delay that does not depend on the function.'),
    cite('amdConfig', 'The length of the bitstream for each device, and the places for the key.'),
    cite('vivadoTiming', 'How slack is defined for setup and hold.'),
    cite('fpgaAsicGap', 'Area, delay and power of FPGAs and standard-cell chips in 90 nm.'),
    cite('starbleed', 'The flaw in the bitstream encryption of the 7 series, its limits and countermeasures.'),
    cite('amdRsaAdvisory', 'The advisory about signature checking in UltraScale devices.'),
  ],
} satisfies Lesson
