import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'enterprise-network',
  objective: 'Plan the network of a company with eighty people in two places: addresses, separate networks, rules between them, and a second way for the day when the line fails. Then build the core of it on the bench.',
  prerequisites: [need('VLANs, trunks and spanning tree', '/learn/vlans-and-spanning-tree'), need('Firewalls and segments', '/learn/firewalls-and-segmentation'), need('Subnetting, bit by bit', '/learn/subnetting'), need('Subnet calculator', '/networks/calculator'), need('Network bench', '/lab/networking/bench'), need('How a company network is built', '/how-things-work/scenarios/enterprise-network'), need('Project: rules for a firewall', '/networks/projects/firewall-policy')],
  setup: ['Paper for two drawings: the cables, and the networks.', 'The subnet calculator in this app.', 'The network bench with an empty board. Save your work under a name of your own.', 'The company: 60 people at the head office, 20 at the branch, one server room at the head office, cameras and printers in both places, visitors every day.'],
  requirements: ['Every network has at least a third of its addresses free, for growth.', 'All ranges of one site can be written as a single prefix.', 'Visitors reach the internet and nothing else.', 'Staff of both sites reach the web server of the company, and only its web ports, 80 and 443. The bench tries port 80.', 'If the main line between the sites fails, work goes on by another way.', 'Every place where a single failure stops somebody is marked and priced.'],
  architecture: {
    label: 'Head office with a core switch, a router and a firewall in front of the servers. The branch hangs on two lines: a rented one, and a tunnel through the internet.',
    nodes: { staff: ['Staff and devices, floors 1 and 2', 0, 0, 'machines'], core: ['Core switches, two of them', 1, 0, 'connection'], servers: ['Servers', 3, 0, 'logic'], fw: ['Inner firewall', 2, 0, 'connection'], guests: ['Visitors', 0, 1, 'machines'], r1: ['Router, head office', 1, 1, 'connection'], net: ['Internet, with a second provider', 2, 1, 'connection'], r2: ['Router, branch', 1, 2, 'connection'], branch: ['Branch, 20 people', 0, 2, 'machines'] },
    links: ['staff<>core', 'core<>fw', 'fw<>servers: 80, 443', 'guests<>r1: internet only', 'core<>r1', 'r1<>net', 'r1<>r2: main line', 'net<>r2: tunnel', 'r2<>branch'],
  },
  steps: [
    { title: 'Count what needs an address', text: 'People are not addresses. Somebody with a laptop, a phone and a desk telephone needs three. Count 160 for staff at the head office, 70 for cameras, printers and door locks, 15 for the management of switches and access points, 12 servers, and 300 for visitors on the busiest day. The branch: 50, 25, 5 and 60.' },
    { title: 'Give each group a range', text: 'Take the largest group first, and use the calculator for each line. The free share is what is left after everybody has an address.', output: `Head office, 10.10.0.0/21
VLAN  who          range          usable  needed  free
10    staff        10.10.0.0/24      254     160   37%
20    devices      10.10.1.0/25      126      70   44%
99    management   10.10.2.0/27       30      15   50%
30    servers      10.10.3.0/27       30      12   60%
40    visitors     10.10.4.0/23      510     300   41%

Branch, 10.20.0.0/22
10    staff        10.20.0.0/25      126      50   60%
20    devices      10.20.1.0/26       62      25   60%
40    visitors     10.20.2.0/25      126      60   52%
99    management   10.20.3.0/28       14       5   64%

Between the routers
      main line    10.255.0.0/30       2       2
      second way   10.255.0.4/30       2       2` },
    { title: 'Check the sum', text: 'All five ranges of the head office lie inside 10.10.0.0/21, all four of the branch inside 10.20.0.0/22. So each router needs only one line for the whole other site. The holes between the ranges are left on purpose: every network except that of the staff at the head office could double without moving. That one would run into the devices at 10.10.1.0. Where would you have put it?' },
    { title: 'Write who may talk to whom', text: 'One table, read from the left. An empty field means no. Everything that the table does not mention is forbidden too. Notice that nobody reaches the management network except from one computer of the administrators.', output: `from \\ to     servers       devices      management   internet
staff         80, 443       print 631    -            yes
devices       -             -            -            updates only
visitors      -             -            -            yes
admin PC      22, 443       443          22, 443      yes
servers       (each other)  -            -            updates only` },
    { title: 'Build the core on the bench', text: 'Open the network bench. Place `PC1` for the head office, `PC3` for the branch, `SRV1`, two routers and a firewall. Wire them: `PC1` to port 1 of `RT1`, port 2 of `RT1` to port 1 of `RT2`, `PC3` to port 2 of `RT2`. The firewall goes between port 3 of `RT1` (outside) and `SRV1` (inside).', output: `PC1   10.10.0.10  /255.255.255.0    gateway 10.10.0.1
PC3   10.20.0.10  /255.255.255.128  gateway 10.20.0.1
SRV1  10.10.3.10  /255.255.255.224  gateway 10.10.3.1

RT1   port 1  10.10.0.1    255.255.255.0
      port 2  10.255.0.1   255.255.255.252
      port 3  10.10.3.1    255.255.255.224
      route   10.20.0.0/22 via 10.255.0.2
RT2   port 1  10.255.0.2   255.255.255.252
      port 2  10.20.0.1    255.255.255.128
      route   10.10.0.0/21 via 10.255.0.1

FW1   allow tcp port 80 from 10.10.0.0/24 to 10.10.3.10
      allow tcp port 80 from 10.20.0.0/25 to 10.10.3.10` },
    { title: 'Test what must work, and what must not', text: 'Open the page of `SRV1` from both computers. Then ping `SRV1` from the branch. The first two succeed, the third is dropped at the firewall, because no rule fits. Read the step in which it says so. A test that only tries what is allowed proves half of a policy.' },
    { title: 'Plan the bad day', text: 'Suppose that each line works 99.5% of the time. That is about 44 hours without a connection in a year. If the second line fails independently, both are down at once for about 13 minutes a year. The important word is **independently**: two lines in the same cable duct are cut by the same digger. Write down how the routers notice that the main line is dead, and how long the change may take.' },
    { title: 'Mark every single point of failure', text: 'Go through the drawing with a red pen: core switch, router, firewall, provider, power, the only person who knows the password. For each, write what stops, for how many people, and what a second one would cost. Not every red mark has to disappear. It has to be a decision.' },
  ],
  explanation: ['A flat network, in which everything reaches everything, is quicker to build. It is also how one infected laptop reaches the cameras, the payroll and the backups on the same afternoon. The ranges are walls, and the rules are doors.', 'One prefix for each site keeps the routing tables short. More than that, it keeps them readable: 10.20 means the branch, and everybody can remember it.', 'The firewall stands in front of the servers, and not only at the edge of the company. Most of what threatens a server today comes from inside, from a computer that has been taken over.'],
  tests: [test('Give both computers on the bench a ping to each other.', 'It arrives, and so does the answer. Both routers know the way to the other site.'), test('Delete the route in `RT2`, and ping from `PC1` to `PC3` again.', 'No answer. The question arrives in the branch, and `RT2` says that it has no entry for 10.10.0.10. A way there is not a way back.'), test('Open the page of `SRV1` from `PC3`, then change its address to 10.20.1.10 with the mask 255.255.255.192.', 'It no longer works. `PC3` says that its gateway is not in its own network. A device needs a gateway in its own range, so `RT2` would need an address there too, and the firewall a rule.'), test('Give your plan to somebody else, with one question: “Can a visitor print?”', 'They find the answer in the table within a minute. If not, the table is not good enough.')],
  result: 'An address plan, a table of permissions, a drawing with honest red marks, and a working core that you can break and repair.',
  real: ['The bench has routers with three ports and switches with six. A real head office has access switches on each floor, two core switches that share the load, and dozens of cables.', 'Walls between networks can sit in the core switch, in the router or in the firewall. Where they sit decides what can be checked, and how fast.', 'Real networks ask at every socket and at the Wi-Fi who is there, with 802.1X, and put the device into its network by that answer.', 'We left out telephones, backups, name servers, time, monitoring and the budget. Each of them changes the plan.'],
  checked: 'The nine ranges were checked with Python’s `ipaddress`: they fit, they do not overlap, and the free shares are right. The bench design was run in the bench’s own engine, with both pages, the refused ping, the ping between the sites and the missing route. The second way, the VLANs and the table of permissions were planned on paper only.',
  improvements: ['Add IPv6: one /48 for the company, one /64 for each network. How many are left?', 'Move the web server into a separate network that visitors from the internet may reach. What may it reach in turn?', 'Write the plan as a JSON file, and let the program of the project “A cloud network that says no” look for mistakes. What must be changed?', 'Build the ring of switches in the head office on the bench, and switch on spanning tree.', 'Replace the fixed routes by the ones that the project “Routers that find their own way” calculates.'],
  references: [cite('cidr', 'Joining neighbouring ranges into one prefix.'), cite('privateAddresses', 'The private ranges that the plan uses.'), cite('nistZeroTrust', 'Why a place inside the network should not be a reason to trust.'), cite('ieee8021x', 'Asking who is there before a port is opened.')],
} satisfies NetworkProject
