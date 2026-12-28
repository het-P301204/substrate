import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-wifi-works',
  intro: {
    what: 'Wi-Fi is a way for nearby devices to exchange data by radio. It replaces the network cable with waves that pass through the air, and through most walls.',
    why: 'Laptops became portable in the 1990s, but the network was still a socket in the wall. Wi-Fi was designed to give the same network without the wire.',
    problem: 'Air is shared by everyone. Walls weaken signals, neighbours talk at the same time, and anybody nearby can listen. Wi-Fi is a set of agreements for getting data across that mess quickly, fairly and in private.',
    where: 'In homes, offices, trains and factories, joining phones, laptops, televisions, cameras and light bulbs to a network.',
    engineer: 'It brings together nearly everything in this field: waves, coding, scheduling, networking and cryptography. When a connected product misbehaves, the cause is very often here.',
  },
  simple: [
    { type: 'statement', text: 'Imagine two people in a dark room, talking by flicking a torch on and off.' },
    'If they agree what each flicker means, they can say anything. Wi-Fi is that idea, done very fast, with a kind of light your eyes cannot see.',
    'Your phone has a tiny [[antenna]]. So does the box in the corner, the [[access-point]]. When one of them wiggles electricity in its antenna, a radio wave spreads out through the room. The other antenna feels that wave. Agree on a pattern, and wiggles become words, pictures and films.',
    'Now fill the room with people, all with torches. If everyone flickers at once, nobody understands anything. So there is a rule of good manners: **look first, and if somebody is signalling, wait**. Wi-Fi devices do that thousands of times a second.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Radio wave', body: 'A ripple in electric and magnetic fields that travels at the speed of light. Radio, light and X-rays are the same thing at different [[frequency|frequencies]].' },
      { name: 'Channel', body: 'The slice of frequencies a network uses. Think of it as the colour of the invisible light.', term: 'channel' },
      { name: 'Modulation', body: 'Changing the wave in an agreed way so that it carries data.', term: 'modulation' },
      { name: 'Frame', body: 'One parcel of data sent through the air, with addresses on the front and an error check at the end.', term: 'frame' },
      { name: 'Network name', body: 'What you see in the list of networks. Its technical name is SSID.', term: 'ssid' },
      { name: 'Access point', body: 'The radio that everyone in the room talks to. At home it is usually inside the router.', term: 'access-point' },
    ] },
    ...simply('Drag the phone around the room. Close to the router the rings are strong. Move away, or step behind the wall, and less of the wave reaches you. That is all a “bar” of signal is.'),
    ...technically('Drag the receiver to sample the field. Power falls with the square of distance as the wavefront spreads, and drops again at the wall. Change band to see how a shorter [[wavelength]] loses more in the same material. Wi-Fi works mainly at 2.4, 5 and 6 GHz, where the wavelength is about 12.5, 6 and 5 centimetres.'),
    { type: 'visual', visual: 'wave-field', caption: 'A simplified model: one antenna, one wall, no reflections. The wavelength is drawn far larger than life. Real rooms are messier, and reflections often help.' },
  ],
  inside: [
    ...simply(
      'Follow a single small message. It takes far less than a blink, and your phone does it many times a second.',
      { type: 'story', visual: 'frame-journey', steps: [
        { title: 'Wrap it', body: 'Your phone puts the message in an envelope with two addresses: who it is for, and who it is from. Then it scrambles the contents.' },
        { title: 'Listen first', body: 'Everyone shares the same air. Before speaking, your phone checks that nobody else is talking, then waits a short random moment to be polite.' },
        { title: 'Turn it into a wave', body: 'The message becomes a pattern in a radio wave: a little stronger here, shifted a little there.' },
        { title: 'Cross the room', body: 'The wave spreads out at the speed of light. Walls and people soak up some of it.' },
        { title: 'Catch and check', body: 'The router reads the pattern, unscrambles it, and checks that nothing was damaged.' },
        { title: 'Say “got it”', body: 'The router sends back a tiny reply. If your phone does not hear it, it simply tries again.' },
      ] },
    ),
    ...technically(
      'One unicast data [[frame]], from queue to acknowledgement.',
      { type: 'story', visual: 'frame-journey', steps: [
        { title: 'Encapsulate and encrypt', body: 'The packet gains a MAC header with receiver, transmitter and destination addresses, plus a sequence number. The payload is encrypted and authenticated with the session key.' },
        { title: 'Contend for the medium', body: 'Using carrier sensing with collision avoidance (CSMA/CA), the station senses the channel, waits a fixed interval, then counts down a random backoff. The counter pauses whenever the channel becomes busy.' },
        { title: 'Modulate', body: 'Coded bits are mapped to symbols, each a combination of amplitude and phase, and spread across many narrow subcarriers. Denser patterns carry more bits per symbol but need a cleaner signal.' },
        { title: 'Propagate', body: 'The signal reaches the receiver by several paths at once. A guard interval between symbols absorbs the echoes.' },
        { title: 'Demodulate and verify', body: 'A known preamble lets the receiver estimate the channel and undo its distortion. The frame check sequence then confirms the frame is intact.' },
        { title: 'Acknowledge', body: 'After a short fixed gap the receiver returns an acknowledgement (ACK). Without one, the sender retries, usually at a slower and sturdier rate.' },
      ] },
    ),
  ],
  deep: [
    ...simply(
      'Why does Wi-Fi fade so quickly? Think of the wave as a balloon being blown up. The same amount of rubber has to cover a bigger and bigger surface, so it gets thinner everywhere. Double the distance and you catch only a quarter of the energy.',
      'When the signal is weak, your device does something sensible. It speaks more slowly and clearly. The connection survives, but each message takes longer, and everyone else has to wait while it is being sent. One device at the far end of the house can slow down the whole room.',
      { type: 'expand', title: 'So why not just shout louder?', text: 'Power is limited by law so that networks do not drown each other out. And it would not help much: your router could shout, but your phone’s small battery still has to answer.' },
    ),
    ...technically(
      'In free space, [[path-loss]] between ideal antennas depends only on distance and frequency:',
      { type: 'formula', tex: 'L_{\\text{dB}} = 20\\log_{10}(d) + 20\\log_{10}\\!\\left(\\frac{f}{1\\,\\text{MHz}}\\right) - 27.55', inputs: [
        { symbol: 'd', name: 'distance', unit: 'm', min: 1, max: 100, value: 10, log: true },
        { symbol: 'f', name: 'frequency', unit: 'Hz', min: 2.4e9, max: 7e9, value: 2.437e9, step: 1e7 },
      ], result: { symbol: 'L', name: 'path loss', unit: 'dB', of: (v) => 20 * Math.log10(v.d) + 20 * Math.log10(v.f / 1e6) - 27.55 }, say: (_, L) => `Each extra 6 dB leaves a quarter of the power. At ${L.toFixed(0)} dB, about one part in ${Number((10 ** (L / 10)).toPrecision(1)).toLocaleString('en-GB')} of the power arrives, and a receiver can still read it.` },
      { type: 'chart', chart: 'path-loss', caption: 'The same equation for three bands, in open air. Walls add to these figures, and usually add more at higher frequencies.' },
      'Wi-Fi fills a channel with many slow [[ofdm|subcarriers]] instead of one fast stream. Each symbol lasts long enough that echoes from the walls have died away before the next. Several antennas add separate spatial streams (MIMO), and can steer energy towards one device (beamforming). Newer generations also divide a single transmission among several devices (OFDMA).',
      { type: 'code', language: 'c', title: 'The first 24 bytes of a data frame', code: 'struct wifi_header {\n    uint16_t frame_control;  // type, flags\n    uint16_t duration;       // reserve the air\n    uint8_t  addr1[6];       // receiver\n    uint8_t  addr2[6];       // transmitter\n    uint8_t  addr3[6];       // final destination\n    uint16_t sequence;       // spot repeats\n} __attribute__((packed));', notes: [
        { line: 3, text: 'Tells every listener how long the exchange will take, so they can stay quiet without having to hear both sides.' },
        { line: 4, text: 'Who should receive this transmission. On the way to the internet, that is the access point.' },
        { line: 6, text: 'Three addresses, not two, because the access point is rarely the final destination. This layout is for a frame going from a station to an access point.' },
        { line: 7, text: 'If an acknowledgement is lost the sender repeats itself. The sequence number lets the receiver discard the copy.' },
      ] },
      { type: 'expand', title: 'Why can’t a station detect collisions, as wired Ethernet once did?', text: 'A transmitter’s own signal is vastly stronger at its antenna than anything arriving from across the room, so it cannot hear a collision while sending. It avoids collisions instead, and relies on the missing acknowledgement to reveal the ones that happen.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'As you walk through a large building, your phone hears a stronger access point and moves over to it, often in the middle of a call.', to: '/how-things-work/smartphone' },
      { title: 'A crowded café', body: 'It can be slow even beside the router. Everyone takes turns on the same air, so more people means a longer wait for your turn.' },
      { title: 'Smart TV', body: 'Video arrives in bursts, with seconds held in reserve. That is why a film plays smoothly over a connection that keeps stuttering.', to: '/how-things-work/smart-tv' },
      { title: 'Smart home devices', body: 'Many use only the 2.4 GHz band. It is slower and more crowded, but it reaches further and the radio is cheaper.', to: '/how-things-work/smart-bulb' },
      { title: 'Microwave ovens', body: 'They work at about 2.45 GHz. A little leaks out, and a nearby network on the same band may stumble until your soup is ready.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a Wi-Fi link, from a phone’s processor to the router’s wired side.',
      nodes: { host: ['Phone’s processor', 0, 0, 'code'], mac: ['Medium access', 1, 0, 'code'], baseband: ['Baseband', 2, 0, 'logic'], rf: ['Radio front end', 2, 1, 'matter'], antenna: ['Antennas', 1, 1, 'connection'], ap: ['Access point', 1, 2, 'connection'], wired: ['Wired network', 0, 2, 'connection'] },
      links: ['host<>mac: packets', 'mac<>baseband: frames', 'baseband<>rf: symbols', 'rf<>antenna: waves', 'antenna<>ap: through the air', 'ap<>wired'],
      frames: [{ name: 'Phone', from: [0, 0], to: [2, 1] }],
    }, components: [
      { id: 'host', name: 'Phone’s processor', purpose: 'Has something to say.', how: 'An app hands its data to the operating system, which cuts it into packets.', inputs: 'Data from apps', outputs: 'Packets', connects: 'The Wi-Fi chip', common: 'A driver in the operating system', topic: 'device-drivers' },
      { id: 'mac', name: 'Medium access', purpose: 'Decides when to talk.', how: 'Listens, waits its turn, adds addresses, and repeats what was not acknowledged.', technical: 'The medium access control (MAC) layer. It also handles joining a network, power saving and encryption.', inputs: 'Packets', outputs: 'Frames', connects: 'Processor and baseband', common: 'Hardware with its own firmware', topic: 'wifi-communication' },
      { id: 'baseband', name: 'Baseband', purpose: 'Turns bits into symbols, and back.', how: 'Adds clever repetition so that errors can be repaired, then chooses a pattern of waves for each group of bits.', technical: 'Error-correcting codes, then [[qam]] mapping on each subcarrier, then an inverse Fourier transform. The receiver runs the same steps in reverse.', inputs: 'Frames', outputs: 'A description of a wave', connects: 'Medium access and radio', common: 'Digital logic on the Wi-Fi chip', topic: 'modulation' },
      { id: 'rf', name: 'Radio front end', purpose: 'Makes the real wave.', how: 'Shifts the signal up to billions of cycles a second and makes it strong enough to send. For receiving, it does the opposite with a whisper-quiet amplifier.', technical: 'Mixers, a power amplifier, a low-noise amplifier, filters and a switch between sending and receiving.', inputs: 'Symbols, or a faint signal', outputs: 'A strong signal, or symbols', connects: 'Baseband and antenna', common: 'One for each band', topic: 'rf-fundamentals' },
      { id: 'antenna', name: 'Antennas', purpose: 'Meet the air.', how: 'Pieces of metal cut to match the size of the wave.', technical: 'A quarter wavelength is about 3 cm at 2.4 GHz and 1.4 cm at 5 GHz. Two to four are common, spaced apart so that each sees a different mix of echoes.', inputs: 'Current from the radio', outputs: 'Waves', connects: 'Radio and air', common: 'Metal strips along a phone’s frame', topic: 'antennas' },
      { id: 'ap', name: 'Access point', purpose: 'Serves everyone in the room.', how: 'Announces the network’s name about ten times a second, lets devices join, and passes messages on.', technical: 'It sends beacons, buffers frames for sleeping stations, and bridges between wireless and wired frames.', inputs: 'Frames from every device', outputs: 'Frames to the right one', connects: 'Devices and the wired network', common: 'Built into a home router', topic: 'access-points' },
      { id: 'wired', name: 'Wired network', purpose: 'Leads to everything else.', how: 'From here on, your message travels like any other. Nothing after this point knows that it came by radio.', inputs: 'Frames', outputs: 'Frames', connects: 'Router and internet', common: '[[ethernet|Ethernet]] cable or fibre', topic: 'ethernet' },
    ] },
  ],
  system: [
    'Wi-Fi is one link in a longer chain. It carries packets as far as the router, and other technologies take over from there.',
    { type: 'mermaid', label: 'An app’s message is wrapped by the operating system, carried by Wi-Fi to the router, by fibre to the internet provider, and across the internet to a server.', caption: 'Wi-Fi protects only the first hop. The lock on a web page covers the whole way.', code: `flowchart LR
  A["App"] --> O["Operating system<br/>makes packets"]
  O --> W["Wi-Fi<br/>first few metres"]
  W --> R["Router"]
  R --> P["Provider<br/>cable or fibre"]
  P --> S["Server"]` },
    'So when a page will not load, ask which link has failed. Full bars tell you only that the first hop is good. The [[router]] may still have lost its connection to the outside.',
  ],
  security: [
    ...simply(
      'Radio does not stop at your front door. Anyone nearby can receive the waves, so Wi-Fi scrambles them. Without the key, the result is noise.',
      { type: 'concepts', items: [
        { name: 'Use a long password', body: 'Length matters more than strange symbols. A few unrelated words work well.' },
        { name: 'Keep the router updated', body: 'It is a computer that faces the internet. Updates fix the holes people find.' },
        { name: 'Treat public Wi-Fi as public', body: 'Anyone can name a network “Café Guest”. The padlock in your browser still protects what you send to that site.' },
      ] },
    ),
    ...technically(
      'The medium is broadcast, so confidentiality depends entirely on cryptography. During the [[fourway]], both sides prove they know a shared key and derive fresh session keys from it.',
      { type: 'concepts', items: [
        { name: 'Offline guessing', body: 'With WPA2-Personal, a captured handshake lets an attacker test passwords at leisure. WPA3 replaces that step with an exchange that allows one guess per live attempt.', term: 'wpa3' },
        { name: 'Impostor access points', body: 'A network name is not an identity. Enterprise networks use certificates so that a client can check who it is joining.', term: 'ssid' },
        { name: 'Metadata', body: 'Addresses in the header stay readable even when the payload does not. Randomised MAC addresses reduce tracking.', term: 'mac-address' },
        { name: 'Defence in depth', body: 'Wi-Fi encryption ends at the access point. TLS protects the rest of the journey.', term: 'tls' },
      ] },
    ),
  ],
  takeaways: [
    'Wi-Fi sends data by changing a radio wave in a pattern that both sides have agreed on.',
    'Everyone on a channel shares the same air, so devices listen first and take turns.',
    'Signal falls quickly with distance. A weaker signal means slower, sturdier transmission.',
    'Every frame is checked, and a frame for one device is acknowledged. If the reply is missing, it is sent again.',
    'Anyone can receive the waves, so privacy comes from encryption, not from walls.',
  ],
  check: { questions: [
    ask('listen', 'choice', 'Why does your phone listen before it sends?',
      wrong('To save its battery', 'Listening uses energy. It does so for another reason.'),
      right('Because everyone shares the same air', 'Two devices talking at once would garble each other. Listening first makes that much rarer.'),
      wrong('To find out the time', 'Timing comes from the access point’s regular announcements, not from this.')),
    ask('double', 'choice', 'You move twice as far from the router, with nothing in the way. How much of the signal’s power reaches you?',
      wrong('About half', 'The wave spreads in two directions, across and up, so it thins out faster than that.'),
      right('About a quarter', 'It spreads over a surface that grows with the square of distance. Twice as far means four times the area.'),
      wrong('About the same', 'Even in open air the wave keeps spreading.')),
    ask('far-device', 'scenario', 'Video calls in your living room get worse whenever someone uses an old tablet in the garden. Why?',
      right('The tablet’s weak signal forces slow transmissions that occupy the channel', 'Devices share time. A slow talker takes longer to say the same thing, and everybody waits.'),
      wrong('The tablet uses up the router’s memory', 'A few more connections are no burden. Air time is what runs short.'),
      wrong('Radio waves from the garden cancel those in the house', 'If it were interference, it would not depend on how much the tablet is sending through your own router.')),
    ponder('bars', 'concept', 'Your phone shows full Wi-Fi bars, but no page will load. How is that possible?', 'The bars describe only the radio link between the phone and the access point. The router’s own connection to the provider may be down, or a name server may not be answering. The first hop is excellent and a later one is broken.'),
    ponder('move-router', 'practice', 'Where would you put a router in your home, and why?', 'Near the middle, high up and in the open, because the waves spread in all directions and weaken with each wall. Keep it away from large metal objects, aquariums and the microwave oven. If one far room still suffers, a second access point joined by cable helps more than a stronger one.'),
  ] },
  related: [
    { label: 'Packet journey', to: '/lab/packet', why: 'See what happens to the message after it leaves the router.' },
    { label: 'Wi-Fi router', to: '/how-things-work/wifi-router', why: 'Look inside the box that has been answering your phone.' },
    { label: 'Electromagnetic waves', to: '/explore/wireless/em-waves', why: 'Find out what a radio wave really is.' },
  ],
  references: [
    cite('ieee80211', 'The group that writes the Wi-Fi standards.'),
    cite('wpa3', 'What WPA3 protects against.'),
    cite('ciscoRf', 'How channels overlap in the 2.4 GHz band, and how signals fade.'),
    cite('tls', 'Protection beyond the access point.'),
  ],
} satisfies Lesson
