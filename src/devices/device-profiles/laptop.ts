import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'laptop',
  tour: tour('You start something demanding',
    ['Demand rises', 'The operating system sees more work waiting and the processor raises its clock speed.', ['cpu']],
    ['Heat follows', 'More switching means more power, and nearly all of it becomes heat in a very small area.', ['cpu', 'board']],
    ['The fan answers', 'Pipes carry heat to a fan, which moves it into the air outside the case.', ['fan']],
    ['A balance is found', 'If heat still builds up, the processor slows itself to stay within safe limits.', ['cpu', 'fan']]),
  overview: {
    what: 'A complete computer that folds shut: processor, screen, keyboard, network and power in one case.',
    problem: 'A desktop computer stays on its desk. People wanted to work on a train, in a lecture or on a sofa.',
    why: 'It needed flat screens, small drives and batteries strong enough to run them. Each step since then has been about doing the same work with less energy, because energy in a laptop becomes both weight and heat.',
    where: 'In schools, offices, homes and workshops. More laptops than desktop computers have been sold each year for a long time.',
    evolution: evolution(
      ['Early 1980s', 'Portable computers the size of a suitcase, some with a tiny screen and no battery.'],
      ['Mid 1980s', 'The folding shape appears: screen in the lid, keyboard in the base.'],
      ['1990s', 'Colour screens, touchpads and lithium-ion batteries.'],
      ['2000s', 'Wi-Fi makes laptops useful almost anywhere, and processors begin to change their speed to save power.'],
      ['Since 2008', 'Thin metal cases and solid-state drives. Fewer parts can be replaced.'],
      ['From 2020', 'Chips that combine processor, graphics and memory in one package bring a full day of battery life.']),
  },
  outside: [
    view('Open', [
      spot('Screen', 160, 104, 'A thin panel. Its cable passes through the hinge, which makes the hinge one of the first places to wear.'),
      spot('Webcam and microphones', 160, 53, 'In the frame above the panel. Many have a shutter, or a light that is wired to the camera’s power so that it cannot be bypassed.'),
      spot('Keyboard', 160, 210, 'Each key presses a rubber dome or a small spring. A controller scans the grid of contacts about a thousand times a second.'),
      spot('Touchpad', 160, 252, 'Works like a phone’s screen without the picture. Many do not move at all: a motor makes the click.'),
      spot('Antennas', 74, 52, 'Hidden behind plastic around the screen, away from the metal and from your hands.'),
    ]),
    view('Side', [
      spot('USB-C', 61, 188, 'Power in or out, data, and often a screen, over one small connector. The two ends first agree on what they will do.'),
      spot('USB-A', 95, 188, 'The older, rectangular shape, still handy for a mouse or a stick.'),
      spot('HDMI', 131, 188, 'A picture and sound for an external screen.'),
      spot('Headphones', 162, 189, 'Analog: the numbers have already become a voltage by the time they leave.'),
      spot('Air outlet', 228, 189, 'Warm air leaves here. Block it with a blanket, and the laptop slows down.'),
    ], 'laptop-side'),
  ],
  hardware: {
    intro: [
      ...simply('A laptop is a full computer that has to carry its own power and get rid of its own heat in a case two fingers thick. Almost everything about how it behaves, from the noise of the fan to the length of the battery life, comes from those two facts.'),
      ...technically('The defining constraints are sustained cooling, often 15 to 45 watts, and an energy store of 40 to 100 watt-hours. Performance is therefore a question of how long, not only how fast: short bursts can exceed the cooling, and long loads settle to what the heatsink can carry.'),
      'This describes laptops in general. In many thin models the processor, graphics and chipset share one package, and the memory is soldered.',
      'Choose “The motherboard” under the model above to see the main board on its own.',
    ],
    diagram: {
      label: 'The architecture of a laptop around its motherboard.',
      nodes: {
        display: ['Display', 0, 0, 'machines'], cooling: ['Cooling', 1, 0, 'matter'], ram: ['RAM', 2, 0, 'logic'], os: ['Operating system', 3, 0, 'code'],
        gpu: ['GPU', 0, 1, 'logic'], cpu: ['CPU', 1, 1, 'logic'], ssd: ['SSD', 2, 1, 'logic'], drivers: ['Device drivers', 3, 1, 'code'],
        power: ['Power delivery', 0, 2, 'matter'], board: ['Motherboard', 1, 2, 'matter'], chipset: ['Chipset', 2, 2, 'logic'], uefi: ['UEFI firmware', 3, 2, 'code'],
        battery: ['Battery', 0, 3, 'matter'], wireless: ['Wireless', 1, 3, 'connection'], ports: ['USB and display ports', 2, 3, 'connection'], audio: ['Sound', 3, 3, 'machines'],
      },
      links: ['gpu>display', 'cpu>cooling: heat', 'gpu>cooling', 'cpu<>ram', 'os<>drivers', 'gpu<>cpu', 'cpu<>board', 'ssd<>board', 'drivers>board', 'power>board', 'board<>chipset', 'uefi<>chipset', 'battery<>power', 'chipset<>wireless', 'chipset<>ports', 'chipset<>audio'],
    },
    components: [
      { id: 'cpu', name: 'CPU', what: 'The main processor, soldered to the board.', purpose: 'Runs the programs.', how: 'Speeds up when you need it, slows down when you do not, thousands of times a minute.', technical: 'A mix of performance and efficiency cores. Voltage and frequency move together, and because power rises with the square of voltage, a small slowdown saves a lot.', inputs: 'Instructions from RAM', outputs: 'Results', connects: 'RAM, graphics, chipset', common: '4 to 16 cores, 15 to 45 W', fails: 'The laptop does not start. This is rare: what usually fails is the supply around it.', topic: 'cpu-architecture' },
      { id: 'gpu', name: 'GPU', what: 'Many small arithmetic units, inside the processor or on a chip of their own.', purpose: 'Draws the screen and does repetitive sums.', how: 'In most laptops it is part of the processor. Machines for games and design add a separate, hungrier one.', technical: 'Integrated GPUs share system RAM. Discrete ones have their own graphics memory, and are switched off completely on battery when not needed.', inputs: 'Scenes and data', outputs: 'Frames', connects: 'CPU, memory, display', common: 'Integrated, or 35 to 150 W discrete', fails: 'Stripes, wrong colours or a black screen. Laptops with two graphics processors can often go on with the other one.', topic: 'gpu-architecture' },
      { id: 'ram', name: 'RAM', what: 'Fast memory, as modules or soldered chips.', purpose: 'Holds what is running.', how: 'More of it lets more windows stay open without waiting for the drive.', technical: 'Two channels double the bandwidth, which matters most to integrated graphics. LPDDR is soldered. Modules can be replaced.', inputs: 'Programs and data', outputs: 'The same, quickly', connects: 'The CPU, directly', common: '8 to 64 GB', fails: 'Crashes at random, or beeps and a dark screen. A memory test finds it, and a module can be replaced.', topic: 'ram-rom' },
      { id: 'ssd', name: 'SSD', what: 'A small card with flash chips and its own controller.', purpose: 'Keeps files and programs.', how: 'Stores charge in billions of flash cells, managed by a small computer of its own.', technical: 'NVMe drives on PCI Express reach several gigabytes a second. The controller spreads wear, corrects errors and moves data to free whole blocks. Each cell survives a limited number of writes.', inputs: 'Files', outputs: 'Files', connects: 'The CPU or chipset, over PCI Express', common: '256 GB to 4 TB', fails: 'Files cannot be read, or “no boot device” appears. It often comes without warning, so keep a backup.', topic: 'hdd-ssd' },
      { id: 'board', name: 'Motherboard', what: 'One large circuit board, shaped for this one model.', purpose: 'Joins everything.', how: 'Layers of copper wiring that carry power and data. Its odd shape leaves room for the battery and fans.', technical: 'Eight to twelve layers. Pairs for PCI Express and memory are matched in length to fractions of a millimetre.', inputs: 'Power and signals', outputs: 'Power and signals, in the right place', connects: 'Every part', common: 'Made for one model only', fails: 'Anything from a dead port to a dead laptop. Spilled liquid is the most common cause.', topic: 'motherboards-chipsets' },
      { id: 'chipset', name: 'Chipset', what: 'A chip that gathers the slower connections.', purpose: 'Handles the slower connections.', how: 'USB, audio, keyboard and similar traffic goes through here, so that the CPU does not need hundreds more pins.', technical: 'Connected to the CPU by a link similar to PCI Express. In thin laptops it is a second die in the same package.', inputs: 'Traffic from many devices', outputs: 'One tidy stream to the CPU', connects: 'CPU, USB, storage, wireless', common: 'Often part of the processor package', fails: 'USB, sound and keyboard vanish together.', topic: 'motherboards-chipsets' },
      { id: 'uefi', name: 'UEFI firmware', what: 'The first software to run, in a chip of its own.', purpose: 'Starts the machine and looks after it.', how: 'Runs first, wakes the hardware and hands over to the operating system. Older machines called it the BIOS.', technical: 'It also supplies tables that describe the hardware to the operating system (ACPI), and handles secure boot. A separate embedded controller deals with the keyboard, lid, fans and charging.', inputs: 'Power, and your settings', outputs: 'A prepared machine', connects: 'Everything on the board', common: 'In a flash chip of 16 to 32 MB', fails: 'The fans turn, but nothing appears. Many boards keep a second copy for this case.', topic: 'bios-uefi' },
      { id: 'cooling', name: 'Cooling', what: 'Copper pipes, thin fins and one or two fans.', purpose: 'Takes heat out of the case.', how: 'A flat copper pipe holds a little liquid. It boils at the hot end, travels as vapour, and turns back to liquid at the cool end, where a fan blows air through fins.', technical: 'Heat pipes move heat far better than solid copper. The limit is usually the airflow and the temperature that skin can bear on the outside.', inputs: 'Heat', outputs: 'Warm air', connects: 'CPU, GPU and the outside', common: 'One or two fans, or none in the slowest models', fails: 'The laptop slows down, gets hot and may switch off. Dust is the usual reason, and cleaning cures it.', topic: 'power-energy' },
      { id: 'battery', name: 'Battery', what: 'A flat pack of lithium-ion cells with its own small controller.', purpose: 'Carries the energy.', how: 'Several flat cells side by side, watched over by a small chip that stops them being filled or emptied too far.', technical: 'Two to four lithium-ion cells in series give 7 to 17 V. Holding the charge near 80% slows ageing. Airlines generally allow up to 100 Wh in the cabin without special approval, which is why few are larger.', inputs: 'Charging current', outputs: 'Power for the whole machine', connects: 'Power delivery', common: '40 to 100 Wh', fails: 'Shorter and shorter working time. If the case or the touchpad bulges, stop using it: the cells are swelling.', topic: 'power-energy' },
      { id: 'power', name: 'Power delivery', what: 'The charging circuit and the regulators around the processor.', purpose: 'Agrees on power and shares it out.', how: 'Laptop and charger first talk to each other through the cable and settle on a voltage that both can handle.', technical: 'USB Power Delivery starts at 5 V and negotiates up to 48 V and 240 W. On the board, multi-phase regulators bring the supply down to about 1 V at tens of amps for the CPU.', inputs: 'Mains by way of the charger, or the battery', outputs: 'Many steady voltages', connects: 'Socket, battery and every chip', common: 'USB-C, 45 to 140 W', fails: 'No charging, or no life at all. A different charger is the first thing to try.', topic: 'power-regulation' },
      { id: 'display', name: 'Display', what: 'The panel in the lid, with its backlight or its glowing pixels.', purpose: 'Shows the picture.', how: 'Most laptop screens shine a white light through tiny shutters with coloured filters. Others have pixels that glow by themselves.', technical: 'LCD with LED backlight, or OLED. Embedded DisplayPort carries the picture, and lets the panel refresh itself while the GPU sleeps. The backlight is often the largest consumer at idle.', inputs: 'Frames', outputs: 'Light', connects: 'GPU, through the hinge', common: '60 to 165 Hz', fails: 'A cracked or dark panel. The laptop still works on an external screen.', topic: 'gpu-architecture' },
      { id: 'wireless', name: 'Wireless connectivity', what: 'A small radio card with two antenna cables.', purpose: 'Reaches networks and accessories.', how: 'One small card handles both Wi-Fi and Bluetooth. Its antennas run around the screen, as far from metal as possible.', technical: 'Usually a card on PCI Express for Wi-Fi and USB for Bluetooth, with two antennas for two spatial streams.', inputs: 'Packets', outputs: 'Radio signals', connects: 'Chipset and antennas', common: 'Wi-Fi 6E or 7', fails: 'No networks are found. A cable or a USB adapter gets you online.', topic: 'wifi-communication' },
      { id: 'os', name: 'Operating system', what: 'The software that manages programs and hardware.', purpose: 'Shares the machine among programs.', how: 'Gives each program a turn on the processor and a private area of memory, and keeps the peace.', inputs: 'Requests from programs', outputs: 'Access to hardware', connects: 'Programs above, drivers below', common: 'Windows, macOS, Linux', fails: 'It hangs, restarts or refuses to start. Recovery tools can repair it without touching your files.', topic: 'kernel-architecture' },
      { id: 'drivers', name: 'Device drivers', what: 'Small programs, one for each piece of hardware.', purpose: 'Translate for each piece of hardware.', how: 'The operating system says “play this sound”. The driver knows which switches to flip on this particular sound chip.', technical: 'Most run inside the kernel, so a faulty one can bring down the whole system. That is why they have to be signed, and why some are being moved out of the kernel.', inputs: 'General requests', outputs: 'Commands for one device', connects: 'Operating system and hardware', common: 'One for each kind of device', fails: 'One device stops working. In the worst case the whole system halts with an error screen.', topic: 'device-drivers' },
      { id: 'ports', name: 'USB and display ports', what: 'Sockets, and the controllers behind them.', purpose: 'Connect everything that is not built in.', how: 'A device that is plugged in introduces itself: “I am a mouse, I need this much power.” The computer finds a driver and starts to talk.', technical: 'USB runs from 480 Mbit/s to 40 Gbit/s and more. USB-C can hand over some of its wire pairs to DisplayPort, or carry tunnelled PCI Express in USB4 and Thunderbolt. HDMI and DisplayPort send the picture itself, many gigabits each second.', inputs: 'Data and power from accessories', outputs: 'Data, power and pictures', connects: 'Processor or chipset, charging circuit, graphics', fails: 'One socket becomes loose or dead. The others usually still work.', topic: 'bus-architecture' },
      { id: 'audio', name: 'Sound', what: 'A small converter chip with speakers, microphones and a headphone socket.', purpose: 'Joins the world of numbers to the world of air.', how: 'It turns 48,000 numbers a second into a smoothly changing voltage, and does the reverse for the microphones.', technical: 'A codec with converters of 16 to 24 bits, on a dedicated audio bus. Small speakers are equalised and limited in software so that they sound larger than they are.', inputs: 'Numbers, or a voltage from a microphone', outputs: 'A voltage, or numbers', connects: 'Chipset, speakers, headphone socket', fails: 'No sound. More often the wrong output is selected, or a driver is missing.', topic: 'adc-dac' },
    ],
    tradeoffs: [{ type: 'examples', items: [
    { title: 'Thin or fast', body: 'Cooling needs space. A thicker laptop with the same processor can be much faster in long jobs.' },
    { title: 'Compact or repairable', body: 'Soldered memory is thinner and faster, and can never be upgraded. Buy what you will need in five years.' },
    { title: 'Bright or long-lasting', body: 'At idle the screen often uses more than the processor. Lowering the brightness is the simplest way to extend a day.' },
  ] }, { type: 'compare', id: 'hdd-ssd' }],
  },
  electronics: {
    text: [
      ...simply('The charger offers up to 20 volts or more. The processor wants about 1 volt, but at a larger current than a kettle draws. Close to the processor, a row of coils and switches does the conversion. They are the small square blocks around the largest chip on the board.', 'Two sources can feed the machine, the charger and the battery. A controller switches between them so quickly that nothing notices.'),
      ...technically('The voltage regulator module (VRM) splits the current over several phases, each switching a few hundred thousand times a second or more and shifted in time. The ripples partly cancel, and each inductor carries only a share.', 'The processor tells the regulator which voltage it wants, and expects it within microseconds. Bulk capacitors, and many small ceramic ones beneath the chip, cover the moments in between. Several [[clock]] signals come from one crystal and are multiplied up inside each chip.'),
      { type: 'formula', tex: 'I = \\frac{P}{V}', inputs: [
        { symbol: 'P', name: 'Processor power', unit: 'W', min: 5, max: 100, value: 45, step: 1 }, { symbol: 'V', name: 'Core voltage', unit: 'V', min: 0.6, max: 1.4, value: 1.1, step: 0.01 },
      ], result: { symbol: 'I', name: 'Current', unit: 'A', of: ({ P, V }) => P / V }, say: (_, I) => (I > 60 ? 'More than a household circuit carries. It is possible only because the path is a few millimetres long and very wide.' : I > 16 ? 'As much as a kettle or an oven draws, at a two-hundredth of the voltage.' : 'A light load, such as reading a page.') },
    ],
    supplies: supplies(['Charger', '5 to 20 V, up to 48 V with the newest standard', 'Charging circuit'], ['Battery', '7 to 17 V', 'All regulators, when unplugged'], ['Always on', '3.3 V', 'Embedded controller, power button, clock'], ['Main supplies', '5 V and 3.3 V', 'USB, SSD, wireless card'], ['Memory', '1.1 V for DDR5', 'RAM'], ['Core voltage', '0.6 to 1.4 V, tens of amps', 'CPU and GPU']),
    buses: buses(['Memory channels', 'CPU and RAM', 'Tens of gigabytes per second'], ['PCI Express', 'CPU with graphics, SSD, wireless', 'Packets over pairs of wires, called lanes'], ['USB', 'Chipset and accessories', 'Keyboard, camera, sticks'], ['Embedded DisplayPort', 'GPU and panel', 'The picture'], ['SPI', 'Chipset and firmware chip', 'The first code to run'], ['I2C and SMBus', 'Controller, battery, sensors', 'Charge, temperature, touchpad']),
  },
  computing: {
    text: [
      ...simply('The processor changes its speed all the time. It races for a moment when you click, then almost falls asleep before your finger has left the button. Working fast and sleeping early uses less energy than working slowly all the time.'),
      ...technically('Two power limits govern it: a short one for bursts and a sustained one that matches the cooling. A control loop on the chip reads dozens of temperature sensors and adjusts frequency every millisecond or so.', 'Data moves through a hierarchy: registers, three levels of cache, RAM, SSD. Each step is much larger and much slower. From RAM to the SSD, the wait grows about a thousandfold. PCI Express devices use direct memory access, so a large file arrives in RAM without the CPU touching every byte.'),
      { type: 'visual', visual: 'cpu', caption: 'A tiny processor you can step through. The real one does the same, billions of times a second.' },
    ],
    units: units(['Performance cores', 'What you are waiting for'], ['Efficiency cores', 'What can wait'], ['GPU', 'Screen, video, games, some machine learning'], ['Neural processor', 'Camera effects and speech, on recent models'], ['Video engine', 'Plays a film at a few watts for the whole machine'], ['Embedded controller', 'Keyboard, fans, lid and charging, even when “off”']),
  },
  software: {
    layers: layers(
      ['Programs', 'Browser, editor, games. Each believes that it has the machine to itself.', 'code'],
      ['Libraries and services', 'Windows, sound, networking, printing: shared code that programs call.', 'code'],
      ['Kernel', 'Shares out processor time and memory, and enforces the borders between programs.', 'code'],
      ['Drivers', 'Translate general requests for each piece of hardware.', 'code'],
      ['UEFI firmware', 'Prepares the hardware, starts the system, and leaves a few services running.', 'logic'],
      ['Embedded controller', 'A second small computer with firmware of its own.', 'logic'],
      ['Hardware', 'Processor, memory, drives, ports.', 'matter']),
    boot: boot(
      ['Power', 'The embedded controller notices the button and switches the supplies on in order.'],
      ['Firmware', 'The processor runs code from the firmware chip. It trains the memory and finds the drives.'],
      ['Bootloader', 'Checked by secure boot, then loaded from the SSD.'],
      ['Kernel', 'Takes over memory and processor, and starts the drivers.'],
      ['Services', 'Network, sound, updates, many of them at the same time.'],
      ['Login', 'Your own programs start after your password.']),
    press: press('You press the letter A',
      ['Keyboard', 'A contact closes in one row and one column of the grid.'], ['Embedded controller', 'Finds it during the next scan, ignores the bounce and sends a key code.'], ['Processor', 'An [[interrupt]] pauses what it was doing.'], ['Driver and kernel', 'Turn the code into “A”, using your keyboard layout.'], ['Program in front', 'Adds the letter to its text and asks for a redraw.'], ['Graphics and panel', 'The next frame shows it, usually 20 to 60 milliseconds after you pressed.']),
    background: 'Hundreds of processes run while you do nothing: search indexing, updates, sync, security checks. A good system gathers them into short bursts, so that the processor can sleep in between.',
    updates: 'The operating system updates itself every month or so. Firmware updates are rarer and more delicate. They are written before the system starts, and the charger must be connected.',
  },
  links: [
    via('PCI Express', 'inside', 'Graphics, drive and wireless traffic', { topic: 'bus-architecture' }),
    via('USB', 'nearby', 'Accessories, power, sometimes a screen', { topic: 'bus-architecture' }),
    via('HDMI or DisplayPort', 'nearby', 'Picture and sound', { topic: 'gpu-architecture' }),
    via('Bluetooth', 'nearby', 'Mouse, headphones', { topic: 'bluetooth-communication' }),
    via('Wi-Fi', 'home', 'Everything online', { technical: 'Up to a few gigabits each second under good conditions, over two antennas.', term: 'wifi', topic: 'wifi-communication' }),
    via('Ethernet', 'home', 'The same, over a cable, sometimes through an adapter', { term: 'ethernet', topic: 'ethernet' }),
  ],
  exchange: exchange('Agreeing on power with a charger', ['Charger', 'Cable', 'Laptop'],
    [0, 2, 'Here are 5 volts, to begin with', 'VBUS switches on only after resistors on the CC pins show that something is attached'],
    [0, 1, 'What can you carry?', 'The e-marker chip in the plug is queried'],
    [1, 0, 'Up to 5 amps'],
    [0, 2, 'I can offer 5, 9, 15 or 20 volts', 'Source capabilities'],
    [2, 0, '20 volts and 3.25 amps, please', 'Request'],
    [0, 2, 'Agreed', 'Accept'],
    [0, 2, 'Ready', 'The voltage has settled, and the laptop may draw the full current']),
  cloud: {
    text: [
      ...simply('A laptop is complete in itself. The internet adds copies of your files, shared work and new software, but the machine does not depend on it.'),
      ...technically('Identity increasingly lives in the cloud: signing in fetches settings, keys and policies. In companies, a management service checks that disk encryption is on and updates are installed before it grants access. File sync works on blocks and hashes, so only what changed is sent.'),
    ],
    local: ['Programs that are installed', 'Files on the drive', 'Editing, programming, playing', 'Unlocking with a password or a finger', 'Printing at home'],
    online: ['Web and email', 'File sync and backup', 'Working on one document together', 'Rented software that checks its licence', 'Updates'],
  },
  security: {
    features: [
      guards.storage({ name: 'If it is stolen', defence: 'Disk encryption makes the drive unreadable without your password. A security chip on the board holds the key, and gives it up only to an unaltered system.', technical: 'The key is sealed in a [[root-of-trust|TPM]] against measurements of the boot chain. A PIN on top protects against attacks on a machine that was only asleep.', topic: 'tpm' }),
      guards.secureBoot({ name: 'Before the system starts', topic: 'uefi-security', defence: 'Secure boot refuses to run an unsigned bootloader. A firmware password stops someone from changing the settings.' }),
      { name: 'Through the ports', topic: 'hardware-security', risk: 'A device that is plugged in reads memory directly, or pretends to be a keyboard.', defence: 'Modern systems restrict fast ports until you have logged in. Do not plug in things you found.', technical: 'An IOMMU limits each device to the memory it was given, which stops direct memory access attacks over PCI Express and Thunderbolt.' },
      guards.updates({ name: 'Below the system', topic: 'firmware-security', risk: 'A hole in the firmware survives even a new installation.', defence: 'Install firmware updates from the maker. They fix holes that the operating system cannot even see.' }),
      guards.permissions({ name: 'Between programs', risk: 'A program you installed runs with all your rights.', defence: 'Install from sources you trust, work without administrator rights, and keep a backup that is not always connected.', technical: 'Desktop systems isolate programs less strictly than phones do. App sandboxes and signed packages are narrowing the gap.' }),
      guards.transport({ name: 'On the way' }),
    ],
  },
  system: {
    diagram: {
      label: 'The whole system around a laptop: from a key to a server.',
      nodes: {
        you: ['Keyboard and touchpad', 0, 0, 'machines'], ec: ['Embedded controller', 1, 0, 'code'], cpu: ['CPU', 2, 0, 'logic'], ram: ['RAM', 3, 0, 'logic'],
        screen: ['Display', 0, 1, 'machines'], gpu: ['GPU', 1, 1, 'logic'], os: ['Operating system', 2, 1, 'code'], ssd: ['SSD', 3, 1, 'logic'],
        router: ['Router', 0, 2, 'connection'], wifi: ['Wireless card', 1, 2, 'connection'], app: ['Program', 2, 2, 'code'], tpm: ['Security chip', 3, 2, 'connection'],
        net: ['Internet', 0, 3, 'connection'], server: ['Servers', 1, 3, 'connection'], uefi: ['UEFI firmware', 3, 3, 'code'],
      },
      links: ['you>ec', 'ec>cpu', 'cpu<>ram', 'cpu<>os', 'os<>ssd', 'os<>app', 'app>gpu', 'gpu>screen', 'ssd>ram', 'app<>wifi', 'wifi<>router', 'router<>net', 'net<>server', 'tpm>os', 'uefi>tpm'],
    },
    flows: [
      flow('save', 'You write a line and save it', steps(
        ['A key goes down', 'The controller finds it and tells the processor.', ['you', 'ec', 'cpu']],
        ['The program answers', 'The operating system hands the letter to the program in front, which changes its text in memory.', ['cpu', 'os', 'app', 'ram']],
        ['It appears', 'The new line is drawn.', ['app', 'gpu', 'screen']],
        ['You press save', 'The program asks the system to write the file. It is encrypted and stored in flash.', ['app', 'os', 'ssd', 'tpm'], 'Writes first land in a cache in RAM. The system flushes them within seconds, or at once when the program insists.'])),
      flow('boot', 'It starts up', steps(
        ['The controller is already awake', 'It switches on the power in the right order.', ['ec', 'cpu']],
        ['Firmware takes stock', 'It prepares memory and checks what may be started.', ['uefi', 'cpu', 'ram', 'tpm'], 'Each stage is measured into the TPM. The disk key is released only if the measurements are the expected ones.'],
        ['The system is loaded', 'The kernel moves from the SSD into RAM.', ['tpm', 'ssd', 'ram', 'os', 'cpu']],
        ['Ready', 'Drivers start the screen and the network, and you can log in.', ['os', 'app', 'gpu', 'screen', 'wifi', 'router']])),
      flow('page', 'You open a web page', steps(
        ['Enter', 'The browser looks up the name and opens a connection.', ['app', 'wifi', 'router', 'net']],
        ['A server answers', 'Text comes first, then the list of everything else the page needs.', ['net', 'server', 'router', 'wifi', 'app']],
        ['The browser builds it', 'It works out where each piece goes, and runs the page’s own programs.', ['app', 'os', 'cpu', 'ram']],
        ['You see it', 'The graphics processor assembles the layers.', ['app', 'gpu', 'screen']])),
      flow('game', 'You start a game', [
      { title: 'The lid opens', body: 'A magnet moves away from a sensor. A tiny controller that never sleeps wakes the machine. RAM was kept powered, so it carries on where it left off.', at: ['uefi', 'chipset', 'board', 'ram', 'cpu'] },
      { title: 'The game loads', body: 'Gigabytes flow from the SSD into RAM, and pictures go on to the graphics.', technical: 'NVMe queues let many reads run in parallel over PCI Express. The kernel maps files into memory and brings pages in as they are touched.', at: ['ssd', 'board', 'cpu', 'ram', 'gpu', 'os', 'drivers'] },
      { title: 'Full speed', body: 'For the first moments everything runs flat out. The battery is asked for far more than usual.', technical: 'Boost power may be two or three times the sustained rating, until the package or the case reaches its temperature limit.', at: ['cpu', 'gpu', 'battery', 'power'] },
      { title: 'Heat arrives', body: 'Pipes carry it to the fins, and the fan speeds up. That is the noise you hear.', at: ['cpu', 'gpu', 'cooling'] },
      { title: 'A balance', body: 'The processor lowers its speed until as much heat leaves as is made. The game runs on, a little slower than at the start.', technical: 'Firmware and hardware trade power between CPU and GPU, since they often share the same heat pipes.', at: ['cpu', 'gpu', 'cooling', 'uefi'] },
      ], 'hardware'),
    ],
  },
  specs: { processor: '4 to 16 cores, 15 to 45 W', memory: '8 to 64 GB', storage: '256 GB to 4 TB SSD', power: 'Battery of 40 to 100 Wh and a USB-C charger', energy: '5 to 10 W when idle, 60 W or more at full load', system: 'Windows, macOS or Linux', links: 'Wi-Fi, Bluetooth, USB, HDMI', offline: 'Everything installed on it', updates: 'Monthly for the system, now and then for the firmware' },
  learn: {
    first: ['what-is-a-computer', 'cpu-architecture', 'ram-rom'], further: ['motherboards-chipsets', 'boot-sequence', 'power-regulation', 'cache-memory'], security: ['uefi-security', 'tpm', 'secure-boot'],
    see: [see('Motherboard explorer', '/lab/motherboard', 'A larger, desktop board to turn in your hands.'), see('How a computer boots', '/learn/how-a-computer-boots', 'The start-up sequence, stage by stage.'), see('What is RAM?', '/learn/what-is-ram', 'Watch memory cells leak and be refreshed.'), see('Lock a key to the software', '/lab/hardware-security/tpm-sealing', 'Why the disk key is given only to an unaltered system.'), see('Start a computer', '/visualizations/boot-process', 'Every handover from the button to the login.')],
    terms: ['bus', 'cache', 'clock', 'interrupt', 'uefi', 'bootloader', 'kernel', 'secure-boot'],
  },
  references: [cite('usbPd', 'Power delivery up to 240 W.'), cite('nvme', 'The interface of fast solid-state drives.'), cite('flashWear', 'Flash cells wear out after a limited number of writes.'), cite('ddr5', 'Laptop memory and its refresh.'), cite('msSecureBoot', 'What secure boot checks.'), cite('lithium', 'Safe charging of lithium-ion cells.')],
} satisfies DeviceProfile
