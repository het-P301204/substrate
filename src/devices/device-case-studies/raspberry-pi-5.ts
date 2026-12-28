import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'raspberry-pi-5',
  intro: [
    ...simply('This is the best computer for looking closely: a bare board, readable chips, and a maker who explains even how it starts. Almost every line in the table below is published.'),
    ...technically('The interesting design decision is the split into two chips: an application processor without most of the usual peripherals, and RP1, an I/O controller of the maker’s own, on a PCI Express link.'),
  ],
  facts: [
    { title: 'Computing', list: [
      { name: 'Main chip', value: 'BCM2712, 16 nm', evidence: 'verified', source: 3 }, { name: 'CPU', value: 'Four Arm Cortex-A76 cores at 2.4 GHz', evidence: 'verified', source: 1 },
      { name: 'Cache', value: '512 KB level 2 for each core, 2 MB level 3 for all', evidence: 'verified', source: 1 }, { name: 'Graphics', value: 'VideoCore VII, 800 MHz', evidence: 'verified', source: 2 },
      { name: 'RAM', value: '1, 2, 4, 8 or 16 GB of LPDDR4X', evidence: 'verified', source: 2 }, { name: 'Against its predecessor', value: 'Two to three times the CPU speed', evidence: 'claim', source: 2 },
    ] },
    { title: 'Connections', list: [
      { name: 'Input and output chip', value: 'RP1, made by Raspberry Pi, on four lanes of PCI Express 2.0', evidence: 'verified', source: 3 }, { name: 'USB', value: 'Two at 5 Gbit/s, two with USB 2.0', evidence: 'verified', source: 1 },
      { name: 'Network', value: 'Gigabit Ethernet, Wi-Fi 5, Bluetooth 5.0', evidence: 'verified', source: 1 }, { name: 'Screens', value: 'Two in 4K at 60 pictures a second', evidence: 'verified', source: 1 },
      { name: 'Free for you', value: 'One lane of PCI Express 2.0, two camera or display connectors, 40 pins', evidence: 'verified', source: 1 },
    ] },
    { title: 'Power and start', list: [
      { name: 'Supply', value: '5 volts and 5 amps by USB-C', evidence: 'verified', source: 1 },
      { name: 'With a 3 amp supply', value: 'It works, but USB devices get only 600 mA in all', evidence: 'verified', source: 3 },
      { name: 'Typical use of the bare board', value: '800 mA, about 4 W', evidence: 'verified', source: 3 },
      { name: 'Power chip', value: 'Present, but not named in the documentation that was checked', evidence: 'unknown', note: 'A part number circulates on the internet. It could not be confirmed.' },
      { name: 'Start', value: 'Code in the chip, then a bootloader in a small flash chip, then the system', evidence: 'verified', source: 3 },
      { name: 'Secure boot', value: 'Optional. You set it up yourself, with your own key', evidence: 'verified', source: 3 },
    ] },
    { title: 'Its relatives', list: [
      { name: 'Raspberry Pi 4', value: 'Four Cortex-A72 cores', evidence: 'verified', source: 3, note: 'Two pages of the maker give different clocks, 1.5 and 1.8 GHz. Even good sources can contradict themselves.' },
      { name: 'Zero 2 W', value: 'Four Cortex-A53 cores at 1 GHz, 512 MB', evidence: 'verified', source: 3 },
    ] },
  ],
  diagram: { evidence: 'verified', caption: 'The two chips and what is connected to each, as described in the maker’s documentation.', drawing: {
    label: 'Raspberry Pi 5: main chip with memory and screens, RP1 with USB, network and pins.',
    nodes: { ram: ['LPDDR4X RAM', 0, 0, 'logic'], soc: ['BCM2712', 1, 0, 'logic'], hdmi: ['Two HDMI outputs', 2, 0, 'machines'], free: ['Free PCI Express lane', 3, 1, 'connection'], eeprom: ['Boot flash', 0, 1, 'code'], rp1: ['RP1', 1, 1, 'logic'], card: ['Memory card', 2, 1, 'logic'], usb: ['USB ports', 0, 2, 'connection'], eth: ['Gigabit Ethernet', 1, 2, 'connection'], pins: ['40 pins', 2, 2, 'machines'], cam: ['Camera and display', 3, 2, 'machines'] },
    links: ['ram<>soc', 'soc>hdmi', 'soc<>rp1: PCIe ×4', 'eeprom>soc', 'soc<>card', 'soc<>free', 'rp1<>usb', 'rp1<>eth', 'rp1<>pins', 'rp1<>cam'],
  } },
  lessons: [
    { title: 'Why two chips?', blocks: [
      ...simply('The fast chip changes with every generation. The slow connections, such as pins and USB, stay the same for decades. If they sit in a chip of their own, the fast one can be replaced without starting again from zero.'),
      ...technically('Analog-heavy I/O does not shrink with newer processes, so it is cheaper on an older one. The price is a hop over PCI Express: a pin access takes longer than on earlier boards. RP1’s own state machines make up for that where exact timing counts.'),
      { type: 'formula', tex: 'B = n \\times 0.5\\ \\mathrm{GB/s}', inputs: [{ symbol: 'n', name: 'Lanes of PCI Express 2.0', unit: '', min: 1, max: 4, value: 4, step: 1 }], result: { symbol: 'B', name: 'Bandwidth in one direction', unit: 'B/s', of: ({ n }) => n * 5e8 }, say: ({ n }) => (n === 4 ? 'The link to RP1. It carries both fast USB ports, the network and the cameras together.' : n === 1 ? 'The lane left free for you. For an SSD that is several times faster than a memory card.' : 'Not used on this board.') },
    ] },
    { title: 'A start with nothing hidden', blocks: [
      { type: 'walk', title: 'From power to Linux', diagram: { label: 'The start of a Raspberry Pi 5.', nodes: { rom: ['Boot ROM', 0, 0, 'logic'], eeprom: ['Bootloader in flash', 1, 0, 'code'], ram: ['RAM', 2, 0, 'logic'], card: ['Card, SSD or network', 1, 1, 'logic'], kernel: ['Linux kernel', 2, 1, 'code'] }, links: ['rom>eeprom', 'eeprom>ram', 'eeprom<>card', 'card>kernel'] }, steps: [
        { title: 'Code in the chip', body: 'It cannot be changed. It looks for the next stage in a small flash chip on the board.', at: ['rom', 'eeprom'] },
        { title: 'The bootloader', body: 'It sets clocks and starts the memory. You can update it and change its settings.', at: ['eeprom', 'ram'] },
        { title: 'Where is the system?', body: 'It tries card, drive or network, in an order that you choose.', at: ['eeprom', 'card'] },
        { title: 'Linux', body: 'The kernel gets a list of the hardware (the device tree) and takes over.', at: ['card', 'kernel'] },
      ] },
    ] },
    { title: 'Experiments', blocks: [{ type: 'concepts', items: [{ name: 'Card against SSD', body: 'Start from both, and measure the time to the desktop.' }, { name: 'With and without a cooler', body: 'Run a long calculation and watch clock and temperature.' }, { name: 'One pin, one LED', body: 'With a resistor of 330 Ω. It is the first program of every hardware engineer.' }] }, { type: 'compare', id: 'mcu-sbc' }] },
  ],
  unknown: [
    { what: 'The full datasheet of the main chip', why: 'Broadcom publishes parts of it. Some of the graphics unit and firmware are closed.' },
    { what: 'The part number of the power chip', why: 'The documentation mentions its functions, but not its name in the pages that were checked.' },
    { what: 'The complete circuit diagram', why: 'Only reduced schematics are usually published for these boards. Whether one exists for this board was not checked.' },
  ],
  references: [cite('pi5', 'The maker’s product page.'), cite('pi5Brief', 'The product brief, with memory sizes and graphics clock.'), cite('piDocs', 'Chips, start-up, power and security in the documentation.')],
} satisfies CaseStudy
