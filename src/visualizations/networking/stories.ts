/** Network stories on system diagrams: names, connections, tunnels, and the ways between networks. */
import { announce, nets, OWNER, PART, PREFIX, READER, WRONG, type BgpSetup } from '@/labs/internet/bgp'
import { tls } from '@/labs/internet/web'
import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type LegendEntry, type SystemPlan } from '../types'

const legend = (...items: [LegendEntry['tone'], string][]): LegendEntry[] => items.map(([tone, text]) => ({ tone, mark: 'dot', text }))

/* ---- A loop, and spanning tree ---- */
const ringPlan = (p: Record<string, unknown>): SystemPlan => ({
  nodes: [{ id: 'SW1', name: 'Switch 1', at: [430, 70], size: [170, 66], tone: 'mint' }, { id: 'SW2', name: 'Switch 2', at: [190, 230], size: [170, 66], tone: 'mint' }, { id: 'SW3', name: 'Switch 3', at: [670, 230], size: [170, 66], tone: 'mint' }, { id: 'PC1', name: 'Computer 1', at: [190, 370], size: [150, 60], tone: 'violet' }, { id: 'PC2', name: 'Computer 2', at: [670, 370], size: [150, 60], tone: 'violet' }],
  connections: [{ from: 'SW2', to: 'SW1', path: 'M190 197L190 70L345 70' }, ...(p.cut ? [] : [{ from: 'SW3', to: 'SW1', path: 'M670 197L670 70L515 70' }]), { from: 'SW2', to: 'SW3', tone: p.stp && !p.cut ? 'rose' as const : undefined }, { from: 'PC1', to: 'SW2' }, { from: 'PC2', to: 'SW3' }],
})
export function looping(stp: boolean, cut: boolean) {
  const ask: Moment = { text: 'Computer 1 looks for somebody. Its question is a broadcast: it is for everyone.', flows: ['violet PC1>SW2: who has?'], values: { PC1: 'asks' } }
  if (cut) return tell([
    ...(stp ? [{ text: 'The cable between switch 1 and switch 3 is broken. Switch 3 hears nothing more from the root on that side.', at: ['SW1', 'SW3'], values: { SW1: 'root', SW3: 'no way to the root' } }, { text: 'So it opens the port that was closed. With the rapid version of the protocol, this usually takes less than a second or two. The first version needed up to about 50 seconds.', flows: ['amber SW2>SW3: I know the root'], values: { SW3: 'port to 2 opens' } }] as Moment[] : [{ text: 'One cable of the ring is gone. What is left is a line, and a line has no loop.', at: ['SW1', 'SW2', 'SW3'] }] as Moment[]),
    ask, { text: 'Switch 2 sends it out of its other ports.', flows: ['violet SW2>SW1: who has?', 'violet SW2>SW3: who has?'] }, { text: 'It reaches computer 2, once. Everything works, and nobody had to come and repair anything.', flows: ['violet SW3>PC2: who has?'], values: { PC2: '1 copy' } }, { text: 'Computer 2 answers, straight back.', flows: ['mint PC2>SW3: I have it'] }, { text: 'The answer takes the only way there is.', flows: ['mint SW3>SW2: I have it'] }, { text: 'Computer 1 has its answer.', flows: ['mint SW2>PC1: I have it'], values: { PC1: 'has the answer' } },
  ])
  if (stp) return tell([
    { text: 'Before anything else, the switches talk to each other. Each one first claims to be the root.', flows: ['amber SW2>SW1: I am root', 'amber SW3>SW1: I am root'], values: { SW1: 'number 1', SW2: 'number 2', SW3: 'number 3' } },
    { text: 'The lowest number wins. Switch 1 is the root, and the others agree.', flows: ['amber SW1>SW2: no, I am', 'amber SW1>SW3: no, I am'], values: { SW1: 'root' } },
    { text: 'Switches 2 and 3 both reach the root directly. The cable between them is one too many, so switch 3 closes its end.', at: ['SW2', 'SW3'], values: { SW2: 'open', SW3: 'port to 2 closed' } },
    ask,
    { text: 'Switch 2 sends the question out of every other port, as before.', flows: ['violet SW2>SW1: who has?', 'violet SW2>xSW3: who has?'] },
    { text: 'At the closed port the copy ends. The other one goes on over the root.', flows: ['violet SW1>SW3: who has?'] },
    { text: 'Computer 2 gets the question once. The ring is there, and yet there is no loop.', flows: ['violet SW3>PC2: who has?'], values: { PC2: '1 copy' } },
    { text: 'The answer goes back the same way.', flows: ['mint PC2>SW3: I have it'] }, { text: 'Over switch 3, the root, and switch 2.', flows: ['mint SW3>SW1: I have it'] }, { text: 'One way between any two switches. That is what makes it a tree.', flows: ['mint SW1>SW2: I have it'] }, { text: 'Computer 1 has its answer.', flows: ['mint SW2>PC1: I have it'], values: { PC1: 'has the answer' } },
  ])
  return tell([
    ask,
    { text: 'Switch 2 does what every switch does with a broadcast: it sends it out of all other ports.', flows: ['violet SW2>SW1: who has?', 'violet SW2>SW3: who has?'], values: { SW2: '1 copy in' } },
    { text: 'Switches 1 and 3 do the same. Now there are two copies in the ring, one in each direction.', flows: ['violet SW1>SW3: who has?', 'violet SW3>SW1: who has?', 'violet SW3>PC2: who has?'], values: { PC2: '1 copy', SW1: '1 copy in', SW3: '1 copy in' } },
    { text: 'Both copies come back to switch 2. It does not recognise them. A frame carries no counter and no history.', flows: ['rose SW3>SW2: who has?', 'rose SW1>SW2: who has?', 'rose SW3>PC2: who has?'], values: { PC2: '2 copies', SW2: '3 copies in' } },
    { text: 'So it sends them on again, and also to computer 1, which asked the question.', flows: ['rose SW2>SW1: who has?', 'rose SW2>SW3: who has?', 'rose SW2>PC1: who has?'], values: { PC1: 'hears itself', SW2: 'busy' } },
    { text: 'It never ends. The next broadcast adds two more circles. Within a second the cables are full, and the switches do nothing else.', flows: ['rose SW1>SW3: who has?', 'rose SW3>SW1: who has?', 'rose SW3>PC2: who has?'], values: { SW1: 'full', SW2: 'full', SW3: 'full', PC2: 'flooded' } },
    { text: 'This is a broadcast storm. It stops only when somebody pulls a cable, or when the switches have a protocol against it.', at: ['SW1', 'SW2', 'SW3'], values: { PC1: 'offline', PC2: 'offline' } },
  ])
}
const spanningTree = define<SystemState>({
  id: 'spanning-tree', size: [860, 420], Scene: systemScene(ringPlan),
  look: 'Three switches, joined in a ring, and a computer on two of them. The ring is there on purpose: if one cable breaks, there is another way.',
  together: 'A switch sends a broadcast out of every other port. In a ring, the copy comes back and is sent again. Spanning tree lets the switches agree on one root, and closes just enough ports to leave one way between any two.',
  change: ['Switch spanning tree on and off, with the same cables.', 'Cut a cable of the ring, and see the closed port open.'],
  limits: 'The copies are drawn in step, one round after the other. Real switches need microseconds, so a storm grows far faster. Priorities, costs of links and the states of a port are left out here, and are in the lesson.',
  parameters: [{ key: 'stp', name: 'Spanning tree', type: 'switch', value: false }, { key: 'cut', name: 'Cut a cable of the ring', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => looping(p.stp as boolean, p.cut as boolean), pace: 2400 },
  legend: legend(['violet', 'Broadcast'], ['rose', 'Copy that comes back, or a closed link'], ['amber', 'Messages between switches'], ['mint', 'Answer']),
  components: [
    { id: 'SW1', name: 'Switch 1', purpose: 'Has the lowest number, and becomes the root.', how: 'The number is made of a priority that can be set, and the address of the switch.', security: 'An unknown switch with a lower number could take over this role. Ports for ordinary devices should refuse such messages.', term: 'stp', topic: 'vlans' },
    { id: 'SW2', name: 'Switch 2', purpose: 'Passes frames on for computer 1.', how: 'It floods what is for everyone, and what it does not know.', term: 'flooding', topic: 'routing-switching' },
    { id: 'SW3', name: 'Switch 3', purpose: 'Keeps one port closed while all is well.', how: 'A closed port still listens to the other switches. If the root can no longer be heard elsewhere, it opens.', fails: 'If it stops hearing the messages although the link works, it may open by mistake, and a loop appears.', term: 'stp', topic: 'vlans' },
    { id: 'PC1', name: 'Computer 1', purpose: 'Asks one harmless question.', how: 'ARP asks everyone on the network. Without such questions, nothing on it would work.', term: 'broadcast', topic: 'arp' },
    { id: 'PC2', name: 'Computer 2', purpose: 'Should hear the question once.', how: 'In a storm it has to look at every copy, which can keep it busy.', term: 'broadcast', topic: 'arp' },
  ],
  steps: [
    { title: 'One question', text: 'A computer asks everyone. The switch passes the question on, as it should.', frames: [0, 2] },
    { title: 'It comes back', text: 'In a ring, everything comes back, and is passed on again.', technical: 'Ethernet frames have no time-to-live field, so nothing removes them.', frames: [3, 6] },
    { title: 'An agreement', text: 'With spanning tree, the switches choose a root, and close what is left over.', technical: 'They exchange bridge protocol data units with root, cost and sender. The best offer wins on every port.', set: { stp: true }, frames: [0, 2] },
    { title: 'The same question again', text: 'One way, one copy.', set: { stp: true }, frames: [3, -1], offer: ['stp'] },
    { title: 'The spare cable', text: 'A cable breaks, and the closed port opens. This is what the ring was built for.', set: { stp: true, cut: true }, frames: [0, -1], offer: ['cut', 'stp'] },
  ],
})

/* ---- The life of a TCP connection ---- */
const tcpPlan: SystemPlan = { nodes: [{ id: 'client', name: 'Client', at: [120, 120], size: [190, 110], tone: 'violet' }, { id: 'server', name: 'Server', at: [740, 120], size: [190, 110], tone: 'cyan' }, { id: 'got', name: 'What has arrived', at: [430, 270], size: [420, 64], tone: 'mint' }], connections: [{ from: 'client', to: 'server' }, { from: 'client', to: 'got', path: 'M120 175L120 270L220 270' }] }
export type TcpLoss = 'none' | 'syn' | 'data' | 'ack'
export function connection(loss: TcpLoss) {
  const m: Moment[] = [{ text: 'Nothing has happened yet. The server waits on port 443.', at: ['client', 'server'], values: { client: 'CLOSED', server: 'LISTEN', got: 'nothing yet' } }]
  if (loss === 'syn') m.push({ text: 'The client asks for a connection, with its first number, 1000. This packet is lost.', flows: ['violet client>xserver: SYN 1000'], values: { client: 'SYN-SENT' } }, { text: 'No answer. The client can only wait. The first wait is about one second, and it doubles each time.', at: ['client'], values: { client: 'SYN-SENT, waits' } })
  m.push(
    { text: loss === 'syn' ? 'It sends the same request again.' : 'The client asks for a connection. It chooses a first number, here 1000. Real ones are random.', flows: ['violet client>server: SYN 1000'], values: { client: 'SYN-SENT', server: 'SYN-RECEIVED' } },
    { text: 'The server agrees. It confirms by naming the number it expects next, 1001, and sends its own first number, 5000.', flows: ['mint server>client: SYN 5000, ACK 1001'], values: { client: 'ESTABLISHED' } },
    { text: 'The client confirms 5001. Both sides now know that the other one can hear them.', flows: ['client>server: ACK 5001'], values: { server: 'ESTABLISHED' } },
    { text: 'The request, 200 bytes. They have the numbers 1001 to 1200.', flows: ['violet client>server: 1001, 200 bytes'] },
  )
  if (loss === 'ack') m.push({ text: 'The confirmation is lost. That does no harm here: the next message confirms everything before it.', flows: ['mint server>xclient: ACK 1201'] })
  m.push({ text: `The answer has 5,000 bytes, so it is cut into five segments. The first one also confirms the request.${loss === 'data' ? ' The client confirms it, and names what it expects next: 6001.' : ''}`, flows: ['server>client: 5001, ACK 1201', ...(loss === 'data' ? ['client>server: ACK 6001'] : [])], values: { got: '5001 to 6000' } })
  if (loss === 'data') m.push(
    { text: 'The second segment is lost. Neither side knows it yet.', flows: ['server>xclient: 6001'] },
    { text: 'The third one arrives. The client keeps it, and repeats what it is still waiting for: 6001.', flows: ['server>client: 7001', 'amber client>server: ACK 6001'], values: { got: '5001 to 6000, gap, 7001 to 8000' } },
    { text: 'The fourth and the fifth arrive, and each time the client says 6001 again.', flows: ['server>client: 8001 and 9001', 'amber client>server: ACK 6001, twice'], values: { got: '5001 to 6000, gap, 7001 to 10000' } },
    { text: 'The same confirmation three times over tells the server enough. It sends the missing segment at once, without waiting for the clock, and slows down for a while.', flows: ['rose server>client: 6001 again'], values: { got: '5001 to 10000, complete', server: 'ESTABLISHED, slower' } },
    { text: 'Now the client can confirm all of it in one go.', flows: ['client>server: ACK 10001'] },
  )
  else m.push({ text: 'The other four follow. The server does not wait for a confirmation after each one.', flows: ['server>client: 6001 to 9001'], values: { got: '5001 to 10000, complete' } }, { text: 'One number confirms everything before it.', flows: ['client>server: ACK 10001'] })
  m.push(
    { text: 'The client has nothing more to say. Its goodbye counts as one byte, number 1201.', flows: ['violet client>server: FIN 1201'], values: { client: 'FIN-WAIT-1', server: 'CLOSE-WAIT' } },
    { text: 'The server confirms. It could still send something. Each direction is closed on its own.', flows: ['mint server>client: ACK 1202'], values: { client: 'FIN-WAIT-2' } },
    { text: 'Now the server says goodbye too.', flows: ['mint server>client: FIN 10001'], values: { server: 'LAST-ACK', client: 'TIME-WAIT' } },
    { text: 'The client confirms, and the server forgets the connection.', flows: ['client>server: ACK 10002'], values: { server: 'CLOSED' } },
    { text: 'The client keeps the pair of ports reserved for a while, in case its last message was lost, or an old packet turns up late.', at: ['client'], values: { client: 'TIME-WAIT, then CLOSED' } },
  )
  return tell(m)
}
const tcpConnection = define<SystemState>({
  id: 'tcp-connection', size: [860, 330], Scene: systemScene(tcpPlan),
  look: 'Two programs, and one connection from its first message to its last. In each box you see the state that the side is in.',
  together: 'Every byte has a number. The receiver always says which number it expects next. From this one rule both sides can tell what has arrived, what is missing, and when all is said.',
  change: ['Lose a segment of the answer, and count the confirmations that repeat themselves.', 'Lose a confirmation. Nothing has to be repaired.', 'Lose the first request, and compare the wait.'],
  limits: 'Small starting numbers, and round segments of 1,000 bytes. Real ones are random and up to 1,460 bytes on Ethernet. Real receivers often confirm every second segment, and say exactly which parts they have (selective acknowledgement).',
  parameters: [{ key: 'loss', name: 'Lose', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['data', 'A segment of the answer'], ['ack', 'A confirmation'], ['syn', 'The first request']] }],
  model: { kind: 'frames', frames: (p) => connection(p.loss as TcpLoss), pace: 2700 },
  legend: legend(['violet', 'From the client'], ['cyan', 'Data and confirmations'], ['mint', 'Agreement of the server'], ['amber', 'A confirmation that repeats itself'], ['rose', 'Lost, or sent again']),
  components: [
    { id: 'client', name: 'Client', purpose: 'Opens the connection, and here also closes it first.', how: 'It keeps two numbers: the next one it will send, and the next one it expects.', fails: 'If it closes thousands of connections in a short time, all of its ports can be stuck in TIME-WAIT.', term: 'sequence-number', topic: 'tcp-udp', now: (s: SystemState) => `State: ${s.values.client}` },
    { id: 'server', name: 'Server', purpose: 'Waits, answers, and keeps a copy of everything until it is confirmed.', how: 'It sends several segments ahead. How many depends on what the client can take, and on how full the network seems.', fails: 'If a program forgets to close, connections pile up in CLOSE-WAIT.', security: 'A flood of first requests fills its list of half-open connections. Servers can put what they need to remember into their own first number instead.', term: 'retransmission', topic: 'tcp-udp', now: (s: SystemState) => `State: ${s.values.server}` },
    { id: 'got', name: 'What has arrived', purpose: 'Shows the bytes that the client holds.', how: 'The program behind it only gets what is complete from the front. Everything after a gap has to wait.', term: 'head-of-line', topic: 'tcp-udp' },
  ],
  steps: [
    { title: 'Three messages', text: 'Both sides tell each other their first number, and confirm it.', frames: [0, 3] },
    { title: 'Question and answer', text: 'The data are numbered byte by byte.', technical: 'The sequence number is that of the first byte in a segment. The acknowledgement number is the next one expected.', frames: [4, 7] },
    { title: 'A hole in the middle', text: 'A segment is missing, and the client repeats itself until the server understands.', technical: 'Three duplicate acknowledgements trigger a fast retransmit, before the retransmission timer runs out.', set: { loss: 'data' }, frames: [5, 9], offer: ['loss'] },
    { title: 'A lost confirmation', text: 'The next number covers it.', set: { loss: 'ack' }, frames: [4, 6] },
    { title: 'Goodbye, twice', text: 'Each direction is closed by itself. Then the client waits a while before it forgets.', technical: 'TIME-WAIT lasts twice the maximum segment lifetime. Linux uses 60 seconds.', frames: [-5, -1], offer: ['loss'] },
  ],
})

/* ---- Asking for a name ---- */
const dnsPlan: SystemPlan = {
  groups: [{ name: 'Yours', box: [12, 20, 200, 340] }, { name: 'Asks on your behalf', box: [230, 20, 210, 340] }, { name: 'Responsible for a part of the tree', box: [458, 20, 390, 340] }],
  nodes: [{ id: 'app', name: 'Browser', at: [112, 100], size: [150, 66], tone: 'violet' }, { id: 'os', name: 'Computer', at: [112, 280], size: [150, 66], tone: 'violet' }, { id: 'resolver', name: 'Resolver', at: [335, 280], size: [160, 66], tone: 'amber' }, { id: 'root', name: 'Root server', note: '.', at: [735, 100], size: [180, 66], tone: 'cyan' }, { id: 'tld', name: 'Server for .com', note: 'com.', at: [735, 190], size: [180, 66], tone: 'cyan' }, { id: 'auth', name: 'Server for the name', note: 'example.com.', at: [735, 280], size: [180, 66], tone: 'cyan' }],
  connections: [{ from: 'app', to: 'os' }, { from: 'os', to: 'resolver' }, { from: 'resolver', to: 'root', path: 'M335 247L335 100L645 100' }, { from: 'resolver', to: 'tld', path: 'M375 247L375 190L645 190' }, { from: 'resolver', to: 'auth' }],
}
export type Known = 'none' | 'tld' | 'answer'
export function lookup(known: Known, exists: boolean) {
  const name = exists ? 'www.example.com' : 'wwww.example.com', m: Moment[] = [
    { text: `The browser needs an address for ${name}. It looks into its own memory first, and asks the computer.`, flows: ['violet app>os: address?'], values: { app: 'needs an address', resolver: known === 'none' ? 'empty memory' : known === 'tld' ? 'knows .com' : 'knows the answer' } },
    { text: 'The computer looks into its memory and into its list of fixed names. Then it asks the resolver, once, and wants a complete answer. This is a recursive question.', flows: ['violet os>resolver: address?'], values: { os: 'asks' } },
  ]
  if (known === 'answer') m.push({ text: 'Somebody has asked before, and the answer is still valid. The resolver needs nobody else. This is by far the commonest case.', at: ['resolver'], values: { resolver: 'has it' } })
  else {
    if (known === 'none') m.push({ text: 'The resolver knows nothing yet, except the addresses of the root servers. It asks one of them.', flows: ['amber resolver>root: address?'] }, { text: 'The root server does not know the name. It only knows who is responsible for .com, and says so. The resolver may remember this for two days.', flows: ['mint root>resolver: ask .com'], values: { resolver: 'knows .com' } })
    else m.push({ text: 'The resolver remembers who is responsible for .com. It leaves out the root, as it nearly always does.', at: ['resolver'], values: { resolver: 'knows .com' } })
    m.push({ text: 'It asks a server for .com.', flows: ['amber resolver>tld: address?'] }, { text: 'That one knows which servers the owner of example.com has named, and refers to them.', flows: ['mint tld>resolver: ask example.com'], values: { resolver: 'knows example.com' } }, { text: 'It asks the server that is responsible for the name itself.', flows: ['amber resolver>auth: address?'] },
      exists ? { text: 'This one knows. The answer comes with a time to live: 300 seconds, for example. That long, everybody may remember it.', flows: ['mint auth>resolver: 192.0.2.10'], values: { resolver: 'has it, 300 s' } } : { text: 'This one knows its names, and this is not one of them. It says for certain: no such name. That is an answer too, and may be remembered.', flows: ['rose auth>resolver: no such name'], values: { resolver: 'knows: none' } })
  }
  m.push({ text: exists || known === 'answer' ? 'The computer gets one complete answer, and has seen nothing of the detour.' : 'The computer hears the bad news.', flows: [exists || known === 'answer' ? 'mint resolver>os: 192.0.2.10' : 'rose resolver>os: no such name'], values: { os: exists || known === 'answer' ? 'remembers it' : 'no address' } },
    { text: exists || known === 'answer' ? 'Now the browser can connect. The next click will not need any of this.' : 'The browser shows that the server cannot be found. The network is fine, and the name is wrong.', flows: [exists || known === 'answer' ? 'mint os>app: 192.0.2.10' : 'rose os>app: no such name'], values: { app: exists || known === 'answer' ? 'can connect' : 'shows an error' } })
  return tell(m)
}
const dnsLookup = define<SystemState>({
  id: 'dns-lookup', size: [860, 376], Scene: systemScene(dnsPlan),
  look: 'A browser on the left, a resolver in the middle, and three of the many servers that together know every name.',
  together: 'Nobody has the whole list. Each server knows its own part, and who is responsible for the next. The resolver walks down this tree for you, from right to left in the name, and remembers what it learns.',
  change: ['Let the resolver know more or less at the beginning.', 'Ask for a name with a typing mistake.'],
  limits: 'One server stands for each level. In reality there are several, and the thirteen root addresses are answered by well over a thousand machines around the world. Signatures (DNSSEC) and encrypted questions are left out. The address is one that is kept for examples.',
  parameters: [{ key: 'known', name: 'The resolver already knows', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['tld', 'The servers for .com'], ['answer', 'The answer']] }, { key: 'exists', name: 'The name exists', type: 'switch', value: true, when: (p) => p.known !== 'answer' }],
  model: { kind: 'frames', frames: (p) => lookup(p.known as Known, p.known === 'answer' || (p.exists as boolean)), pace: 2600 },
  legend: legend(['violet', 'Your question'], ['amber', 'Questions of the resolver'], ['mint', 'Answers and referrals'], ['rose', 'The name does not exist']),
  components: [
    { id: 'app', name: 'Browser', purpose: 'Needs an address before it can connect.', how: 'It keeps answers for a short time itself. Many browsers can also ask a resolver of their own choice, over HTTPS.', term: 'dns', topic: 'dns' },
    { id: 'os', name: 'Computer', purpose: 'Asks on behalf of all programs.', how: 'It knows the address of a resolver, usually from the router, by DHCP.', security: 'Whoever can change this setting decides where all names lead.', term: 'cache', topic: 'dns' },
    { id: 'resolver', name: 'Resolver', purpose: 'Does the walking, and remembers.', how: 'Usually it belongs to the provider, a company or a public service. It serves many people, so most questions are already answered.', fails: 'When it does not answer, “the internet is gone”, although every line works.', security: 'It sees every name that its users ask for. And whoever could make it remember a false answer would mislead all of them. Random numbers in the question, and signatures, make that hard.', term: 'resolver', topic: 'dns' },
    { id: 'root', name: 'Root server', purpose: 'Knows who is responsible for each ending.', how: 'Twelve organisations run it under thirteen names, from many places at once by anycast.', term: 'anycast', topic: 'dns' },
    { id: 'tld', name: 'Server for .com', purpose: 'Knows who is responsible for each name that ends in .com.', how: 'A registry runs it. You change your entry through a registrar.', topic: 'dns' },
    { id: 'auth', name: 'Server for the name', purpose: 'Knows the answers for example.com itself.', how: 'The owner decides what is written there: addresses, mail servers, and how long an answer may be kept.', security: 'Whoever gets into this account can send all visitors elsewhere. It deserves a second factor.', term: 'authoritative-server', topic: 'dns' },
  ],
  steps: [
    { title: 'One question', text: 'The browser and the computer ask one server, and expect a finished answer.', technical: 'A recursive query, with the flag “recursion desired” set.', frames: [0, 1] },
    { title: 'From the root', text: 'The resolver asks from the top down. Each server refers it to the next.', technical: 'Iterative queries. Each referral holds NS records, usually with the addresses of those servers (glue).', frames: [2, 7] },
    { title: 'Back to you', text: 'The answer goes back, and everybody on the way remembers it.', frames: [8, 9] },
    { title: 'The usual case', text: 'Somebody asked before. Two messages, and nobody else is disturbed.', set: { known: 'answer' }, frames: [0, -1], offer: ['known'] },
    { title: 'A name that does not exist', text: 'This is a clear answer, and no failure of the network.', technical: 'NXDOMAIN, kept for the time that the SOA record of the zone allows.', set: { exists: false }, frames: [6, -1], offer: ['exists', 'known'] },
  ],
})

/* ---- TLS, with a listener ---- */
const tlsPlan: SystemPlan = { nodes: [{ id: 'browser', name: 'Browser', at: [120, 110], size: [190, 90], tone: 'violet' }, { id: 'ear', name: 'Somebody on the way', at: [430, 110], size: [190, 90], tone: 'rose' }, { id: 'server', name: 'Server', at: [740, 110], size: [190, 90], tone: 'cyan' }, { id: 'store', name: 'Known authorities', at: [120, 280], size: [190, 66], tone: 'amber' }, { id: 'key', name: 'Private key', at: [740, 280], size: [190, 66], tone: 'amber' }], connections: [{ from: 'browser', to: 'ear' }, { from: 'ear', to: 'server' }, { from: 'browser', to: 'store' }, { from: 'server', to: 'key' }] }
export function handshaking(middle: 'listens' | 'pretends') {
  const { A, B, secret } = tls({ cert: 'good', a: 6, b: 15, version: '1.3' }), own = tls({ cert: 'good', a: 6, b: 9, version: '1.3' })
  const hello: Moment[] = [
    { text: 'The browser chooses a secret number, 6, and works out a public one from it: 2 to the power of 6, divided by 467, remainder 64.', at: ['browser'], values: { browser: `secret 6, public ${A}`, ear: middle === 'listens' ? 'listens' : 'pretends' } },
    { text: 'It says hello: which methods it knows, whom it wants to reach, and its public number. Everybody can read this.', flows: [`violet browser>ear: hello, ${A}`], values: { ear: `knows ${A}` } },
  ]
  if (middle === 'listens') return tell([...hello,
    { text: 'The message passes on, unchanged.', flows: [`violet ear>server: hello, ${A}`] },
    { text: `The server chooses 15, and works out its own public number, ${B}. From ${A} and 15 it already gets the shared secret.`, at: ['server'], values: { server: `secret 15, public ${B}` } },
    { text: 'It answers with the chosen method and its public number.', flows: [`server>ear: hello, ${B}`], values: { ear: `knows ${A} and ${B}` } },
    { text: `The browser takes ${B} to the power of 6, and gets the same secret: ${secret}. The listener has both public numbers, and cannot work it out. With real sizes, nobody can.`, flows: [`ear>browser: hello, ${B}`], values: { browser: `shared: ${secret}`, server: `shared: ${secret}`, ear: 'cannot follow' } },
    { text: 'From here on, all is encrypted. The server signs the whole conversation so far with its private key. The key itself never leaves it.', flows: ['amber key>server: signature'] },
    { text: 'It sends its certificate, the signature, and a check over all messages.', flows: ['mint server>ear: encrypted'], values: { ear: 'sees noise' } },
    { text: 'The browser unpacks it.', flows: ['mint ear>browser: encrypted'] },
    { text: 'Is the certificate for this name, is it valid today, and does it lead to an authority that I know? Does the signature fit? Yes.', flows: ['amber browser>store: known?'], values: { browser: 'satisfied' } },
    { text: 'The browser confirms, and sends its first request in the same breath. One round trip was enough.', flows: ['mint browser>ear: encrypted request'] },
    { text: 'What the listener knows in the end: who talked to whom, when, and how much. The name was in the first hello, unless both sides support hiding it.', flows: ['mint ear>server: encrypted request'], values: { ear: 'knows only the outside' } },
  ])
  return tell([...hello,
    { text: 'This time, the one in the middle does not pass it on. It answers itself, as if it were the server, with a number of its own.', at: ['ear'], values: { ear: `secret 9, public ${own.B}` } },
    { text: 'The browser cannot tell the difference yet. A shared secret exists, and it is shared with a stranger.', flows: [`rose ear>browser: hello, ${own.B}`], values: { browser: `shared: ${own.secret}` } },
    { text: 'Now the stranger has to prove its name. It can show the real certificate, because that is public. But it has to sign this conversation, and it does not have the private key.', flows: ['rose ear>browser: certificate'], values: { ear: 'cannot sign' } },
    { text: 'It could make a certificate of its own. Then no authority vouches for it.', flows: ['amber browser>store: known?'], values: { browser: 'does not fit' } },
    { text: 'The browser breaks off and shows a warning. This warning is the moment when TLS has protected you. Clicking it away undoes it.', flows: ['rose browser>ear: alert, closed'], values: { browser: 'warns you', server: 'heard nothing' } },
  ])
}
const example = tls({ cert: 'good', a: 6, b: 15, version: '1.3' })
const tlsHandshake = define<SystemState>({
  id: 'tls-handshake', size: [860, 340], Scene: systemScene(tlsPlan),
  look: 'A browser, a server, and somebody between them who can read and change every packet. The authorities that the browser trusts, and the private key of the server, are drawn below.',
  together: 'Two problems are solved at once. An exchange of public numbers gives both sides a secret that a listener cannot work out. And a signature proves that the other side is the one whose name is in the certificate.',
  change: ['Let the one in the middle only listen.', 'Let it pretend to be the server, and see where it fails.'],
  limits: 'The numbers are tiny, so that you can follow them: a prime of 467, where real ones have at least 2,048 bits, or elliptic curves are used. Names, certificate and keys are invented. Real handshakes derive several keys, and check whether a certificate was withdrawn.',
  parameters: [{ key: 'middle', name: 'The one in the middle', type: 'choice', value: 'listens', options: [['listens', 'Only listens'], ['pretends', 'Pretends to be the server']] }],
  model: { kind: 'frames', frames: (p) => handshaking(p.middle as 'listens'), pace: 3000 },
  legend: legend(['violet', 'Readable by everyone'], ['mint', 'Encrypted'], ['amber', 'Signature and trust'], ['rose', 'Forged']),
  components: [
    { id: 'browser', name: 'Browser', purpose: 'Wants to talk to one certain server.', how: 'It throws its secret number away after the connection. Whoever steals a key later cannot read what was recorded.', term: 'forward-secrecy', topic: 'tls' },
    { id: 'ear', name: 'Somebody on the way', purpose: 'Stands for everyone between you and the server.', how: 'It could be the Wi-Fi of a café, a provider or a router that somebody took over.', security: 'It always sees addresses, times and amounts. Encryption does not hide those.', topic: 'network-defence' },
    { id: 'server', name: 'Server', purpose: 'Has to prove its name.', how: 'It signs the messages exchanged so far, so an old signature is of no use to anybody.', term: 'digital-signature', topic: 'tls' },
    { id: 'store', name: 'Known authorities', purpose: 'A list of authorities that the browser or the system trusts.', how: 'A chain of signatures must lead from the certificate of the server to one of them.', fails: 'If a company or a virus adds an authority of its own, the holder of it can pretend to be any site.', term: 'certificate-authority', topic: 'tls' },
    { id: 'key', name: 'Private key', purpose: 'The one thing that only the real server has.', how: 'It never travels. The server only shows that it can use it.', security: 'It belongs into a file that few programs may read, or into a chip that does not give it out.', term: 'digital-signature', topic: 'cryptography-basics' },
  ],
  steps: [
    { title: 'Numbers for everyone', text: 'Both sides exchange numbers that anybody may see.', technical: 'Client hello and server hello, each with a key share.', frames: [0, 4] },
    { title: 'A secret from public numbers', text: 'Both get the same result. The listener does not.', technical: `Diffie-Hellman: ${example.B} to the power of 6 equals ${example.A} to the power of 15, modulo 467.`, frames: [5, 5] },
    { title: 'Who are you?', text: 'The server signs the conversation. The browser checks name, date, chain and signature.', frames: [6, 9] },
    { title: 'Talk', text: 'One round trip, and the first request is on its way.', frames: [10, 11] },
    { title: 'An impostor', text: 'Somebody else can agree on a secret too. The proof of the name is what it cannot give.', set: { middle: 'pretends' }, frames: [2, -1], offer: ['middle'] },
  ],
})

/* ---- Behind a web address ---- */
const sitePlan: SystemPlan = {
  groups: [{ name: 'Near you', box: [12, 16, 400, 170] }, { name: 'Data centre', box: [12, 204, 836, 196] }],
  nodes: [{ id: 'browser', name: 'Browser', at: [96, 106], size: [140, 64], tone: 'violet' }, { id: 'edge', name: 'Content network', at: [316, 106], size: [160, 64], tone: 'cyan' }, { id: 'balancer', name: 'Load balancer', at: [96, 300], size: [140, 64], tone: 'cyan' }, { id: 'app1', name: 'Program 1', at: [316, 266], size: [150, 58], tone: 'mint' }, { id: 'app2', name: 'Program 2', at: [316, 350], size: [150, 58], tone: 'mint' }, { id: 'memory', name: 'Cache', at: [546, 266], size: [150, 58], tone: 'amber' }, { id: 'db', name: 'Database', at: [760, 350], size: [140, 58], tone: 'amber' }],
  connections: [{ from: 'browser', to: 'edge' }, { from: 'edge', to: 'balancer', path: 'M316 138L316 195L146 195L146 268' }, { from: 'balancer', to: 'app1', path: 'M166 290L241 290' }, { from: 'balancer', to: 'app2', path: 'M166 326L241 326' }, { from: 'app1', to: 'memory' }, { from: 'app2', to: 'memory', path: 'M391 340L470 340L470 280' }, { from: 'app1', to: 'db', path: 'M391 252L440 252L440 226L760 226L760 321' }, { from: 'app2', to: 'db', path: 'M391 362L690 362' }],
}
export type Wanted = 'picture' | 'page' | 'busy'
export type Broken = 'none' | 'app' | 'db'
export function visiting(what: Wanted, broken: Broken) {
  let ms = 0
  const at = (add: number) => { ms += add; return `${ms} ms so far, as an example` }
  const m: Moment[] = [{ text: what === 'picture' ? 'The page needs a picture. The browser asks the nearest server of the content network. Name, connection and encryption are already done.' : 'You ask for your own page, with your orders on it. The browser sends your cookie along.', flows: [`violet browser>edge: ${what === 'picture' ? 'picture' : 'my page'}`], note: at(10) }]
  if (what === 'picture') return tell([...m, { text: 'The picture is the same for everyone, and a copy is here. The data centre never hears of it.', at: ['edge'], values: { edge: 'has a copy' }, note: at(1) }, { text: 'Most of what makes up a page arrives like this. The servers of the site stay free for the rest.', flows: ['mint edge>browser: picture'], values: { browser: 'shows it' }, note: at(10) }])
  m.push({ text: 'A personal page must not be stored for others. The content network passes the request on, over connections that are always open.', flows: ['violet edge>balancer: my page'], values: { edge: 'passes it on' }, note: at(40) })
  if (broken === 'app') m.push({ text: 'Program 1 has stopped answering its health check. The balancer has crossed it off the list.', at: ['balancer', 'app1'], off: ['app1'], values: { balancer: 'uses number 2' }, note: at(0) })
  const app = broken === 'app' ? 'app2' : 'app1'
  m.push({ text: 'The balancer chooses a server that is well and not too busy.', flows: [`balancer>${app}: my page`], note: at(1) }, { text: 'The program recognises you by the cookie. Then it collects what belongs on the page. First it looks into a fast store in memory.', flows: [`amber ${app}>memory: orders?`], note: at(1) })
  if (what === 'busy') m.push({ text: 'You have been here a minute ago, so the orders are still there.', flows: [`mint memory>${app}: orders`], values: { memory: 'has them' }, note: at(1) })
  else {
    m.push({ text: 'Not there. So it has to ask the database.', flows: [`rose memory>${app}: no`], note: at(1) })
    if (broken === 'db') return tell([...m, { text: 'The database does not answer. The program waits for a moment, and gives up.', flows: [`amber ${app}>xdb: orders?`], off: ['db'], note: at(2000) }, { text: 'It answers with 503: try again later. A good site shows what it can without the database, and says what is missing.', flows: [`rose ${app}>balancer: 503`], values: { [app]: 'cannot go on' }, note: at(1) }, { text: 'The web servers, the balancer and the content network all work. The visitor sees an error all the same.', flows: ['rose balancer>edge: 503'], note: at(40) }, { text: 'Every part that all requests need is a place where everything can fail at once. That is why databases have copies on other machines.', flows: ['rose edge>browser: 503'], values: { browser: 'shows an error' }, note: at(10) }])
    m.push({ text: 'The database looks into its index, and finds your orders among millions.', flows: [`amber ${app}>db: orders?`], note: at(4) }, { text: 'The program keeps a copy in memory for the next time.', flows: [`mint db>${app}: orders`, `mint ${app}>memory: store`], values: { memory: 'has them now' }, note: at(1) })
  }
  m.push({ text: 'It builds the page, and sends it back the way it came.', flows: [`mint ${app}>balancer: page`], values: { [app]: 'builds the page' }, note: at(15) }, { text: 'Over the balancer and the content network.', flows: ['mint balancer>edge: page'], note: at(40) }, { text: 'The browser reads the page, and finds twenty more files that it needs. Most of them come from the content network.', flows: ['mint edge>browser: page'], values: { browser: 'draws the page' }, note: at(10) })
  return tell(m)
}
const websiteRequest = define<SystemState>({
  id: 'website-request', size: [860, 440], Scene: systemScene(sitePlan, [22, 428]),
  look: 'A browser, a server of a content network near you, and the data centre of a site: a balancer, two copies of the program, a fast store and a database.',
  together: 'Every part takes work away from the one behind it. The content network answers what is the same for everybody. The balancer spreads the rest. The fast store saves questions to the database, which is the hardest part to multiply.',
  change: ['Compare a picture with a page of your own.', 'Stop a program, and then the database. Only one of them is noticed.'],
  limits: 'The times are examples, and not measurements of any site. Name lookup, connection and encryption happen before the first step. Real sites have more parts, such as queues, search and storage for files, and usually a second data centre.',
  parameters: [{ key: 'what', name: 'You ask for', type: 'choice', value: 'page', options: [['picture', 'A picture'], ['page', 'Your page, first time'], ['busy', 'Your page, again']] }, { key: 'broken', name: 'What fails', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['app', 'Program 1'], ['db', 'The database']], when: (p) => p.what === 'page' }],
  model: { kind: 'frames', frames: (p) => visiting(p.what as Wanted, p.what === 'page' ? (p.broken as Broken) : 'none'), pace: 2600 },
  legend: legend(['violet', 'Request'], ['cyan', 'Passed on inside'], ['amber', 'Questions about data'], ['mint', 'Answers'], ['rose', 'Failure, or “not here”']),
  components: [
    { id: 'browser', name: 'Browser', purpose: 'Asks, and puts the page together.', how: 'It opens few connections and sends many requests over them.', term: 'http', topic: 'http-https' },
    { id: 'edge', name: 'Content network', purpose: 'Answers near you, and stands in front of the site.', how: 'It keeps copies of everything that is the same for all visitors, for as long as the site allows.', security: 'It absorbs floods of requests. The site must accept connections only from it, or attackers go round it.', term: 'edge-server', topic: 'cdn' },
    { id: 'balancer', name: 'Load balancer', purpose: 'Shares the requests, and leaves out what is broken.', how: 'It asks every server again and again whether it is well.', fails: 'It is needed for everything, so there are always two.', term: 'load-balancer', topic: 'web-infrastructure' },
    { id: 'app1', name: 'Program 1', purpose: 'Builds the pages.', how: 'It remembers nothing between two requests, so any copy can do the next one.', term: 'reverse-proxy', topic: 'web-infrastructure' },
    { id: 'app2', name: 'Program 2', purpose: 'The same program once more.', how: 'More copies can be started when it gets busy, and stopped at night.', topic: 'web-infrastructure' },
    { id: 'memory', name: 'Cache', purpose: 'Keeps answers that are asked for often.', how: 'It lies in RAM, and may lose everything at any time. Nothing is stored only here.', fails: 'Old values stay until they expire. Choosing when to throw them away is a hard question.', term: 'cache', topic: 'servers' },
    { id: 'db', name: 'Database', purpose: 'Keeps what must not be lost.', how: 'It writes every change to a journal first. Copies on other machines take over if it fails.', security: 'It never faces the internet. Only the programs may ask it.', term: 'replication', topic: 'servers' },
  ],
  steps: [
    { title: 'Near you', text: 'A request first meets the content network. What is the same for everybody ends there.', set: { what: 'picture' }, frames: [0, -1] },
    { title: 'Your own page', text: 'A personal page has to be built, and that is work for the data centre.', frames: [0, 4] },
    { title: 'The data', text: 'The program asks the fast store, and then the database.', frames: [5, 7] },
    { title: 'Back again', text: 'The page goes back, and the browser asks for the rest.', frames: [8, -1], offer: ['what'] },
    { title: 'One program stops', text: 'Nobody notices.', set: { broken: 'app' }, frames: [1, 4] },
    { title: 'The database stops', text: 'Everybody notices.', set: { broken: 'db' }, frames: [4, -1], offer: ['broken', 'what'] },
  ],
})

/* ---- Who announces what to whom ---- */
const spots: Record<number, [number, number]> = { 64500: [270, 70], 64501: [590, 70], 64503: [430, 170], 64502: [130, 170], 64504: [730, 170], 64505: [130, 300], 64506: [730, 300] }
const asPlan = (p: Record<string, unknown>): SystemPlan => ({
  nodes: nets.map((n) => ({ id: `as${n.id}`, name: n.name, note: String(n.id), at: spots[n.id], size: [140, 62] as [number, number], tone: n.id === OWNER ? 'mint' as const : n.id === READER ? 'violet' as const : n.id === WRONG ? 'amber' as const : 'cyan' as const })),
  connections: [{ from: 'as64500', to: 'as64501' }, { from: 'as64502', to: 'as64500', turn: 'v' }, { from: 'as64503', to: 'as64500', path: 'M400 139L400 85L340 85' }, { from: 'as64503', to: 'as64501', path: 'M460 139L460 85L520 85' }, { from: 'as64504', to: 'as64501', turn: 'v' }, { from: 'as64505', to: 'as64502' }, { from: 'as64506', to: 'as64504' }, ...(p.peering ? [{ from: 'as64502', to: 'as64504', path: 'M200 185L250 185L250 235L610 235L610 185L660 185' }] : [])],
})
export function announcing(s: Pick<BgpSetup, 'peering' | 'check'> & { mistake: 'none' | 'leak' | 'part' }) {
  const setup: BgpSetup = { peering: s.peering, leak: s.mistake === 'leak', hijack: s.mistake === 'part' ? 'part' : 'none', check: s.check, filter: false }, r = announce(setup), name = (id: number) => nets.find((n) => n.id === id)!.name
  const m: Moment[] = [{ text: `Shop owns the prefix ${PREFIX}. It tells its provider: this can be reached through me.`, at: ['as64505'], values: { as64505: 'the owner' } }]
  const wave = (prefix: string, origin: number, tone: string) => {
    for (let far = 1; far < 7; far++) {
      const now = nets.filter((n) => { const x = r.learnt[n.id][prefix]; return x && x.via !== 'own' && x.path.length === far && x.path[far - 1] === origin })
      if (!now.length) continue
      m.push({ text: now.map((n) => { const x = r.learnt[n.id][prefix]; return `${n.name} hears it from its ${x.via} ${name(x.from!)}${x.path.length > 1 ? `, and notes the path ${x.path.join(' ')}` : ''}.` }).join(' '), flows: now.map((n) => `${tone} as${r.learnt[n.id][prefix].from}>as${n.id}: ${r.learnt[n.id][prefix].path.length > 1 ? 'path of ' + r.learnt[n.id][prefix].path.length : 'mine'}`), values: Object.fromEntries(now.map((n) => [`as${n.id}`, prefix === PART ? 'a more precise way' : `${far} away`])) })
    }
  }
  wave(PREFIX, OWNER, 'amber')
  if (s.mistake === 'part') {
    m.push({ text: `Now Small announces ${PART}, a part of the shop’s range. It is not its own.`, at: ['as64503'], values: { as64503: 'claims a part' } })
    if (Object.values(r.learnt).some((x) => x[PART]?.via && x[PART].via !== 'own')) wave(PART, WRONG, 'rose')
    else m.push({ text: 'North and South compare the origin with the signed statement of the shop. It says 64505, and not 64503. They refuse, and nobody else ever hears of it.', flows: ['rose as64503>xas64500: a part', 'rose as64503>xas64501: a part'], values: { as64500: 'refuses', as64501: 'refuses' } })
  }
  if (s.mistake === 'leak') m.push({ text: 'Small has passed on to South what it heard from North. For South, Small is a customer, and routes from customers come first.', flows: ['rose as64503>as64501: I can take you'], values: { as64503: 'should not carry this', as64501: 'prefers Small' } })
  const { way, end } = r.home
  m.push({ text: 'Now a packet from Home to the shop. Every network looks into its own table.', at: ['as64506'], values: { as64506: 'sends a packet' } })
  for (let i = 1; i < way.length; i++) { const from = way[i - 1], x = r.learnt[from][PART] ?? r.learnt[from][PREFIX]; m.push({ text: `${name(from)} sends it to ${name(way[i])}, its ${x.via}.`, flows: [`${end === 'wrong' ? 'rose' : 'mint'} as${from}>as${way[i]}: packet`] }) }
  m.push(end === 'owner' ? { text: way.includes(WRONG) ? 'It arrives, after a detour through a small network that was never meant to carry it. Everything gets slow, and Small pays for it.' : s.peering ? 'It arrives, over four networks. The direct exchange saved the way over both large ones.' : 'It arrives. No plan of the whole way exists anywhere. Each network knew only the next step.', at: way.map((n) => `as${n}`), values: { as64505: 'has the packet' } } : { text: 'It ends in the wrong network. The most precise prefix wins, whatever the paths look like. With HTTPS the visitor at least gets a warning.', at: ['as64503'], values: { as64503: 'gets the packet' } })
  return tell(m)
}
const bgpPaths = define<SystemState>({
  id: 'bgp-paths', size: [860, 350], Scene: systemScene(asPlan),
  look: 'Seven invented networks. The upper ones are large, and are paid by the lower ones for the way to everybody else. Shop, at the lower left, owns some addresses. Home, at the lower right, wants to reach them.',
  together: 'First an announcement spreads from network to network, and each one adds its number. Then packets flow the other way. Every network prefers customers, who pay, to peers, who cost nothing, and to providers, who want money.',
  change: ['Let Coast and Valley exchange their traffic directly.', 'Let Small make one of two mistakes.', 'Let the large networks check who may announce what.'],
  limits: 'Real networks have several links to each other, dozens of further rules, and need minutes to settle. The numbers and the prefix are kept for documentation, and none of these networks exists.',
  parameters: [{ key: 'peering', name: 'Coast and Valley exchange traffic', type: 'switch', value: false }, { key: 'mistake', name: 'Small makes a mistake', type: 'choice', value: 'none', options: [['none', 'No'], ['leak', 'It passes on too much'], ['part', 'It claims a part of Shop’s range']] }, { key: 'check', name: 'North and South check origins', type: 'switch', value: false, when: (p) => p.mistake !== 'none' }],
  model: { kind: 'frames', frames: (p) => announcing({ peering: p.peering as boolean, mistake: p.mistake as 'none', check: p.check ? 'large' : 'nobody' }), pace: 2600 },
  legend: legend(['amber', 'Announcement: this can be reached through me'], ['mint', 'A packet on its way'], ['rose', 'What should not happen']),
  components: nets.map((n) => ({
    id: `as${n.id}`, name: `${n.name}, AS ${n.id}`, purpose: n.about,
    how: n.id === OWNER ? 'It has signed a statement about who may announce its addresses, and up to which length.' : n.id === READER ? 'It has one provider, so it needs no list of the whole internet. A default route is enough.' : n.id === WRONG ? 'It may tell its providers about itself and its own customers, and about nobody else.' : n.id === 64500 || n.id === 64501 ? 'It passes on to its customers everything it knows. To the other large network it tells only what its customers have.' : 'It tells its provider about its customers, and its customers about everything.',
    term: n.id === WRONG ? 'rpki' : n.id === 64500 ? 'peering' : n.id === 64502 ? 'transit' : 'autonomous-system', topic: 'bgp-routing',
    ...(n.id === WRONG ? { security: 'Such mistakes happen every year. Providers limit the harm by a list of what each customer may announce.' } : {}),
  })),
  steps: [
    { title: 'I am here', text: 'The owner says which addresses it has. The news travels from neighbour to neighbour.', technical: 'Each network adds its own number to the AS path. A network that finds itself in the path refuses the route, which prevents loops.', frames: [0, 2] },
    { title: 'Round the world', text: 'Soon all have heard it, each from one neighbour.', frames: [3, 5] },
    { title: 'The way back', text: 'A packet goes against the direction of the announcement.', frames: [6, -1] },
    { title: 'A shorter way', text: 'Two providers exchange their traffic directly. The way gets shorter, and costs neither of them anything.', set: { peering: true }, frames: [2, -1], offer: ['peering'] },
    { title: 'Too much said', text: 'A route leak: everything that was said is true, and the traffic goes the wrong way.', set: { mistake: 'leak' }, frames: [-9, -1] },
    { title: 'A false claim, and a check', text: 'With signed origins, the false claim ends at the first network that checks.', technical: 'Route origin validation. It does not help against leaks, because there the origin is right.', set: { mistake: 'part', check: true }, frames: [-8, -1], offer: ['mistake', 'check'] },
  ],
})

export const stories = [spanningTree, tcpConnection, dnsLookup, tlsHandshake, websiteRequest, bgpPaths]
