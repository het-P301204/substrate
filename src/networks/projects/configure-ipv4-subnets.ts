import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, test } from '@/systems/projects/write'

export default {
  id: 'configure-ipv4-subnets',
  objective: 'Cut the network 192.168.50.0/24 into two halves with pencil and paper, build both on the bench, and join them with a router so that every device reaches every other.',
  prerequisites: [need('IPv4 addresses', '/learn/ipv4-addresses'), need('Subnetting', '/learn/subnetting'), need('How routing works', '/learn/how-routing-works'), need('Project: a network of two devices', '/networks/projects/two-device-lan')],
  setup: ['Paper and a pencil.', 'The open bench of the network lab, at `/lab/networking/bench`.', 'The subnet calculator of this site, for afterwards. Calculate by hand first.'],
  requirements: ['Two subnets of equal size, cut from 192.168.50.0/24, with no overlap and nothing left over.', 'Two computers in the first, one in the second, each with its own switch.', 'One router with the first usable address of each half.', 'A ping works between any two computers, in both directions.'],
  architecture: {
    label: 'Two switches with their computers, joined by a router that has one address in each half.',
    nodes: { pc1: ['PC1, .10', 0, 0, 'machines'], pc2: ['PC2, .20', 1, 0, 'machines'], pc3: ['PC3, .138', 3, 0, 'machines'], sw1: ['Switch 1', 1, 1, 'connection'], rt: ['Router, .1 and .129', 2, 1, 'connection'], sw2: ['Switch 2', 3, 1, 'connection'] },
    links: ['pc1<>sw1', 'pc2<>sw1', 'sw1<>rt', 'rt<>sw2', 'pc3<>sw2'],
    frames: [{ name: '192.168.50.0/25', from: [0, 0], to: [1, 1] }, { name: '192.168.50.128/25', from: [3, 0], to: [3, 1] }],
  },
  steps: [
    { title: 'Move the border', text: 'A /24 has 24 bits for the network and 8 for the device, so 256 numbers. Take one bit from the device and give it to the network: /25. That bit can be 0 or 1, so there are now two networks, each with 7 bits or 128 numbers.' },
    { title: 'Write both halves in full', text: 'The new bit is worth 128. With the bit at 0 the last number runs from 0 to 127, with the bit at 1 from 128 to 255. The first number of each half names the network, the last one is for [[broadcast]]. Neither may be given to a device.', output: `                     first half          second half
network address      192.168.50.0        192.168.50.128
first usable         192.168.50.1        192.168.50.129
last usable          192.168.50.126      192.168.50.254
broadcast            192.168.50.127      192.168.50.255
mask                 255.255.255.128     255.255.255.128
usable addresses     126                 126` },
    { title: 'Check with the calculator', text: 'Enter 192.168.50.0/24, and then each half. If your paper says something else, find the step where the two part. The mask in binary is 25 ones and 7 zeros, and 128 is the first bit of the last number.' },
    { title: 'Build the first half', text: 'PC1 with 192.168.50.10 and PC2 with 192.168.50.20 on switch 1, both with the mask 255.255.255.128. Ping from one to the other before you go on. Always test the small part first.' },
    { title: 'Build the second half', text: 'PC3 with 192.168.50.138 and the same mask, on switch 2. Ping PC3 from PC1. It fails: PC1 sees that 138 lies in the other half, and it has no gateway.' },
    { title: 'Join them', text: 'Add a router. Port 1 gets 192.168.50.1 with the mask 255.255.255.128 and goes to switch 1. Port 2 gets 192.168.50.129 with the same mask and goes to switch 2. Then tell every computer its gateway: the address of the router **in its own half**. The router needs no routes, because it is itself a member of both networks.' },
    { title: 'Follow one ping', text: 'Ping PC3 from PC1, and look at the frame on both sides of the router. The IP addresses stay the same. Both MAC addresses change, and the time to live drops from 64 to 63.' },
  ],
  explanation: [
    'A subnet is a promise about who can hear whom without help. Each computer keeps the promise alone, by comparing addresses with its mask. The router is needed exactly where that comparison says “elsewhere”.',
    'Why 192.168.50.129 and not .1 for both sides? Because a gateway has to be reachable without a gateway. It must be a neighbour.',
    'Dividing costs addresses: two for each subnet, network and broadcast, and one for the router. In exchange, a broadcast stays in its half, and there is now a place where rules can be applied.',
  ],
  tests: [test('Ping between PC1 and PC2.', 'Answered without the router.'), test('Ping from PC1 to PC3, and from PC3 to PC2.', 'Both answered, through the router.'), test('Give PC1 the mask 255.255.255.0 and ping PC3.', 'It fails. PC1 now thinks that 138 is a neighbour, asks for its MAC address, and nobody in its half can answer. PC1 and PC2 still reach each other, which makes this fault hard to see.'), test('Give PC3 the gateway 192.168.50.1 and ping PC1.', 'It fails. The gateway is not in the network of PC3.'), test('Give a computer the address 192.168.50.127.', 'The bench warns: this is the broadcast address of the first half.')],
  result: 'Two networks made from one, joined on purpose instead of by accident, and two faults that you have caused and recognised yourself.',
  real: ['One device often does both jobs here: a switch with virtual networks and a router inside.', 'Nobody types a mask into 200 computers. A DHCP server hands out address, mask and gateway together, so that they fit.', 'Links between two routers get a /30 or a /31, not half of the range.'],
  checked: 'The addresses were calculated by hand and compared with the functions of this app. The network, both faults and all pings were run in the simulation behind the bench. Nothing was built with real devices.',
  improvements: ['Cut the first half again, into two /26, and connect a third network to port 3 of the router.', 'Let the router hand out the addresses of the first half by DHCP. What does it have to tell the computers?', 'Find a cut for 60, 30 and 10 devices. The project “A small school with four networks” goes on from there.'],
  references: [cite('rfcSubnets', 'The original procedure for dividing a network with a mask.'), cite('cidr', 'Prefixes of any length, and how they are written.'), cite('privateAddresses', 'The ranges that anyone may use inside, 192.168.0.0/16 among them.'), cite('rfcHosts', 'How a host decides between a neighbour and its gateway.')],
} satisfies NetworkProject
