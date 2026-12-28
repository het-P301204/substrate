import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'streaming-video',
  intro: [
    ...simply('A two-hour film in 4K would be about three thousand gigabytes, if every picture were stored in full. Yours arrives over an ordinary line, in small pieces, while you watch. The trick lies in three things: leaving out, storing close by, and fetching ahead.'),
    ...technically('Control and data are separate. Sign-in, catalogue and licences are served from a few cloud regions. The video segments, by far the larger part, come from caches near or inside your provider’s network.'),
  ],
  diagram: {
    label: 'Remote, TV, home network, streaming service, video server, decoder and screen.',
    nodes: { remote: ['Remote', 0, 0, 'machines'], app: ['App on the TV', 1, 0, 'code'], router: ['Router', 2, 0, 'connection'], service: ['Streaming service', 3, 0, 'connection'], speakers: ['Speakers', 0, 1, 'machines'], buffer: ['Buffer', 1, 1, 'logic'], net: ['Internet', 2, 1, 'connection'], cdn: ['Nearby video server', 3, 1, 'connection'], panel: ['Screen', 0, 2, 'machines'], decoder: ['Decoder', 1, 2, 'logic'], origin: ['Film archive', 3, 2, 'logic'] },
    links: ['remote>app', 'app<>router', 'router<>net', 'net<>service', 'net<>cdn', 'origin>cdn', 'app>buffer', 'buffer>decoder', 'decoder>speakers', 'decoder>panel'],
  },
  switches: [{ id: 'fast', name: 'Fast connection' }, { id: 'near', name: 'Film on the nearby server' }, { id: 'internet', name: 'Internet, after the first minute' }],
  stages: [
    { title: 'You press play', place: 'nearby', at: ['remote', 'app'], body: 'The remote sends a code. The TV hands it to the app in front.', technical: 'Bluetooth or infrared to the TV, then an input event to the app.', protocols: ['Bluetooth', 'Infrared'] },
    { title: 'The app asks for the film', place: 'cloud', at: ['app', 'router', 'net', 'service'], body: 'It says who you are and what this TV can show. It gets back a list of thousands of pieces, each in several qualities, and the key to unlock them.', technical: 'DNS, TLS, then API calls. The manifest (HLS or DASH) lists segments of 2 to 10 seconds at, say, 1 to 25 Mbit/s. The licence is bound to the device.', protocols: ['DNS', 'TLS', 'HTTP'] },
    { title: 'A server near you is chosen', place: 'internet', at: ['service', 'net', 'cdn'], body: 'Not the one with the archive, but one in your region that already holds the popular films. Often it stands in your provider’s own building.', technical: 'Steering by network location, load and cache contents. Fewer networks in between mean less delay and less loss.', without: { near: { text: 'The film is a rare one. The nearby server first fetches each piece from the distant archive, then keeps a copy. The start takes a little longer. The next viewer will not notice.' } } },
    { title: 'The first pieces arrive', place: 'internet', at: ['cdn', 'net', 'router', 'app', 'buffer'], body: 'The app begins with modest quality, so that the film starts quickly. That is why the first seconds are often blurred.', technical: 'Startup favours low latency. As soon as throughput is known, the player climbs the bit rate ladder.', protocols: ['HTTP', 'TCP', 'QUIC'], without: { fast: { text: 'Each piece takes long to arrive. The app stays with small versions: soft edges, but no waiting.' } } },
    { title: 'A reserve builds up', place: 'device', at: ['app', 'buffer'], body: 'The TV fetches faster than it plays, until 20 to 60 seconds are in stock. Now a short hiccup does no harm.', technical: 'The buffer is what makes streaming different from a live call. A call cannot wait, so it cannot have a reserve.', without: { internet: { text: 'The line has just gone dead. The film plays on for up to a minute from the reserve, as if nothing had happened.' }, fast: { text: 'The reserve grows slowly. If it runs empty, the picture stops and a circle turns.' } } },
    { title: 'Unlocked and unpacked', place: 'device', at: ['buffer', 'decoder'], body: 'A special circuit rebuilds complete pictures from descriptions of what has changed since the last one.', technical: 'Decryption in a trusted environment, then HEVC or AV1 in hardware: prediction from reference frames plus a coded residual. About 3 Gbit/s come out of about 20 Mbit/s.', without: { internet: { text: 'It works on what is left. After the last piece there is nothing more to decode, and the film stops here.', stops: true } } },
    { title: 'Picture and sound', place: 'device', at: ['decoder', 'panel', 'speakers'], body: 'The picture is fitted to this screen. The sound is held back for a moment, so that both arrive together.', technical: 'Scaling, tone mapping and motion processing take several frames. The audio delay compensates for them, and for the soundbar’s own delay.' },
    { title: 'And on it goes', place: 'internet', at: ['app', 'router', 'net', 'cdn', 'buffer', 'decoder', 'panel'], body: 'For each of the next pieces the app decides again: larger or smaller? You watch the film. It watches the line.', technical: 'Adaptive bit rate control weighs throughput against buffer level. Good algorithms avoid changing too often, because viewers notice changes more than a slightly lower level.' },
  ],
  after: [
    { title: 'How it gets so small', blocks: [
      { type: 'concepts', items: [{ name: 'Leave out what is the same', body: 'In most pictures, the wall behind the actors has not changed. It is enough to say “as before”.' }, { name: 'Leave out what nobody sees', body: 'Eyes are less sensitive to fine differences in colour than in brightness.' }, { name: 'Describe movement', body: '“This block has moved three points to the left” takes less room than the block.' }] },
      { type: 'formula', tex: 'G = \\frac{B \\times t \\times 3600}{8}', inputs: [{ symbol: 'B', name: 'Quality of the stream', unit: 'bit/s', min: 1e6, max: 4e7, value: 1.6e7, log: true }, { symbol: 't', name: 'Length in hours', unit: 'h', min: 0.5, max: 4, value: 2, step: 0.25 }], result: { symbol: 'G', name: 'Data used', unit: 'B', of: ({ B, t }) => (B * t * 3600) / 8 }, say: ({ B }) => (B > 1.4e7 ? 'The range of 4K films. On a mobile contract this hurts.' : B > 4e6 ? 'Full HD: good enough for most screens in a living room.' : 'Fine for a phone, soft on a large TV.') },
    ] },
    { title: 'If it stops', blocks: [{ type: 'examples', items: [{ title: 'The circle turns', body: 'The reserve is empty. Look for the bottleneck: another download, weak Wi-Fi behind the TV, or a busy line in the evening.' }, { title: 'Blurred, but smooth', body: 'The app has chosen a small version. A network cable is the simplest cure.' }, { title: 'Only one service fails', body: 'Your line is fine. The trouble is with them.' }] }] },
  ],
  network: {
    devices: [
      { name: 'TV with its app', job: 'Asks for one small file after the other, and chooses the quality.', to: '/how-things-work/smart-tv' }, { name: 'Router and Wi-Fi', job: 'Often the narrowest place of the whole journey.', to: '/how-things-work/wifi-router' },
      { name: 'Nearby video server', job: 'Holds copies of what people here watch.', to: '/learn/cdn-and-streaming' }, { name: 'Servers of the service', job: 'Account, catalogue, permission to play.', to: '/how-things-work/rack-server' },
    ],
    protocols: [
      { name: 'DNS', job: 'Often decides which server is “nearby”.', to: '/networks/protocols#dns' }, { name: 'HTTP over TCP or QUIC', job: 'Films travel like web pages, piece by piece.', to: '/networks/protocols#http' }, { name: 'TLS', job: 'Keeps the requests private.', to: '/networks/protocols#tls' }, { name: 'HLS or DASH', job: 'The list of pieces and qualities.', to: '/learn/cdn-and-streaming' },
    ],
    boundaries: [
      { between: 'The TV and your other devices', guard: 'A guest network, if you want one. A TV gets updates for fewer years than it hangs on the wall.' }, { between: 'Your home and the internet', guard: 'The router. The TV begins every conversation itself.' },
      { between: 'The film and a copy of it', guard: 'Encryption of the film itself, unlocked inside a protected part of the chip.' },
    ],
    failures: [
      { what: 'Weak Wi-Fi behind the TV', shows: 'Soft picture, and pauses in the evening.', look: 'The speed test on the TV itself, then the same with a cable.' }, { what: 'The line is shared at that moment', shows: 'It gets worse when somebody uploads.', look: 'Stop the upload, and watch the picture recover.' },
      { what: 'The nearby server is overloaded', shows: 'One service is poor, others are perfect.', look: 'Nothing at home. Wait, or try again later.' }, { what: 'Permission to play is refused', shows: 'An error code at once, before the first picture.', look: 'Account, number of devices, or an outdated app.' },
    ],
    troubleshooting: ['Only this service, or all of them?', 'Only this TV, or the phone beside it as well?', 'By cable instead of Wi-Fi: better?', 'What else is loading in the house at this moment?', 'Does it pause, or is it only soft? A pause means an empty reserve. A soft picture means that the app is saving.'],
  },
  references: [cite('hls', 'Pieces, qualities and the list that describes them.'), cite('openConnect', 'Video servers inside providers’ networks.'), cite('hevc', 'Half the data of the older standard, at the same quality.'), cite('av1', 'How a modern format predicts blocks.'), cite('widevine', 'Unlocking inside a protected part of the chip.')],
} satisfies DeviceScenario
