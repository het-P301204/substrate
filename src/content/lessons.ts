import type { Lesson } from './types'

const wifi: Lesson = {
  id: 'how-wifi-works',
  title: 'How Wi-Fi works',
  domain: 'wireless',
  summary: 'Your phone and your router hold a fast, polite, private conversation using invisible light.',
  minutes: 25,
  representative: true,
  sections: [
    {
      id: 'idea', title: 'The idea',
      simple: [
        { type: 'statement', text: 'Imagine two people in a dark room, talking by flicking a torch on and off.' },
        { type: 'prose', text: 'If they agree what each flicker means, they can say anything. Wi-Fi is that idea, done very fast, with a kind of light your eyes cannot see.' },
        { type: 'prose', text: 'Your phone has a tiny [[antenna]]. So does the box in the corner, the [[access-point]]. When one of them wiggles electricity in its antenna, a radio wave spreads out through the room. The other antenna feels that wave and wiggles in reply. Agree on a pattern, and wiggles become words, pictures and films.' },
      ],
      technical: [
        { type: 'statement', text: 'Wi-Fi is a packet network whose cable has been replaced by a shared slice of microwave spectrum.' },
        { type: 'prose', text: 'The IEEE 802.11 standards define two things: how bits become a radio waveform (the physical layer), and how many stations share one [[channel]] without a central wire (medium access control). Above that, everything is ordinary networking. The [[ip|IP]] packets inside do not know they crossed the air.' },
        { type: 'prose', text: 'Wi-Fi operates mainly in the 2.4, 5 and 6 GHz bands. At those frequencies the [[wavelength]] is about 12.5, 6 and 5 centimetres, which is why useful antennas fit inside a phone.' },
      ],
    },
    {
      id: 'see-it', title: 'See the wave',
      simple: [
        { type: 'prose', text: 'Drag the phone around the room. Close to the router the rings are strong. Move away, or step behind the wall, and less of the wave reaches you. That is all a “bar” of signal is.' },
      ],
      technical: [
        { type: 'prose', text: 'Drag the receiver to sample the field. Power falls with the square of distance as the wavefront spreads, and drops again at the wall. Change band to see how a shorter [[wavelength]] loses more in the same material.' },
      ],
      shared: [
        { type: 'visual', visual: 'wave-field', caption: 'A simplified model: one antenna, one wall, no reflections. The wavelength is drawn far larger than life. Real rooms are messier, and reflections often help.' },
      ],
    },
    {
      id: 'parts', title: 'What is involved',
      simple: [
        { type: 'prose', text: 'Only a few things have to work together.' },
        { type: 'parts', items: [
          { name: 'Your device', body: 'Has something to say, and a small radio to say it with.', term: 'antenna' },
          { name: 'The access point', body: 'The box everyone in the room talks to. It passes messages on.', term: 'access-point' },
          { name: 'The channel', body: 'The “colour” of invisible light everyone agrees to use.', term: 'channel' },
          { name: 'The network name', body: 'How you pick your router from the neighbours’.', term: 'ssid' },
          { name: 'The password', body: 'Proves you are allowed in, and helps scramble what you say.', term: 'encryption' },
        ] },
      ],
      technical: [
        { type: 'prose', text: 'In 802.11 terms, a **station** associates with an **access point** to form a basic service set.' },
        { type: 'parts', items: [
          { name: 'Baseband processor', body: 'Maps bits to symbols, adds error-correcting codes, and does the reverse on receive.', term: 'modulation' },
          { name: 'RF front end', body: 'Shifts the signal up to the carrier frequency, amplifies it, and switches the antenna between sending and receiving.', term: 'frequency' },
          { name: 'Antenna array', body: 'Several antennas allow separate spatial streams (MIMO) and energy steered towards a receiver (beamforming).', term: 'antenna' },
          { name: 'MAC layer', body: 'Decides when to transmit, addresses each frame, and retries the ones that fail.', term: 'csma-ca' },
          { name: 'Bridge', body: 'Moves frames between the wireless side and wired Ethernet.', term: 'ethernet' },
        ] },
      ],
    },
    {
      id: 'how', title: 'One message, start to finish',
      simple: [
        { type: 'prose', text: 'Follow a single small message. It takes far less than a blink, and your phone does it many times a second.' },
        { type: 'story', visual: 'frame-journey', steps: [
          { title: 'Wrap it', body: 'Your phone puts the message in an envelope with two addresses: who it is for, and who it is from. Then it scrambles the contents.' },
          { title: 'Listen first', body: 'Everyone shares the same air. Before speaking, your phone checks that nobody else is talking, then waits a short random moment to be polite.' },
          { title: 'Turn it into a wave', body: 'The message becomes a pattern in a radio wave: a little stronger here, shifted a little there.' },
          { title: 'Cross the room', body: 'The wave spreads out at the speed of light. Walls and people soak up some of it.' },
          { title: 'Catch and check', body: 'The router reads the pattern, unscrambles it, and checks that nothing was damaged.' },
          { title: 'Say “got it”', body: 'The router sends back a tiny reply. If your phone does not hear it, it simply tries again.' },
        ] },
      ],
      technical: [
        { type: 'prose', text: 'One unicast data [[frame]], from queue to acknowledgement.' },
        { type: 'story', visual: 'frame-journey', steps: [
          { title: 'Encapsulate and encrypt', body: 'The packet gains a MAC header with receiver, transmitter and destination addresses, plus a sequence number. The payload is encrypted and authenticated with the session key.' },
          { title: 'Contend for the medium', body: 'Under [[csma-ca]], the station senses the channel, waits a fixed interval, then counts down a random backoff. The counter pauses whenever the channel becomes busy.' },
          { title: 'Modulate', body: 'Coded bits are mapped to [[qam]] symbols and spread across [[ofdm]] subcarriers. Denser constellations carry more bits per symbol but need a cleaner signal.' },
          { title: 'Propagate', body: 'The signal reaches the receiver by several paths at once. A guard interval between symbols absorbs the echoes.' },
          { title: 'Demodulate and verify', body: 'A known preamble lets the receiver estimate the channel and undo its distortion. The frame check sequence then confirms the frame is intact.' },
          { title: 'Acknowledge', body: 'After a short fixed gap the receiver returns an [[ack|ACK]]. Without one, the sender retries, usually at a slower and sturdier rate.' },
        ] },
      ],
    },
    {
      id: 'everyday', title: 'Where you notice it',
      simple: [
        { type: 'examples', items: [
          { title: 'The far bedroom is slow', body: 'A weak signal is hard to read, so your devices talk slowly and clearly instead of quickly.' },
          { title: 'The café is slow, even beside the router', body: 'Everyone takes turns on the same air. More people means a longer wait for your turn.' },
          { title: 'A microwave oven interrupts your music', body: 'Ovens use waves close to one of Wi-Fi’s bands. A little leaks out, and it is noisy.' },
        ] },
      ],
      technical: [
        { type: 'examples', items: [
          { title: 'Range costs speed', body: 'As signal-to-noise ratio falls, rate adaptation chooses a simpler constellation and stronger coding. The link survives at a lower throughput.' },
          { title: 'Airtime is the scarce resource', body: 'Stations share time, not bandwidth. One distant device on a slow rate occupies the channel longer per byte, and everyone waits.' },
          { title: 'Interference at 2.4 GHz', body: 'Microwave ovens, Bluetooth and neighbouring networks overlap there, and only three 20 MHz channels fit without overlapping in many regions.' },
        ] },
      ],
    },
    {
      id: 'deep', title: 'A closer look',
      simple: [
        { type: 'prose', text: 'Why does Wi-Fi fade so quickly? Think of the wave as a balloon being blown up. The same amount of rubber has to cover a bigger and bigger surface, so it gets thinner everywhere. Double the distance and you catch only a quarter of the energy.' },
        { type: 'expand', title: 'So why not just shout louder?', text: 'Power is limited by law so that networks do not drown each other out. And it would not help much: your router could shout, but your phone’s small battery still has to answer.' },
        { type: 'note', title: 'Ready for the numbers?', text: 'Switch to Technical at the top of the page. You will stay in this section, and see the equation and chart behind the balloon.' },
      ],
      technical: [
        { type: 'prose', text: 'In free space, [[path-loss]] between ideal antennas depends only on distance and [[frequency]]. Expressed in [[decibel|decibels]]:' },
        { type: 'equation', tex: 'L_{\\text{dB}} = 20\\log_{10}(d) + 20\\log_{10}(f) - 27.55', where: [
          { symbol: 'L', meaning: 'path loss, in decibels' },
          { symbol: 'd', meaning: 'distance, in metres' },
          { symbol: 'f', meaning: 'frequency, in megahertz' },
        ] },
        { type: 'chart', chart: 'path-loss', caption: 'Calculated from the equation above, for open air. Walls add to these figures, and usually add more at higher frequencies.' },
        { type: 'code', language: 'c', title: 'The first 24 bytes of a data frame', code: 'struct wifi_header {\n    uint16_t frame_control;  // type, flags\n    uint16_t duration;       // reserve the air\n    uint8_t  addr1[6];       // receiver\n    uint8_t  addr2[6];       // transmitter\n    uint8_t  addr3[6];       // final destination\n    uint16_t sequence;       // spot repeats\n} __attribute__((packed));', notes: [
          { line: 3, text: 'Tells every listener how long the exchange will take, so they can stay quiet without having to hear both sides.' },
          { line: 4, text: 'Who should receive this transmission. On the way to the internet, that is the access point.' },
          { line: 6, text: 'Three addresses, not two, because the access point is rarely the final destination. This layout is for a frame going from a station to an access point.' },
          { line: 7, text: 'If an ACK is lost the sender repeats itself. The sequence number lets the receiver discard the copy.' },
        ] },
        { type: 'expand', title: 'Why can’t a station detect collisions, as wired Ethernet once did?', text: 'A transmitter’s own signal is vastly stronger at its antenna than anything arriving from across the room, so it cannot hear a collision while sending. It avoids collisions instead, and relies on the missing ACK to reveal the ones that happen.' },
      ],
    },
    {
      id: 'words', title: 'Words worth keeping',
      simple: [
        { type: 'prose', text: 'These come up again and again. Any underlined word in a lesson opens its definition.' },
        { type: 'terms', ids: ['access-point', 'channel', 'frequency', 'ssid', 'encryption'] },
      ],
      technical: [
        { type: 'terms', ids: ['csma-ca', 'ofdm', 'qam', 'path-loss', 'frame', 'fourway', 'decibel'] },
      ],
    },
    {
      id: 'security', title: 'Who else is listening',
      simple: [
        { type: 'prose', text: 'Radio does not stop at your front door. Anyone nearby can receive the waves, so Wi-Fi scrambles them. Without the key, the result is noise.' },
        { type: 'parts', items: [
          { name: 'Use a long password', body: 'Length matters more than strange symbols. A few unrelated words work well.' },
          { name: 'Keep the router updated', body: 'It is a computer that faces the internet. Updates fix the holes people find.' },
          { name: 'Treat public Wi-Fi as public', body: 'Anyone can name a network “Café Guest”. The padlock in your browser still protects what you send to that site.' },
        ] },
      ],
      technical: [
        { type: 'prose', text: 'The medium is broadcast, so confidentiality depends entirely on cryptography. During the [[fourway]], both sides prove they know a shared key and derive fresh session keys from it.' },
        { type: 'parts', items: [
          { name: 'Offline guessing', body: 'With WPA2-Personal, a captured handshake lets an attacker test passwords at leisure. WPA3 replaces that step with an exchange that allows one guess per live attempt.', term: 'wpa3' },
          { name: 'Impostor access points', body: 'A network name is not an identity. Enterprise networks use certificates so that a client can check who it is joining.', term: 'ssid' },
          { name: 'Metadata', body: 'Addresses in the header stay readable even when the payload does not. Randomised MAC addresses reduce tracking.', term: 'mac-address' },
          { name: 'Defence in depth', body: 'Wi-Fi encryption ends at the access point. TLS protects the rest of the journey.', term: 'tls' },
        ] },
      ],
    },
    {
      id: 'check', title: 'Check your understanding',
      simple: [
        { type: 'quiz', questions: [
          { id: 's1', prompt: 'Why does your phone listen before it sends?', options: ['To save its battery', 'Because everyone shares the same air', 'To find out the time'], answer: 1, why: 'Two devices talking at once would garble each other. Listening first makes that much rarer.' },
          { id: 's2', prompt: 'You move twice as far from the router, with nothing in the way. How much of the signal’s power reaches you?', options: ['About half', 'About a quarter', 'About the same'], answer: 1, why: 'The wave spreads over a surface that grows with the square of distance. Twice as far means four times the area.' },
          { id: 's3', prompt: 'What happens if the “got it” reply never arrives?', options: ['The message is lost for good', 'Your phone sends it again', 'The router restarts'], answer: 1, why: 'No reply means something went wrong, so your phone tries again, often more slowly.' },
        ] },
      ],
      technical: [
        { type: 'quiz', questions: [
          { id: 't1', prompt: 'Why does Wi-Fi avoid collisions instead of detecting them?', options: ['Detection would need encryption', 'A station’s own transmission hides weaker incoming signals', 'Radio waves cannot collide'], answer: 1, why: 'The transmitted signal is far stronger at the antenna than anything arriving, so collisions are inferred from missing ACKs.' },
          { id: 't2', prompt: 'At the same distance in free space, how does path loss at 5 GHz compare with 2.4 GHz?', options: ['It is higher', 'It is lower', 'It is identical'], answer: 0, why: 'The 20·log₁₀(f) term grows with frequency. From 2,400 to 5,000 MHz it adds a little over 6 dB.' },
          { id: 't3', prompt: 'What does a denser QAM constellation require?', options: ['A longer password', 'A higher signal-to-noise ratio', 'A lower carrier frequency'], answer: 1, why: 'Points sit closer together, so less noise is enough to confuse one symbol with its neighbour.' },
        ] },
      ],
    },
    {
      id: 'next', title: 'Where this leads',
      simple: [{ type: 'related' }],
      technical: [{ type: 'related' }],
    },
  ],
  related: [
    { label: 'Packet journey', to: '/lab/packet', why: 'See what happens to the message after it leaves the router.' },
    { label: 'Wi-Fi router', to: '/how-things-work/wifi-router', why: 'Look inside the box that has been answering your phone.' },
    { label: 'Physics foundations', to: '/explore/physics', why: 'Find out what an electromagnetic wave really is.' },
    { label: 'Hardware and embedded security', to: '/explore/security', why: 'Follow the question of trust down to the chip.' },
  ],
}

export const lessons: Lesson[] = [wifi]
export const getLesson = (id: string) => lessons.find((l) => l.id === id)
