import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'subnetting',
  intro: {
    what: 'Subnetting means moving the border between the network part and the device part of an address to the right. One range becomes two, four, or a mixture of sizes, each a network of its own.',
    why: 'One big network lets every device hear every other and gives an intruder the run of the house. Smaller networks can be planned, protected and repaired one by one.',
    problem: 'You get one range of addresses and have groups of very different sizes. They have to fit without gaps that are wasted, and above all without overlapping.',
    where: 'In every company, school and cloud network. A cloud asks you for a subnet before it lets you start the first machine.',
    engineer: 'It is one of the few skills in networking that you can practise with a pencil. After twenty examples it is quick, and you stop being afraid of a mask that is not 255.255.255.0.',
  },
  simple: [
    { type: 'statement', text: 'You have a chocolate bar with 256 squares, and four children who want 100, 50, 20 and 2.' },
    'There is one rule: you may only break a piece **in half**. Then you may break one of the halves in half again, and so on. So the sizes are always 256, 128, 64, 32, 16, 8, 4.',
    'The child who wants 100 gets the piece of 128. From the other half you break off 64 for the one who wants 50. What is left is again 64. Break it, and give 32 to the one who wants 20. From the last 32, a piece of 4 is enough for the smallest wish.',
    'Everybody has at least what they need, no two pieces share a square, and there is something left for a child who comes later. That is all there is to subnetting.',
    'Two hints from experience. Serve the **largest** wish first, or you will break up the big piece and have none left. And count two squares more than asked for in every piece: the first and the last square of each belong to nobody.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Subnet', body: 'A network that was made by dividing a larger one.' },
      { name: 'Prefix length', body: 'The number of bits for the network. Every bit more halves the network.', term: 'cidr' },
      { name: 'Block size', body: 'How many addresses a subnet has. Always a power of two.' },
      { name: 'VLSM', body: 'Variable-length subnet masks: subnets of different sizes from the same range.' },
      { name: 'Aggregation', body: 'The way back: several neighbouring networks are announced as one larger one.' },
    ] },
    'Only a few numbers are needed for the last octet. Learn this row once: 128, 192, 224, 240, 248, 252, 254, 255. These are the only values that a mask can have, besides 0. They stand for 1 to 8 ones from the left.',
    { type: 'code', language: 'text', title: 'One octet, eight borders', code: 'prefix   mask, last octet   block size   for devices\n/24      0                  256          254\n/25      128                128          126\n/26      192                 64           62\n/27      224                 32           30\n/28      240                 16           14\n/29      248                  8            6\n/30      252                  4            2', notes: [
      { line: 3, text: 'Block size and mask value always add up to 256. That is the quickest way to get one from the other.' },
      { line: 8, text: 'The smallest ordinary network. For a link between two routers, /31 with two usable addresses is allowed as well.' },
    ] },
  ],
  inside: [
    'A small firm has the range 192.168.10.0/24. It needs networks for 100 office computers, 50 phones and 20 cameras, and two links between routers.',
    { type: 'walk', title: 'Five networks from one range', diagram: {
      label: 'The range 192.168.10.0/24 is divided into a /25, a /26, a /27 and two /30 networks, with 24 addresses left.',
      nodes: { all: ['192.168.10.0/24', 0, 0, 'connection'], a: ['.0/25, office', 0, 1, 'machines'], half: ['.128/25', 1, 0, 'connection'], b: ['.128/26, phones', 1, 1, 'machines'], quarter: ['.192/26', 2, 0, 'connection'], c: ['.192/27, cameras', 2, 1, 'machines'], rest: ['.224/27', 3, 0, 'connection'], l1: ['.224/30, link 1', 3, 1, 'logic'], l2: ['.228/30, link 2', 3, 2, 'logic'], free: ['.232 to .255, free', 2, 2, 'matter'] },
      links: ['all>a', 'all>half', 'half>b', 'half>quarter', 'quarter>c', 'quarter>rest', 'rest>l1', 'l1>l2', 'l2>free'],
    }, steps: [
      { title: 'Sort by size', body: '100, 50, 20, 2, 2. The largest first.', technical: 'Add two to each for network and broadcast address: 102, 52, 22, 4, 4. Then round up to a power of two: 128, 64, 32, 4, 4. The sum is 232, so 256 are enough.', at: ['all'] },
      { title: 'The office', body: 'It needs 102, so it gets 128. That is half of everything.', technical: '128 = 2⁷, so 7 bits for devices and 25 for the network. 192.168.10.0/25: devices from .1 to .126, broadcast .127.', at: ['all', 'a', 'half'] },
      { title: 'The phones', body: 'From the second half, they get 64.', technical: '192.168.10.128/26: devices from .129 to .190, broadcast .191.', at: ['half', 'b', 'quarter'] },
      { title: 'The cameras', body: '22 are needed, 32 is the next size.', technical: '192.168.10.192/27: devices from .193 to .222, broadcast .223.', at: ['quarter', 'c', 'rest'] },
      { title: 'Two links', body: 'Two routers need two addresses. A piece of four is enough.', technical: '192.168.10.224/30 with .225 and .226, and 192.168.10.228/30 with .229 and .230.', at: ['rest', 'l1', 'l2'] },
      { title: 'What is left', body: 'From .232 on, 24 addresses are free. Write that down too.', technical: 'As blocks: .232/29 and .240/28. A block can only begin at a multiple of its own size.', at: ['free'] },
    ] },
    'Now check. Each network begins exactly where the last one ended, and each begins at a multiple of its own size. If both are true, nothing overlaps.',
  ],
  deep: [
    ...simply(
      'How do you find the network of any address, with your head and a pencil? Take **172.16.37.200/20** and go in four steps.',
      'First, where does the border fall? 20 bits are two full octets and four more bits. So the interesting number is the third one, 37. Everything before it stays, everything after it becomes 0.',
      'Second, what is the block size there? Four ones from the left are 240. And 256 − 240 is 16. So networks begin at 0, 16, 32, 48, 64 and so on.',
      'Third, which of these comes just before 37? It is 32. So the network is 172.16.32.0.',
      'Fourth, the next network would begin at 48. So the last address of ours is one less: 172.16.47.255. Everything in between is for devices, from 172.16.32.1 to 172.16.47.254. Done, and no binary number was written.',
      { type: 'expand', title: 'Is it not easier to give everybody a /24?', text: 'Often it is, and many good networks do exactly that. With private addresses there is room enough: 10.0.0.0/8 holds 65,536 networks of that size. The mask is easy to read, and the third number can stand for the floor or the kind of device. Careful division is needed where addresses are few: public ones, small cloud ranges, and links between routers. A plan that people understand is worth more than one that saves ten addresses.' },
    ),
    ...technically(
      'The same calculation in binary shows why the short cut works.',
      { type: 'code', language: 'text', title: '172.16.37.200/20', code: 'address    10101100.00010000.0010 0101.11001000\nmask       11111111.11111111.1111 0000.00000000   255.255.240.0\nnetwork    10101100.00010000.0010 0000.00000000   172.16.32.0\nbroadcast  10101100.00010000.0010 1111.11111111   172.16.47.255\n                                 ^ the border: 20 bits before, 12 behind', notes: [
        { line: 1, text: '37 is 0010 0101. The first four bits belong to the network, the other four to the device.' },
        { line: 3, text: 'AND keeps the network bits and clears the rest: 0010 0000 is 32.' },
        { line: 4, text: 'All device bits set: 0010 1111 is 47. 2¹² − 2 = 4,094 addresses are left for devices.' },
      ] },
      'And the other way round: which prefix for a given number of devices?',
      { type: 'formula', tex: 'n = 32 - \\left\\lceil \\log_2 (h + 2) \\right\\rceil', inputs: [
        { symbol: 'h', name: 'devices', unit: '', min: 2, max: 4000, value: 100, step: 1 },
      ], result: { symbol: 'n', name: 'prefix length', unit: '', of: (v) => 32 - Math.ceil(Math.log2(v.h + 2)) }, say: (v, n) => { const room = 2 ** (32 - n) - 2; return `A /${n} has room for ${room.toLocaleString('en-GB')}. ${room - v.h < v.h * 0.1 ? 'That is tight. Take the next size if the group may grow.' : `${(room - v.h).toLocaleString('en-GB')} addresses are left for growth.`}` } },
      '**VLSM** is what the walk did: different prefix lengths in one range. It needs routing protocols that send the prefix length along with the network. All modern ones do. The first version of RIP did not, which is one reason why it disappeared.',
      '**Aggregation.** A router outside need not know your five networks. Eight neighbouring /24 networks, from 10.20.8.0 to 10.20.15.0, share their first 21 bits, so one line 10.20.8.0/21 stands for all. The rule is strict: the number of networks must be a power of two, and the first must begin at a multiple of the whole. The eight networks from 10.20.6.0 to 10.20.13.0 cannot be joined to one. You need three lines: 10.20.6.0/23, 10.20.8.0/22 and 10.20.12.0/23. A plan that gives each site a power of two on a proper border pays off here, for years.',
      'An aggregate also hides trouble. If one of the small networks fails, the outside is not told, and keeps sending. Usually that is what you want, because a flapping link on the third floor is nobody’s business in another country. The router that announces the aggregate should drop packets for parts that do not exist, instead of sending them back along a default route. Otherwise such packets run in circles until their time is up.',
      '**Subnet zero.** Old books say that the first and the last subnet must not be used. That was a precaution for software without masks. RFC 1812 calls the rule meaningless with prefixes of any length, and today you use all of them.',
      '**In a cloud** the rules differ a little. Providers keep some addresses of each subnet for themselves. Amazon, for example, reserves five instead of two, so a /28 has room for 11. Read the documentation before you choose the smallest size.',
      '**Checks for a program.** Two ranges overlap if one contains the network address of the other. Python’s module `ipaddress` does all of this, and a small script that checks a plan before it is used prevents most accidents:',
      { type: 'code', language: 'python', title: 'Does the plan overlap?', code: 'from ipaddress import ip_network\nfrom itertools import combinations\n\nplan = {"office": "192.168.10.0/25", "phones": "192.168.10.128/26",\n        "cameras": "192.168.10.192/27", "link1": "192.168.10.224/30"}\nnets = {name: ip_network(text) for name, text in plan.items()}\n\nfor (a, x), (b, y) in combinations(nets.items(), 2):\n    if x.overlaps(y):\n        print(a, "and", b, "overlap")\nfor name, net in nets.items():\n    print(name, net, "devices:", net.num_addresses - 2)', notes: [
        { line: 6, text: 'This line already finds one mistake: 192.168.10.100/25 is not a network, and Python refuses it.' },
        { line: 8, text: 'Every pair once.' },
        { line: 12, text: 'Prints 126, 62, 30 and 2.' },
      ] },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A school', body: 'Pupils /22, teachers /24, administration /26, projectors and printers /26. The pupils need the most, and are trusted the least.', to: '/networks/projects/multi-subnet-network' },
      { title: 'A provider', body: 'Gives a business customer a /29 of public addresses: one for the router, five for servers.' },
      { title: 'A cloud application', body: 'One range, a public and a private subnet in each of two zones, and much room left for later.', to: '/learn/cloud-networks' },
      { title: 'Two offices that merge', body: 'Both used 192.168.1.0/24. Before they can be joined, one of them has to change every address.', to: '/learn/vpn-and-tunnels' },
    ] },
    'A fault, worked through. “Since Monday, some computers in the office cannot reach the new cameras, others can.” The camera network is 192.168.10.192/27. You compare two computers. The one that works is 192.168.10.40 with mask 255.255.255.128. The one that does not is 192.168.10.90 with mask 255.255.255.0. The second one was set up by hand, by somebody who always types that mask. With /24, it believes that the camera at .200 is a neighbour. It calls for it and never asks the router. In its own network of office computers all is well, and the internet works too, so nobody had suspected the mask. The remedy is one number. The lasting remedy is to let DHCP hand out the settings.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A router with three subnets, a DHCP service for them, one summary line for the outside, and the list of all assignments.',
      nodes: { out: ['Router outside', 0, 0, 'connection'], sum: ['Summary route', 1, 0, 'logic'], router: ['Your router', 2, 0, 'connection'], dhcp: ['DHCP ranges', 3, 0, 'connection'], office: ['Office, /25', 1, 1, 'machines'], phones: ['Phones, /26', 2, 1, 'machines'], cams: ['Cameras, /27', 3, 1, 'machines'], list: ['The plan', 0, 1, 'code'] },
      links: ['out<>sum', 'sum<>router', 'router<>dhcp', 'router<>phones', 'router<>office', 'router<>cams', 'list<>office'],
    }, components: [
      { id: 'out', name: 'Router outside', purpose: 'Sends traffic towards you.', how: 'It has a single line for all your networks.', technical: 'It neither knows nor needs to know how you divided the range.', inputs: 'Packets for your range', outputs: 'The same, to your router', connects: 'Provider or head office', topic: 'routing-switching' },
      { id: 'sum', name: 'Summary route', purpose: 'Keeps tables small.', how: '192.168.10.0/24 stands for all parts.', technical: 'Possible only because all parts lie in one block.', inputs: 'Your subnets', outputs: 'One line', connects: 'Your router and the outside', topic: 'dynamic-routing' },
      { id: 'router', name: 'Your router', purpose: 'Joins the subnets, and guards the doors between them.', how: 'It has one address in each: usually the first usable one.', technical: '192.168.10.1, .129 and .193 in this plan. For its table these are three connected networks.', inputs: 'Packets between networks', outputs: 'Those that are allowed', connects: 'All subnets', topic: 'routing-switching', fails: 'Each subnet still works inside, and none reaches another.' },
      { id: 'dhcp', name: 'DHCP ranges', purpose: 'Give out addresses with the right mask.', how: 'One range for each subnet.', technical: 'A broadcast does not cross a router, so the router passes the question on to the service.', inputs: 'Questions from new devices', outputs: 'Address, mask, gateway', connects: 'All subnets', topic: 'dhcp' },
      { id: 'office', name: 'Office, /25', purpose: '126 places for computers.', how: 'From .1 to .126.', inputs: 'Computers', outputs: 'Traffic', connects: 'Router', topic: 'subnetting' },
      { id: 'phones', name: 'Phones, /26', purpose: '62 places for telephones.', how: 'From .129 to .190.', inputs: 'Telephones', outputs: 'Calls', connects: 'Router', topic: 'subnetting' },
      { id: 'cams', name: 'Cameras, /27', purpose: '30 places for cameras.', how: 'From .193 to .222. A rule lets them reach only the recorder.', inputs: 'Cameras', outputs: 'Video', connects: 'Router', topic: 'iot-security' },
      { id: 'list', name: 'The plan', purpose: 'Remembers who has what.', how: 'A table with range, purpose, gateway, VLAN and person responsible.', technical: 'Keep it under version control, or in an address management tool. Generate the settings from it.', inputs: 'Decisions', outputs: 'Order', connects: 'People', topic: 'network-automation', fails: 'Out of date: two teams use the same range.' },
    ] },
  ],
  system: [
    'From a wish to a working network, the order of the steps matters.',
    { type: 'mermaid', label: 'Flow from counting devices through sorting, assigning blocks, checking for overlap, to entering the plan in router, DHCP and firewall.', caption: 'The check in the middle costs a minute. An overlap that is found later costs a weekend.', code: 'flowchart LR\n  A[Count devices<br/>and expected growth] --> B[Add 2, round up<br/>to a power of two]\n  B --> C[Largest first,<br/>assign blocks]\n  C --> D{Overlap, or<br/>wrong border?}\n  D -- yes --> C\n  D -- no --> E[Write the plan]\n  E --> F[Router, VLAN,<br/>DHCP, firewall]' },
    'A subnet usually matches one VLAN, one DHCP range, and one group of rules at the firewall. If these four agree, the network explains itself. If somebody uses two subnets in one VLAN, it will work, and it will confuse everybody who comes later.',
  ],
  security: [
    'A subnet is not a wall. It is the place where a wall can be built, because everything that leaves it has to pass a router.',
    { type: 'concepts', items: [
      { name: 'Group by need, not by floor', body: 'Devices that may reach the same things belong together. Then one rule serves all of them.' },
      { name: 'Small enough to notice', body: 'In a network of 20 cameras, a laptop is easy to spot. In one of 4,000 devices it is not.' },
      { name: 'Limit the damage', body: 'A program that searches for victims in its own network finds only that network, if the router refuses the rest.' },
      { name: 'Empty means refused', body: 'Ranges that nobody uses should lead nowhere, and an attempt to reach them should be written down. Honest devices do not try.' },
    ] },
    ...simply('Think of the rooms in a museum. The walls alone do not stop a thief, but they give you doors, and a door can have a lock and somebody who watches it.'),
    ...technically('Rules can use prefixes, so a good plan makes short rule sets. If all cameras of all sites are in 10.0.0.0/8 networks whose third octet is 30, a rule still needs one line for each site. If they are in 10.30.0.0/16, one line is enough. Decide early whether the second octet stands for the site or for the kind of device. The first makes routing simple, the second makes filtering simple. Large networks usually choose the site, and let tools generate the filters.'),
  ],
  takeaways: [
    'Every bit more for the network halves its size. Sizes are always powers of two.',
    'Mask value and block size of an octet add up to 256.',
    'A subnet can only begin at a multiple of its own size. The next one begins where it ends.',
    'Add two to the number of devices, round up, and serve the largest group first.',
    'Neighbouring networks can be announced as one, if their number is a power of two and the first lies on the right border.',
    'Subnets give you places for rules. The rules have to be written as well.',
  ],
  check: { questions: [
    ask('find', 'practice', 'Which network does 192.168.10.77/26 belong to?',
      wrong('192.168.10.0', 'With /26 the block size is 64. The network from 0 ends at 63.'),
      right('192.168.10.64', 'Networks begin at 0, 64, 128 and 192. The last one that does not exceed 77 is 64.'),
      wrong('192.168.10.72', '72 would be a border for /29, with a block size of 8.')),
    ask('need', 'choice', 'A group has 62 devices and will grow to 70. Which prefix is right?',
      wrong('/26', 'It holds exactly 62. The eight new ones would not fit.'),
      right('/25', 'The next size holds 126.'),
      wrong('/27', 'It holds 30, less than half of what is needed today.')),
    ask('overlap', 'scenario', 'Somebody plans 10.0.5.0/25 for servers and 10.0.5.64/26 for printers. What do you say?',
      right('They overlap', 'The /25 covers .0 to .127, and .64 to .127 would be used twice.'),
      wrong('It is fine, since the prefixes differ', 'The length does not matter. What counts is which addresses are covered.'),
      wrong('It is fine, if the printers get a gateway of their own', 'A router with both networks would have two answers for the same address.')),
    ponder('order', 'concept', 'Why do you give out the largest block first?', 'A block can only begin at a multiple of its own size. If you begin with small blocks at the start of the range, the borders at which a large one could begin are soon taken. For example, a /30 at the very beginning means that the only free half is the second one. If two groups needed half each, the plan would already have failed, although plenty of addresses are left. From large to small, each block ends at a border that is good for every smaller one.'),
    ponder('aggregate', 'concept', 'Can 10.1.4.0/24, 10.1.5.0/24, 10.1.6.0/24 and 10.1.7.0/24 be announced as one line? And 10.1.5.0/24 to 10.1.8.0/24?', 'The first four can. There are four of them, a power of two, and 4 is a multiple of 4, so the line is 10.1.4.0/22. The second group cannot. It also has four members, but 5 is no multiple of 4. A /22 that contains 10.1.5.0 begins at 10.1.4.0 and would also cover a network that is not yours, while 10.1.8.0 would be missing. You would need 10.1.5.0/24, 10.1.6.0/23 and 10.1.8.0/24.'),
    ponder('plan', 'practice', 'Divide 172.20.0.0/22 among a warehouse with 400 devices, an office with 180, a workshop with 60 and three links between routers. Write down range, usable addresses and what is left.', 'The /22 has 1,024 addresses. The warehouse needs 402, so 512: 172.20.0.0/23, usable from 172.20.0.1 to 172.20.1.254. The office needs 182, so 256: 172.20.2.0/24. The workshop needs 62, so 64: 172.20.3.0/26, usable .1 to .62, and it is full with two more devices, so a /25 would be wiser: 172.20.3.0/25. The links get 172.20.3.128/30, 172.20.3.132/30 and 172.20.3.136/30. From 172.20.3.140 on, 116 addresses are free. Check it with a few lines of Python or with the calculator.'),
  ] },
  related: [
    { label: 'Subnet calculator', to: '/networks/calculator', why: 'It writes out every step, so you can check your own.' },
    { label: 'Split a network', to: '/lab/networking/subnetting', why: 'Divide a range on the bench, and join the parts with a router.' },
    { label: 'A small school with four networks', to: '/networks/projects/multi-subnet-network', why: 'A complete plan from counting to testing.' },
    { label: 'Understanding binary', to: '/learn/understanding-binary', why: 'If the bits still feel strange.' },
    { label: 'VLANs, trunks and spanning tree', to: '/learn/vlans-and-spanning-tree', why: 'How a subnet gets switch ports of its own.' },
  ],
  references: [
    cite('rfcSubnets', 'The first standard for dividing a network with a mask.'),
    cite('cidr', 'Prefixes of any length, their sizes, and aggregation.'),
    cite('routerRequirements', 'Routers must support any prefix length, and the first and last subnet may be used.'),
    cite('privateAddresses', 'The ranges from which most plans begin.'),
    { title: 'Subnet CIDR blocks', publisher: 'Amazon Web Services', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html', supports: 'Five addresses of each subnet are reserved, and the smallest subnet is a /28.' },
  ],
} satisfies Lesson
