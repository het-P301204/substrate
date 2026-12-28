import type { Fault } from '../types'

export default {
  id: 'ip-conflict',
  title: 'Two devices, one address',
  report: '“It works for a few minutes, then it stops, then it works again.”',
  diagram: {
    label: 'A laptop, a desktop computer and an old printer on one switch behind a router.',
    nodes: { laptop: ['Laptop 192.168.1.120', 0, 0, 'machines'], printer: ['Printer', 0, 1, 'machines'], sw: ['Switch in the router', 1, 0, 'connection'], router: ['Router 192.168.1.1', 2, 0, 'connection'], desktop: ['Desktop computer', 1, 1, 'machines'], net: ['Internet', 3, 0, 'connection'] },
    links: ['laptop<>sw', 'printer<>sw', 'desktop<>sw', 'sw<>router', 'router<>net'],
  },
  tests: [
    { id: 'long', name: 'Ping the router for a while', command: 'ping -n 200 192.168.1.1', output: 'Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64\nRequest timed out.\nRequest timed out.\n…\n    Packets: Sent = 200, Received = 118, Lost = 82 (41% loss)', says: 'The losses come in long stretches: perfect for a minute, nothing for the next. That does not look like a weak signal or a bad cable, which lose a packet here and there.', helps: 'some' },
    { id: 'other', name: 'The same ping from the desktop computer', command: 'ping -n 200 192.168.1.1', output: '    Packets: Sent = 200, Received = 200, Lost = 0 (0% loss)', says: 'Router and switch are fine. Only the laptop is affected.', helps: 'some' },
    { id: 'arp', name: 'Ask twice who has the laptop’s address, from the desktop', command: 'arp -a', output: '14:02   192.168.1.120   00-00-5e-00-53-2a   dynamic\n14:06   192.168.1.120   00-00-5e-00-53-77   dynamic', says: 'One address, two hardware addresses within four minutes. So two devices answer for it.', helps: 'much' },
    { id: 'mac', name: 'Read the laptop’s own hardware address', command: 'ipconfig /all', output: '   Physical Address. . : 00-00-5E-00-53-2A\n   DHCP Enabled. . . . : Yes\n   IPv4 Address. . . . : 192.168.1.120\n   DHCP Server . . . . : 192.168.1.1', says: 'The laptop is the one ending in 2A, and it got its address properly from the router. The one ending in 77 is somebody else.', helps: 'much' },
    { id: 'unplug', name: 'Switch the laptop off, and ping its address', command: 'ping 192.168.1.120', output: 'Reply from 192.168.1.120: bytes=32 time=4ms TTL=255\nReply from 192.168.1.120: bytes=32 time=4ms TTL=255', says: 'The laptop is off, and its address answers. That is proof. The starting value of 255 for the time to live is common in printers and network boxes, and is a hint, not more.', helps: 'much' },
    { id: 'leases', name: 'Read the list of addresses in the router', output: 'Range: 192.168.1.100 to 192.168.1.200\n192.168.1.120   laptop    00-00-5E-00-53-2A   11 h left\n192.168.1.131   desktop   00-00-5E-00-53-31    9 h left', says: 'The router knows nothing of a second device at .120. Somebody gave it that address by hand, from the middle of the range that the router lends.', helps: 'some' },
    { id: 'line', name: 'Run a speed test', output: 'First try: 96 Mbit/s. Second try: did not finish.', says: 'It shows what you already know: at times it works.', helps: 'little' },
  ],
  causes: [
    { text: 'The Wi-Fi or cable of the laptop is bad.', why: 'A bad link loses packets at any time and in small numbers. It does not make a switched-off laptop answer.' },
    { text: 'The printer has the same address, entered by hand from the router’s range.', right: true, why: 'Two hardware addresses answer for one IP address, and the router lent it to only one of them. When the printer sleeps, everything works. When it wakes up, the others send to it instead of the laptop.' },
    { text: 'The router runs out of addresses.', why: 'It has lent two out of a hundred. Then a new device would also get no address at all, and not a disturbed one.' },
    { text: 'The line of the provider keeps breaking.', why: 'The desktop computer loses nothing, and the ping went only as far as the router.' },
    { text: 'Someone is attacking the network.', why: 'A deliberate deception with ARP does look similar, so the thought is right. Here the second device is found quickly, answers openly, and is a printer in the hall.' },
  ],
  repair: 'Find the device ending in 77, here by the network page that the printer can print itself. Give it an address outside the range the router lends, or set it to automatic and reserve one for it in the router. Then restart the network of the laptop.',
  path: ['Long good and long bad stretches, on one device only.', 'Ask a neighbour for the hardware address behind the IP address, twice.', 'Two answers. The one that is not the laptop is the culprit.'],
  prevent: 'Addresses that are typed in by hand belong outside the range that is lent. Better still, let the router reserve them: then there is one list, and it is always right.',
  topic: 'dhcp',
  lab: '/lab/networking/dhcp-assignment',
} satisfies Fault
