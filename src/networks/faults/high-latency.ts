import type { Fault } from '../types'

export default {
  id: 'high-latency',
  title: 'Everything takes too long',
  report: '“In the evening every click takes a second. The speed test says that all is well.”',
  diagram: {
    label: 'A laptop and a storage box at home share a router and the line to the provider.',
    nodes: { laptop: ['Laptop', 0, 0, 'machines'], nas: ['Storage box 192.168.1.30', 0, 1, 'logic'], router: ['Router 192.168.1.1', 1, 0, 'connection'], line: ['Line: 100 down, 20 up', 2, 0, 'matter'], isp: ['Provider 192.0.2.1', 3, 0, 'connection'], backup: ['Backup service', 3, 1, 'connection'] },
    links: ['laptop<>router', 'nas<>router', 'router<>line', 'line<>isp', 'isp<>backup'],
  },
  tests: [
    { id: 'speed', name: 'Repeat the speed test, and read all of it', output: 'Download:             95 Mbit/s\nUpload:              0.6 Mbit/s\nDelay, idle:         615 ms', says: 'The large number is fine, and people read only that one. Upload and delay are far off: this line has 20 Mbit/s up.', helps: 'some' },
    { id: 'near', name: 'Ping the router', command: 'ping 192.168.1.1', output: 'Reply from 192.168.1.1: bytes=32 time=2ms TTL=64\nReply from 192.168.1.1: bytes=32 time=2ms TTL=64', says: 'At home everything is quick. The delay arises after the router.', helps: 'much' },
    { id: 'route', name: 'Trace the way', command: 'tracert -d 198.51.100.10', output: '  1     2 ms     2 ms     2 ms  192.168.1.1\n  2   612 ms   604 ms   621 ms  192.0.2.1\n  3   615 ms   618 ms   609 ms  198.51.100.1\n  4   620 ms   613 ms   617 ms  198.51.100.10', says: 'The jump comes between the first and the second step, and stays. So the packets wait on your own line, not somewhere far away.', helps: 'much' },
    { id: 'morning', name: 'Ping again in the morning', command: 'ping 198.51.100.10', output: 'Reply from 198.51.100.10: bytes=32 time=18ms TTL=56\nReply from 198.51.100.10: bytes=32 time=17ms TTL=56', says: 'The same way takes 18 ms at other times. Distance and equipment are fine. Something fills the line in the evening.', helps: 'some' },
    { id: 'devices', name: 'Look in the router at who is sending', output: 'Device            Down          Up\nlaptop            0.1 Mbit/s    0.0 Mbit/s\nstorage box       0.3 Mbit/s   19.4 Mbit/s\nphone             0.0 Mbit/s    0.0 Mbit/s', says: 'The storage box takes the entire upload. It has a backup set for every evening.', helps: 'much' },
    { id: 'pause', name: 'Pause the backup, and ping once more', command: 'ping 198.51.100.10', output: 'Reply from 198.51.100.10: bytes=32 time=18ms TTL=56\nReply from 198.51.100.10: bytes=32 time=18ms TTL=56', says: 'Down from 617 to 18 ms within a second. One change, one effect: this is the cause.', helps: 'much' },
    { id: 'wifi', name: 'Check the Wi-Fi signal', output: 'Signal −48 dBm, 5 GHz, link 866 Mbit/s', says: 'Excellent, and the ping to the router had said so already.', helps: 'little' },
  ],
  causes: [
    { text: 'The line is too slow for the household.', why: 'It carries what was promised in both directions. Even a much faster line would fill up, only a little later.' },
    { text: 'The Wi-Fi is overloaded.', why: 'The router answers in 2 ms over the same Wi-Fi.' },
    { text: 'The websites are slow in the evening.', why: 'Then the second step would answer quickly and only the last one slowly.' },
    { text: 'The name server is slow.', why: 'It would delay the first visit to a page, and not the answer to a ping by address.' },
    { text: 'A backup fills the upload, and packets wait in a long queue in front of the line.', right: true, why: 'The delay arises at the line, only while the storage box is sending, and disappears when it stops. The router keeps the packets instead of dropping some, so everybody waits behind the backup.' },
  ],
  repair: 'Limit the backup to about three quarters of the upload, or let it run at night. If the router can manage its queue (often called smart queue or anti-bufferbloat), switch that on: it keeps the queue short and mixes the packets of all devices fairly.',
  path: ['Ping the router: quick. Ping beyond it: slow.', 'So the line is full. In which direction, and by whom?', 'The router shows the device. Pause it: solved.'],
  prevent: 'A download needs a little room in the upload for its acknowledgements. Leave some free, and measure delay under load, not just speed.',
  topic: 'network-performance',
  lab: '/lab/internet/loss-and-latency',
} satisfies Fault
