import type { Scheme } from '@/labs/wireless/model'
import { si } from '@/lib/units'
import { define, type ComponentMetadata, type Visualization } from '../types'
import { carry, drive, hopping, join, link, nearby, ROAD, services, share, wave, type Air, type Carried, type Drive, type Hops, type Link, type Nearby, type Wave } from './models'
import { AirScene, CarryScene, DriveScene, HopScene, LinkScene, metres, NearScene, WaveScene } from './scenes'
import { wifiCoverage } from './coverage'

const radioWave = define<Wave>({
  id: 'radio-wave', size: [860, 360], Scene: WaveScene,
  look: 'A radio wave on its way through the air, drawn as a curve. The curve shows how strong the electric field is at each place.',
  together: 'Frequency says how many waves pass each second, wavelength how long each one is. They belong together: the faster the changes, the shorter the wave, because all of them travel at the speed of light.',
  change: ['More waves in the same space mean a higher frequency.', 'The height of a wave, its amplitude, says how strong it is. It changes neither frequency nor length.', 'The phase says where in its cycle a wave is. Two waves half a turn apart cancel each other.'],
  limits: 'The picture is slowed down enormously, and does not change its scale with the service you choose. The real numbers are worked out beside it. A second field, the magnetic one, stands at right angles and is not drawn.',
  parameters: [{ key: 'service', name: 'Real example', type: 'choice', value: 'wifi24', options: services.map(([id, name]): [string, string] => [id, name]) }, { key: 'cycles', name: 'Waves in the picture', type: 'range', value: 3, min: 2, max: 8, step: 0.5, show: String }, { key: 'height', name: 'Amplitude', type: 'range', value: 1, min: 0.1, max: 1, step: 0.05, show: (v) => `${Math.round(v * 100)}%` }, { key: 'turn', name: 'Phase', type: 'range', value: 0, min: 0, max: 360, step: 10, show: (v) => `${v}°` }, { key: 'compare', name: 'Show a second wave', type: 'switch', value: false }],
  model: { kind: 'clock', state: (p, t) => wave(p.cycles as number, p.height as number, p.turn as number, p.service as string, t), length: 6, rate: 0.35, loop: true, step: 0.1, show: (t) => `${t.toFixed(1)} cycles` },
  readings: (s) => [['Frequency', s.hertz >= 1e9 ? `${s.hertz / 1e9} GHz` : `${s.hertz / 1e6} MHz`], ['Wavelength', metres(s.length)], ['Quarter wave', metres(s.quarter)]],
  says: (s) => `Speed of light ÷ ${s.hertz >= 1e9 ? `${s.hertz / 1e9} GHz` : `${s.hertz / 1e6} MHz`} = ${metres(s.length)}.`,
  legend: [{ tone: 'cyan', mark: 'line', text: 'The wave' }, { tone: 'violet', mark: 'line', text: 'Wavelength' }, { tone: 'amber', mark: 'line', text: 'Second wave' }],
  components: [
    { id: 'wave', name: 'The wave', purpose: 'Carries energy and information without any wire.', how: 'A changing electric field makes a magnetic one, and that makes an electric one again. So it keeps itself going, even through empty space.', term: 'frequency', topic: 'em-waves' },
    { id: 'length', name: 'Wavelength', purpose: 'The distance from one crest to the next.', how: 'It is the speed of light divided by the frequency. It decides how large an antenna has to be, and how a wave gets round obstacles.', term: 'wavelength', topic: 'frequency-wavelength', now: (s) => metres(s.length) },
    { id: 'height', name: 'Amplitude', purpose: 'Says how strong the wave is.', how: 'Twice the amplitude carries four times the power.', topic: 'amplitude-phase', now: (s) => `${Math.round(s.height * 100)}%` },
    { id: 'antenna', name: 'Antenna', purpose: 'Turns current into waves and back.', how: 'A piece of metal a quarter or half a wavelength long works well, because charge can swing in it in time with the wave.', term: 'antenna', topic: 'antennas', now: (s) => `A quarter wave is ${metres(s.quarter)}` },
    { id: 'second', name: 'Second wave', purpose: 'For comparison.', how: 'If both reach a receiver at the same moment of their cycle, they add up. Half a cycle apart, they cancel.', topic: 'interference', now: (_, p) => (p.compare ? 'Shown' : 'Switched off') },
  ],
  steps: [
    { title: 'A ripple in a field', text: 'Follow one crest: it moves to the right. In reality it covers 300,000 kilometres in a second.', lit: ['wave'] },
    { title: 'Length and frequency', text: 'Put more waves into the same space, and each one gets shorter. A frequency of 2.4 GHz gives waves of 12.5 centimetres.', set: { cycles: 6 }, lit: ['length'], offer: ['cycles', 'service'] },
    { title: 'Why a phone has small antennas', text: 'The antenna should be a fair part of a wavelength. For FM radio that is most of a metre, for Wi-Fi a few centimetres.', set: { service: 'fm' }, lit: ['antenna'], offer: ['service'] },
    { title: 'In step, or not', text: 'The second wave starts half a turn later. Where one is up, the other is down. Together they would cancel. This happens in rooms, where waves arrive by several ways.', set: { compare: true, turn: 180 }, lit: ['wave', 'second'], offer: ['turn', 'height'] },
  ],
})

const schemes: [string, string][] = [['ask', 'Strength'], ['fsk', 'Frequency'], ['psk', 'Phase']]
const modulation = define<Carried>({
  id: 'modulation', calm: true, size: [810, 405], Scene: CarryScene,
  look: 'One letter, sent as eight bits on a radio wave. From top to bottom: the bits, the wave that is sent, what arrives, and what the receiver makes of it.',
  together: 'The sender changes something about the wave for every bit: its strength, its frequency or its phase. On the way, noise is added. The receiver compares what it hears with what a 0 and a 1 should look like, and decides.',
  change: ['More noise makes the received wave hard to recognise, and in the end bits are misread.', 'With the same energy, changing the phase survives more noise than changing the strength.'],
  limits: 'The waves are real calculations, with noise from a fixed random series, so the same settings always give the same picture. Eight bits are too few to compare the three ways fairly: over many bits, phase needs about half the energy of the other two. Real systems carry several bits in one step, and add spare bits to repair errors.',
  parameters: [{ key: 'scheme', name: 'Change the', type: 'choice', value: 'psk', options: schemes }, { key: 'ebn0', name: 'Signal against noise', type: 'range', value: 15, min: -5, max: 20, show: (v) => `${v} dB` }, { key: 'letter', name: 'Letter', type: 'choice', value: 'K', options: ['K', 'e', '5'].map((l): [string, string] => [l, l]) }],
  model: { kind: 'still', state: (p) => carry(p.letter as string, p.scheme as Scheme, p.ebn0 as number) },
  readings: (s) => [['Misread', `${s.errors} of 8 bits`], ['Signal to noise', `${s.ebn0} dB`]],
  says: (s) => (s.errors ? `${s.errors} ${s.errors === 1 ? 'bit was' : 'bits were'} misread, so another letter arrives. A checksum would notice, and the letter would be sent again.` : 'All eight bits were understood.'),
  legend: [{ tone: 'cyan', mark: 'line', text: 'Sent' }, { tone: 'amber', mark: 'line', text: 'Received, with noise' }, { tone: 'mint', mark: 'fill', text: 'Understood' }, { tone: 'rose', mark: 'fill', text: 'Misread' }],
  components: [
    { id: 'bits', name: 'Bits', purpose: 'What should be sent.', how: 'The letter as a number of eight binary digits.', term: 'bit', topic: 'data-representation', now: (s) => s.bits.join('') },
    { id: 'sent', name: 'Sent wave', purpose: 'Carries the bits.', how: 'Strength: a 1 is loud, a 0 silent. Frequency: a 1 swings faster. Phase: a 1 is the 0 turned upside down.', term: 'modulation', topic: 'modulation' },
    { id: 'heard', name: 'Received wave', purpose: 'What is left at the other end.', how: 'Heat in the receiver itself, and other senders, add noise. The weaker the signal, the more it matters.', topic: 'interference' },
    { id: 'read', name: 'Decision', purpose: 'Turns the wave back into bits.', how: 'Over the length of one bit, the receiver adds up how well the wave fits each pattern. That averages out much of the noise.', topic: 'radio-communication', now: (s) => s.read.join('') },
  ],
  steps: [
    { title: 'Turn it upside down', text: 'Here a 1 and a 0 are the same wave, one of them flipped. Look for the places where it jumps.', lit: ['bits', 'sent'], set: { ebn0: 20 } },
    { title: 'Loud and silent', text: 'The simplest way: send for a 1, stay silent for a 0. It works like a torch.', set: { scheme: 'ask', ebn0: 20 }, lit: ['sent'], offer: ['scheme'] },
    { title: 'High and low', text: 'Two frequencies stand for the two values. Bluetooth uses a smooth version of this.', set: { scheme: 'fsk', ebn0: 20 }, lit: ['sent'], offer: ['scheme'] },
    { title: 'Noise', text: 'The same bits with much more noise. You can hardly see the wave any more, and the receiver still understands all of them.', set: { ebn0: 3 }, lit: ['heard', 'read'], offer: ['ebn0'] },
    { title: 'Too much', text: 'With this much noise, a bit is misread. Now switch to Phase, with the same noise: there the two patterns are as different as they can be, and all bits get through.', set: { letter: '5', ebn0: 1, scheme: 'ask' }, lit: ['heard', 'read'], offer: ['scheme', 'ebn0'] },
  ],
})

const antennaLink = define<Link>({
  id: 'antenna-link', size: [860, 420], Scene: LinkScene,
  look: 'Two simple rod antennas. One sends, the other receives. The row at the bottom adds up what happens to the signal on the way.',
  together: 'The wave spreads out, so less of it reaches the receiver the further it is away. A wall takes some, and so does a wrong angle. All of it is counted in decibels, so that it can simply be added.',
  change: ['Ten times the distance costs 20 dB, which is a hundredth of the power.', 'Turned sideways to each other, the antennas hardly notice one another.', 'A rod sends almost nothing along its own axis.', 'Higher frequencies lose more on the way and in walls.'],
  limits: 'Free space, one wall and ideal half-wave antennas. In a room, echoes from walls fill in gaps and make others, so real values jump around these by 10 dB and more.',
  parameters: [{ key: 'metres', name: 'Distance', type: 'range', value: 5, min: 1, max: 100, show: (v) => `${v} m` }, { key: 'band', name: 'Frequency', type: 'choice', value: '2.4', options: [['2.4', '2.4 GHz'], ['5', '5 GHz']] }, { key: 'wall', name: 'Wall between them', type: 'choice', value: 'none', options: [['none', 'None'], ['plaster', 'Plasterboard'], ['brick', 'Brick'], ['concrete', 'Concrete']] }, { key: 'tilt', name: 'Turn the receiver', type: 'range', value: 0, min: 0, max: 90, step: 5, show: (v) => `${v}°` }, { key: 'face', name: 'Sender faces it', type: 'range', value: 90, min: 0, max: 90, step: 5, show: (v) => (v === 90 ? 'broadside' : v === 0 ? 'end on' : `at ${v}°`) }],
  model: { kind: 'still', state: (p) => link(p as never) },
  readings: (s) => [['Arrives', `${s.power.toFixed(0)} dBm`], ['Above the noise', `${s.room.toFixed(0)} dB`], ['Signal', ['none', 'one bar', 'two bars', 'three bars', 'four bars'][s.bars]]],
  says: (s) => s.bars === 0 ? 'Too weak for a useful connection.' : `Of the 100 mW sent, ${si(10 ** (s.power / 10) / 1000, 'W')} arrives${s.bars >= 3 ? '. That is plenty for a radio.' : ', and the radio can still read it.'}`,
  legend: [{ tone: 'cyan', mark: 'fill', text: 'Where the sender’s energy goes' }, { tone: 'amber', mark: 'line', text: 'Lost on the way' }, { tone: 'violet', mark: 'line', text: 'Depends on the angle' }],
  components: [
    { id: 'sender', name: 'Sending antenna', purpose: 'Lets a current swing, and waves leave.', how: 'Its charges move up and down, so the waves are strongest to the sides.', term: 'antenna', topic: 'antennas' },
    { id: 'pattern', name: 'Pattern', purpose: 'Shows how much goes in which direction.', how: 'In space it looks like a ring around the rod: everything to the sides, nothing along the axis.', topic: 'antennas', now: (s) => `${(s.gain - 2.15).toFixed(0).replace('-0', '0')} dB compared with its best direction` },
    { id: 'receiver', name: 'Receiving antenna', purpose: 'Turns the passing wave into a tiny current.', how: 'It works best when it stands parallel to the sender. That is polarisation.', topic: 'antennas', now: (s) => `${s.power.toFixed(0)} dBm` },
    { id: 'wall', name: 'Wall', purpose: 'Takes away part of the wave.', how: 'Water and metal in walls are the worst. Every wall counts again.', topic: 'signal-propagation', now: (s) => (s.blocked ? `−${s.blocked} dB` : 'None here') },
    { id: 'budget', name: 'Link budget', purpose: 'Adds everything up.', how: 'Decibels turn multiplying into adding: −10 dB is a tenth, −20 dB a hundredth, −30 dB a thousandth.', term: 'decibel', topic: 'signal-propagation' },
  ],
  steps: [
    { title: 'Waves spread out', text: 'At 5 metres, most of the energy has already gone elsewhere. That is not a loss in the air. The wave just covers a larger area.', lit: ['budget', 'pattern'] },
    { title: 'Ten times as far', text: 'At 50 metres it is 20 dB less, a hundredth of the power. Radios are made for that: they work with almost nothing.', set: { metres: 50 }, lit: ['budget', 'receiver'], offer: ['metres'] },
    { title: 'Stand up straight', text: 'The receiver now lies on its side. The wave swings up and down, and finds little metal in that direction. It loses about 20 dB. Over this short distance that still leaves enough.', set: { tilt: 90 }, lit: ['receiver'], offer: ['tilt'] },
    { title: 'Not along the rod', text: 'Point the end of the sender at the receiver, and it gets about 32 dB less, less than a thousandth. At 5 metres that is still enough, further away it is not. So do not aim the antennas of your router at your laptop.', set: { face: 0 }, lit: ['pattern', 'sender'], offer: ['face'] },
    { title: 'Through a wall', text: 'Concrete at 5 GHz takes 24 dB in this model. At 2.4 GHz it is 14. Lower frequencies get through more easily.', set: { wall: 'concrete', band: '5' }, lit: ['wall', 'budget'], offer: ['wall', 'band', 'metres'] },
  ],
})

const device = (n: number): ComponentMetadata<Air> => ({ id: `d${n}`, name: n ? `Device ${n + 1}` : 'Phone, or device 1', purpose: 'Wants to send.', how: 'It listens first. If the channel is free it still waits for a random moment, so that not everyone starts together.', term: 'csma-ca', topic: 'wifi-communication', now: (s) => (s.count > n ? (s.sending.includes(n) ? 'Sending' : s.counters[n] !== undefined ? `Still ${s.counters[n]} to count` : s.joined ? 'Joined' : 'Joining') : 'Not here at the moment') })
const wifiSharing = define<Air>({
  id: 'wifi-communication', size: [820, 470], Scene: AirScene,
  look: 'An access point and the devices around it. Below, a time line shows who used the channel, and when.',
  together: 'Joining takes a few messages, in which both sides prove that they know the password without saying it. After that, everyone shares one channel. Only one can talk at a time, so all of them listen, wait a random moment, and then send. Every message is confirmed.',
  change: ['More devices mean more waiting, and more clashes.', 'If two devices cannot hear each other, politeness does not help, and their messages collide at the access point.', 'Asking first helps: then only the short requests can still collide, not whole messages.'],
  limits: 'Everyone always has something to send, and times are rounded. Newer versions, from Wi-Fi 6 on, can also serve several devices at the same time on parts of a channel. The random numbers come from a fixed series.',
  parameters: [{ key: 'part', name: 'Watch', type: 'choice', value: 'join', options: [['join', 'Joining'], ['share', 'Sharing the air']] }, { key: 'count', name: 'Devices', type: 'range', value: 3, min: 1, max: 4, show: String, when: (p) => p.part === 'share' }, { key: 'hidden', name: 'Devices 1 and 2 cannot hear each other', type: 'switch', value: false, when: (p) => p.part === 'share' && (p.count as number) > 1 }, { key: 'rts', name: 'Ask before sending', type: 'switch', value: false, when: (p) => p.part === 'share' }],
  model: { kind: 'frames', frames: (p) => (p.part === 'join' ? join() : share(p.count as number, p.hidden as boolean, p.rts as boolean)), pace: 2300 },
  readings: (s) => s.part === 'join' ? [['State', s.joined ? 'trusted' : 'not yet trusted']] : [['Delivered', String(s.delivered)], ['Clashes', String(s.crashes)], ['Time', `${(s.now / 1000).toFixed(1)} ms`]],
  legend: [{ tone: 'cyan', mark: 'fill', text: 'Data' }, { tone: 'mint', mark: 'fill', text: 'Access point answers' }, { tone: 'rose', mark: 'fill', text: 'Clash' }, { tone: 'violet', mark: 'fill', text: 'Asking first' }],
  components: [
    { id: 'ap', name: 'Access point', purpose: 'Joins the devices to the cabled network.', how: 'All messages go through it, even from one device in the room to another.', connects: 'By cable to the router, if it is not in the same box.', security: 'Anyone can set up one with the same name. The proof of the password shows that this is the real one.', term: 'access-point', topic: 'access-points', now: (s) => (s.sending.includes(-1) || s.message?.from === 'ap' ? 'Sending' : 'Listening') },
    device(0), device(1), device(2), device(3),
    { id: 'hidden', name: 'Hidden devices', purpose: 'Two that hear the access point, but not each other.', how: 'They stand on opposite sides of it, or behind walls. Each one thinks the channel is free.', topic: 'wifi-communication', now: (s) => (s.hidden ? 'Devices 1 and 2' : 'None') },
    { id: 'time', name: 'Time line', purpose: 'Shows the use of the channel.', how: 'Everything that is not data is lost time: waiting, asking, confirming, repeating. That is why real speed is only a part of what is printed on the box.', topic: 'interference' },
  ],
  steps: [
    { title: 'Find each other', text: 'The access point calls out its name about ten times a second. The phone answers and asks to join.', frames: [0, 2] },
    { title: 'Prove it without saying it', text: 'Both mix the password with fresh random numbers and compare proofs. Someone who listens gets the numbers, but not the key. Only a short or common password could still be guessed, so choose a long one.', technical: 'This is the [[fourway|four-way handshake]]. With WPA3 another exchange, SAE, comes before it, so that recorded messages do not allow guessing at leisure.', frames: [3, 6] },
    { title: 'Listen before you talk', text: 'Three devices, one channel. Each draws a number and counts down while it is quiet. The first at zero may send.', set: { part: 'share' }, frames: [0, 6] },
    { title: 'A hidden neighbour', text: 'Devices 1 and 2 cannot hear each other. Both believe the channel is free, and at the access point their messages collide.', set: { part: 'share', count: 2, hidden: true }, frames: [0, 6] },
    { title: 'Ask first', text: 'A short question, and a “go ahead” from the access point that everybody can hear. Now the other one knows it must wait.', set: { part: 'share', count: 2, hidden: true, rts: true }, frames: [0, -1], offer: ['count', 'hidden', 'rts'] },
  ],
})

const bluetooth = define<Hops>({
  id: 'bluetooth-hopping', size: [800, 370], Scene: HopScene,
  look: 'The 2.4 GHz band, with a Wi-Fi network in it. Each small bar is one Bluetooth packet. Time runs downwards.',
  together: 'Both sides of a Bluetooth link follow the same order of channels. They change after every packet, so one busy place in the band spoils only a few of them.',
  change: ['The busier Wi-Fi is, the more packets are lost where it sends.', 'With adaptive hopping, Bluetooth notices bad channels and leaves them out.'],
  limits: 'Classic Bluetooth, as used for headphones: 79 channels, 1,600 hops a second. Bluetooth Low Energy uses 40 wider channels and changes less often. A packet counts as lost whenever Wi-Fi is sending on its channel.',
  parameters: [{ key: 'channel', name: 'Wi-Fi channel', type: 'choice', value: '6', options: [['1', '1'], ['6', '6'], ['11', '11']] }, { key: 'busy', name: 'Wi-Fi is busy', type: 'range', value: 70, min: 0, max: 100, step: 10, show: (v) => `${v}%` }, { key: 'adaptive', name: 'Leave out bad channels', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => hopping(Number(p.channel), p.busy as number, p.adaptive as boolean), pace: 170 },
  readings: (s) => [['Packets', String(s.hops.length)], ['Lost', String(s.hops.filter((h) => h.lost).length)], ['Channels in use', String(s.use.length)]],
  legend: [{ tone: 'cyan', mark: 'fill', text: 'Packet arrived' }, { tone: 'rose', mark: 'fill', text: 'Packet lost' }, { tone: 'amber', mark: 'fill', text: 'Used by Wi-Fi' }],
  components: [
    { id: 'hops', name: 'Hops', purpose: 'Spread the risk over the whole band.', how: 'The order is worked out from the address and the clock of one device. The other one follows it.', topic: 'bluetooth-communication', now: (s) => (s.hops.length ? `Channel ${s.hops.at(-1)!.channel}` : 'Not started') },
    { id: 'wifi', name: 'Wi-Fi network', purpose: 'Shares the band.', how: 'It stays on one wide channel of 20 MHz or more.', term: 'channel', topic: 'interference' },
    { id: 'channels', name: 'Bluetooth channels', purpose: 'Narrow slices of 1 MHz.', how: 'With adaptive hopping, those with many losses are taken off the list for a while.', topic: 'bluetooth-communication', now: (s) => `${s.use.length} in use` },
  ],
  steps: [
    { title: 'Never stay in one place', text: 'Sixty packets, each on a channel chosen anew. Only those that land in the Wi-Fi network are at risk.', frames: [0, -1] },
    { title: 'Go round the trouble', text: 'Now the bad channels are left out. The hops fill the rest of the band, and nothing is lost.', set: { adaptive: true }, frames: [0, -1], offer: ['channel', 'busy', 'adaptive'] },
  ],
})

const nfcView = define<Nearby>({
  id: 'nfc-and-rfid', size: [830, 310], Scene: NearScene,
  look: 'A reader and a contactless card. The card has a coil and a chip, but no battery.',
  together: 'The reader lets current swing in its coil, which makes a changing magnetic field. In the coil of the card, that field makes a voltage, enough to wake the chip. The card answers by loading the field a little more or a little less, and the reader notices.',
  change: ['Move the card away, and the field falls off very steeply.', 'Turn the card on its edge, and no field passes through its coil.', 'Put metal in between, and most of the field is gone.'],
  limits: 'The field on the axis of a round coil with a radius of 3 cm. The level needed to wake the card is chosen so that the range comes to about 4 cm, as is typical. The effect of metal is an estimate. RFID tags in shops and stores use radio waves instead, and can be read from metres away.',
  parameters: [{ key: 'cm', name: 'Distance', type: 'range', value: 2, min: 0, max: 10, step: 0.1, show: (v) => `${v.toFixed(1)} cm` }, { key: 'tilt', name: 'Turn the card', type: 'range', value: 0, min: 0, max: 90, step: 5, show: (v) => `${v}°` }, { key: 'metal', name: 'Metal in between', type: 'switch', value: false }],
  model: { kind: 'still', state: (p) => nearby(p.cm as number, p.tilt as number, p.metal as boolean) },
  readings: (s) => [['Field', `${Math.round(s.field * 100)}%`], ['Voltage in the card', `${s.volts.toFixed(1)} V`]],
  says: (s) => (s.awake ? 'Enough energy: the card wakes up and answers.' : 'Too little energy. The card does not even start.'),
  legend: [{ tone: 'violet', mark: 'dash', text: 'Magnetic field' }, { tone: 'amber', mark: 'line', text: 'Coil' }, { tone: 'mint', mark: 'dot', text: 'Answer of the card' }],
  components: [
    { id: 'reader', name: 'Reader', purpose: 'Gives the energy and asks the questions.', how: 'Its coil swings at 13.56 MHz. The wavelength would be 22 metres, so at a few centimetres it is not a radio wave but a magnetic field.', term: 'nfc', topic: 'nfc-rfid' },
    { id: 'card', name: 'Card', purpose: 'Has a number, and a secret.', how: 'It lives only while it is in the field.', topic: 'nfc-rfid', security: 'Payment cards never send their secret. They use it to answer a fresh question each time, so a recording is useless. Simple door tags only send a number, and can be copied.', now: (s) => (s.awake ? 'Awake' : 'Without energy') },
    { id: 'power', name: 'Field over distance', purpose: 'Shows why the range is so short.', how: 'Further out than the size of the coil, twice the distance leaves an eighth of the field.', topic: 'nfc-rfid', now: (s) => `${Math.round(s.field * 100)}% at the card` },
    { id: 'metal', name: 'Metal', purpose: 'Gets in the way.', how: 'The field makes currents flow in it, and these make a field against the first one.', topic: 'rf-fundamentals', now: (s) => (s.metal ? 'In between' : 'None') },
  ],
  steps: [
    { title: 'Energy through the air', text: 'At 2 centimetres enough of the field passes through the card’s coil to start its chip.', lit: ['reader', 'card'] },
    { title: 'Only close by', text: 'At 6 centimetres there is too little left. This short range is a wanted property: you have to hold the card to the reader.', set: { cm: 6 }, lit: ['power'], offer: ['cm'] },
    { title: 'Face to face', text: 'On its edge, the card gets nothing, even right next to the reader. The field has to pass through the coil.', set: { cm: 1, tilt: 90 }, lit: ['card'], offer: ['tilt', 'metal'] },
  ],
})

const cellular = define<Drive>({
  id: 'cellular-handover', size: [820, 395], Scene: DriveScene,
  look: 'A phone in a car on a straight road with three masts. The curves show how well each mast can be heard along the way.',
  together: 'The network is divided into cells, each with a mast. The phone keeps measuring all masts it can hear and reports them. When another one is clearly better, the network moves the call over. That is a handover.',
  change: ['Without a margin, the phone jumps to and fro between two masts that are about equally strong.', 'With a large margin it stays calm, but hangs on to a weak mast for too long.'],
  limits: 'Three masts, a formula for cities at 2 GHz, and shadows of buildings that are always in the same places. Real networks also look at how full a cell is, and how fast you move.',
  parameters: [{ key: 'margin', name: 'Change only if better by', type: 'range', value: 6, min: 0, max: 12, show: (v) => `${v} dB` }],
  model: { kind: 'clock', state: (p, t) => drive(p.margin as number, t), length: ROAD, rate: 0.25, loop: true, step: 0.1, show: (t) => `${t.toFixed(1)} km` },
  readings: (s) => [['Connected to', s.masts[s.on].name], ['Its signal', `${s.levels[s.on].toFixed(0)} dBm`], ['Changes', String(s.changes)]],
  legend: [{ tone: 'violet', mark: 'line', text: 'Mast North' }, { tone: 'amber', mark: 'line', text: 'Mast Middle' }, { tone: 'cyan', mark: 'line', text: 'Mast South' }],
  components: [
    { id: 'mast', name: 'Masts', purpose: 'Each one serves its own cell.', how: 'The same frequencies are used again and again, in modern networks even in the next cell. That is how a few channels serve a whole country.', topic: 'cellular-architecture' },
    { id: 'phone', name: 'Phone', purpose: 'Measures, reports and follows.', how: 'It sends no more power than it needs, so a far mast empties the battery sooner.', topic: 'cellular-networks', now: (s) => `Connected to ${s.masts[s.on].name}` },
    { id: 'levels', name: 'Signal of each mast', purpose: 'Shows who is best where.', how: 'The big curves come from the distance, the small waves from buildings.', term: 'path-loss', topic: 'signal-propagation' },
  ],
  steps: [
    { title: 'Always the best mast', text: 'As the car moves, one curve falls and the next one rises. Around the crossing, the phone changes over.', lit: ['levels', 'phone'] },
    { title: 'Too eager', text: 'Without a margin it changes at every little wave. Each change costs messages, and can interrupt a call.', set: { margin: 0 }, lit: ['levels'], offer: ['margin'] },
    { title: 'Too loyal', text: 'With 12 dB it stays with the old mast for longer than needed, on a signal that is much weaker than it could be. Around 6 decibels are a good compromise here.', set: { margin: 12 }, lit: ['phone', 'levels'], offer: ['margin'] },
  ],
})

export const visualizations: Visualization[] = [radioWave, modulation, antennaLink, wifiSharing, bluetooth, nfcView, cellular, wifiCoverage]
