import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'iot-compromise',
  title: 'The oven that scans the network',
  alert: 'A device of the bakery tries many addresses',
  severity: 'high',
  summary: 'OVEN-02 normally talks to one server of its maker and to nobody else. Since a quarter past five it has been knocking at every door in its network. It is also full of bread.',
  start: 5 * 60 + 14,
  events: [
    { id: 'net', at: 0, source: 'Firewall', host: 'OVEN-02', text: 'Connection from outside accepted: 203.0.113.7 to 192.168.50.12, port 23.', matters: true, why: 'Port 23 is Telnet, an old way to control devices, without encryption. That it can be reached from the internet is the first mistake.' },
    { id: 'prog', at: 1, source: 'Device network', host: 'OVEN-01', text: 'Program “wheat rolls” started.', matters: false, why: 'The neighbouring oven works normally.' },
    { id: 'login', at: 1, source: 'Device log', host: 'OVEN-02', user: 'service', text: 'Signed in at the first attempt, with the factory password.', matters: true, why: 'No guessing was needed. The password stands in the manual, and the manual stands on the internet.' },
    { id: 'get', at: 2, source: 'Firewall', host: 'OVEN-02', text: 'Fetched a file of 74 kB from 203.0.113.7.', matters: true, why: 'The maker sends updates once in a quarter, from another address, and they are a hundred times larger.' },
    { id: 'thermo', at: 5, source: 'Device network', host: 'TEMP-04', text: 'No reading for 10 minutes.', matters: false, why: 'The battery of the sensor in the cold store is nearly empty. It has announced this for a week.' },
    { id: 'scan', at: 6, source: 'Network sensor', host: 'OVEN-02', text: 'Port 23 tried on 254 addresses of the device network.', matters: true, why: 'It looks for others of its kind. This is how such programs spread.' },
    { id: 'cam', at: 7, source: 'Device log', host: 'CAM-02', text: 'Sign-in refused, 60 times, from 192.168.50.12.', matters: true, why: 'The camera was given a password of its own when it was installed. That stops it here.' },
    { id: 'fwd', at: 8, source: 'Firewall', host: 'OVEN-02', text: 'Connection to 192.168.30.20 (FS-01) refused.', matters: true, why: 'The device network may not reach the servers. This one rule keeps the problem in the bakery.' },
    { id: 'heat', at: 12, source: 'Device network', host: 'OVEN-02', text: '231 °C, set to 230 °C.', matters: false, why: 'The baking goes on as it should. The control of the heat is a separate circuit. That is important for the next decision.' },
    { id: 'maker', at: 15, source: 'Firewall', host: 'OVEN-01', text: 'Daily report sent to the maker, 40 kB.', matters: false, why: 'Agreed in the contract, every day at the same time.' },
    { id: 'flood', at: 19, source: 'Firewall', host: 'OVEN-02', text: '9,000 packets a second to 198.51.100.250, an address outside.', matters: true, why: 'Now it takes part in an attack on somebody else. The company is not only a victim any more, but also a source.' },
    { id: 'phone', at: 21, source: 'Telephone', host: 'bakery', text: '“The internet is slow. The orders do not load.”', matters: true, why: 'The flood fills the line. For the people in the bakery this is the first thing they notice.' },
    { id: 'wifi', at: 24, source: 'Wi-Fi', host: 'AP-01', text: 'Two scanners in the storeroom signed in again.', matters: false, why: 'They lost the connection because of the full line, and came back.' },
    { id: 'printer', at: 26, source: 'Updates', host: 'PRN-LABEL', text: 'New firmware available.', matters: false, why: 'A note that has stood there for days. It should be installed, but it is not the cause.' },
  ],
  decisions: [
    { phase: 'triage', question: 'There are 48 loaves in the oven. What do you have to know before you touch it?', answers: [
      { text: 'Which program is running in its memory', why: 'Interesting, and nobody will know it this morning.' },
      { text: 'Whether it controls its heat without the network', right: true, why: 'With machines, people come before data. The head baker knows: the control is a circuit of its own, and the emergency stop works by hand.' },
      { text: 'How old it is, and whether the warranty is still valid', why: 'A question for the call to the maker, later in the morning.' },
    ] },
    { phase: 'containment', question: 'The oven can bake without the network. What now?', answers: [
      { text: 'Take out its network cable, and let it bake', right: true, why: 'The flood and the search end at once. The loaves are done in half an hour, and after that the oven can be examined.' },
      { text: 'Switch the oven off at the main switch immediately', why: 'A sudden stop at 230 degrees is a matter for the head baker, not for the network. And it erases the only traces.' },
      { text: 'Block only the attacked address at the firewall', why: 'The next order names another address. And it goes on looking for neighbours.' },
    ] },
    { phase: 'eradication', question: 'How does the oven become clean?', answers: [
      { text: 'Restart it. Such programs often live only in memory', why: 'Often true. But the same open door and the same password would bring it back within minutes.' },
      { text: 'New firmware, new password, then close port 23', right: true, why: 'In this order, and without a connection to the internet. If the maker cannot switch Telnet off, the network has to do it.' },
      { text: 'Replace the whole control unit with a new one from the maker', why: 'It would come with the same factory password.' },
    ] },
    { phase: 'eradication', question: 'Why could the oven be reached from outside at all?', answers: [
      { text: 'Because somebody broke through the firewall', why: 'The log shows an accepted connection. Nothing was broken.' },
      { text: 'Because it was given a public address by the provider', why: 'Its address 192.168.50.12 is a private one. Somebody has to pass connections on to it.' },
      { text: 'Because a rule for remote service passed the port on', right: true, why: 'Set up for the installation, and forgotten. Look for others: there were two more, for the old camera and for the heating.' },
    ] },
    { phase: 'recovery', question: 'How does the maker get in for service from now on?', answers: [
      { text: 'Through the same port, but with a longer password', why: 'Telnet sends it readable for everybody on the way. And the port stays visible to the whole world.' },
      { text: 'Through a VPN that somebody opens when it is needed', right: true, why: 'With a second factor, for this one device, and it ends by itself after some hours.' },
      { text: 'Not at all any more', why: 'Safe, but then a technician has to come for every fault, while the dough is waiting.' },
    ] },
    { phase: 'lessons', question: 'Which sentence belongs in the next contract for a machine?', answers: [
      { text: '“The device is secure.”', why: 'Nobody can check that, and nobody is held to it.' },
      { text: '“The maker is liable for every attack over the internet.”', why: 'No maker will sign it, and it would not stop an attack.' },
      { text: '“No common password, updates until a named year, and a list of open ports.”', right: true, why: 'Three points that can be checked. The European standard EN 303 645 asks for the first, and for a published period of updates.' },
    ] },
  ],
  story: 'Two years ago a technician opened a port so that the maker could look at the oven from afar. Since then a computer with a known password had stood on the internet. Programs that search for exactly this found it on an ordinary morning. The oven became part of a botnet, a crowd of devices that attack others on command. Two things kept it small: the camera had a password of its own, and the network of the devices was separated from the servers. The bread was good.',
  techniques: [{ id: 'T1133', name: 'External Remote Services' }, { id: 'T1078.001', name: 'Valid Accounts: Default Accounts' }, { id: 'T1105', name: 'Ingress Tool Transfer' }, { id: 'T1046', name: 'Network Service Discovery' }, { id: 'T1498.001', name: 'Network Denial of Service: Direct Network Flood' }],
  prevent: ['Every device gets a password of its own on the day it is installed.', 'No port is passed on to a device. Remote service goes through a VPN.', 'Devices live in a network of their own, and reach only the addresses that they need.', 'A list of all devices, with the date until which each gets updates.'],
  detect: ['For each device a short list of the addresses it talks to. Everything else raises an alarm.', 'An alarm when a device speaks to its neighbours.', 'A monthly look from outside at your own address: which ports answer?'],
  topic: 'iot-security',
  references: [cite('etsi303645', 'No universal default passwords, and a published period of support.'), cite('nist800213', 'What an organisation should ask of the devices that it buys.'), cite('nistOt', 'Why the safety of people and plant comes first with machines.'), cite('nistDdos', 'How floods work, and how a network avoids being their source.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
