import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'software-defined-networks',
  intro: {
    what: 'In a software-defined network, a program decides how packets travel, and the boxes only carry it out. The network that a server sees may exist nowhere as cables: it is packed inside the packets of another one.',
    why: 'In a cloud, thousands of networks are created and removed each day. Nobody can walk to a switch for each of them, and no single switch could remember them all.',
    problem: 'As soon as control moves into software, new questions appear. What if the program fails? What if it is wrong? And how do you find a fault in a network that you cannot point at?',
    where: 'Inside clouds and large data centres, at providers, in mobile networks, and in every Kubernetes cluster.',
    engineer: 'Many names in this field were once fashionable, and some have stayed. This lesson says for each one how far along it is: a foundation, usual practice in large networks, or specialised and still changing.',
  },
  simple: [
    { type: 'statement', text: 'At a crossroads without lights, every driver decides. With a control room, somebody sees the whole town.' },
    'In an ordinary network every router is such a driver. It listens to its neighbours, forms an opinion, and decides alone. That is robust: if one fails, the others go on. But it is hard to give the whole town a common wish, such as “ambulances through the west, lorries round the outside”.',
    'Every router does two jobs. One is **deciding**: working out which way leads where. The other is **moving**: looking at each packet and pushing it out of the right door, millions of times a second. If you take the first job out and give it to a program that sees all routers, then you have a software-defined network.',
    'The second idea of this lesson is a **network inside a network**. Imagine two offices that send each other letters in sealed company envelopes. The post carries the outer envelopes and knows only the two buildings. Inside, there may be a hundred departments with their own numbers. The post need not learn a single one of them.',
    'That is how clouds separate their customers. Each gets its own network with its own addresses. Two customers may even use the same ones. On the way, each message is put into an outer packet with a number that says to whom it belongs.',
    'And the third idea: what used to be a box can be a program. A firewall, a router, a balancer can all run on ordinary servers, and you can start another when it gets busy.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Control plane', body: 'The part that decides: routing protocols, tables, policies.', term: 'control-plane' },
      { name: 'Data plane', body: 'The part that moves packets, as it was told. In large devices it is a special chip.', term: 'data-plane' },
      { name: 'Controller', body: 'A program that knows the whole network and gives instructions to many devices.' },
      { name: 'Underlay', body: 'The real network with cables, and with routes only between switches.' },
      { name: 'Overlay', body: 'A network that lives inside the packets of the underlay.', term: 'overlay' },
      { name: 'Label', body: 'A short number in front of a packet. Devices look only at it and not at the address.' },
      { name: 'Slice', body: 'A share of a mobile network with its own properties, as if it were a network of its own.' },
    ] },
    'What belongs to the foundations, and what is for specialists?',
    { type: 'code', language: 'text', title: 'How far along is it?', code: 'FOUNDATION, worth knowing for everyone\n  control plane and data plane      overlay and underlay\n  the idea of SDN                   OpenFlow, as the clearest example\n\nINTERMEDIATE, usual in large networks today\n  MPLS         at providers          VXLAN + EVPN  in data centres\n  NFV          functions as software service mesh  between programs\n\nADVANCED, specialised or still changing\n  segment routing                   network slicing and the 5G core\n  RDMA networks                     programmable data planes', notes: [
      { line: 3, text: 'OpenFlow itself is used less than was once hoped. The separation that it made visible is everywhere.' },
      { line: 6, text: 'MPLS dates from around 2000 and still carries much of the traffic of providers.' },
      { line: 7, text: 'You use this group already if you use a cloud, without seeing it.' },
      { line: 10, text: 'Real and in use, but only in certain places, and with standards that are still being extended.' },
    ] },
  ],
  inside: [
    'Two virtual machines of one customer stand on different servers. They believe that they are plugged into the same switch.',
    { type: 'walk', title: 'A frame inside a packet', diagram: {
      label: 'Two virtual machines, each behind a tunnel endpoint. Two leaf switches and a spine in between. A controller knows who lives where.',
      nodes: { vm1: ['Machine A, 10.0.0.5', 0, 0, 'machines'], ctl: ['Control: who is where?', 1, 0, 'code'], vm2: ['Machine B, 10.0.0.6', 2, 0, 'machines'], t1: ['Tunnel end 1', 0, 1, 'connection'], t2: ['Tunnel end 2', 2, 1, 'connection'], l1: ['Leaf 1', 0, 2, 'connection'], spine: ['Spine', 1, 2, 'connection'], l2: ['Leaf 2', 2, 2, 'connection'] },
      links: ['vm1<>t1', 'ctl>t1', 'ctl>t2', 'vm2<>t2', 't1<>l1', 'l1<>spine', 'spine<>l2', 'l2<>t2'],
    }, steps: [
      { title: 'An ordinary frame', body: 'Machine A sends an Ethernet frame to machine B, with B’s hardware address. It knows nothing of all that follows.', at: ['vm1', 't1'] },
      { title: 'Where does B live?', body: 'The tunnel end looks into a list: this address belongs to customer 5001 and lives behind tunnel end 2.', technical: 'The list is filled by a controller, or by EVPN: the tunnel ends tell each other by BGP which addresses they serve. Without it they would have to flood and learn, as an old switch does.', at: ['t1', 'ctl'] },
      { title: 'Into the envelope', body: 'The whole frame is put into a UDP packet. In front stands the number 5001.', technical: 'VXLAN: an outer Ethernet, IP and UDP header and 8 bytes of its own with a 24-bit identifier. That allows about 16 million networks, where VLANs allow 4,094.', at: ['t1'] },
      { title: 'Through the real network', body: 'Leaf and spine see only a packet from tunnel end 1 to tunnel end 2. Of customer 5001 they know nothing.', technical: 'Ordinary routing with equal-cost paths. The tunnel end varies the outer source port for each conversation, so that the spines are used evenly.', at: ['l1', 'spine', 'l2'] },
      { title: 'Out again', body: 'Tunnel end 2 checks the number, takes the frame out, and gives it to machine B of this customer and to nobody else.', at: ['t2', 'vm2'] },
      { title: 'B moves house', body: 'At night B is moved to another server. Its address stays. Only one line in the list changes.', technical: 'EVPN withdraws the old announcement and sends a new one with a higher sequence number.', at: ['ctl', 't1', 't2'] },
    ] },
    { type: 'code', language: 'text', title: 'What is on the wire', code: 'outer Ethernet   14 bytes   leaf 1 to spine\nouter IP         20 bytes   192.0.2.11 -> 192.0.2.22, protocol UDP\nouter UDP         8 bytes   port 49731 -> 4789\nVXLAN             8 bytes   flags, network 5001\n  inner Ethernet 14 bytes   A to B, as A sent it\n  inner IP       20 bytes   10.0.0.5 -> 10.0.0.6\n  inner TCP      20 bytes   and the data', notes: [
      { line: 2, text: 'The addresses of the two tunnel ends. Routers read only these.' },
      { line: 3, text: 'Port 4789 stands for VXLAN. The source port is calculated from the inner conversation.' },
      { line: 4, text: 'The number keeps customers apart. It is neither encrypted nor signed.' },
      { line: 5, text: 'Everything from here on is payload for the real network.' },
    ] },
  ],
  deep: [
    ...simply(
      '**What if the controller fails?** The switches keep the last instructions. Traffic goes on, but nothing new can be added. That is why there is never just one controller, but three or five that keep the same data. They agree among themselves in the way that the lesson on distributed systems describes.',
      '**Labels at the provider.** A provider wants to carry the traffic of many companies through one network. At the entrance each packet gets a label, a short number. Every router on the way reads only that number, exchanges it for the next, and passes the packet on. At the exit the label is removed. Like luggage at an airport: nobody opens the suitcase to find out where it should go.',
      '**A helper beside each program.** In a system of many small programs, each of them would have to know how to encrypt, repeat and measure. A **service mesh** puts a small proxy beside each program, or on each machine. It takes over these jobs, and the programs believe that they are speaking to each other directly.',
      '**A slice of the mobile network.** The same masts serve a film, a factory and a million meters. A film needs a lot of data, the factory answers at once, the meters a deep sleep. A slice reserves resources and rules for one such purpose. Whether you can order one depends on provider and country. It is one of the topics in this lesson that is still growing.',
    ),
    ...technically(
      '**Match and act.** OpenFlow made the data plane visible as tables. An entry has fields to compare, a priority, counters and actions. If nothing fits, the table-miss entry decides, for example to ask the controller. The devices speak to it over a TCP connection, by default port 6653. Few networks are run in this pure form today, but the model “table of matches and actions” lives on in programmable chips and in virtual switches:',
      { type: 'code', language: 'python', title: 'A data plane in fifteen lines (run with Python 3.12)', code: 'table = [\n    # priority, match, action\n    (300, {"dst": "10.0.0.6", "port": 22}, "drop"),\n    (200, {"dst": "10.0.0.6"}, "tunnel to 192.0.2.22, network 5001"),\n    (0, {}, "ask the controller"),\n]\n\ndef forward(packet):\n    for priority, match, action in sorted(table, key=lambda e: -e[0]):\n        if all(packet.get(k) == v for k, v in match.items()):\n            return action\n\nprint(forward({"dst": "10.0.0.6", "port": 443}))\nprint(forward({"dst": "10.0.0.6", "port": 22}))\nprint(forward({"dst": "10.0.0.9", "port": 443}))', notes: [
        { line: 5, text: 'An empty match fits everything. With the lowest priority it is the answer when nothing else fits.' },
        { line: 9, text: 'The highest priority first. A chip compares all entries at once.' },
        { line: 13, text: 'Prints the tunnel, then “drop”, then “ask the controller”.' },
      ] },
      '**The price of the envelope.** The outer headers take room. If the real network carries only 1,500 bytes, less is left for the inner packet:',
      { type: 'formula', tex: 'M_i = M_u - h, \\qquad e = \\frac{M_i - 40}{M_u + 18}', inputs: [
        { symbol: 'M_u', name: 'MTU of the real network', unit: 'bytes', min: 1500, max: 9216, value: 1500, step: 4 },
        { symbol: 'h', name: 'overhead inside the outer IP packet', unit: 'bytes', min: 0, max: 120, value: 50, step: 1 },
      ], result: { symbol: 'M_i', name: 'largest inner IP packet', unit: 'bytes', of: (v) => v.M_u - v.h }, say: (v, m) => `${m} bytes fit inside. ${m < 1500 ? 'Machines that send 1,500 bytes will run into trouble: raise the MTU of the real network, or lower theirs.' : 'The machines can use the usual 1,500 bytes and notice nothing.'} About ${((100 * (m - 40)) / (v.M_u + 18)).toFixed(1)}% of the bytes on the link are data, at best.` },
      'For VXLAN over IPv4 the overhead is 20 + 8 + 8 + 14 = 50 bytes: outer IP, UDP, VXLAN and the inner Ethernet header. RFC 7348 forbids the tunnel ends to cut packets up, and recommends a larger MTU in the real network.',
      '**EVPN** answers the question “who is where?”. It is an extension of BGP that announces hardware addresses, and IP addresses with them, as if they were routes. RFC 7432 calls the most important kind the MAC/IP advertisement. A pleasant effect: a tunnel end can answer ARP requests itself, because it already knows the answer, and much less is flooded.',
      '**MPLS.** A label has 20 bits and sits between the frame and the IP header, in an entry of 32 bits with a TTL of its own. Several labels can be stacked: the outer one leads to the exit, the inner one says for which customer. MPLS does not encrypt. An “MPLS VPN” separates customers and does not hide anything from the provider.',
      '**Segment routing** drops the memory along the way. The entrance writes a list of instructions into the packet: first there, then there. The routers in between keep no state for each path. RFC 8402 describes two forms: a stack of MPLS labels, or a list of IPv6 addresses in a header of its own. It is used by some large providers, and is specialised.',
      '**NFV** means that network functions run as software on ordinary servers, with a manager that starts, joins and heals them. The **5G core** is built in this spirit. The AMF handles registration and movement, the SMF sets up sessions, and the UPF carries the users’ data. 3GPP describes them as functions and not as boxes. Control and data are separated here from the beginning, so a UPF can stand near the user while the rest stays far away.',
      '**RDMA** lets a network card read or write the memory of another computer without waking its processor for each message. Programs talk to the card directly, past the kernel. It is used in storage systems and in clusters for large calculations, over InfiniBand or, as RoCE, over Ethernet. There it needs a network that loses almost nothing, and that is hard to run. Clearly a topic for specialists.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Your cloud network', body: 'A VPC is an overlay. The provider publishes how it behaves, and little about how it is built.', to: '/learn/cloud-networks' },
      { title: 'Containers', body: 'Each gets its own address. Often a small overlay carries packets from machine to machine.', to: '/learn/containers' },
      { title: 'A company with sixty shops', body: 'A controller sends the till over the reliable line and the guest Wi-Fi over the cheap one, and changes over when one fails. This is sold as SD-WAN.' },
      { title: 'A phone call over 5G', body: 'Its data travel through a tunnel from the mast to a UPF, inside packets of the provider.', to: '/explore/wireless/cellular-architecture' },
    ] },
    { type: 'note', title: 'A worked fault: small pages work, downloads hang', text: 'Two containers on different machines talk to each other. A health check with a few bytes always succeeds. A download starts and stops after the first packets. On the same machine everything works. So the cause lies between machines, and it has to do with size. The team sends pings with a rising length and the order not to cut them up: 1,422 bytes of data pass, 1,423 do not. Add 28 bytes for IP and ICMP, and the largest packet is 1,450. The real network has an MTU of 1,500, and VXLAN takes 50 of it. The containers, however, were set to 1,500. They had a choice: 1,450 inside, or more outside. Since they owned the switches, they raised the real network to 9,000. The same arithmetic explains the same fault in VPNs.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Applications above, controller in the middle, devices below, with a service mesh and network functions at the sides.',
      nodes: { app: ['Wishes and policies', 1, 0, 'code'], ctl: ['Controller', 1, 1, 'code'], south: ['Instructions to devices', 1, 2, 'connection'], sw: ['Switch chips', 0, 3, 'connection'], vsw: ['Virtual switches', 1, 3, 'code'], nfv: ['Functions as software', 2, 3, 'code'], mesh: ['Service mesh', 2, 1, 'code'], state: ['Shared state', 0, 1, 'logic'], watch: ['Measurements', 2, 2, 'logic'] },
      links: ['app>ctl', 'state<>ctl', 'ctl<>mesh', 'ctl>south', 'south>vsw', 'sw<>vsw', 'vsw<>nfv', 'nfv>watch', 'watch>mesh'],
    }, components: [
      { id: 'app', name: 'Wishes and policies', purpose: 'Say what should hold.', how: '“These servers may talk to those.” Without the name of a single port or device.', inputs: 'People, other programs', outputs: 'Desired state', connects: 'Controller', common: 'Foundation', topic: 'software-defined-networking' },
      { id: 'ctl', name: 'Controller', purpose: 'Turns wishes into tables.', how: 'Compares what should be with what is, and sends the difference. All the time.', inputs: 'Policies, measurements', outputs: 'Instructions', connects: 'All devices', fails: 'The network goes on with the last state and learns nothing new.', common: 'Foundation', topic: 'software-defined-networking' },
      { id: 'state', name: 'Shared state', purpose: 'Keeps several controllers in agreement.', how: 'A replicated store with a majority.', inputs: 'Changes', outputs: 'One truth', connects: 'Controllers', common: 'Foundation', topic: 'distributed-systems' },
      { id: 'south', name: 'Instructions to devices', purpose: 'Carry tables to the boxes.', how: 'OpenFlow, NETCONF, or programming interfaces of the makers.', inputs: 'Instructions', outputs: 'Table entries', connects: 'Controller and device', common: 'Foundation', topic: 'network-automation' },
      { id: 'sw', name: 'Switch chips', purpose: 'Move packets at the speed of the line.', how: 'They compare fields with tables in hardware.', inputs: 'Packets', outputs: 'Packets', connects: 'Underlay', common: 'Foundation', topic: 'routing-switching' },
      { id: 'vsw', name: 'Virtual switches', purpose: 'Join virtual machines and containers.', how: 'A program in each server, often also the end of the tunnels.', technical: 'Some servers move this work to the network card, so that the processor is free for customers.', inputs: 'Frames', outputs: 'Tunnel packets', connects: 'Machines and underlay', common: 'Intermediate', topic: 'virtualization' },
      { id: 'nfv', name: 'Functions as software', purpose: 'Replace boxes for firewall, balancer, mobile core.', how: 'Programs on servers, with a manager that starts more of them when needed.', inputs: 'Traffic', outputs: 'Checked traffic', connects: 'Virtual switches', common: 'Intermediate', topic: 'software-defined-networking' },
      { id: 'mesh', name: 'Service mesh', purpose: 'Looks after conversations between programs.', how: 'Proxies encrypt with mutual TLS, repeat, limit and measure. A control plane configures them all.', technical: 'Istio offers a proxy beside each program, or a shared one on each machine.', inputs: 'Requests', outputs: 'Protected requests', connects: 'Services', fails: 'One more part between two programs that can be set wrongly, and that costs time and memory.', common: 'Intermediate', topic: 'distributed-systems' },
      { id: 'watch', name: 'Measurements', purpose: 'Tell the controller what is happening.', how: 'Counters, flows and traces from both networks, the inner and the outer.', inputs: 'Traffic', outputs: 'Numbers', connects: 'Controller', common: 'Foundation', topic: 'network-operations' },
    ] },
  ],
  system: [
    'An overlay does not replace the network below. It rests on it. If a fault appears, the first question is therefore: which of the two?',
    { type: 'mermaid', label: 'A flowchart for faults in overlays: test the underlay between tunnel ends, then the packet size, then the entry for the address, then the policy.', caption: 'From the outside inwards.', code: `flowchart TB
  A["A cannot reach B"] --> B{"Do the tunnel ends<br/>reach each other?"}
  B -->|no| C["Real network:<br/>routes, links"]
  B -->|yes| D{"Large packets too?"}
  D -->|no| E["MTU"]
  D -->|yes| F{"Does end 1 know<br/>where B lives?"}
  F -->|no| G["Control plane:<br/>EVPN, controller"]
  F -->|yes| H["Policy, or B itself"]` },
    'And a word on expectations. Central control makes a network easier to steer and not simpler. The difficult parts have moved: from many devices into one program that has to be tested, updated and watched like any other.',
  ],
  security: [
    'Whoever holds the controller holds the network.',
    { type: 'concepts', items: [
      { name: 'Guard the controller', body: 'Its own network, few accounts with a second factor, updates, a record of every change, and several copies.' },
      { name: 'Overlays separate and do not encrypt', body: 'RFC 7348 points out that a stranger inside the real network could forge VXLAN packets. Keep the tunnel ends apart from users, and drop packets for port 4789 at the border.' },
      { name: 'Encrypt above or below', body: 'TLS between services, or IPsec between the machines, if the real network is not fully yours.' },
      { name: 'Policies for each workload', body: 'Rules can be tied to a program and not to a place. A neighbour on the same machine then has no advantage.', term: 'segmentation' },
      { name: 'The API is a door', body: 'A token with all rights in a forgotten script is enough. Give each program only the rights that it needs, and let tokens expire.' },
    ] },
  ],
  takeaways: [
    'The control plane decides, the data plane moves. SDN separates the two and gives the first to a program.',
    'An overlay puts whole frames into packets, with a number for each network.',
    'The envelope takes room: 50 bytes for VXLAN over IPv4. Plan the MTU.',
    'MPLS and VXLAN with EVPN are common in large networks. Slicing, segment routing and RDMA are for special tasks.',
    'An overlay separates and does not encrypt, and the controller needs the best protection of all.',
  ],
  check: { questions: [
    ask('planes', 'choice', 'Which task belongs to the data plane?',
      wrong('Calculating shortest paths', 'That is deciding, so it is control.'),
      right('Looking up each packet in a table and sending it on', 'It happens millions of times a second, and needs no opinion.'),
      wrong('Agreeing with a neighbour about routes', 'A routing protocol is part of the control plane.')),
    ask('sees', 'concept', 'What does a spine switch know of the customers’ networks in a VXLAN overlay?',
      right('Nothing. It sees packets between tunnel ends', 'That is why the real network can stay simple while thousands of networks come and go.'),
      wrong('All their hardware addresses', 'Only the tunnel ends need those.'),
      wrong('Only the networks that are currently active', 'It does not look into the inner frame at all.')),
    ask('mtu', 'scenario', 'After a team introduces an overlay, short requests work and long answers hang. What do you suspect first?',
      wrong('The controller', 'If it did not know the addresses, short requests would fail too.'),
      wrong('The DNS', 'Names were found, or nothing would work.'),
      right('The packet size', 'The outer headers take room, so packets of full size no longer fit.')),
    ask('mpls', 'choice', 'A company buys an “MPLS VPN”. What is true?',
      right('Its traffic is kept apart from other customers, and is not encrypted by MPLS', 'The provider could read it. Whoever wants secrecy encrypts in addition.'),
      wrong('Nobody can read its traffic', 'The word VPN promises separation here and not encryption.'),
      wrong('Its traffic travels through the public internet', 'It stays in the network of the provider.')),
    ponder('fail', 'concept', 'What happens to running connections if all controllers of a software-defined network stop for ten minutes?', 'Running connections usually go on, because the tables in the devices stay as they are and the data plane needs no controller for known traffic. What does not work is everything new: starting or moving machines, changing rules, reacting to a broken link if that decision lies with the controller. If the design sends the first packet of each unknown conversation to the controller, new conversations fail at once. That is a reason for writing entries in advance. A good test is to stop the controllers on purpose, in a lab or at an agreed time, and to see.'),
    ponder('match', 'practice', 'Extend the table in the lesson: traffic to 10.0.0.6 on port 80 should go to a firewall first. Which entry do you add, and with which priority?', 'An entry such as (250, {"dst": "10.0.0.6", "port": 80}, "to firewall"). Its priority must lie above 200, because otherwise the general entry for this address would win, which has fewer conditions. Whether it lies above or below 300 does not matter here, since a packet cannot have port 22 and 80 at once. Test with three packets: port 80 should go to the firewall, port 443 into the tunnel as before, port 22 should still be dropped. The last two tests show that you have broken nothing.'),
  ] },
  related: [
    { label: 'Leaf and spine', to: '/visualizations/spine-leaf', why: 'The network on which an overlay runs.' },
    { label: 'NAT, ICMP and MTU', to: '/learn/nat-icmp-and-mtu', why: 'How a sender should learn that a packet is too large.' },
    { label: 'BGP and global routing', to: '/learn/bgp-and-global-routing', why: 'The protocol that EVPN extends.' },
    { label: 'Virtual machines', to: '/learn/virtual-machines', why: 'Whose network this is.' },
    { label: 'Distributed systems', to: '/learn/distributed-systems', why: 'How several controllers agree.' },
    { label: 'Interrupts and exceptions', to: '/learn/interrupts-and-exceptions', why: 'What RDMA saves the processor.' },
  ],
  references: [
    cite('sdnTerms', 'Control, forwarding and management plane, and the layers of SDN.'),
    cite('openflow', 'Tables, matches, priorities, the table-miss entry and the port of the controller.'),
    cite('vxlan', 'The form of a VXLAN packet, the 24-bit identifier, MTU and security.'),
    cite('evpn', 'Announcing hardware addresses with BGP.'),
    cite('mpls', 'Labels, stacks and exchanging labels on the way.'),
    cite('segmentRouting', 'Segments as labels or as IPv6 addresses.'),
    cite('gpp5g', 'AMF, SMF and UPF in the 5G system.'),
    cite('gppSlicing', 'What a network slice is and how it is managed.'),
    cite('istio', 'What a service mesh does, with proxies beside programs or on machines.'),
    cite('kernelRdma', 'Direct access of programs to network hardware for RDMA.'),
  ],
} satisfies Lesson
