import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'antennas-and-range',
  intro: {
    what: 'Every radio link loses nearly all of its power on the way. This lesson follows that power from the transmitter through antenna, air and walls to the receiver, and adds it up. The sum is called a link budget.',
    why: 'Whether a sensor in the garden will reach the house should not be a matter of hope. A few additions tell you before you buy or build anything, and they tell you which part is worth improving.',
    problem: 'What arrives can be a million million times weaker than what was sent, and still be enough. Distance, walls, the ground and the way you hold the device all take their share. How do you keep account of numbers that differ so much?',
    where: 'In the planning of Wi-Fi, mobile networks, satellite links, farm sensors, car keys and drones. The method is the same for all of them.',
    engineer: 'A link that just works on the bench will fail in the rain. An engineer asks for the margin: how many decibels are left when everything has been subtracted? That single number separates a demonstration from a product.',
  },
  simple: [
    { type: 'statement', text: 'Think of a lamp without a shade, hanging in a dark field. From one step away you can read by it. From a hundred steps it is a dot.' },
    'The lamp has not become weaker. Its light has spread. The same light that covered a small globe around the lamp now covers an enormous one, and your eye catches only its own little piece.',
    'A radio wave does the same. Go twice as far away, and a quarter of the power is left. Go ten times as far, and a hundredth is left. Nothing has to be in the way for this to happen.',
    'Now put a mirror behind the lamp. In front of it the field becomes brighter, and behind it dark. The lamp gives no more light than before, but it goes where you want it. **An antenna can do that with radio.** The rod on a router sends all around, like the bare lamp. The dish on a roof sends into one narrow beam.',
    'Then there are things in the way. A curtain takes some of the light and a wall takes nearly all. For radio, a wooden door is a thin curtain, a brick wall a thicker one, and a wall of concrete with steel in it is almost a wall. Each takes its share of what is left when the wave gets there.',
    'At the far end sits the receiver. It needs a certain minimum to understand anything. So the question “will it reach?” becomes a simple account: how much goes out, what is lost, what is gained, and is there enough at the end? And, just as important, is there **something to spare** for the day when it rains or somebody parks a van in between?',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Antenna', body: 'A piece of metal, shaped so that current becomes a wave and a wave becomes current. The same antenna does both equally well.', term: 'antenna' },
      { name: 'Decibel', body: 'A way to write “how many times”. Plus 10 dB is ten times the power, plus 3 dB about twice. Minus 10 dB is a tenth. Losses in a row can then be added instead of multiplied.', term: 'decibel' },
      { name: 'dBm', body: 'Power itself, compared with one thousandth of a watt. 0 dBm is 1 milliwatt, 20 dBm is 100 milliwatts, and −90 dBm is a millionth of a millionth of a watt.' },
      { name: 'Gain', body: 'How much stronger an antenna sends in its best direction than one that sends equally everywhere. The unit is dBi. What it adds in front is missing at the sides.' },
      { name: 'Pattern', body: 'The shape of the coverage. For a straight rod it looks like a doughnut with the rod through the hole: strong all around, nothing from the tips.' },
      { name: 'Path loss', body: 'What is lost between two antennas, in decibels.', term: 'path-loss' },
      { name: 'Sensitivity', body: 'The weakest signal that a receiver can still read, in dBm. The slower the data, the lower it can be.' },
      { name: 'Margin', body: 'What arrives, minus what is needed. Below zero the link fails. A little above zero it fails on bad days.' },
    ] },
    '**How long is an antenna?** The electrons run from one end to the other and back. If the length fits the rhythm, they build up a strong swing with little effort. A straight antenna of half a wavelength does this, and so does a rod of a quarter of a wavelength that stands on a metal surface. At 868 MHz the quarter is 8.6 cm, at Wi-Fi’s 2.4 GHz it is 3.1 cm. Smaller ones are possible, as in every phone. They are folded, and pay for it with some of the power.',
    '**Two losses that cost nothing to avoid.** Do not point the tip of a rod at the other side, for there it sends almost nothing. And keep both antennas in the same position, both upright, or both flat and parallel. A wave that swings upright moves electrons in an upright rod, and hardly any in a flat one. This is called polarisation.',
  ],
  inside: [
    'A soil sensor in a field reports to a gateway in a farmhouse, 2 km away over open land. It uses 868 MHz and sends with 25 milliwatts, which is 14 dBm. Follow the power.',
    { type: 'walk', title: 'Where 25 milliwatts go', diagram: {
      label: 'Power leaves a radio chip, passes the board and an antenna, crosses two kilometres and a concrete wall, and goes through a second antenna and a cable into a receiver.',
      nodes: { chip: ['Radio chip', 0, 0, 'logic'], board: ['Track and matching', 1, 0, 'matter'], txa: ['Small antenna', 2, 0, 'connection'], air: ['2 km of air', 3, 0, 'connection'], wall: ['Concrete wall', 3, 1, 'matter'], rxa: ['Gateway antenna', 2, 1, 'connection'], cable: ['Cable', 1, 1, 'matter'], rx: ['Receiver', 0, 1, 'logic'] },
      links: ['chip>board: 14 dBm', 'board>txa: 13 dBm', 'txa>air: 11 dBm', 'air>wall: −86.2 dBm', 'wall>rxa: −94.7 dBm', 'rxa>cable: −92.7 dBm', 'cable>rx: −93.7 dBm'],
    }, steps: [
      { title: 'From chip to antenna', body: 'A little is lost in the copper track and in the parts that fit the antenna to the chip. Say 1 dB. 13 are left.', technical: 'The matching network turns the impedance of the antenna into the 50 ohms that the chip expects. A bad match sends power back: if a third of the voltage is reflected, a ninth of the power is, which costs about 0.5 dB.', at: ['chip', 'board'] },
      { title: 'A small antenna', body: 'The sensor is as small as a matchbox. Its antenna is shorter than it should be and sends less well than an ideal one. Minus 2 dB.', technical: 'A gain of −2 dBi is typical for a compact antenna. 14 − 1 − 2 = 11 dBm is the equivalent isotropic radiated power (EIRP), the figure that most rules limit.', at: ['board', 'txa'] },
      { title: 'Two kilometres', body: 'The wave spreads. This is by far the largest item: minus 97 dB. Of ten billion parts, about two arrive.', technical: '32.4 + 20·log₁₀(868) + 20·log₁₀(2) = 32.4 + 58.8 + 6.0 = 97.2 dB, for free space.', at: ['txa', 'air'] },
      { title: 'The wall', body: 'The gateway stands inside. The concrete takes another 8.5 dB, so about six sevenths of what had come so far.', technical: 'The model of 3GPP for concrete is 5 + 4·f, with f in gigahertz: 5 + 4 × 0.868 = 8.5 dB. Real walls differ a lot with thickness, steel and moisture.', at: ['air', 'wall'] },
      { title: 'The antenna in the house', body: 'A proper rod of half a wavelength. It gives back 2 dB, and the cable takes 1.', technical: 'A half-wave dipole has 2.15 dBi. Thin cables lose about half a decibel per metre and more at this frequency, so keep them short.', at: ['wall', 'rxa', 'cable'] },
      { title: 'Is it enough?', body: 'About −93.7 dBm arrive. The receiver can read signals down to −123 dBm in this mode. 29 dB are to spare. The link will hold.', technical: '−123 dBm is the typical value in the datasheet of the SX1276 for LoRa at a spreading factor of 7 and 125 kHz. The noise floor here is −174 + 51 + 6 = −117 dBm, so this method reads signals below the noise.', at: ['cable', 'rx'] },
    ] },
    'Look at the sizes. All the care with track, cable and antenna moves the result by a few decibels. The air costs 97. But 6 dB more is still twice the distance in the open, and you can get that with a better antenna and a gateway in the window.',
  ],
  deep: [
    ...simply(
      '**Then why not 50 kilometres?** With 29 dB to spare, the sum says that the sensor could stand almost thirty times as far away. In a real field it could not. The sum was made for empty space, and the Earth is in the way: grass, hills, trees and the ground itself.',
      'A radio wave needs more room than a ray of light. It uses a long, thick zone between the two antennas, shaped like a cigar. At 2 km and 868 MHz that cigar is 26 metres thick in the middle. If both antennas stand at the height of your knees, nearly half of it is under the ground. So the best advice for a poor outdoor link is often the simplest: **put one end higher up**.',
      '**What about a town?** Between houses, much more is lost than in a field. For the same 2 km, a model for cities gives 141 dB instead of 97. Doubling the power would win back 3 of the missing 44. The gateway has to go on the roof, and the sensor must speak more slowly.',
      '**Speak more slowly?** Yes. In a noisy room you say each word slowly and clearly, and are understood further away. Radio systems do that too. Your phone, your router and the sensor all fall back to slower forms when the signal is weak. Range and speed are two ends of one rope.',
      '**High or low frequency?** With the same simple antennas, a low frequency reaches further and passes through walls more easily. It also needs larger antennas and has less room for data. That is why a farm sensor uses 868 MHz, and why the fastest networks need an access point in nearly every room.',
      { type: 'expand', title: 'More power, or a better antenna?', text: 'More power helps in one direction only: the other side hears you better, and you hear it no better than before. A better antenna helps both ways, for it also collects more. Where the law limits what leaves the antenna, a sender with a strong antenna has to turn its power down. The gain in receiving remains.' },
    ),
    ...technically(
      'All of the above is one equation in decibels. Received power is transmitted power, plus gains, minus losses. The bracket is the free-space loss of Recommendation ITU-R P.525, here with metres instead of kilometres.',
      { type: 'formula', tex: 'P_r = P_t + G - \\left(20\\log_{10} d + 20\\log_{10} f - 27.6\\right) - W', inputs: [
        { symbol: 'P_t', name: 'transmit power', unit: 'dBm', min: 0, max: 30, value: 14, step: 1 },
        { symbol: 'G', name: 'both antennas, minus cables', unit: 'dB', min: -6, max: 40, value: -2, step: 1 },
        { symbol: 'd', name: 'distance', unit: 'm', min: 1, max: 100000, value: 2000, log: true },
        { symbol: 'f', name: 'frequency', unit: 'MHz', min: 100, max: 30000, value: 868, log: true },
        { symbol: 'W', name: 'walls and other obstacles', unit: 'dB', min: 0, max: 60, value: 8.5, step: 0.5 },
      ], result: { symbol: 'P_r', name: 'received power', unit: 'dBm', of: (v) => v.P_t + v.G - (20 * Math.log10(v.d) + 20 * Math.log10(v.f) - 27.6) - v.W }, say: (_, r) => { const m = (need: number) => (r - need >= 0 ? `${(r - need).toFixed(0)} dB to spare` : `${(need - r).toFixed(0)} dB too little`); return `A slow LoRa receiver at −123 dBm has ${m(-123)}. A fast Wi-Fi link that wants −65 dBm has ${m(-65)}.` } },
      '**Why frequency is in there.** Space does not weaken short waves more. The term comes from the receiving antenna. An antenna of fixed gain collects from an area of G·λ²/4π, so at ten times the frequency it is a hundred times smaller. If you keep the size of a dish and raise the frequency, its gain rises, and at both ends together it more than makes up for the loss. This is why microwave links and satellites use high frequencies with dishes.',
      '**Gain and size.** A dish of diameter D has a gain of about η(πD/λ)², where the efficiency η is typically 0.5 to 0.7. The beam becomes narrow in the same measure. With 30 dBi it is only about five degrees wide, and has to be aimed.',
      '**The ground.** The first Fresnel zone contains all points whose detour is at most half a wavelength. Its radius in the middle of the path is:',
      { type: 'equation', tex: 'r = \\tfrac{1}{2}\\sqrt{\\lambda\\,d}', where: [{ symbol: 'r', meaning: 'radius of the zone halfway between the antennas, in metres' }, { symbol: '\\lambda', meaning: 'wavelength in metres' }, { symbol: 'd', meaning: 'distance between the antennas in metres' }] },
      'For 0.345 m and 2,000 m that is 13.1 m. If at least 60% of the radius is clear, here 7.9 m, the loss stays close to that of free space. With low antennas, the echo from the ground arrives almost in antiphase. Beyond a certain distance the loss then grows by 12 dB per doubling instead of 6.',
      '**The same link in a town.** 3GPP, the group that writes the standards for mobile networks, publishes models that were fitted to measurements. For a base antenna at 25 m, a device at 1.5 m and no line of sight, the loss in decibels is 13.54 + 39.08·log₁₀(d) + 20·log₁₀(f), with d in metres and f in gigahertz. At 2 km and 0.868 GHz the result is 141.3 dB. Four versions of our link, then:',
      { type: 'code', language: 'text', title: 'One sensor, four situations', code: 'all values in dB or dBm      open land   open land   town      town\n                             indoors     on roof     indoors   on roof\nleaves the sensor (EIRP)      11.0        11.0        11.0      11.0\n2 km of path                 -97.2       -97.2      -141.3    -141.3\nconcrete wall                 -8.5         0.0        -8.5       0.0\ngateway antenna and cable     +1.0        +1.0        +1.0      +1.0\narrives                      -93.7       -85.2      -137.8    -129.3\nmargin, fast mode (-123)      29.3        37.8       -14.8      -6.3\nmargin, slow mode (-136)      42.3        50.8        -1.8       6.7', notes: [
        { line: 4, text: 'The town costs 44 dB more than free space, at the same distance. No antenna on a small sensor can win that back.' },
        { line: 8, text: 'Spreading factor 7: a message of a few bytes takes some tens of milliseconds.' },
        { line: 9, text: 'Spreading factor 12: 13 dB better, and the same message takes more than a second.' },
        { line: 9, text: 'The last column works on paper. The model gives a median with a spread of 6 dB, so about one place in eight would still fail. A gateway that is nearer is the honest answer.' },
      ] },
      '**How much margin?** Signals fade when people, cars or leaves move, because the echoes then add up differently. For a fixed outdoor link, 10 dB is a common minimum, and 20 dB is comfortable. If a link must work in 99% of all places in the model above, it needs 2.3 times the spread of 6 dB, so 14 dB.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A router in the hall', body: 'Its rods look like decoration, but they are half of the link. Upright rods send sideways, so they cover one floor well and the floor above poorly.', to: '/how-things-work/wifi-router' },
      { title: 'A house with new windows', body: 'Modern glass has a thin metal film that keeps the heat in. It keeps radio out as well: the 3GPP model gives 23 dB and more, where plain double glazing costs about 2. Many people lose their phone signal on the day the windows are changed.' },
      { title: 'A television satellite', body: 'It hangs 36,000 km away and sends with little more than a hundred watts per channel. The dish makes the difference, and it must point to within about a degree.' },
      { title: 'A sensor in a meter box', body: 'The box is made of steel. Whoever plans the link must add the box to the sum, or put the antenna outside.', to: '/how-things-work/iot-sensor' },
    ] },
    'A measurement you can do today: on a phone or laptop, find the display of the Wi-Fi signal in dBm. Note it at 2, 4 and 8 metres in one room, then behind one wall and behind two. In the open you should lose about 6 dB for each doubling. Indoors it will be less regular, because the echoes play a part. The step at the wall is the wall.',
  ],
  parts: [
    'What stands behind the antenna of a gateway on a roof. The way of a received signal leads from left to right and down, that of a sent one back up.',
    { type: 'explorer', diagram: {
      label: 'An outdoor antenna leads through a surge protector and a filter to a switch. From there, received signals pass a quiet amplifier into the radio chip, and sent ones come from a power amplifier. The protector is joined to earth.',
      nodes: { ant: ['Outdoor antenna', 0, 0, 'connection'], surge: ['Surge protector', 1, 0, 'matter'], filter: ['Band filter', 2, 0, 'matter'], sw: ['Send or receive switch', 3, 0, 'logic'], earth: ['Earth bar', 1, 1, 'matter'], pa: ['Power amplifier', 2, 1, 'matter'], lna: ['Low-noise amplifier', 3, 1, 'matter'], chip: ['Radio chip', 3, 2, 'logic'] },
      links: ['ant<>surge: cable', 'surge>earth: only in a storm', 'surge<>filter', 'filter<>sw', 'sw>lna: received', 'pa>sw: to be sent', 'lna>chip', 'chip>pa'],
    }, components: [
      { id: 'ant', name: 'Outdoor antenna', purpose: 'Meets the wave.', how: 'A rod in a plastic tube, high up and away from metal. Inside, several half-wave pieces often stand one above the other, so that less is sent into the sky and more to the horizon.', technical: 'A stack of this kind has about 5 to 8 dBi. The price is a flatter pattern: devices close under the mast may be served badly.', inputs: 'Waves, or current', outputs: 'Current, or waves', connects: 'The cable', topic: 'antennas', fails: 'Water in the connector. The loss grows over months, and only in wet weather at first.' },
      { id: 'surge', name: 'Surge protector', purpose: 'Leads the energy of a nearby lightning strike into the ground.', how: 'In normal times it is just a piece of line. At a high voltage, a small gas tube inside begins to conduct.', technical: 'It must add little capacitance, or it disturbs the match. It protects against induced surges, and not against a direct hit.', inputs: 'Signal, rarely a surge', outputs: 'Signal', connects: 'Antenna, filter and earth', topic: 'circuit-protection' },
      { id: 'earth', name: 'Earth bar', purpose: 'Gives the surge a short way out.', how: 'A thick copper wire to the earthing of the building, without loops.', technical: 'Follow the electrical rules of your country, and leave this work to a qualified person.', inputs: 'Surge current', outputs: 'Into the ground', connects: 'Protector and building earth', topic: 'circuit-protection' },
      { id: 'filter', name: 'Band filter', purpose: 'Keeps strong strangers out.', how: 'It lets through a narrow range around 868 MHz. A mobile mast on the same roof would otherwise deafen the receiver.', technical: 'Often a ceramic or surface acoustic wave filter. It costs 1 to 3 dB, and that is loss before the first amplifier, so it counts fully.', inputs: 'Everything the antenna catches', outputs: 'The wanted band', connects: 'Protector and switch', topic: 'filters-resonance' },
      { id: 'sw', name: 'Send or receive switch', purpose: 'Joins the antenna to one side at a time.', how: 'A transistor switch that changes within microseconds.', technical: 'Without it, 100 mW from the power amplifier would go straight into an input built for billionths of a milliwatt.', inputs: 'A command from the chip', outputs: 'One of two ways', connects: 'Filter and both amplifiers', topic: 'rf-fundamentals' },
      { id: 'lna', name: 'Low-noise amplifier', purpose: 'Makes the faint signal larger before anything can bury it.', how: 'It adds very little noise of its own. What comes after it matters much less.', technical: 'The first stage sets the noise figure of the receiver. This is why the amplifier belongs close to the antenna, and not at the end of a long cable.', inputs: 'Signals down to about −130 dBm', outputs: 'The same, some 15 to 20 dB stronger', connects: 'Switch and chip', topic: 'rf-fundamentals' },
      { id: 'pa', name: 'Power amplifier', purpose: 'Gives the signal its strength.', how: 'It is the hungriest part of the box while it sends.', technical: 'It must not distort, or it would send into the neighbouring channels. A filter after it removes the harmonics.', inputs: 'A small signal', outputs: 'Up to the limit set by the rules', connects: 'Chip and switch', topic: 'rf-fundamentals', fails: 'Sending without an antenna reflects the power back into it, and can destroy it.' },
      { id: 'chip', name: 'Radio chip', purpose: 'Turns waves into bits, and back.', how: 'It shifts the band down, samples it and lets a processor do the rest. It also reports how strong each message was.', technical: 'The reported signal strength and signal-to-noise ratio are your measuring instruments. Compare them with your budget: if they are 20 dB worse, something is wrong.', inputs: 'Amplified signal', outputs: 'Messages with their signal strength', connects: 'Amplifiers and the gateway’s processor', topic: 'radio-communication' },
    ] },
  ],
  system: [
    'A link budget is a plan. What follows is the way from the plan to a link that can be trusted.',
    { type: 'mermaid', label: 'A flowchart from the needs over the budget and a margin check to a measurement on site, with ways back to improve antenna height, speed or the number of gateways.', caption: 'Improve in this order: position, antennas, speed, more stations. Power comes last.', code: `flowchart TD
  A["Distance, walls,<br/>data and battery life"] --> B["Add up the budget"]
  B --> C{"Margin above<br/>10 to 20 dB?"}
  C -->|no| D["Higher position,<br/>better antenna"]
  D --> B
  C -->|still no| E["Slower mode, or<br/>another gateway"]
  E --> B
  C -->|yes| F["Measure on site"]
  F -->|much worse than planned| G["Look for the cause"]
  G --> B
  F -->|close to the plan| H["Install, and watch<br/>the signal strength"]` },
    'The budget also has to work in both directions. A gateway on mains power may shout, but the sensor still has to answer with its small battery. The weaker direction decides. And range is paid for with energy: a sensor in the slow mode is on the air more than ten times as long for each message, and its battery empties accordingly.',
  ],
  security: [
    'Range is not a wall. The distance at which **your** device loses the signal says little about the distance at which someone else does.',
    { type: 'concepts', items: [
      { name: 'Further than you think', body: 'A listener can use a large antenna and take time to aim it. With 15 dB more gain than your phone, the same signal can be picked up about five times as far away in the open. So decide what to encrypt as if everybody could hear it.' },
      { name: 'Less is still sensible', body: 'Use only as much power as you need, place the access point in the middle of the house, and turn directional antennas away from the street. This saves energy, disturbs the neighbours less and gives fewer people a signal. It does not replace encryption.' },
      { name: 'A near sender can be a far one', body: 'A strong signal proves nothing about distance. Door locks and car keys that open “because the key is near” need a way to measure the time of flight, and not only the strength.' },
      { name: 'Room against interference', body: 'A link with a thin margin fails at the first disturbance, by accident or on purpose. Margin is also protection. An alarm should send a sign of life regularly, and raise a fault if it stays away.' },
    ] },
    ...technically('Free-space loss is 6 dB per doubling, so 15 dB more antenna gain is a factor of 10^(15/20) = 5.6 in distance. In a cluttered area with an exponent of 3.9 it is a factor of only 2.4. When you assess a system of your own, write down the assumed range of a listener next to the measured range of the device, and keep them apart. Rules limit the radiated power, usually as EIRP or as effective radiated power (ERP), which is 2.15 dB lower because it is compared with a dipole. In shared bands they often limit the time on air too. An antenna with more gain can therefore make an approved device exceed what is allowed.'),
  ],
  takeaways: [
    'A wave spreads as it travels. In the open, twice the distance leaves a quarter of the power, which is 6 dB less.',
    'An antenna adds no power. It takes it from some directions and gives it to others, in sending and in receiving.',
    'In decibels, a link is a sum: power sent, plus gains, minus losses. The rest above the sensitivity is the margin.',
    'Walls, the ground and towns can cost far more than distance alone. Height is often the best improvement.',
    'Slower data can be read from weaker signals. Range is paid for with speed and energy.',
    'Your range is not the range of a listener. Rely on encryption, and not on distance.',
  ],
  check: { questions: [
    ask('gain', 'concept', 'An antenna has a gain of 9 dBi. Where does the additional power come from?',
      wrong('From an amplifier inside the antenna', 'Some products contain one, but gain in dBi describes the shape of the beam and needs no supply.'),
      wrong('From the wave, which grows in the metal', 'A passive piece of metal cannot add energy. It can only direct it.'),
      right('From the other directions, which get less', 'The total stays the same. It is gathered, as by the mirror of a torch.')),
    ask('sum', 'choice', 'A transmitter sends 20 dBm. The path takes 80 dB, a wall 10 dB, and the two antennas give 2 dB each. How much arrives?',
      right('−66 dBm', '20 + 2 − 80 − 10 + 2 = −66. In decibels, gains are added and losses subtracted.'),
      wrong('−74 dBm', 'This would be right if the antennas took 2 dB each. They give it.'),
      wrong('−110 dBm', 'Here the transmit power was subtracted. It is the starting point.')),
    ask('tenfold', 'choice', 'In the open, you move a receiver from 100 m to 1,000 m. By how much does the signal fall?',
      wrong('By 10 dB', 'That would be a tenth of the power. The distance grew tenfold, and the power falls with its square.'),
      right('By 20 dB', 'Ten times the distance means a hundredth of the power, and a hundred is 20 dB.'),
      wrong('By 60 dB', 'That is a factor of a million. It would take a thousand times the distance.')),
    ask('low-field', 'scenario', 'A weather sensor 1.5 km away works while you hold it over your head for the test. Mounted on a post 30 cm high, it is silent. The field is flat and open. What do you change first?',
      wrong('The transmit power, up to the limit', 'A few decibels cannot make up for a path that runs through the ground. It also costs battery life.'),
      wrong('The frequency, from 868 MHz to 2.4 GHz', 'The zone would be slimmer, but the free-space loss rises by almost 9 dB, and the antennas would have to be new.'),
      right('The height of the sensor or the gateway', 'The wave needs a thick clear zone. Near the ground, most of it is blocked, and the echo from the soil weakens the rest.')),
    ponder('weekend-house', 'practice', 'You want to link a shed to your house over 300 m of open lawn at 2.4 GHz. Both sides send 20 dBm and have antennas with 5 dBi. The receiver needs −70 dBm for the speed you want. Add up the budget and judge it.', 'Free-space loss: 32.4 + 20·log₁₀(2,400) + 20·log₁₀(0.3) = 32.4 + 67.6 − 10.5 = 89.5 dB. Arriving: 20 + 5 − 89.5 + 5 = −59.5 dBm. Needed are −70, so 10.5 dB are to spare. That is the lower end of what I would accept outdoors. I would mount both antennas at least 3 m high, because the clear zone in the middle has a radius of 3.1 m. Before that I check the rules, because 20 dBm and 5 dBi are 25 dBm of radiated power. In Europe only 20 dBm are allowed in this band, so I would have to turn the transmitters down by 5 dB, and only 5.5 dB would be left. Directional antennas with 12 dBi help even then: the transmitters are turned down further, but the receiving side gains 7 dB, which makes 12.5 dB to spare. The link needs encryption in any case.'),
  ] },
  related: [
    { label: 'From antenna to antenna', to: '/visualizations/antenna-link', why: 'Distance, walls and angles, added up while you move them.' },
    { label: 'Lose a signal', to: '/lab/wireless/signal-strength', why: 'Compare frequency bands behind real walls.' },
    { label: 'Turn an antenna', to: '/lab/wireless/antenna-direction', why: 'Find the blind spots of a rod.' },
    { label: 'What a radio wave is', to: '/learn/radio-waves', why: 'Where wavelength, phase and polarisation come from.' },
    { label: 'Wi-Fi networks in depth', to: '/learn/wifi-networks-in-depth', why: 'The same thinking for a whole building, with noise and channels.' },
    { label: 'IoT networks', to: '/learn/iot-networks', why: 'Which radio suits which reach and battery.' },
  ],
  references: [
    cite('ituFreeSpace', 'The free-space loss between two antennas, with frequency in megahertz and distance in kilometres.'),
    cite('gppChannel', 'Loss of glass and concrete by frequency, and loss in a town with its spread.'),
    cite('ituFresnel', 'Radius of the Fresnel zone, and the clearance of 60%.'),
    cite('sx1276', 'Sensitivity of a LoRa receiver in its fast and slow modes, as given by the maker.'),
    cite('ciscoRf', 'Gain, patterns, polarisation and signal strength in practice.'),
  ],
} satisfies Lesson
