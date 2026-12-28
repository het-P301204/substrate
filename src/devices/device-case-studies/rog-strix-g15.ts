import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy, DeviceReference } from '../types'

const spec: DeviceReference = { title: 'ROG Strix G15 (2022) G513, tech specs', publisher: 'ASUS', url: 'https://rog.asus.com/laptops/rog-strix/rog-strix-g15-2022-series/spec/', supports: 'Ports, radios, memory and security of twelve configurations.' }
const specUk: DeviceReference = { title: 'ROG Strix G15 (2022), tech specs for the United Kingdom', publisher: 'ASUS', url: 'https://rog.asus.com/uk/laptops/rog-strix/rog-strix-g15-2022-series/spec/', supports: 'The same table for the models sold in one country, with other processors.' }

export default {
  id: 'rog-strix-g15',
  intro: [
    ...simply('This laptop has three ways to reach a network: a cable, Wi-Fi and Bluetooth. Its maker lists them in a table. The table has a dozen columns, because “ROG Strix G15” is not one laptop but a family, and the columns do not agree about the cable.'),
    ...technically('The facts below come from ASUS’s specification pages for the models of 2022, whose codes begin with `G513R`. Models of 2020 and 2021 carry the same name with other parts. The controllers behind the ports are not named in the tables, so your own system is the better source for them.'),
    { type: 'note', title: 'First find out which one you have', text: 'The model code stands on the sticker underneath, for example `G513RC` followed by a dash and more characters. In Windows, open System Information and look at “System Model”. Then compare with the page of your country, because the versions differ.' },
  ],
  facts: [
    { title: 'Network', list: [
      { name: 'Cable, most listed versions', value: 'One RJ45 socket', evidence: 'verified', source: 1, note: 'The table gives no speed for these versions. The speed of the link shows it, see the experiments.' },
      { name: 'Cable, versions with RTX 3050', value: 'One socket for 2.5 Gbit/s', evidence: 'verified', source: 1, note: 'All versions named `G513RC` on both pages. The faster socket is in the version with the smaller graphics chip, so a name or a price does not tell you.' },
      { name: 'Power over the network cable', value: 'Not supported. The socket carries data only', evidence: 'verified', source: 1 },
      { name: 'Wi-Fi', value: 'Wi-Fi 6E (802.11ax), three bands, two antennas each way', evidence: 'verified', source: 1, note: 'The 6 GHz band can only be used where the country allows it, and with an access point that offers it.' },
      { name: 'Bluetooth', value: '5.2', evidence: 'verified', source: 1, note: 'ASUS adds that features and version may depend on system and driver.' },
      { name: 'Makers of the network chips', value: 'Not named in the table', evidence: 'unknown', note: 'Your Device Manager names them for your machine.' },
    ] },
    { title: 'The rest of the machine', list: [
      { name: 'Processor', value: 'Ryzen 7 6800H or Ryzen 9 6900HX, depending on the version', evidence: 'verified', source: 2, note: 'The case study about the 6800H takes that chip apart.' },
      { name: 'Memory', value: 'DDR5-4800 in two slots, 32 GB at most by the table', evidence: 'verified', source: 1 },
      { name: 'Drive', value: 'NVMe on PCI Express 4.0, two M.2 slots', evidence: 'verified', source: 1 },
      { name: 'USB-C', value: 'Two sockets at 10 Gbit/s, one of them also for display and charging', evidence: 'verified', source: 1 },
      { name: 'Security chip', value: 'A TPM in firmware', evidence: 'verified', source: 1 },
    ] },
    { title: 'What to expect from it', list: [
      { name: 'Speed over Wi-Fi at home', value: 'Set by distance, walls, neighbours and the access point', evidence: 'principle', note: 'The number of a Wi-Fi generation is a maximum under good conditions.' },
      { name: 'Delay by cable against Wi-Fi', value: 'Lower and steadier by cable', evidence: 'principle', note: 'A cable is shared with nobody. The air is.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'How network parts are usually connected in a laptop of this kind. The sockets and radios are published. The links inside are typical, and not taken from a circuit diagram.', drawing: {
    label: 'Processor with memory and drive, joined to an Ethernet controller and a wireless card, which lead to a cable and to antennas.',
    nodes: { ram: ['DDR5 memory', 0, 0, 'logic'], cpu: ['Ryzen processor', 1, 0, 'logic'], ssd: ['NVMe drive', 2, 0, 'logic'], eth: ['Ethernet controller', 0, 1, 'connection'], card: ['Wireless card', 1, 1, 'connection'], usb: ['USB-C sockets', 2, 1, 'connection'], rj: ['RJ45 socket', 0, 2, 'connection'], ant: ['Two antennas', 1, 2, 'connection'], dock: ['Dock or adapter', 2, 2, 'machines'] },
    links: ['ram<>cpu', 'cpu<>ssd', 'cpu<>card', 'eth<>rj', 'card<>ant', 'usb<>dock', 'cpu<>eth: PCI Express', 'cpu<>usb'],
  } },
  lessons: [
    { title: 'Three networks in one machine', blocks: [
      ...simply('Plug in the cable while Wi-Fi is on, and the laptop has two addresses at the same time, one for each. It then sends through the cable, because the system considers it the better way. Pull the cable out, and Wi-Fi takes over. Bluetooth keeps to itself: it joins your headphones, not the internet.'),
      ...technically('Every interface has a [[mac-address]] and an IP configuration of its own. When two default routes exist, the system picks the one with the lower metric, and Windows derives that from the speed of the link. Connections that are open stay bound to the old address, so a download over TCP breaks when the way changes. QUIC can carry on.'),
      { type: 'walk', title: 'From program to cable', diagram: { label: 'A program hands data to the system, which chooses an interface.', nodes: { app: ['Program', 0, 0, 'code'], os: ['Windows', 1, 0, 'code'], table: ['Routing table', 2, 0, 'logic'], eth: ['Cable', 0, 1, 'connection'], wifi: ['Wi-Fi', 1, 1, 'connection'], router: ['Your router', 1, 2, 'connection'] }, links: ['app>os', 'os<>table', 'os>eth', 'os>wifi', 'eth<>router', 'wifi<>router'] }, steps: [
        { title: 'The program knows nothing of cables', body: 'It asks the system for a connection to an address.', at: ['app', 'os'] },
        { title: 'The system looks at its table', body: 'Two ways lead to the router. The one with the smaller number wins.', technical: 'Longest prefix first, then the lowest metric.', at: ['os', 'table'] },
        { title: 'The cable is used', body: 'The frame leaves through the socket, with the hardware address of the cable’s interface.', at: ['os', 'eth', 'router'] },
        { title: 'Without a cable', body: 'The route through the cable disappears, and the one over Wi-Fi is the best that is left.', at: ['os', 'wifi', 'router'] },
      ] },
    ] },
    { title: 'What “2.5G” changes, and what it does not', blocks: [
      'A link runs at the highest speed that both ends know. A socket for 2.5 Gbit/s on a router with 1 Gbit/s runs at 1 Gbit/s.',
      { type: 'formula', tex: 't = \\frac{8 \\times S}{0.94 \\times B}', inputs: [{ symbol: 'S', name: 'Size of the file', unit: 'B', min: 1e8, max: 1e11, value: 5e10, log: true }, { symbol: 'B', name: 'Speed of the slowest link', unit: 'bit/s', min: 1e8, max: 2.5e9, value: 1e9, log: true }], result: { symbol: 't', name: 'Time for the transfer', unit: 's', of: ({ S, B }) => (8 * S) / (0.94 * B) }, say: (_, t) => (t > 600 ? 'Long enough to look for the slowest link in the chain.' : t > 60 ? 'Copying to another computer at home. Drive and link should both keep up.' : 'Quick. For ordinary websites the delay matters more than this.') },
      ...technically('The factor of 0.94 stands for headers with ordinary frames of 1,500 bytes. For the internet at home the line of the provider is usually the limit, so a faster socket shows only between two machines in the same house.'),
    ] },
    { title: 'Experiments on your own laptop', blocks: [{ type: 'concepts', items: [
      { name: 'Which speed did the cable agree on?', body: 'In Windows: Settings, Network and internet, Ethernet. The line “Link speed” shows what both ends settled on. An old cable or an old switch shows up here.' },
      { name: 'Which chips are inside?', body: 'Device Manager, “Network adapters”. The names there are the ones that the table leaves out.' },
      { name: 'Which band is in use?', body: 'Click the properties of your Wi-Fi. They show band, channel and protocol. If you never see 6 GHz, your access point or your country does not offer it.' },
      { name: 'Two addresses at once', body: '`ipconfig /all` lists every interface with its own addresses. Look for the “Default Gateway” of each.' },
    ] }] },
  ],
  unknown: [
    { what: 'The network controllers', why: 'ASUS lists standards and sockets, not chips. The same model may be built with parts of different makers.' },
    { what: 'The speed of the plain “RJ45” versions', why: 'The table writes 2.5G for some versions and nothing for the others. An ordinary socket today usually means 1 Gbit/s, but the page does not say so.' },
    { what: 'How the parts are wired', why: 'No circuit diagram is published. The drawing above shows the usual arrangement.' },
    { what: 'Where the antennas sit', why: 'It is not stated in the table. In most laptops they run around the display.' },
  ],
  references: [spec, specUk, cite('wifi6', 'What Wi-Fi 6 and 6E add.'), cite('msIpconfig', 'The command that lists every interface.'), cite('ryzen6800h', 'The processor of some of these versions.')],
} satisfies CaseStudy
