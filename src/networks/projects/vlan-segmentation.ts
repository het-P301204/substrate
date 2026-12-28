import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, test } from '@/systems/projects/write'

export default {
  id: 'vlan-segmentation',
  objective: 'Put staff, guests and a camera on the same switch, keep them apart, and then open exactly one door between them.',
  prerequisites: [need('VLANs, trunks and spanning tree', '/learn/vlans-and-spanning-tree'), need('Firewalls and segments', '/learn/firewalls-and-segmentation'), need('Separate a switch with VLANs', '/lab/networking/vlans'), need('Write firewall rules', '/lab/networking/firewall-rules')],
  setup: ['The open bench of the network lab, at `/lab/networking/bench`.', 'Paper for a table with three rows and three columns: who may speak to whom.'],
  requirements: ['One switch with six ports carries three networks.', 'Staff can open the web page of the camera, and nothing else on it.', 'Guests reach their gateway, and neither staff nor camera.', 'The camera answers, and never starts a conversation.', 'All of this is proven by tests, the refusals as well as the permissions.'],
  architecture: {
    label: 'One switch with three virtual networks. Each has its own way to the router. Two of these ways lead through a firewall.',
    nodes: { staff: ['Staff, VLAN 10', 0, 0, 'machines'], guest: ['Guest, VLAN 20', 1, 0, 'machines'], cam: ['Camera, VLAN 30', 2, 0, 'machines'], sw: ['One switch', 1, 1, 'connection'], fw1: ['Firewall for guests', 0, 2, 'logic'], fw2: ['Firewall for cameras', 2, 2, 'logic'], rt: ['Router', 1, 3, 'connection'] },
    links: ['staff<>sw', 'guest<>sw', 'cam<>sw', 'sw<>rt: VLAN 10', 'sw<>fw1: VLAN 20', 'sw<>fw2: VLAN 30', 'fw1<>rt', 'fw2<>rt'],
  },
  steps: [
    { title: 'Begin with one flat network', text: 'Put a staff computer, a guest computer and a server that plays the camera on one switch, with the addresses 192.168.10.5, .6 and .7. Ping the camera from the guest. It answers. Every device can speak to every other, and that is the normal state of a cheap network.' },
    { title: 'Write down what is allowed', text: 'Fill in the table before you change anything. It is short, and it is the real work: everything below only puts it into practice.', output: `from \\ to    staff            guests    camera
staff         yes              no        web page only
guests        no               yes       no
camera        no               no        yes` },
    { title: 'Divide the switch', text: 'Ports 1 and 4 belong to VLAN 10, ports 2 and 5 to VLAN 20, ports 3 and 6 to VLAN 30. Staff goes to port 1, the guest to port 2, the camera to port 3. The switch now behaves like three switches with two ports each. A [[broadcast]] in one never reaches the others.' },
    { title: 'Give each part its own range', text: 'Staff 192.168.10.0/24, guests 192.168.20.0/24, cameras 192.168.30.0/24. Repeating the VLAN number in the address is a habit that helps when you read a log at night. The devices get .5, the gateways .1.' },
    { title: 'Add the way between them', text: 'A router with three ports: 192.168.10.1, 192.168.20.1 and 192.168.30.1. Connect port 4 of the switch directly to it. Put a firewall between port 5 and the router, and another one between port 6 and the router, each with its inside towards the switch. Leave the rule “allow any” in both for the moment, and test: everybody reaches everybody again. VLANs alone do not forbid anything, once a router joins them.' },
    { title: 'Close, then open one door', text: 'Replace “allow any” by one rule in each firewall. What no rule allows is dropped.', output: `firewall for guests     allow icmp to 192.168.20.1

firewall for cameras    allow tcp port 80 from 192.168.10.0/24 to 192.168.30.0/24` },
    { title: 'Prove it', text: 'Seven tests, two of them with a good end. Open the camera’s page from the staff computer: it works, although no rule allows the camera to speak. The firewall remembers the conversation and lets the answers through.', output: `staff opens the camera page       works
staff pings the camera            dropped by the camera firewall
guest pings its own gateway       works
guest pings staff                 dropped by the guest firewall
guest opens the camera page       dropped by the guest firewall
camera pings staff                dropped by the camera firewall
staff pings the guest             dropped by the guest firewall` },
    { title: 'Make the classic mistake', text: 'Set port 2 to VLAN 10 by “accident”. The guest computer cannot reach its gateway any more. Then let it take the address 192.168.10.6 and the gateway 192.168.10.1, as a [[dhcp]] server would hand them out there. Now the guest reaches staff directly, and the camera’s page as well. No rule was changed. One wrong number on one port was enough.' },
  ],
  explanation: [
    'Separation needs two things. The VLAN makes sure that traffic cannot go directly from one group to another. The router and the firewalls are then the only way, and that is where rules can stand.',
    'Rules are written for the beginning of a conversation. Because the firewall is [[stateful]], “the camera never starts” and “the camera answers” can both be true.',
    'The camera is the device that you trust least: long in use, seldom updated, with a view into the house. The question is not whether it is evil, but what somebody could do who had taken it over. After this project: answer staff who open its page, and nothing else.',
  ],
  tests: [test('Run the seven tests in step 7.', 'Two permissions work, five attempts are dropped, and the bench names the firewall that did it.'), test('Set both firewalls back to “allow any”.', 'All seven attempts succeed.'), test('Look at the MAC table of the switch after the tests.', 'It holds the addresses of the devices and of the router’s ports, each at the port of its own VLAN.'), test('Repeat the mistake of step 8 and run the guest’s tests again.', 'The guest reaches staff and camera.')],
  result: 'Three networks on one switch, one door between them, and a list of tests that you can run again after every change.',
  real: ['Real switches carry several VLANs over one cable to the router, a trunk with a tag on every frame. The router on the bench does not understand tags, so each VLAN gets a cable of its own there.', 'Usually one firewall has a leg in every network, and one set of rules for all of them.', 'Guests would be allowed to use the internet. This bench ends at the router, so that rule is missing.', 'Access to the switch itself needs protection too. Whoever may change port 2 needs no other trick.'],
  checked: 'All three states, flat, open and closed, and the mistake at the end were built in the simulation behind the bench, and every line of the tables above was tried there. Nothing was built with real devices.',
  improvements: ['Add a printer that staff and guests may both use, on port 9100 only. In which network does it stand, and which rules does that need?', 'Let the router hand out addresses to one of the networks. Does the message get through the firewall?', 'Write the rules for a guest network that may use the internet and nothing at home.', 'Go on with the project “Smart devices, kept apart”.'],
  references: [cite('ieee8021q', 'The standard for virtual networks on switches.'), cite('nistFirewall', 'Refusing by default, and rules that are as narrow as possible.'), cite('nistIot', 'What a maker of connected devices should think about, and why the owner cannot rely on it alone.')],
} satisfies NetworkProject
