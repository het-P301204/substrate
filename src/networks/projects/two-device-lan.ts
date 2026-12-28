import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, test } from '@/systems/projects/write'

export default {
  id: 'two-device-lan',
  objective: 'Join two computers with one cable, give each an address, and account for every frame that crosses the cable between a ping and its answer.',
  prerequisites: [need('What is a computer network?', '/learn/what-is-a-network'), need('IPv4 addresses', '/learn/ipv4-addresses'), need('Topic: ARP', '/explore/networking/arp'), need('Drawing: envelopes inside envelopes', '/visualizations/encapsulation')],
  setup: ['The open bench of the network lab, at `/lab/networking/bench`. Empty it first.', 'A sheet of paper with three columns: number, from and to, what it says.'],
  requirements: ['Two computers, one cable, nothing else.', 'Both addresses belong to the network 192.168.7.0/24.', 'The first ping is answered.', 'You can explain each of the four frames of the first ping, and why the second ping needs only two.'],
  architecture: {
    label: 'Two computers joined by one cable. Each has one network interface with a MAC address and an IP address.',
    nodes: { a: ['PC1, 192.168.7.10', 0, 0, 'machines'], cable: ['One cable', 1, 0, 'connection'], b: ['PC2, 192.168.7.20', 2, 0, 'machines'] },
    links: ['a<>cable', 'cable<>b'],
  },
  steps: [
    { title: 'Place the computers', text: 'Put two computers on the bench, and draw a wire from the network port of one to the network port of the other. Two devices need no [[switch]]. Real network cards even notice by themselves which wires to swap, so an ordinary cable does the job.' },
    { title: 'Give them addresses', text: 'PC1 gets 192.168.7.10, PC2 gets 192.168.7.20. Both get the mask 255.255.255.0. The mask says that the first three numbers name the network and the last one names the device. Leave gateway and DNS server empty: there is nowhere else to go, and there are no names.' },
    { title: 'Predict', text: 'PC1 knows the IP address of PC2. It does not know its MAC address, and without one it cannot address a frame. Write down which frames you expect, before you press anything.' },
    { title: 'Send the first ping', text: 'Choose “ping” from PC1 to PC2, and go through it step by step. Four frames cross the cable.', output: `1  PC1 to everyone   ARP request: who has 192.168.7.20?
2  PC2 to PC1        ARP reply: 192.168.7.20 is at 02:00:00:00:00:02
3  PC1 to PC2        Ping, echo request
4  PC2 to PC1        Ping, echo reply` },
    { title: 'Send it again', text: 'Do not change anything, and ping once more. This time only two frames are needed. Open the tables of both computers: each has written down the MAC address of the other. PC2 learnt it from the question itself, so it never had to ask.' },
    { title: 'Break it, one thing at a time', text: 'First ping 192.168.7.99, which does not exist: one frame leaves, and nobody answers. Then give PC2 the address 192.168.8.20 and ping it from PC1. Not a single frame leaves the computer. PC1 compares the address with its own network, finds that it lies elsewhere, and has no [[gateway|default gateway]] to hand it to.' },
    { title: 'Find the fault with only one side wrong', text: 'Leave PC2 at 192.168.8.20 with the mask 255.255.255.0, and set the mask of PC1 to 255.255.0.0. Now PC1 believes that PC2 is a neighbour, and PC2 does not agree. Three frames cross the cable, and the answer is never sent. Repair it.' },
  ],
  explanation: [
    'Two kinds of address do two kinds of work. The IP address says which device is meant. The MAC address says who shall pick up this frame from this cable. ARP is the bridge between them, and it asks aloud because it cannot know whom to ask.',
    'A device decides on its own, from its own address and its own mask, whether another one is near. If two devices disagree about that, one direction works and the other does not. The question arrives and the answer does not, which looks exactly like a broken cable.',
    'The answer to a ping is a packet of its own, with its own journey. A ping that works therefore proves two ways, there and back.',
  ],
  tests: [test('Ping from PC1 to PC2 on a fresh bench.', 'Answered, after four frames.'), test('Ping a second time.', 'Answered, after two frames.'), test('Ping 192.168.7.99.', 'One frame, no answer, and the bench says that nobody has this address.'), test('Set PC2 to 192.168.8.20 with the mask 255.255.255.0 on both sides.', 'PC1 refuses to send, because it has no gateway.'), test('Keep that address, and give both sides the mask 255.255.0.0.', 'It works again, although the third number differs. Now the first two numbers name the network.')],
  result: 'The smallest network there is, and a complete list of what passes through it. Everything larger repeats these four frames, on each part of the way.',
  real: ['A real computer sends far more than your ping. Within seconds it looks for printers, asks for the time and announces itself.', 'A real computer forgets a MAC address after a while and asks again. The bench remembers until you change something.', 'Many systems refuse to answer a ping from strangers by default. No answer does not always mean that nobody is there.'],
  checked: 'The network was built with the simulation that runs behind the bench, and every ping of this page was sent there. The numbers of frames are the ones it counted. No real cable was used.',
  improvements: ['Do it for real with two computers and one cable, if you have them. Write your present settings down first, so that you can go back.', 'Add a third computer. You will need a switch, and the first question will be heard by somebody it does not concern.', 'Give both computers the same address, and describe what happens. The bench warns you. A real network often does not.', 'Compare with the addresses that two real computers choose when nobody gives them any: they begin with 169.254.'],
  references: [cite('arp', 'How a MAC address is found for an IP address, and that the asked device also learns who asked.'), cite('rfcEthernetIp', 'How IP packets travel in Ethernet frames.'), cite('icmp', 'The echo request and the echo reply.'), cite('linkLocal4', 'Addresses beginning with 169.254, chosen without a server.')],
} satisfies NetworkProject
