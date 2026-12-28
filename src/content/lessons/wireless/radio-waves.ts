import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'radio-waves',
  intro: {
    what: 'A radio wave is a disturbance in electric and magnetic fields that travels through space by itself. It starts when charge is shaken in one place, and it can shake charge again in another.',
    why: 'A wire connects two points, and somebody has to lay it. Ships, aircraft and people who walk about cannot drag one behind them. A wave needs no wire, no air and no permission from the landscape.',
    problem: 'How can something that happens in one piece of metal be noticed in another, with nothing between them? And how do you keep thousands of such messages apart when they all cross the same space?',
    where: 'In every phone, router, car key, satellite and radio telescope. Light, the warmth of a fire and X-rays are the same kind of wave, only with other lengths.',
    engineer: 'Three numbers describe a wave well enough for most work: frequency, wavelength and strength. With them you can say how large an antenna must be, what a wall will do, and why a device works in one place and not half a step further.',
  },
  simple: [
    { type: 'statement', text: 'Tie a rope to a door handle and flick your end. A hump runs along the rope, and the handle rattles. The rope itself has gone nowhere.' },
    'That is a wave: something moves on, and it is not the material. In the rope, each piece pulls on the next. Your hand did the shaking, and the handle felt it a moment later.',
    'Now replace your hand by **electrons**, the tiny charged particles that move in every metal. Push them up and down in a metal rod, very quickly. Around the rod, space itself is disturbed. The disturbance runs outwards, and when it meets another metal rod, it pushes the electrons there up and down in the same rhythm. That rod is an [[antenna]], and so was the first one.',
    'And the rope between them? There is none. This is the strange part, and it puzzled clever people for a long time. A radio wave needs no air and no other material. It crosses the empty space between the Earth and the Moon without trouble.',
    'It is also fast. In one second it could run more than seven times round the Earth. To the Moon it needs a little over a second. Nothing travels faster.',
    'Light does exactly the same thing at exactly the same speed. That is no coincidence. **Light is this kind of wave too**, only a much shorter one. Your eye is a receiver for short waves, and a radio is a receiver for long ones.',
    'The rope helps with one more idea. You can flick it slowly or quickly, and gently or hard. How often you flick is one thing, how hard is another. A radio wave has both as well, and engineers use them to make the wave carry a message.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Field', body: 'A way to say what would happen at a place. An electric field pushes a charge that is put there. A magnetic field pushes a charge that moves. You notice a field only through what it does.' },
      { name: 'Electromagnetic wave', body: 'A changing magnetic field makes an electric one, and a changing electric field makes a magnetic one. Together they keep each other going and travel away from where they began.' },
      { name: 'Frequency', body: 'How many swings pass in one second. The unit is the hertz. A megahertz is a million swings a second, a gigahertz a billion.', term: 'frequency' },
      { name: 'Wavelength', body: 'The distance from one crest to the next, in metres. It decides what the wave can bend around and how large an antenna must be.', term: 'wavelength' },
      { name: 'Amplitude', body: 'How strong the swing is. With distance it shrinks. The frequency does not.' },
      { name: 'Phase', body: 'Where in its swing the wave is at a certain moment. Two waves that swing together are in phase, and add up. Two that swing against each other can cancel.' },
      { name: 'Polarisation', body: 'The direction in which the electric field swings: upright, flat, or turning like a corkscrew.' },
    ] },
    '**When one goes up, the other goes down.** All these waves travel at the same speed in empty space. If more of them pass each second, each has to be shorter. An FM station at 100 MHz sends waves 3 metres long. The waves of Wi-Fi at 2.4 GHz are about as long as a finger and a half, 12.5 centimetres.',
    '**One family, many names.** The waves below are all the same thing. The borders are agreements between people, and the numbers are round.',
    { type: 'code', language: 'text', title: 'The family, from long to short', code: 'name            one wave is about        you meet it as\nradio           kilometres to 1 mm       broadcasting, phones, Wi-Fi, radar\ninfrared        1 mm to 0.0007 mm        warmth, remote controls, glass fibre\nvisible light   0.0007 to 0.0004 mm      red is long, violet is short\nultraviolet     0.0004 to 0.00001 mm     sunburn, checking banknotes\nX-rays          the size of an atom      pictures of bones\ngamma rays      shorter still            radioactive decay, treating tumours', notes: [
      { line: 2, text: 'Radio is by far the widest part. Its upper end, with waves from about a metre down to a millimetre, is often called microwaves.' },
      { line: 4, text: 'All the colours you can see fit into this one narrow line.' },
      { line: 5, text: 'From about here on, a wave can break chemical bonds. Radio is thousands of times too weak for that in each single portion.' },
    ] },
    ...technically('Engineers name the radio bands by powers of ten. The International Telecommunication Union (ITU) gives each a number N, which reaches from 0.3 to 3 times 10ᴺ hertz. High frequency (HF) is 3 to 30 MHz, very high frequency (VHF) 30 to 300 MHz, ultra high frequency (UHF) 300 MHz to 3 GHz, and super high frequency (SHF) 3 to 30 GHz. Above that, up to 300 GHz, come the millimetre waves. The names are old: “high” frequency is low by the standards of today.'),
  ],
  inside: [
    'Follow a single note from a transmitter to a loudspeaker. Each box does one small job.',
    { type: 'walk', title: 'From a shaken charge to a sound', diagram: {
      label: 'A sound is put on a wave from an oscillator, made stronger and sent by an antenna. The wave crosses space to a second antenna, a tuned circuit picks it out, and a detector turns it back into sound.',
      nodes: { mic: ['Microphone', 1, 0, 'machines'], osc: ['Oscillator', 0, 1, 'matter'], mod: ['Modulator', 1, 1, 'logic'], amp: ['Amplifier', 2, 1, 'matter'], tx: ['Sending antenna', 3, 1, 'connection'], space: ['Space', 3, 2, 'connection'], rx: ['Receiving antenna', 2, 2, 'connection'], tune: ['Tuned circuit', 1, 2, 'matter'], out: ['Detector and loudspeaker', 0, 2, 'machines'] },
      links: ['mic>mod: sound as voltage', 'osc>mod: steady swing', 'mod>amp', 'amp>tx: current', 'tx>space: wave', 'space>rx: wave', 'rx>tune: tiny current', 'tune>out'],
    }, steps: [
      { title: 'Make a steady swing', body: 'An oscillator lets a voltage swing at a fixed rate, say 100 million times a second. By itself it says nothing. It is only the carrier.', technical: 'A quartz crystal sets the pace, usually at some tens of megahertz, and a control loop multiplies it up to the channel. The error of a cheap crystal is some tens of parts in a million: at 100 MHz a few kilohertz.', at: ['osc'] },
      { title: 'Put the message on it', body: 'The microphone turns sound into a small voltage. The modulator uses it to push the frequency a little up and down. Now the wave carries the note.', technical: 'Frequency modulation, as in FM radio. Digital systems change amplitude and phase instead, and pick from a fixed set of combinations.', at: ['mic', 'mod', 'osc'] },
      { title: 'Shake the electrons', body: 'The amplifier drives a strong current into the antenna. The electrons in the metal run up and down, 100 million times a second. Each moves only a tiny distance.', technical: 'Charge radiates when it is accelerated. A steady current makes a steady magnetic field and no wave.', at: ['amp', 'tx'] },
      { title: 'The wave leaves', body: 'The fields around the metal cannot follow instantly. What is further out still shows what the electrons did a moment ago. So a pattern of crests runs outwards.', technical: 'Close to the antenna, much of the energy only sloshes in and out of the field. Further away than about a sixth of a wavelength, the part that travels wins.', at: ['tx', 'space'] },
      { title: 'It shakes others', body: 'Every piece of metal in its way feels it: gutters, bicycles and the other antenna. In the antenna, a tiny current starts to flow in the same rhythm.', technical: 'Volts at the transmitter have become microvolts or less at the receiver. Every other transmitter in reach has left its trace in the same metal at the same time.', at: ['space', 'rx'] },
      { title: 'Pick out one of many', body: 'The tuned circuit works like a swing on a playground. It answers strongly to one rhythm, and hardly to any other. That is what you change when you turn the dial.', technical: 'A coil and a capacitor in resonance. Modern receivers first shift the wanted channel to a fixed or very low frequency, where sharp filters are easy to build.', at: ['rx', 'tune'] },
      { title: 'Get the note back', body: 'The detector watches how the frequency wobbles, and turns that into a voltage. The loudspeaker makes it sound again.', technical: 'The carrier has done its work and is thrown away. In a digital receiver, a converter samples the wave here, and the rest is arithmetic.', at: ['tune', 'out'] },
    ] },
    'Notice what crossed the space: no electrons, no air and no sound. Only a pattern of fields.',
  ],
  deep: [
    ...simply(
      '**Why does radio go through a wall when light does not?** For a wave, a material is a crowd of small charges that are tied to their places. If the rhythm of the wave suits them, they soak up its energy, and the wave ends there. The slow swing of radio does not suit the charges in dry brick and wood: they sway along and take little from it. Light does suit some of them, and countless small grains and fibres scatter the rest. Glass lets light pass, because its charges do not take it up and it has no grains. So “solid” is no answer. It depends on the wave and on the material.',
      '**Why does metal stop radio?** In metal, electrons are free. They run along with the arriving field and make a wave of their own, which goes back the way the first one came. The metal acts as a mirror. That is why a phone loses its signal in a lift.',
      '**Why is there a bad spot next to a good one?** Your router’s wave reaches you directly and also as an echo from the wall. The echo has travelled further. If it arrives half a swing late, crest meets trough, and the two weaken each other. At 2.4 GHz, half a wave is 6 centimetres. So moving a device by the width of a hand can really help.',
      '**Is it dangerous?** Radio can warm things up, as a microwave oven shows, and that is what the limits for transmitters guard against. What it cannot do is break up molecules in the body the way X-rays can. Its energy comes in portions that are far too small.',
      { type: 'expand', title: 'Who found this out?', text: 'In the 1860s and 1870s James Clerk Maxwell put what was known about electricity and magnetism into a few equations. They said that there should be waves of both, travelling at the speed of light. In the late 1880s Heinrich Hertz made such waves with sparks and caught them across the room. The unit of frequency carries his name.' },
    ),
    ...technically(
      'In vacuum, the product of frequency and wavelength is the speed of light. That speed is exactly 299,792,458 m/s, because the metre is defined by it.',
      { type: 'formula', tex: '\\lambda = \\frac{c}{f}', inputs: [
        { symbol: 'f', name: 'frequency', unit: 'Hz', min: 1e5, max: 1e11, value: 1e8, log: true },
      ], result: { symbol: 'λ', name: 'wavelength', unit: 'm', of: (v) => 299792458 / v.f }, say: (_, r) => { const show = (m: number) => (m >= 1 ? `${Number(m.toPrecision(3))} m` : m >= 0.01 ? `${Number((m * 100).toPrecision(3))} cm` : `${Number((m * 1000).toPrecision(3))} mm`); return `One wave is ${show(r)} long. A half-wave antenna would measure ${show(r / 2)}, a quarter-wave antenna ${show(r / 4)}. In practice both come out a few per cent shorter.` } },
      '**Worked example.** A station sends at 100 MHz. One wave is 299,792,458 ÷ 100,000,000 = 3.00 m long, so a quarter-wave rod is 75 cm, about the length of an old car aerial. At 2.437 GHz, the middle of Wi-Fi channel 6, the wave is 12.3 cm and the rod 3.1 cm. At 1 MHz, in the medium-wave band, a quarter wave would be 75 m high. That is why such stations have masts and not rods.',
      '**The plane wave.** Far from its source, a wave looks flat. Electric field E, magnetic field H and the direction of travel are perpendicular to one another, and E and H rise and fall together. Their ratio is fixed: in free space E divided by H is about 377 ohms. So the power that passes through each square metre follows from the electric field alone:',
      { type: 'equation', tex: 'S = \\frac{E^2}{377\\,\\Omega} = \\frac{P}{4\\pi d^2}', where: [{ symbol: 'S', meaning: 'power density in watts per square metre' }, { symbol: 'E', meaning: 'electric field strength in volts per metre, effective value' }, { symbol: 'P', meaning: 'power of a source that radiates equally in all directions, in watts' }, { symbol: 'd', meaning: 'distance in metres' }] },
      'A transmitter of 100 mW, seen from 10 m away: 0.1 ÷ (4π × 100) gives 80 µW per square metre, which is a field of 0.17 V/m. The formula also shows two different laws. Power falls with the square of the distance, but the field only with the distance itself, because the power goes with the square of the field.',
      '**Near and far.** Within about λ/2π of a small antenna, the fields that only store energy dominate. They fall much faster than the travelling part. At 2.4 GHz that zone ends after 2 cm. At 13.56 MHz it reaches 3.5 m, and contactless cards live entirely inside it. For a large dish there is a second border. Its beam is fully formed only at a distance of about 2D²/λ, where D is the diameter.',
      '**Matter.** An insulator slows the wave by the square root of its permittivity and shortens it by the same factor. On common circuit board material, waves run at about half the speed of light. A conductor lets the field in only for a thin skin. In copper that skin is about 1.3 µm at 2.4 GHz, which explains why a thin layer of metal is a good shield, and why a slot in it is a bad one.',
      '**Energy in portions.** A wave exchanges energy in quanta of size E = h·f. At 2.4 GHz a quantum is worth about 0.00001 electronvolt, for green light about 2.3. Breaking a chemical bond takes a few electronvolts. More transmit power means more quanta and no larger ones. Radio is therefore called non-ionising. The International Commission on Non-Ionizing Radiation Protection (ICNIRP) names heating of tissue as the only substantiated effect that matters for health, and sets its limits below the point where heating becomes harmful.',
    ),
  ],
  world: [
    'Different lengths suit different jobs. In each case, ask how long the wave is compared with the things in its way.',
    { type: 'examples', items: [
      { title: 'Radio across an ocean', body: 'Waves of some tens of metres are bent back to the ground by an electrically charged layer high in the air. With luck and little power, they reach other continents.' },
      { title: 'A window in a microwave oven', body: 'You can see your soup, but the oven’s waves stay inside. They are 12 cm long, and the holes in the metal grid behind the glass measure about a millimetre. Light is short enough to slip through.' },
      { title: 'A remote control', body: 'Many use infrared, not radio. It behaves like light: it does not pass through the wall, so your remote control does not switch the neighbour’s television.', to: '/how-things-work/smart-tv' },
      { title: 'A phone', body: 'It carries antennas for waves between about 50 cm and 5 cm, and some models for waves of about 1 cm. The shortest ones have to be aimed.', to: '/how-things-work/smartphone' },
      { title: 'A radio telescope', body: 'Stars and gas clouds send radio waves too. A telescope for them must be far larger than one for light, because its waves are so much longer.' },
    ] },
    'A small experiment at home: take a portable FM radio with a weak station, and move it slowly along a table. The hiss comes and goes every metre or so. You are walking through places where the direct wave and its echoes add, and places where they cancel.',
  ],
  parts: [
    'The simplest receiver has no battery and no chip. A crystal set, as it was built in the 1920s, runs on the energy of the wave alone. It works only near a strong transmitter for amplitude modulation, and in many countries those are being switched off. As a drawing it is still the best way to see what a receiver must do.',
    { type: 'explorer', diagram: {
      label: 'A crystal set: a long wire feeds a coil and a capacitor, a diode takes off one half of the swing, a small capacitor smooths it, and an earphone sounds. The lower ends of all parts are joined to earth.',
      nodes: { wire: ['Long wire', 0, 0, 'connection'], coil: ['Coil', 1, 0, 'matter'], diode: ['Diode', 2, 0, 'matter'], ear: ['Earphone', 3, 0, 'machines'], earth: ['Earth', 0, 1, 'matter'], cap: ['Variable capacitor', 1, 1, 'matter'], smooth: ['Small capacitor', 2, 1, 'matter'] },
      links: ['wire>coil: tiny current', 'coil<>cap: swinging energy', 'coil>diode', 'diode>ear', 'diode>smooth', 'cap<>earth', 'cap<>smooth: common lower wire', 'smooth<>ear'],
    }, components: [
      { id: 'wire', name: 'Long wire', purpose: 'Catches the wave.', how: 'Ten or twenty metres of wire in the garden. The field pushes its electrons to and fro.', technical: 'It is far shorter than a quarter of a medium wave, so it catches little and behaves like a small capacitor. The coil makes up for that.', inputs: 'Waves of every station', outputs: 'All of them as one mixed current', connects: 'The coil', topic: 'antennas' },
      { id: 'coil', name: 'Coil', purpose: 'Is one half of the swing.', how: 'Current in the coil builds up a magnetic field. When the current fades, the field pushes it on.', technical: 'Together with the capacitor it resonates at 1/(2π√(LC)). With 200 µH and 130 pF that is close to 1 MHz.', inputs: 'Mixed current', outputs: 'A large swing at one frequency', connects: 'Wire, capacitor and diode', common: 'Copper wire on a cardboard tube', topic: 'capacitors-inductors' },
      { id: 'cap', name: 'Variable capacitor', purpose: 'Chooses the station.', how: 'Turning it changes how much charge it holds, and so the rhythm in which it and the coil pass energy back and forth.', technical: 'Four times the capacitance halves the frequency.', inputs: 'Your hand on the knob', outputs: 'Another resonance', connects: 'Coil and earth', topic: 'filters-resonance', fails: 'Hands near the coil add capacitance and shift the station.' },
      { id: 'diode', name: 'Diode', purpose: 'Lets only one half of the swing through.', how: 'An earphone cannot follow a million swings a second. The average of a full swing is zero, so it would hear nothing. Half a swing has an average, and that follows the voice.', technical: 'A germanium or Schottky diode, because it begins to conduct at a few tenths of a volt. This is envelope detection.', inputs: 'Swing with changing height', outputs: 'Pulses in one direction', connects: 'Coil and earphone', topic: 'diodes-transistors' },
      { id: 'smooth', name: 'Small capacitor', purpose: 'Fills the gaps between the pulses.', how: 'It holds a little charge from one pulse to the next. What is left follows the height of the wave, and that is the sound.', technical: 'Its time constant must be long against one radio swing and short against one swing of the sound.', inputs: 'Pulses', outputs: 'A smooth voltage', connects: 'Diode, earphone and earth', topic: 'capacitors-inductors' },
      { id: 'ear', name: 'Earphone', purpose: 'Makes the voltage audible.', how: 'A sensitive crystal earphone needs hardly any current. All the energy you hear came through the air.', inputs: 'A voltage in the rhythm of the voice', outputs: 'Sound', connects: 'Diode and earth', topic: 'radio-communication' },
      { id: 'earth', name: 'Earth', purpose: 'Is the other end of the antenna.', how: 'A current needs somewhere to go. The ground takes and gives back the charge that the wire pushes about.', technical: 'Portable radios use their own circuit board or the hand of the user as a counterweight instead.', inputs: 'Current', outputs: 'Current', connects: 'The lower wire', common: 'A metal rod in moist soil', topic: 'radio-communication' },
    ] },
    'A phone does the same jobs, with an amplifier, a mixer and software in place of the diode: catch everything, choose one frequency, read the changes.',
  ],
  system: [
    'The wave is the lowest step of a staircase. It knows nothing of bits, addresses or passwords. Those are agreements that people have put on top of it.',
    { type: 'mermaid', label: 'A staircase from the wave up to the message: wave, modulation, rules for sharing the air, network, and finally the app.', caption: 'Each step uses the one below and hides it from the one above.', code: `flowchart BT
  A["Wave<br/>frequency, strength, phase"] --> B["Modulation<br/>wave becomes bits"]
  B --> C["Sharing the air<br/>who sends when"]
  C --> D["Network<br/>addresses and routes"]
  D --> E["App<br/>your message"]` },
    'This helps when something fails. A dead spot behind a steel cupboard is a matter of the lowest step, and no setting in the software will cure it. A wrong password is a matter of a higher one, and a better antenna will not help. The next lesson works out how much of a wave is left when it arrives.',
  ],
  security: [
    'A wave cannot be told where to stop. Everything about wireless security begins with this fact.',
    { type: 'concepts', items: [
      { name: 'Reception is invisible', body: 'Whoever only listens sends nothing. Nobody notices a receiver, and no log shows it. So protection has to be in the message itself, by encryption, and not in the hope that nobody is near.' },
      { name: 'A wall is a weakening', body: 'Your walls take away part of the signal. A better antenna outside wins it back. Treat the street as part of the room.' },
      { name: 'Anybody can speak', body: 'A receiver hears a wave, and not who sent it. Doors, cars and alarms need a cryptographic proof that a command is genuine and new, so that a recording is of no use.' },
      { name: 'Drowned out', body: 'A strong transmitter on the same frequency covers a weak one. Doing so on purpose is called jamming, and it is illegal in most countries. An alarm system should report silence as a fault.' },
      { name: 'Circuits that talk by accident', body: 'Any fast current radiates a little, also inside a computer. For most of us this is only a source of noise. For devices that hold secrets, shielding and careful layout are part of the protection.' },
    ] },
    ...technically('Treat transmitting as something that needs a right. Some bands are open to approved devices with low power, and most need a licence. The rules differ between countries. For experiments with a transmitter, use a module that is approved for your region, or a cable with an attenuator between the two boards. That is quieter, repeatable and disturbs nobody. A [[tls|TLS]] connection or another layer of encryption makes the content safe even when the radio link below is not. What stays visible to everyone is that a device is sending, when, how much and on which frequency.'),
  ],
  takeaways: [
    'Shaken charge makes a wave of electric and magnetic fields, and the wave shakes charge elsewhere.',
    'It needs no material, and in empty space it always travels at the speed of light.',
    'Frequency times wavelength is the speed of light. Higher frequency means shorter waves and smaller antennas.',
    'Radio, infrared, light and X-rays are one family. The wavelength decides what stops them.',
    'Waves add where they are in step and cancel where they are not. That is why a few centimetres can matter.',
    'A wave does not stop at your wall. Privacy comes from encryption.',
  ],
  check: { questions: [
    ask('what-travels', 'choice', 'A transmitter on a hill reaches your radio. What has travelled from there to here?',
      wrong('Electrons that left the antenna', 'The electrons stay in the metal and move only a tiny distance to and fro.'),
      right('A pattern of electric and magnetic fields', 'The fields keep each other going and need no material to travel in.'),
      wrong('Vibrating air', 'That would be sound. Radio also crosses the empty space to a satellite.')),
    ask('double-frequency', 'concept', 'You change a transmitter from 1 GHz to 2 GHz. What happens to the wave in empty space?',
      wrong('It travels twice as fast', 'All electromagnetic waves travel at the same speed in empty space.'),
      wrong('It becomes twice as strong', 'Strength is a separate property. It depends on the power and the distance.'),
      right('Each wave is half as long', 'Twice as many waves share the same distance per second, so each takes half of it: 15 cm instead of 30.')),
    ask('dead-spot', 'scenario', 'A temperature sensor at 2.4 GHz loses its connection on a certain spot of the shelf. Moved by a hand’s width, it works. Nothing else has changed. What is the best explanation?',
      right('Direct wave and echo cancel at that spot', 'Half a wavelength is about 6 cm here, so good and bad places lie only centimetres apart.'),
      wrong('The sensor was out of range by a few centimetres', 'A hand’s width changes the distance to the router by almost nothing.'),
      wrong('The shelf stores the wave', 'Wood absorbs a little and holds nothing back. That would not depend on such a small step.')),
    ponder('antenna-length', 'practice', 'You want to build a simple quarter-wave antenna for a sensor at 868 MHz. How long is it? And what if you used the same rod at 433 MHz?', 'The wavelength is 299,792,458 divided by 868,000,000, which is 0.345 m. A quarter of that is 8.6 cm. In practice I would start a little longer and shorten it while measuring, because the end of the rod and the board nearby change the result by a few per cent. At 433 MHz the wave is about twice as long, 69 cm, and a quarter is 17.3 cm. The same rod would then be only an eighth of a wave. It would still receive something, but it would not be in resonance, and much of the transmitter’s power would be sent back into the circuit.'),
    ponder('six-kinds', 'practice', 'Name six kinds of electromagnetic waves from long to short, each with one use. Which of them could your body notice by itself?', 'Radio for broadcasting, microwaves for Wi-Fi and ovens, infrared for remote controls, visible light for seeing, ultraviolet for making banknotes glow, X-rays for pictures of bones. Microwaves are strictly the upper part of radio. With the body alone, I see visible light and feel infrared as warmth on the skin. Ultraviolet is noticed only later, as sunburn. Radio and X-rays pass unnoticed, so instruments are needed for both.'),
  ] },
  related: [
    { label: 'Measure a radio wave', to: '/lab/wireless/radio-waves', why: 'Change frequency and strength, and watch what happens to the length.' },
    { label: 'A radio wave', to: '/visualizations/radio-wave', why: 'Frequency, wavelength, amplitude and phase in one moving picture.' },
    { label: 'Will it reach? Antennas and range', to: '/learn/antennas-and-range', why: 'How much of the wave arrives, worked out step by step.' },
    { label: 'Filters and resonance', to: '/learn/filters-and-resonance', why: 'How a coil and a capacitor choose one frequency.' },
    { label: 'How Wi-Fi works', to: '/learn/how-wifi-works', why: 'What people have built on top of the wave.' },
    { label: 'What is electricity?', to: '/learn/what-is-electricity', why: 'More about the charge that starts it all.' },
  ],
  references: [
    cite('nasaWaves', 'How changing fields form waves that need no medium, and the work of Maxwell and Hertz.'),
    cite('nasaRadio', 'Radio waves as the longest of the family, their discovery, and why radio telescopes are large.'),
    cite('waveProduction', 'Accelerated charge radiates, and both fields are in phase and perpendicular to the direction of travel.'),
    cite('nistLight', 'The exact value of the speed of light in vacuum.'),
    cite('ituBands', 'Names and borders of the radio bands.'),
    cite('icnirpRf', 'Heating as the only substantiated health effect of radio fields, and the idea behind the limits.'),
  ],
} satisfies Lesson
