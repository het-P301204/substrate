import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, test } from '@/systems/projects/write'

export default {
  id: 'multi-subnet-network',
  objective: 'Give a small school four networks of very different sizes out of a single /24, connect them with two routers, and leave as many addresses as possible for later.',
  prerequisites: [need('Subnetting', '/learn/subnetting'), need('How routing works', '/learn/how-routing-works'), need('Two subnets and a router', '/networks/projects/configure-ipv4-subnets'), need('Which route wins?', '/lab/networking/longest-prefix')],
  setup: ['Paper, and the subnet calculator of this site for checking.', 'The open bench of the network lab, at `/lab/networking/bench`.', 'The task: 100 devices for pupils, 50 for teachers, 25 in the office, 10 servers. The school has the range 192.168.40.0/24.'],
  requirements: ['Every group has a network of its own, large enough for its devices and one router address.', 'The link between the two routers has the smallest network that suits it.', 'No two networks overlap, and what is left over is one connected piece or two.', 'Every device reaches every other. Checked for all twelve pairs, in both directions.'],
  architecture: {
    label: 'Two routers joined by a link. The first serves pupils and teachers, the second office and servers.',
    nodes: { pupils: ['Pupils, .0/25', 0, 0, 'machines'], teachers: ['Teachers, .128/26', 0, 1, 'machines'], rt1: ['Router 1', 1, 0, 'connection'], rt2: ['Router 2', 2, 0, 'connection'], office: ['Office, .192/27', 3, 0, 'machines'], servers: ['Servers, .224/28', 3, 1, 'machines'] },
    links: ['pupils<>rt1', 'teachers<>rt1', 'rt1<>rt2: .240/30', 'rt2<>office', 'rt2<>servers'],
  },
  steps: [
    { title: 'Count what each network needs', text: 'Add one address for the router, one for the network itself and one for [[broadcast]]. Then take the next power of two.', output: `group      devices   +3    next power   prefix
pupils     100       103   128          /25
teachers   50        53    64           /26
office     25        28    32           /27
servers    10        13    16           /28
link       2         4     4            /30` },
    { title: 'Place the largest first', text: 'A network of 128 addresses may only begin at 0 or 128, one of 64 at 0, 64, 128 or 192, and so on. If you begin with the small ones, a large one may no longer fit although there is room. From large to small it always works out. For the link, 4 addresses are enough: two routers need no gateway, so the count above has only two extra.', output: `192.168.40.0/25      0 to 127     pupils
192.168.40.128/26    128 to 191   teachers
192.168.40.192/27    192 to 223   office
192.168.40.224/28    224 to 239   servers
192.168.40.240/30    240 to 243   link between the routers
                     244 to 255   free: a /30 at 244 and a /29 at 248` },
    { title: 'Give out the special addresses', text: 'In every network the router gets the first usable address: .1, .129, .193 and .225. On the link, router 1 gets .241 and router 2 gets .242. Write a list of masks as well: /25 is 255.255.255.128, /26 ends in 192, /27 in 224, /28 in 240, /30 in 252.' },
    { title: 'Build it', text: 'One device for each group is enough on the bench. Pupils go to port 1 of router 1, teachers to port 2, the link joins port 3 of both routers. Office and servers go to ports 1 and 2 of router 2. Each device gets its mask and the router of **its** network as gateway.' },
    { title: 'Tell the routers about the far side', text: 'Each router knows only the networks it belongs to. Router 1 has to learn that office and servers lie behind router 2, and the other way round. Without the second half, questions arrive and answers do not.', output: `Router 1     192.168.40.192/27 via 192.168.40.242
             192.168.40.224/28 via 192.168.40.242

Router 2     192.168.40.0/25 via 192.168.40.241
             192.168.40.128/26 via 192.168.40.241` },
    { title: 'Test all pairs', text: 'Four devices make twelve directed pairs. Go through them with a list and tick them off. The first ping of a pair needs more frames than the later ones, because MAC addresses have to be found first.' },
    { title: 'Shorten the tables, and find the trap', text: 'Office and servers together lie in 192.168.40.192/26. One line on router 1 can replace two. On router 2, a single 192.168.40.0/24 via router 1 is enough, because its own networks are more precise. Everything still works. Now ping 192.168.40.250 from the office, an address that nobody has. The packet goes to router 1, which sends it back to router 2, which sends it back again.' },
  ],
  explanation: [
    'Networks of different sizes from one range are called VLSM, variable-length subnet masks. It works because every router carries the prefix length together with the address, and always takes the most precise line that fits.',
    'A summary such as 192.168.40.192/26 is a promise: everything in here is behind me. If part of it does not exist, packets for that part run in circles between the two routers until their [[ttl]] is used up. On the bench that takes 64 frames. Real routers avoid it with an extra line that throws away what belongs to the summary and to no real network.',
    'The plan has 12 addresses left, and no network can double in size. A school that grows would better take a larger private range. Private addresses cost nothing, so saving is an exercise here. With public addresses it is a necessity.',
  ],
  tests: [test('Compare the plan with the calculator.', 'Five networks, no overlap, 126, 62, 30, 14 and 2 usable addresses.'), test('Ping all twelve pairs, and open the web page of the server from a pupil’s computer.', 'All answered.'), test('Remove the line for 192.168.40.128/26 from router 2, and ping from a teacher to a server.', 'The question arrives. Router 2 has no way back, and says so in the last step.'), test('Use the summaries, and ping an address between .244 and .255.', 'The packet runs between the two routers until its time to live is used up.')],
  result: 'An address plan that you can defend number by number, two routing tables written by hand, and a loop that you have seen and can explain.',
  real: ['A school would keep the groups apart with VLANs on common switches, and use one router or a switch that routes.', 'Pupils and office would not simply reach each other. This plan makes them reachable, and rules between them come next.', 'With more than a handful of routers nobody writes routes by hand. They tell each other, with a protocol such as OSPF.', 'A plan leaves gaps on purpose, so that a network can grow without moving.'],
  checked: 'The plan was calculated by hand and built in the simulation behind the bench. All twelve pairs were tried with the long and with the short tables, as well as the missing way back and the loop. Nothing was built with real devices.',
  improvements: ['A wireless network for 60 guests is to be added. Which range do you take now, and what does that do to your plan?', 'Move the link to a /31. Which rule about network and broadcast addresses has to give way?', 'Plan the same school with 10.40.0.0/16 and a /24 for each group. What did you win, and what did you lose?', 'Write the plan for IPv6, where every network simply gets a /64.'],
  references: [cite('cidr', 'Prefixes of any length, summaries, and why unused parts of a summary must be thrown away.'), cite('rfcSubnets', 'How the mask divides a network.'), cite('routerRequirements', 'Choosing the most precise route, and lowering the time to live.'), cite('privateAddresses', 'The private ranges.')],
} satisfies NetworkProject
