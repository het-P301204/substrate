import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'network-access',
  title: 'A device that nobody knows',
  alert: 'New device in the server network',
  severity: 'high',
  summary: 'A hardware address that stands in no list gets an address in the network of the servers. Nobody has ordered anything. Where is it, and whose is it?',
  start: 14 * 60 + 20,
  events: [
    { id: 'link', at: 0, source: 'Switch', host: 'SW-02', text: 'Port 14 is up, 1 Gbit/s.', matters: true, why: 'Port 14 leads to a socket in the meeting room. It has been unused since the move, and somebody has just plugged something in.' },
    { id: 'dhcp', at: 0, source: 'Address service', host: 'DC-01', text: '192.168.30.77 given to 00:00:5e:00:53:c4. Name: “raspberrypi”.', matters: true, why: 'A tiny computer, by its default name. The address is from the network of the servers, and that is the real surprise.' },
    { id: 'guest', at: 4, source: 'Wi-Fi', host: 'AP-03', text: 'New phone in the guest network.', matters: false, why: 'A visitor. The guest network exists for this, and leads nowhere else.' },
    { id: 'arp', at: 6, source: 'Network sensor', host: 'SW-02', text: '192.168.30.77 asked for all 254 addresses of its network within 5 seconds.', matters: true, why: 'It wants to know who is there. Few ordinary devices do that, and never in five seconds.' },
    { id: 'ports', at: 9, source: 'Network sensor', host: 'SW-02', text: '192.168.30.77 tried 1,000 ports on FS-01, and then on DC-01.', matters: true, why: 'Now it wants to know what the servers offer. This is no longer a forgotten toy.' },
    { id: 'monitor', at: 10, source: 'Network sensor', host: 'MON-01', text: 'MON-01 asked 41 devices for their state.', matters: false, why: 'The company’s own watching tool, once every five minutes. It looks a little like a scan, and stands in the list of exceptions.' },
    { id: 'try', at: 13, source: 'Windows log', host: 'FS-01', text: 'Sign-in failed, 6 times: account “admin”, from 192.168.30.77.', matters: true, why: 'This account does not exist here. Somebody is guessing.' },
    { id: 'scan', at: 15, source: 'Windows log', host: 'FS-01', user: 'svc-scan', text: 'Sign-in failed: password expired.', matters: false, why: 'The scanner again. Known since the morning.' },
    { id: 'door', at: 16, source: 'Door system', host: 'DOOR-1', text: '14:15: visitor card 3 opened the door to the offices.', matters: true, why: 'Five minutes before the socket became active. Two logs that have never been put side by side.' },
    { id: 'meeting', at: 17, source: 'Calendar', host: 'mail.northwind.example', text: 'Meeting room, 14:00 to 15:00: “Offer for new ovens”, two visitors.', matters: false, why: 'The visit is real and was announced. It explains the card, not the device.' },
    { id: 'oven', at: 19, source: 'Device network', host: 'OVEN-02', text: 'Update installed, restarted.', matters: false, why: 'Arranged with the maker, and in another network.' },
    { id: 'out', at: 21, source: 'Firewall', host: 'FW-01', text: '192.168.30.77 to 198.51.100.90, port 443: refused. Servers may only reach listed addresses.', matters: true, why: 'It wants to call home, and the rule for servers stops it. This rule has just prevented a permanent way in.' },
    { id: 'laptop', at: 24, source: 'Address service', host: 'DC-01', text: '192.168.10.61 given to FIN-LT-09.', matters: false, why: 'A new laptop, ordered and entered in the list last week. New does not mean unknown.' },
    { id: 'retry', at: 26, source: 'Firewall', host: 'FW-01', text: '192.168.30.77 to 198.51.100.90, refused, 12 times.', matters: true, why: 'It keeps trying. So it runs by itself, and nobody has to sit next to it.' },
  ],
  decisions: [
    { phase: 'triage', question: 'How do you find the device in the building?', answers: [
      { text: 'Walk through all rooms and look under the desks', why: 'You will find it, perhaps this afternoon. The network knows it at once.' },
      { text: 'Send it a message and ask for its owner', why: 'Whoever put it there would be warned.' },
      { text: 'Ask the switch on which port this address was learned', right: true, why: 'The switch keeps a table of address and port, and the wiring plan leads from port 14 to the socket in the meeting room.' },
    ] },
    { phase: 'containment', question: 'You know the port. What do you do first?', answers: [
      { text: 'Switch off port 14', right: true, why: 'One command, and it is cut off without anybody noticing in the room. After that you can walk over in peace.' },
      { text: 'Attack it in return, to see what is stored on it', why: 'Breaking into a device of somebody else is forbidden even then, and you would destroy evidence.' },
      { text: 'Switch off FS-01 and DC-01, so that nothing can be reached', why: 'You would do the damage yourself. The attempts have failed so far.' },
    ] },
    { phase: 'containment', question: 'You stand in front of it. A small box behind the cupboard, with a light on. And now?', answers: [
      { text: 'Pull the plug and put it into the drawer', why: 'Later nobody can say who had it when, and what was changed.' },
      { text: 'Connect it to your own laptop, and have a look at its files', why: 'You might change it, and it might change your laptop. Reading is a job for a copy, with tools that cannot write.' },
      { text: 'Photograph it, note time and place, then secure it with a witness', right: true, why: 'This is where the chain of custody begins. From now on it is written down who has it.' },
    ] },
    { phase: 'eradication', question: 'The box is gone. Is that all?', answers: [
      { text: 'Yes. No sign-in worked, and it did not reach the outside', why: 'Probably. But where one was hidden there may be two.' },
      { text: 'Look for other unknown addresses and for sign-ins from this one', right: true, why: 'Compare the tables of all switches with the inventory. It takes half an hour, and settles the matter.' },
      { text: 'Give all servers new addresses, so that its knowledge is worthless', why: 'Much work for little: the next scan would take nine minutes again.' },
    ] },
    { phase: 'recovery', question: 'What has to be true before the socket is used again?', answers: [
      { text: 'It leads to the guest network, and unknown devices get no further', right: true, why: 'Then the next box is only a box. This also repairs the real mistake: a socket in a meeting room led straight to the servers.' },
      { text: 'It is hidden behind a cover with a screw, so that visitors do not see it', why: 'A screwdriver costs two euros.' },
      { text: 'Nothing. The port was not to blame', why: 'It was exactly the port that gave a stranger a place among the servers.' },
    ] },
    { phase: 'lessons', question: 'Which measure worked today, and should be extended?', answers: [
      { text: 'The secret name of the administrator account, which nobody could guess', why: 'It is no secret and no protection. The guesses failed because no account here is called “admin”. That stops a blind guess and nothing more: whoever can sign in at all can usually read the real name.' },
      { text: 'The rule that servers only reach listed addresses', right: true, why: 'It stopped the call home, and it reported it. Such a rule for the device network would be the next step.' },
      { text: 'The address service, because it gave the device an address so quickly', why: 'That was part of the problem. It would better give unknown devices none in this network.' },
    ] },
  ],
  story: 'After the move a socket in the meeting room was still connected to the network of the servers. A person with a visitor card plugged in a small computer behind the cupboard. It looked round, guessed a few names, and tried to open a connection to the outside, by which somebody could have come back later. That one connection was refused, because servers may only speak to listed addresses. Who it was remains open. A call to the maker of the ovens showed that only one of the two visitors works there. The police have the box, the photographs and the logs.',
  techniques: [{ id: 'T1200', name: 'Hardware Additions' }, { id: 'T1018', name: 'Remote System Discovery' }, { id: 'T1046', name: 'Network Service Discovery' }, { id: 'T1110.001', name: 'Brute Force: Password Guessing' }],
  prevent: ['Unused ports are switched off, and the list is checked after every move.', 'A device has to prove itself at the socket (802.1X) before it gets into an inner network.', 'Sockets in rooms with visitors lead to the guest network.', 'Servers reach only listed addresses outside.'],
  detect: ['An alarm for every new hardware address in the network of the servers.', 'A sensor that notices when one machine asks for many others.', 'Door log and network log with the same clock, so that they can be laid side by side.'],
  topic: 'network-defence',
  references: [cite('nistIds', 'What sensors in a network can see.'), cite('ieee8021x', 'Devices that have to prove themselves at the socket.'), cite('cisaChainCustody', 'Why it is written down who had a piece of evidence.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
