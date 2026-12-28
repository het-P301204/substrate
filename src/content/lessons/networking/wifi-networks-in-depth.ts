import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'wifi-networks-in-depth',
  intro: {
    what: 'A Wi-Fi network is more than one box with an antenna. It is a plan: which bands, which channels, how wide, how strong, and how a device moves from one access point to the next.',
    why: 'The same equipment can give an excellent network or a useless one. The difference is where it stands and how it is set.',
    problem: 'The air has room for only a few senders at a time. Every neighbour, every wall and every slow device takes some of it, and nobody is in charge of the whole.',
    where: 'In flats, schools, offices, hotels, stations and stadiums. The larger the crowd, the more the plan matters.',
    engineer: 'More transmit power is the first idea of a beginner and rarely the answer. Once you think in signal, noise and airtime, most Wi-Fi problems explain themselves.',
  },
  simple: [
    { type: 'statement', text: 'A teacher in a large hall can shout. The pupils at the back can hear every word, and the teacher still does not hear them.' },
    'Wi-Fi is a conversation, so both sides have to be heard. A phone has a small battery and speaks softly. Making the router louder helps only half of the conversation. The better answer is a second teacher in the back of the hall. In Wi-Fi that is a second [[access-point|access point]].',
    'But now both teachers speak in the same hall. If they use the same channel, they have to take turns, and nothing is gained. So they get different **channels**, like two radio stations.',
    'And there is a third thing. Imagine that everybody may speak in turn, and one person speaks terribly slowly. All others wait. A device that is far away does exactly that. It uses simple, slow signals so that it is understood at all, and each of its messages occupies the air for a long time. One old laptop in the garage can slow down the whole house.',
    'A good Wi-Fi network therefore wants three things: short distances, channels that do not get in each other’s way, and as little talking as possible.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'SSID', body: 'The name of the network, as you see it in the list.', term: 'ssid' },
      { name: 'BSS', body: 'Basic service set: one access point radio together with its clients. Its number, the BSSID, looks like a hardware address.' },
      { name: 'ESS', body: 'Extended service set: several access points with the same name and the same protection. For you it is one network.' },
      { name: 'Band', body: 'A range of frequencies. Wi-Fi uses three: 2.4, 5 and 6 GHz.' },
      { name: 'Channel width', body: 'How much of the band one network uses: 20, 40, 80, 160 or 320 MHz. Twice the width carries about twice the data.' },
      { name: 'RSSI', body: 'How strongly the signal arrives, in dBm. The numbers are negative: −50 is strong, −70 is usable, −85 is close to the end.', term: 'rssi' },
      { name: 'Noise and SNR', body: 'Noise is what the receiver hears when nobody speaks. The distance between signal and noise, in decibels, is the SNR. It decides how fast you can talk.', term: 'snr' },
      { name: 'Roaming', body: 'Changing from one access point to another while you walk.', term: 'roaming' },
    ] },
    '**The three bands have characters of their own.** 2.4 GHz passes through walls best and is full: Bluetooth, microwave ovens and nearly every cheap gadget use it, and only three channels fit side by side. 5 GHz has many more channels and covers less. 6 GHz is the newest, wide and still quiet, and reaches about one or two rooms. Which channels are allowed, and how strongly, is decided by each country.',
    { type: 'table', id: 'wifi-generations' },
  ],
  inside: [
    'You walk from the living room to the study during a call. Both rooms have an access point of the same network.',
    { type: 'walk', title: 'A call that changes sides', diagram: {
      label: 'A phone between two access points that are joined to one switch, with a controller that shares information about both.',
      nodes: { apA: ['Living room, channel 36', 0, 0, 'connection'], phone: ['Phone', 1, 0, 'machines'], apB: ['Study, channel 52', 2, 0, 'connection'], sw: ['Switch', 1, 1, 'connection'], ctrl: ['Controller', 2, 1, 'code'], net: ['Router', 0, 1, 'connection'] },
      links: ['apA<>phone', 'phone<>apB', 'apA<>sw', 'apB<>sw', 'net<>sw', 'ctrl<>sw'],
    }, steps: [
      { title: 'The signal fades', body: 'In the hall the phone hears the living room at −72 dBm. A moment ago it was −55. The phone begins to think about a change.', technical: 'The client decides, not the network. Each maker sets its own threshold, commonly around −70 to −75 dBm. This is why two phones behave differently in the same corridor.', at: ['apA', 'phone'] },
      { title: 'Looking around', body: 'The phone listens on other channels for the same name. To save time it can ask the access point who else is there.', technical: 'Scanning every channel takes long, because each has to be visited. With 802.11k the access point hands over a list of neighbours. With 802.11v it can suggest a better one.', at: ['phone', 'apA', 'apB'] },
      { title: 'The new one is better', body: 'The study arrives at −50 dBm. The difference is large enough to be worth the effort.', technical: 'A margin of some decibels stops the device from jumping back and forth, as in the handover between mobile masts.', at: ['phone', 'apB'] },
      { title: 'A quick greeting', body: 'The phone joins the study’s access point and shows that it already belongs to this network.', technical: 'With 802.11r the keys for the new access point are prepared in advance, so the full login is not repeated. In an enterprise network this saves several round trips to a login server.', at: ['phone', 'apB', 'ctrl'] },
      { title: 'The switch learns the new place', body: 'The access point sends one frame with the phone’s address into the cable. The switch notes that the phone is now at another port.', technical: 'The IP address stays the same, because both access points belong to the same network. The call loses a few packets, and nobody hears it.', at: ['apB', 'sw', 'net'] },
    ] },
    'Everything here rests on one condition: both access points have the same name, the same protection and lead to the same network behind them.',
  ],
  deep: [
    ...simply(
      '**Why only three channels at 2.4 GHz?** The band has 13 numbers in most countries, and 11 in some, but the numbers lie close together. Each network needs about five numbers. So three fit side by side. The usual choice is 1, 6 and 11, because it is allowed everywhere and most neighbours use it too. A network on channel 3 disturbs both 1 and 6. It is as if somebody parked across two spaces.',
      '**Same channel or half a channel off?** Two networks on the same channel hear each other and take turns. That costs speed, but it is orderly. Two that overlap by half cannot understand each other and simply talk at the same time. That is worse. If there is no free channel, share one completely.',
      '**Why not always the widest channel?** A wide channel carries more, but it also collects more noise, and it uses up the space of your neighbours and of your own second access point. For a single box in a quiet house, wide is good. In a block of flats, narrow is often faster in the end.',
      { type: 'expand', title: 'What do the numbers on the box mean?', text: 'A label such as “AX3000” adds up the highest possible speeds of all bands. No single device can reach the sum, because it uses one band at a time, or two at most with Wi-Fi 7. Expect about half of the link speed that your device shows, since acknowledgements, waiting and other devices take the rest.' },
    ),
    ...technically(
      '**Signal, noise and width.** The noise floor of a receiver follows from temperature and bandwidth. Doubling the width adds 3 dB of noise, and so lowers the SNR by the same amount if the power stays as it is.',
      { type: 'formula', tex: 'SNR = P_r - \\left(-174 + 10\\log_{10} B + NF\\right)', inputs: [
        { symbol: 'P_r', name: 'received signal', unit: 'dBm', min: -90, max: -35, value: -67, step: 1 },
        { symbol: 'B', name: 'channel width', unit: 'Hz', min: 20e6, max: 320e6, value: 80e6, step: 20e6 },
        { symbol: 'NF', name: 'noise added by the receiver', unit: 'dB', min: 3, max: 10, value: 7, step: 1 },
      ], result: { symbol: 'SNR', name: 'signal above noise', unit: 'dB', of: (v) => v.P_r - (-174 + 10 * Math.log10(v.B) + v.NF) }, say: (v, r) => `The noise floor lies at ${Math.round(-174 + 10 * Math.log10(v.B) + v.NF)} dBm. ${r > 35 ? 'Enough for the densest patterns.' : r > 25 ? 'Good. Fast, but not the fastest pattern.' : r > 12 ? 'Usable, with simpler and slower patterns.' : r > 4 ? 'Only the slowest rates will get through.' : 'Too little. The connection will drop.'} This counts thermal noise only. Neighbours raise the floor further.` },
      'Each SNR allows a certain modulation. A symbol carries 1 bit in the sturdiest mode, 8 with 256-[[qam|QAM]], 10 with the 1024-QAM of Wi-Fi 6 and 12 with the 4096-QAM of Wi-Fi 7. The last step from 10 to 12 bits is a gain of 20%, and it needs a very clean signal, in practice the same room.',
      '**Airtime is the real currency.** A packet of 1,500 bytes is 12,000 bits. At 600 Mbit/s it takes 20 µs, at 6 Mbit/s 2,000 µs. In the time of one slow packet, a hundred fast ones could have passed. This is why administrators switch off the lowest rates, and why a single distant device hurts everybody.',
      '**OFDMA and MU-MIMO** are two ways to serve several devices at once. OFDMA, new in Wi-Fi 6, cuts the channel into groups of [[ofdm|subcarriers]] and gives each device a slice. It helps with many small packets. MU-MIMO uses several antennas to send separate streams in separate directions. It helps with a few large downloads. **Target wake time** lets a sensor agree when it will be awake next, so that it can sleep in between.',
      '**Wi-Fi 7** adds channels of 320 MHz, which only fit into 6 GHz, and multi-link operation: one device uses two bands at the same time, and can change between them from one packet to the next.',
      { type: 'code', language: 'text', title: 'netsh wlan show interfaces, on Windows (example)', code: 'Name                   : Wi-Fi\nState                  : connected\nSSID                   : Example-Home\nBSSID                  : 00:00:5e:00:53:1a\nRadio type             : 802.11ax\nAuthentication         : WPA3-Personal\nBand                   : 5 GHz\nChannel                : 36\nReceive rate (Mbps)    : 1201\nTransmit rate (Mbps)   : 864.8\nSignal                 : 82%', notes: [
        { line: 4, text: 'Which access point you are on. If this does not change while you walk through the house, your device does not roam.' },
        { line: 5, text: 'ax is Wi-Fi 6, be is Wi-Fi 7, ac is Wi-Fi 5.' },
        { line: 9, text: 'The rate of the radio at this moment, not what a download reaches.' },
        { line: 10, text: 'The other direction is often slower, because the small device sends with less power.' },
        { line: 11, text: 'Windows shows a percentage. On Linux, `iw dev wlan0 link` prints the signal in dBm.' },
      ] },
    ),
  ],
  world: [
    'A worked fault. A school has bought three strong new access points for one long corridor. Since then the lessons with thirty tablets work worse than before.',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'The signal is excellent everywhere, −45 to −60 dBm. So distance is not the problem.' },
      { name: 'What you test', body: 'A survey app shows all three access points on channel 36 with 160 MHz and full power. Each hears the two others as if they were in the same room.' },
      { name: 'What it was', body: 'Three boxes on one channel share the airtime of one. After the change to 40 MHz on channels 36, 44 and 52, with lower power, each serves its own rooms. The number on the box became smaller, and the lesson works.' },
    ] },
    { type: 'examples', items: [
      { title: 'A block of flats', body: 'Twenty networks at 2.4 GHz, all shouting. Move everything that can to 5 or 6 GHz, and leave the old band to light bulbs and sensors.', to: '/lab/wireless/wifi-channels' },
      { title: 'A hotel corridor', body: 'Access points in the corridor, rooms behind fire doors and tiled bathrooms. Those in the rooms work better, even with less power.', to: '/how-things-work/access-point' },
      { title: 'A smart bulb', body: 'It knows only 2.4 GHz. If the phone used for the set-up is on 5 GHz, some of them never find each other.', to: '/how-things-work/smart-bulb' },
      { title: 'A video conference', body: 'It needs only a few megabits, but at regular moments. What spoils it is waiting for the air and not a lack of bandwidth.', to: '/learn/bandwidth-and-latency' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A planned Wi-Fi network: three access points on separate channels, powered by a switch, with a controller, a login server and a guest network.',
      nodes: { ap1: ['Access point, ch. 36', 0, 0, 'connection'], ap2: ['Access point, ch. 52', 1, 0, 'connection'], ap3: ['Access point, ch. 100', 2, 0, 'connection'], sw: ['Switch with power', 1, 1, 'connection'], ctrl: ['Controller', 2, 1, 'code'], login: ['Login server', 3, 1, 'code'], router: ['Router', 1, 2, 'connection'], guest: ['Guest network', 0, 2, 'logic'] },
      links: ['ap1<>sw', 'ap2<>sw', 'ap3<>sw', 'sw<>ctrl', 'ctrl<>login', 'sw<>router', 'router<>guest'],
    }, components: [
      { id: 'ap1', name: 'First access point', purpose: 'Serves the rooms around it.', how: 'It sends its name ten times a second, answers those who want to join, and passes frames between air and cable.', technical: 'One radio for each band. The same hardware can offer several names, each with its own BSSID. Every name costs airtime for its beacons, so three are plenty.', inputs: 'Radio frames', outputs: 'Ethernet frames', connects: 'Clients and switch', common: 'About 10 to 15 m apart indoors', topic: 'access-points' },
      { id: 'ap2', name: 'Second access point', purpose: 'Covers the next rooms on another channel.', how: 'Its cell overlaps the first by a little, so that a device can change without a gap.', technical: 'Channels 52 to 144 are shared with radar in many countries. An access point has to listen first, and must leave at once if it hears one.', inputs: 'Radio frames', outputs: 'Ethernet frames', connects: 'Clients and switch', topic: 'access-points', fails: 'On a radar channel it can vanish for a minute, together with its clients.' },
      { id: 'ap3', name: 'Third access point', purpose: 'Covers the rest, again on a channel of its own.', how: 'A channel may be used again where the first access point can no longer be heard.', inputs: 'Radio frames', outputs: 'Ethernet frames', connects: 'Clients and switch', topic: 'wifi-standards' },
      { id: 'sw', name: 'Switch with power', purpose: 'Joins the access points and feeds them.', how: 'One cable carries data and electricity.', technical: 'Power over Ethernet. A modern access point can need 20 W and more, and its uplink more than 1 Gbit/s.', inputs: 'Mains power, data', outputs: 'Power and data on one cable', connects: 'Access points and router', topic: 'ethernet' },
      { id: 'ctrl', name: 'Controller', purpose: 'Sees all access points at once.', how: 'It chooses channels and power, and passes settings to all of them.', technical: 'A box in the building, a service of the maker, or a function inside one of the access points.', inputs: 'Measurements', outputs: 'Settings', connects: 'Access points', topic: 'network-architecture' },
      { id: 'login', name: 'Login server', purpose: 'Knows who may join.', how: 'In a company each person has an account of their own, instead of one password for all.', technical: 'RADIUS with 802.1X. The next lesson explains it.', inputs: 'A request with proof', outputs: 'Yes, no, and which network', connects: 'Controller', topic: 'wireless-security' },
      { id: 'router', name: 'Router', purpose: 'Leads to the internet, and between the networks.', how: 'It gives addresses and applies the rules.', inputs: 'Packets', outputs: 'Packets', connects: 'Switch and provider', topic: 'modems-routers' },
      { id: 'guest', name: 'Guest network', purpose: 'Internet for visitors, and nothing else.', how: 'A name of its own that leads into a network of its own.', technical: 'A [[vlan]] from the access point to the router, where a rule forbids the way to the internal networks.', inputs: 'Visitors', outputs: 'Internet only', connects: 'Router', topic: 'vlans' },
    ] },
  ],
  system: [
    'Wi-Fi ends at the access point. From there on it is Ethernet, with switches, addresses and routers. A slow page can be a problem of the air, of the cable behind it, or of the line to the provider, and the signal bars tell you nothing about the last two.',
    { type: 'mermaid', label: 'A flowchart for planning Wi-Fi: rooms and devices, then positions, bands, channels, width, power, and a measurement at the end.', caption: 'The order matters. Power comes near the end, and the last step is a measurement.', code: `flowchart LR
  A["Rooms, walls,<br/>devices"] --> B["Positions"]
  B --> C["Bands"]
  C --> D["Channels"]
  D --> E["Width"]
  E --> F["Power"]
  F --> G["Walk and measure"]
  G -->|not good enough| B` },
    'The physics below it is that of [[antenna|antennas]] and waves: distance, walls and frequency. The radio chip itself is a small computer with firmware, and like any firmware it needs updates.',
  ],
  security: [
    'Radio does not stop at your walls. Plan as if somebody in the street could hear every frame, because they can.',
    { type: 'concepts', items: [
      { name: 'Encryption is the wall', body: 'What protects you is the protection mode, and not the range. Use WPA3, or WPA2 with a long password.' },
      { name: 'Hidden names hide nothing', body: 'A network whose name is not announced can still be seen as soon as somebody uses it. Worse, your devices then call for it wherever they go.' },
      { name: 'Address lists are no lock', body: 'Hardware addresses are sent in the clear and can be changed. A list of allowed ones only makes work for you.' },
      { name: 'Guests apart', body: 'Visitors and gadgets get a network of their own, from which nothing leads to your computers.' },
      { name: 'Know your own access points', body: 'In a company, somebody may bring a box from home and plug it in. Notice it by regular scans with the controller, limit it by ports that ask who is there, prevent it by offering good Wi-Fi.' },
    ] },
  ],
  takeaways: [
    'Both sides must be heard. More power on one side does not help the other.',
    'Airtime is what is shared. One slow device costs everybody.',
    'At 2.4 GHz only three channels fit side by side, usually 1, 6 and 11. The room is at 5 and 6 GHz.',
    'A wider channel carries more, but takes 3 dB of signal quality for each doubling, and space from others.',
    'The device decides when to roam. The network can only help it.',
    'Several access points with little power and separate channels beat one that shouts.',
  ],
  check: { questions: [
    ask('power', 'concept', 'The signal of a router is weak in the last room. Why does doubling its power help so little?',
      wrong('Because walls stop strong signals completely', 'A wall takes the same share from a strong and a weak signal.'),
      right('Because the phone in that room still sends as softly as before', 'The router has to hear the answers, too. An access point nearer to the room helps both directions.'),
      wrong('Because double power means half the frequency', 'Power and frequency are independent of each other.')),
    ask('channel', 'choice', 'Your neighbours use channels 1 and 6 at 2.4 GHz, both strongly. Which one do you take?',
      wrong('3, right in the middle', 'It overlaps both. You disturb two networks, and both disturb you.'),
      right('11', 'It overlaps neither. If it were taken as well, sharing one of the three completely would be next best.'),
      wrong('8, to keep a little distance from 6', 'It lies only two numbers away and overlaps 6 heavily.')),
    ask('wide', 'scenario', 'In an office with eight access points somebody sets all of them to 160 MHz, for more speed. What will happen?',
      right('Neighbouring access points share channels and have to wait for each other', 'There is only room for a few channels of this width. More narrow channels give more in total.'),
      wrong('Every device becomes twice as fast', 'That holds for a single box in a quiet place, not for eight side by side.'),
      wrong('Nothing, since devices choose their width themselves', 'Devices can use less, but the access point occupies the whole channel when it sends wide.')),
    ask('bssid', 'choice', 'You walk through a building. The name of the Wi-Fi stays the same, the BSSID changes. What happened?',
      wrong('You are on a neighbour’s network', 'It would have another name, or at least another key.'),
      wrong('Your address on the internet has changed', 'The BSSID says nothing about IP addresses.'),
      right('Your device has moved to another access point of the same network', 'One name, several radios: an extended service set.')),
    ponder('airtime', 'concept', 'An access point has three devices. Two talk at 600 Mbit/s, one at 6 Mbit/s. All send packets of the same size, in turn. How much of the time does the slow one use?', 'A packet of 12,000 bits takes 20 µs at 600 Mbit/s and 2,000 µs at 6 Mbit/s. One round is 20 + 20 + 2,000 = 2,040 µs, of which the slow device uses 98%. The two fast ones each get one packet every 2 ms, which is about 6 Mbit/s, although their radios could do a hundred times that. Modern access points therefore share time and not packets, and administrators forbid the slowest rates.'),
    ponder('survey', 'practice', 'Walk through your home with a phone or laptop and write down the signal in each room. On Windows, `netsh wlan show interfaces` shows it, on Android many free apps do. Where would you put the router if the cable allowed it?', 'Expect about −40 to −50 dBm in the same room and a drop of a few decibels for each light wall, much more for concrete, tiles and mirrors. The best place is central, high and in the open, away from metal. If one room falls below about −70 dBm and matters, a second access point with a cable to it is the lasting answer. Note the readings, because the same walk after a change tells you whether it helped.'),
  ] },
  related: [
    { label: 'How Wi-Fi works', to: '/learn/how-wifi-works', why: 'One frame through the air, from the beginning.' },
    { label: 'Wi-Fi in a flat', to: '/visualizations/wifi-coverage', why: 'Move an access point and watch every room.' },
    { label: 'Design a Wi-Fi network', to: '/lab/internet/wifi-network', why: 'Bands, channels, power and guests, by yourself.' },
    { label: 'Wi-Fi security, and Wi-Fi that fails', to: '/learn/wifi-security-and-troubleshooting', why: 'What protects it, and how to find a fault.' },
    { label: 'Antenna and link', to: '/visualizations/antenna-link', why: 'What distance and walls cost.' },
  ],
  references: [
    cite('wifi6', 'What Wi-Fi 4, 5 and 6 introduced: OFDMA, multi-user MIMO, 1024-QAM, target wake time.'),
    cite('wifi7', 'Channels of 320 MHz, multi-link operation and 4096-QAM.'),
    cite('ieee80211', 'The working group behind the standard and its amendments.'),
    cite('nistWlan', 'Separate networks for guests and internal use.'),
  ],
} satisfies Lesson
