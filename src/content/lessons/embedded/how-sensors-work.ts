import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-sensors-work',
  intro: {
    what: 'A sensor turns something in the physical world, such as warmth, light, movement or pressure, into an electrical signal. Another circuit turns that signal into a number.',
    why: 'Computers understand only numbers. Without sensors, a machine is blind and deaf. It could calculate for ever and never know that the room was on fire.',
    problem: 'The world is smooth, messy and full of noise, and a computer wants clean, separate values. A sensor and the electronics behind it build the bridge, and decide how much of the truth gets across.',
    where: 'A phone has more than ten. A car has over a hundred. They are in thermostats, lifts, taps, cameras, cots and coffee machines.',
    engineer: 'A system can never be better than what it measures. Knowing how a sensor works tells you how it will mislead you, and that is often the difference between a demonstration and a product.',
  },
  simple: [
    { type: 'statement', text: 'Dip your hand in the bath. Your skin does not send “38 degrees” to your brain. It sends a signal that is stronger or weaker, and your brain has learned what that means.' },
    'A sensor works in the same way. It contains something that **changes** when the world changes. A material that resists electricity less when it is warm. A tiny weight on a spring that shifts when you move. A crystal that gives off a little current when light hits it.',
    'That change is turned into a [[voltage]], and the voltage is turned into a number. But the number is only a number. Somebody has to work out that “512” means 21 degrees. Doing that carefully, by comparing with something you trust, is called [[calibration]].',
    'So there are always three questions to ask of a sensor. What does it **really** react to? How is that turned into a number? And how do we know that the number is right?',
    { type: 'note', title: 'A sensor may not measure what you think', text: 'A watch does not measure your heartbeat. It measures how much green light comes back from your skin, and works out a heartbeat from the ripples. A thermometer measures its own temperature, and hopes that the room is the same.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Sensing element', body: 'The part that reacts to the world. Everything else exists to serve it.' },
      { name: 'Analog signal', body: 'A voltage that can take any value and follows the world smoothly.' },
      { name: 'Converter', body: 'A circuit that measures the voltage and reports a number. Its full name is analog-to-digital converter, or ADC.', term: 'adc' },
      { name: 'Resolution', body: 'The smallest step it can show. Fine steps look precise, but do not make a reading correct.', term: 'resolution' },
      { name: 'Accuracy', body: 'How close the reading is to the truth.' },
      { name: 'Sampling', body: 'Measuring again and again at regular moments. Anything that happens in between is missed.', term: 'sampling' },
    ] },
    { type: 'visual', visual: 'adc', caption: 'One day of temperature, seen through a simple sensor. Lower the resolution and see how much of the day disappears between the steps.' },
    'Resolution and accuracy are easy to confuse. A bathroom scale that shows two decimals but is five kilos wrong has fine resolution and poor accuracy.',
  ],
  inside: [
    'Follow one temperature reading from the air to a number on a screen.',
    { type: 'walk', title: 'From warmth to a number', diagram: {
      label: 'Air warms a sensing element, which changes a voltage. The signal is conditioned, held, converted, corrected and shown.',
      nodes: { air: ['Air', 0, 0], element: ['Sensing element', 1, 0, 'matter'], condition: ['Amplify and filter', 2, 0, 'matter'], adc: ['Converter', 2, 1, 'logic'], mcu: ['Microcontroller', 1, 1, 'code'], display: ['21.4 °C', 0, 1, 'machines'] },
      links: ['air>element: heat', 'element>condition: small voltage', 'condition>adc: clean voltage', 'adc>mcu: 221', 'mcu>display: meaning'],
    }, steps: [
      { title: 'The world acts', body: 'Heat flows from the air into the sensor until the two are equally warm. This takes a while, which is why thermometers are slow.', technical: 'The sensor has a thermal time constant. After a sudden change it covers about 63% of the difference in one time constant, and is essentially settled after five.', at: ['air', 'element'] },
      { title: 'Something changes', body: 'The warm element gives a slightly higher voltage. For one common sensor it is 10 thousandths of a volt for each degree.', technical: 'The TMP36 gives 500 mV at 0 °C and rises by 10 mV per °C, so 21.4 °C gives 714 mV. Others change resistance, capacitance or current.', at: ['element'] },
      { title: 'Clean it up', body: 'The signal is small, and nearby wires add noise. A circuit makes it larger and smooths out the quick wobbles.', technical: 'An amplifier scales it to the range of the converter. A low-pass filter removes everything faster than half the sampling rate, which would otherwise turn up as false slow signals. That effect is called [[aliasing]].', at: ['element', 'condition'] },
      { title: 'Convert', body: 'The converter holds the voltage still for a moment and compares it with known steps, like weighing something with a set of standard weights.', technical: 'A successive-approximation converter tries the largest bit first, keeps it if the input is higher, and moves on to the next. Ten bits take ten comparisons.', at: ['condition', 'adc'] },
      { title: 'Give it meaning', body: 'The number arrives in the microcontroller. A formula turns it into degrees, with a small correction found by calibration.', technical: 'With a 3.3 V reference and 10 bits, 714 mV reads as about 221. Converting back and correcting for offset and gain gives the temperature.', at: ['adc', 'mcu', 'display'] },
    ] },
  ],
  deep: [
    ...simply(
      'Many sensors now arrive as **modules**. The sensing element, amplifier, converter and even the calibration are on one tiny chip, and it simply sends the finished number over two wires. That makes life easier, but the same steps still happen inside.',
      'Movement sensors are the most surprising. Inside is a real, moving weight, thinner than a hair, hanging on springs cut from silicon. When the phone moves, the weight lags behind, and the gap beside it changes. The chip measures that gap. Gravity pulls on the weight too, and so the phone knows which way is down.',
      { type: 'expand', title: 'Why take several readings and average them?', text: 'Noise is random, so it pushes some readings up and others down. Average a few and much of it cancels. The price is time: an average reacts late to a sudden change. Averaging also cannot fix a sensor that is always wrong in the same direction. For that you need calibration.' },
    ),
    ...technically(
      'An ideal converter with n bits and a reference voltage divides the range into 2ⁿ steps:',
      { type: 'formula', tex: 'D = \\left\\lfloor \\frac{V_{in}}{V_{ref}} \\cdot 2^{\\,n} \\right\\rfloor', inputs: [
        { symbol: 'V_in', name: 'input voltage', unit: 'V', min: 0, max: 5, step: 0.001, value: 0.714 },
        { symbol: 'V_ref', name: 'reference voltage', unit: 'V', min: 1, max: 5, step: 0.1, value: 3.3 },
        { symbol: 'n', name: 'resolution', unit: 'bits', min: 6, max: 16, step: 1, value: 10 },
      ], result: { symbol: 'D', name: 'the number reported', unit: '', of: (v) => Math.min(2 ** v.n - 1, Math.floor((v.V_in / v.V_ref) * 2 ** v.n)) }, say: (v) => `Each step is ${((1000 * v.V_ref) / 2 ** v.n).toPrecision(3)} mV, which for a TMP36 is ${((100 * v.V_ref) / 2 ** v.n).toPrecision(2)} °C.${v.V_in >= v.V_ref ? ' The input is above the reference, so the converter is stuck at its highest number.' : ''}` },
      'Notice that lowering the reference makes each step smaller. If your signal never exceeds 1 V, a 1.1 V reference uses the converter three times better than a 3.3 V one, for free.',
      'Real errors come in kinds, and each has its own cure. **Offset** and **gain** errors are constant and can be removed with a two-point calibration. **Non-linearity** needs a table or a curve. **Noise** can be averaged: the mean of N independent readings has √N times less noise. **Drift**, slow change with age or temperature, can only be managed by calibrating again.',
      { type: 'code', language: 'c', title: 'Reading a TMP36, with a sanity check', code: '#define SAMPLES 16\n\nfloat read_celsius(void) {\n    uint32_t sum = 0;\n    for (int i = 0; i < SAMPLES; i++)\n        sum += adc_read();\n\n    float volts = (sum / (float)SAMPLES) * 3.3f / 1024;\n    float celsius = (volts - 0.5f) * 100;\n\n    if (celsius < -40 || celsius > 125)\n        return NAN;          // broken wire?\n    return celsius;\n}', notes: [
        { line: 6, text: 'Sixteen readings cut random noise to a quarter, because the square root of 16 is 4.' },
        { line: 8, text: 'The reference is 3.3 V and the converter has 10 bits, which means 1,024 steps.' },
        { line: 9, text: 'The sensor gives 0.5 V at 0 °C and 10 mV per degree, so subtract 0.5 and multiply by 100.' },
        { line: 11, text: 'The sensor is specified from −40 to 125 °C. A loose wire often reads as 0 V, which would mean −50 °C. Better to report “unknown” than a lie.' },
      ] },
      { type: 'expand', title: 'How does a MEMS accelerometer measure so little movement?', text: 'The proof mass carries fingers that sit between fixed plates, forming two capacitors. When the mass moves, one gap shrinks and the other grows. The circuit measures the difference between the two, which cancels most errors that affect both. The movements are minute, so the measurement is averaged over many fingers and many cycles.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'An accelerometer turns the screen. A light sensor sets the brightness. A pressure sensor can tell which floor you are on.', to: '/how-things-work/smartphone' },
      { title: 'Smartwatch', body: 'Green light shines into the skin. Blood absorbs green, so the reflection dips a little with each heartbeat.', to: '/how-things-work/smartwatch' },
      { title: 'Robot arm', body: 'Encoders report the angle of each joint thousands of times a second, and a force sensor in the hand says when to stop squeezing.', to: '/how-things-work/robot' },
      { title: 'Laptop', body: 'A magnet in the lid and a small sensor in the base tell it that you have closed it. Temperature sensors inside the processor decide when the fan runs.', to: '/how-things-work/laptop' },
      { title: 'Industrial equipment', body: 'Vibration sensors on a motor notice a worn bearing weeks before it fails, because the pattern of the shaking changes.' },
    ] },
  ],
  parts: [
    'Open a modern sensor module and you find a chain of small parts, each of which passes something on.',
    { type: 'explorer', diagram: {
      label: 'A sensor module from sensing element to digital output.',
      nodes: { element: ['Sensing element', 0, 0, 'matter'], amp: ['Amplifier', 1, 0, 'matter'], filter: ['Filter', 2, 0, 'matter'], adc: ['Converter', 2, 1, 'logic'], logic: ['Correction logic', 1, 1, 'code'], bus: ['Digital interface', 0, 1, 'connection'], reference: ['Voltage reference', 2, 2, 'matter'] },
      links: ['element>amp', 'amp>filter', 'filter>adc', 'adc>logic', 'logic>bus', 'reference>adc'],
      frames: [{ name: 'Sensor module', from: [0, 0], to: [2, 2] }],
    }, components: [
      { id: 'element', name: 'Sensing element', purpose: 'Reacts to the world.', how: 'A piece of material or a tiny structure whose electrical behaviour depends on what is being measured.', technical: 'Resistive (thermistor, strain gauge), capacitive (touch, MEMS), light-sensitive (photodiode), magnetic (Hall effect) or piezoelectric (crystals that give a voltage when pressed).', inputs: 'Heat, light, force, a magnetic field', outputs: 'A small electrical change', connects: 'The amplifier', common: 'Thermistor, photodiode, MEMS mass', topic: 'sensor-integration' },
      { id: 'amp', name: 'Amplifier', purpose: 'Makes the signal large enough.', how: 'Many elements give thousandths or millionths of a volt. The amplifier multiplies that without adding much noise.', technical: 'Instrumentation amplifiers respond to the difference between two wires, so interference that hits both is rejected.', inputs: 'A tiny voltage', outputs: 'The same shape, larger', connects: 'Element and filter', common: 'Gain of 10 to 1,000', topic: 'analog-digital-signals' },
      { id: 'filter', name: 'Filter', purpose: 'Removes what is too fast to be real.', how: 'A room does not change temperature a thousand times a second, so anything that quick must be noise.', technical: 'An anti-aliasing filter must act before sampling. Afterwards, false signals look exactly like real ones.', inputs: 'Signal with noise', outputs: 'A smoother signal', connects: 'Amplifier and converter', common: 'One resistor and one capacitor', topic: 'capacitors-inductors' },
      { id: 'reference', name: 'Voltage reference', purpose: 'The ruler everything is measured with.', how: 'A very steady voltage. If it is 1% wrong, every reading is 1% wrong.', technical: 'A band-gap reference combines two temperature effects that cancel, and stays near 1.2 V over a wide range.', inputs: 'The supply', outputs: 'A fixed voltage', connects: 'The converter', common: '1.1 V, 2.5 V or 4.096 V', topic: 'power-regulation' },
      { id: 'adc', name: 'Converter', purpose: 'Turns the voltage into a number.', how: 'Compares the signal with the reference in finer and finer steps.', technical: 'Successive approximation is common up to 16 bits. Delta-sigma converters trade speed for resolution, and reach 24 bits for scales and audio.', inputs: 'A voltage and the reference', outputs: 'A number', connects: 'Filter, reference and logic', common: '10 to 24 bits', topic: 'adc-dac' },
      { id: 'logic', name: 'Correction logic', purpose: 'Applies what was learned at the factory.', how: 'Each sensor is a little different. Corrections measured before it was sold are stored in it.', inputs: 'Raw numbers', outputs: 'Corrected numbers', connects: 'Converter and interface', common: 'A few constants in non-volatile memory', topic: 'sensor-integration' },
      { id: 'bus', name: 'Digital interface', purpose: 'Delivers the reading.', how: 'A microcontroller asks, and the module answers. Some can also raise a signal when a limit is passed.', technical: 'Usually [[i2c]] or [[spi]]. An interrupt pin lets the processor sleep until there is something worth reading.', inputs: 'Requests', outputs: 'Readings', connects: 'The microcontroller', common: 'I²C at 100 or 400 kHz', topic: 'i2c' },
    ] },
  ],
  system: [
    'A sensor is the first link in a loop that ends with an action, and the action changes what the sensor sees next.',
    { type: 'mermaid', label: 'A thermostat loop: the room is sensed, converted, compared with a target, and a heater is switched, which warms the room again.', caption: 'A thermostat is a sensor in a circle. The same circle keeps a drone level and a lift in line with the floor.', code: `flowchart LR
  R["Room"] --> S["Temperature sensor"]
  S --> A["Converter"]
  A --> M["Microcontroller:<br/>too cold?"]
  M --> T["Relay or transistor"]
  T --> H["Heater"]
  H --> R
  M --> W["Wi-Fi"]
  W --> P["Your phone"]` },
    'Two branches leave the microcontroller. One goes back to the room, and must work even when the internet does not. The other tells you about it. Good designs keep them independent.',
  ],
  security: [
    'Software tends to believe its sensors, and that belief can be wrong by accident or on purpose.',
    { type: 'concepts', items: [
      { name: 'Broken quietly', body: 'A failed sensor often gives a perfectly normal-looking number. Check that readings are possible, that they change a little, and that they agree with a second sensor where lives depend on it.' },
      { name: 'Fooled', body: 'A sensor can be tricked by feeding it what it reacts to: a warm hand on a thermometer, a printed photo in front of a camera. Designs that matter use two different kinds of sensing.' },
      { name: 'Listening in', body: 'Readings can reveal more than intended. Power use shows when you are at home, and motion data can identify a person by their walk. Collect only what is needed, and encrypt it.' },
      { name: 'Drift', body: 'Sensors age. A gas alarm has an expiry date because its sensing element really does wear out.' },
    ] },
  ],
  takeaways: [
    'A sensor contains something that changes with the world, and turns the change into an electrical signal.',
    'A converter turns the signal into a number, and calibration gives the number its meaning.',
    'Resolution is how fine the steps are. Accuracy is how close to the truth they are. They are not the same.',
    'Averaging reduces random noise. It cannot correct a sensor that is always wrong in the same way.',
    'Never trust a reading blindly. Check that it is possible before you act on it.',
  ],
  check: { questions: [
    ask('precise', 'choice', 'A thermometer shows 23.47 °C, but the room is really 20 °C. What describes it best?',
      right('Fine resolution, poor accuracy', 'Two decimals show small steps. Being three and a half degrees out is a matter of accuracy.'),
      wrong('Fine accuracy, poor resolution', 'It is the other way round. The steps are small, but the answer is wrong.'),
      wrong('It is broken and useless', 'If it is always wrong by the same amount, a simple calibration would fix it.')),
    ask('average', 'choice', 'What does averaging 100 readings do for you?',
      wrong('Removes every error', 'A constant error is in every reading, so it stays in the average.'),
      right('Reduces random noise', 'Random errors point both ways and largely cancel. The noise falls to about a tenth.'),
      wrong('Makes the sensor respond faster', 'It responds more slowly, because old readings are mixed with new.')),
    ask('minus-fifty', 'scenario', 'A TMP36 in a greenhouse suddenly reports −50 °C. What should the firmware do?',
      wrong('Turn the heating to full', 'It would act on a reading that cannot be true, and might cook the plants.'),
      right('Treat it as a fault, keep a safe setting and raise an alert', '−50 °C means 0 V, which is what a disconnected sensor often gives. The sensor is not even specified below −40 °C.'),
      wrong('Average it with the earlier readings', 'That would hide the fault and slowly drag the temperature down.')),
    ponder('indirect', 'concept', 'Why do we say that a watch does not measure your heart rate directly?', 'It measures reflected light. Each beat pushes more blood into the skin, more green light is absorbed, and the reflection dips. Software finds the rhythm of those dips and reports it. That is why movement, a loose strap, tattoos or cold skin can upset the reading, although your heart has not changed.'),
    ponder('calibrate', 'practice', 'You have a cheap thermometer, some ice and a kettle. How could you check it?', 'Stir crushed ice with a little water. The mixture settles at 0 °C, so note what the thermometer shows. Boiling water gives a second known point, close to 100 °C near sea level and lower in the mountains. With two points you can work out a correction for everything in between. Keep the electronics dry and mind the steam.'),
  ] },
  related: [
    { label: 'Signal scope', to: '/lab/signal', why: 'Sample a wave too slowly and catch it telling a lie.' },
    { label: 'Smartwatch', to: '/how-things-work/smartwatch', why: 'Several sensors, sharing a very small battery.' },
  ],
  references: [
    cite('tmp36', 'The sensor’s voltage at 0 °C and 25 °C, its slope and its range.'),
    cite('adxl345', 'How a silicon mass on springs and differential capacitors measure acceleration.'),
    cite('ppg', 'How green light reveals the pulse.'),
    cite('atmega328', 'A real converter with 10 bits.'),
  ],
} satisfies Lesson
