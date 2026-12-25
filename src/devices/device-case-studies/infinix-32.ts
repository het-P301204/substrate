import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'infinix-32',
  intro: [
    ...simply('“Infinix 32-inch TV” is not one product. There are several models, which differ in memory, software and sockets. So the first step is to read the label on the back.'),
    ...technically('For low-cost televisions the public record is thin: a shop page, a retailer’s table, no datasheet. The table keeps the models apart and shows where each figure comes from.'),
    { type: 'note', title: 'Which one do you have?', text: 'The model name is on a sticker on the back and usually in the settings under “About”. Compare it before you use any of these figures.' },
  ],
  facts: [
    { title: 'Model 32Y1', list: [
      { name: 'Screen', value: '1,366 × 768 points, 60 pictures a second, 250 nits', evidence: 'claim', source: 1, note: 'From a page that sells Infinix TVs in India. It does not say clearly that it is run by the maker.' },
      { name: 'Backlight', value: 'LEDs directly behind the panel', evidence: 'claim', source: 1 },
      { name: 'Software and storage', value: 'Linux, 4 GB', evidence: 'claim', source: 1 },
      { name: 'Sockets', value: '3 HDMI, 2 USB, Ethernet, headphones', evidence: 'claim', source: 1 },
      { name: 'Wi-Fi', value: '802.11 b/g/n with two antennas', evidence: 'claim', source: 1 },
      { name: 'Power', value: '60 W, and 0.5 W in standby', evidence: 'claim', source: 1 },
      { name: 'Sound', value: '20 W', evidence: 'claim', source: 1 },
      { name: 'RAM', value: 'Given as “NA”', evidence: 'unknown', source: 1 },
    ] },
    { title: 'Model Y1 Plus (32Y1V)', list: [
      { name: 'Screen', value: '1,366 × 768 points, 250 nits', evidence: 'claim', source: 2, note: 'From a retailer’s listing.' },
      { name: 'Memory', value: '500 MB RAM, 4 GB storage', evidence: 'claim', source: 2 },
      { name: 'Sockets and sound', value: '2 HDMI, 2 USB, 16 W', evidence: 'claim', source: 2 },
    ] },
    { title: 'Model X3 (32X3)', list: [
      { name: 'Memory', value: '1 GB RAM, 8 GB storage', evidence: 'claim', source: 3, note: 'From a retailer’s listing.' },
      { name: 'Software', value: 'Android', evidence: 'claim', source: 3 },
      { name: 'Sockets and radios', value: '3 HDMI, 2 USB, Wi-Fi, Bluetooth', evidence: 'claim', source: 3 },
    ] },
    { title: 'All models', list: [
      { name: 'Main chip', value: '“Quad-core”, without a name', evidence: 'unknown' },
      { name: 'Maker and type of the panel', value: 'Not stated', evidence: 'unknown' },
      { name: 'How long there will be updates', value: 'Nothing found', evidence: 'unknown' },
      { name: 'Structure', value: 'One main board, one power supply, panel with its controller', evidence: 'representative', note: 'Usual in this price range. Not checked by opening one.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'How a television of this size is usually built. Not a drawing of an Infinix board.', drawing: {
    label: 'A small LED television: power, main board, panel, backlight, speakers and sockets.',
    nodes: { hdmi: ['HDMI and USB', 0, 0, 'connection'], mem: ['0.5 to 1 GB RAM, 4 to 8 GB storage', 1, 0, 'logic'], amp: ['Amplifier and speakers', 2, 0, 'machines'], remote: ['Remote', 0, 1, 'machines'], soc: ['TV chip, four cores', 1, 1, 'logic'], tcon: ['Display controller', 2, 1, 'logic'], panel: ['1,366 × 768 panel', 3, 1, 'machines'], wifi: ['Wi-Fi', 0, 2, 'connection'], psu: ['Power supply', 2, 2, 'matter'], led: ['LED backlight', 3, 2, 'matter'] }, links: ['hdmi>soc', 'remote>soc', 'wifi>soc', 'soc<>mem', 'soc>amp', 'soc>tcon', 'tcon>panel', 'led>panel', 'psu>led', 'psu>soc'],
  } },
  lessons: [
    { title: 'Reading “HD Ready”', blocks: [
      ...simply('HD Ready means that it accepts HD, not that it shows all of it. This panel has about one million points, and a Full HD film has two million. The TV has to leave out half. At 32 inches and three metres away, you will hardly notice.'),
      { type: 'formula', tex: 'd = \\frac{w}{n \\times \\tan(1/60°)}', inputs: [{ symbol: 'w', name: 'Width of the picture', unit: 'm', min: 0.5, max: 1.5, value: 0.7, step: 0.01 }, { symbol: 'n', name: 'Points across', unit: '', min: 1366, max: 3840, value: 1366, step: 1 }], result: { symbol: 'd', name: 'From here on you cannot see single points', unit: 'm', of: ({ w, n }) => w / n / Math.tan(Math.PI / 180 / 60) }, say: (_, d) => `A person with normal sight resolves about one minute of arc. Sit further away than ${d.toFixed(1)} m, and more points would make no difference to you.` },
    ] },
    { title: 'Why little memory matters most', blocks: [
      ...simply('With 500 MB, the system, the app and several complete pictures must share very little room. So apps start slowly, and are closed as soon as you leave them. The panel will be fine in eight years. The computer will be the first to annoy you.'),
      ...technically('One decoded 1080p frame in 8-bit 4:2:0 takes about 3 MB, and a decoder keeps up to a dozen. A streaming app built on a browser engine easily wants 200 to 300 MB. That leaves the system constantly close to its limit.'),
      'There is a simple cure: a streaming stick in one of the HDMI sockets. The TV then only has to make light.',
      { type: 'compare', id: 'tv-box' },
    ] },
    { title: 'What it costs to run', blocks: [{ type: 'formula', tex: 'E = \\frac{P \\times h \\times 365}{1000}', inputs: [{ symbol: 'P', name: 'Power while on', unit: 'W', min: 20, max: 150, value: 60, step: 5 }, { symbol: 'h', name: 'Hours a day', unit: 'h', min: 0.5, max: 12, value: 4, step: 0.5 }], result: { symbol: 'E', name: 'Energy in a year', unit: 'kWh', of: ({ P, h }) => (P * h * 365) / 1000 }, say: () => '60 W is the figure on the label, probably the maximum. With a darker picture it needs less. Standby at 0.5 W adds about 4 kWh a year.' }] },
  ],
  unknown: [
    { what: 'The main chip', why: 'Its name would tell which video formats it decodes and how old it is. Only “quad-core” is stated, and one page of the maker says “quad-core” and “octa-core” about the same TV.' },
    { what: 'The panel', why: 'Its maker and type decide contrast and viewing angle. Makers change suppliers without changing the name of the TV.' },
    { what: 'Support', why: 'No date was found until which there will be updates. For a device on your home network, that is worth asking before you buy.' },
  ],
  references: [cite('infinixY1', 'The figures for the 32Y1.'), cite('infinixY1Plus', 'A retailer’s figures for the Y1 Plus.'), cite('infinixX3', 'A retailer’s figures for the X3.'), cite('infinixTvY1', 'The maker’s page that names both “quad-core” and “octa-core”.')],
} satisfies CaseStudy
