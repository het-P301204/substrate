import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, test } from '@/systems/projects/write'

export default {
  id: 'home-network-design',
  objective: 'Plan the network of a two-storey house on two sheets of paper: where the boxes stand, which cable goes where, which channels, which addresses, and who may speak to whom. Then try the core of it on the bench.',
  prerequisites: [need('Inside a home network', '/learn/home-network'), need('A Wi-Fi network in depth', '/learn/wifi-networks-in-depth'), need('Lose a signal', '/lab/wireless/signal-strength'), need('Drawing: Wi-Fi in a flat', '/visualizations/wifi-coverage')],
  setup: ['Squared paper, and a plan of the house. Take your own home, or the one below.', 'The bench of the wireless lab and the open bench of the network lab.', 'The house: 12 by 8 metres, two floors with a concrete ceiling between them, brick walls inside. The fibre arrives in the hall downstairs. Upstairs at the far end somebody works from home. There are two cameras outside, a television, a printer, ten small gadgets, and often guests.'],
  requirements: ['At least −65 dBm at 5 GHz in the study and in the living room, by calculation. This limit is a choice for this plan, not a rule.', 'What stands still and needs much gets a cable: study, television, access points.', 'Neighbouring access points use different channels.', 'Three networks: family, guests, gadgets. A table says who may speak to whom.', 'If one box fails, you know what stops and what goes on.'],
  architecture: {
    label: 'Fibre box, router and switch stand in the hall. Two access points and the fixed devices hang on the switch by cable.',
    nodes: { ont: ['Fibre box', 0, 0, 'connection'], gw: ['Router and firewall', 1, 0, 'connection'], sw: ['Switch in the hall', 1, 1, 'connection'], ap1: ['Access point, living room', 0, 1, 'connection'], ap2: ['Access point, upstairs', 2, 1, 'connection'], fixed: ['Study, television, printer', 0, 2, 'machines'], cams: ['Cameras', 1, 2, 'machines'], air: ['Phones, laptops, gadgets', 2, 2, 'machines'] },
    links: ['ont<>gw', 'gw<>sw', 'sw<>ap1', 'sw<>ap2', 'sw<>fixed', 'sw<>cams', 'ap2<>air: radio'],
  },
  steps: [
    { title: 'List needs, not devices', text: 'For each room, write what somebody wants to do there and what it costs if it fails. A video call in the study fails at the first stutter. A bulb can wait for a second. A film needs a steady flow, and has a buffer. This list decides what gets a cable.' },
    { title: 'Try with one access point', text: 'Assume a transmitter of 20 dBm in the hall, and calculate what arrives in the study. Take the loss of free space from the formula in the lesson on Wi-Fi, and the walls from the wireless lab: about 24 dB for concrete and 13 dB for brick at 5 GHz, and about 14 and 8 dB at 2.4 GHz. These are typical values, and your walls have their own.', output: `hall to study: 9 m, one concrete ceiling, one brick wall

               5.5 GHz                      2.4 GHz
distance       66 dB                        59 dB
ceiling        24 dB                        14 dB
wall           13 dB                         8 dB
arrives        20 - 103 = -83 dBm           20 - 81 = -61 dBm` },
    { title: 'Read the result', text: 'At 5 GHz the study gets −83 dBm: a connection, but no pleasure. At 2.4 GHz it would do, on a band that the whole street shares. More power does not help, because the laptop has to answer, and its transmitter does not get stronger.' },
    { title: 'Move the transmitter instead', text: 'Put a second access point on the landing upstairs, joined by a cable through the ceiling. From there to the study it is 5 metres and one brick wall: 61 + 13 = 74 dB, so −54 dBm at 5 GHz. The living room gets the first one, in the same room. The hall needs none.' },
    { title: 'Choose channels', text: 'At 2.4 GHz only three channels fit beside each other with the usual width of 20 MHz. Nearly everybody uses 1, 6 and 11, so use them too. Take two of them, the ones that the neighbours use least. At 5 GHz take two channels that do not overlap. Which ones are allowed depends on the country, and the access point knows its rules. Both access points get the same name and password, so that devices can change between them.' },
    { title: 'Plan the cables', text: 'One cable from the hall to each access point, one to the study, one to the television, and one to each camera. Category 6 carries a gigabit over 100 metres, and in a house nothing is that far. Lay two where you lay one: the work is in the wall, not in the copper. Cameras and access points can get their power through the same cable, if the switch supplies it.' },
    { title: 'Plan the networks', text: 'Three ranges, each a VLAN and, where needed, a Wi-Fi name of its own. Then the table of who may begin a conversation with whom.', output: `family    192.168.10.0/24    VLAN 10    computers, phones, television, printer
guests    192.168.20.0/24    VLAN 20    visitors
gadgets   192.168.30.0/24    VLAN 30    cameras, bulbs, sockets

from \\ to     family    guests    gadgets    internet
family         yes       no        yes        yes
guests         no        no        no         yes
gadgets        no        no        yes        only what they need` },
    { title: 'Try the core on the bench', text: 'Build router, switch, two access points, a computer on a cable and two laptops. The internet gateway gives out addresses from 192.168.10.100. Behind it, put a router and one server that knows the name `www.example.com`. Ask for an address on the computer and on the first laptop, then open the page by its name.', output: `internet gateway   home 192.168.10.1      public 203.0.113.7      next router 203.0.113.1
router             port 1 203.0.113.1     port 2 198.51.100.1
server             198.51.100.53          names: www.example.com 198.51.100.53
gateway announces the DNS server 198.51.100.53` },
    { title: 'Try the separation', text: 'Give the port of the second access point, and nothing else, the VLAN 20. The laptop that hangs on it now reaches neither the family’s computer nor the gateway. The first is what we want. The second shows a limit of the bench: its gateway has only one address at home, where a real one would have one in each network.' },
    { title: 'Write down what happens when something fails', text: 'Access point upstairs: the study goes on, because it has a cable, and phones upstairs get weak. Switch: everything stops except what hangs on the router itself. Router: devices still reach the printer, but no address is renewed and nobody gets out. Fibre: only the internet is gone. Which of these would you want a spare part for?' },
  ],
  explanation: [
    'Radio is for things that move. Every device that gets a cable leaves its share of the air to the others, so cabling the television makes the phone faster.',
    'Two access points of modest power, each near its people, beat a strong one in the middle. Walls cost the same for both directions, and the weak side is always the phone.',
    'The separation into three networks is made for a day that may never come: when a guest brings something along, or a gadget is no longer looked after by its maker.',
  ],
  tests: [test('Calculate your own three worst places.', 'A number for each, and for each below the limit an idea that is not “more power”.'), test('On the bench: ask for an address on both devices, then open `www.example.com` from the laptop.', 'Addresses 192.168.10.100 and .101, and the page arrives.'), test('Look at the table of the gateway afterwards.', 'Two entries of [[nat]]: one for the question about the name, one for the page.'), test('From the server on the internet side, ping 192.168.10.100.', 'It fails. Nobody outside knows a way to a private address.'), test('Give the plan to somebody else, and ask where they would look if the study has no network.', 'They find the answer on your two sheets.')],
  result: 'A plan with positions, cables, channels, addresses and rules, each with a reason. It is worth keeping, even if you only build half of it.',
  real: ['Real walls contain pipes, wires and surprises. Measure with a phone before you drill: the calculation can be wrong by 10 dB and more in either direction.', 'Not every home router can do VLANs. Many offer only a guest network, and that is already half of the benefit.', 'In a rented flat a cable may be out of the question. A mesh that uses radio between its boxes is the next best thing, at a price in speed.', 'Phones decide by themselves when to change to another access point, and some of them are stubborn.'],
  checked: 'The losses were calculated with the formula and the wall values of the wireless lab. The core with addresses, names and NAT and the separation were run in the simulation behind the network bench. Nothing was measured in a real house.',
  improvements: ['Replace the cable to the second access point by radio, and work out what is left of the speed upstairs.', 'Add 6 GHz. Which walls does it still get through?', 'Plan a small battery for router and fibre box. What still works in a power cut?', 'Write the rules for the gadgets in detail. The project “Smart devices, kept apart” helps.'],
  references: [cite('nistRouter', 'What a home router should be able to do for its owner’s safety.'), cite('wifiGenerations', 'The generations of Wi-Fi and what their names mean.'), cite('nistWlan', 'Keeping guests apart, and configuring access points in the same way.'), cite('privateAddresses', 'The ranges for use at home.')],
} satisfies NetworkProject
