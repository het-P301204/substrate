import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { common } from '../device-components'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'wireless-earbuds',
  tour: tour('You turn on noise cancelling',
    ['It listens outward', 'A microphone hears the noise around you slightly before it reaches your ear.', ['mic']],
    ['It predicts', 'The audio chip calculates the wave that would cancel that noise, with very little time to spare.', ['chip']],
    ['It plays the opposite', 'The speaker adds the inverted wave to your music. Peaks meet troughs and the noise shrinks.', ['speaker']],
    ['It checks itself', 'Many designs use a second microphone inside to measure what is left over and correct it.', ['mic', 'chip']]),
  overview: {
    what: 'Two small computers, each with a speaker, microphones and a radio, and a case that charges them.',
    problem: 'Cables catch on things and break. Traffic and engines drown out music, so people turn it up until it harms their hearing.',
    why: 'Bluetooth chips became small and frugal enough to fit in an ear, and fast enough to cancel sound while it is on its way there.',
    where: 'In ears on trains, in offices and gyms. Similar parts are used in hearing aids.',
    evolution: evolution(['1980s', 'Noise-cancelling headsets are developed for pilots.'], ['2000s', 'Bluetooth headsets for calls, on one ear.'], ['Mid 2010s', 'Pairs without any cable between them, with a charging case.'], ['Around 2019', 'Noise cancelling fits into earbuds.'], ['From 2022', 'A new Bluetooth audio standard (LE Audio) brings a better codec, broadcasts to many listeners, and support for hearing aids.']),
  },
  outside: [view('A pair', [
    spot('Ear tip', 84, 112, 'Soft silicone. A tight seal blocks more noise than any electronics, and without one there is no bass.'),
    spot('Outer microphone opening', 128, 118, 'A fine mesh keeps the wind out. Wind on the microphone is the hardest noise to cancel.'),
    spot('Stem', 208, 190, 'Holds the antenna and brings a microphone closer to your mouth.'),
    spot('Touch or pressure area', 222, 160, 'Feels a tap or a squeeze.'),
    spot('Charging contacts', 113, 224, 'Two small metal dots that meet the pins in the case. Dirt on them is a common reason for a bud that will not charge.'),
  ])],
  hardware: {
    intro: [
      ...simply('Each earbud does its work alone, yet both must play the same moment of the song at the same time. Your ears notice a difference of a few hundred-thousandths of a second between left and right.'),
      ...technically('Each bud is a Bluetooth audio system on a chip with a digital signal processor. Two real-time problems run side by side: synchronised playback to within some tens of microseconds, and a noise-cancelling path with a delay of only tens of microseconds.'),
    ],
    diagram: {
      label: 'Inside one earbud, with its case and phone.',
      nodes: { mics: ['Microphones', 0, 0, 'matter'], chip: ['Audio chip', 1, 0, 'logic'], speaker: ['Speaker driver', 2, 0, 'machines'], sensor: ['Wear and touch sensors', 0, 1, 'matter'], antenna: ['Bluetooth antenna', 1, 1, 'connection'], battery: ['Battery', 2, 1, 'matter'], twin: ['The other earbud', 0, 2, 'machines'], phone: ['Phone', 1, 2, 'machines'], box: ['Charging case', 2, 2, 'matter'] },
      links: ['mics>chip', 'chip>speaker', 'sensor>chip', 'chip<>antenna', 'battery>chip', 'antenna<>phone', 'antenna<>twin', 'box>battery'],
    },
    components: [
      { id: 'chip', name: 'Audio chip', what: 'A Bluetooth radio, a processor and a sound processor in one chip.', purpose: 'Receives music, unpacks it and removes noise.', how: 'It adds the calculated “anti-noise” to the music before both go to the speaker.', technical: 'A small core for the radio protocol, a signal processor for the codec and fixed filters for cancelling, which run at a very high sample rate to keep the delay down.', inputs: 'Radio packets and microphone signals', outputs: 'Sound samples', connects: 'Everything in the bud', fails: 'That bud is silent. Putting both back in the case resets them, and often helps.', topic: 'bluetooth-communication' },
      common.mic({ what: 'Two or three per bud: facing out, facing in, and one for your voice.', purpose: 'Hear the noise, your voice and what is left inside the ear.', fails: 'Noise cancelling whistles or stops, or callers cannot hear you. Earwax in the mesh is the usual cause.' }),
      common.speaker({ name: 'Speaker driver', common: '6 to 12 mm across', connects: 'The amplifier in the audio chip', how: 'A coil moves a thin membrane. In a sealed ear, very small movements are enough for deep notes.' }),
      { id: 'sensor', name: 'Wear and touch sensors', what: 'Tiny detectors for skin and fingers.', purpose: 'Know whether they are in your ear, and what you want.', how: 'Infrared light or a change in an electric field shows that skin is close. The music pauses when you take one out.', inputs: 'Skin and touch', outputs: 'Play, pause, next', connects: 'The audio chip', fails: 'Music does not pause, or pauses by itself.', topic: 'sensor-integration' },
      common.battery({ common: '30 to 60 mAh, for 5 to 8 hours', connects: 'The audio chip and the charging contacts', fails: 'One side empties before the other after two or three years. The cell is glued in, so few can be repaired.' }),
      common.antenna({ name: 'Bluetooth antenna', fails: 'Sound drops out when your head or a pocket is between bud and phone.', technical: 'The head absorbs 2.4 GHz strongly, so the two buds rarely hear the phone equally well.' }),
      { id: 'twin', name: 'The other earbud', what: 'An equal partner on the other side of your head.', purpose: 'Plays the second channel at the same moment.', how: 'Both share one clock over the radio, and decide who talks to the phone.', technical: 'Older designs relay the stream from one bud to the other. LE Audio sends each bud its own synchronised stream.', inputs: 'Timing and its own channel', outputs: 'Sound', connects: 'By radio, past or around your head', fails: 'If one is lost, most can play in mono.', topic: 'bluetooth-communication' },
      { id: 'box', name: 'Charging case', what: 'A larger battery with a lid.', purpose: 'Refills the buds several times.', how: 'Two contacts pass current as soon as the buds are inside. The lid’s magnet tells it when to wake them.', inputs: 'USB-C or a charging pad', outputs: '5 volts for each bud', connects: 'The buds, by contacts', common: 'Three or four refills', fails: 'Both buds stay empty although they are fine.', topic: 'power-energy' },
      { id: 'phone', name: 'Phone', what: 'The source of the music.', purpose: 'Sends compressed sound and carries calls.', how: 'It packs the sound into small packets and sends each one a little ahead of time.', technical: 'SBC, AAC or LC3 at about 100 to 350 kbit/s. A buffer hides lost packets and also adds delay.', inputs: 'Your music', outputs: 'Radio packets', connects: 'Both buds', fails: 'Remove the pairing and pair again if they will not connect.', topic: 'bluetooth' },
    ],
  },
  electronics: {
    text: [
      ...simply('Sound is a wave of pressure. If a second wave pushes exactly when the first one pulls, almost nothing remains. The electronics have to produce that second wave while the first is still crossing one centimetre of air.'),
      ...technically('Sound needs about 30 microseconds for a centimetre. Microphone, converter, filter and speaker must together be quicker than that. Cancelling is therefore strong at low frequencies, where a small timing error hardly matters, and gives way to the passive seal above roughly 1 kHz.', 'Feedforward uses the outer microphone and predicts. Feedback uses the inner one and corrects. Hybrid designs do both.'),
      { type: 'formula', tex: '\\lambda = \\frac{c}{f}', inputs: [{ symbol: 'c', name: 'Speed of sound', unit: 'm/s', min: 330, max: 350, value: 343, step: 1 }, { symbol: 'f', name: 'Pitch', unit: 'Hz', min: 50, max: 10000, value: 100, log: true }], result: { symbol: 'λ', name: 'Wavelength', unit: 'm', of: ({ c, f }) => c / f }, say: ({ f }) => (f < 500 ? 'A long wave. An error of a millimetre is nothing, so an engine’s drone cancels well.' : f < 1500 ? 'Getting harder: the timing has to be very precise.' : 'Too short to cancel reliably. Here the rubber tip does the work.') },
    ],
    supplies: supplies(['Cell', '3.0 to 4.35 V', 'The audio chip’s converters'], ['Logic', 'Below 1 V', 'Processor and radio'], ['Microphones', '1.8 V', 'Very quiet, or you would hear it'], ['From the case', '5 V', 'Charging']),
    buses: buses(['PDM', 'Microphones and chip', 'One-bit sound, millions of times a second'], ['I2C', 'Sensors and chip', 'Touch and wear'], ['Charging contacts', 'Bud and case', 'Power, and a few bits about charge']),
  },
  computing: {
    text: [
      ...simply('One part of the chip can afford to think: it unpacks music that will be played a tenth of a second from now. Another part has no time at all, because it works against sound that is already on its way.'),
      ...technically('The codec runs on a signal processor in blocks of 7.5 to 10 ms. The cancelling path cannot work in blocks. It is a hard-wired filter that handles every sample as it arrives, while software only adjusts its coefficients in the background.'),
      'Memory is tiny here: a few megabytes at most. Flash, in the audio chip or beside it, keeps the firmware and the keys of paired phones. The working memory holds only a moment of sound. Songs stay on the phone.',
    ],
    units: units(['Radio core', 'Keeps the Bluetooth link'], ['Signal processor', 'Unpacks sound, cleans up your voice'], ['Cancelling filters', 'Fixed circuits with the shortest possible delay'], ['Always-on part', 'Waits for touch, a word or the lid']),
  },
  software: {
    layers: layers(['Phone app', 'Settings, updates, a test of the fit.', 'code'], ['Sound processing', 'Equaliser, voice pick-up, cancelling.', 'code'], ['Bluetooth stack', 'Profiles for music, calls and controls.', 'code'], ['Real-time system', 'A small scheduler with strict deadlines.', 'logic'], ['Hardware', 'Chip, microphones, speaker.', 'matter']),
    boot: boot(['Lid opens', 'A magnet sensor in the case wakes the buds.'], ['Firmware checked', 'From the chip’s own memory, in a fraction of a second.'], ['Buds find each other', 'And agree on roles.'], ['Phone answers', 'Known by its keys. Music can start.']),
    press: press('You tap to pause', ['Touch sensor', 'Feels a short change.'], ['Small core', 'Decides whether it was a tap or just hair.'], ['Radio', 'Sends “pause” to the phone.'], ['Phone', 'Stops the player and shows it on its screen.'], ['Both buds', 'Play what is left in the buffer, and fall silent together.']),
    background: 'Each bud measures the noise all the time and changes its filters. When it is not in your ear, it sleeps.',
    updates: 'Sent by the phone while the buds are in their case. Usually you do not notice.',
  },
  links: [via('Bluetooth audio', 'nearby', 'Music and calls', { technical: 'Classic Bluetooth, or LE Audio with the LC3 codec.', topic: 'bluetooth-communication' }), via('Between the buds', 'nearby', 'Timing, volume, who is in an ear', { topic: 'bluetooth-communication' }), via('Bluetooth Low Energy', 'nearby', 'Battery level, settings, finding a lost bud', { term: 'bluetooth-le', topic: 'bluetooth' }), via('Contacts to the case', 'inside', 'Charging', { topic: 'power-energy' })],
  exchange: exchange('Playing a song', ['Phone', 'Left bud', 'Right bud'], [1, 0, 'We are both here', 'An encrypted reconnection'], [0, 1, 'These are the formats I know. Which one?'], [1, 0, 'This one'], [0, 1, 'Left channel, play at time T'], [0, 2, 'Right channel, play at time T'], [2, 1, 'My clock agrees with yours'], [1, 1, 'Play, at T exactly']),
  cloud: { text: ['The earbuds never go online. The phone does that, for updates and, if you like, for finding a lost bud through other people’s phones.'], local: ['Music from the phone', 'Calls', 'Noise cancelling', 'Touch controls'], online: ['Streaming music, on the phone', 'Firmware updates', 'Finding lost buds', 'Voice assistants'] },
  security: {
    features: [guards.wireless({ topic: 'bluetooth-communication', risk: 'Someone nearby listens to a call or connects to your buds.', defence: 'Pairing agrees on keys that encrypt everything. Put them in pairing mode only where you trust the people around you.' }), guards.updates({ risk: 'Flaws in Bluetooth chips have let strangers connect.' }), guards.privacy({ name: 'Being followed', risk: 'A radio that always announces the same number can be tracked through a city.', defence: 'Good devices change their address every few minutes. Only paired ones can recognise them.', technical: 'Resolvable private addresses, made from a key that was exchanged at pairing.' }), { name: 'Your hearing', topic: 'wearables', risk: 'Loud music for hours damages the inner ear for good.', defence: 'Noise cancelling lets you listen more quietly. In traffic, let the outside in: many buds have a mode for that.' }],
  },
  system: {
    diagram: {
      label: 'Noise, music and your voice on their way through an earbud.',
      nodes: { noise: ['Noise outside', 0, 0], outer: ['Outer microphone', 1, 0, 'matter'], filter: ['Cancelling filter', 2, 0, 'logic'], mix: ['Mixer and amplifier', 3, 0, 'logic'], inner: ['Inner microphone', 1, 1, 'matter'], dsp: ['Sound processor', 2, 1, 'logic'], driver: ['Speaker', 3, 1, 'machines'], phone: ['Phone', 0, 2, 'machines'], radio: ['Bluetooth radio', 1, 2, 'connection'], ear: ['Your ear', 2, 2], net: ['Music service', 0, 3, 'connection'] },
      links: ['noise>outer', 'outer>filter', 'filter>mix', 'phone<>radio', 'radio<>dsp', 'dsp>mix', 'mix>driver', 'driver>ear', 'ear>inner', 'inner>dsp', 'inner>filter', 'net>phone'],
    },
    flows: [
      flow('cancel', 'It cancels an engine', steps(['The hum arrives', 'The outer microphone hears it first.', ['noise', 'outer']], ['A mirror image', 'The filter calculates what the wave will look like at your eardrum, and turns it upside down.', ['outer', 'filter'], 'The filter models the path through the ear tip, including its delay.'], ['Two waves meet', 'The speaker adds it. Push and pull nearly cancel.', ['filter', 'mix', 'driver', 'ear']], ['What is left?', 'The inner microphone listens, and the filter is corrected.', ['ear', 'inner', 'dsp']])),
      flow('music', 'It plays a song', steps(['From the service to the phone', 'The phone fetches the song, or already has it.', ['net', 'phone']], ['In small packets', 'Each is a hundredth of a second of music.', ['phone', 'radio']], ['Unpacked', 'The sound processor rebuilds the wave.', ['radio', 'dsp']], ['Heard', 'At exactly the same moment as on the other side.', ['dsp', 'mix', 'driver', 'ear']])),
      flow('call', 'You answer a call', steps(['Your voice', 'The microphones pick it up, together with the street.', ['outer', 'inner', 'noise', 'dsp']], ['Cleaned', 'The sound processor keeps what comes from your mouth.', ['dsp'], 'Beamforming with two microphones, helped by vibration in your jaw, and often by a small neural network.'], ['Sent', 'To the phone, and on to the other person.', ['dsp', 'radio', 'phone']])),
    ],
  },
  specs: { processor: 'Bluetooth audio chip with a signal processor, one in each bud', memory: 'A few megabytes at most', storage: 'A few megabytes of flash', power: 'A tiny lithium-ion cell in each bud and a larger one in the case', energy: 'About 10 to 30 mW', system: 'A small real-time system', links: 'Bluetooth', offline: 'Everything', updates: 'Through the phone' },
  learn: { first: ['frequency-wavelength', 'bluetooth'], further: ['bluetooth-communication', 'analog-digital-signals', 'adc-dac'], security: ['wireless-security'], see: [see('Signal scope', '/lab/signal', 'Add noise to a wave, and sample it.'), see('How sensors work', '/learn/how-sensors-work', 'From a moving membrane to a number.'), see('Hop with Bluetooth', '/lab/wireless/bluetooth-hopping', 'How music survives beside Wi-Fi.'), see('Charging a lithium cell', '/visualizations/battery-charging', 'What happens to a bud in its case, and why the last part is slow.'), see('How a smartwatch communicates with a smartphone', '/learn/smartwatch-and-smartphone', 'Pairing, keys and radio meetings, explained in full.'), see('What a radio wave is', '/learn/radio-waves', 'What travels between the phone and your ear.')], terms: ['frequency', 'sampling', 'mems', 'bluetooth-le', 'pairing', 'latency'] },
  references: [cite('noiseCancelling', 'Feedforward, feedback and hybrid designs.'), cite('leAudio', 'The newer codec, broadcasts and hearing aids.'), cite('bleSecurity', 'Pairing and private addresses.')],
} satisfies DeviceProfile
