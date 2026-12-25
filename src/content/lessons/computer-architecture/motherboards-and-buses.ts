import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'motherboards-and-buses',
  intro: {
    what: 'The motherboard is the large circuit board that holds a computer together. It gives every part its power, and connects each of them to the processor by roads of very different width.',
    why: 'A processor alone can do nothing. It needs memory, drives, a screen, a network, and a dozen voltages. Somebody has to bring all that together in a way that parts from many makers can be exchanged.',
    problem: 'A graphics card moves tens of gigabytes a second, a keyboard a few bytes. Giving everyone the widest road would be impossible, because a processor has only so many contacts. So the roads have to be shared out wisely.',
    where: 'In desktop PCs, laptops and servers. In phones and tablets, most of it has moved into a single chip, but the same roles are still there.',
    engineer: 'When you build, extend or repair a computer, the questions are always the same: does it fit the socket, are there enough lanes, is the power sufficient, and which slot shares its road with which other one?',
  },
  simple: [
    { type: 'statement', text: 'Think of a small town with a town hall in the middle.' },
    'The town hall is the **processor**. Next to it stands the archive, the **memory**, joined by a short, extremely wide road. A motorway leads to the big factory, the **graphics card**. Another one goes to the fast warehouse, the **SSD**.',
    'All the small shops, the keyboard, the mouse, the sound, the network, do not get a motorway each. They stand around a **market square**, and one shared road leads from there to the town hall. On a motherboard, that square is a chip of its own: the **chipset**.',
    'The town also needs electricity. The power station delivers 12 volts. The town hall wants about one volt, and more than a hundred amperes when it is busy. So around it stand small transformer stations, in a dense ring. They are the metal blocks you can see beside the processor.',
    'And there is a caretaker who is up before everyone else, unlocks the doors and switches on the lights. That is the **firmware chip**, a tiny part with eight legs that you would easily overlook.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Socket', body: 'The frame with over a thousand contacts that holds the processor. A processor fits only the socket it was made for.' },
      { name: 'Chipset', body: 'A chip that collects the slower connections and passes them on to the processor.' },
      { name: 'Lane', body: 'One private road of PCI Express: a pair of wires in each direction. Slots have 1, 4, 8 or 16 of them.' },
      { name: 'Bus', body: 'A connection for data between parts. Old ones were shared by all. Most new ones join just two.', term: 'bus' },
      { name: 'Voltage regulator', body: 'Turns the 12 volts of the power supply into what the processor needs. Its short form is VRM.' },
      { name: 'Expansion card', body: 'A part in a slot, for whatever the board does not have.' },
    ] },
    'Boards used to have a true **bus**: one bundle of wires on which all cards took turns, like people in one conversation. Today’s connections are **point to point**. Every device has its own lanes, talks whenever it likes, and disturbs nobody.',
    { type: 'table', id: 'connections' },
  ],
  inside: [
    { type: 'walk', title: 'Who hangs on what', diagram: {
      label: 'The processor in the middle, joined directly to memory, graphics card and a fast SSD. The chipset hangs on it with one link, and carries network, sound, USB and further drives.',
      nodes: { memory: ['Memory slots', 0, 0, 'connection'], cpu: ['Processor', 1, 0, 'logic'], gpu: ['Graphics slot', 2, 0, 'logic'], vrm: ['Voltage regulators', 0, 1, 'matter'], chipset: ['Chipset', 1, 1, 'code'], ssd: ['Fast SSD', 2, 1, 'connection'], usb: ['USB and SATA', 0, 2, 'connection'], network: ['Network', 1, 2, 'connection'], sound: ['Sound', 2, 2, 'machines'] },
      links: ['memory<>cpu: channels', 'cpu<>gpu: 16 lanes', 'vrm>cpu: about 1 V', 'cpu<>chipset: 4 or 8 lanes', 'ssd<>cpu: 4 lanes', 'chipset<>usb', 'chipset<>network', 'chipset<>sound'],
    }, steps: [
      { title: 'Power first', body: 'The power supply delivers 12 volts through thick cables. Beside the socket, regulators turn this into about one volt, and follow within microseconds when the processor suddenly wants more.', technical: 'A multiphase buck converter. Its phases switch one after the other, so that their ripple partly cancels and each carries only a share of the current.', at: ['vrm', 'cpu'] },
      { title: 'The shortest road: memory', body: 'The memory slots stand close to the socket, and their traces are all equally long. The controller for them sits in the processor itself.', at: ['memory', 'cpu'] },
      { title: 'The wide road: graphics', body: 'The long slot has sixteen lanes, straight from the processor. A graphics card fetches its data through them.', technical: 'The slot can also supply up to 75 W. Anything beyond that comes through extra cables.', at: ['cpu', 'gpu'] },
      { title: 'A road for the fast drive', body: 'Usually one slot for an SSD is also joined directly to the processor, with four lanes. It is the best place for the drive with your system.', technical: 'The slot has the shape M.2, and the drive speaks NVMe over PCI Express. M.2 can also carry SATA, so the shape alone does not tell you the speed.', at: ['cpu', 'ssd'] },
      { title: 'The market square', body: 'Everything else hangs on the chipset: more drives, USB, network, sound. All of it shares one link to the processor.', technical: 'The link is itself a kind of PCI Express with four or eight lanes. If two SSDs behind it copy to each other through memory, it can become the bottleneck.', at: ['chipset', 'usb', 'network', 'sound', 'cpu'] },
      { title: 'Data without the processor', body: 'Devices do not hand over their data byte by byte. They write it straight into memory, and only report when they are done.', technical: '[[dma|DMA]]. A guard in the processor, the IOMMU, translates the addresses of devices and blocks what they have no business with.', at: ['ssd', 'network', 'cpu', 'memory'] },
    ] },
    'So for every part, two questions decide how fast it can be: how many lanes does it have, and does it hang on the processor itself or on the shared square?',
  ],
  deep: [
    ...simply(
      'What if you put a fast card into a slow slot? It works. Both sides agree at the start on the best speed and the largest number of lanes that both can manage. An old card runs in a new slot, and a new one in an old slot, only not at full speed. That is one of the reasons why PCI Express has lasted so long.',
      'Plugs are a source of confusion. The same USB-C socket can be slow or extremely fast, can charge a laptop or not, and may or may not carry a picture. The shape says nothing. You have to look at the small print or the symbol beside it.',
      'And the size of the board? It decides how many slots there are, and hardly anything about speed. A tiny board can hold the same processor as a huge one.',
      { type: 'expand', title: 'Why can I not simply put a new processor on my old board?', text: 'The contacts have to fit, the regulators have to supply enough current, and the firmware has to know the new processor. If the maker keeps a socket for several years, a firmware update is sometimes all you need. Otherwise board and processor have to be exchanged together, and often the memory as well.' },
    ),
    ...technically(
      '**PCI Express in numbers.** Each lane carries a certain number of transfers a second, one bit each, in both directions at once. A small part is lost to the coding: versions 1 and 2 send 10 bits for 8, versions 3 to 5 send 130 for 128.',
      { type: 'formula', tex: 'B = \\frac{n \\cdot r \\cdot e}{8}', inputs: [
        { symbol: 'n', name: 'lanes', unit: '', min: 1, max: 16, value: 4, step: 1 },
        { symbol: 'r', name: 'transfers per second and lane', unit: 'T/s', min: 2.5e9, max: 3.2e10, value: 1.6e10, step: 5e8 },
        { symbol: 'e', name: 'useful share of the bits', unit: '', min: 0.8, max: 1, value: 0.985, step: 0.005 },
      ], result: { symbol: 'B', name: 'bytes per second in each direction', unit: 'B/s', of: (v) => (v.n * v.r * v.e) / 8 }, say: (v, r) => `${(r / 1e9).toPrecision(3)} GB/s each way, before packet headers take a few percent. ${v.n === 4 ? 'Four lanes are what an SSD gets.' : v.n === 16 ? 'Sixteen lanes are what a graphics card gets.' : 'A slot may look longer than it is: count the lanes in the manual.'}` },
      { type: 'code', language: 'text', title: 'Generations, for one lane and for sixteen', code: 'version   transfers   one lane    16 lanes\n3.0       8 GT/s      0.98 GB/s   15.8 GB/s\n4.0       16 GT/s     1.97 GB/s   31.5 GB/s\n5.0       32 GT/s     3.94 GB/s   63.0 GB/s', notes: [
        { line: 2, text: 'Each version doubles the one before. So four lanes of version 5 carry as much as sixteen of version 3.' },
        { line: 3, text: 'NVIDIA quotes 64 GB/s for sixteen lanes of version 4. That counts both directions together, and leaves out the coding.' },
      ] },
      '**How a device is found.** After reset, the firmware or the kernel asks every possible place on the tree of links who is there. Each device answers with the numbers of its maker and type, and says how much address space it needs. It then gets a range of addresses. From then on, a driver reaches it with ordinary loads and stores.',
      '**SATA** was made for disks: one cable, 6 Gbit/s, coded 10 bits for 8, so about 600 MB/s at best. **NVMe** is no plug but a language. Drive and processor share queues in main memory, up to thousands of commands deep, which suits flash chips that can work on many things at once.',
      '**Thunderbolt and USB4** send several languages through one USB-C cable: PCI Express, DisplayPort and USB, cut into packets. The USB-IF names up to 80 Gbit/s for certified cables. Because PCI Express is among them, a device outside the case gets the same abilities as a card inside, and needs the same guard.',
      '**Power.** The regulators have to deliver enormous currents at low voltage. 120 W at 1.1 V are about 110 A. That is why a processor uses hundreds of its contacts for nothing but supply and ground.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Desktop PC', body: 'Everything can be exchanged. Look for the slot nearest to the processor: it usually has the sixteen direct lanes.', to: '/how-things-work/desktop-pc' },
      { title: 'Laptop', body: 'The same parts, soldered and packed flat. Often only the SSD and sometimes the memory can be exchanged.', to: '/how-things-work/laptop' },
      { title: 'Server', body: 'Two sockets, a hundred lanes and more, and a small extra computer that watches over the board even when the server is off.', to: '/how-things-work/rack-server' },
      { title: 'Phone', body: 'Processor, chipset, graphics and radio control are blocks of one chip. The roads between them are a thousand times shorter.', to: '/how-things-work/smartphone' },
      { title: 'Raspberry Pi 5', body: 'It has a small chip for its connections, joined to the processor by PCI Express. A chipset in miniature.', to: '/how-things-work/case-studies/raspberry-pi-5' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a motherboard: socket, regulators, memory slots, slots for cards, chipset, firmware chip, controllers for network and sound, and connectors for drives.',
      nodes: { slots: ['Memory slots', 0, 0, 'connection'], socket: ['Socket', 1, 0, 'logic'], pcie: ['Card slots', 2, 0, 'connection'], vrm: ['VRM', 0, 1, 'matter'], chipset: ['Chipset', 1, 1, 'code'], m2: ['M.2 slot', 2, 1, 'connection'], firmware: ['Firmware chip', 0, 2, 'code'], nic: ['Network controller', 1, 2, 'connection'], audio: ['Audio controller', 2, 2, 'machines'] },
      links: ['slots<>socket', 'socket<>pcie', 'vrm>socket', 'socket<>chipset', 'm2<>chipset', 'chipset<>firmware', 'chipset<>nic', 'chipset<>audio'],
    }, components: [
      { id: 'socket', name: 'Socket', purpose: 'Connects the processor.', how: 'Springs or pins press against more than a thousand contacts. A lever holds the chip down evenly.', technical: 'Most contacts carry supply and ground. The rest are memory channels, PCI Express lanes and control signals.', inputs: 'Power, data', outputs: 'Data', connects: 'Everything', common: 'LGA sockets, named after their number of contacts', topic: 'motherboards-chipsets' },
      { id: 'vrm', name: 'VRM', purpose: 'Makes the voltage for the processor.', how: 'Switches the 12 volts on and off hundreds of thousands of times a second, and smooths the result with coils and capacitors.', technical: 'The processor tells it by a small serial bus which voltage it wants at the moment. If the regulators become too hot, the processor has to slow down.', inputs: '12 V', outputs: 'About 0.6 to 1.4 V, at up to hundreds of amperes', connects: 'Power supply and socket', common: 'Under the metal blocks beside the socket', topic: 'power-regulation' },
      { id: 'slots', name: 'Memory slots', purpose: 'Hold the memory modules.', how: 'Two or four, belonging to two channels. The manual says which to fill first.', inputs: 'Commands and data', outputs: 'Data', connects: 'The processor directly', topic: 'main-memory' },
      { id: 'pcie', name: 'Card slots', purpose: 'Room for extensions.', how: 'Graphics, fast network, sound, more drives. Short cards also work in long slots.', technical: 'The mechanical length and the number of connected lanes can differ. A long slot may have only four.', inputs: 'Data and up to 75 W', outputs: 'Data', connects: 'Processor or chipset', topic: 'bus-architecture' },
      { id: 'chipset', name: 'Chipset', purpose: 'Collects the slower connections.', how: 'It spreads one link to the processor over many ports, like a road junction.', technical: 'Once there were two chips, north and south. The northern one, with the memory controller, has moved into the processor.', inputs: 'USB, SATA, PCI Express lanes', outputs: 'One link to the processor', connects: 'Nearly all small devices', topic: 'motherboards-chipsets' },
      { id: 'm2', name: 'M.2 slot', purpose: 'Holds an SSD, flat on the board.', how: 'A small card with one screw. No cable.', technical: 'Check three things: the length, whether the slot supports NVMe or only SATA, and whether it shares lanes with another port.', inputs: 'Commands', outputs: 'Blocks of data', connects: 'Processor or chipset', topic: 'nvme' },
      { id: 'firmware', name: 'Firmware chip', purpose: 'Holds the first program.', how: 'A small flash chip that the processor can read before anything else works.', technical: 'NOR flash, connected by SPI. Settings and the keys for secure boot are in it as well.', inputs: 'Updates', outputs: 'UEFI firmware', connects: 'Chipset or processor', topic: 'bios-uefi' },
      { id: 'nic', name: 'Network controller', purpose: 'Sends and receives frames.', how: 'Takes packets from memory by DMA and turns them into signals on the cable. Wi-Fi sits on a small card of its own.', technical: 'It also checks checksums and joins small packets into larger ones, to spare the processor.', inputs: 'Packets in memory', outputs: 'Signals on the cable, and an interrupt', connects: 'Chipset, by one PCI Express lane', topic: 'ethernet' },
      { id: 'audio', name: 'Audio controller', purpose: 'Turns numbers into sound and back.', how: 'A converter chip, usually in a quiet corner of the board, with a gap in the copper around it to keep noise out.', technical: 'The digital half is in the chipset, and the converter, called a codec, is a separate chip.', inputs: 'Samples from memory', outputs: 'A voltage for headphones', connects: 'Chipset', topic: 'adc-dac' },
    ] },
  ],
  system: [
    'Follow one click on “save”. The program hands its text to the kernel. The driver puts a command into a queue in memory, and rings the drive’s bell with one write over PCI Express. The drive fetches the data by DMA, stores it, and sends an [[interrupt]]. The processor only ever touched the memory and one address.',
    { type: 'mermaid', label: 'A tree with the processor at the root, direct links to memory, graphics and one drive, and a branch through the chipset to all others.', caption: 'A tree, not a ring. Whatever is behind the chipset shares one branch.', code: `flowchart TB
  CPU["Processor"] --- MEM["Memory channels"]
  CPU ---|16 lanes| GPU["Graphics card"]
  CPU ---|4 lanes| S1["First SSD"]
  CPU ---|one shared link| CS["Chipset"]
  CS --- S2["Second SSD"]
  CS --- USB["USB"]
  CS --- NET["Network"]
  CS --- SND["Sound"]` },
    'Before any of this works, the [[firmware]] has to wake the parts and find out who is there. That is the subject of the lesson about UEFI.',
  ],
  security: [
    'A card on the bus is more than a listener. It can read and write memory by itself, past the processor and past every rule for programs.',
    { type: 'concepts', items: [
      { name: 'A guard for devices', body: 'The IOMMU gives each device its own table of allowed addresses, just as the [[mmu]] does for programs. Systems should have it switched on, above all if there are Thunderbolt sockets.' },
      { name: 'Asking first', body: 'Many systems let a new Thunderbolt device use PCI Express only after somebody has unlocked the computer and agreed.' },
      { name: 'Strange USB sticks', body: 'A “stick” can pretend to be a keyboard. Do not plug in what you have found.' },
      { name: 'Helpers that never sleep', body: 'Boards contain small independent controllers that also run when the computer is off. They need updates too, and server controllers belong in a separate network.' },
    ] },
    'Boards also fail in ordinary ways. Swollen capacitors, bent contacts in the socket and dust in a slot are far more common than attacks. Before you suspect a chip, check that every card and cable sits firmly.',
  ],
  takeaways: [
    'The processor has direct roads to memory, graphics and one or two fast drives. Everything else shares a link through the chipset.',
    'PCI Express has lanes. Bandwidth is lanes times speed, and each version doubles the speed.',
    'M.2 and USB-C are shapes. NVMe, SATA and USB4 are languages. The one does not tell you the other.',
    'Regulators beside the socket turn 12 volts into about one, at a hundred amperes.',
    'Devices write to memory themselves, so they need a guard: the IOMMU.',
  ],
  check: { questions: [
    ask('direct-or-shared', 'concept', 'Why does the graphics card hang directly on the processor, and the sound chip on the chipset?',
      right('The card needs very much bandwidth, the sound chip very little', 'The processor has a limited number of lanes. They go to those who can use them.'),
      wrong('Sound must not disturb the picture', 'They would not disturb each other. It is a question of lanes.'),
      wrong('The chipset cannot carry PCI Express', 'It can, and has lanes of its own for slower cards.')),
    ask('gen-mix', 'choice', 'An SSD made for PCI Express 5.0 is put into a slot with version 4.0 and four lanes. What happens?',
      wrong('It does not work', 'Versions are compatible in both directions.'),
      right('It works, at about half of its highest speed', 'Both sides agree on 4.0: about 7.9 GB/s for four lanes instead of 15.8.'),
      wrong('It works at full speed, because the drive decides', 'The slower side sets the limit.')),
    ask('slow-copy', 'scenario', 'Two fast SSDs both sit in slots behind the chipset. Each alone reaches 7 GB/s. When both are read at once, each gets only half. Why?',
      wrong('The drives disturb each other’s signals', 'Each has lanes of its own up to the chipset.'),
      wrong('Memory is too slow', 'It delivers many times more than 14 GB/s.'),
      right('They share the link from the chipset to the processor', 'That link has perhaps the width of a single drive. Moving one drive to the slot at the processor helps.')),
    ponder('count-lanes', 'practice', 'A processor offers 24 lanes. You want a graphics card with 16, two SSDs with 4 each, and a network card with 4. Does it work? What would you do?', '16 + 4 + 4 + 4 are 28, and the link to the chipset usually takes 4 more. So it does not fit completely. Common solutions: the second SSD or the network card goes behind the chipset, where they rarely need their full speed at the same moment. Or the graphics card runs with 8 lanes, which costs surprisingly little in most games if the slot has a recent version. The manual of the board says which slots share lanes.'),
    ponder('board-tour', 'practice', 'Look at a photo of a motherboard, or open an old PC with its plug pulled out. Which five parts can you name, and how did you recognise them?', 'The socket is the large square in the upper half, often under a cooler. The memory slots are two or four long narrow ones beside it. The regulators are a row of small black or grey cubes, the coils, near the socket. The longest slot below is for graphics. The chipset sits lower right, often under a flat metal plate. The round silver coin is the battery that keeps the clock running, and the firmware chip with its eight legs is often close by. Touch bare metal first, so that you do not carry a static charge.'),
  ] },
  related: [
    { label: 'Motherboard explorer', to: '/visualizations/motherboard-explorer', why: 'Sixteen parts, with power and data shown separately.' },
    { label: 'Find the parts yourself', to: '/lab/motherboard', why: 'A board in 3D without the answers.' },
    { label: 'How parts are connected', to: '/systems/tables#connections', why: 'All connections side by side.' },
    { label: 'Buck converter', to: '/visualizations/buck-converter', why: 'What happens inside a voltage regulator.' },
  ],
  references: [
    cite('pciSig', 'The architecture of PCI Express, with lanes between two partners.'),
    cite('ampere', 'The maker’s figure for sixteen lanes of version 4.'),
    cite('sataIo', 'The names and rates of SATA.'),
    cite('nvme', 'The specification of the language that SSDs speak.'),
    cite('usb4', 'Speeds of USB4 over USB-C cables.'),
    cite('kernelDma', 'Bus addresses, and how an IOMMU translates them.'),
    cite('kernelPci', 'How Linux finds cards and gives them addresses.'),
  ],
} satisfies Lesson
