import type { Fault } from '../types'

export default {
  id: 'mtu-problem',
  title: 'Small things work, large ones do not',
  report: '“Since we use the VPN I can log in to the server, but the moment a long list appears it hangs.”',
  diagram: {
    label: 'A laptop at home sends packets inside a VPN tunnel over a line that carries at most 1,492 bytes, to the gateway and the server.',
    nodes: { laptop: ['Laptop with VPN, 1,440 inside', 0, 0, 'machines'], router: ['Router at home', 1, 0, 'connection'], line: ['Line: at most 1,492', 2, 0, 'matter'], gw: ['VPN gateway', 2, 1, 'connection'], fw: ['Company’s firewall', 3, 0, 'connection'], server: ['Server 10.10.0.5', 1, 1, 'logic'] },
    links: ['laptop<>router', 'router<>line', 'line<>fw', 'fw<>gw', 'gw<>server'],
  },
  tests: [
    { id: 'small', name: 'Ping the server', command: 'ping -c 4 10.10.0.5', output: '64 bytes from 10.10.0.5: icmp_seq=1 ttl=63 time=24.1 ms\n4 packets transmitted, 4 received, 0% packet loss', says: 'Tunnel, route and server work. These packets are 84 bytes long, though.', helps: 'some' },
    { id: 'login', name: 'Log in, and show a long list', command: 'ssh ada@10.10.0.5\nls -l /usr/bin', output: 'ada@server:~$ ls -l /usr/bin\n(nothing more)', says: 'Prompt and typing are small packets. The list fills large ones, and exactly then it stops. Remember this pattern.', helps: 'much' },
    { id: 'fits', name: 'Ping with 1,432 bytes, not to be divided', command: 'ping -M do -s 1404 -c 3 10.10.0.5', output: '1412 bytes from 10.10.0.5: icmp_seq=1 ttl=63 time=25.0 ms\n3 packets transmitted, 3 received, 0% packet loss', says: '1,404 bytes of data, 8 of ICMP and 20 of IP make 1,432. This size gets through.', helps: 'much' },
    { id: 'big', name: 'Ping with 1,440 bytes, not to be divided', command: 'ping -M do -s 1412 -c 3 10.10.0.5', output: '3 packets transmitted, 0 received, 100% packet loss', says: 'Eight bytes more, and nothing comes back, not even an error message. The border lies between 1,432 and 1,440.', helps: 'much' },
    { id: 'interface', name: 'Read the size that the tunnel promises', command: 'ip link show vpn0', output: '7: vpn0: <POINTOPOINT,NOARP,UP,LOWER_UP> mtu 1440 state UNKNOWN', says: 'The laptop believes that 1,440 bytes fit. This VPN adds 60 bytes to each packet. That makes 1,500 outside, and the line at home carries only 1,492.', helps: 'much' },
    { id: 'without', name: 'Load something large without the VPN', command: 'curl -o /dev/null -w "%{size_download}\\n" https://example.org/large-file', output: '104857600', says: 'A hundred megabytes arrive without trouble. The line is fine, and only what goes through the tunnel is affected.', helps: 'some' },
    { id: 'office', name: 'Ask a colleague at another home', output: 'Colleague, with cable television internet: “Works for me.”', says: 'Same VPN, same server, another line. That one carries full packets of 1,500 bytes. That fits the suspicion.', helps: 'some' },
  ],
  causes: [
    { text: 'The server is overloaded.', why: 'It answers every small request in 24 ms, and colleagues work on it.' },
    { text: 'The packets in the tunnel are too large for the line, and the message that would say so gets lost.', right: true, why: '1,440 inside and 60 around it make 1,500. The line uses PPPoE and carries 1,492. A router on the way drops the packet and reports it by ICMP, and a firewall that blocks all ICMP hides the report from the sender.' },
    { text: 'The VPN breaks off again and again.', why: 'Then the login and the pings would stop too. They continue while the list hangs.' },
    { text: 'The line loses packets.', why: 'Loss does not ask for the size. Here 1,432 bytes always arrive and 1,440 never.' },
    { text: 'The firewall blocks the protocol of the login.', why: 'The login works. A firewall decides by address and port, and those are the same for large and small packets.' },
  ],
  repair: 'Set the MTU of the tunnel to 1,420 or a little less: 1,420 and 60 make 1,480, which fits. Where you cannot set it on each laptop, let the gateway lower the segment size that TCP agrees on (MSS clamping). And let the ICMP message “packet too big” through the firewall.',
  path: ['Small works, large hangs: think of packet size at once.', 'Ping with rising sizes that may not be divided, until it fails.', 'Compare the border with the MTU of the tunnel, plus what the tunnel adds.'],
  prevent: 'Never block all ICMP. Choose the MTU of a tunnel with some reserve, and test every new VPN with a large file and not only with a ping.',
  topic: 'nat',
  lab: '/lab/internet/vpn-tunnel',
} satisfies Fault
