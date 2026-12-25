import { cite } from '@/content/sources'
import { ask, ponder, right, wrong } from '@/content/write'
import type { Settings } from '../../engine/types'
import { experiment, near, see } from '../write'

const n = (x: unknown) => (typeof x === 'number' ? x : NaN)
const start = (scene: string, set: Settings = {}) => ({ scene, set })

export default [
  experiment<'wireless'>({
    id: 'radio-waves', sim: 'wireless', start: start('waves', { hertz: 1e8 }), solution: start('waves', { hertz: 2.4e9 }),
    intro: 'A radio wave is a disturbance that travels at the speed of light. You cannot see it, but you can say how long it is. That length decides how large an antenna has to be, what the wave can bend around, and why your phone does not need a pole on its back.',
    background: ['The [[frequency]] counts how many waves pass each second.', 'The [[wavelength]] is the distance from one crest to the next.', 'All radio waves travel at about 300,000 kilometres per second.'],
    objectives: ['Turn a frequency into a wavelength', 'Relate wavelength and antenna size', 'Tell apart frequency and amplitude'],
    parts: ['A wave whose frequency and amplitude you set', 'Known signals to compare with'],
    steps: [
      { text: 'At 100 MHz, FM radio, one wave is about 3 m long. Set the frequency to 2.4 GHz, and read the wavelength.', hint: 'You can type 2.4G into the field.', when: (r) => near(n(r.hertz), 2.4e9, 0.03) },
      { text: 'Find the frequency whose wavelength is about 1 m.', hint: '300 million metres per second, divided by 1 m.', when: (r) => near(n(r.wavelength), 1, 0.06) },
      { text: 'Change the amplitude to 100%, and then to 20%. Does the wavelength change?', when: (r) => n(r.amplitude) <= 20 },
      { text: 'Find a frequency at which a simple antenna is only about 5 mm long.', hint: 'The antenna is half a wavelength, so the wave is 10 mm long.', when: (r) => near(n(r.antenna), 0.005, 0.1) },
    ],
    explanation: [
      { tex: '\\lambda=\\frac{c}{f}', where: [['\\lambda', 'wavelength in metres'], ['c', 'speed of light, about 300,000,000 m/s'], ['f', 'frequency in hertz']] },
      'The speed is fixed, so frequency and wavelength pull against each other: ten times the frequency, a tenth of the length. A simple antenna works best at about half a wavelength. For FM radio that is 1.5 m, and for Wi-Fi 6 cm.',
      'The amplitude is a separate matter. It says how strong the wave is, not how long. When a signal gets weaker with distance, its amplitude shrinks, and its frequency stays.',
    ],
    simplified: 'The wave is drawn as a line, and is almost frozen in time. A real wave spreads in all directions, and is made of an electric and a magnetic field at right angles to each other. Antennas in phones are folded and tuned, so that they can be shorter than half a wavelength.',
    challenges: [
      { text: 'A microwave oven works at 2.45 GHz. The holes in its door are about 1 to 2 mm wide. Compare this with the wavelength, and explain why the waves stay inside.', when: (r) => near(n(r.hertz), 2.45e9, 0.02) && n(r.hertz) > 2.42e9 },
      { text: 'Find the wavelength of the lowest frequency on this bench. How long would an antenna for it be?', when: (r) => n(r.hertz) <= 3.05e7 },
    ],
    questions: [
      ask('q1', 'choice', 'What happens to the wavelength when the frequency doubles?', right('It halves', 'The speed stays the same, so twice as many waves have to share the same distance.'), wrong('It doubles', 'Then the wave would travel four times as fast.'), wrong('It stays the same', 'Only the speed stays the same.')),
      ask('q2', 'scenario', 'Why do some garage door openers have a wire hanging out of them, and wireless mice do not?', right('The opener uses a lower frequency, and needs a longer antenna', 'Many openers work around 433 MHz with a wave of 70 cm. A mouse at 2.4 GHz gets by with a few centimetres on its board.'), wrong('The opener is older', 'Age does not change the physics.'), wrong('The mouse has more power', 'It has less. Antenna length depends on the frequency.')),
      ponder('q3', 'practice', 'How long is a wave of 868 MHz, used by many smart home devices in Europe?', '300 / 868 is about 0.35 m. A quarter of it, 8.6 cm, is a common length for its antenna.'),
    ],
    see: [see('How Wi-Fi works', '/learn/how-wifi-works', 'What such a wave carries.')],
  }),
  experiment<'wireless'>({
    id: 'signal-strength', sim: 'wireless', start: start('strength', { metres: 1, band: '2.4' }), solution: start('strength', { metres: 20, band: '2.4', brick: 2 }),
    intro: 'The router sends the same power all day, and yet the Wi-Fi is fine in one room and useless in another. What reaches you is a tiny fraction of what was sent, often less than a millionth. You will take a signal apart, and see where it goes.',
    background: ['Signal strength is given in dBm. 0 dBm is one milliwatt, and every 10 dB less means a tenth of the power.', 'A wave spreads out as it travels. Twice the distance leaves a quarter of the power.', 'Close to the noise, ordinary receivers lose the signal. Only slow, specially coded ones, such as GPS, can work below it.'],
    objectives: ['Read and compare values in dBm', 'See what distance costs, and what walls cost', 'Compare frequency bands'],
    parts: ['A transmitter and a receiver', 'Walls of three kinds', 'Four frequency bands'],
    steps: [
      { text: 'At 1 m, about −20 dBm arrive. Go to 10 m, and see what has been lost.', when: (r) => near(n(r.metres), 10, 0.05) && n(r.walls) === 0 },
      { text: 'Go to 20 m. Twice the distance costs only 6 dB more.', when: (r) => near(n(r.metres), 20, 0.06) && n(r.walls) === 0 },
      { text: 'Put two brick walls in between. They cost more than doubling the distance.', when: (r) => near(n(r.metres), 20, 0.06) && n(r.wall) >= 16 },
      { text: 'Change to 5 GHz with the same walls. Compare the signal above the noise.', when: (r) => r.band === '5' && n(r.walls) >= 2 },
      { text: 'Find a place where the connection is lost.', hint: 'Concrete helps.', when: (r) => n(r.snr) <= 3 },
    ],
    explanation: [
      { tex: 'L=20\\log_{10}\\left(\\frac{4\\pi d f}{c}\\right)', where: [['L', 'loss in free space, in dB'], ['d', 'distance'], ['f', 'frequency']] },
      'The loss grows with the logarithm of the distance: fast at first, then slowly. That is why the first metres cost so much, and why walls matter more than people expect. A wall takes its share at once.',
      'A higher frequency loses more in this formula, although empty space does not hold it back. The reason is the antenna: at a higher frequency it is smaller, and catches less of the passing wave. Walls really do absorb more of it.',
      'What counts in the end is not the strength, but the distance to the noise. With 30 dB above it, a connection is fast. With 10 dB it is slow. Near 0 dB, Wi-Fi has nothing left to read.',
    ],
    simplified: 'Only the direct path is calculated, with typical losses for the walls. In a real home, waves also arrive by way of walls, ceilings and furniture, and add to or cancel each other. Moving by a few centimetres can change the signal by 10 dB.',
    challenges: [
      { text: 'Reach −65 dBm or better at 15 m through one brick and one plasterboard wall. Which band do you choose?', when: (r) => n(r.metres) >= 14.5 && n(r.walls) >= 2 && n(r.received) >= -65 && n(r.brick) === 1 && n(r.plaster) === 1 },
      { text: 'At 60 GHz, find the greatest distance at which one plasterboard wall still leaves 20 dB above the noise.', when: (r) => r.band === '60' && n(r.walls) === 1 && n(r.snr) >= 20 && n(r.snr) < 22.5 },
    ],
    questions: [
      ask('q1', 'choice', 'A signal falls from −40 dBm to −70 dBm. How much of its power is left?', right('A thousandth', '30 dB are three times 10 dB, and each of them is a factor of ten.'), wrong('Almost half', 'The numbers are logarithms, and cannot be compared like that.'), wrong('A thirtieth', '30 dB is not a factor of 30, but of 1,000.')),
      ask('q2', 'scenario', 'The bedroom has weak Wi-Fi on 5 GHz. What is the cheapest thing to try?', right('Switch to 2.4 GHz, or move the router so that fewer walls are in the way', 'Lower frequencies pass walls better, and a different place often helps more than a new device.'), wrong('Buy a phone with a larger screen', 'The screen receives nothing.'), wrong('Switch to 60 GHz', 'It hardly passes any wall at all.')),
      ponder('q3', 'concept', 'Why does doubling the transmit power help so little?', 'It adds only 3 dB. A single brick wall takes about 8. To make up for one wall, the transmitter would need more than six times its power, and that is usually not allowed. And the phone would have to shout back just as loudly.'),
    ],
    see: [see('How Wi-Fi works', '/learn/how-wifi-works', 'What a router does with a weak signal.')],
    sources: [cite('ciscoRf', 'Decibels, dBm, and signal against noise.')],
  }),
  experiment<'wireless'>({
    id: 'modulation', sim: 'wireless', start: start('modulation', { ebn0: 14, scheme: 'ask' }), solution: start('modulation', { ebn0: 6, scheme: 'psk' }),
    intro: 'A pure wave says nothing. To carry a message, something about it has to change: its strength, its frequency, or its timing. Here you send the same word in three ways through more and more noise, and count what gets broken. One of the three is tougher than the others.',
    background: ['Changing a wave to carry data is called [[modulation]].', 'OOK switches the wave on and off. FSK changes between two frequencies. BPSK turns the wave upside down.', 'Noise is added to every signal, by heat and by other senders.'],
    objectives: ['Recognise three kinds of modulation by their shape', 'See how noise turns into wrong bits', 'Compare the methods fairly'],
    parts: ['A message of up to twelve characters', 'A channel with noise that you set', 'A receiver that decides bit by bit'],
    steps: [
      { text: 'Look at the sent wave. Where the bit is 1 there is a wave, where it is 0 there is none. The message arrives without a mistake.', when: (r) => r.scheme === 'ask' && n(r.errors) === 0 },
      { text: 'Add noise: go down step by step until bits begin to break.', hint: 'Lower “Signal against noise, per bit”. Two or more bits must be wrong, which happens at around 5 dB.', when: (r) => r.scheme === 'ask' && n(r.errors) >= 2 },
      { text: 'Leave the noise as it is, and change to BPSK. The message comes through with fewer mistakes, or none.', when: (r) => r.scheme === 'psk' && n(r.ebn0) <= 9 && n(r.errors) <= 1 },
      { text: 'Go down with BPSK until it breaks as well. Which value do you reach?', when: (r) => r.scheme === 'psk' && n(r.errors) >= 2 },
    ],
    explanation: [
      'The receiver knows what a 1 and a 0 should look like. It compares what it hears with both, and chooses the one that fits better. Noise makes this comparison uncertain.',
      'With BPSK the two shapes are exact opposites, and as different as they can be. With OOK they are a wave and silence, and with FSK two different waves. The further apart the two shapes are, the more noise it takes to confuse them. For the same energy per bit, BPSK can stand about 3 dB more noise, which is twice as much.',
      { tex: 'P_{BPSK}=Q\\left(\\sqrt{2E_b/N_0}\\right)\\qquad P_{OOK,\\,FSK}=Q\\left(\\sqrt{E_b/N_0}\\right)', where: [['E_b/N_0', 'energy of one bit, against the noise'], ['Q', 'chance that noise is large enough to cause a mistake']] },
      'Modern systems go further, and change strength and timing at once, so that one step of the wave carries 8 or 10 bits. That is fast, and needs a very clean signal. When the signal gets worse, your Wi-Fi quietly falls back to simpler shapes.',
    ],
    simplified: 'The receiver is perfectly in step with the sender, and the noise is the same at all frequencies. Real receivers have to find the rhythm first. Real systems also add extra bits, with which many mistakes can be repaired.',
    challenges: [
      { text: 'Bring the whole message through with FSK at 9 dB or less.', hint: 'Change “Attempt” to send again with other noise. Luck plays a part, as it does in reality.', when: (r) => r.scheme === 'fsk' && n(r.errors) === 0 && n(r.ebn0) <= 9 },
      { text: 'Send your own message of twelve characters at 5 dB, without a mistake.', when: (r) => String(r.sent).length === 12 && n(r.ebn0) <= 5 && n(r.errors) === 0 },
    ],
    questions: [
      ask('q1', 'choice', 'What changes in the wave with FSK?', right('Its frequency', 'FSK stands for frequency-shift keying. One frequency means 0, another means 1.'), wrong('Its strength', 'That is amplitude modulation, of which OOK is the simplest kind.'), wrong('Its speed', 'Radio waves always travel at the speed of light.')),
      ask('q2', 'scenario', 'Your laptop shows a slower and slower connection as you walk away from the router, but it does not break off. What is it doing?', right('It changes to simpler modulation, which stands more noise', 'Fewer bits per step, and fewer mistakes. A slow connection is better than none.'), wrong('It raises its power more and more', 'It is limited by law and by the battery.'), wrong('It shortens the messages', 'The messages stay the same. Each takes longer.')),
      ponder('q3', 'concept', 'Why do cheap remote controls and key fobs often use OOK, although BPSK stands twice as much noise?', 'It is extremely simple. The sender only has to switch an oscillator on and off, and uses no energy during the zeros. For a few bits over a few metres, that is good enough.'),
    ],
    see: [see('Signal scope', '/lab/signal', 'Noise on a wave, seen up close.')],
  }),
  experiment<'wireless'>({
    id: 'antenna-direction', sim: 'wireless', start: start('antenna'), solution: start('antenna', { turn: 90, tilt: 0 }),
    intro: 'Two walkie-talkies, one held upright, the other lying on its side, and suddenly there is only crackling. Antennas have a direction in two senses: where they send, and how their wave swings. Get one of them wrong, and most of the signal passes by unnoticed.',
    background: ['A straight antenna sends most strongly to its sides, and nothing from its tips. In three dimensions, the pattern looks like a doughnut around the antenna.', 'The wave swings in the direction of the antenna. This is called polarisation.', 'The receiving antenna catches only the part that swings along with it.'],
    objectives: ['Read an antenna pattern', 'Measure the loss from turning', 'Hold a device in the best way'],
    parts: ['Two straight antennas at 2.4 GHz', 'A distance of 10 m'],
    steps: [
      { text: 'Both antennas stand upright. Turn the receiver to 45°. How many dB are lost?', when: (r) => n(r.turn) === 45 && n(r.tilt) === 0 },
      { text: 'Turn it to 90°. The antennas are now at right angles, and hardly anything is left.', when: (r) => n(r.turn) === 90 },
      { text: 'Turn it back to 0°, and point the transmitter at the receiver instead, up to 90°.', hint: 'The tip of an antenna is its blind spot.', when: (r) => n(r.turn) === 0 && n(r.tilt) >= 85 },
      { text: 'Find a position that costs between 2 and 4 dB, with both settings above 0.', when: (r) => { const loss = n(r.best) - n(r.received); return n(r.turn) > 0 && n(r.tilt) > 0 && loss >= 2 && loss <= 4 } },
    ],
    explanation: [
      { tex: 'L_{turn}=-20\\log_{10}(\\cos\\theta)', where: [['\\theta', 'angle between the two antennas']] },
      'At 45° half of the power is lost, or 3 dB. That is hardly noticeable. The formula only becomes dramatic close to 90°, where in theory nothing is left at all.',
      'The two effects are different. Pointing changes how much the transmitter sends towards you. Turning changes how much of the arriving wave your antenna can use.',
      'In a room, waves bounce off walls and change their direction of swing on the way. So your phone also works when you lie on the sofa. Many devices have two or more antennas at different angles, so that one of them always fits.',
    ],
    simplified: 'The loss from turning is limited to 20 dB, to stand for reflections. Between two satellites, without anything around them, it can be much more. The antennas in phones have a far less regular pattern than this one.',
    challenges: [
      { text: 'At 50 m, find the loss from distance alone. How far would you have to turn the receiver at 10 m to lose as much?', hint: 'Five times the distance costs 14 dB.', when: (r) => { const loss = n(r.best) - n(r.received); return n(r.tilt) === 0 && loss >= 12 && loss <= 16 } },
    ],
    questions: [
      ask('q1', 'choice', 'Where should you not be, if a router has one upright antenna?', right('Directly above or below it', 'The tips of the antenna send almost nothing. On the floor above you live off reflections.'), wrong('At its side', 'That is where it sends most.'), wrong('In front of its label', 'The label has no influence.')),
      ask('q2', 'scenario', 'A router with two movable antennas serves a house with two floors. How do you set them?', right('One upright and one tilted to the side', 'The upright one serves its own floor, the other one the floor above. And devices held at any angle find one that fits.'), wrong('Both pointing at your desk', 'Then your desk is exactly in the blind spot.'), wrong('Both folded in', 'They would still work, and send in an unknown pattern.')),
      ponder('q3', 'concept', 'Why does a satellite dish have to be aimed so exactly?', 'It gathers the wave from one narrow direction, and gains a lot of strength that way. The price is that it is nearly blind everywhere else. A straight antenna is the opposite: weak, but forgiving.'),
    ],
    see: [see('Lose a signal', '/lab/wireless/signal-strength', 'The other losses on the way.')],
  }),
  experiment<'wireless'>({
    id: 'interference', sim: 'wireless', start: start('interference', { near: 5, power: 15, far: 20, other: 15, busy: 100 }), solution: start('interference', { near: 5, power: 15, far: 5, other: 15, busy: 100 }),
    intro: 'At a party you can understand your neighbour, until everyone talks at once. Speaking louder helps, until the others do the same. Radio is no different. What decides is not how strong your signal is, but how far it stands above everything else.',
    background: ['Every sender on the same frequency is noise for everyone else.', 'The ratio of the wanted signal to all the rest decides how fast you can talk.', 'Heat noise is always there. Next to a strong neighbour it does not matter.'],
    objectives: ['Tell apart strength and clarity', 'See why more power is not a way out', 'Find better answers than power'],
    parts: ['Your transmitter', 'Another transmitter on the same frequency', 'A receiver between them'],
    steps: [
      { text: 'Your transmitter is 5 m away, the other 20 m. Read by how much yours stands above the rest: about 12 dB.', when: (r) => near(n(r.sinr), 12, 0.1) },
      { text: 'Bring the other one closer, to 5 m. The signal is as strong as before, and yet nearly useless.', when: (r) => Math.abs(n(r.sinr)) < 1.5 && n(r.busy) === 100 },
      { text: 'Raise your power to 25 dBm. It gets better. Now the neighbour does the same.', when: (r) => Math.abs(n(r.sinr)) < 1.5 && n(r.mine) > -30 },
      { text: 'Leave the power alone, and let the other one send only 20% of the time. Watch the theoretical limit.', when: (r) => n(r.busy) <= 20 && Math.abs(n(r.sinr)) < 3 },
    ],
    explanation: [
      { tex: 'C=B\\cdot\\log_2\\left(1+\\frac{S}{N+I}\\right)', where: [['C', 'the most bits per second that can get through'], ['B', 'width of the channel, 20 MHz here'], ['S', 'your signal'], ['N+I', 'noise and interference together']] },
      'Both transmitters at 25 dBm stand exactly where both at 15 dBm stood. Everyone uses ten times as much energy, and nobody understands more. That is why regulators limit the power, and why polite systems speak as softly as they can.',
      'Better answers are: take another frequency, take turns, move closer, or aim the antenna. Wi-Fi mostly takes turns. Mobile networks plan which mast uses which part of the spectrum, and when.',
    ],
    simplified: 'Both signals come by the direct way, and only one other sender exists. The limit is Shannon’s formula, which no real system reaches.',
    challenges: [
      { text: 'With the other transmitter at 5 m and 15 dBm, reach 20 dB without touching its settings.', when: (r) => n(r.sinr) >= 20 && near(n(r.theirs), 15 - 54, 0.03) },
      { text: 'Find the one setting that makes the neighbour disappear, so that only heat noise is left.', when: (r) => n(r.theirs) < n(r.noise) || n(r.busy) === 0 },
    ],
    questions: [
      ask('q1', 'choice', 'Your signal and the neighbour’s both become 10 dB stronger. What happens to your connection?', right('Practically nothing', 'The distance between the two stays the same, and only that counts.'), wrong('It gets ten times faster', 'Then the neighbour would have to stay quiet.'), wrong('It breaks off', 'The ratio has not changed.')),
      ask('q2', 'scenario', 'Full bars on the phone, and nothing loads at the stadium. Why?', right('The signal is strong, but thousands of phones share it, and disturb each other', 'The bars show strength, not clarity or free time.'), wrong('The bars are wrong', 'They show what they measure. It is the wrong thing to look at.'), wrong('The phone is too close to the mast', 'That rarely is a problem.')),
      ponder('q3', 'concept', 'Why is it useful for a network to send as softly as possible?', 'It disturbs others less, so the same frequency can be used again a short distance away. Many small cells that whisper can serve more people than one large cell that shouts. It also saves the battery.'),
    ],
    see: [see('Choose a Wi-Fi channel', '/lab/wireless/wifi-channels', 'Interference among neighbours.')],
  }),
  experiment<'wireless'>({
    id: 'wifi-channels', sim: 'wireless', start: start('wifi', { place: 'flats', channel: 3, signal: -55 }), solution: start('wifi', { place: 'flats', channel: 11, signal: -55 }),
    intro: 'In a block of flats, ten routers share a band that has room for three. Most of them picked a channel by themselves, and some picked badly. A channel between two others looks like a clever gap, and is often the worst choice of all. Find out why.',
    background: ['The 2.4 GHz band has 13 channels in most of the world, and 11 in North America. Their centres are only 5 MHz apart.', 'A Wi-Fi signal is about 20 MHz wide, so it covers its neighbours too.', 'Routers on the same channel hear each other, and take turns.'],
    objectives: ['Understand why channels overlap', 'Tell apart sharing and disturbing', 'Choose a channel with reasons'],
    parts: ['Three neighbourhoods with different networks', 'Your own network'],
    steps: [
      { text: 'You are on channel 3, between two groups of neighbours. Read your estimated speed.', when: (r) => r.place === 'flats' && n(r.channel) === 3 },
      { text: 'Move to channel 1, right on top of a busy neighbour. You have to share, and yet it may be faster.', when: (r) => r.place === 'flats' && n(r.channel) === 1 },
      { text: 'Find the best channel in this house.', when: (r) => r.place === 'flats' && r.isBest === true },
      { text: 'Go to the “neighbours who chose freely”. Find the best channel there.', when: (r) => r.place === 'messy' && r.isBest === true },
    ],
    explanation: [
      'On the same channel, routers can read each other’s signals. Before sending, each one listens, and waits if someone else is talking. You lose time, but what you send usually arrives cleanly.',
      'On a channel that overlaps only in part, they cannot understand each other. Nobody waits for anybody, and messages that overlap in time damage each other and have to be sent again. That is why everybody recommends the channels 1, 6 and 11: they are the only three that do not touch each other in a band of 11.',
      'If the neighbours do not keep to it, as in the last example, the order breaks down. There even 1, 6 and 11 overlap with somebody, and the least bad place is at the very top of the band, which is not allowed everywhere. The real way out is the 5 GHz band, which has many more channels that do not overlap, or 6 GHz, which has even more.',
    ],
    simplified: 'The estimate assumes one antenna, 20 MHz, and a neighbour whose busy time never changes. Real spectra do not end as sharply as these, so a strong neighbour can disturb you even from channel 6 to 11.',
    challenges: [
      { text: 'In the country, find out how weak your own signal may be before the speed drops below 30 Mbit/s.', when: (r) => r.place === 'quiet' && n(r.rate) < 30 && n(r.rate) > 20 },
    ],
    questions: [
      ask('q1', 'choice', 'Why is channel 3 a bad choice between networks on 1 and 6?', right('It overlaps with both, and takes turns with neither', 'It hears both as noise, and they hear it.'), wrong('Channel 3 has less power', 'All channels may use the same power.'), wrong('Channel 3 is reserved', 'It is allowed.')),
      ask('q2', 'scenario', 'Your router offers “40 MHz width” on 2.4 GHz. You live in a block of flats. What do you do?', right('Leave it at 20 MHz', 'The band is only about 80 MHz wide. 40 MHz would overlap with nearly everyone, and win nothing.'), wrong('Switch it on, wider is always faster', 'Only where the space is free, as on 5 GHz.'), wrong('Switch it on only at night', 'The neighbours’ devices do not sleep.')),
      ponder('q3', 'concept', 'Why do networks on the same channel still slow each other down, although little is lost?', 'Only one can talk at a time. If the neighbour is busy half of the time, at most half is left for you, minus the time that both spend on listening and waiting.'),
    ],
    see: [see('How Wi-Fi works', '/learn/how-wifi-works', 'How devices take turns.')],
    sources: [cite('ieee80211', 'Channels and channel access in Wi-Fi.')],
  }),
  experiment<'wireless'>({
    id: 'bluetooth-hopping', sim: 'wireless', start: start('bluetooth', { six: true, busy: 80, adaptive: false }), solution: start('bluetooth', { one: true, six: true, eleven: true, busy: 80, adaptive: true }),
    intro: 'Your headphones share the air with the Wi-Fi of the whole house, at a hundredth of its power. By rights they should be drowned out. Instead they keep jumping: 1,600 times a second, from one frequency to another. And with time they learn where not to land.',
    background: ['Bluetooth Classic uses 79 channels, each 1 MHz wide, in the same band as Wi-Fi.', 'Sender and receiver know the same sequence of jumps, and change channel together.', 'A packet that got lost is sent again on another channel.'],
    objectives: ['See how hopping spreads the risk', 'Understand adaptive hopping', 'Relate lost packets to busy channels'],
    parts: ['A Bluetooth link', 'Up to three Wi-Fi networks'],
    steps: [
      { text: 'One Wi-Fi network on channel 6 is sending 80% of the time. Look at which packets are lost, and how many.', when: (r) => n(r.networks) === 1 && r.adaptive === false && n(r.lost) > 10 },
      { text: 'Switch on two more networks, on channels 1 and 11. Now most of the band is taken.', when: (r) => n(r.networks) === 3 && r.adaptive === false },
      { text: 'Let Bluetooth avoid the busy channels.', when: (r) => r.adaptive === true && n(r.networks) === 3 },
    ],
    explanation: [
      'A Wi-Fi network covers about 21 of the 79 channels. A jump lands there in about one case of four, and most of these packets are lost. The others get through. That is the point of hopping: a disturbance never hits everything, only a share.',
      { tex: '\\text{lost}\\approx\\frac{21}{79}\\cdot 80\\%\\approx 21\\%', where: [['21', 'channels covered by one Wi-Fi network'], ['80\\%', 'how often it is sending']] },
      'With adaptive hopping, both sides keep a map of bad channels, and leave them out. At least 20 channels must stay in use. Between three Wi-Fi networks only 16 are clear, so a few busy ones have to stay. Even so, the losses fall from more than half to about a sixth.',
    ],
    simplified: 'The channels are either busy or free here, and the map is known at once. In reality it is learnt from failures, and updated all the time. Bluetooth Low Energy uses 40 wider channels and other rhythms, with the same idea.',
    challenges: [
      { text: 'Without avoiding, find the setting where fewer than 5% are lost, with at least one network on.', when: (r) => r.adaptive === false && n(r.networks) >= 1 && n(r.lost) < 5 && n(r.busy) > 0 },
    ],
    questions: [
      ask('q1', 'choice', 'What happens to a Bluetooth packet that is lost?', right('It is sent again, on another channel', 'The next jump comes within a fraction of a millisecond, so for most uses you never notice.'), wrong('The connection is cut', 'Losses are expected, and dealt with.'), wrong('It is sent again on the same channel until it arrives', 'That channel may be the problem.')),
      ask('q2', 'scenario', 'The music stutters whenever a large download runs on 2.4 GHz Wi-Fi. What helps most?', right('Move the download to 5 GHz', 'Then the two no longer share the band.'), wrong('Turn up the volume', 'The missing packets stay missing.'), wrong('Pair the headphones again', 'The pairing is fine. The air is full.')),
      ponder('q3', 'concept', 'Frequency hopping was once patented as a way to protect radio signals from jamming. Why does it help?', 'Someone who wants to disturb you would have to cover the whole band, or know the sequence. A disturbance on one frequency only hits you for a moment. An idea of this kind was patented in 1942 by Hedy Lamarr and George Antheil.'),
    ],
    see: [see('How a smartwatch and a smartphone communicate', '/learn/smartwatch-and-smartphone', 'Bluetooth at work, with its pauses.')],
  }),
  experiment<'wireless'>({
    id: 'nfc-coupling', sim: 'wireless', start: start('nfc', { cm: 10 }), solution: start('nfc', { cm: 3 }),
    intro: 'A bank card has no battery. When you hold it to the reader, a chip inside wakes up, does cryptography, answers, and dies again a moment later. The energy for all this comes from the reader, through a magnetic field that fades astonishingly fast. That is a limit, and also a protection.',
    background: ['Reader and card each have a coil. Together they work like a transformer without a core.', '[[nfc|NFC]] works at 13.56 MHz. Its wave is 22 m long, so at this distance only the magnetic field near the coil matters.', 'The card answers by loading the field a little, and the reader notices.'],
    objectives: ['See how fast a near field fades', 'Understand why the angle matters', 'Tell apart near field and radio waves'],
    parts: ['A reader with a coil of 3 cm radius', 'A card without a battery'],
    steps: [
      { text: 'At 10 cm the card is asleep. Bring it closer until it wakes up.', when: (r) => r.awake === true && n(r.tilt) === 0 },
      { text: 'Find the greatest distance at which it is still awake.', when: (r) => r.awake === true && n(r.field) < 26 && n(r.tilt) === 0 },
      { text: 'At 2 cm, tilt the card until it falls asleep.', when: (r) => r.awake === false && n(r.cm) <= 2 },
    ],
    explanation: [
      { tex: 'B\\propto\\frac{r^3}{(r^2+d^2)^{3/2}}', where: [['r', 'radius of the coil, 3 cm'], ['d', 'distance from the reader']] },
      'Close to the coil the field is nearly constant. Beyond its own size, it falls with the third power of the distance: twice as far, an eighth of the field. So no clever amplifier turns a range of 4 cm into 4 m.',
      'What counts is how much of the field passes through the coil of the card. Turned edge-on, the field runs past it, and nothing is induced.',
      'The short range means that somebody has to come very close, and that is useful for paying. It is not the only protection. The chip also proves with cryptography that it is genuine, so a copied number is not enough.',
    ],
    simplified: 'One formula for one coil, and a threshold chosen to match a typical card. Real ranges depend on both coils, on metal nearby, and on how much the chip needs.',
    challenges: [
      { text: 'Hold the card at 1 cm or closer. What is the smallest tilt that puts it to sleep?', hint: 'It is more than at 2 cm.', when: (r) => r.awake === false && n(r.cm) <= 1 && n(r.tilt) <= 80 },
    ],
    questions: [
      ask('q1', 'choice', 'Where does the energy for the chip in a contactless card come from?', right('From the magnetic field of the reader', 'The coil in the card turns it into a voltage.'), wrong('From a very flat battery', 'Ordinary cards have none.'), wrong('From the warmth of your hand', 'It would not be nearly enough.')),
      ask('q2', 'scenario', 'A phone with a metal case cannot pay contactlessly. Why?', right('The metal shields the magnetic field', 'Currents in the metal cancel the field before it reaches the coil.'), wrong('Metal makes the phone too heavy', 'Weight plays no part.'), wrong('The case blocks the Wi-Fi', 'Paying does not use Wi-Fi.')),
      ponder('q3', 'concept', 'Is a contactless card in your pocket easy to misuse in a crowd?', 'To take money, somebody would have to hold a reader within a few centimetres, at the right angle, and be registered as a shop with a bank that can trace the payment. Reading alone is easier: a phone can often read the card number from as close. But the chip gives a new code for each payment, so that is not enough to pay with it in a shop. The risk is small, and not zero.'),
    ],
    see: [see('Read a tag from afar', '/lab/wireless/rfid-range', 'What changes when real waves do the work.')],
  }),
  experiment<'wireless'>({
    id: 'rfid-range', sim: 'wireless', start: start('rfid', { metres: 3, eirp: 35 }), solution: start('rfid', { metres: 9, eirp: 35 }),
    intro: 'In a warehouse, a gate reads two hundred boxes as they roll past, without a single battery among them. Each label catches a trace of the reader’s wave, runs a tiny chip on it, and answers by reflecting. How far can that go, and what sets the limit?',
    background: ['UHF tags work at 860 to 960 MHz, far away from the reader in terms of wavelength. Here real waves travel.', 'The chip needs about 16 microwatts to start, or −18 dBm. Good ones need less.', 'The tag has no transmitter. It changes how well its antenna reflects.'],
    objectives: ['Follow a power budget there and back', 'Find which of the two ways is the limit', 'See the effect of a turned label'],
    parts: ['A reader with the power allowed in Europe', 'A passive tag'],
    steps: [
      { text: 'At 3 m the tag is read. Look at the power on its way there, and on its way back.', when: (r) => r.heard === true && near(n(r.metres), 3, 0.05) },
      { text: 'Move the tag away until it is no longer read. Which of the two limits was reached first?', when: (r) => r.heard === false && n(r.tilt) === 0 && n(r.metres) > 5 },
      { text: 'Find the greatest distance at which it still works.', when: (r) => r.heard === true && n(r.arrives) < -16 && n(r.tilt) === 0 },
      { text: 'At 3 m, turn the tag by 90°.', when: (r) => r.heard === false && n(r.metres) < 3.3 && n(r.tilt) >= 80 },
    ],
    explanation: [
      { tex: 'P_{tag}=P_{reader}-L(d)+G_{tag}', where: [['L(d)', 'loss in free space, in dB'], ['G_{tag}', 'what the antenna of the tag gathers, about 2 dB']] },
      'The echo is far weaker than what arrives at the tag, because it travels the whole way twice. But the reader is a sensitive machine with a mains plug, and can hear it. The tag has to run a chip on what it catches. So the way there is the limit.',
      'Twice the range would need four times the power, and that is not allowed. The other way is better chips. In twenty years they have become many times more frugal, and the range has grown with that alone.',
      'For a reader with a straight antenna, a label turned by 90° disappears. That is why gates use several antennas at different angles, or antennas whose wave turns as it travels.',
    ],
    simplified: 'One tag in empty space, and a reader with a straight antenna. In a warehouse, metal and water reflect and absorb the wave, and hundreds of tags must take turns with their answers.',
    challenges: [
      { text: 'With 24 dBm, as in a small handheld reader, find the greatest distance.', when: (r) => n(r.eirp) <= 24 && r.heard === true && n(r.arrives) < -16 },
    ],
    questions: [
      ask('q1', 'choice', 'What limits the range of a passive UHF tag?', right('The power that reaches the tag', 'It has to be enough to start the chip.'), wrong('The number stored in it', 'It takes a few bits more or less, and no more power.'), wrong('The speed of light', 'The wave is there and back within nanoseconds.')),
      ask('q2', 'scenario', 'Tags on boxes with water bottles are hardly ever read. Why?', right('Water absorbs waves at these frequencies', 'It also changes the tuning of the antenna on the label. A spacer or another place on the box helps.'), wrong('The label gets wet', 'It also happens with dry labels.'), wrong('The bottles are too heavy', 'Weight plays no part.')),
      ponder('q3', 'concept', 'Why can a tag of this kind be read from 10 m, and a bank card only from 4 cm?', 'The tag catches a travelling wave, whose power falls with the square of the distance, and does very little with it. The card uses a near field that falls much faster, and its chip has to do real cryptography. The short range of the card is also intended.'),
    ],
    see: [see('Hold a card to a reader', '/lab/wireless/nfc-coupling', 'The near relative.')],
  }),
  experiment<'wireless'>({
    id: 'cellular-handover', sim: 'wireless', start: start('cellular', { margin: 0, shadow: 4, km: 0.4 }), solution: start('cellular', { margin: 6, shadow: 4, km: 1.6 }),
    intro: 'You make a call on a train, and somewhere between two towns the phone changes from one mast to the next. You hear nothing of it. If the phone changed too eagerly, it would jump back and forth. If it waited too long, the call would drop. It takes one small number to get this right.',
    background: ['A mobile network is made of cells, each with its own mast.', 'The phone measures its own mast and the neighbours all the time.', 'Changing from one to the next during a call is called a handover.'],
    objectives: ['See how the signal changes along a road', 'Understand why a margin is needed', 'Weigh too early against too late'],
    parts: ['Three masts along a road of 3.2 km', 'A phone that drives along it'],
    steps: [
      { text: 'With a margin of 0 dB, the phone always takes the strongest mast. Count the changes on the way. Two would be enough.', when: (r) => n(r.margin) === 0 && n(r.changes) > 2 },
      { text: 'Raise the margin until exactly two changes are left.', when: (r) => n(r.changes) === 2 && n(r.shadow) >= 3 },
      { text: 'Now set the margin to 10 dB, and look at the weakest signal that is used. What is the price?', when: (r) => n(r.margin) >= 10 },
    ],
    explanation: [
      'Between two masts, both are about equally strong. Buildings and trees make each of them stronger or weaker every few metres. Whoever always takes the best one changes every time the lead does. Each change costs messages, energy and a short gap.',
      'The margin, called hysteresis, demands a clear advantage: only when another mast is better by several dB does the phone change. After that, the old one would have to be better by the same amount to win it back.',
      'The same trick is in most thermostats. If it switched on at 20.0 °C and off at 20.0 °C, it would click all day. So it switches on at 19.5 and off at 20.5.',
    ],
    simplified: 'The shadows are regular ripples, so that you can compare. In a real network the mast decides, not the phone, and it also considers how full each cell is, how long the advantage has lasted, and how fast you are moving.',
    challenges: [
      { text: 'With shadows of 8 dB, find the smallest margin with at most four changes.', when: (r) => n(r.shadow) === 8 && n(r.changes) <= 4 && n(r.margin) <= 8 },
      { text: 'Set the shadows to 0. How large a margin do you need now?', when: (r) => n(r.shadow) === 0 && n(r.margin) === 0 && n(r.changes) === 2 },
    ],
    questions: [
      ask('q1', 'choice', 'What does a larger margin cause?', right('Fewer changes, and a weaker signal just before each change', 'The phone stays longer with a mast that is no longer the best.'), wrong('More changes', 'It makes changing harder.'), wrong('A stronger signal everywhere', 'The masts do not change.')),
      ask('q2', 'scenario', 'At one spot in your flat, the phone gets warm and its battery drains quickly. What may be going on?', right('It sits between two cells, and keeps changing or searching', 'Every change and every search costs energy. A weak signal also makes the phone send louder.'), wrong('The mast charges the phone', 'What arrives is far too weak for that.'), wrong('The spot is too close to a mast', 'Close to a mast the phone can send very softly.')),
      ponder('q3', 'concept', 'Why do cities have many small cells instead of a few large ones?', 'A frequency can be used again a short distance away. More cells mean fewer people for each, and so more data for everyone. The price is more masts, and more handovers.'),
    ],
    see: [see('Drown out a neighbour', '/lab/wireless/interference', 'Why the cells must not disturb each other.')],
  }),
]
