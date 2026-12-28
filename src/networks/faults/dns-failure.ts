import type { Fault } from '../types'

export default {
  id: 'dns-failure',
  title: 'Names do not work',
  report: '“No website opens, but my game is still connected.”',
  diagram: {
    label: 'A computer, a router and a small name filter at home, with a web server outside.',
    nodes: { pc: ['Computer 192.168.1.40', 0, 0, 'machines'], router: ['Router 192.168.1.1', 1, 0, 'connection'], net: ['Internet', 2, 0, 'connection'], dns: ['Name filter 192.168.1.53', 1, 1, 'code'], other: ['Other name server 198.51.100.53', 2, 1, 'code'], web: ['example.com', 3, 0, 'code'] },
    links: ['pc<>router', 'pc<>dns: names', 'router<>net', 'net<>other', 'net<>web'],
  },
  tests: [
    { id: 'address', name: 'Ping an address outside', command: 'ping 203.0.113.80', output: 'Reply from 203.0.113.80: bytes=32 time=21ms TTL=54\nReply from 203.0.113.80: bytes=32 time=20ms TTL=54\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)', says: 'The line works, there and back. Whatever fails, it is not the connection.', helps: 'much' },
    { id: 'name', name: 'Ping the same machine by name', command: 'ping example.com', output: 'Ping request could not find host example.com. Please check the name and try again.', says: 'Not one packet was sent. The computer never found out where to send it.', helps: 'much' },
    { id: 'lookup', name: 'Ask the name server', command: 'nslookup example.com', output: 'DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  192.168.1.53\n\n*** Request to UnKnown timed-out', says: 'The server that this computer asks is 192.168.1.53, and it does not answer at all. An answer such as “no such name” would mean something else.', helps: 'much' },
    { id: 'second', name: 'Ask another name server', command: 'nslookup example.com 198.51.100.53', output: 'Server:  resolver.example.net\nAddress:  198.51.100.53\n\nNon-authoritative answer:\nName:    example.com\nAddress:  203.0.113.80', says: 'The name exists and can be found. Only the first server is out of order.', helps: 'much' },
    { id: 'settings', name: 'Read all settings', command: 'ipconfig /all', output: '   DHCP Enabled. . . . : Yes\n   IPv4 Address. . . . : 192.168.1.40\n   Default Gateway . . : 192.168.1.1\n   DHCP Server . . . . : 192.168.1.1\n   DNS Servers . . . . : 192.168.1.53', says: 'The router hands out 192.168.1.53 as the only name server. So every device in the house has the same trouble.', helps: 'some' },
    { id: 'box', name: 'Ping the name server', command: 'ping 192.168.1.53', output: 'Reply from 192.168.1.40: Destination host unreachable.\nReply from 192.168.1.40: Destination host unreachable.', says: 'Nobody at home answers for this address. The small box with the name filter is off, or its cable is out.', helps: 'much' },
    { id: 'speed', name: 'Run a speed test', output: 'The page of the speed test does not open.', says: 'It needs a name as well. This tells you nothing new.', helps: 'little' },
  ],
  causes: [
    { text: 'The name filter at 192.168.1.53 is off, and it is the only name server.', right: true, why: 'It answers neither a question nor a ping, and another server finds the name at once.' },
    { text: 'The line to the internet is down.', why: 'An address outside answers in 21 ms. The game proves the same: it found its server earlier and does not have to ask again.' },
    { text: 'The website has moved or no longer exists.', why: 'Another name server gives an address, and that address answers. Besides, no website opens at all.' },
    { text: 'A firewall blocks the web.', why: 'The attempt fails before any connection begins. The message complains about the name, not about a connection.' },
    { text: 'The computer has a wrong gateway.', why: 'Then an address outside could not answer.' },
  ],
  repair: 'Switch the box on again, or plug in its cable. If that takes time, enter the router itself or the provider’s server as the name server in the settings of the router, then renew the settings of the devices.',
  path: ['Ping an address: it works, so the line is fine.', 'Ping a name: it fails, so names are the trouble.', 'Ask the server directly: silence.', 'Ask another one: an answer. So it is that one server.'],
  prevent: 'Hand out two name servers, or let the router stand in. A box that everybody depends on deserves a label that says so.',
  topic: 'dns',
  lab: '/lab/networking/dns-resolution',
} satisfies Fault
