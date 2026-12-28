import { cite } from '@/content/sources'
import { ask, ponder, right, wrong } from '@/content/write'
import type { Board, Settings } from '../../../engine/types'
import { readRoutes, readRules } from '../../../networking/address'
import type { Action, NetworkReading } from '../../../networking/network'
import { networkKinds as kinds } from '../../../networking/parts'
import { board, experiment, linked, see, tuned, valueOf } from '../../write'

const text = (b: Board, id: string, key: string) => String(valueOf(b, kinds, id, key) ?? '')
const did = (r: NetworkReading, what: Action['do'], ok = true) => r.action?.do === what && r.outcome?.ok === ok
const from = (r: NetworkReading, id: string) => r.action?.from === id
const to = (r: NetworkReading, ...names: string[]) => !!r.action && 'to' in r.action && names.includes(r.action.to.trim())
const said = (r: NetworkReading, part: string) => r.events.some((e) => e.text.includes(part))
const routes = (b: Board, id: string) => readRoutes(text(b, id, 'routes')).routes
const pc = (x: number, y: number, ip: string, gateway = '', more: Settings = {}): [string, number, number, Settings] => ['pc', x, y, { ip, gateway, ...more }]
const LINK = '255.255.255.252'

const fork = board({
  PC1: pc(20, 20, '10.0.1.10', '10.0.1.1'), RT1: ['router', 170, 130, { ip1: '10.0.1.1', ip2: '10.0.2.1', ip3: '10.0.3.1', routes: '0.0.0.0/0 via 10.0.3.2\n10.20.0.0/16 via 10.0.3.2' }],
  RT2: ['router', 430, 40, { ip1: '10.0.2.2', ip2: '10.20.30.1', routes: '10.0.1.0/24 via 10.0.2.1' }], SRV1: ['server', 620, 150, { ip: '10.20.30.40', gateway: '10.20.30.1' }],
  RT3: ['router', 340, 280, { ip1: '10.0.3.2', ip2: '10.20.99.1', routes: '10.0.1.0/24 via 10.0.3.1' }], SRV2: ['server', 560, 330, { ip: '10.20.99.10', gateway: '10.20.99.1' }],
}, 'PC1.eth RT1.p1', 'RT1.p2 RT2.p1', 'RT2.p2 SRV1.eth', 'RT1.p3 RT3.p1', 'RT3.p2 SRV2.eth')
const chain = board({
  PC1: pc(0, 20, '10.1.0.10', '10.1.0.1'), RT1: ['router', 90, 170, { ip1: '10.1.0.1', ip2: '10.0.12.1', mask2: LINK }], RT2: ['router', 310, 170, { ip1: '10.0.12.2', mask1: LINK, ip2: '10.0.23.1', mask2: LINK, ip3: '10.2.0.1' }],
  PC2: pc(470, 280, '10.2.0.10', '10.2.0.1'), RT3: ['router', 530, 170, { ip1: '10.0.23.2', mask1: LINK, ip2: '10.3.0.1' }], SRV1: ['server', 690, 20, { ip: '10.3.0.10', gateway: '10.3.0.1' }],
}, 'PC1.eth RT1.p1', 'RT1.p2 RT2.p1', 'RT2.p2 RT3.p1', 'RT2.p3 PC2.eth', 'RT3.p2 SRV1.eth')
const chainDone = tuned(tuned(tuned(chain, 'RT1', { routes: '0.0.0.0/0 via 10.0.12.2' }), 'RT2', { routes: '10.1.0.0/24 via 10.0.12.1\n10.3.0.0/24 via 10.0.23.2' }), 'RT3', { routes: '0.0.0.0/0 via 10.0.23.1' })
const line = board({ SW1: ['switch', 250, 330], SW2: ['switch', 40, 170], SW3: ['switch', 460, 170], PC1: pc(70, 20, '192.168.1.10'), PC2: pc(490, 20, '192.168.1.20') }, 'SW2.p4 SW1.p1', 'SW3.p6 SW1.p3', 'PC1.eth SW2.p2', 'PC2.eth SW3.p2')
const ring: Board = { ...line, wires: [...line.wires, ['SW2.p6', 'SW3.p4']] }
const ringDone = ['SW1', 'SW2', 'SW3'].reduce((b, id) => tuned(b, id, { stp: true }), ring)
const house = board({
  LAP1: ['laptop', 150, 120, { auto: true }], AP1: ['ap', 260, 90], PRN1: ['server', 500, 0, { ip: '192.168.1.50', gateway: '192.168.1.1', log: false }], SW1: ['switch', 470, 160], GW1: ['gateway', 710, 150, { ip1: '192.168.1.1', ip2: '203.0.113.7', up: '203.0.113.1', dns: '198.51.100.10' }],
  RT1: ['router', 910, 150, { ip1: '203.0.113.1', ip2: '198.51.100.1' }], SRV1: ['server', 1040, 20, { ip: '198.51.100.10', gateway: '198.51.100.1', names: 'www.example.com 198.51.100.10' }],
  FW1: ['firewall', 370, 310, { rules: 'allow any' }], GW2: ['gateway', 170, 310, { ip1: '192.168.50.1', ip2: '192.168.1.2', up: '192.168.1.1', dns: '198.51.100.10' }], AP2: ['ap', 0, 300], GUEST1: ['laptop', 130, 430, { auto: true }],
}, 'LAP1.eth AP1.w1', 'AP1.up SW1.p1', 'PRN1.eth SW1.p2', 'SW1.p6 GW1.lan', 'GW1.wan RT1.p1', 'RT1.p2 SRV1.eth', 'SW1.p4 FW1.out', 'FW1.in GW2.wan', 'GW2.lan AP2.up', 'AP2.w2 GUEST1.eth')
const GUARD = 'deny any to 192.168.1.0/24\nallow any'
const broken = board({
  PC1: pc(0, 20, '10.0.1.10', '10.0.1.2', { dns: '10.0.2.53' }), PC2: pc(120, 20, '10.0.1.20', '10.0.1.1'), SW1: ['switch', 40, 170], RT1: ['router', 270, 160, { ip1: '10.0.1.1', ip2: '10.0.2.1', routes: '10.0.3.0/24 via 10.0.2.2' }], SW2: ['switch', 480, 170],
  DNS1: ['server', 460, 20, { ip: '10.0.2.53', gateway: '10.0.2.1', web: false, log: false, names: 'www.example.com 10.0.3.99' }], RT2: ['router', 710, 160, { ip1: '10.0.2.2', ip2: '10.0.3.1' }], SRV1: ['server', 850, 20, { ip: '10.0.3.10', gateway: '10.0.3.1' }],
}, 'PC1.eth SW1.p1', 'PC2.eth SW1.p3', 'SW1.p6 RT1.p1', 'RT1.p2 SW2.p4', 'SW2.p1 DNS1.eth', 'SW2.p6 RT2.p1', 'RT2.p2 SRV1.eth')
const mended = tuned(tuned(tuned(broken, 'PC1', { gateway: '10.0.1.1' }), 'DNS1', { names: 'www.example.com 10.0.3.10' }), 'RT2', { routes: '10.0.1.0/24 via 10.0.2.1' })
const switches = ['SW1', 'SW2', 'SW3']
const allTrees = (b: Board) => switches.every((id) => text(b, id, 'stp') === 'true')

export default [
  experiment<'network'>({
    id: 'longest-prefix', sim: 'network', palette: ['pc', 'server', 'switch', 'router'],
    intro: 'A routing table can hold several lines that fit the same address. “Everything else goes there” fits always. “Everything in the building goes here” fits too, if the address is in the building. The router does not take the first line, or the newest. It has one simple rule, and you can find it.',
    background: ['A route names a network with its [[prefix]], and the next router on the way there.', 'A prefix of 24 bits is more precise than one of 16: it fits 256 addresses, not 65,536.', '`0.0.0.0/0` fits every address. It is the default route.'],
    objectives: ['Predict which of several routes a router uses', 'Know that the order of the lines does not matter', 'Send one part of a network another way'],
    parts: ['PC1 and three routers', 'Two servers, 10.20.30.40 and 10.20.99.10', 'RT1 knows a default route and one for 10.20.0.0/16'],
    start: { board: fork, action: { do: 'ping', from: 'PC1', to: 'SRV2' } }, solution: { board: tuned(fork, 'RT1', { routes: '10.20.30.0/24 via 10.0.2.2\n0.0.0.0/0 via 10.0.3.2\n10.20.0.0/16 via 10.0.3.2' }), action: { do: 'ping', from: 'PC1', to: 'SRV1' } },
    steps: [
      { text: 'Ping SRV2 from PC1. Two lines in the table of RT1 fit 10.20.99.10. Look in the list for the one it chose.', when: (r) => did(r, 'ping') && to(r, 'SRV2', '10.20.99.10') && said(r, '10.20.0.0/16') },
      { text: 'Ping SRV1. RT1 sends the packet the same way, and there nobody knows the network 10.20.30.0/24.', when: (r) => did(r, 'ping', false) && to(r, 'SRV1', '10.20.30.40') },
      { text: 'Add a line to RT1: 10.20.30.0/24 via 10.0.2.2. Leave the others. Three lines fit now. Which one will win? Ping SRV1.', hint: 'Select RT1, and write the line below the others.', when: (r) => did(r, 'ping') && to(r, 'SRV1', '10.20.30.40') && said(r, 'The best match in the routing table is 10.20.30.0/24') },
      { text: 'Move your line to the very top, and ping SRV1 again. Does the order change anything?', when: (r, c) => did(r, 'ping') && to(r, 'SRV1', '10.20.30.40') && routes(c.board, 'RT1')[0]?.bits === 24 },
      { text: 'Add a fourth line that fits a single address: 10.20.30.40/32 via 10.0.3.2. Ping SRV1 once more, and explain what happens.', when: (r) => did(r, 'ping', false) && said(r, '10.20.30.40/32') },
    ],
    explanation: [
      'The longest prefix wins. Among all routes that fit, the router takes the one with the most fixed bits, because it says the most about the destination. /32 beats /24, /24 beats /16, and /0 is used only when nothing else fits.',
      'The order of the lines means nothing. That is different from a firewall, where the first rule that fits decides. The two are easily confused, and both mistakes are common.',
      'The last line shows the risk. A very precise route beats every other, even if it leads to the wrong place. On the internet, someone who announces a more precise prefix than the owner draws the traffic to themselves. That is why networks filter and check announcements.',
    ],
    simplified: 'Real routers first settle which source of a route they trust, if several offer the same prefix, and then compare costs. Here every route is written by hand. Hardware finds the longest match in one step, with special memory or a tree.',
    challenges: [
      { text: 'Remove the line for 10.20.0.0/16, and reach SRV2 all the same. Which line carries it now?', when: (r) => did(r, 'ping') && to(r, 'SRV2', '10.20.99.10') && said(r, '0.0.0.0/0') },
      { text: 'Build a loop. Give RT3 a default route back to RT1, 0.0.0.0/0 via 10.0.3.1, and ping 172.16.0.1. What ends the journey?', when: (r) => r.action?.do === 'ping' && said(r, 'time to live has reached 0') },
    ],
    questions: [
      ask('q1', 'choice', 'A table holds 10.0.0.0/8, 10.4.0.0/16 and 0.0.0.0/0. Which one is used for 10.5.1.1?', wrong('10.4.0.0/16, because it is the longest', 'It is the longest, but it does not fit: the second number would have to be 4.'), right('10.0.0.0/8', 'Only this one and the default route fit, and 8 bits are more than none.'), wrong('0.0.0.0/0, because it fits everything', 'It fits, and something more precise fits too.')),
      ask('q2', 'scenario', 'A company moves one department to another building. Only 10.8.12.0/24 moves, and 10.8.0.0/16 stays. What is the smallest change on the central router?', wrong('Replace the /16 by 255 routes for the rest', 'That works, and nobody could keep it in order.'), wrong('Renumber the department', 'Possible, but it touches every device there.'), right('Add one route for 10.8.12.0/24', 'It is more precise, so it wins for that department only.')),
      ponder('q3', 'practice', 'Write a table for a router with one line to the internet and two to branches: 10.1.0.0/16 through 10.0.0.2, 10.2.0.0/16 through 10.0.0.3, the internet through 10.0.0.1.', 'Three lines: 10.1.0.0/16 via 10.0.0.2, 10.2.0.0/16 via 10.0.0.3, and 0.0.0.0/0 via 10.0.0.1. Private addresses that belong to no branch would still go to the internet provider. Careful networks add a route that drops them, such as 10.0.0.0/8 to nowhere.'),
    ],
    see: [see('How a router chooses', '/learn/how-routing-works', 'The same rule, with the other steps of the decision.'), see('Forward a packet', '/visualizations/router-forwarding', 'One router, seen from inside.')],
    sources: [cite('prefixMatch', 'Choosing the most exact route.'), cite('cidr', 'Forwarding by the longest match, with prefixes of any length.')],
  }),
  experiment<'network'>({
    id: 'multi-router', sim: 'network', palette: ['pc', 'server', 'switch', 'router'],
    intro: 'Three routers stand in a row. Each one knows the networks at its own ports, and nothing else. You are going to tell them the rest. The most common mistake in such a network is not that a packet gets lost on the way there. It arrives, and the answer does not find its way home.',
    background: ['A router knows the networks at its own ports without being told.', 'A route is only needed for networks behind other routers.', 'Links between two routers often use a tiny network with two usable addresses, a /30.'],
    objectives: ['Give each router just enough routes', 'Tell a missing way there from a missing way back', 'Use a default route where it saves work'],
    parts: ['Three routers in a row', 'PC1 at one end, SRV1 at the other, PC2 in the middle'],
    start: { board: chain, action: { do: 'ping', from: 'PC1', to: 'PC2' } }, solution: { board: chainDone, action: { do: 'ping', from: 'PC1', to: 'SRV1' } },
    steps: [
      { text: 'Ping PC2 from PC1. Read where the packet ends, and why.', when: (r) => did(r, 'ping', false) && from(r, 'PC1') && to(r, 'PC2', '10.2.0.10') },
      { text: 'RT1 has only one neighbour, so everything unknown can go there. Give it a default route through RT2.', hint: '0.0.0.0/0 via 10.0.12.2', when: (_, c) => routes(c.board, 'RT1').some((x) => x.bits === 0) },
      { text: 'Ping PC2 again. This time the question arrives. What happens to the answer?', when: (r) => did(r, 'ping', false) && from(r, 'PC1') && to(r, 'PC2', '10.2.0.10') && said(r, 'PC2 receives the ping') },
      { text: 'Give RT2 the way back to the network of PC1, and ping PC2 until it works.', hint: '10.1.0.0/24 via 10.0.12.1', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r, 'PC2', '10.2.0.10') },
      { text: 'Now reach SRV1 at the far end. Two routers still miss something: one the way there, one the way back.', hint: 'RT2 needs 10.3.0.0/24 via 10.0.23.2. RT3 has only one neighbour, so a default route is enough.', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r, 'SRV1', '10.3.0.10') },
    ],
    explanation: [
      'Every router decides for itself, with its own table. PC1 has no idea which way its packets take, and there is no plan of the whole journey anywhere. It works because each router is right about the next step.',
      'A conversation needs two ways. In your third step, PC2 was reached, and answered. RT2 did not know the network of PC1, so the answer ended there. From PC1, this looks exactly like a missing PC2. When something does not answer, ask about both directions.',
      'With three routers you can write the routes by hand. With thirty, nobody wants to, and when a cable is cut, nobody could be quick enough. Routing protocols do it: the routers tell each other what they can reach.',
    ],
    simplified: 'Real routers often report “no route” with an ICMP message, so the sender learns more than silence. The bench leaves these messages out.',
    challenges: [
      { text: 'Open the web page of SRV1 from PC2.', when: (r) => did(r, 'web') && from(r, 'PC2') && to(r, 'SRV1', '10.3.0.10') },
      { text: 'Replace the default route of RT3 by a single line with the prefix 10.0.0.0/8, and reach SRV1 from PC1 again. Why is one line enough for all networks here?', when: (r, c) => did(r, 'ping') && from(r, 'PC1') && to(r, 'SRV1', '10.3.0.10') && routes(c.board, 'RT3').every((x) => x.bits === 8) && routes(c.board, 'RT3').length === 1 },
    ],
    questions: [
      ask('q1', 'choice', 'Why does RT2 need no route to 10.2.0.0/24?', right('It is part of that network itself, through port 3', 'Networks at its own ports are known without any entry.'), wrong('PC2 told it with a ping', 'Routers do not learn networks from packets that pass.'), wrong('RT1 told it', 'Nobody tells anybody anything here. That would take a routing protocol.')),
      ask('q2', 'scenario', 'You can reach a server in another branch from your desk, but not from the meeting room, which has its own network. What do you check first?', wrong('Whether the server is switched on', 'It answers you, so it is.'), right('Whether the routers at the other end know the way back to the network of the meeting room', 'The way there is usually shared. The way back has to be known for each network.'), wrong('The cable of the server', 'The same cable serves your desk.')),
      ponder('q3', 'concept', 'Why do links between routers often use a /30?', 'A /30 has four addresses: the name of the network, a broadcast address, and two for devices. That is exactly enough for two routers, and nothing is wasted. A /31 is possible too, and uses both of its addresses for the two ends.'),
    ],
    see: [see('Routers that talk to each other', '/learn/dynamic-routing-protocols', 'What does this work in a large network.'), see('Build it as a program', '/networks/projects/multi-router-lab', 'Five routers that find their own way.')],
    sources: [cite('prefixMatch', 'Forwarding one hop at a time, with a table in every router.')],
  }),
  experiment<'network'>({
    id: 'spanning-tree', sim: 'network', palette: ['pc', 'switch'],
    intro: 'Three switches in a row have a weakness: if the one in the middle fails, both ends are alone. So somebody adds a cable that closes the ring. It is a good idea, and within a second nothing works any more. A frame has no number that counts down, so nothing stops it from running in circles.',
    background: ['A switch sends a [[broadcast]] out of every other port.', 'Ethernet frames have no time to live. In a ring they circulate for ever, and multiply.', 'With [[stp|spanning tree]], switches agree which ports to close, and open them again when they are needed.'],
    objectives: ['See why a ring of switches is dangerous', 'Find the root and the closed port', 'Watch the spare cable take over'],
    parts: ['Three switches in a row', 'Two computers, at both ends', 'One cable that is still missing'],
    start: { board: line, action: { do: 'ping', from: 'PC1', to: 'PC2' } }, solution: { board: ringDone, action: { do: 'ping', from: 'PC1', to: 'PC2' } },
    steps: [
      { text: 'Ping PC2 from PC1. The way leads over SW1.', when: (r) => did(r, 'ping') },
      { text: 'Close the ring: connect SW2 and SW3 directly. Then ping again.', hint: 'From a free port of SW2, for example port 6, to a free port of SW3, for example port 4.', when: (r) => did(r, 'ping', false) && !!r.outcome?.text.includes('form a ring') },
      { text: 'Switch on spanning tree in all three switches, and ping once more.', hint: 'Select a switch. The setting is below its VLANs.', when: (r, c) => did(r, 'ping') && allTrees(c.board) && linked(c.board, kinds, 'SW2.p1|SW2.p2|SW2.p3|SW2.p4|SW2.p5|SW2.p6', 'SW3.p1|SW3.p2|SW3.p3|SW3.p4|SW3.p5|SW3.p6') },
      { text: 'Look into the three switches: which one is the root, and which port is closed? The root has only open ports. Now make SW3 the root: give it the priority 4096, and ping again.', when: (r, c) => did(r, 'ping') && allTrees(c.board) && Number(text(c.board, 'SW3', 'prio')) < 32768 && (r.tables.SW3?.ports?.length ?? 0) > 1 && r.tables.SW3.ports!.every(([, x]) => x === 'open') },
      { text: 'Cut the direct cable between SW2 and SW3, which is in use now. Ping. The port that was closed has opened.', hint: 'Select the cable, and delete it.', when: (r, c) => did(r, 'ping') && allTrees(c.board) && !linked(c.board, kinds, 'SW2.p1|SW2.p2|SW2.p3|SW2.p4|SW2.p5|SW2.p6', 'SW3.p1|SW3.p2|SW3.p3|SW3.p4|SW3.p5|SW3.p6') },
    ],
    explanation: [
      'The switches elect a root: the one with the lowest priority, and among equals the one with the lowest address. Every other switch keeps the port with the shortest way to the root. Where a link is left over, one side closes its port. What remains is a tree: between any two switches there is exactly one way.',
      'A closed port still listens to the other switches. When the link in use fails, it opens. The classic protocol needed up to about fifty seconds for that. Its successor, RSTP, usually needs less than a few seconds.',
      'The price is a cable that does nothing most of the time. If two switches are joined by two cables, link aggregation can bundle them into one, and both carry traffic. And data centres avoid the question: they connect their switches with routers’ methods, where several equal ways can be used at once.',
    ],
    simplified: 'Here the tree is worked out at once, and all links count the same. Real switches exchange messages every two seconds, prefer faster links, and need time to change. All VLANs share one tree on this bench.',
    challenges: [
      { text: 'Connect SW1 and SW3 with a second cable next to the first. Ping, and find out what spanning tree does with it.', when: (r) => did(r, 'ping') && (['SW1', 'SW3'].flatMap((id) => r.tables[id]?.ports ?? []).length > 3) && switches.some((id) => r.tables[id]?.ports?.some(([, x]) => x === 'closed')) },
    ],
    questions: [
      ask('q1', 'choice', 'Why does a broadcast in a ring never end?', wrong('Because the cable is too long', 'Length has nothing to do with it.'), wrong('Because the computers keep answering', 'The switches pass it on by themselves. No computer needs to take part.'), right('Because every switch passes it on, and a frame carries no counter that ends its life', 'IP packets have a time to live. Ethernet frames have not.')),
      ask('q2', 'scenario', 'In an office, someone plugs both ends of a loose cable into the same wall switch, to tidy up. A minute later the whole floor is offline. What happened?', right('A loop, and a storm of broadcasts', 'Good switches notice this, and close a port where they hear themselves.'), wrong('The cable used up all the power', 'A network cable between two ports transports no meaningful power.'), wrong('The addresses ran out', 'A cable has no address.')),
      ponder('q3', 'concept', 'Why should you choose the root yourself, and not leave it to the addresses?', 'All traffic between distant switches tends to pass near the root, so it should be a strong switch in the middle. With equal priorities the lowest address wins, and that is often the oldest switch in a cupboard. An unknown switch with a very low priority could even take over the role, which is why ports for ordinary devices are told to refuse such messages.'),
    ],
    see: [see('VLANs, trunks and spanning tree', '/learn/vlans-and-spanning-tree', 'The messages between switches, in detail.'), see('Watch the loop', '/visualizations/spanning-tree', 'The same ring, drawn.')],
    sources: [cite('bridge', 'Spanning tree in the Linux bridge, with its states and times.'), cite('ieee8021q', 'The standard that contains the rapid spanning tree protocol.')],
  }),
  experiment<'network'>({
    id: 'home-network', sim: 'network', palette: ['pc', 'laptop', 'server', 'switch', 'ap', 'gateway', 'router', 'firewall'],
    intro: 'A flat with a printer, a laptop, and guests who ask for the Wi-Fi password. The guests should reach the internet, and nothing else. Somebody has solved it with a second box behind the first one. It looks right, and it has a hole that surprises most people.',
    background: ['An internet gateway hides all devices behind one address, and gives out addresses at home.', 'A gateway behind another gateway translates twice. This is called double NAT.', 'NAT stops strangers from outside. It does not stop anyone from inside.'],
    objectives: ['Bring a device online without typing addresses', 'Follow a packet through two translations', 'Keep guests away from the home devices'],
    parts: ['The home network 192.168.1.0/24, with a printer at 192.168.1.50', 'The guest network 192.168.50.0/24, behind a second gateway', 'A firewall between them, which allows everything at first'],
    start: { board: house, action: { do: 'dhcp', from: 'LAP1' } }, solution: { board: tuned(house, 'FW1', { rules: GUARD }), action: { do: 'dhcp', from: 'GUEST1' } },
    steps: [
      { text: 'Let LAP1 ask for an address. It gets it from GW1, over the access point and the switch.', when: (r) => did(r, 'dhcp') && from(r, 'LAP1') },
      { text: 'Open www.example.com from LAP1.', hint: 'Choose “Open a web page (TCP)”, and type the name.', when: (r) => did(r, 'web') && from(r, 'LAP1') && to(r, 'www.example.com') },
      { text: 'Let GUEST1 ask for an address, and then open www.example.com from there. Two gateways translate, one after the other. Find both in the list.', when: (r) => did(r, 'web') && from(r, 'GUEST1') && said(r, 'GW2 replaces') && said(r, 'GW1 replaces') },
      { text: 'Now the hole: open the page of the printer, 192.168.1.50, from GUEST1. It works.', when: (r) => did(r, 'web') && from(r, 'GUEST1') && to(r, 'PRN1', '192.168.1.50') },
      { text: 'Write two rules into FW1: guests may not reach the home network, and everything else is allowed. Changing a setting makes the devices forget their addresses, so let GUEST1 ask again. Then try the printer.', hint: 'deny any to 192.168.1.0/24, and in the next line: allow any', when: (r, c) => r.action?.do === 'web' && from(r, 'GUEST1') && to(r, 'PRN1', '192.168.1.50') && r.outcome?.ok === false && said(r, 'deny') && readRules(text(c.board, 'FW1', 'rules')).rules.length > 1 },
      { text: 'Check that the guests still have the internet.', when: (r) => did(r, 'web') && from(r, 'GUEST1') && to(r, 'www.example.com', 'SRV1', '198.51.100.10') },
    ],
    explanation: [
      'For GW2, the home network is simply “outside”, like the rest of the world. A guest who asks for 192.168.1.50 is translated and let out, as for any website. The printer sees a request from GW2 and answers. The second box protected the guests from the home, and the wrong way round is no protection at all.',
      'The rule in the firewall closes the hole. It looks at where a packet wants to go. Packets to a website have a public destination, although their next stop is GW1, so they pass.',
      'Most home routers offer a guest network with one switch in their settings. Inside they do what you did here: a second network, and a rule that keeps it out of the first. It is the easier way, and it avoids the second translation, which can disturb games, calls and port forwarding.',
    ],
    simplified: 'Radio is drawn as a cable, and passwords are left out. The firewall is a box of its own here. At home it is a function of the router.',
    challenges: [
      { text: 'Try to reach the printer from the internet: open a web page at 203.0.113.7 from SRV1. Who stops it, and why?', when: (r) => r.action?.do === 'web' && from(r, 'SRV1') && r.outcome?.ok === false && said(r, 'Nobody inside started') },
      { text: 'Be stricter: allow guests only names (udp port 53) and web pages (tcp port 80). Prove that a page still opens.', when: (r, c) => did(r, 'web') && from(r, 'GUEST1') && !readRules(text(c.board, 'FW1', 'rules')).rules.some((x) => x.allow && x.proto === 'any') },
    ],
    questions: [
      ask('q1', 'choice', 'Why could the guest reach the printer?', wrong('The printer had no password', 'That would be a second problem. The first is that the packet arrived.'), right('Seen from the second gateway, the home network is outside, and going out is allowed', 'NAT protects what is behind it from what is in front, not the other way round.'), wrong('Both networks used the same addresses', 'They did not: one was 192.168.1.0/24, the other 192.168.50.0/24.')),
      ask('q2', 'scenario', 'After buying a new router, a family connects it to the old one of the provider. Everything loads, but a game says “strict NAT”. What is the cleanest repair?', right('Set one of the two boxes to bridge or access point mode', 'Then only one of them translates.'), wrong('Buy a third router', 'It would translate a third time.'), wrong('Switch off the firewall of the computer', 'The translation happens in the boxes, not in the computer.')),
      ponder('q3', 'practice', 'Which of your devices belong into a guest or gadget network, and which rule would you need for exceptions?', 'Everything that only needs the internet: visitors, televisions, cameras, bulbs, vacuum cleaners. An exception could be a phone that controls a lamp directly: allow connections from the home network to the gadgets, and only answers in the other direction. A stateful firewall does exactly that.'),
    ],
    see: [see('Inside a home network', '/learn/home-network', 'Line, box, mesh and double NAT.'), see('A home, drawn as a network', '/visualizations/home-topology', 'Unplug things, and see who notices.')],
    sources: [cite('natTerms', 'How network address translation works, and what it does not do.'), cite('nistFirewall', 'Rules between networks of different trust.')],
  }),
  experiment<'network'>({
    id: 'broken-network', sim: 'network', palette: ['pc', 'server', 'switch', 'router'],
    intro: '“The internet is broken.” That is all PC1 can tell you. Three things are wrong in this network, and each one hides the next. Do not look at all settings at once. Test, read, and let each answer cut the search in half.',
    background: ['Begin near, and go further out: neighbour, router, other network, name, service.', 'Each test answers one question. A ping by address says nothing about names.', 'Change one thing at a time, and test again.'],
    objectives: ['Work from the near to the far', 'Tell apart a problem with names, ways and services', 'Repair three faults in the order in which they show'],
    parts: ['PC1 and PC2 in the office, 10.0.1.0/24', 'A name server, 10.0.2.53', 'A web server, 10.0.3.10, called www.example.com'],
    start: { board: broken, action: { do: 'web', from: 'PC1', to: 'www.example.com' } }, solution: { board: mended, action: { do: 'web', from: 'PC1', to: 'www.example.com' } },
    steps: [
      { text: 'See it for yourself: open www.example.com from PC1.', when: (r) => did(r, 'web', false) && from(r, 'PC1') && to(r, 'www.example.com') },
      { text: 'Is it the cable, or the address of PC1? Ping its neighbour, PC2.', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r, 'PC2', '10.0.1.20') },
      { text: 'The neighbour answers. So look at the way out: ping the name server, 10.0.2.53, find out who does not answer, and repair it.', hint: 'PC1 asks for its gateway. Does anyone have that address? Compare it with the settings of PC2.', when: (r) => did(r, 'ping') && from(r, 'PC1') && to(r, 'DNS1', '10.0.2.53') },
      { text: 'Look up www.example.com. An answer comes. Compare it with the address of SRV1, and correct the wrong one.', hint: 'Select DNS1. Its list has a number from last year.', when: (_, c) => /www\.example\.com\s+10\.0\.3\.10\s*$/m.test(text(c.board, 'DNS1', 'names')) },
      { text: 'Open the page again. Still nothing, and yet the request arrives. Where does the answer end?', when: (r) => did(r, 'web', false) && from(r, 'PC1') && r.events.some((e) => e.kind === 'drop' && e.at === 'RT2') },
      { text: 'Repair that too, and open www.example.com from PC1.', hint: 'RT2 needs the way back: 10.0.1.0/24 via 10.0.2.1', when: (r) => did(r, 'web') && from(r, 'PC1') && to(r, 'www.example.com') },
    ],
    explanation: [
      'Three faults, three signs. A gateway that nobody owns: neighbours answer, everything else does not. A wrong name record: the lookup succeeds, and the connection goes to a place where nobody is. A missing way back: the request arrives, and only the answer is lost.',
      'The first sign was the same for all three: the page does not open. That is why guessing is slow. Each test you made split the possible causes in two, and after three or four of them only one was left.',
      'After the repair, test what the person wanted to do, and not only your last test. A ping that works does not mean that the page opens.',
    ],
    simplified: 'Real tools show less than this bench. You would not see the inside of the routers, only which tests succeed, and how far traceroute gets.',
    challenges: [
      { text: 'PC2 cannot open www.example.com either, and for another reason. Find it.', when: (r) => did(r, 'web') && from(r, 'PC2') && to(r, 'www.example.com') },
      { text: 'Switch off the web server on SRV1, and open the page once more. How does this differ from the silence before?', when: (r) => r.action?.do === 'web' && !!r.outcome?.text.includes('refused') },
    ],
    questions: [
      ask('q1', 'choice', 'A ping to an address works, and a ping to a name does not. Where is the fault?', right('In the lookup of names', 'The way to the address is fine, so only the name is left.'), wrong('In the cable', 'Then the first ping would fail as well.'), wrong('In the web server', 'Neither ping asked for a web page.')),
      ask('q2', 'scenario', 'A connection is refused at once, and another one hangs until it gives up. What does the difference tell you?', wrong('The first network is faster', 'Speed is not the point.'), wrong('Nothing, both have failed', 'They have failed in different places.'), right('Refused: the computer was reached, and no program listens. Hanging: something on the way is silent', 'A refusal is an answer. It proves that the way there and back works.')),
      ponder('q3', 'scenario', 'A colleague says: “I changed the gateway, the name server and the cable, and now it works.” What is the matter with that?', 'Nobody knows which change helped, and the other two may have done harm that shows later. One change at a time, with a test after each, costs a minute more and tells you the cause. Undo what did not help.'),
    ],
    see: [see('Finding the fault', '/learn/network-troubleshooting', 'The method, with real commands.'), see('Nine cases', '/networks/troubleshoot', 'Somebody calls, and you choose the tests.')],
    sources: [cite('manPing', 'What a ping tests, and what its answers mean.')],
  }),
]
