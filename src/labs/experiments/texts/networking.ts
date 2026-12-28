import { cite } from '@/content/sources'
import { ask, ponder, right, wrong } from '@/content/write'
import type { Board, Settings } from '../../engine/types'
import { inRange, maskBits, parseIp, readRoutes, readRules, sameNetwork, type Rule } from '../../networking/address'
import type { Action, NetworkReading } from '../../networking/network'
import { networkKinds as kinds } from '../../networking/parts'
import { board, experiment, linked, see, tuned, valueOf } from '../write'
import more from './more/networking'

const text = (b: Board, id: string, key: string) => String(valueOf(b, kinds, id, key) ?? '')
/** Is this device plugged into that one? */
const plugged = (b: Board, a: string, z: string) => { const pins = (id: string) => { const item = b.items.find((i) => i.id === id); return item ? kinds[item.kind].pins.map((p) => `${id}.${p.id}`).join('|') : 'none.x' }; return linked(b, kinds, pins(a), pins(z)) }
const did = (r: NetworkReading, what: Action['do'], ok = true) => r.action?.do === what && r.outcome?.ok === ok
const from = (r: NetworkReading, id: string) => r.action?.from === id
const to = (r: NetworkReading) => (r.action && 'to' in r.action ? r.action.to.trim() : '')
const said = (r: NetworkReading, part: string) => r.events.some((e) => e.text.includes(part))
const together = (b: Board, a: string, z: string) => { const x = parseIp(text(b, a, 'ip')), y = parseIp(text(b, z, 'ip')), m = maskBits(text(b, a, 'mask')), n = maskBits(text(b, z, 'mask')); return x !== undefined && y !== undefined && x !== y && m !== undefined && n !== undefined && sameNetwork(x, y, m) && sameNetwork(x, y, n) }
/** The rules of the firewall, as it understands them. */
const rules = (b: Board): Rule[] => readRules(text(b, 'FW1', 'rules')).rules
const covers = (r: Rule, ip: string) => !r.from || inRange(parseIp(ip)!, r.from)
const toServer = (r: NetworkReading) => ['SRV1', '10.0.2.10'].includes(to(r))
/** What the first fitting rule says about a ping from this address to the server. */
const pingFrom = (b: Board, ip: string) => rules(b).find((r) => (r.proto === 'icmp' || r.proto === 'any') && covers(r, ip) && (!r.to || inRange(parseIp('10.0.2.10')!, r.to)))?.allow ?? false
const pc = (x: number, y: number, ip = '', more: Settings = {}): [string, number, number, Settings] => ['pc', x, y, { ip, ...more }]

const empty = board({ PC1: pc(40, 40), PC2: pc(200, 40), PC3: pc(360, 40), SW1: ['switch', 170, 200] })
const lan = board({ PC1: pc(40, 40, '192.168.1.10'), PC2: pc(200, 40, '192.168.1.20'), PC3: pc(360, 40, '192.168.1.30'), SW1: ['switch', 170, 200] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'PC3.eth SW1.p3')
const four = board({ PC1: pc(20, 20, '192.168.1.10'), PC2: pc(140, 20, '192.168.1.20'), PC3: pc(420, 20, '192.168.1.30'), PC4: pc(540, 20, '192.168.1.40'), SW1: ['switch', 80, 180], SW2: ['switch', 430, 180] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'PC3.eth SW2.p1', 'PC4.eth SW2.p2', 'SW1.p6 SW2.p4')
const routers = board({ PC1: pc(20, 20, '10.0.1.10', { gateway: '10.0.1.1' }), RT1: ['router', 120, 180, { ip1: '10.0.1.1', ip2: '10.0.2.1' }], RT2: ['router', 400, 180, { ip1: '10.0.2.2', ip2: '10.0.3.1' }], PC2: pc(560, 20, '10.0.3.10', { gateway: '10.0.3.1' }) }, 'PC1.eth RT1.p1', 'RT1.p2 RT2.p1', 'RT2.p2 PC2.eth')
const routersDone = tuned(tuned(routers, 'RT1', { routes: '10.0.3.0/24 via 10.0.2.2' }), 'RT2', { routes: '10.0.1.0/24 via 10.0.2.1' })
const near = board({ PC1: pc(40, 40, '192.168.1.10', { gateway: '192.168.1.1' }), PC2: pc(220, 40, '192.168.1.200', { gateway: '192.168.1.1', mask: '255.255.255.128' }), SW1: ['switch', 110, 200], RT1: ['router', 380, 190, { ip1: '192.168.1.1', ip2: '10.9.0.1' }], SRV1: ['server', 560, 40, { ip: '10.9.0.10', gateway: '10.9.0.1' }] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p3', 'SW1.p6 RT1.p1', 'RT1.p2 SRV1.eth')
const split = board({ PC1: pc(20, 20, '192.168.1.10'), PC2: pc(140, 20, '192.168.1.20'), PC3: pc(460, 20, '192.168.1.130'), PC4: pc(580, 20, '192.168.1.140'), SW1: ['switch', 60, 160], SW2: ['switch', 500, 160], RT1: ['router', 290, 270] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p3', 'PC3.eth SW2.p1', 'PC4.eth SW2.p3', 'SW1.p6 RT1.p1', 'SW2.p4 RT1.p2')
const M = '255.255.255.128'
const splitDone = [['PC1', { mask: M, gateway: '192.168.1.1' }], ['PC2', { mask: M, gateway: '192.168.1.1' }], ['PC3', { mask: M, gateway: '192.168.1.129' }], ['PC4', { mask: M, gateway: '192.168.1.129' }], ['RT1', { ip1: '192.168.1.1', mask1: M, ip2: '192.168.1.129', mask2: M }]].reduce((b, [id, set]) => tuned(b, id as string, set as Settings), split)
const office = board({ PC1: pc(20, 20, '192.168.1.10'), PC2: pc(140, 20, '192.168.1.20'), PC3: pc(260, 20, '192.168.1.30'), PC4: pc(380, 20, '192.168.1.40'), SW1: ['switch', 180, 180] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'PC3.eth SW1.p3', 'PC4.eth SW1.p6')
const dhcp = board({ LAP1: ['laptop', 20, 20, { auto: true }], LAP2: ['laptop', 140, 20, { auto: true }], AP1: ['ap', 90, 160], SW1: ['switch', 70, 290], GW1: ['gateway', 340, 280, { ip1: '192.168.1.1', ip2: '203.0.113.7', dns: '192.168.1.1' }] }, 'LAP1.eth AP1.w1', 'LAP2.eth AP1.w2', 'AP1.up SW1.p2', 'SW1.p6 GW1.lan')
const names = board({ PC1: pc(20, 40, '10.0.1.10', { gateway: '10.0.1.1' }), RT1: ['router', 180, 170, { ip1: '10.0.1.1', ip2: '10.0.2.1' }], SW1: ['switch', 400, 180], SRV1: ['server', 360, 20, { ip: '10.0.2.10', gateway: '10.0.2.1' }], SRV2: ['server', 520, 20, { ip: '10.0.2.53', gateway: '10.0.2.1', web: false, names: 'www.example.com 10.0.2.10' }] }, 'PC1.eth RT1.p1', 'RT1.p2 SW1.p4', 'SW1.p1 SRV1.eth', 'SW1.p3 SRV2.eth')
const pair = board({ PC1: pc(20, 40, '10.0.1.10', { gateway: '10.0.1.1' }), RT1: ['router', 190, 170, { ip1: '10.0.1.1', ip2: '10.0.2.1' }], SRV1: ['server', 420, 40, { ip: '10.0.2.10', gateway: '10.0.2.1' }] }, 'PC1.eth RT1.p1', 'RT1.p2 SRV1.eth')
const home = board({ LAP1: ['laptop', 0, 20, { ip: '192.168.1.10', gateway: '192.168.1.1' }], PC1: pc(120, 20, '192.168.1.20', { gateway: '192.168.1.1' }), SW1: ['switch', 40, 170], GW1: ['gateway', 270, 160, { ip1: '192.168.1.1', ip2: '203.0.113.7', up: '203.0.113.1' }], RT1: ['router', 480, 160, { ip1: '203.0.113.1', ip2: '198.51.100.1' }], SRV1: ['server', 660, 20, { ip: '198.51.100.10', gateway: '198.51.100.1' }] }, 'LAP1.eth SW1.p1', 'PC1.eth SW1.p3', 'SW1.p6 GW1.lan', 'GW1.wan RT1.p1', 'RT1.p2 SRV1.eth')
const guarded = board({ PC1: pc(20, 20, '10.0.1.10', { gateway: '10.0.1.1' }), PC2: pc(140, 20, '10.0.1.20', { gateway: '10.0.1.1' }), SW1: ['switch', 60, 170], RT1: ['router', 270, 160, { ip1: '10.0.1.1', ip2: '10.0.2.1' }], FW1: ['firewall', 470, 160, { rules: 'allow any' }], SRV1: ['server', 640, 20, { ip: '10.0.2.10', gateway: '10.0.2.1' }] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p3', 'SW1.p6 RT1.p1', 'RT1.p2 FW1.in', 'FW1.out SRV1.eth')

export default [
  experiment<'network'>({
    id: 'simple-lan', sim: 'network', palette: ['pc', 'laptop', 'server', 'switch', 'ap'],
    intro: 'Three computers stand in a room, and none of them knows that the others exist. A box and three cables are the easy part. They also need addresses that fit together. With both, you have a local area network, or LAN: the thing inside every home, school and office.',
    background: ['A switch passes messages on between the devices plugged into it.', 'An [[ip|IP]] address says who a device is. The mask says which part of it names the network.', 'Devices on one network share the network part, and each has a different ending.'],
    objectives: ['Connect devices through a switch', 'Choose addresses that fit together', 'Test a connection with a ping'],
    parts: ['Three computers without addresses', 'A switch with six ports'],
    start: { board: empty, action: { do: 'ping', from: 'PC1', to: 'PC2' } }, solution: { board: lan, action: { do: 'ping', from: 'PC1', to: 'PC3' } },
    steps: [
      { text: 'Plug all three computers into the switch. Any port will do.', hint: 'Drag from the ring under a computer to a ring on the switch.', when: (_, c) => ['PC1', 'PC2', 'PC3'].every((id) => plugged(c.board, id, 'SW1')) },
      { text: 'Give PC1 the address 192.168.1.10. The mask 255.255.255.0 can stay.', hint: 'Select PC1, and type the address on the right.', when: (_, c) => text(c.board, 'PC1', 'ip').trim() === '192.168.1.10' },
      { text: 'Choose an address for PC2 that belongs to the same network, and is not taken.', hint: 'The first three numbers must be the same: 192.168.1.', when: (_, c) => together(c.board, 'PC1', 'PC2') },
      { text: 'Press Send, to ping PC2 from PC1. Follow the steps in the list until the answer is back.', when: (r) => did(r, 'ping') && from(r, 'PC1') },
      { text: 'Give PC3 an address too, and ping it from PC1 or PC2.', when: (r, c) => did(r, 'ping') && (to(r) === 'PC3' || to(r) === text(c.board, 'PC3', 'ip').trim()) },
    ],
    explanation: [
      'The mask 255.255.255.0 says that the first three numbers name the network, and the last one names the device. So 192.168.1.10 and 192.168.1.20 are neighbours, and can speak to each other directly.',
      'A ping is the smallest possible conversation: “are you there?” and “yes”. It tests the way there and the way back. That is why it is the first tool anyone reaches for when a network fails.',
      'Before the ping itself, you saw another exchange. PC1 knew the IP address, but not the hardware address behind it, and had to ask. That exchange has its own experiment.',
    ],
    simplified: 'Cables are perfect, and nothing takes time. The addresses are only used inside this page. Nothing is sent to your real network.',
    challenges: [
      { text: 'Give PC2 the address of PC1 as well, and see what the bench thinks of it.', when: (r) => r.problems.some((p) => p.text.includes('both use')) },
      { text: 'Give PC3 an address from another network, such as 192.168.2.30, and try to reach it from PC1. Why does it fail, although the cable is there?', when: (r) => r.action?.do === 'ping' && r.outcome?.ok === false && r.outcome.text.includes('no default gateway') },
      { text: 'Add a laptop and an access point, and reach the laptop from PC1.', when: (r, c) => did(r, 'ping') && c.board.items.some((i) => i.kind === 'ap') && c.board.items.some((i) => i.kind === 'laptop' && (to(r) === i.id || to(r) === text(c.board, i.id, 'ip').trim())) },
    ],
    questions: [
      ask('q1', 'choice', 'Which address fits a network where 192.168.7.5 with mask 255.255.255.0 is in use?', right('192.168.7.200', 'The first three numbers are the same, and the last is different.'), wrong('192.168.8.5', 'The third number differs, so this is another network.'), wrong('192.168.7.5', 'It fits, but it is taken. Every address may exist only once.')),
      ask('q2', 'scenario', 'Two laptops in one room show the same address, and both lose their connection again and again. What happened?', right('Somebody typed in an address that was already in use', 'Answers meant for one arrive at the other, now and then.'), wrong('The room is too small for two laptops', 'Distance is not the matter.'), wrong('The switch is full', 'Then one of them would never have been connected.')),
      ponder('q3', 'concept', 'Why does a device need two addresses, IP and MAC?', 'The MAC address belongs to the network interface, and only matters on the local network. Software can change it, and phones often use a different one for each Wi-Fi. The IP address depends on where the device is, and lets routers find the way through many networks. One says who, and the other says where.'),
    ],
    see: [see('How your phone connects to the internet', '/learn/connecting-to-the-internet', 'The same first steps, by radio.')],
    sources: [cite('privateAddresses', 'The address ranges set aside for private networks, such as 192.168.0.0/16.')],
  }),
  experiment<'network'>({
    id: 'switch-forwarding', sim: 'network', palette: ['pc', 'laptop', 'switch'],
    intro: 'Nobody ever tells a switch who is plugged in where. Yet after a few messages it knows, and sends each one to the right port. It learns the way you learn your neighbours: by noticing who speaks, and from which door the voice comes.',
    background: ['Every network interface has a hardware address, the [[mac-address|MAC address]].', 'Each [[frame]] carries two of them: from whom, and to whom.', 'A frame that is meant for everyone is called a broadcast.'],
    objectives: ['Watch a switch build its table', 'Tell apart flooding and forwarding', 'See how two switches work together'],
    parts: ['Four computers', 'Two switches, joined by one cable'],
    start: { board: four, action: { do: 'ping', from: 'PC1', to: 'PC4' } },
    steps: [
      { text: 'Send a ping from PC1 to PC4. Go through it step by step, and look for the first time SW1 learns something.', when: (r) => did(r, 'ping') && from(r, 'PC1') && said(r, 'learns that') },
      { text: 'Select SW1, and look at its address table. It knows PC1 and PC4, and nobody else yet.', when: (r) => (r.tables.SW1?.macs?.length ?? 0) === 2 },
      { text: 'Send the same ping again. Now nothing is flooded: every frame takes one path.', when: (r) => did(r, 'ping') && r.events.length > 0 && !said(r, 'every other connected port') },
      { text: 'Send pings until SW1 knows all four computers.', hint: 'A computer is learnt when it sends something. Let PC2 and PC3 speak too.', when: (r) => (r.tables.SW1?.macs?.length ?? 0) >= 4 },
    ],
    explanation: [
      'For every frame that comes in, a switch does two things. It learns from the sender: “this MAC address lives behind this port”. Then it looks up the receiver. If it knows the port, it sends the frame there, and nowhere else. If not, it sends it out of every other port, and waits to be taught by the answer.',
      'Seen from SW1, both PC3 and PC4 live behind port 6, because that is where the cable to SW2 is. It has no idea that a second switch stands there, and does not need to know.',
      'Because known frames take one path only, several pairs of computers can talk at the same time, and a bystander does not receive other people’s traffic. Old hubs sent everything to everyone.',
    ],
    simplified: 'Table entries never expire here. A real switch forgets an address after some minutes of silence, so that a computer can move to another port.',
    challenges: [
      { text: 'Press “Forget all tables”, and ping PC2 from PC1. Which computers receive frames that are not for them?', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r) === 'PC2' && said(r, 'learns that') && said(r, 'stays silent') },
      { text: 'Add a second cable between the two switches, and send a ping. What happens?', hint: 'It forms a ring.', when: (r) => r.outcome?.ok === false && r.outcome.text.includes('ring') },
    ],
    questions: [
      ask('q1', 'choice', 'From what does a switch learn?', right('From the sender’s address of each frame', 'The sender must live behind the port where the frame came in.'), wrong('From the receiver’s address', 'That only says where the frame wants to go, and not where it is.'), wrong('From the IP address inside', 'A plain switch does not look inside the frame.')),
      ask('q2', 'scenario', 'You move a computer from one switch to another in the same building. For a moment messages to it get lost, and then all is well. Why?', right('The switches still believed the old place, until the computer sent something', 'Its first frame corrects their tables at once.'), wrong('The cable had to warm up', 'Cables do not.'), wrong('The computer needed a new MAC address', 'It keeps its address wherever it is plugged in.')),
      ponder('q3', 'concept', 'Why is a ring of switches dangerous?', 'A broadcast goes out of every port, comes back round the ring, and is sent out again. It never dies, because frames have no time to live. Within moments the network is full of copies. Switches use the spanning tree protocol to close one link of every ring.'),
    ],
    see: [see('Separate a switch with VLANs', '/lab/networking/vlans', 'Turn one switch into several.')],
    sources: [cite('bridge', 'How bridges and switches learn and forward.')],
  }),
  experiment<'network'>({
    id: 'arp-resolution', sim: 'network', palette: ['pc', 'laptop', 'switch'],
    intro: 'You know the name of a street and the number of a house. The postman still has to find the door. In a local network the IP address is the house number, and the MAC address is the door. ARP is the question that connects the two, called out loud for everybody to hear.',
    background: ['Frames travel to MAC addresses, and programs think in IP addresses.', 'ARP, the Address Resolution Protocol, asks everyone: “who has this IP address?”', 'Only the owner answers. The one who asked remembers it.'],
    objectives: ['Follow an ARP request and its reply', 'Read an ARP table', 'Understand why ARP has to trust everyone'],
    parts: ['Three computers and a switch, ready to use'],
    start: { board: lan, action: { do: 'ping', from: 'PC1', to: 'PC2' } },
    steps: [
      { text: 'Send a ping from PC1 to PC2. Find the step where PC1 notices that it does not know the MAC address.', when: (r) => did(r, 'ping') && from(r, 'PC1') && said(r, 'does not know its MAC address yet') },
      { text: 'Select PC1, and look at its ARP table. Then look at PC2: it has learnt something too, although it never asked.', when: (r) => (r.tables.PC1?.arp?.length ?? 0) >= 1 && (r.tables.PC2?.arp?.length ?? 0) >= 1 },
      { text: 'Send the ping again. No question this time: the answer is remembered.', when: (r) => did(r, 'ping') && !said(r, 'ARP request') },
      { text: 'Now ask for an address that nobody has: ping 192.168.1.99.', hint: 'Type the address into the field “To”.', when: (r) => r.action?.do === 'ping' && r.outcome?.ok === false && to(r) === '192.168.1.99' },
    ],
    explanation: [
      'The request goes to the address ff:ff:ff:ff:ff:ff, which means everyone. PC3 receives it, sees that the question is not about its own address, and stays silent. PC2 answers, and its answer goes to PC1 alone.',
      'PC2 also stores the address of PC1 from the question. That is thoughtful: whoever asks will want an answer in a moment.',
      'ARP believes everything it hears. Any device on the network could answer “that is me”, and receive messages meant for another. This is called ARP spoofing. It only works inside the same local network, and it is one reason why encryption matters even at home. Better switches compare ARP answers with the addresses they have seen being given out.',
    ],
    simplified: 'Entries stay for ever here. Real computers forget them after a while, and ask again. A real computer would also repeat its question a few times before giving up.',
    challenges: [
      { text: 'Find out how many frames cross a cable in the first ping after “Forget all tables”, and in the second.', hint: 'Count the steps with an arrow.', when: (r) => did(r, 'ping') && r.events.filter((e) => e.kind === 'travel').length === 4 },
      { text: 'Unplug PC2, forget all tables, and ping it. Which message do you get, and at which step does it end?', when: (r, c) => !plugged(c.board, 'PC2', 'SW1') && r.action?.do === 'ping' && r.outcome?.ok === false },
    ],
    questions: [
      ask('q1', 'choice', 'Who receives an ARP request?', right('Every device on the local network', 'The sender does not know whom to ask, so it asks all of them.'), wrong('Only the device with the right address', 'If the sender could reach it alone, it would not need to ask.'), wrong('The nearest router', 'It receives the request too, but only as one of many.')),
      ask('q2', 'scenario', 'PC1 wants to reach a server on another continent. For which IP address does it send an ARP request?', right('For its default gateway', 'The server is not on the local network, so the frame goes to the router. PC1 needs the router’s MAC address.'), wrong('For the server', 'The request would never leave the local network, so nobody could answer.'), wrong('For nobody, it knows the way', 'It still has to know the MAC address of the next stop.')),
      ponder('q3', 'concept', 'Why is ARP not needed on the internet as a whole?', 'It only works where a broadcast can reach everyone, and that is a single local network. Between networks, routers find the way by IP address. Each hop then uses ARP, or something like it, for its own next step.'),
    ],
    see: [see('Forward packets with routers', '/lab/networking/router-forwarding', 'ARP again, at every hop.')],
    sources: [cite('arp', 'Requests, replies, and storing the sender’s address.')],
  }),
  experiment<'network'>({
    id: 'ip-addressing', sim: 'network', palette: ['pc', 'laptop', 'server', 'switch', 'router'],
    intro: 'Before a computer sends anything, it asks itself one question: is the other one here, or somewhere else? The answer depends on two numbers, its own address and its mask. If the mask is wrong, the computer lives in a world of its own, and is sure that it is right.',
    background: ['The mask marks the part of the address that names the network. Its ones mark the network, its zeros the device.', 'Same network: deliver directly. Another network: send it to the default gateway.', '255.255.255.0 is also written as /24, because it has 24 ones.'],
    objectives: ['Decide whether two addresses are neighbours', 'Find a wrong mask by its symptoms', 'Know what the default gateway is for'],
    parts: ['Two computers, a switch, a router and a server', 'One mistake in the settings'],
    start: { board: near, action: { do: 'ping', from: 'PC1', to: 'SRV1' } }, solution: { board: tuned(near, 'PC2', { mask: '255.255.255.0' }), action: { do: 'ping', from: 'PC2', to: 'SRV1' } },
    steps: [
      { text: 'Ping SRV1 from PC1. It works: the server is in another network, so the packet goes through the gateway.', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r) === 'SRV1' },
      { text: 'Now ping SRV1 from PC2. It fails. Read what PC2 says about its gateway.', when: (r) => r.action?.do === 'ping' && from(r, 'PC2') && r.outcome?.ok === false },
      { text: 'Compare the settings of PC1 and PC2, and repair the mistake.', hint: 'The two masks differ. With 255.255.255.128, PC2 believes that its network only goes from .128 to .255.', when: (_, c) => ['PC1', 'PC2'].every((id) => maskBits(text(c.board, id, 'mask')) === 24) },
      { text: 'Ping SRV1 from PC2 again.', when: (r) => did(r, 'ping') && from(r, 'PC2') && to(r) === 'SRV1' },
    ],
    explanation: [
      { tex: '\\text{network}=\\text{address AND mask}', where: [['\\text{AND}', 'bit by bit, as in the logic lab']] },
      'With /25, the address 192.168.1.200 belongs to the network 192.168.1.128. The gateway 192.168.1.1 belongs to 192.168.1.0. From the point of view of PC2, its own gateway was in another network, so it could not even reach the door.',
      'The mask is never sent along. PC2 cannot be corrected by anyone, because nobody else sees how it thinks. That makes this mistake so annoying: some connections work, others do not, and all the cables are fine.',
    ],
    simplified: 'Real computers often refuse a gateway outside their own network as soon as you type it in. Here you are allowed to try.',
    challenges: [
      { text: 'Give PC1 the address 10.1.1.10 and the mask 255.0.0.0. Then ping SRV1, 10.9.0.10. Why does PC1 look for it on its own cable?', hint: 'Both addresses begin with 10, and with this mask nothing else counts.', when: (r, c) => maskBits(text(c.board, 'PC1', 'mask')) === 8 && r.action?.do === 'ping' && from(r, 'PC1') && r.outcome?.ok === false && said(r, 'who has 10.9.0.10') },
      { text: 'Remove the gateway of PC1. It still reaches PC2. Why?', when: (r, c) => text(c.board, 'PC1', 'gateway').trim() === '' && did(r, 'ping') && from(r, 'PC1') && to(r) === 'PC2' },
    ],
    questions: [
      ask('q1', 'choice', 'Are 172.16.5.10 and 172.16.9.10 neighbours with the mask 255.255.0.0?', right('Yes, only the first two numbers name the network', 'Both start with 172.16, and the rest names the device.'), wrong('No, the third number differs', 'With this mask the third number belongs to the device part.'), wrong('Only if a router stands between them', 'Neighbours need no router.')),
      ask('q2', 'scenario', 'A computer reaches everything in the office, and nothing on the internet. What do you check first?', right('Its default gateway', 'Without it, or with a wrong one, everything outside its own network is out of reach.'), wrong('Its cable', 'The office works, so the cable does too.'), wrong('Its MAC address', 'It only matters on the local network, and that works.')),
      ponder('q3', 'practice', 'How many devices fit into 192.168.1.0/24?', '254. There are 256 addresses, and the first (the name of the network) and the last (the broadcast address) cannot be given to a device.'),
    ],
    see: [see('Understanding binary', '/learn/understanding-binary', 'Masks are easy to read once you see their bits.')],
  }),
  experiment<'network'>({
    id: 'subnetting', sim: 'network', palette: ['pc', 'laptop', 'switch', 'router'],
    intro: 'One network of 254 devices is noisy. Every broadcast reaches everyone, and so does every curious guest. Cut it into two halves, and put a router between them, and each half has its peace. Cutting is done with the mask, one bit at a time.',
    background: ['Every bit you add to the mask halves the network.', '192.168.1.0/24 splits into 192.168.1.0/25 and 192.168.1.128/25.', 'Two networks can only talk through a router, which needs an address in each.'],
    objectives: ['Split a network into two halves', 'Give a router an address in each', 'Explain what splitting achieves'],
    parts: ['Four computers on two switches', 'A router between them, without addresses'],
    start: { board: split, action: { do: 'ping', from: 'PC1', to: 'PC3' } }, solution: { board: splitDone, action: { do: 'ping', from: 'PC1', to: 'PC3' } },
    steps: [
      { text: 'All four computers have the mask 255.255.255.0, and believe that they are in one network. Ping PC3 from PC1. Nobody answers, because the router does not pass on the ARP question.', when: (r) => r.action?.do === 'ping' && from(r, 'PC1') && r.outcome?.ok === false && said(r, 'ARP request') },
      { text: 'Split the network: give all four computers the mask 255.255.255.128.', hint: 'Now PC1 and PC2 are in the lower half, .0 to .127, and PC3 and PC4 in the upper half, .128 to .255.', when: (_, c) => ['PC1', 'PC2', 'PC3', 'PC4'].every((id) => maskBits(text(c.board, id, 'mask')) === 25) },
      { text: 'Give the router an address in each half: 192.168.1.1 on port 1, and 192.168.1.129 on port 2, both with the new mask.', when: (_, c) => text(c.board, 'RT1', 'ip1').trim() === '192.168.1.1' && text(c.board, 'RT1', 'ip2').trim() === '192.168.1.129' && [1, 2].every((n) => maskBits(text(c.board, 'RT1', `mask${n}`)) === 25) },
      { text: 'Tell the computers their gateway: the address of the router in their own half. Then ping PC3 from PC1.', hint: 'PC1 and PC2 use 192.168.1.1, and PC3 and PC4 use 192.168.1.129.', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r) === 'PC3' && said(r, 'delivers through') },
    ],
    explanation: [
      { tex: '\\text{devices}=2^{32-n}-2', where: [['n', 'the number of ones in the mask, 25 here']] },
      'A /25 has room for 126 devices. In the last number, the added bit is worth 128, and that is why the second half begins at 128. The next cut would give /26, four networks of 62 devices, starting at 0, 64, 128 and 192.',
      'Broadcasts such as ARP now stay in their half. And because everything between the halves has to pass the router, that is the place where rules can be set: guests may reach the printer, but not the office computers.',
    ],
    simplified: 'The router passes everything on. In practice, the reason for splitting is often to put a filter in this very place.',
    challenges: [
      { text: 'Which address may PC2 have at most? Give it the last usable address of its half, and ping it from PC4.', hint: 'The broadcast address of the lower half is .127.', when: (r, c) => text(c.board, 'PC2', 'ip').trim() === '192.168.1.126' && did(r, 'ping') && from(r, 'PC4') },
      { text: 'Give PC2 the address 192.168.1.127, and read what the bench says.', when: (r) => r.problems.some((p) => p.text.includes('broadcast address')) },
    ],
    questions: [
      ask('q1', 'choice', 'To which network does 192.168.1.200 with the mask /26 belong?', right('192.168.1.192', 'The /26 networks start at 0, 64, 128 and 192. 200 lies in the last one.'), wrong('192.168.1.128', 'That network ends at 191.'), wrong('192.168.1.200', 'That is the device itself.')),
      ask('q2', 'scenario', 'You need four separate networks with at least 50 devices each. Is one /24 enough?', right('Yes, four times /26 with 62 devices each', 'Two more bits give four networks. Each has 64 addresses, minus two.'), wrong('No, four networks need four times /24', 'That would work too, and waste most of the addresses.'), wrong('Yes, four times /27', 'A /27 only has room for 30 devices.')),
      ponder('q3', 'concept', 'Why can two addresses of each network not be given to a device?', 'The first names the network itself, and routers use it in their tables. The last is the broadcast address, and reaches everyone in the network at once.'),
    ],
    see: [see('Understand IP addresses', '/lab/networking/ip-addressing', 'Masks, one step earlier.')],
  }),
  experiment<'network'>({
    id: 'router-forwarding', sim: 'network', palette: ['pc', 'laptop', 'server', 'switch', 'router'],
    intro: 'A packet on its way across the world passes a dozen routers or more, and none of them knows the whole route. Each knows only one thing: for this destination, the next one to ask is over there. You will write two such tables yourself, and see what happens when one is missing.',
    background: ['A [[router]] is part of several networks at once, and passes packets between them.', 'Networks to which it belongs, it knows by itself. For all others it needs an entry in its routing table.', 'An entry says: for this network, send to that router.'],
    objectives: ['Write a static route', 'See what changes from hop to hop, and what stays', 'Remember the way back'],
    parts: ['Two computers in different networks', 'Two routers with a small network between them'],
    start: { board: routers, action: { do: 'ping', from: 'PC1', to: 'PC2' } }, solution: { board: routersDone, action: { do: 'ping', from: 'PC1', to: 'PC2' } },
    steps: [
      { text: 'Send a ping from PC1 to PC2. It ends at RT1, which has never heard of 10.0.3.0.', when: (r) => r.action?.do === 'ping' && r.outcome?.ok === false && r.events.some((e) => e.kind === 'drop' && e.at === 'RT1') },
      { text: 'Give RT1 a route: 10.0.3.0/24 via 10.0.2.2', hint: 'Select RT1, and write it into “Routes to other networks”. 10.0.2.2 is the address of RT2 on the network that both share.', when: (_, c) => readRoutes(text(c.board, 'RT1', 'routes')).routes.some((x) => x.network === parseIp('10.0.3.0') && x.via === parseIp('10.0.2.2')) },
      { text: 'Send again. The ping reaches PC2 now, but there is still no answer. Find out where the answer got stuck.', when: (r) => r.action?.do === 'ping' && r.outcome?.ok === false && r.events.some((e) => e.kind === 'drop' && e.at === 'RT2') },
      { text: 'Tell RT2 the way back.', hint: '10.0.1.0/24 via 10.0.2.1', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r) === 'PC2' },
      { text: 'Go through the journey, and look at what the packet holds before and after each router. Changed values are marked.', hint: 'The IP addresses stay the same. The MAC addresses and the time to live change.', when: (r) => did(r, 'ping') && r.events.filter((e) => e.kind === 'travel' && e.frame?.ip).length >= 6 },
    ],
    explanation: [
      'At every router the packet is unwrapped and wrapped again. The IP addresses inside stay as they were, because they name the two ends. The MAC addresses are new on every cable, because they only name this one hop.',
      'Each router also takes one from the time to live. A packet starts with 64 here, and is dropped when it reaches 0. That is a safety net: if two routers point at each other by mistake, packets do not circle for ever.',
      'The way back is a separate matter. PC1 being able to reach PC2 says nothing about the other direction. Half of all “it does not work” stories in networking are a missing way back.',
    ],
    simplified: 'You wrote the tables by hand. On the internet, routers tell each other which networks they can reach, with protocols such as BGP, and the largest tables hold about a million entries.',
    challenges: [
      { text: 'Replace both routes with a default route, 0.0.0.0/0. It fits every address.', when: (r, c) => did(r, 'ping') && ['RT1', 'RT2'].every((id) => readRoutes(text(c.board, id, 'routes')).routes.some((x) => x.bits === 0)) },
      { text: 'With default routes on both routers, ping 9.9.9.9, which does not exist. Watch the time to live.', when: (r) => r.action?.do === 'ping' && said(r, 'time to live has reached 0') },
    ],
    questions: [
      ask('q1', 'choice', 'Which address of the packet changes at every router?', right('The destination MAC address', 'It always names the next stop.'), wrong('The destination IP address', 'It names the final goal, and stays, unless a gateway translates it.'), wrong('None of them', 'The MAC addresses are different on every link.')),
      ask('q2', 'scenario', 'A router has the entries 10.0.0.0/8 via A and 10.0.3.0/24 via B. Where does it send a packet for 10.0.3.7?', right('To B, because that entry is more exact', 'When several entries fit, the one with the longest network part wins.'), wrong('To A, because it stands first', 'The order in the table does not matter.'), wrong('To both', 'A packet takes one way.')),
      ponder('q3', 'concept', 'Why does a router not need to know every single computer on the internet?', 'Addresses are handed out in blocks, so that one entry covers a whole network. And for everything it does not know, a default route points to a larger router, which knows more.'),
    ],
    see: [see('Packet journey', '/lab/packet', 'The same journey, with a look inside the message.')],
    sources: [cite('prefixMatch', 'Choosing the most exact route.')],
  }),
  experiment<'network'>({
    id: 'vlans', sim: 'network', palette: ['pc', 'laptop', 'switch', 'router'],
    intro: 'A café has one switch, and two kinds of users: the till, and the guests. They must not see each other. A second switch would solve it. So does a number: give each port to a virtual network, and one switch behaves like two that have never met.',
    background: ['A VLAN is a virtual local network inside a switch.', 'Each port belongs to one VLAN, known by its number.', 'Frames, and broadcasts too, stay inside their VLAN.'],
    objectives: ['Separate devices on one switch', 'See that VLANs hold back broadcasts', 'Know what is needed to join them again'],
    parts: ['Four computers on one switch', 'The staff use PC1 and PC2, the guests PC3 and PC4'],
    start: { board: office, action: { do: 'ping', from: 'PC3', to: 'PC1' } }, solution: { board: tuned(office, 'SW1', { v1: 10, v2: 10, v3: 20, v6: 20 }), action: { do: 'ping', from: 'PC3', to: 'PC4' } },
    steps: [
      { text: 'Ping PC1 from PC3. A guest reaches the till, and that is not wanted.', when: (r) => did(r, 'ping') && from(r, 'PC3') && to(r) === 'PC1' },
      { text: 'Select the switch. Put the ports 1 and 2 into VLAN 10, for the staff.', when: (_, c) => Number(text(c.board, 'SW1', 'v1')) === 10 && Number(text(c.board, 'SW1', 'v2')) === 10 },
      { text: 'Put the ports 3 and 6 into VLAN 20, for the guests.', when: (_, c) => Number(text(c.board, 'SW1', 'v3')) === 20 && Number(text(c.board, 'SW1', 'v6')) === 20 },
      { text: 'Try again: PC1 from PC3. The switch does not even pass on the question.', when: (r) => r.action?.do === 'ping' && from(r, 'PC3') && to(r) === 'PC1' && r.outcome?.ok === false && said(r, 'other VLANs never see it') },
      { text: 'Check that the guests still reach each other: PC4 from PC3.', when: (r) => did(r, 'ping') && from(r, 'PC3') && to(r) === 'PC4' },
    ],
    explanation: [
      'All four computers still have addresses from the same network, and still believe that they are neighbours. The switch decides otherwise. The ARP question of PC3 only goes to ports of VLAN 20, so PC1 never hears it, and no conversation can begin.',
      'In practice each VLAN also gets its own IP network, and a router between them. Then somebody can decide, in one place, what may pass from one to the other.',
      'Between two switches, a single cable can carry many VLANs at once. Each frame then gets a small label with its number, and the other switch reads it. Such a cable is called a trunk. On the bench, a port with the number 0 is one.',
    ],
    simplified: 'Real switches also have a rule for frames without a label on such a cable. Here they count as VLAN 1. Joining two VLANs takes a router with a port in each.',
    challenges: [
      { text: 'Let staff and guests reach each other through a router: give each VLAN its own network, and connect the router to one free port of each.', hint: 'For example 192.168.10.0/24 and 192.168.20.0/24. Ports 4 and 5 are free, and must be put into the right VLANs.', when: (r, c) => did(r, 'ping') && c.board.items.some((i) => i.kind === 'router') && Number(text(c.board, 'SW1', 'v1')) !== Number(text(c.board, 'SW1', 'v3')) && ((from(r, 'PC3') && to(r) === 'PC1') || (from(r, 'PC1') && to(r) === 'PC3')) },
    ],
    questions: [
      ask('q1', 'choice', 'What does a switch do with a broadcast from VLAN 20?', right('It sends it to all ports of VLAN 20', 'For the switch, each VLAN is a network of its own.'), wrong('It sends it to all ports', 'That is what a switch without VLANs does.'), wrong('It drops it', 'Then nobody in VLAN 20 could find anyone.')),
      ask('q2', 'scenario', 'A smart lamp in your home is no longer trusted. How can a VLAN help?', right('Put it into a network of its own, and forbid the way to your computers on the router', 'Without that rule, a router would happily pass its packets on. With it, the lamp can reach the internet and nothing else.'), wrong('It makes the lamp’s software safe', 'The lamp is as unsafe as before. It just cannot do much with it.'), wrong('It encrypts the lamp’s messages', 'VLANs separate, and do not encrypt.')),
      ponder('q3', 'concept', 'Is a VLAN as safe as a separate switch?', 'Nearly, if it is set up well. Both VLANs share one device, so a mistake in its settings, or a fault in its software, can open a way between them. For very sensitive networks, people still use separate hardware.'),
    ],
    see: [see('Write firewall rules', '/lab/networking/firewall-rules', 'Decide what may pass between networks.')],
  }),
  experiment<'network'>({
    id: 'dhcp-assignment', sim: 'network', palette: ['laptop', 'pc', 'switch', 'ap', 'gateway'],
    intro: 'You open your laptop in a café, and it works. Nobody typed in an address, a mask, a gateway or a name server. Four short messages did that, in a fraction of a second. The strange part is how they begin: with a computer that has no address, and calls to nobody in particular.',
    background: ['DHCP is the Dynamic Host Configuration Protocol. A server lends addresses for a limited time.', 'The four messages are called discover, offer, request and acknowledge.', 'At home, the server usually sits in the router.'],
    objectives: ['Follow the four messages', 'Know what a device receives besides its address', 'Tell apart lending and owning an address'],
    parts: ['Two laptops, connected by radio to an access point', 'An internet gateway that gives out addresses'],
    start: { board: dhcp, action: { do: 'dhcp', from: 'LAP1' } },
    steps: [
      { text: 'LAP1 has no address. Send its call, and find all four messages in the list.', when: (r) => did(r, 'dhcp') && from(r, 'LAP1') },
      { text: 'Select LAP1. Besides its address, it now has a mask, a gateway and a DNS server. Do the same for LAP2: it gets another address.', when: (r) => did(r, 'dhcp') && from(r, 'LAP2') },
      { text: 'Ping LAP2 from LAP1, to see that the addresses work.', when: (r) => did(r, 'ping') },
      { text: 'Let LAP1 ask for an address once more. It gets the same one, because the gateway has kept a list.', hint: 'Select GW1 to see the list.', when: (r) => did(r, 'dhcp') && from(r, 'LAP1') && (r.tables.GW1?.leases?.length ?? 0) === 2 },
    ],
    explanation: [
      'Discover goes from 0.0.0.0 to 255.255.255.255: from nobody, to everybody. It is the only way to speak when you have no address and know no one. The server recognises the laptop by its MAC address, picks a free address, and offers it.',
      'The request looks unnecessary, and is not. There may be several servers, and all may have made an offer. By asking aloud for one of them, the laptop tells the others that theirs is not needed.',
      'Addresses are lent, not given. When the time is up, the laptop has to ask again. That is how a café with 200 addresses can serve thousands of guests in a week.',
    ],
    simplified: 'Leases never run out here, and there is only one server. It knows every fixed address on the board. A real one does not, so fixed addresses belong outside the range it gives out. The access point passes everything on without the registration and encryption that real Wi-Fi needs first.',
    challenges: [
      { text: 'Switch off the address service of the gateway, let LAP1 ask, and read what happens.', when: (r, c) => valueOf(c.board, kinds, 'GW1', 'dhcp') === false && r.action?.do === 'dhcp' && r.outcome?.ok === false },
      { text: 'Add a PC with the fixed address 192.168.1.100 before anyone asks. Which address does LAP1 get now?', hint: 'Press “Forget all tables” first.', when: (r, c) => did(r, 'dhcp') && c.board.items.some((i) => text(c.board, i.id, 'ip').trim() === '192.168.1.100') && !r.outcome!.text.includes('192.168.1.100 ') },
    ],
    questions: [
      ask('q1', 'choice', 'Why does a new device call out to everyone?', right('It knows neither the server nor its own address', 'A broadcast is the only message that works without either.'), wrong('To warn the others that it has arrived', 'The others ignore the call.'), wrong('Because Wi-Fi only knows broadcasts', 'It is the same on a cable.')),
      ask('q2', 'scenario', 'A laptop shows the address 169.254.17.3, and nothing works. What does that tell you?', right('It asked for an address, and nobody answered', 'Computers give themselves an address from this range when DHCP fails. Look for the reason at the server or on the way there.'), wrong('It is connected to a foreign network', 'This range is never given out by a server.'), wrong('Its address has run out', 'Then it would have asked again.')),
      ponder('q3', 'concept', 'What could a second DHCP server do that somebody plugs in by mistake?', 'It may answer first, and give out a wrong gateway or a wrong DNS server. Then devices lose their connection, or send everything through the wrong box. Good switches only accept DHCP answers from ports that are trusted.'),
    ],
    see: [see('How your phone connects to the internet', '/learn/connecting-to-the-internet', 'What happens before and after.')],
    sources: [cite('dhcp', 'Discover, offer, request, acknowledge, and leases.')],
  }),
  experiment<'network'>({
    id: 'dns-resolution', sim: 'network', palette: ['pc', 'laptop', 'server', 'switch', 'router'],
    intro: 'Nobody remembers 198.51.100.10. People remember names. But packets need numbers, so before anything else happens, somebody has to look the name up. When that fails, the whole internet seems broken, although every cable works.',
    background: ['DNS, the Domain Name System, turns names into addresses.', 'A computer has to know the address of its DNS server. It cannot look it up by name.', 'Question and answer are usually one UDP packet each, to port 53.'],
    objectives: ['Follow a DNS question', 'Tell a DNS fault from a broken connection', 'Add a name to a server'],
    parts: ['A web server, SRV1', 'A DNS server, SRV2, that knows www.example.com', 'A computer without a DNS server in its settings'],
    start: { board: names, action: { do: 'web', from: 'PC1', to: 'www.example.com' } }, solution: { board: tuned(tuned(names, 'PC1', { dns: '10.0.2.53' }), 'SRV2', { names: 'www.example.com 10.0.2.10\nshop.example.com 10.0.2.10' }), action: { do: 'web', from: 'PC1', to: 'shop.example.com' } },
    steps: [
      { text: 'Open www.example.com from PC1. It fails before a single packet is sent.', when: (r) => r.action?.do === 'web' && r.outcome?.ok === false && r.outcome.text.includes('no DNS server') },
      { text: 'Open the page by its address instead: 10.0.2.10. It works. So the network is fine, and only the name is the problem.', when: (r) => did(r, 'web') && to(r) === '10.0.2.10' },
      { text: 'Give PC1 the DNS server 10.0.2.53, and open the page by name again.', when: (r) => did(r, 'web') && to(r).toLowerCase() === 'www.example.com' },
      { text: 'Add the name shop.example.com to SRV2, with the address 10.0.2.10, and open it.', hint: 'One name and one address on each line.', when: (r) => did(r, 'web') && to(r).toLowerCase() === 'shop.example.com' },
    ],
    explanation: [
      'First comes the question to the DNS server, and only then the connection to the web server. These are two separate conversations, with two different machines. The DNS server never sees the page, and the web server never sees the question.',
      'Opening a page by its address is a good test. If that works and the name does not, look at DNS. If neither works, look at the network.',
      'Several names can lead to one address. The browser therefore also tells the web server which name it wanted, so that one machine can serve many sites.',
    ],
    simplified: 'One server knows all the names. In reality the question travels through a chain: from the root, to the server for .com, to the server for example.com. Answers are kept for a while, so most questions never go that far.',
    challenges: [
      { text: 'Look up a name that does not exist. What comes back?', when: (r) => r.action?.do === 'dns' && r.outcome?.ok === false && said(r, 'does not know the name') },
      { text: 'Let www.example.com point to 10.0.2.99, where nobody is. How does this fault look from the outside?', when: (r) => r.action?.do === 'web' && to(r).toLowerCase() === 'www.example.com' && r.outcome?.ok === false && said(r, 'now knows that') },
    ],
    questions: [
      ask('q1', 'choice', 'What does DNS give you?', right('The address that belongs to a name', 'What you do with the address is a separate matter.'), wrong('The web page', 'That comes from the web server.'), wrong('A connection to the server', 'DNS only answers the question where it is.')),
      ask('q2', 'scenario', 'Video calls go on, but no new web page opens. What is the likely cause?', right('The DNS server does not answer', 'Calls that are already running know their addresses. Every new page needs a name to be looked up.'), wrong('The internet connection is down', 'Then the calls would stop as well.'), wrong('The browser is too old', 'It would not fail for all pages at once.')),
      ponder('q3', 'concept', 'Why does it matter who runs your DNS server?', 'It sees every name you look up, and so which sites you visit, even if the pages are encrypted. It could also give a wrong answer and send you elsewhere. Encryption of the site helps against that, because the wrong server cannot show the right certificate.'),
    ],
    see: [see('How your phone connects to the internet', '/learn/connecting-to-the-internet', 'DNS as one step among many.')],
    sources: [cite('dns', 'Names, records and queries.')],
  }),
  experiment<'network'>({
    id: 'tcp-handshake', sim: 'network', palette: ['pc', 'server', 'switch', 'router', 'firewall'],
    intro: 'Packets can vanish, arrive twice or come in the wrong order. And yet a web page arrives complete. That is the work of TCP. It begins with three short messages, in which both sides make sure that the other one hears them. You will watch these three, and then make one disappear.',
    background: ['TCP counts every byte it sends. The other side confirms up to which number it has everything.', 'SYN means: let us begin, and this is my starting number. ACK means: I have everything before this number.', 'Whatever is not confirmed in time is sent again.'],
    objectives: ['Name the three messages of the handshake', 'Read sequence and acknowledgement numbers', 'See how TCP repairs a loss'],
    parts: ['A computer and a web server', 'A router between them'],
    start: { board: pair, action: { do: 'web', from: 'PC1', to: 'SRV1', only: 'handshake' } },
    steps: [
      { text: 'Press Send, and go through the first three TCP messages: SYN, then SYN and ACK, then ACK.', when: (r) => did(r, 'web') && r.events.some((e) => e.frame?.ip?.flags === 'SYN, ACK') },
      { text: 'Look at the numbers. PC1 starts at 1000, and SRV1 confirms with 1001: “I have number 1000, and wait for 1001”. Find the same pair in the other direction.', hint: 'SRV1 starts at 5000. Look at the last message of the handshake.', when: (r) => r.events.some((e) => e.frame?.ip?.flags === 'ACK' && e.frame.ip.ack === 5001) },
      { text: 'Now lose the first frame: set “Lose frame” to number 1, and send again. PC1 notices that nothing comes back, and repeats itself.', when: (r, c) => c.lose === 1 && did(r, 'web') && said(r, 'sends the same message again') },
      { text: 'Lose frame number 3, which is part of the answer. The connection still opens.', when: (r, c) => c.lose === 3 && did(r, 'web') },
      { text: 'Choose “Ping” and then “Open a web page” again, and send. Now the page is fetched too, and the connection is closed at the end.', hint: 'Choosing the action anew leaves out the limit to the handshake. Set “Lose frame” back to none.', when: (r) => did(r, 'web') && r.events.some((e) => e.frame?.ip?.text.startsWith('HTTP/1.1 200')) && r.events.some((e) => e.frame?.ip?.flags === 'FIN, ACK') },
    ],
    explanation: [
      'Why three messages, and not two? After the first two, PC1 knows that both directions work. SRV1 does not know yet whether its answer arrived. The third message tells it. Fewer would leave one side in the dark.',
      'The starting numbers are random in reality. If they could be guessed, a stranger could push messages into somebody else’s connection.',
      'Losing a message costs time, but nothing else. The sender keeps everything until it is confirmed. That is the promise of TCP: complete and in order, or an error. It does not promise to be fast.',
    ],
    simplified: 'The page is a single line, and only one message is on its way at a time. Real TCP sends many at once, and learns how many the network can take. The starting numbers are fixed, so that you can compare them.',
    challenges: [
      { text: 'Connect to port 22, where nobody listens. How does the server say no?', when: (r) => r.action?.do === 'web' && r.action.port === 22 && r.events.some((e) => e.frame?.ip?.flags === 'RST, ACK') },
      { text: 'Put a firewall between the router and the server that only allows icmp. How does this look different from a refusal?', when: (r, c) => c.board.items.some((i) => i.kind === 'firewall') && r.action?.do === 'web' && r.outcome?.ok === false && said(r, 'gives up') },
    ],
    questions: [
      ask('q1', 'choice', 'What does the acknowledgement number 1001 mean?', right('I have everything up to 1000, and expect 1001 next', 'It always names the next byte that is expected.'), wrong('This is my message number 1001', 'That would be the sequence number.'), wrong('I have received 1001 messages', 'It counts bytes from a starting number, not messages.')),
      ask('q2', 'scenario', 'One website answers “connection refused” at once. Another lets you wait for a minute, and then gives up. What is the difference?', right('The first machine is there, but no program listens. At the second, nothing answers at all', 'A refusal is an answer. Silence points to a firewall, a wrong address, or a machine that is off.'), wrong('The first is slower', 'It answered at once.'), wrong('There is none', 'The two faults lead to very different places.')),
      ponder('q3', 'concept', 'An attacker sends thousands of SYN messages, and never the third message. Why is that a problem for a server?', 'For every SYN the server sets something aside, and waits. When too many half-open connections pile up, there is no room for real visitors. One defence is to store nothing until the third message has come: the server puts what it needs to know into its starting number.'),
    ],
    see: [see('Send without asking: UDP', '/lab/networking/udp-messages', 'What is left when you take all of this away.')],
    sources: [cite('tcp', 'The three-way handshake, sequence and acknowledgement numbers, and retransmission.')],
  }),
  experiment<'network'>({
    id: 'udp-messages', sim: 'network', palette: ['pc', 'server', 'switch', 'router'],
    intro: 'Sometimes it is better to be quick than to be sure. In a call, a word that arrives a second late is worse than a word that never arrives. UDP just sends, and never looks back. You will lose a message, and find that nobody mentions it.',
    background: ['UDP, the User Datagram Protocol, adds little more than two port numbers to a packet.', 'There is no beginning, no end, no confirmation and no repeat.', 'If something must be certain, the program has to take care of it.'],
    objectives: ['See how little UDP does', 'Compare it with TCP', 'Choose the right one for a task'],
    parts: ['A computer that sends log messages', 'A server that receives them on port 5000'],
    start: { board: pair, action: { do: 'udp', from: 'PC1', to: 'SRV1', count: 3 } },
    steps: [
      { text: 'Send three messages. They go one after another, without waiting for anything.', when: (r) => did(r, 'udp') && r.outcome!.text.includes('3 arrived') },
      { text: 'Lose frame number 2, and send again. Two messages arrive. Search the list for any sign that PC1 noticed.', when: (r, c) => c.lose === 2 && r.action?.do === 'udp' && r.outcome!.text.includes('2 arrived') },
      { text: 'Compare with TCP: open a web page with the same loss. Count the steps.', hint: 'Choose “Open a web page”, and leave “Lose frame” at 2.', when: (r, c) => (c.lose ?? 0) >= 1 && did(r, 'web') && said(r, 'sends the same message again') },
    ],
    explanation: [
      'With UDP, three messages were three packets, all going one way, and nothing else. TCP needed a handshake, confirmations and a farewell for a single line of text. That overhead buys certainty, and costs time.',
      'Calls, games and live video accept a gap rather than a delay. DNS uses UDP because question and answer are one packet each: if nothing comes back, it simply asks again.',
      'The choice is not either sure or fast. QUIC, which carries much of today’s web traffic, uses UDP and builds its own confirmations on top of it.',
    ],
    simplified: 'Exactly one frame is lost, the one you choose. Real losses come in bursts, and packets can also arrive in another order. The TCP and UDP losses hit different messages, so compare the behaviour, not the numbers.',
    challenges: [
      { text: 'Switch off the log service on SRV1, and send again. Does PC1 learn about it?', when: (r) => r.action?.do === 'udp' && r.outcome?.ok === false && said(r, 'listens on UDP port') },
      { text: 'Send nine messages, and lose the last one.', when: (r, c) => r.action?.do === 'udp' && r.action.count === 9 && !!c.lose && r.outcome!.text.includes('8 arrived') },
    ],
    questions: [
      ask('q1', 'choice', 'How does a sender learn that a UDP message was lost?', right('Not at all, unless the program itself asks for an answer', 'UDP keeps no record of what it sent.'), wrong('The network reports it back', 'Networks drop packets in silence.'), wrong('The receiver asks for it again', 'The receiver does not know that anything is missing.')),
      ask('q2', 'scenario', 'A sensor reports the temperature every second over UDP. One message is lost. How bad is it?', right('Not bad: the next one comes a second later, and is newer', 'Sending the old value again would even be pointless.'), wrong('Very bad: all later values are wrong', 'Each message stands on its own.'), wrong('The sensor stops', 'It does not know that anything happened.')),
      ponder('q3', 'concept', 'Why would you not use UDP to transfer a file?', 'A single missing piece makes the file useless. You would have to number the pieces, confirm them, repeat the lost ones and put them in order. That is what TCP already does.'),
    ],
    see: [see('Observe a TCP handshake', '/lab/networking/tcp-handshake', 'The careful one of the two.')],
    sources: [cite('udp', 'What UDP offers, and what it leaves out.'), cite('quic', 'A reliable transport built on UDP.')],
  }),
  experiment<'network'>({
    id: 'nat-gateway', sim: 'network', palette: ['pc', 'laptop', 'switch', 'gateway', 'router', 'server'],
    intro: 'Your home has a dozen devices, and one address on the internet. There were never enough addresses for everyone, so the box in your hallway plays a trick: it signs every letter with its own name, and keeps a list of who really wrote it. It works so well that hardly anyone knows it is there.',
    background: ['Addresses such as 192.168.1.10 are private. They exist in millions of homes, and no internet router passes them on.', 'NAT, network address translation, replaces them on the way out, and puts them back on the way in.', 'A [[port]] number tells apart the conversations of different devices.'],
    objectives: ['See an address being replaced', 'Read a NAT table', 'Understand why nobody can simply come in'],
    parts: ['Two devices at home', 'An internet gateway with one public address', 'A server on the internet'],
    start: { board: home, action: { do: 'web', from: 'LAP1', to: 'SRV1' } },
    steps: [
      { text: 'Open the web page on SRV1 from LAP1. Look at the packet before and after GW1: the sender is marked as changed.', when: (r) => did(r, 'web') && from(r, 'LAP1') && said(r, 'replaces the private address') },
      { text: 'Select GW1, and read its NAT table. Then open the page from PC1 too. Both use port 50000 inside, and get different ports outside.', when: (r) => did(r, 'web') && from(r, 'PC1') && (r.tables.GW1?.nat?.length ?? 0) >= 2 },
      { text: 'Now the other way: let SRV1 open a page at 203.0.113.7, the public address. Where does it end?', hint: 'Choose SRV1 as the sender, and type the address into “To”.', when: (r) => r.action?.do === 'web' && from(r, 'SRV1') && r.outcome?.ok === false && r.events.some((e) => e.kind === 'drop' && e.at === 'GW1') },
      { text: 'Let SRV1 try to reach 192.168.1.10 directly.', when: (r) => from(r, 'SRV1') && to(r) === '192.168.1.10' && r.outcome?.ok === false },
    ],
    explanation: [
      'For the server, both computers are one and the same visitor: 203.0.113.7. Only the port differs. When the answer comes back to port 40002, the gateway looks into its list, and knows that it belongs to PC1.',
      'An uninvited message from outside finds no entry in the list. The gateway does not know who it could be for, and drops it. That protects a home a little, as a side effect. It is no replacement for a firewall: everything that a device inside starts by itself passes freely, also the bad things.',
      'With IPv6 there are enough addresses for every device, so NAT is not needed. A firewall then has to do on purpose what NAT did by accident.',
    ],
    simplified: 'Entries never expire. Real gateways remove them after some minutes of silence, which is why some apps keep sending small messages: they hold the door open.',
    challenges: [
      { text: 'Give LAP1 a wrong gateway address, and try again. Does the packet even reach GW1?', when: (r, c) => text(c.board, 'LAP1', 'gateway').trim() !== '192.168.1.1' && from(r, 'LAP1') && r.outcome?.ok === false && !said(r, 'replaces the private address') },
      { text: 'Ping SRV1 from PC1. A ping has no ports. How does the gateway tell the answers apart?', hint: 'Look at the table. A ping carries an identifier.', when: (r) => did(r, 'ping') && from(r, 'PC1') && said(r, 'replaces the private address') },
    ],
    questions: [
      ask('q1', 'choice', 'What does a server on the internet see as your address?', right('The public address of your gateway', 'The private one never leaves your home.'), wrong('The private address of your computer', 'It was replaced on the way.'), wrong('The MAC address of your computer', 'It ends at the first router.')),
      ask('q2', 'scenario', 'You run a game server at home, and your friends cannot connect. What does your gateway need?', right('A fixed entry that leads a port to your computer', 'This is called port forwarding. It opens a door, so open only the one you need, and close it when you are done.'), wrong('A faster connection', 'Speed does not help a packet that has no destination.'), wrong('A second public address', 'It would work, but one entry is enough.')),
      ponder('q3', 'concept', 'How many devices can hide behind one address?', 'Each conversation needs its own public port, and there are about 64,000 for each protocol. A device may use hundreds at once, so in practice it is hundreds or thousands of devices, not an unlimited number. Some providers put many customers behind one address in this way.'),
    ],
    see: [see('How your phone connects to the internet', '/learn/connecting-to-the-internet', 'NAT among the other steps.')],
    sources: [cite('nat', 'Translating addresses and ports.'), cite('privateAddresses', 'Private address ranges.')],
  }),
  experiment<'network'>({
    id: 'firewall-rules', sim: 'network', palette: ['pc', 'server', 'switch', 'router', 'firewall'],
    intro: 'A web server should show its pages to everyone, and nothing else. A firewall stands in front of it, and reads a list from top to bottom. The first line that fits decides. It sounds simple, and yet most firewall mistakes come from two things: the order, and what was forgotten.',
    background: ['A rule looks at the protocol, the port, and the addresses of a packet.', 'What no rule allows is dropped. This is called default deny.', 'This firewall remembers conversations, so answers may pass without a rule of their own.'],
    objectives: ['Allow exactly what is needed', 'Understand why the order matters', 'Test a rule from both sides'],
    parts: ['Two computers in the office network', 'A firewall in front of the server', 'A server with a web page and a log service'],
    start: { board: guarded, action: { do: 'web', from: 'PC1', to: 'SRV1' } }, solution: { board: tuned(guarded, 'FW1', { rules: 'deny icmp from 10.0.1.20\nallow icmp to 10.0.2.10\nallow tcp port 80 to 10.0.2.10' }), action: { do: 'ping', from: 'PC1', to: 'SRV1' } },
    steps: [
      { text: 'At the moment the firewall allows everything. Check it: open the web page, and send log messages from PC1.', hint: 'Choose “Send log messages (UDP)”.', when: (r) => did(r, 'udp') && from(r, 'PC1') },
      { text: 'Replace the rule by one that allows only the web page: allow tcp port 80 to 10.0.2.10. Send log messages again. They no longer arrive.', hint: 'Select FW1. Each line is one rule.', when: (r, c) => r.action?.do === 'udp' && r.outcome?.ok === false && rules(c.board).some((x) => x.allow && x.proto === 'tcp' && x.port === 80) && !rules(c.board).some((x) => x.allow && x.proto === 'any') },
      { text: 'Check that the web page still opens.', when: (r, c) => did(r, 'web') && toServer(r) && !rules(c.board).some((x) => x.allow && x.proto === 'any') },
      { text: 'Allow pings to the server from PC1 only. PC2 must get no answer. Test both, PC1 last.', hint: 'allow icmp from 10.0.1.10 to 10.0.2.10', when: (r, c) => did(r, 'ping') && from(r, 'PC1') && toServer(r) && pingFrom(c.board, '10.0.1.10') && !pingFrom(c.board, '10.0.1.20') },
      { text: 'Now the other way round: everyone may ping the server, except PC2. You need two rules. Which one has to stand first? Test it from PC2.', hint: 'deny icmp from 10.0.1.20 must come before allow icmp to 10.0.2.10.', when: (r, c) => r.action?.do === 'ping' && from(r, 'PC2') && toServer(r) && r.outcome?.ok === false && !pingFrom(c.board, '10.0.1.20') && pingFrom(c.board, '10.0.1.77') && rules(c.board).some((x) => !x.allow) },
    ],
    explanation: [
      'The firewall stops at the first rule that fits. If the general rule stood on top, the exception below it would never be read. Special cases go first, general ones after.',
      'You never wrote a rule for the answers of the server. The firewall noticed that PC1 had started the conversation, and let the replies pass. The server cannot begin one by itself, because every rule ends with “to 10.0.2.10”. Without that, a rule would allow the same thing in both directions. It matters: if someone took over the server, they could not easily reach the office from there.',
      'Default deny is the safer habit. With “allow everything except”, whatever you forget stays open, and you will not notice. With “deny everything except”, whatever you forget does not work, and somebody will tell you.',
    ],
    simplified: 'The rules look at addresses and ports only. Modern firewalls also recognise which application is speaking. And no firewall can judge what is inside an encrypted, allowed conversation.',
    challenges: [
      { text: 'Allow the log service, UDP port 5000, only from the network 10.0.1.0/24.', when: (r, c) => did(r, 'udp') && toServer(r) && rules(c.board).some((x) => x.allow && x.proto === 'udp' && x.port === 5000 && x.from?.bits === 24) && !rules(c.board).some((x) => x.allow && (x.proto === 'any' || (x.proto === 'udp' && !x.from))) },
      { text: 'Show that the server cannot start a conversation: ping PC1 from SRV1.', hint: 'If the ping gets through, one of your rules works in both directions. Say where the packet may go, with to 10.0.2.10.', when: (r) => r.action?.do === 'ping' && from(r, 'SRV1') && r.outcome?.ok === false && r.events.some((e) => e.kind === 'drop' && e.at === 'FW1') },
    ],
    questions: [
      ask('q1', 'choice', 'The rules are: 1. allow tcp port 80, 2. deny any, 3. allow icmp. Does a ping pass?', right('No, rule 2 fits first', 'Rule 3 is never reached.'), wrong('Yes, rule 3 allows it', 'The firewall stops at rule 2.'), wrong('Yes, because icmp has no port', 'It has none, but “any” covers it all the same.')),
      ask('q2', 'scenario', 'After a change to the firewall, one service stopped working. What is the quickest way to find the reason?', right('Follow one packet, and see which rule drops it', 'Firewalls can log what they drop, and by which rule. Guessing takes longer.'), wrong('Allow everything, and leave it like that', 'It works, and the protection is gone. As a short test it can help, if you take it back.'), wrong('Restart the server', 'The server did not change.')),
      ponder('q3', 'concept', 'A web server is allowed on port 80 only. Why can it still be attacked?', 'The attack can come through the allowed door. If the web program has a flaw, a normal looking request can use it. A firewall makes the surface smaller. The program behind it still has to be kept up to date.'),
    ],
    see: [see('Separate a switch with VLANs', '/lab/networking/vlans', 'Networks first, and rules between them.')],
    sources: [cite('nistFirewall', 'Default deny, rule order and stateful inspection.')],
  }),
  ...more,
]
