import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { common } from '../device-components'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'desktop-pc',
  tour: tour('You press the power button',
    ['Power settles', 'The power supply converts mains AC into steady DC voltages and signals that they are stable.', ['psu']],
    ['Firmware wakes', 'The processor starts running firmware stored on the board, which checks and prepares the hardware.', ['board', 'cpu']],
    ['The system loads', 'Firmware finds the operating system on storage and copies its first parts into memory.', ['storage', 'ram']],
    ['A picture appears', 'The graphics card takes over drawing, and you see the desktop.', ['gpu']]),
  overview: {
    what: 'A computer made of separate, standard parts in one case. It stays in one place and takes its power from the wall.',
    problem: 'Some work needs more computing power, more drives or more screens than a portable machine can hold, and somebody has to be able to repair it.',
    why: 'In 1981 a computer built from parts that anyone could buy became a success, and other makers copied its layout. Shared standards for boards, slots and plugs have kept parts interchangeable ever since.',
    where: 'On desks for design, science and games, in offices, and behind counters.',
    evolution: evolution(['1970s', 'Home computers arrive as kits and as complete machines.'], ['1981', 'The IBM PC sets a pattern that others may copy.'], ['1990s', 'A common board layout (ATX), and graphics cards that draw in 3D.'], ['2000s', 'Clock speeds stop climbing at a few gigahertz, and processors get more cores instead.'], ['Today', 'Large graphics cards can use more power than all the rest together, and work on machine learning as well as games.']),
  },
  outside: [view('Side', [
    spot('Power button', 104, 58, 'Closes a contact on the board for a moment. It does not switch the mains.'),
    spot('Side panel', 150, 150, 'Held by one or two screws. Unplug the mains cable before you reach inside: some parts keep a small voltage even when the PC is off.'),
    spot('Air intake', 212, 100, 'Cool air comes in at the front and leaves at the back and top. Dust filters need cleaning now and then.'),
    spot('Drive bay', 200, 248, 'Room for more drives. That is easy here and nearly impossible in a laptop.'),
  ])],
  hardware: {
    intro: [
      ...simply('Open the side, and you can point at every idea in computing: this one calculates, that one remembers, this one keeps, that one draws. Each part plugs into the large board, and can be swapped for a better one.'),
      ...technically('A desktop is a star around the CPU. Memory and the first PCI Express slot connect to it directly. Everything slower shares a chipset behind one link. Cooling and power are generous, so parts can hold their highest speed for hours.'),
    ],
    diagram: {
      label: 'The parts of a desktop PC around its motherboard.',
      nodes: { ram: ['Memory modules', 0, 0, 'logic'], cpu: ['Processor', 1, 0, 'logic'], gpu: ['Graphics card', 2, 0, 'logic'], screen: ['Screen', 3, 0, 'machines'], cooler: ['Cooling', 0, 1, 'matter'], board: ['Motherboard', 1, 1, 'matter'], storage: ['Storage drive', 2, 1, 'logic'], io: ['USB and network', 0, 2, 'connection'], supply: ['Power supply', 1, 2, 'matter'], uefi: ['Firmware', 2, 2, 'code'] },
      links: ['ram<>cpu', 'cpu<>gpu', 'gpu>screen', 'cpu<>board', 'cpu>cooler: heat', 'board<>storage', 'supply>board', 'uefi>board', 'board<>io'],
    },
    components: [
      { id: 'cpu', name: 'Processor', what: 'A square chip in a socket, under a large cooler.', purpose: 'Runs the instructions of every program.', how: 'Several cores each fetch, decode and carry out billions of steps a second.', technical: 'Six to twenty-four cores at up to 5 or 6 GHz, with tens of megabytes of [[cache]]. Sustained power of 65 to 250 W.', inputs: 'Instructions and data', outputs: 'Results and commands', connects: 'Memory and graphics directly, the rest through the board', fails: 'No start at all. Real failures are rare. Bent pins and dried-out thermal paste are not.', topic: 'cpu-architecture' },
      common.ram({ name: 'Memory modules', common: '16 to 64 GB in two or four sticks', connects: 'The processor, through long slots beside it', fails: 'Crashes at random. Test one module at a time to find the bad one.' }),
      { id: 'gpu', name: 'Graphics card', what: 'A second computer on a card, with its own processor, memory and fans.', purpose: 'Draws pictures, and does huge numbers of equal sums.', how: 'Thousands of small units work on many points of the picture at once.', technical: 'Units are grouped so that one instruction drives many calculations. Its own memory delivers hundreds of gigabytes each second, many times more than the main memory.', inputs: 'Shapes, textures, numbers', outputs: 'Finished frames, or results', connects: 'Processor by PCI Express, power supply by extra cables on most cards, screen by HDMI or DisplayPort', common: '70 to 450 W or more', fails: 'Strange patterns, crashes in games, or no picture. Try the output on the board itself.', topic: 'gpu-architecture' },
      { id: 'board', name: 'Motherboard', what: 'The large board that everything plugs into.', purpose: 'Joins the parts, and feeds the processor.', how: 'Copper tracks carry data between sockets. Around the processor, a ring of converters makes its low voltage.', technical: 'Standard sizes such as ATX. The chipset fans out USB, SATA and extra PCI Express lanes. Regulator quality decides how long the processor can hold its boost.', inputs: 'Power, and signals from every part', outputs: 'Power and signals, in the right place', connects: 'Everything', fails: 'Anything from one dead slot to a dead machine. Bulging capacitors are a visible sign.', topic: 'motherboards-chipsets' },
      { id: 'storage', name: 'Storage drive', what: 'Flash chips on a card, or spinning magnetic disks.', purpose: 'Keeps the system and your files.', how: 'A solid-state drive stores charge in cells. A hard disk writes tiny magnetic spots on a turning platter.', technical: 'NVMe drives sit in an M.2 slot and move several gigabytes a second. Hard disks manage about 200 megabytes a second, and need around 10 ms to find each piece.', inputs: 'Files', outputs: 'Files', connects: 'The board, over PCI Express or SATA', fails: 'Files are lost, sometimes without a warning. Two copies in two places are the only real protection.', topic: 'hdd-ssd' },
      common.mains({ name: 'Power supply', what: 'A metal box with a fan and many cables.', outputs: '12, 5 and 3.3 volts', connects: 'The mains, the board, the graphics card and the drives', common: '500 to 1,000 W, and 80% to 94% efficient', technical: 'A modern unit delivers nearly everything at 12 V. A “power good” signal tells the board when the voltages are steady. The 80 PLUS label states its efficiency at several loads.' }),
      common.fan({ id: 'cooler', name: 'Cooling', what: 'Metal fins with fans, or a loop of water with a radiator.', connects: 'The processor, by a thin layer of thermal paste', common: 'One large cooler and two or three case fans' }),
      { id: 'uefi', name: 'Firmware', what: 'A chip on the board with the first software to run.', purpose: 'Wakes the parts and finds the system.', how: 'It checks what is plugged in, sets the memory speed and looks for something to start.', technical: 'UEFI, in a flash chip of 16 to 32 MB. It applies microcode updates to the CPU before anything else runs.', inputs: 'Power and your settings', outputs: 'A prepared machine', connects: 'Processor and chipset', fails: 'Fans turn, the screen stays dark. Many boards can restore it from a USB stick without a processor.', topic: 'bios-uefi' },
      { id: 'io', name: 'USB and network', what: 'The sockets at the back and front.', purpose: 'Connect the outside.', how: 'Each device announces what it is, and the system finds a driver for it.', technical: 'Controllers in the CPU and chipset. The network chip copies packets straight into memory and raises an [[interrupt]].', inputs: 'Keyboard, mouse, network', outputs: 'Data and power', connects: 'The board', fails: 'One socket stops working. A cheap card or adapter replaces it.', topic: 'bus-architecture' },
      { id: 'screen', name: 'Screen', what: 'A separate monitor with its own electronics.', purpose: 'Shows the picture.', how: 'It receives finished frames and refreshes row by row.', technical: 'DisplayPort or HDMI. With variable refresh the screen waits for the graphics card, so that frames do not tear.', inputs: 'Frames', outputs: 'Light', connects: 'The graphics card', fails: 'Try another cable first, then another input.', topic: 'gpu-architecture' },
    ],
    tradeoffs: [{ type: 'compare', id: 'cpu-gpu' }],
  },
  electronics: {
    text: [
      ...simply('The mains never reaches the board. It stops in the power supply, which hands out only low voltages. The board then makes the last step itself: from 12 volts to about 1 volt, right next to the processor.'),
      ...technically('At 1.2 V and 150 W the processor draws 125 A. The regulator therefore has eight to twenty phases, each with its own transistor pair and inductor, switching at 300 kHz to 1 MHz. Wide copper planes and hundreds of capacitors keep the voltage within a few hundredths of a volt.'),
    ],
    supplies: supplies(['Mains', '100 to 240 V AC', 'Power supply only'], ['Main rail', '12 V', 'Graphics card, processor regulators, fans'], ['Small rails', '5 V and 3.3 V', 'USB, drives, chips on the board'], ['Core voltage', '0.8 to 1.4 V', 'Processor'], ['Standby', '5 V, always on', 'Power button, wake on network']),
    buses: buses(['Memory channels', 'Processor and memory', 'Tens of gigabytes per second'], ['PCI Express', 'Processor, graphics, drives', 'Data over pairs of wires called lanes'], ['SATA', 'Chipset and hard disks', 'Up to 6 Gbit/s'], ['USB', 'Chipset and accessories', 'Everything small'], ['SMBus', 'Board and sensors', 'Temperatures and fan speeds']),
  },
  computing: {
    text: [
      ...simply('Two processors share the work. The main one is quick and flexible: it decides. The graphics card is a crowd that does the same sum for many points at once.'),
      ...technically('With 65 to 250 W of cooling, all cores can stay near their maximum. The limit then becomes memory: a core can wait hundreds of cycles for data that is not in the [[cache]]. PCI Express with 16 lanes joins CPU and GPU, and is still far slower than the memory on either side, so good programs avoid copying.'),
      { type: 'visual', visual: 'cpu', caption: 'The four steps that every core repeats, slowed down.' },
    ],
    units: units(['Processor cores', 'Programs and the operating system'], ['Graphics processor', 'Pictures, video, machine learning'], ['Chipset', 'Drives, USB, network'], ['Drive controller', 'A small computer inside each SSD']),
  },
  software: {
    layers: layers(['Programs', 'What you came for.', 'code'], ['Operating system services', 'Windows, sound, network, printing.', 'code'], ['Kernel', 'Shares out processor and memory, and keeps programs apart.', 'code'], ['Drivers', 'One for each piece of hardware. The graphics driver is the largest: it contains a compiler.', 'code'], ['Firmware', 'Prepares the machine and starts the system.', 'logic'], ['Hardware', 'Standard parts from different makers.', 'matter']),
    boot: boot(['Power good', 'The supply reports that its voltages are steady.'], ['Self-test', 'Firmware looks for processor, memory and graphics. Beeps or lights name a problem.'], ['Bootloader', 'Read from the first drive in the list.'], ['Kernel', 'Takes over and starts the drivers.'], ['Desktop', 'Services, login, and your own programs.']),
    press: press('You click with the mouse', ['Mouse', 'Its own small chip notices the contact.'], ['USB controller', 'Asks the mouse for news up to a thousand times a second, and collects the answer.'], ['Driver and kernel', 'Turn it into an event with a position.'], ['Program', 'Finds out which button is at that position.'], ['Graphics card', 'Draws it pressed.'], ['Screen', 'Shows it at the next refresh.']),
    background: 'Updates, indexing and security checks run when you are not typing. Without a battery to save, desktops are less strict about it.',
    updates: 'System and drivers update themselves. Firmware is up to you: download it from the board’s maker, and only from there.',
  },
  links: [via('Ethernet', 'home', 'Network, by cable', { term: 'ethernet', topic: 'ethernet' }), via('Wi-Fi', 'home', 'Network, on boards with a radio', { term: 'wifi', topic: 'wifi-communication' }), via('USB', 'nearby', 'Accessories and drives', { topic: 'bus-architecture' }), via('HDMI or DisplayPort', 'nearby', 'Pictures', { topic: 'gpu-architecture' }), via('PCI Express', 'inside', 'Between processor, cards and drives', { topic: 'bus-architecture' })],
  exchange: exchange('Reading a file from the drive', ['Program', 'Operating system', 'SSD'],
    [0, 1, 'Please open this photo', 'A [[kernel]] call'], [1, 1, 'Is this user allowed to?'], [1, 2, 'Blocks 8,200 to 8,900, into memory here', 'An NVMe command in a queue in RAM'], [2, 1, 'Done', 'The drive wrote the data itself, then raised an interrupt'], [1, 0, 'Here is your photo']),
  cloud: {
    text: ['A desktop needs no online service at all. What you add (sync, backup, rented software) is your own choice.'],
    local: ['All installed programs', 'All files', 'Games without an online part', 'Printing'], online: ['Web and email', 'Backup elsewhere', 'Online games and updates'],
  },
  security: {
    features: [
      guards.secureBoot({ topic: 'uefi-security' }), guards.storage({ risk: 'A thrown-away or stolen drive still holds your files.', defence: 'Turn on disk encryption from the start. Then erasing a drive means forgetting one key.' }),
      guards.permissions({ name: 'Between programs', risk: 'A program you installed runs with all your rights.', defence: 'Use sources you trust, and work without administrator rights.' }),
      guards.updates(), { name: 'Backups', topic: 'redundancy', risk: 'Ransomware encrypts your files, or the drive simply dies.', defence: 'Keep a copy on a drive that is not connected all the time, and test now and then that you can read it.' },
    ],
  },
  system: {
    diagram: {
      label: 'How a desktop PC works together with its screen, its drives and the network.',
      nodes: { input: ['Mouse and keyboard', 0, 0, 'machines'], cpu: ['Processor', 1, 0, 'logic'], ram: ['Memory', 2, 0, 'logic'], ssd: ['Drive', 3, 0, 'logic'], screen: ['Screen', 0, 1, 'machines'], gpu: ['Graphics card', 1, 1, 'logic'], nic: ['Network chip', 2, 1, 'connection'], router: ['Router', 3, 1, 'connection'], server: ['Servers', 3, 2, 'connection'] },
      links: ['input>cpu', 'cpu<>ram', 'ram<>ssd', 'cpu<>gpu', 'gpu>screen', 'nic<>ram', 'nic<>router', 'router<>server'],
    },
    flows: [
      flow('game', 'You play a game', steps(['You move the mouse', 'The processor reads it and works out what happens in the world of the game.', ['input', 'cpu', 'ram']], ['A list of orders', 'It tells the graphics card what to draw.', ['cpu', 'gpu'], 'Thousands of draw calls for each frame, written into a buffer that the GPU reads by itself.'], ['Millions of points', 'The card calculates light and colour for every one of them.', ['gpu'], 'Vertex, raster and pixel stages, with ray tracing units on newer cards.'], ['On the screen', 'All this has to happen in less than 17 milliseconds, again and again.', ['gpu', 'screen']])),
      flow('download', 'You download a file', steps(['The request', 'The browser asks a server for the file.', ['cpu', 'ram', 'nic', 'router', 'server']], ['Packets arrive', 'The network chip writes them into memory without troubling the processor.', ['server', 'router', 'nic', 'ram'], 'Direct memory access into ring buffers. One interrupt covers many packets.'], ['In order, and complete', 'The system puts them in the right order and asks again for missing ones.', ['cpu', 'ram']], ['Kept', 'The finished file goes to the drive.', ['ram', 'ssd']])),
    ],
  },
  specs: { processor: '6 to 24 cores, 65 to 250 W', memory: '16 to 64 GB in modules', storage: 'SSD, often with a hard disk', power: 'Mains', energy: '40 to 80 W idle, 300 to 700 W in games', system: 'Windows or Linux', links: 'Ethernet, USB, often Wi-Fi', offline: 'Everything installed on it', updates: 'System by itself, firmware by hand' },
  learn: {
    first: ['what-is-a-computer', 'power-energy'], further: ['motherboards-chipsets', 'gpu-architecture', 'bus-architecture', 'cooling-power'], security: ['uefi-security', 'tpm'],
    see: [see('Motherboard explorer', '/lab/motherboard', 'The board of a desktop PC in 3D.'), see('Inside a processor', '/lab/cpu', 'Step through a tiny program.'), see('How a computer boots', '/learn/how-a-computer-boots', 'From power button to login.'), see('Run a program', '/lab/computer-architecture/run-a-program', 'Follow six instructions through a small processor.'), see('Hard disk, SSD and NVMe', '/visualizations/storage-drives', 'A turning disk and a chip, side by side.')],
    terms: ['bus', 'cache', 'clock', 'uefi', 'interrupt', 'ram'],
  },
  references: [cite('eightyPlus', 'What the efficiency label measures.'), cite('nvme', 'The interface of fast drives.'), cite('msSecureBoot', 'What secure boot checks.'), cite('ddr5', 'Voltages and refresh of current memory.')],
} satisfies DeviceProfile
