import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'segmented-iot',
  objective: 'Give cameras, bulbs and sensors a network of their own, decide what they may do there, and prove on the bench that they cannot do more.',
  prerequisites: [need('Networks for small devices', '/learn/iot-networks'), need('Firewalls and segments', '/learn/firewalls-and-segmentation'), need('Network bench', '/lab/networking/bench'), need('A smart home as a network', '/visualizations/smart-home-network'), need('Project: three networks on one switch', '/networks/projects/vlan-segmentation')],
  setup: ['Paper, for a list of your devices and a table of permissions.', 'The network bench with an empty board. Save your work under a name of your own.', 'The home of this project: a laptop, a small server that collects readings (the hub), two cameras, eight bulbs, a doorbell and a television.'],
  safety: 'Try this on the bench first. If you change your own router later, note the old settings before you begin, and do it when nobody needs the internet.',
  requirements: ['A device can deliver its readings to the hub, and can start no other conversation with the home.', 'The laptop can ping every device. Anything more, such as the page of a camera, needs a rule of its own.', 'A device that is taken over cannot reach the laptop.', 'Each rule has a reason that fits into half a sentence.', 'You know what still works when the internet is gone.'],
  architecture: {
    label: 'One switch, divided into two virtual networks. A router joins them, and a firewall stands between the router and the devices.',
    nodes: { laptop: ['Laptop, 192.168.10.20', 0, 0, 'machines'], hub: ['Hub, 192.168.10.5', 0, 1, 'logic'], sw10: ['Switch, VLAN 10', 1, 0, 'connection'], rt: ['Router', 2, 0, 'connection'], fw: ['Firewall', 2, 1, 'connection'], sw20: ['Switch, VLAN 20', 2, 2, 'connection'], cam: ['Camera, 192.168.20.30', 1, 2, 'machines'], bulb: ['Bulb, 192.168.20.31', 3, 2, 'machines'] },
    links: ['laptop<>sw10', 'hub<>sw10', 'sw10<>rt', 'rt<>fw', 'fw<>sw20', 'cam<>sw20', 'sw20<>bulb'],
  },
  steps: [
    { title: 'Make a list, and be suspicious', text: 'Write down every device, who made it, when it last got an update, and to whom it must talk. Most lines end in one of three ways: it needs the hub, it needs one service of its maker, or you do not know. The third kind belongs into the separate network first of all.' },
    { title: 'Write the table', text: 'Three networks, and what each may begin. Answers to a conversation that was allowed come back by themselves, because the firewall is [[stateful]].', output: `from \\ to    home (10)            devices (20)    guests (30)   internet
home         yes                  ping only       -             yes
devices      hub, UDP 5000 only   see step 6      -             named services only
guests       -                    -               -             yes` },
    { title: 'Build it on the bench', text: 'Open the network bench. One switch carries both networks: ports 1 to 3 belong to VLAN 10, ports 4 to 6 to VLAN 20. The router joins them, with the firewall in its second cable: the inside towards the router, the outside towards the devices. Use two computers in place of camera and bulb.', output: `SW1   ports 1, 2, 3 in VLAN 10    ports 4, 5, 6 in VLAN 20
PC1   192.168.10.20   gateway 192.168.10.1   (laptop)   to SW1 port 1
SRV1  192.168.10.5    gateway 192.168.10.1   (hub)      to SW1 port 2
RT1   port 1  192.168.10.1   to SW1 port 3
      port 2  192.168.20.1   to FW1, inside
FW1   outside to SW1 port 4
PC2   192.168.20.30   gateway 192.168.20.1   (camera)   to SW1 port 5
PC3   192.168.20.31   gateway 192.168.20.1   (bulb)     to SW1 port 6` },
    { title: 'See the danger first', text: 'Leave the rule of the firewall at `allow any`, and ping from the camera to the laptop. It arrives. Two networks alone protect nothing: the router joins them, because that is its job. Many homes and many companies stop at this point, and believe that they are safe.' },
    { title: 'Write two rules', text: 'Replace the rule by the two lines below. The first lets the devices report. The second lets you look whether a device is there. What no rule allows is refused.', output: `allow udp port 5000 from 192.168.20.0/24 to 192.168.10.5
allow icmp from 192.168.10.0/24 to 192.168.20.0/24` },
    { title: 'Prove it with five tests', text: 'Send a UDP message from the camera to the hub: it arrives. Ask the hub for a web page from the camera: dropped. Ping from the camera to the laptop: dropped. Ping from the laptop to the camera: it answers. The fifth is the surprise: ping from the camera to the bulb. **It arrives.** Both hang on the same virtual network, so the switch joins them, and the firewall never sees the frame.' },
    { title: 'Decide what to do about the fifth', text: 'You can put port 6 into a VLAN of its own and try again: now the ping fails. In a Wi-Fi, a setting often called client isolation or access point isolation does the same between radio devices. But some products need to find each other, such as a television and a speaker. So write down which pairs must talk, and separate the rest.' },
    { title: 'Think about the way out', text: 'A camera that may reach the whole internet can also send your pictures anywhere, or take part in a flood against somebody. Write for each device which names it needs. Then answer this: what works in your home when the internet is gone for a day? What works only with it belongs to somebody else, at least a little.' },
  ],
  explanation: ['A bulb is a computer with a radio, made cheaply, and often forgotten by its maker long before it breaks. You cannot repair its software. You can decide whom it meets.', 'The rules are not about bad devices. They are about the day on which a good one turns bad. Then the damage ends at a wall that was built before.', 'Discovery often breaks first. Many products find each other by [[multicast]] or [[broadcast]], and neither crosses a router by itself. If an app no longer finds the television, this is the usual reason. The remedy is a helper that passes on exactly these messages, and not a rule that allows everything.'],
  tests: [test('Set the rule back to `allow any`, and ping from the camera to the laptop.', 'It arrives. The separation came from the rules, and not from the second network.'), test('With the two rules, send a UDP message from the bulb to the laptop instead of the hub.', 'Dropped. The first rule names one receiver, and not the whole network.'), test('Remove the second rule, and ping from the laptop to the camera.', 'Dropped. Even you need a rule, if nothing is allowed that is not written down.'), test('Set port 6 of the switch to VLAN 30, and ping from the camera to the bulb.', 'It no longer arrives. No frame passes from one VLAN to another without a router.')],
  result: 'A list of your devices with a reason for each connection, two rules that you can explain, and five tests that show what they do.',
  real: ['The bench knows cables only at this point. At home most of these devices use Wi-Fi, and the separation is made by a second network name that leads into another VLAN.', 'Many home routers offer a guest network and nothing finer. That is a good beginning. It usually keeps devices apart from the home, and often also from each other, so check what yours does.', 'Devices with Zigbee, Z-Wave or Thread do not appear in this plan at all. They talk to a hub or a border router, and that one is what you have to place.', 'A firewall that knows only addresses cannot see what a camera sends inside an encrypted connection. It can see where to, and how much.'],
  checked: 'The design was run in the bench’s own engine: with `allow any`, with the two rules and all five tests of step 6, and with the changes from the list of tests. It was not tried on a real router, and no product was examined.',
  improvements: ['Add a third network for guests, and a rule that keeps it out of both others.', 'Let the hub live in the network of the devices instead. Which rules change, and which danger is new?', 'Write a rule for the television that lets the laptop send pictures to it, and nothing back.', 'Look into the settings of your own router. Which of these steps does it allow? Change nothing yet.', 'Plan what happens to a device when its maker stops sending updates, and put the date into your list.'],
  references: [cite('nistIot', 'What a maker should think of before a connected product is sold.'), cite('etsiIot', 'Basic security demands on connected products for homes.'), cite('ieee8021q', 'The standard for virtual networks on shared switches.'), cite('nistZeroTrust', 'Trust that does not depend on where a device is plugged in.')],
} satisfies NetworkProject
