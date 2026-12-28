import type { Fault } from '../types'

export default {
  id: 'no-internet',
  title: 'No internet',
  report: '“Nothing loads, on any device in the house. The Wi-Fi symbol is full.”',
  diagram: {
    label: 'Phone and laptop, home router, optical terminal, provider, and everything beyond.',
    nodes: { laptop: ['Laptop', 0, 0, 'machines'], phone: ['Phone', 0, 1, 'machines'], router: ['Router 192.168.1.1', 1, 0, 'connection'], ont: ['Optical terminal', 2, 0, 'connection'], isp: ['Provider', 3, 0, 'connection'], web: ['Test address 198.51.100.10', 3, 1, 'code'] },
    links: ['laptop<>router', 'phone<>router', 'router<>ont', 'ont<>isp', 'isp<>web'],
  },
  tests: [
    { id: 'phone', name: 'Try a second device', output: 'Phone, on the same Wi-Fi: no website opens either.\nPhone, on mobile data: the same websites open.', says: 'It is not one device, and the websites themselves are fine. The fault lies in something that all devices at home share.', helps: 'much' },
    { id: 'address', name: 'Read the address of the laptop', command: 'ipconfig', output: 'Wireless LAN adapter Wi-Fi:\n   IPv4 Address. . . . : 192.168.1.34\n   Subnet Mask . . . . : 255.255.255.0\n   Default Gateway . . : 192.168.1.1', says: 'An ordinary address from the router, and a gateway. Wi-Fi and the address server work.', helps: 'some' },
    { id: 'gateway', name: 'Ping the router', command: 'ping 192.168.1.1', output: 'Reply from 192.168.1.1: bytes=32 time=2ms TTL=64\nReply from 192.168.1.1: bytes=32 time=3ms TTL=64\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)', says: 'The way to the router is good. Everything as far as there can be crossed off.', helps: 'much' },
    { id: 'outside', name: 'Ping an address outside', command: 'ping 198.51.100.10', output: 'Reply from 192.168.1.1: Destination net unreachable.\nReply from 192.168.1.1: Destination net unreachable.', says: 'The answer comes from the router itself: it knows no way out. An address was used here, so names have nothing to do with it.', helps: 'much' },
    { id: 'name', name: 'Look up a name', command: 'nslookup example.com', output: 'Server:  router.lan\nAddress:  192.168.1.1\n\n*** router.lan can’t find example.com: Server failed', says: 'The router was asked and cannot find out, because it cannot reach any other server either. This is a consequence and not the cause.', helps: 'little' },
    { id: 'status', name: 'Open the status page of the router', output: 'Internet:       not connected\nAddress:        none\nLink to line:   1 Gbit/s, cable connected\nLast change:    today, 17:42', says: 'The router is well and connected to the terminal, but it has not received an address since 17:42.', helps: 'much' },
    { id: 'lights', name: 'Look at the lights of the optical terminal', output: 'POWER   green\nPON     off\nLOS     red, blinking\nLAN     green', says: 'LOS means loss of signal: no light arrives on the fibre. The cause is the fibre or the provider, and no setting at home can change it.', helps: 'much' },
  ],
  causes: [
    { text: 'The Wi-Fi is too weak.', why: 'All four pings to the router came back in 2 to 3 ms. The Wi-Fi symbol was right about the Wi-Fi. It just says nothing about what comes after it.' },
    { text: 'The name server has failed.', why: 'Names do fail, but an address outside is unreachable too. Repairing DNS would change nothing.' },
    { text: 'No light arrives on the provider’s fibre.', right: true, why: 'Router and terminal work, and the terminal reports a loss of signal. A cut or bent fibre, or a fault at the provider, looks exactly like this.' },
    { text: 'The laptop has a wrong address.', why: 'Address, mask and gateway are right, and the phone has the same trouble.' },
    { text: 'The router is broken.', why: 'It answers, hands out addresses and shows its status page. It only has nothing to pass packets to.' },
  ],
  repair: 'Check that the thin fibre cable is plugged in and not bent sharply, without looking into its end. Restart the terminal once. If LOS stays red, report it to the provider and mention that light. Until then a phone can share its mobile connection.',
  path: ['Second device: the same, so it is not the laptop.', 'Ping the router: good, so it is not the Wi-Fi.', 'Ping an address outside: the router says that it knows no way.', 'Lights of the terminal: no signal on the fibre.'],
  prevent: 'You cannot prevent a cut fibre. You can note the fault number of the provider on paper, know which light means what, and try out sharing the connection of a phone before you need it.',
  topic: 'network-operations',
  lab: '/lab/networking/home-network',
} satisfies Fault
