import type { Fault } from '../types'

export default {
  id: 'wifi-interference',
  title: 'Wi-Fi that comes and goes',
  report: '“In the kitchen the video stops again and again. Next to the router it is perfect.”',
  diagram: {
    label: 'A tablet in the kitchen, a microwave oven beside it, and the router two rooms away.',
    nodes: { tablet: ['Tablet in the kitchen', 0, 0, 'machines'], oven: ['Microwave oven', 0, 1, 'matter'], air: ['The air, 2.4 GHz', 1, 0, 'connection'], router: ['Router 192.168.1.1', 2, 0, 'connection'], net: ['Internet', 3, 0, 'connection'], near: ['Neighbours’ Wi-Fi', 2, 1, 'machines'] },
    links: ['tablet<>air', 'oven>air: noise', 'near>air', 'air<>router', 'router<>net'],
  },
  tests: [
    { id: 'signal', name: 'Read the signal in the kitchen', output: 'Network    band      channel   signal\nHome       2.4 GHz   6         −57 dBm', says: 'That is a good signal. If distance or walls were the trouble, it would be far weaker, around −75 or less.', helps: 'much' },
    { id: 'near', name: 'Ping the router from the living room', command: 'ping -n 100 192.168.1.1', output: '    Packets: Sent = 100, Received = 100, Lost = 0 (0% loss)\n    Minimum = 2ms, Maximum = 9ms, Average = 3ms', says: 'Router and radio work.', helps: 'some' },
    { id: 'kitchen', name: 'Ping the router from the kitchen for ten minutes', command: 'ping -n 600 192.168.1.1', output: '12:20 to 12:26   0% lost,   average   4 ms\n12:26 to 12:29  63% lost,   average 210 ms\n12:29 to 12:30   0% lost,   average   4 ms', says: 'Not weak all the time, but perfect, and then useless for three minutes. Something is switched on and off. And the ping goes only to the router, so the internet plays no part.', helps: 'much' },
    { id: 'diary', name: 'Write down what happens in the kitchen', output: '12:26  soup into the microwave, 3 minutes\n12:29  the oven rings', says: 'The times fit to the minute. A microwave oven works near 2.45 GHz, in the middle of the Wi-Fi band, and a little always leaks out.', helps: 'much' },
    { id: 'five', name: 'Join the 5 GHz network instead, with the oven running', command: 'ping -n 100 192.168.1.1', output: 'Home-5G   5 GHz   channel 44   signal −66 dBm\n    Packets: Sent = 100, Received = 100, Lost = 0 (0% loss)', says: 'A weaker signal, and no loss at all. What matters is how far the signal stands above the noise.', helps: 'much' },
    { id: 'scan', name: 'List the neighbours’ networks', output: 'Name       band      channel   signal\nFlat 3     2.4 GHz   1         −79 dBm\nFlat 5     2.4 GHz   11        −82 dBm', says: 'Two weak neighbours on other channels. They hardly matter here.', helps: 'some' },
    { id: 'line', name: 'Speed test by cable at the router', output: 'Download 96 Mbit/s, upload 19 Mbit/s, delay 17 ms', says: 'The line is fine. You could have known that from the living room.', helps: 'little' },
  ],
  causes: [
    { text: 'The microwave oven disturbs the 2.4 GHz band.', right: true, why: 'Good signal, loss only while the oven runs, and none at all on 5 GHz.' },
    { text: 'The kitchen is too far from the router.', why: '−57 dBm is a strong signal, and most of the time it works perfectly there. Distance does not change at 12:26.' },
    { text: 'A neighbour uses the same channel.', why: 'The scan shows none on channel 6. Two weak ones on 1 and 11 do not overlap with it.' },
    { text: 'The provider’s line is overloaded at noon.', why: 'The ping went only to the router at home and was lost all the same.' },
    { text: 'The tablet is broken.', why: 'It works in the living room, and in the kitchen on the other band.' },
  ],
  repair: 'Let the tablet use the 5 GHz network and forget the 2.4 GHz one on it. For devices that know only 2.4 GHz, move them or the oven by a few metres. An additional access point near the kitchen helps too, because then the signal stands further above the noise.',
  path: ['Measure the signal: strong, so it is not the distance.', 'Ping the router over some minutes: the loss comes in blocks.', 'What runs at exactly these times? Try the other band to prove it.'],
  prevent: 'Use 5 or 6 GHz for everything that shows video. Leave 2.4 GHz to small devices that send little and far.',
  topic: 'interference',
  lab: '/lab/wireless/interference',
} satisfies Fault
