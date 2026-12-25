import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'iphone-15',
  intro: [
    ...simply('Apple describes cameras, screen and radios in great detail. About three things that every technical test begins with, it says nothing. That tells you something as well.'),
    ...technically('A useful exercise in reading sources: a specification page for what is promised, a security guide for how it is built, and third parties for what is left out. Each has a different weight.'),
  ],
  facts: [
    { title: 'Computer', list: [
      { name: 'Main chip', value: 'A16 Bionic', evidence: 'verified', source: 1 },
      { name: 'CPU', value: '6 cores: 2 for performance, 4 for efficiency', evidence: 'verified', source: 1 },
      { name: 'GPU and Neural Engine', value: '5 cores and 16 cores', evidence: 'verified', source: 1 },
      { name: 'Clock speed', value: 'Not stated', evidence: 'unknown', note: 'Test programs measure one. Apple does not name it on its page.' },
      { name: 'RAM', value: 'Not stated by Apple. A repair site lists 6 GB', evidence: 'unknown', source: 2 },
    ] },
    { title: 'Screen and cameras', list: [
      { name: 'Screen', value: '6.1-inch OLED, 2,556 × 1,179 points, 460 per inch', evidence: 'verified', source: 1 },
      { name: 'Brightness', value: '1,000 nits typical, 1,600 for bright film scenes, 2,000 outdoors', evidence: 'verified', source: 1 },
      { name: 'Refresh rate', value: 'Not stated', evidence: 'unknown' },
      { name: 'Main camera', value: '48 megapixels, f/1.6, with a sensor that moves against shake', evidence: 'verified', source: 1 },
      { name: 'Second camera', value: '12 megapixels, 120° wide', evidence: 'verified', source: 1 },
    ] },
    { title: 'Radios and connections', list: [
      { name: 'Radios', value: '5G, Wi-Fi 6, Bluetooth 5.3, ultra-wideband, NFC', evidence: 'verified', source: 1 },
      { name: 'USB-C', value: 'USB 2, up to 480 Mbit/s, with DisplayPort', evidence: 'verified', source: 1, note: 'The plug is new, and the speed is that of the year 2000. The shape of a socket says nothing about its speed.' },
    ] },
    { title: 'Battery and case', list: [
      { name: 'Video playback', value: 'Up to 20 hours', evidence: 'claim', source: 1 },
      { name: 'Battery capacity', value: 'Not stated by Apple. 3,349 mAh according to a regulatory database', evidence: 'unknown', source: 3, note: 'Reported by the press from a Chinese register. It is a good source, but not Apple.' },
      { name: 'Water', value: 'IP68: 6 metres for up to 30 minutes', evidence: 'verified', source: 1, note: 'Tested in fresh water when new. Seals age.' },
      { name: 'Weight', value: '171 g', evidence: 'verified', source: 1 },
    ] },
    { title: 'Security', list: [
      { name: 'Secure Enclave', value: 'A separate processor in the main chip, with its own boot code and encrypted memory', evidence: 'verified', source: 4 },
      { name: 'First code', value: 'Fixed in the chip. It checks iBoot, and iBoot checks the kernel', evidence: 'verified', source: 5 },
      { name: 'File encryption', value: 'A key of its own for every file, AES-256 on this chip’s generation', evidence: 'verified', source: 6 },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The Secure Enclave and the AES engine are drawn separately, but sit inside the A16. The blocks are named by Apple. How they are arranged on the board is general, not taken from a schematic.', drawing: {
    label: 'iPhone 15: main chip with its processors, storage, radios, cameras and screen.',
    nodes: { cam: ['48 and 12 MP cameras', 0, 0, 'machines'], oled: ['OLED screen', 1, 0, 'machines'], radios: ['5G, Wi-Fi 6, Bluetooth, UWB', 2, 0, 'connection'], enclave: ['Secure Enclave', 0, 1, 'connection'], a16: ['A16: CPU, GPU, Neural Engine', 1, 1, 'logic'], ram: ['RAM', 2, 1, 'logic'], usb: ['USB-C', 0, 2, 'matter'], aes: ['AES engine', 1, 2, 'connection'], flash: ['Encrypted storage', 2, 2, 'logic'] }, links: ['cam>a16', 'a16>oled', 'radios<>a16', 'enclave<>a16', 'a16<>ram', 'usb<>a16', 'a16<>aes', 'aes<>flash', 'enclave>aes'],
  } },
  lessons: [
    { title: 'What a maker leaves out', blocks: [
      ...simply('RAM, battery capacity, clock speed and refresh rate: exactly the figures in which other phones look better on paper. Apple’s argument is that such numbers alone say little. That is not wrong. But leaving them out also makes comparison harder.'),
      ...technically('Capacity in mAh is indeed meaningless without voltage and consumption, and “up to 20 hours” is meaningless without the test conditions. An independent test under fixed conditions beats both.'),
    ] },
    { title: 'A chain of trust that is documented', blocks: [
      'Here Apple is unusually open. Its security guide describes how the phone starts.',
      { type: 'walk', title: 'From switched off to unlocked', diagram: { label: 'The secure start of an iPhone.', nodes: { rom: ['Boot ROM', 0, 0, 'logic'], iboot: ['iBoot', 1, 0, 'code'], kernel: ['Kernel', 2, 0, 'code'], sep: ['Secure Enclave', 1, 1, 'connection'], files: ['Your files', 2, 1, 'logic'] }, links: ['rom>iboot', 'iboot>kernel', 'sep>files', 'kernel>files'] }, steps: [
        { title: 'Code that cannot be changed', body: 'It was laid down when the chip was made, and contains Apple’s public key.', at: ['rom'] },
        { title: 'Each checks the next', body: 'If a signature is wrong, the phone stops and asks to be restored by a computer.', at: ['rom', 'iboot', 'kernel'] },
        { title: 'Two others start by themselves', body: 'The Secure Enclave and the modem have secure starts of their own.', at: ['sep'] },
        { title: 'The passcode', body: 'Only now does the Enclave release the keys for most of your files.', technical: 'Data Protection classes: by default, app data becomes readable after the first unlock. A stricter class locks it again as soon as you lock the phone.', at: ['sep', 'files', 'kernel'] },
      ] },
    ] },
    { title: 'The slow plug', blocks: [
      { type: 'formula', tex: 't = \\frac{8 \\times S}{r}', inputs: [{ symbol: 'S', name: 'Size of your videos', unit: 'B', min: 1e9, max: 2.56e11, value: 5e10, log: true }, { symbol: 'r', name: 'Speed of the connection', unit: 'bit/s', min: 4.8e8, max: 1e10, value: 4.8e8, log: true }], result: { symbol: 't', name: 'Time at best', unit: 'min', of: ({ S, r }) => (8 * S) / r / 60 }, say: ({ r }) => (r < 6e8 ? 'USB 2: this phone’s cable. In practice it takes longer still, and Wi-Fi may be as quick.' : 'A faster kind of USB, which has the very same plug.') },
    ] },
  ],
  unknown: [
    { what: 'RAM, clock, refresh rate, battery capacity', why: 'Apple does not state them on its specification page. Measurements and registers fill the gap, with varying reliability.' },
    { what: 'The makers of many parts', why: 'Several companies deliver the same part, for example screens. Two phones from one box may differ.' },
    { what: 'The inside of the A16', why: 'Apple names the numbers of cores. How each is built is known only from research by outsiders.' },
  ],
  references: [cite('iphone15', 'What Apple promises.'), cite('iphone15Listing', 'RAM and battery, as listed by a repair site.'), cite('iphone15Battery', 'Battery capacities from a regulatory register.'), cite('secureEnclave', 'The separate security processor.'), cite('appleBoot', 'How each stage checks the next.'), cite('dataProtection', 'How files are encrypted.')],
} satisfies CaseStudy
