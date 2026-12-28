import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'data-centre-networks',
  intro: {
    what: 'A data centre is a building made for computers: racks, electricity that does not stop, cold air, locked doors, and a network that joins thousands of servers so evenly that it hardly matters where one of them stands.',
    why: 'A single request to a large website may cause dozens of requests between servers before the answer leaves the building. The network inside carries far more than the line to the outside.',
    problem: 'Every machine should reach every other quickly, and every part will fail one day. A network with one large switch in the middle is simple and fragile. Many small switches, all of the same kind, are cheaper to replace and harder to stop.',
    where: 'In the halls of cloud providers, banks, hospitals and universities, and in small form in a locked cabinet of an office.',
    engineer: 'Here cables, routing, power and cooling meet in one plan. Whoever understands one rack and four switches can read the drawing of a whole hall.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a town with two main roads, and every side street joined to both of them.' },
    'To get from one side street to any other, you drive to a main road, and down again. It is always the same distance, whichever street you want. If one main road is closed, you take the other. If the town grows, it builds another side street, or a third main road.',
    'That is how the network of a modern data centre is built. The side streets are switches at the top of each rack. They are called **leaves**. The main roads are switches that connect only leaves. They are called **spines**. Every leaf has a cable to every spine, and there are no other cables.',
    'The rack itself is a steel cabinet, usually about two metres high. Its height is counted in **rack units** of 44.45 mm. A flat server takes one or two of them. Near the top sits the switch for this rack, and at the back run two strips with power sockets, each fed by a different line.',
    'Why two of everything? Because things break, and a building full of computers cannot take a day off. Batteries bridge the seconds after a power cut, and large engines take over for the hours. Pumps and fans carry away heat, day and night, because nearly all of the electricity that goes into a server comes out as warm air.',
    'And finally the doors. Whoever stands in front of a machine can pull a cable or take a drive. So there are fences, cards, cameras, and often a second door that opens only when the first is shut.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Rack and rack unit', body: 'A frame for equipment 19 inches wide. One unit, 1U, is 44.45 mm high.', term: 'rack-unit' },
      { name: 'Top-of-rack switch', body: 'The switch that serves the machines of one rack. In a leaf and spine network it is the leaf.' },
      { name: 'Spine and leaf', body: 'Every leaf is joined to every spine. Leaves are not joined to each other, and neither are spines.', term: 'spine-leaf' },
      { name: 'East-west traffic', body: 'Traffic between servers in the same data centre.' },
      { name: 'North-south traffic', body: 'Traffic between the data centre and the world outside.' },
      { name: 'Equal-cost paths', body: 'Several ways that are equally short. The switch uses all of them, and not only one.' },
      { name: 'Oversubscription', body: 'The servers of a rack could together send more than its uplinks can carry.', term: 'oversubscription' },
      { name: 'UPS', body: 'An uninterruptible power supply: batteries that take over at once, for minutes.' },
    ] },
    'Most of the traffic in a large data centre is east-west. A visitor asks for one page. The web server asks a login service, a product service, a price service and three caches, and each of those may ask others. This is why the older design, a tree with thin branches and one thick trunk, stopped being enough: it was drawn for north-south traffic.',
    'A building needs four things from outside: electricity, cooling, fibre from more than one provider, and people who can come at three in the morning. All four are planned with a spare, and the spare should take another street.',
  ],
  inside: [
    'A web server in rack 1 asks a database in rack 4. Two spines stand between them.',
    { type: 'walk', title: 'One request from rack to rack', diagram: {
      label: 'Two servers, each below its own leaf switch. Both leaves are joined to two spine switches.',
      nodes: { s1: ['Spine 1', 1, 0, 'connection'], s2: ['Spine 2', 2, 0, 'connection'], l1: ['Leaf 1', 0, 1, 'connection'], l4: ['Leaf 4', 3, 1, 'connection'], web: ['Web server, rack 1', 0, 2, 'machines'], db: ['Database, rack 4', 3, 2, 'machines'] },
      links: ['web<>l1', 'l1<>s1', 'l1<>s2', 's1<>l4', 's2<>l4', 'l4<>db'],
    }, steps: [
      { title: 'The server hands it over', body: 'The web server sees that the database is in another network. It gives the packet to its gateway, and that is the leaf at the top of its own rack.', technical: 'In a routed design each rack has its own subnet, for example 10.1.1.0/24 for rack 1 and 10.1.4.0/24 for rack 4, and the leaf is the first router.', at: ['web', 'l1'] },
      { title: 'Two ways, equally good', body: 'The leaf looks up rack 4 and finds two entries with the same length. It must choose one of them.', technical: 'Equal-cost multipath. The routing table holds one prefix with two next hops.', at: ['l1', 's1', 's2'] },
      { title: 'A choice that stays the same', body: 'It does not toss a coin for each packet. It calculates a number from the addresses and ports. All packets of one conversation give the same number, and so take the same way.', technical: 'A hash over source address, destination address, protocol, source port and destination port. Packets of one flow stay in order, because TCP takes packets out of order for a sign of loss.', at: ['l1', 's2'] },
      { title: 'Over the spine', body: 'Spine 2 knows only which leaf leads to which network. It passes the packet on and forgets it.', technical: 'Every leaf is exactly two hops of switches away. So the delay hardly depends on where a machine stands.', at: ['s2', 'l4'] },
      { title: 'Down to the machine', body: 'Leaf 4 finds the port of the database, and delivers.', at: ['l4', 'db'] },
      { title: 'The answer may take the other road', body: 'Leaf 4 makes its own choice for the way back. Both directions of one conversation can use different spines, and nobody minds.', technical: 'Asymmetric paths are normal here. A stateful firewall in the middle would mind, which is why firewalls stand at the edge or on the servers.', at: ['db', 'l4', 's1', 'l1', 'web'] },
      { title: 'A spine fails', body: 'The leaves notice within a moment, and strike its entries out. The rest carries on with half the capacity upwards.', technical: 'The link goes down, or the routing session times out. With m spines, losing one costs 1/m of the capacity.', at: ['s1', 'l1', 'l4'] },
    ] },
    'Which routing protocol tells the leaves all this? Often BGP, the same one that joins the networks of the internet, used here inside a single building. RFC 7938 describes how, and why large operators chose it.',
  ],
  deep: [
    ...simply(
      '**How much is enough?** Take a rack with 40 servers, each with a line of 25 gigabits. Together they could send 1,000 gigabits a second. Give the leaf four uplinks of 100 gigabits. That makes 400. So the servers can ask for two and a half times as much as the uplinks can carry. This is written as 2.5 to 1. Is that bad? Not by itself. Servers hardly ever send at full speed all at once.',
      '**How is the power kept on?** Each server has two power supplies, plugged into two strips. Strip A and strip B hang on different lines, different batteries and different fuses. Each side must be able to carry the whole rack alone. If both are loaded to 60%, then a failure of one loads the other to 120%, and it goes off too. The sum of both has to stay below what one can carry.',
      '**And the engines?** Batteries last for minutes. That is enough for a diesel generator to start and to run steadily. The fuel lasts for hours or days, and a contract says who brings more. Good operators test this with real load, because an engine that has not run for two years may not start.',
      '**What if the whole building is lost?** Fire, flood, or a digger that finds both fibres. Then only a second site helps, and somebody has to decide in advance two numbers: how much data may be lost, and how long the service may be away.',
    ),
    ...technically(
      '**Oversubscription** is the ratio of capacity towards the servers to capacity towards the spines:',
      { type: 'formula', tex: 'r = \\frac{n\\,b}{m\\,u}', inputs: [
        { symbol: 'n', name: 'servers on one leaf', unit: '', min: 8, max: 48, value: 40, step: 1 },
        { symbol: 'b', name: 'speed of a server port', unit: 'Gbit/s', min: 10, max: 100, value: 25, step: 5 },
        { symbol: 'm', name: 'uplinks, one to each spine', unit: '', min: 2, max: 8, value: 4, step: 1 },
        { symbol: 'u', name: 'speed of an uplink', unit: 'Gbit/s', min: 40, max: 400, value: 100, step: 20 },
      ], result: { symbol: 'r', name: 'oversubscription, to 1', unit: '', of: (v) => (v.n * v.b) / (v.m * v.u) }, say: (v, r) => { const less = (v.n * v.b) / ((v.m - 1) * v.u); return `${r <= 1 ? 'Non-blocking: all servers can send upwards at full speed.' : r <= 3 ? 'A common choice for general work.' : 'Fine for quiet racks. Backups and storage will notice.'} With one spine lost it becomes ${less.toFixed(1)} to 1.` } },
      'The topology has a name from telephone exchanges: a folded **Clos network**. RFC 7938 states its properties. With M uplinks for N server ports of the same speed it does not block if M is at least N, and is oversubscribed by N/M otherwise. The number of hops between any two leaves is constant. To grow, you add leaves until the spines run out of ports, and then a third tier.',
      '**Limits of equal-cost paths.** The hash spreads flows and not bytes. One very large flow, such as a backup, stays on one uplink however empty the others are. Two large ones may meet on the same link. And a link that is half broken still gets its share of flows, which is a nasty kind of fault. The code shows the idea with a small stand-in for the hash of a switch:',
      { type: 'code', language: 'python', title: 'Which uplink gets this conversation?', code: 'import zlib\n\ndef uplink(src, dst, proto, sport, dport, links):\n    key = f"{src}|{dst}|{proto}|{sport}|{dport}".encode()\n    return zlib.crc32(key) % links\n\nfor port in range(50000, 50006):\n    print(port, uplink("10.1.1.11", "10.1.4.20", 6, port, 5432, 4))', notes: [
        { line: 4, text: 'The five values that name a conversation. Protocol 6 is TCP.' },
        { line: 5, text: 'Real switches use other functions in hardware, and mix in a number of their own, so that two layers of switches do not make the same choice.' },
        { line: 7, text: 'Six connections between the same two servers. Only the source port differs, and yet they spread over the uplinks.' },
      ] },
      '**Power, in numbers.** For a rack of 40 servers at 350 W each, plus 300 W for the switch, the load is 14.3 kW. Each feed must carry all of it. The Uptime Institute describes four tiers. Tier I has basic capacity. Tier II has spare components. Tier III can be maintained without a shutdown, because there are redundant distribution paths. Tier IV also survives an unplanned failure. A higher tier fits another purpose and is not simply “better”.',
      '**Efficiency** is often given as PUE, the energy of the whole building divided by the energy that reaches the computers. A value of 1.0 would mean that cooling and losses cost nothing.',
      '**Remote management.** Each server has a second small computer on its board, the baseboard management controller. It has its own network port and runs even when the server is off. Through it you read temperatures, switch power on and off, and see the screen. The standard interface today is Redfish, which works with HTTPS and JSON. It belongs in a separate management network that no visitor and no ordinary server can reach.',
      '**Disaster recovery** begins with two objectives. The recovery point objective, RPO, says how old the restored data may be. The recovery time objective, RTO, says how soon the service must be back. Between them lies the price: a backup in another place gives hours, a small copy that is always kept up to date gives minutes or tens of minutes, and two sites that both serve users come close to zero and cost the most.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A rack, opened', body: 'From the switch at the top to the power strips at the back, with everything in between.', to: '/visualizations/rack-explorer' },
      { title: 'One cabinet in an office', body: 'Two switches, two servers, a storage box and a small UPS. The same ideas with a smaller bill.', to: '/how-things-work/data-centre-rack' },
      { title: 'A provider with several buildings', body: 'Cloud regions are made of separate sites a few kilometres apart, so that one fire does not meet both copies.', to: '/learn/cloud-networks' },
      { title: 'A cache near you', body: 'Some racks stand in the halls of internet providers, to keep films close to their viewers.', to: '/learn/cdn-and-streaming' },
    ] },
    { type: 'note', title: 'A worked fault: every fourth connection is slow', text: 'A shop reports that its site is “sometimes” slow. The team tests from one server: ten downloads from the database rack are quick, three are terrible, and a repeated connection may be fine. The processor and the drives are idle. Such a pattern, where some conversations always suffer and others never do, points to one of several equal paths. They read the error counters of the four uplinks. Three show no errors. The fourth has counted thousands of damaged frames. The link was up, so routing kept using it. They take it out of service, and the trouble ends at once. The cause was dust on a fibre plug. Lesson: watch error counters and not only whether a link is up.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Power, cooling, servers, switches and the links to the outside of a data centre.',
      nodes: { grid: ['Two supplies', 0, 0, 'matter'], ups: ['UPS', 1, 0, 'matter'], pdu: ['Power strips A and B', 2, 0, 'matter'], gen: ['Generator', 1, 1, 'matter'], server: ['Servers', 2, 1, 'machines'], bmc: ['Management controller', 3, 1, 'machines'], cool: ['Cooling', 1, 2, 'matter'], leaf: ['Leaf switch', 2, 2, 'connection'], mgmt: ['Management network', 3, 2, 'connection'], border: ['Border routers', 1, 3, 'connection'], spine: ['Spine switches', 2, 3, 'connection'] },
      links: ['grid>ups', 'gen>ups', 'ups>pdu', 'pdu>server', 'cool>server', 'server<>leaf', 'leaf<>spine', 'spine<>border', 'server<>bmc', 'bmc<>mgmt'],
    }, components: [
      { id: 'grid', name: 'Two supplies', purpose: 'Bring electricity from the grid.', how: 'Two cables on different routes, best from two substations.', inputs: 'The public grid', outputs: 'High voltage, stepped down', connects: 'UPS', fails: 'A cut on one side is taken over by the other, and a cut in the region by the generators.', topic: 'cooling-power' },
      { id: 'ups', name: 'UPS', purpose: 'Bridges the seconds and minutes after a failure.', how: 'Batteries, and electronics that switch over without a gap, or that always run through the batteries.', technical: 'Its load must stay below what one half can carry, if two halves are meant to replace each other.', inputs: 'Grid or generator', outputs: 'Steady power', connects: 'Power strips', topic: 'cooling-power' },
      { id: 'gen', name: 'Generator', purpose: 'Replaces the grid for hours or days.', how: 'An engine that starts by itself when the grid is gone. It needs some seconds until it can take the load.', inputs: 'Fuel', outputs: 'Power', connects: 'UPS', fails: 'It does not start because nobody tested it.', topic: 'cooling-power' },
      { id: 'pdu', name: 'Power strips A and B', purpose: 'Bring both feeds to every machine.', how: 'Each server has two power supplies, one on each strip.', technical: 'Many strips measure the current of each socket and report it to monitoring.', inputs: 'Two feeds', outputs: 'Sockets', connects: 'Servers', topic: 'redundancy' },
      { id: 'server', name: 'Servers', purpose: 'Do the work.', how: 'Often two network ports to two leaves, two power supplies, and drives that can be changed while it runs.', inputs: 'Requests', outputs: 'Answers and heat', connects: 'Leaf, power, management', topic: 'server-hardware' },
      { id: 'bmc', name: 'Management controller', purpose: 'Lets people look after a machine without standing before it.', how: 'A small computer on the board that is always on, with its own network port.', technical: 'Redfish offers a common interface. Many machines, new ones too, still speak the older IPMI, which has known weaknesses. Switch it off if nothing needs it.', inputs: 'Sensors, commands', outputs: 'Values, switched power', connects: 'Management network', topic: 'server-hardware' },
      { id: 'cool', name: 'Cooling', purpose: 'Carries the heat away.', how: 'Cold air enters at the front of the racks and leaves hot at the back. The two aisles are kept apart so that they do not mix.', inputs: 'Hot air', outputs: 'Cold air', connects: 'Servers', fails: 'Without it, a full hall becomes too hot within minutes.', topic: 'cooling-power' },
      { id: 'leaf', name: 'Leaf switch', purpose: 'Joins the machines of a rack to all others.', how: 'Many ports down, a few faster ones up, one to each spine.', inputs: 'Frames from servers', outputs: 'Packets to spines', connects: 'Servers and spines', topic: 'data-centres' },
      { id: 'spine', name: 'Spine switches', purpose: 'Join the leaves.', how: 'They do nothing else, and all of them do the same. That makes them easy to replace.', inputs: 'Packets from leaves', outputs: 'Packets to leaves', connects: 'All leaves', topic: 'data-centres' },
      { id: 'border', name: 'Border routers', purpose: 'Lead to the outside.', how: 'They speak BGP with several providers, and hold the rules for what may come in.', inputs: 'North-south traffic', outputs: 'North-south traffic', connects: 'Spines and providers', topic: 'bgp-routing' },
      { id: 'mgmt', name: 'Management network', purpose: 'Keeps the controls apart from the traffic.', how: 'Small separate switches, reached only by the staff, through a protected way.', inputs: 'Commands', outputs: 'States', connects: 'Management controllers', topic: 'network-hardware-security' },
    ] },
  ],
  system: [
    'Everything in this building exists for one sentence: no single failure may stop the service. Read the drawing with that question. Which box has no twin?',
    { type: 'mermaid', label: 'What takes over after a power cut: grid, batteries for minutes, generator for hours, and another site if the building is lost.', caption: 'Four answers to a failure, each for a longer time than the one before.', code: `flowchart LR
  A["Grid fails"] --> B["Batteries carry the load<br/>for minutes"]
  B --> C["Generators start<br/>and carry it for hours"]
  C --> D["Fuel is delivered<br/>or the grid returns"]
  B -.->|"generator fails"| E["Orderly shutdown<br/>another site takes over"]` },
    'The software above does its part. A service with three copies in three racks survives the loss of a rack only if somebody really put the copies into three racks. And the network must not depend on the thing it is meant to rescue: if the login for the switches runs on servers behind those switches, a failure locks everybody out.',
    { type: 'table', id: 'server-roles' },
  ],
  security: [
    'So much in one place attracts attention, and it helps to think in rings from the fence to the drive.',
    { type: 'concepts', items: [
      { name: 'Doors and people', body: 'Fence, reception, card and a second factor, cameras, locked racks. Visitors are accompanied. Every entry is written down, and somebody reads the list.' },
      { name: 'Drives that leave', body: 'A broken drive still holds data. Encrypt drives from the start, and destroy those that are thrown away.' },
      { name: 'Management network', body: 'Whoever reaches a management controller owns the server, even when it is switched off. Separate network, own accounts, updates.' },
      { name: 'East-west is not trusted either', body: 'A firewall at the border sees nothing of the traffic between servers. Rules on each server, or in the network, limit how far an intruder can go.' },
      { name: 'Smoke and water', body: 'Early smoke detection, extinguishing gas or fine mist, sensors under the floor. These are security too: they protect the same data.' },
    ] },
  ],
  takeaways: [
    'A leaf stands at the top of each rack, and every leaf is joined to every spine.',
    'Any two servers in different racks are equally far apart, and all equal paths are used at once.',
    'A conversation stays on one path, chosen from its addresses and ports.',
    'Two power feeds only help if each can carry everything alone.',
    'Batteries bridge minutes, generators hours, and a second site the loss of a building.',
  ],
  check: { questions: [
    ask('hash', 'concept', 'Why does a leaf not send each packet of a conversation over a different spine?',
      right('Packets would arrive out of order, and TCP would take that for loss', 'Keeping a flow on one path keeps it in order. The price is that one huge flow cannot be split.'),
      wrong('The spines would run out of addresses', 'Spines do not need an address for each packet.'),
      wrong('Because only one spine is active at a time', 'All spines are active. That is the advantage over a tree with blocked links.')),
    ask('ratio', 'choice', 'A leaf has 48 ports of 10 Gbit/s and 4 uplinks of 40 Gbit/s. How far is it oversubscribed?',
      wrong('12 to 1', 'That counts ports and ignores that uplinks are faster.'),
      right('3 to 1', '480 Gbit/s towards the servers and 160 Gbit/s upwards.'),
      wrong('Not at all', 'It would need 480 Gbit/s upwards.')),
    ask('feeds', 'scenario', 'Both power strips of a rack show 65% load. One feed fails. What happens?',
      wrong('Nothing, that is what the second feed is for', 'It would have to carry 130% of its rating.'),
      wrong('The servers slow down to save power', 'Some can be set up like that, but nobody should rely on it.'),
      right('The other one is overloaded and may switch off as well', 'Two feeds are only a reserve if together they stay below what one can carry.')),
    ask('east', 'choice', 'Which of these is east-west traffic?',
      wrong('A visitor loads a page', 'One end is outside, so this is north-south traffic.'),
      right('A web server asks a database in another rack', 'Both ends are inside the data centre.'),
      wrong('A backup to another continent', 'It leaves the building, so it counts as north-south.')),
    ponder('grow', 'concept', 'Compare adding capacity in a tree with one large core switch, and in a leaf and spine network.', 'In a tree, the core has to grow, which means a larger and more expensive switch, and an evening on which everything stops. In a leaf and spine network you add another spine of the same small kind, and one cable from each leaf. During the work, everything else runs. The capacity grows by a known share, and a later failure costs a smaller part than before. The limit is the number of uplink ports on the leaves and of ports on the spines.'),
    ponder('plan', 'practice', 'A service has two copies, both in rack 7. Name three failures that stop it, and say where you would put the copies instead.', 'The leaf of rack 7 fails, both power strips of the rack are switched off by mistake, or a leak or a fire hits this row. All three take both copies. Put them into two racks with different leaves and, if possible, different power distribution, in another row. If the loss of the building must be survived, a third copy belongs in another site, far enough away for a flood and near enough for the delay that the copying can stand.'),
  ] },
  related: [
    { label: 'Leaf and spine', to: '/visualizations/spine-leaf', why: 'Break a switch, and count what is left.' },
    { label: 'Plan a data centre network', to: '/lab/internet/data-centre-fabric', why: 'Choose ports and uplinks yourself.' },
    { label: 'How a server is built', to: '/how-things-work/rack-server', why: 'The machine that all this is made for.' },
    { label: 'VLANs, trunks and spanning tree', to: '/learn/vlans-and-spanning-tree', why: 'How the older design avoided loops, by switching links off.' },
    { label: 'Protecting a circuit', to: '/learn/protecting-a-circuit', why: 'Fuses and overload, on the scale of a board.' },
    { label: 'A small data centre', to: '/networks/projects/data-centre-topology', why: 'Calculate what is left after each failure.' },
  ],
  references: [
    cite('closBgp', 'Folded Clos networks, their properties, equal-cost paths and east-west traffic.'),
    cite('uptimeTiers', 'The four tiers and what each one can survive.'),
    cite('openRack', 'Rack standards with 19 and 21 inches, and power at rack level.'),
    cite('redfish', 'The common interface for remote management.'),
    cite('awsDr', 'Recovery point and recovery time objectives, and four strategies with their cost.'),
  ],
} satisfies Lesson
