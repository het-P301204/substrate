import type { Fault } from '../types'

export default {
  id: 'wrong-gateway',
  title: 'A wrong gateway',
  report: '“I can print, and I can open the file server. Nothing outside the office works, and only on my computer.”',
  diagram: {
    label: 'An office network with one switch: two computers, printer, file server and router.',
    nodes: { pc: ['Your computer 10.1.2.40', 0, 0, 'machines'], mate: ['Colleague 10.1.2.41', 0, 1, 'machines'], sw: ['Switch', 1, 0, 'connection'], files: ['File and name server 10.1.2.10', 1, 1, 'logic'], printer: ['Printer 10.1.2.20', 2, 1, 'machines'], router: ['Router 10.1.2.1', 2, 0, 'connection'], net: ['Internet', 3, 0, 'connection'] },
    links: ['pc<>sw', 'mate<>sw', 'sw<>files', 'sw<>printer', 'sw<>router', 'router<>net'],
  },
  tests: [
    { id: 'local', name: 'Ping the file server', command: 'ping 10.1.2.10', output: 'Reply from 10.1.2.10: bytes=32 time<1ms TTL=64\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)', says: 'Cable, switch port and address work. Inside its own network the computer is fine.', helps: 'some' },
    { id: 'outside', name: 'Ping an address outside', command: 'ping 198.51.100.10', output: 'Reply from 10.1.2.40: Destination host unreachable.\nReply from 10.1.2.40: Destination host unreachable.', says: 'Look who answers: 10.1.2.40 is this computer. It gives up before a single packet has left. It cannot reach the next step.', helps: 'much' },
    { id: 'settings', name: 'Read the settings', command: 'ipconfig /all', output: '   DHCP Enabled. . . . : No\n   IPv4 Address. . . . : 10.1.2.40\n   Subnet Mask . . . . : 255.255.255.0\n   Default Gateway . . : 10.1.2.254\n   DNS Servers . . . . : 10.1.2.10', says: 'Somebody typed these values by hand. The gateway is 10.1.2.254. Is that right? Only a comparison can tell.', helps: 'some' },
    { id: 'mate', name: 'Read the settings of the colleague', command: 'ipconfig /all', output: '   DHCP Enabled. . . . : Yes\n   IPv4 Address. . . . : 10.1.2.41\n   Subnet Mask . . . . : 255.255.255.0\n   Default Gateway . . : 10.1.2.1\n   DNS Servers . . . . : 10.1.2.10', says: 'The same network, and another gateway. This computer works.', helps: 'much' },
    { id: 'gateway', name: 'Ping both gateways', command: 'ping 10.1.2.254\nping 10.1.2.1', output: 'Reply from 10.1.2.40: Destination host unreachable.\n\nReply from 10.1.2.1: bytes=32 time<1ms TTL=64', says: 'Nobody lives at 10.1.2.254. The router is at 10.1.2.1 and can be reached from here.', helps: 'much' },
    { id: 'arp', name: 'Look at the neighbours', command: 'arp -a', output: '  Internet Address      Physical Address      Type\n  10.1.2.1              00-00-5e-00-53-01     dynamic\n  10.1.2.10             00-00-5e-00-53-10     dynamic\n  10.1.2.20             00-00-5e-00-53-20     dynamic', says: 'The printer, the server and the router have answered. For 10.1.2.254 there is no entry: the question “who has this address?” found nobody.', helps: 'some' },
    { id: 'name', name: 'Look up a name', command: 'nslookup example.com', output: 'Server:  files.office.example\nAddress:  10.1.2.10\n\nNon-authoritative answer:\nName:    example.com\nAddress:  203.0.113.80', says: 'Names work, because the name server is in the same network and asks outside on its own. This crosses off DNS.', helps: 'some' },
  ],
  causes: [
    { text: 'The router is down.', why: 'It answers a ping, and the colleague is online.' },
    { text: 'The name server has failed.', why: 'It answered, with an address. Pages stay away because that address cannot be reached.' },
    { text: 'The mask is wrong.', why: 'It is the same as the colleague’s. A wrong mask would also show in the other direction: some neighbours would be out of reach.' },
    { text: 'The gateway was typed in wrongly by hand.', right: true, why: 'Everything in the same network works without a gateway. Everything else needs it, and at the address entered there is nobody.' },
    { text: 'A firewall blocks this computer.', why: 'Then packets would leave and be lost. Here the computer itself says that it cannot reach the next step.' },
  ],
  repair: 'Set the computer back to automatic settings (DHCP). If it needs a fixed address, reserve one for it at the address server. Then read the settings again and ping an address outside.',
  path: ['Inside works, outside does not: suspect the way out.', 'The message comes from the computer itself, so the next step is missing.', 'Compare the gateway with that of a computer that works.'],
  prevent: 'No values typed in by hand on ordinary computers. Where a fixed address is needed, reserve it centrally, so that gateway and name server always come along.',
  topic: 'ip-addressing',
  lab: '/lab/networking/ip-addressing',
} satisfies Fault
