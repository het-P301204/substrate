import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'esp32-devices',
  intro: [
    ...simply('Open a cheap smart plug, a plant sensor or a home-made robot, and there is a good chance of finding a small metal lid with this chip under it. Unlike most makers, Espressif publishes a thick description, free for everyone.'),
    ...technically('Three members of the family show how such a chip develops: the original dual-core ESP32, the smaller C3 with a RISC-V core, and the C6 with Wi-Fi 6 and an 802.15.4 radio for Thread and Zigbee.'),
  ],
  facts: [
    { title: 'ESP32 (the original)', list: [
      { name: 'Processor', value: 'One or two cores, up to 240 MHz', evidence: 'verified', source: 1 }, { name: 'Memory', value: '520 KB SRAM, 448 KB ROM', evidence: 'verified', source: 1 },
      { name: 'Radios', value: 'Wi-Fi b/g/n at 2.4 GHz, Bluetooth 4.2 classic and Low Energy', evidence: 'verified', source: 1 }, { name: 'Pins', value: '34, six of them inputs only', evidence: 'verified', source: 1 },
      { name: 'Deep sleep', value: 'About 10 µA', evidence: 'verified', source: 1 }, { name: 'Current while sending', value: 'About 240 mA', evidence: 'verified', source: 1, note: 'At full power, with the sender on half of the time.' },
    ] },
    { title: 'ESP32-C3', list: [
      { name: 'Processor', value: 'One RISC-V core, up to 160 MHz', evidence: 'verified', source: 2 }, { name: 'Memory', value: '400 KB SRAM', evidence: 'verified', source: 2 },
      { name: 'Radios', value: 'Wi-Fi b/g/n, Bluetooth 5 Low Energy', evidence: 'verified', source: 2 }, { name: 'Deep sleep', value: 'About 5 µA', evidence: 'verified', source: 2 },
    ] },
    { title: 'ESP32-C6', list: [
      { name: 'Processor', value: 'A RISC-V core up to 160 MHz, and a second frugal one up to 20 MHz', evidence: 'verified', source: 3 }, { name: 'Memory', value: '512 KB SRAM', evidence: 'verified', source: 3 },
      { name: 'Radios', value: 'Wi-Fi 6 at 2.4 GHz, Bluetooth Low Energy, IEEE 802.15.4 for Thread and Zigbee', evidence: 'verified', source: 3 }, { name: 'Deep sleep', value: 'About 7 µA', evidence: 'verified', source: 3 },
    ] },
    { title: 'Security and software', list: [
      { name: 'Secure boot and encrypted flash', value: 'Available on all three', evidence: 'verified', source: 1, note: 'Available does not mean switched on. That is up to the maker of the device.' },
      { name: 'Matter', value: 'Over Wi-Fi on all of them, over Thread on the C6', evidence: 'verified', source: 4 },
      { name: 'What is in your smart plug', value: 'Perhaps this chip, perhaps another', evidence: 'representative', note: 'Makers change parts without notice.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'A typical battery-powered sensor with such a chip. Only the blocks inside the frame come from the datasheet.', drawing: {
    label: 'An ESP32 chip with processor, memory, radio and pins, and the parts of a sensor around it.',
    nodes: { cpu: ['Processor', 1, 0, 'logic'], sram: ['SRAM and ROM', 2, 0, 'logic'], radio: ['Wi-Fi and Bluetooth', 1, 1, 'connection'], adc: ['Converter and pins', 2, 1, 'matter'], crypto: ['Encryption circuits', 1, 2, 'connection'], ulp: ['Low-power part', 2, 2, 'logic'], antenna: ['Antenna', 0, 1, 'connection'], sensor: ['Sensor', 3, 1, 'matter'], flash: ['Flash chip', 3, 0, 'logic'], battery: ['Battery and regulator', 0, 2, 'matter'] }, links: ['cpu<>sram', 'cpu<>radio', 'radio<>antenna', 'sensor>adc', 'sram<>flash', 'adc<>sram', 'crypto<>radio', 'ulp>adc', 'battery>radio'],
    frames: [{ name: 'On the chip', from: [1, 0], to: [2, 2] }],
  } },
  lessons: [
    { title: 'Ten microamps, and then a quarter of an ampere', blocks: [
      ...simply('Between sleeping and sending lies a factor of more than 20,000. So the battery’s life depends almost entirely on how rarely the chip wakes up.'),
      { type: 'formula', tex: 'L = \\frac{Q}{I_s + \\frac{I_a \\times t}{T}}', inputs: [{ symbol: 'Q', name: 'Battery', unit: 'Ah', min: 0.2, max: 5, value: 2.5, step: 0.1 }, { symbol: 't', name: 'Awake each time', unit: 's', min: 0.2, max: 10, value: 3, step: 0.1 }, { symbol: 'T', name: 'Time between two reports', unit: 's', min: 30, max: 86400, value: 1800, log: true }, { symbol: 'I_a', name: 'Average current while awake', unit: 'A', min: 0.03, max: 0.24, value: 0.1, step: 0.01 }], result: { symbol: 'L', name: 'Battery life in days', unit: '', of: ({ Q, t, T, I_a }) => Q / (1e-5 + (I_a * t) / T) / 24 }, say: (_, L) => (L > 700 ? 'About two years or more. By now the battery’s own losses matter as well.' : L > 90 ? 'Months. Fewer reports or a quicker connection would help most.' : 'Weeks at best. Wi-Fi is the wrong radio for reports this frequent. Think of Thread or Bluetooth.') },
      'The sleep current is fixed at 10 µA here, as in the datasheet of the original ESP32. A real board adds the losses of its regulator and sensor.',
      { type: 'visual', visual: 'radio-duty', caption: 'The same calculation as a picture.' },
    ] },
    { title: 'Why the C6 needs a second radio', blocks: [
      ...simply('Wi-Fi is made for large amounts of data. Joining alone takes a second or more. Thread is made for a few bytes: wake, say it, sleep. The C6 can do either, and the maker chooses.'),
      ...technically('The 802.15.4 radio runs at 250 kbit/s. A sleepy Thread device keeps its association while asleep, so a report needs milliseconds. The guide for the Matter software confirms Matter over Thread for the C6, and over Wi-Fi for the others.'),
    ] },
    { title: 'Security: possible, not automatic', blocks: [
      'Secure boot, encrypted flash and a hardware random generator are all there. But they have to be switched on in the factory, and they cannot be undone. Makers in a hurry leave them off. You cannot see from the outside which it is.',
      { type: 'concepts', items: [{ name: 'Your own projects', body: 'Do not put passwords into the program text. Use the encrypted storage area.' }, { name: 'Bought devices', body: 'Give them a network of their own, and reset them before you throw them away: the Wi-Fi password is in the flash.' }] },
    ] },
  ],
  unknown: [
    { what: 'The radio’s inner software', why: 'The part that runs Wi-Fi comes as a finished file, without its source text. Everything around it is open.' },
    { what: 'What a finished product does with it', why: 'The chip is documented. The device around it is usually not.' },
    { what: 'Real battery life', why: 'It depends on the regulator, the antenna, the distance to the router and the cold. Measure it.' },
  ],
  references: [cite('esp32', 'The original chip.'), cite('esp32c3', 'The smaller RISC-V version.'), cite('esp32c6', 'The version with Wi-Fi 6 and 802.15.4.'), cite('espMatter', 'Which chip speaks Matter over which network.')],
} satisfies CaseStudy
