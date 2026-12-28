import { routerModel } from '../components'
import { carried } from './carried'
import { journeys } from './journeys'
import { stories } from './stories'
import { systemScene, type SystemState } from '../diagrams/SystemScene'
import { define, type ComponentMetadata, type SystemPlan, type Visualization } from '../types'
import { addressing, forward, guard, handshake, homeRun, journey, lanRun, targets, type Addressing, type Case, type Forward, type Guard, type Ladder, type Loss, type Service, type Travel } from './models'
import { AddressScene, ForwardScene, GuardScene, LadderScene, Wrapping } from './scenes'

const lanPlan: SystemPlan = {
  nodes: [{ id: 'PC1', name: 'Computer 1', note: '192.168.1.10', at: [120, 80], size: [150, 62], tone: 'violet' }, { id: 'PC2', name: 'Computer 2', note: '192.168.1.20', at: [640, 80], size: [150, 62], tone: 'violet' }, { id: 'PC3', name: 'Computer 3', note: '192.168.1.30', at: [640, 270], size: [150, 62], tone: 'violet' }, { id: 'SW1', name: 'Switch', at: [380, 175], size: [150, 74], tone: 'mint' }],
  connections: [{ from: 'PC1', to: 'SW1', path: 'M195 80L380 80L380 138' }, { from: 'PC2', to: 'SW1', path: 'M565 80L410 80L410 138' }, { from: 'PC3', to: 'SW1', path: 'M565 270L380 270L380 212' }],
}
const host = (id: string, name: string, how: string): ComponentMetadata => ({ id, name, purpose: 'Sends and receives.', how, term: 'mac-address', topic: 'mac-addresses' })
const localNetwork = define<Travel>({
  id: 'local-network', size: [760, 330], Scene: systemScene(lanPlan), Beside: Wrapping,
  look: 'Three computers on one switch. Computer 1 wants to reach computer 2, and knows only its IP address.',
  together: 'Inside one network, frames are delivered by MAC address. So the sender first asks who has the IP address. The switch learns from every frame which device lives behind which port.',
  change: ['The first time, a question goes to everyone. The second time, nobody has to be asked.', 'Watch the switch: at first it sends to all ports, later only to the right one.'],
  limits: 'This runs the network simulator of the lab, with perfect cables and no delays. Real devices forget what they learnt after some minutes.',
  parameters: [{ key: 'again', name: 'They have talked before', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => lanRun(p.again as boolean), pace: 2200 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'ARP question, to everyone' }, { tone: 'mint', mark: 'dot', text: 'Answer' }, { tone: 'cyan', mark: 'dot', text: 'Data' }],
  components: [
    host('PC1', 'Computer 1', 'It keeps a small table of IP addresses and the MAC addresses that belong to them.'), host('PC2', 'Computer 2', 'It answers when it hears its own IP address.'), host('PC3', 'Computer 3', 'It hears the question too, and stays silent.'),
    { id: 'SW1', name: 'Switch', purpose: 'Passes frames to the right port.', how: 'It notes the sender of each frame and the port it came from. If it does not know a receiver yet, it sends the frame out of all other ports.', connects: 'It never looks at IP addresses.', fails: 'A cable that joins a switch to itself makes frames circle for ever, unless a protocol prevents it.', security: 'The first question can be answered falsely by anyone in the same network. That is how ARP spoofing works, and why networks are split.', topic: 'routing-switching' },
  ],
  steps: [
    { title: 'Who has this address?', text: 'Computer 1 knows an IP address, but a cable needs a MAC address. So it asks everybody. The switch passes the question on to all ports.', frames: [0, 1] },
    { title: 'I have it', text: 'Only the owner answers, and directly. Along the way, the switch learns where both of them are.', frames: [2, 3] },
    { title: 'Now the real message', text: 'With the address known, the message goes straight there. Computer 3 no longer hears anything.', frames: [4, -1] },
    { title: 'The second time', text: 'Everyone remembers. No question, no detour.', set: { again: true }, frames: [0, -1], offer: ['again'] },
  ],
})

const homePlan: SystemPlan = {
  groups: [{ name: 'Home, private addresses', box: [12, 14, 420, 190] }, { name: 'Internet, public addresses', box: [448, 14, 420, 330] }],
  nodes: [
    { id: 'PC1', name: 'Computer', at: [86, 110], size: [116, 60], tone: 'violet' }, { id: 'SW1', name: 'Switch', at: [222, 110], size: [92, 54], tone: 'mint' }, { id: 'GW1', name: 'Home router', at: [354, 110], size: [116, 66], tone: 'amber' },
    { id: 'RT1', name: 'Router of the provider', at: [534, 110], size: [130, 66], tone: 'cyan' }, { id: 'SW2', name: 'Switch', at: [690, 110], size: [92, 54], tone: 'mint' }, { id: 'SRV1', name: 'Web server', note: '198.51.100.10', at: [690, 262], size: [136, 62], tone: 'cyan' }, { id: 'SRV2', name: 'DNS server', note: '…100.53', at: [808, 110], size: [104, 62], tone: 'cyan' },
  ],
  connections: [{ from: 'PC1', to: 'SW1' }, { from: 'SW1', to: 'GW1' }, { from: 'GW1', to: 'RT1' }, { from: 'RT1', to: 'SW2' }, { from: 'SW2', to: 'SRV1' }, { from: 'SW2', to: 'SRV2' }],
}
const homeServices = define<Travel>({
  id: 'home-to-internet', size: [880, 360], Scene: systemScene(homePlan), Beside: Wrapping,
  look: 'A home network, the home router, and a small piece of the internet with a web server and a DNS server. You see every frame, one after the other.',
  together: 'First the computer borrows an address, by DHCP. Then it turns a name into an address, by DNS. Then it opens a connection. On the way out, the home router swaps the private address for its public one, and swaps it back for the answers.',
  change: ['Choose what to watch. Each of these is a separate conversation.', 'Look at the wrapping below: the outer addresses change at every router, the inner ones only at the home router.'],
  limits: 'This runs the network simulator of the lab. A real provider has many more routers, and DNS often asks several servers in turn. Addresses come from ranges reserved for examples.',
  parameters: [{ key: 'what', name: 'Watch', type: 'choice', value: 'dhcp', options: [['dhcp', 'DHCP'], ['dns', 'DNS'], ['web', 'Web and NAT']] }],
  model: { kind: 'frames', frames: (p) => homeRun(p.what as Service), pace: 1700 },
  legend: [{ tone: 'amber', mark: 'dot', text: 'DHCP' }, { tone: 'violet', mark: 'dot', text: 'Question' }, { tone: 'mint', mark: 'dot', text: 'Answer' }, { tone: 'cyan', mark: 'dot', text: 'Data and TCP' }],
  components: [
    { id: 'PC1', name: 'Computer', purpose: 'Wants to see a website.', how: 'Without an address it can only call to everyone in its own network.', topic: 'networking-fundamentals' },
    { id: 'SW1', name: 'Switch at home', purpose: 'Joins the devices at home.', how: 'In most homes it is part of the router.', topic: 'routing-switching' },
    { id: 'GW1', name: 'Home router', purpose: 'Lends addresses, and stands between home and internet.', how: 'It hands out private addresses, and translates them into its one public address.', connects: 'It remembers for each conversation which device started it.', fails: 'After a restart, its table is empty and all conversations break.', security: 'Normally nobody outside can start a conversation with a device at home, unless a port is opened: by you, or by a device that asks the router for it.', term: 'nat', topic: 'nat' },
    { id: 'RT1', name: 'Router of the provider', purpose: 'The next step into the internet.', how: 'It looks only at the destination and passes the packet on.', term: 'router', topic: 'routing-switching' },
    { id: 'SW2', name: 'Switch near the servers', purpose: 'Joins servers in a data centre.', how: 'It works just like the small one at home.', topic: 'data-centres' },
    { id: 'SRV1', name: 'Web server', purpose: 'Gives out pages.', how: 'It sees the public address of your home, and not which device is asking.', term: 'http', topic: 'servers' },
    { id: 'SRV2', name: 'DNS server', purpose: 'Turns names into addresses.', how: 'It answers from its own list, or asks others.', term: 'dns', topic: 'dns', security: 'Plain DNS can be read and changed on the way. Encrypted versions exist, and are becoming common.' },
  ],
  steps: [
    { title: 'Borrow an address', text: 'The computer has just been plugged in, and has no address. It calls out, the router offers one, the computer accepts, and the router confirms.', frames: [0, -1] },
    { title: 'Look up a name', text: 'Now the computer asks the DNS server for an address. Its question leaves the home, so the router puts its own public address on it.', set: { what: 'dns' }, frames: [0, -1] },
    { title: 'Open a page', text: 'Three messages open the connection, then the request and the page follow. Look at the source address on both sides of the home router.', set: { what: 'web' }, frames: [0, -1], offer: ['what'] },
  ],
})

const routerForwarding = define<Forward>({
  id: 'router-forwarding', size: [850, 410], Scene: ForwardScene,
  look: 'One router with three ports, looking after one packet. In the middle is its routing table.',
  together: 'The router unwraps the frame, reads the destination address, and compares it with every row of the table. The most exact row that fits says which way to go. Then the packet gets a new wrapping for the next stretch.',
  change: ['Choose another destination, and other rows fit.', 'If no exact row fits, the default route takes the packet towards the internet.', 'With a time to live of 1, the packet ends here.'],
  limits: 'Four rows, compared one after the other. Large routers have about a million, and look all of them up at once in special memory. Queues, access rules and errors are left out.',
  parameters: [{ key: 'to', name: 'Destination', type: 'choice', value: '10.0.2.20', options: targets }, { key: 'ttl', name: 'Time to live on arrival', type: 'range', value: 64, min: 1, max: 64, show: String }],
  model: { kind: 'frames', frames: (p) => forward(p.to as string, p.ttl as number), pace: 2000 },
  readings: (s) => [['Destination', s.to], ['Time to live', String(s.ttl)], ['Rows that fit', String(s.fits.length)]],
  legend: [{ tone: 'amber', mark: 'fill', text: 'Frame, only for one stretch' }, { tone: 'cyan', mark: 'fill', text: 'Packet, all the way' }, { tone: 'mint', mark: 'fill', text: 'The chosen row' }],
  components: [
    { id: 'in', name: 'Incoming port', purpose: 'Takes in frames addressed to the router.', how: 'Each port has its own IP address and its own MAC address, because each belongs to another network.', topic: 'routing-switching' },
    { id: 'packet', name: 'Packet', purpose: 'Has to get to its destination.', how: 'Source and destination address stay the same from beginning to end, unless a device translates them. The time to live falls by one at every router.', term: 'packet', topic: 'ip-addressing' },
    { id: 'table', name: 'Routing table', purpose: 'Says which networks lie in which direction.', how: 'Rows are written by hand, or learnt from other routers. If several fit, the one with the most matching bits wins.', fails: 'A wrong row sends traffic nowhere, or in circles.', security: 'Between providers, routers believe what others tell them. False claims have rerouted whole countries. Signed announcements help.', term: 'router', topic: 'routing-switching', now: (s) => (s.best !== undefined ? 'One row is chosen' : s.stage === 'look' ? 'Being compared' : 'Waiting') },
    { id: 'out', name: 'Outgoing ports', purpose: 'Lead to the neighbouring networks.', how: 'If the next stop is on the same network as the port, the router uses ARP to find its MAC address.', term: 'arp', topic: 'arp' },
  ],
  steps: [
    { title: 'Unwrap', text: 'A frame is good for one stretch only. The router removes it and keeps the packet.', frames: [0, 2] },
    { title: 'Compare', text: 'The destination is held against every row. Each one asks: are the first bits the same?', frames: [3, 7] },
    { title: 'Wrap again and send', text: 'The packet gets new MAC addresses. Its IP addresses do not change.', frames: [8, -1] },
    { title: 'The more exact row wins', text: 'This packet goes to another office. Two rows fit: the wide one for all offices, and the default route. The wide one still says more, so it wins.', set: { to: '10.0.7.5' }, frames: [3, -1] },
    { title: 'Anywhere else', text: 'For an address on the internet only the default route fits: “I do not know it, ask the provider.”', set: { to: '198.51.100.10' }, frames: [3, -1] },
    { title: 'The end of the road', text: 'This packet has been under way for too long. The router drops it. Tools such as traceroute use this to find out which routers lie on a path.', set: { ttl: 1 }, frames: [0, -1], offer: ['to', 'ttl'] },
  ],
})

const tcpHandshake = define<Ladder>({
  id: 'tcp-handshake', size: [800, 430], Scene: LadderScene,
  look: 'Two programs on two computers, with time running downwards. Each slanted line is a message.',
  together: 'Both sides have to learn two things: that the other one can hear them, and at which number it starts counting. Three messages are the fewest that do this in both directions.',
  change: ['Lose a message, and see how it is noticed and repaired.', 'Switch to UDP: data at once, and nobody notices a loss.'],
  limits: 'Simple starting numbers instead of the random ones used in reality. The waiting time before repeating is about a second at first, and doubles with every try. Closing the connection is left out.',
  parameters: [{ key: 'proto', name: 'Protocol', type: 'choice', value: 'tcp', options: [['tcp', 'TCP'], ['udp', 'UDP']] }, { key: 'loss', name: 'Lose', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['syn', 'SYN'], ['synack', 'SYN-ACK'], ['ack', 'ACK']], when: (p) => p.proto === 'tcp' }, { key: 'drop', name: 'Lose the second message', type: 'switch', value: false, when: (p) => p.proto === 'udp' }],
  model: { kind: 'frames', frames: (p) => handshake(p.proto as 'tcp', p.proto === 'udp' ? (p.drop ? 'syn' : 'none') : p.loss as Loss), pace: 2400 },
  readings: (s) => [['Client', s.client], ['Server', s.server], ['Messages sent', String(s.messages.length)]],
  legend: [{ tone: 'violet', mark: 'line', text: 'SYN: wants to connect' }, { tone: 'mint', mark: 'line', text: 'SYN-ACK: agrees' }, { tone: 'cyan', mark: 'line', text: 'ACK and data' }, { tone: 'rose', mark: 'dash', text: 'Lost' }],
  components: [
    { id: 'client', name: 'Client', purpose: 'Starts the conversation.', how: 'It chooses a random starting number, so that old or forged packets do not fit in.', term: 'tcp', topic: 'tcp-udp', now: (s) => `State: ${s.client}` },
    { id: 'server', name: 'Server', purpose: 'Waits on a port.', how: 'It answers every SYN, and has to remember each half-open connection.', fails: 'If its list of half-open connections is full, new visitors are turned away.', security: 'A SYN flood fills that list on purpose. Servers defend themselves by packing the needed memory into their starting number, a trick called SYN cookies.', term: 'port', topic: 'tcp-udp', now: (s) => `State: ${s.server}` },
    { id: 'messages', name: 'Messages', purpose: 'Agree on two starting numbers.', how: 'seq says “this is my number”. ack says “this is the number I expect from you next”.', connects: 'They travel inside IP packets like any others. The routers on the way do not know what they mean.', term: 'ack', topic: 'tcp-udp' },
  ],
  steps: [
    { title: 'Can you hear me?', text: 'The client sends SYN with its starting number.', frames: [0, 1] },
    { title: 'Yes. Can you hear me?', text: 'The server confirms and sends its own starting number in the same message.', frames: [1, 2] },
    { title: 'Yes', text: 'The client confirms too. Now each side knows that both directions work.', frames: [2, 3] },
    { title: 'Now talk', text: 'Every byte of data has a number from now on. What is missing can be asked for again.', frames: [3, -1] },
    { title: 'Something gets lost', text: 'The answer of the server disappears. Nobody is told. After about a second without news, it is sent again.', set: { loss: 'synack' }, frames: [0, -1], offer: ['loss'] },
    { title: 'Without any of this', text: 'UDP simply sends. For a phone call that is better: a word that comes a second late is worth nothing.', set: { proto: 'udp', drop: true }, frames: [0, -1], offer: ['proto', 'loss', 'drop'] },
  ],
})

const internetPlan: SystemPlan = {
  groups: [{ name: 'At home', box: [10, 60, 390, 200] }, { name: 'Out there', box: [414, 8, 456, 252] }],
  nodes: [
    { id: 'phone', name: 'Phone', at: [80, 180], size: [116, 66], tone: 'violet' }, { id: 'ap', name: 'Wi-Fi access point', at: [212, 180], size: [116, 66], tone: 'cyan' }, { id: 'router', name: 'Router', at: [338, 180], size: [100, 66], tone: 'amber' }, { id: 'isp', name: 'Internet provider', at: [490, 180], size: [124, 66], tone: 'cyan' },
    { id: 'dns', name: 'DNS server', at: [490, 72], size: [130, 58], tone: 'mint' }, { id: 'core', name: 'Many routers', at: [644, 180], size: [122, 66], tone: 'cyan' }, { id: 'server', name: 'Web server', at: [796, 180], size: [120, 66], tone: 'mint' },
  ],
  connections: [{ from: 'phone', to: 'ap' }, { from: 'ap', to: 'router' }, { from: 'router', to: 'isp' }, { from: 'isp', to: 'dns' }, { from: 'isp', to: 'core' }, { from: 'core', to: 'server' }],
}
const internetJourney = define<SystemState>({
  id: 'internet-journey', size: [880, 290], Scene: systemScene(internetPlan),
  look: 'The way of a tap on a link: from your phone through the air, your router and your provider to a server, and back.',
  together: 'Three separate things happen. DNS turns a name into an address. Routing carries packets there, step by step. And the application, here a browser, talks to the server. They use the same road, but they are not the same, and any of them can be left out when the answer is already known.',
  change: ['If the phone still remembers the address, there is no DNS question at all.', 'If a connection is still open, even the opening messages are left out. That is why the second click is faster.'],
  limits: 'A simplified route. The DNS server may be anywhere, large websites answer from a copy near you, and packets of one page can take different ways. The keys are agreed in a few messages, shown here as one.',
  parameters: [{ key: 'cached', name: 'The address is remembered', type: 'switch', value: false, when: (p) => !p.open }, { key: 'open', name: 'A connection is still open', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => journey({ cached: p.cached as boolean, open: p.open as boolean }), pace: 2300 },
  legend: [{ tone: 'violet', mark: 'dot', text: 'Asking for a name' }, { tone: 'cyan', mark: 'dot', text: 'To the server' }, { tone: 'mint', mark: 'dot', text: 'Answers' }],
  components: [
    { id: 'phone', name: 'Phone', purpose: 'Asks, and puts the page together.', how: 'It keeps addresses and connections for a while, in case you come back.', topic: 'data-across-internet' },
    { id: 'ap', name: 'Access point', purpose: 'Translates between radio and cable.', how: 'It takes Wi-Fi frames and sends them on as Ethernet frames.', fails: 'Far away or behind walls, frames have to be repeated, and everything slows down.', term: 'access-point', topic: 'access-points' },
    { id: 'router', name: 'Router', purpose: 'Leads out of your network.', how: 'It swaps your private address for its public one and remembers who asked.', security: 'It sees where you go, but not what you read there.', term: 'nat', topic: 'nat' },
    { id: 'isp', name: 'Provider', purpose: 'Joins your home to the rest.', how: 'It carries your packets to other networks that it is connected with.', topic: 'internet-backbone' },
    { id: 'dns', name: 'DNS server', purpose: 'Knows which address belongs to a name.', how: 'It remembers many answers itself, and asks others for the rest.', connects: 'The page itself never passes through it.', fails: 'If it is down, “the internet” seems to be broken, although every address still works.', term: 'dns', topic: 'dns' },
    { id: 'core', name: 'Routers on the way', purpose: 'Pass packets on, one step at a time.', how: 'None of them knows the whole way. Often there are 10 to 20 of them.', term: 'router', topic: 'internet-backbone' },
    { id: 'server', name: 'Web server', purpose: 'Has the page, or makes it.', how: 'It reads the request, fetches data, and sends an answer.', security: 'Its certificate proves that you are talking to the right one.', term: 'tls', topic: 'servers' },
  ],
  steps: [
    { title: 'A name is not an address', text: 'You know names, networks know numbers. So the first question goes to a DNS server.', frames: [0, 6] },
    { title: 'Knock and agree', text: 'Now that the address is known, the phone contacts the server itself. They open a connection and agree on keys.', frames: [7, 8] },
    { title: 'Ask for the page', text: 'The request travels step by step. No router on the way knows the whole path.', frames: [9, 13] },
    { title: 'The page comes back', text: 'It returns in many small packets. The router knows that they are for your phone.', frames: [14, -1] },
    { title: 'The second time', text: 'The connection is still open. No DNS question, no knocking: the request goes out at once.', set: { open: true }, frames: [0, -1], offer: ['open', 'cached'] },
  ],
})

const firewallView = define<Guard>({
  id: 'firewall', size: [820, 390], Scene: GuardScene,
  look: 'A firewall between your network and the internet, with a list of rules and a list of conversations it knows.',
  together: 'For every packet it first asks: does this belong to a conversation I already let through? If not, it goes through the rules from the top. The first one that fits decides, and the last one blocks everything else.',
  change: ['Compare an answer with an uninvited packet. Both come from outside, and only one gets in.', 'Switch rule 2 off, and your own web server can no longer be reached.'],
  limits: 'Three rules and one packet at a time. A firewall looks at addresses and ports. It does not know whether what passes is harmful, and it cannot protect you from what you invite in yourself.',
  parameters: [{ key: 'which', name: 'Packet', type: 'choice', value: 'out', options: [['out', 'You open a website'], ['answer', 'The website answers'], ['uninvited', 'A stranger knocks'], ['web', 'A visitor to your server'], ] }, { key: 'web', name: 'Rule 2 is switched on', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => guard(p.which as Case, p.web as boolean), pace: 2300 },
  legend: [{ tone: 'violet', mark: 'line', text: 'Being checked' }, { tone: 'mint', mark: 'fill', text: 'Allowed' }, { tone: 'rose', mark: 'fill', text: 'Dropped' }],
  components: [
    { id: 'inside', name: 'Your network', purpose: 'What is being protected.', how: 'Devices here may start conversations with the outside.', topic: 'network-architecture' },
    { id: 'outside', name: 'Internet', purpose: 'Everyone else.', how: 'Any address that can be reached from here is tried out by programs within minutes.', topic: 'firewalls' },
    { id: 'memory', name: 'List of conversations', purpose: 'Lets answers in without opening a door.', how: 'It notes both addresses and both ports. An entry disappears after a while without traffic.', topic: 'firewalls', now: (s) => (s.known.length ? 'One conversation' : 'Empty') },
    { id: 'rules', name: 'Rules', purpose: 'Decide about new conversations.', how: 'The order matters: the first one that fits decides.', fails: 'Old exceptions that nobody remembers are a common weakness.', security: 'Block everything, and then allow only what you need.', topic: 'firewalls' },
    { id: 'packet', name: 'Packet', purpose: 'Wants to pass.', how: 'It says where it comes from, where it wants to go, and for which port.', term: 'port', topic: 'tcp-udp' },
  ],
  steps: [
    { title: 'Going out', text: 'You open a website. Rule 1 allows it, and the firewall makes a note of the conversation.', frames: [0, -1] },
    { title: 'The answer', text: 'It comes from outside, but it belongs to something you started. So it may pass.', set: { which: 'answer' }, frames: [0, -1] },
    { title: 'Uninvited', text: 'Nobody asked for this packet, and no rule allows it. It is dropped without a word.', set: { which: 'uninvited' }, frames: [0, -1] },
    { title: 'A door that you opened', text: 'If you run a server, you need a rule for it. Every such door is also a way in, so keep the server behind it up to date.', set: { which: 'web' }, frames: [0, -1], offer: ['which', 'web'] },
  ],
})

const ipAddresses = define<Addressing>({
  id: 'ip-addresses', calm: true, size: [940, 330], Scene: AddressScene,
  look: 'Two IP addresses, written as 32 bits. A mask divides them into a part for the network and a part for the device.',
  together: 'Before sending anything, a computer compares the network parts. If they are the same, the other one is in its own network and can be reached directly. If not, the packet goes to the router.',
  change: ['Move the border to the right, and networks become smaller: more of them, with fewer devices in each.', 'Two addresses that look like neighbours can end up in different networks.'],
  limits: 'IPv4 only, and only the last number can be changed here. IPv6 works in the same way with 128 bits.',
  parameters: [{ key: 'last', name: 'Your address ends in', type: 'range', value: 20, min: 1, max: 254, show: String }, { key: 'other', name: 'The other one ends in', type: 'range', value: 130, min: 1, max: 254, show: String }, { key: 'bits', name: 'Bits for the network', type: 'range', value: 24, min: 24, max: 30, show: (v) => `/${v}` }],
  model: { kind: 'still', state: (p) => addressing(p.last as number, p.other as number, p.bits as number) },
  readings: (s) => [['Network', `${s.text.network}/${s.bits}`], ['Room for', `${s.hosts} devices`], ['Call to all', s.text.broadcast]],
  says: (s) => s.ip === s.network || s.ip === s.broadcast ? `${s.text.ip} is the ${s.ip === s.network ? 'first' : 'last'} address of its network, and that one is reserved. No device may have it.` : `The first ${s.bits} bits of both addresses are ${s.same ? 'the same, so they are neighbours' : 'not all the same, so the packet needs a router'}.`,
  legend: [{ tone: 'violet', mark: 'fill', text: 'Network part' }, { tone: 'cyan', mark: 'fill', text: 'Device part' }],
  components: [
    { id: 'mine', name: 'Your address', purpose: 'Says where you are.', how: 'Four numbers from 0 to 255 are 32 bits. It is a place, not an identity: elsewhere you get another one.', term: 'ip', topic: 'ip-addressing', now: (s) => s.text.ip },
    { id: 'mask', name: 'Mask', purpose: 'Draws the border.', how: 'Ones mark the network part, zeros the device part.', topic: 'subnetting', now: (s) => `${s.text.mask}, or /${s.bits}` },
    { id: 'other', name: 'The other address', purpose: 'Whom you want to reach.', how: 'Your computer applies its own mask to it.', topic: 'ip-addressing', now: (s) => (s.same ? 'In your network' : 'In another network') },
    { id: 'block', name: 'Your network', purpose: 'The range of addresses that count as neighbours.', how: 'The first one names the network, the last one reaches everybody in it. Devices get those in between.', topic: 'subnetting', security: 'Splitting a network keeps trouble in one part from spreading to the others.', now: (s) => `${s.text.network} to ${s.text.broadcast}` },
  ],
  steps: [
    { title: 'Two parts', text: 'With /24, the first 24 bits name the network and the last 8 the device. Both addresses begin alike, so they are neighbours.', lit: ['mine', 'mask'] },
    { title: 'Move the border', text: 'With /25, one more bit belongs to the network. It is 0 in one address and 1 in the other. Now they live in different networks, although the numbers have not changed.', set: { bits: 25 }, lit: ['mask', 'other'], offer: ['bits'] },
    { title: 'How many fit?', text: 'Every bit less for devices halves the room. With /30 only two are left, just enough for a line between two routers.', technical: 'There are 2^(32 − n) addresses in a /n network. The first and the last are reserved.', set: { bits: 30, last: 21 }, lit: ['block'], offer: ['bits', 'last', 'other'] },
  ],
})

export const visualizations: Visualization[] = [internetJourney, localNetwork, homeServices, ipAddresses, routerForwarding, tcpHandshake, firewallView, routerModel, ...stories, ...journeys, ...carried]
