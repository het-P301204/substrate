import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy, DeviceReference } from '../types'

const fibre: DeviceReference = { title: 'FTTH architectures', publisher: 'The Fiber Optic Association', url: 'https://www.thefoa.org/tech/ref/appln/FTTHarch.html', supports: 'How a fibre is shared, with splitters, line terminal and the box at home.' }
const cable: DeviceReference = { title: 'DOCSIS 3.1 technology', publisher: 'CableLabs', url: 'https://www.cablelabs.com/technologies/docsis-3-1', supports: 'Highest rates of data over television cable, in both directions.' }

export default {
  id: 'isp-connection',
  intro: [
    ...simply('You pay for a number, such as “300 megabits”. What you get is a chain: a line to your house, a part that you share with neighbours, an address, and the way to all other networks. The number describes one link of it.'),
    ...technically('This is a typical connection, not that of a named provider. Which technology, which address and which limits you have, only your contract and a few tests can say. No speed below is a measurement.'),
  ],
  facts: [
    { title: 'The line', list: [
      { name: 'Fibre to the home', value: 'One fibre from the exchange is split without electricity among up to 32 homes, or more', evidence: 'verified', source: 1 },
      { name: 'The box at your end', value: 'An optical network terminal (ONT), which turns light into Ethernet', evidence: 'verified', source: 1 },
      { name: 'What such a splitter costs', value: 'Up to about 18 dB with 32 branches, so in the worst case one part in sixty of the light arrives', evidence: 'verified', source: 1 },
      { name: 'Television cable', value: 'Up to 10 Gbit/s down and 1 Gbit/s up by the standard DOCSIS 3.1', evidence: 'claim', source: 2, note: 'For the whole cable, as its developers describe it. The homes on it share this.' },
      { name: 'Telephone line', value: 'The shorter the copper, the faster', evidence: 'verified', source: 1 },
      { name: 'Mobile', value: 'The cell is shared, and its load changes by the hour', evidence: 'principle' },
    ] },
    { title: 'The address', list: [
      { name: 'A public IPv4 address of your own', value: 'Often, but no longer always', evidence: 'principle' },
      { name: 'If not', value: 'An address from 100.64.0.0/10, shared with other customers behind one public address', evidence: 'verified', source: 3, note: 'It is called carrier-grade NAT. Nobody can then reach your home by IPv4 unless the provider helps.' },
      { name: 'IPv6', value: 'A prefix for your home, where the provider offers it', evidence: 'principle' },
      { name: 'Does it stay the same?', value: 'Depends on the contract', evidence: 'unknown', note: 'Many change it at each new connection.' },
    ] },
    { title: 'What the contract says', list: [
      { name: '“Up to”', value: 'A maximum at your line, not a promise for every website', evidence: 'principle' },
      { name: 'Delay', value: 'Rarely mentioned', evidence: 'unknown', note: 'For calls and games it matters more than the megabits. You can measure it yourself.' },
      { name: 'Sharing in the evening', value: 'Seldom published', evidence: 'unknown' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'A home on a shared fibre. Other technologies have other boxes at the same places.', drawing: {
    label: 'From the router at home through the optical terminal, a splitter shared with neighbours, and the provider’s network to other networks.',
    nodes: { router: ['Your router', 0, 0, 'connection'], ont: ['Optical terminal', 1, 0, 'connection'], split: ['Splitter in the street', 2, 0, 'matter'], near: ['Neighbours', 3, 0, 'machines'], olt: ['Line terminal', 2, 1, 'connection'], dns: ['Name server', 0, 1, 'code'], core: ['Provider’s network', 1, 1, 'connection'], nat: ['Shared address', 0, 2, 'connection'], peer: ['Exchange and other networks', 1, 2, 'connection'], cache: ['Video servers nearby', 2, 2, 'logic'] },
    links: ['router<>ont: Ethernet', 'ont<>split: light', 'split<>near', 'split<>olt', 'olt<>core', 'core<>dns', 'core<>nat', 'nat<>peer', 'core<>peer', 'core<>cache'],
  } },
  lessons: [
    { title: 'One light for the whole street', blocks: [
      ...simply('In the street hangs a small box without a plug. It splits the light from the exchange, so every home receives everything, and each box picks out what is meant for it. In the other direction the homes take turns, and the exchange decides when each may speak.'),
      ...technically('Downstream is a broadcast, so the standards for such networks encrypt the traffic for each terminal. Upstream is time-division: the line terminal grants slots, which adds a little delay and jitter. The splitter loses 3 dB each time it halves the light, plus a little more.'),
      { type: 'formula', tex: 's = \\frac{C}{n \\times a}', inputs: [{ symbol: 'C', name: 'Capacity of the shared part', unit: 'bit/s', min: 1e9, max: 1e10, value: 2.5e9, log: true }, { symbol: 'n', name: 'Homes on it', unit: '', min: 1, max: 128, value: 32, step: 1 }, { symbol: 'a', name: 'Share of them loading at full speed at this moment', unit: '', min: 0.05, max: 1, value: 0.1, step: 0.05 }], result: { symbol: 's', name: 'Left for each of those', unit: 'bit/s', of: ({ C, n, a }) => C / Math.max(1, n * a) }, say: ({ a }) => (a > 0.6 ? 'Everybody at once. It hardly ever happens, and no provider builds for it.' : 'Most homes are quiet most of the time. That is why sharing works.') },
    ] },
    { title: 'Is it the line, or is it the Wi-Fi?', blocks: [{ type: 'examples', items: [
      { title: 'Measure by cable first', body: 'Plug a computer into the router and run a speed test. If that is good and Wi-Fi is not, the provider is innocent.', to: '/networks/troubleshoot/wifi-interference' },
      { title: 'Good at noon, poor at nine', body: 'A shared part is full, at the provider or on the way to one service. Note times and values for a week before you call.', to: '/networks/troubleshoot/high-latency' },
      { title: 'Nothing on any device', body: 'Look at the lights of the terminal. A red or blinking light for the line means that the trouble is outside your home.', to: '/networks/troubleshoot/no-internet' },
    ] }] },
    { title: 'Do you have an address of your own?', blocks: [
      'Open the page of your router and find the address on the side of the line. If it begins with a number from 100.64 to 100.127, you share a public address with others. If it is public, it should be the same as a website shows that tells you your address.',
      { type: 'note', title: 'What sharing means for you', text: 'Browsing, films and calls work as usual. Reaching a camera or a server at home from outside does not work over IPv4. A VPN to a server that you rent, or IPv6, is the way round it.' },
    ] },
  ],
  unknown: [
    { what: 'How many homes share your line', why: 'Providers rarely publish it.' },
    { what: 'Which networks your provider is joined to', why: 'Some of it is public, for example at exchanges. Capacity and price of the links are not.' },
    { what: 'How your traffic is treated when the network is full', why: 'Rules on this differ from country to country, and so does what must be published.' },
  ],
  references: [fibre, cable, cite('cgnat', 'The range of addresses that providers use when customers share one.'), cite('natTerms', 'Words for address translation.'), cite('ookla', 'What the values of a speed test mean.')],
} satisfies CaseStudy
