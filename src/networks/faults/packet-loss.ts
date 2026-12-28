import type { Fault } from '../types'

export default {
  id: 'packet-loss',
  title: 'Packets go missing',
  report: '“Calls break up into pieces. Websites are slow, but they do load.”',
  diagram: {
    label: 'A computer at a desk, joined by a wall socket to a switch, a router and the internet, with a second desk beside it.',
    nodes: { pc: ['Your computer', 0, 0, 'machines'], wall: ['Cable and wall socket', 1, 0, 'matter'], sw: ['Switch', 2, 0, 'connection'], router: ['Router 10.4.0.1', 3, 0, 'connection'], mate: ['Desk beside you', 2, 1, 'machines'], net: ['Internet', 3, 1, 'connection'] },
    links: ['pc<>wall', 'wall<>sw', 'mate<>sw', 'sw<>router', 'router<>net'],
  },
  tests: [
    { id: 'near', name: 'Ping the router a hundred times', command: 'ping -c 100 10.4.0.1', output: '64 bytes from 10.4.0.1: icmp_seq=11 ttl=64 time=0.41 ms\n64 bytes from 10.4.0.1: icmp_seq=13 ttl=64 time=0.39 ms\n…\n100 packets transmitted, 92 received, 8% packet loss, time 101340ms\nrtt min/avg/max/mdev = 0.36/0.43/0.71/0.05 ms', says: 'Eight of a hundred are lost before the internet even begins, spread over the whole time. The others are quick, so nothing is overloaded.', helps: 'much' },
    { id: 'mate', name: 'The same from the desk beside you', command: 'ping -c 100 10.4.0.1', output: '100 packets transmitted, 100 received, 0% packet loss, time 101288ms', says: 'Same switch, same router, no loss. What is left is what belongs to your desk alone.', helps: 'much' },
    { id: 'counters', name: 'Read the counters of the interface', command: 'ip -s link show eth0', output: '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n    RX:  bytes   packets  errors  dropped\n     812334110    690112   58231        0\n    TX:  bytes   packets  errors  dropped\n      90123771    401220       0        0', says: 'More than 58,000 received frames were damaged and thrown away. On a sound cable this number stays at zero or very near.', helps: 'much' },
    { id: 'speed', name: 'Ask which speed the link agreed on', command: 'cat /sys/class/net/eth0/speed', output: '100', says: 'Both ends can do 1,000 and settled on 100 Mbit/s. That needs only two of the four pairs. At least one pair does not work.', helps: 'much' },
    { id: 'wifi', name: 'Unplug the cable and use Wi-Fi', command: 'ping -c 100 10.4.0.1', output: '100 packets transmitted, 100 received, 0% packet loss, time 101502ms', says: 'The computer and its programs are fine. Without the cable the trouble is gone.', helps: 'much' },
    { id: 'way', name: 'Look for losses along the whole way', command: 'mtr -r -c 100 198.51.100.10', output: 'HOST: desk             Loss%   Snt   Avg\n  1. 10.4.0.1           8.0%   100   0.4\n  2. 192.0.2.1          8.0%   100   9.8\n  3. 198.51.100.10      9.0%   100  21.3', says: 'The loss begins at the first step and stays about the same up to the end. The first step with loss that continues is the place to look.', helps: 'some' },
    { id: 'names', name: 'Look up a name', command: 'dig example.com +short', output: '203.0.113.80', says: 'Names work. A single small question gets through with some luck, even with 8% loss.', helps: 'little' },
  ],
  causes: [
    { text: 'The provider’s line loses packets.', why: 'The loss shows up on the way to the router already, which is inside the building.' },
    { text: 'The network is overloaded.', why: 'Then the delay would rise before packets are lost. It stays at 0.4 ms.' },
    { text: 'The cable or the wall socket of this desk is damaged.', right: true, why: 'Damaged frames on receiving, a link that fell back to 100 Mbit/s, no loss by Wi-Fi and none at the next desk. All four point to the same few metres.' },
    { text: 'The router is broken.', why: 'The desk beside you uses the same router without loss.' },
    { text: 'The call service has trouble.', why: 'It would not change a counter on your own network card.' },
  ],
  repair: 'Replace the short cable between computer and wall by a tested one, and watch the error counter: it must stop rising. If it does not, use another wall socket, and have the first one checked with a cable tester.',
  path: ['Ping the router: loss, so the internet is not to blame.', 'Ping it from the next desk: no loss, so it is your desk.', 'Counter and speed of the link: a damaged pair.'],
  prevent: 'Read error counters of all switch ports once a week, automatically. A cable announces its end long before anybody calls. Do not run cables under chair wheels.',
  topic: 'network-performance',
  lab: '/lab/internet/loss-and-latency',
} satisfies Fault
