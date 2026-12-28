import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'sensor-accuracy',
  intro: {
    what: 'This lesson is about the distance between a reading and the truth: where the difference comes from, how to measure it, and how much of it you can remove with a few minutes of work and two lines of code.',
    why: 'A display that says 21.37 °C looks trustworthy. It may be wrong by two degrees. Digits show how finely a device can write, not how much it knows.',
    problem: 'Every sensor has a fixed error, a random error and a slow change with age. They look alike in a single reading, but each needs a different cure. Averaging removes one of them and does nothing for the other two.',
    where: 'In every scale, thermometer, step counter and fuel gauge, and in the factories where sensors are adjusted one by one before they are sold.',
    engineer: 'You have to promise a number: “within half a degree, for five years”. To do that, you add up the errors of every part, decide what to calibrate, and choose a filter that calms the signal without making it late.',
  },
  simple: [
    { type: 'statement', text: 'Think of darts. A tight group far from the centre, and a wide cloud around the centre, are two quite different ways of missing.' },
    'The tight group is **precise** but not **accurate**. The player does the same thing every time, and it is wrong every time. That is good news, because the cure is easy: aim a little further left. The wide cloud is accurate on average, but no single throw can be trusted. Here the cure is patience: throw many times and take the middle.',
    'Sensors miss in the same two ways. One that always shows two degrees too much can be corrected once, for good. That is [[calibration]]. One that jumps up and down can be calmed by averaging.',
    'And there is a third way. A sensor that was right last year may be a little off today, because its material has aged. That is **drift**. No averaging helps against it, only checking again from time to time.',
    { type: 'note', title: 'More digits are not more truth', text: 'If a scale shows grams but is wrong by a whole kilogram, the grams are decoration. Always ask two questions: how fine is the step, and how large is the error?' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Accuracy', body: 'How close a reading is to the true value.', term: 'accuracy' },
      { name: 'Precision', body: 'How close repeated readings are to each other, right or wrong.', term: 'precision' },
      { name: 'Resolution', body: 'The smallest change that makes the reading change.', term: 'resolution' },
      { name: 'Sensitivity', body: 'How much the output changes for a given change of what is measured, such as 10 millivolts for each degree.' },
      { name: 'Offset', body: 'An error that is the same everywhere, like a scale that shows 200 grams when it is empty.' },
      { name: 'Gain error', body: 'An error that grows with the reading, like a ruler that has stretched.' },
      { name: 'Noise', body: 'Small random jumps that are different each time.' },
      { name: 'Drift', body: 'A slow change over months or with temperature.' },
    ] },
    'A real example shows how far apart these can be. The TMP117, a very good temperature sensor, reports in steps of 0.0078 °C. Its maker promises an error of at most 0.1 °C between −20 and 50 °C. So the reading may be off by about thirteen steps in either direction. The last digits are useful to see a **change**, not to know the **value**.',
    'A cheaper sensor for the weather, the BME280, gives humidity with a tolerance of ±3 per cent. If two of them in the same room show 45 and 50, both may be telling the truth as well as they can.',
  ],
  inside: [
    'You can calibrate a thermometer at your kitchen table. All you need is ice, water and one thermometer that you trust.',
    { type: 'walk', title: 'Calibrating with two points', diagram: {
      label: 'A sensor under test and a trusted thermometer sit first in ice water, then in warm water. Both pairs of readings give a gain and an offset, which are stored and applied to every later reading.',
      nodes: { ice: ['Ice water, 0.0 °C', 0, 0, 'connection'], warm: ['Warm water', 0, 2, 'matter'], sensor: ['Your sensor', 1, 0, 'machines'], trusted: ['Trusted thermometer', 1, 2, 'machines'], sums: ['Gain and offset', 2, 1, 'logic'], store: ['Stored in the device', 3, 1, 'code'], reading: ['Corrected reading', 3, 2, 'machines'] },
      links: ['ice>sensor: reads 1.3', 'warm>sensor: reads 42.1', 'warm>trusted: reads 40.0', 'sensor>sums', 'trusted>sums', 'sums>store', 'store>reading'],
    }, steps: [
      { title: 'A point that nature provides', body: 'Crushed ice in a little water, stirred, stays at 0.0 °C as long as there is ice. Your sensor, in a thin waterproof bag, shows 1.3.', technical: 'A well-made ice bath of clean water is within a few hundredths of a degree of 0 °C. Wait until the reading no longer changes: the sensor measures its own temperature.', at: ['ice', 'sensor'] },
      { title: 'A second point, far away', body: 'Now warm water. The thermometer you trust says 40.0. Your sensor says 42.1.', technical: 'Stir, and keep both tips together. The two points should enclose the range you care about. Outside it, you are guessing.', at: ['warm', 'sensor', 'trusted'] },
      { title: 'How stretched is it?', body: 'From the first point to the second, your sensor climbed by 40.8 degrees while the truth climbed by 40.0. So each of its degrees is a little too small. The factor is 40.0 divided by 40.8, which is 0.980.', at: ['sensor', 'trusted', 'sums'] },
      { title: 'And how shifted?', body: 'In ice it should say 0. With the factor it says 1.3 × 0.980, which is 1.27. So 1.27 has to be taken away.', at: ['ice', 'sums'] },
      { title: 'Remember it', body: 'Two numbers are stored in this one device: 0.980 and −1.27. The next sensor will need two others.', technical: 'Keep them in non-volatile memory with the date and a checksum. If the checksum is wrong, fall back to 1 and 0 and say so.', at: ['sums', 'store'] },
      { title: 'Use it', body: 'Tomorrow the sensor says 22.0. The device calculates 22.0 × 0.980 − 1.27 and shows 20.3 °C.', at: ['store', 'reading'] },
    ] },
    'Without the correction, the display would have been wrong by 1.7 degrees, and nobody would have noticed. If your warm thermometer is itself wrong by half a degree, so is your calibration. You can never be better than what you compare with.',
  ],
  deep: [
    ...simply(
      'Now the random part. Suppose readings jump about by half a degree. Take four and use the middle: the jumps shrink to about half. Take a hundred, and they shrink to a tenth. The rule is a square root, so each further improvement costs more and more readings.',
      'But averaging has a price: time. While you collect a hundred readings, the world moves on. An average that is too long shows you what the temperature **was**. For a room, a minute is fine. For a balancing robot, a hundredth of a second is already late.',
      'And some errors cannot be averaged away at all. If the sun shines on your thermometer, a thousand readings will tell you very precisely how warm a thermometer gets in the sun.',
      { type: 'expand', title: 'How can two bad sensors make one good one?', text: 'Phones and drones use a trick called sensor fusion. A gyroscope is smooth and quick, but slowly loses its way. An accelerometer knows where down is, but trembles with every shake. Trust the first for quick movements and the second in the long run, and the weaknesses cancel. Neither sensor could do it alone.' },
    ),
    ...technically(
      'With two points, the correction is a straight line. The gain is the true span over the measured span, and the offset puts the line through one of the points: `gain = (T2 − T1) / (R2 − R1)`, `offset = T1 − gain × R1`. This removes offset and gain error. It does not remove a curved error, for which you need more points and a table, or a polynomial.',
      'Independent random noise with a standard deviation σ falls with the square root of the number of readings N:',
      { type: 'formula', tex: '\\sigma_N = \\frac{\\sigma}{\\sqrt{N}}', inputs: [
        { symbol: 'σ', name: 'noise of one reading', unit: '°C', min: 0.01, max: 2, value: 0.4, log: true },
        { symbol: 'N', name: 'readings averaged', unit: '', min: 1, max: 1000, value: 16, log: true },
        { symbol: 'f_s', name: 'readings each second', unit: 'Hz', min: 0.1, max: 1000, value: 10, log: true },
      ], result: { symbol: 'σ_N', name: 'noise of the average', unit: '°C', of: (v) => v['σ'] / Math.sqrt(Math.max(1, Math.round(v.N))) }, say: (v, s) => { const n = Math.max(1, Math.round(v.N)), t = n / v.f_s; return `Two readings out of three will lie within ±${s.toPrecision(2)} °C of the average value. Collecting them takes ${t >= 1 ? `${Number(t.toPrecision(3))} s` : `${Number((t * 1000).toPrecision(3))} ms`}, and the answer lags behind by about half of that.` } },
      'This holds only if the noise is independent from one reading to the next. Slow noise, such as drift or 50 Hz hum sampled badly, does not average out. A curious side effect: if there is a little noise, averaging can also give a finer step than the converter has. Without any noise, every reading falls on the same step, and the average is no better.',
      '**Sampling rate.** Everything faster than half of the sampling rate folds back and appears as something slower. That is [[aliasing]], and no software can remove it afterwards. So an analog low-pass filter belongs **before** the converter. This and the amplifier in front of it are called signal conditioning.',
      'In firmware, the usual filter needs one variable instead of a hundred. Each new reading pulls the value a little towards itself. The second function joins a gyroscope and an accelerometer in the same spirit.',
      { type: 'code', language: 'c', title: 'Calibrate, smooth, combine', code: 'typedef struct { float gain, offset; } cal_t;\n\nfloat corrected(const cal_t *c, float raw) {\n    return c->gain * raw + c->offset;\n}\n\n/* tau: time constant in seconds, dt: time between readings */\nfloat smooth(float *state, float x, float dt, float tau) {\n    float a = dt / (tau + dt);\n    *state += a * (x - *state);\n    return *state;\n}\n\n/* rate in degrees per second, tilt in degrees */\nfloat fuse(float *angle, float rate, float tilt, float dt, float tau) {\n    float k = tau / (tau + dt);\n    *angle = k * (*angle + rate * dt) + (1.0f - k) * tilt;\n    return *angle;\n}', notes: [
        { line: 4, text: 'Two stored numbers, one line. Do this first, before any filtering or decision.' },
        { line: 9, text: 'With readings every 0.1 s and a time constant of 1 s, each new reading counts for 9%.' },
        { line: 10, text: 'After a jump, the output has covered 63% of the way after one time constant, and 95% after three.' },
        { line: 16, text: 'With 100 readings a second and tau of 0.5 s, k is 0.98.' },
        { line: 17, text: 'Short term: add up the gyroscope. Long term: lean towards the accelerometer. This is a complementary filter.' },
      ] },
      'To promise a total error, list every contribution over the full temperature range and life of the product: sensor, reference voltage, resistor tolerances, converter, self-heating, mounting, drift. Added up, they give the worst case. Independent ones may be combined as the root of the sum of squares, which is a likely value and not a guarantee. Say which of the two you did.',
      'Drift has to be planned for. For the TMP117, the datasheet gives a change of ±0.03 °C after 1,000 hours at 150 °C, an accelerated test. Gas and humidity sensors change far more, and some need checking every few months.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Bathroom scale', body: 'It sets its zero each time you wake it. That removes the offset. The gain was set in the factory with a known weight.', to: '/engineering/handbook/load-cell' },
      { title: 'Smartwatch', body: 'Steps, tilt and turns come from several sensors that correct each other. The wrist is a noisy place.', to: '/how-things-work/smartwatch' },
      { title: 'Thermostat', body: 'Its own electronics are warm, so it would read too high. The maker measures by how much, and subtracts it.', to: '/how-things-work/smart-thermostat' },
      { title: 'Drone', body: 'Before take-off it stands still for a moment and measures the offset of its gyroscopes.', to: '/how-things-work/drone' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The path of a measurement: element, amplifier, analog filter, converter with its reference, correction, digital filter and plausibility check.',
      nodes: { element: ['Sensing element', 0, 0, 'matter'], amp: ['Amplifier', 1, 0, 'matter'], filter: ['Analog filter', 2, 0, 'matter'], ref: ['Reference voltage', 0, 1, 'matter'], adc: ['Converter', 2, 1, 'logic'], cal: ['Correction', 2, 2, 'code'], digital: ['Digital filter', 1, 2, 'code'], check: ['Plausibility check', 0, 2, 'code'] },
      links: ['element>amp: millivolts', 'amp>filter', 'filter>adc', 'ref>adc', 'adc>cal: a number', 'cal>digital', 'digital>check'],
    }, components: [
      { id: 'element', name: 'Sensing element', purpose: 'Reacts to the world.', how: 'It changes with what you want to know, and always a little with other things too.', technical: 'Cross-sensitivity to temperature is the most common one. Many modules measure temperature as well, only to correct for it.', inputs: 'Warmth, force, light', outputs: 'A small change', connects: 'The amplifier', common: 'Mounted badly more often than chosen badly', topic: 'sensor-integration' },
      { id: 'amp', name: 'Amplifier', purpose: 'Makes the signal fill the range of the converter.', how: 'A signal that uses only a tenth of the range wastes nine tenths of the steps.', technical: 'Its own offset is amplified too. For microvolts, use a part with chopping or measure the offset and subtract it.', inputs: 'Millivolts', outputs: 'Volts', connects: 'Element and filter', topic: 'op-amps' },
      { id: 'filter', name: 'Analog filter', purpose: 'Keeps out what is too fast to be sampled.', how: 'A resistor and a capacitor in front of the converter.', technical: 'Place the cutoff well below half of the sampling rate. One stage falls by only 20 dB for each factor of ten.', inputs: 'Signal and noise', outputs: 'Signal and less noise', connects: 'Amplifier and converter', topic: 'filters-resonance' },
      { id: 'ref', name: 'Reference voltage', purpose: 'Is the ruler of the converter.', how: 'Every reading is a fraction of it. If it is off by 1%, so is everything.', technical: 'For a resistive divider, use the supply of the divider as reference. Then changes of the supply cancel. This is a ratiometric measurement.', inputs: 'The supply', outputs: 'A steady voltage', connects: 'The converter', common: '1 to 10% inside a microcontroller, 0.1% as a separate part', topic: 'adc-dac' },
      { id: 'adc', name: 'Converter', purpose: 'Turns the voltage into a number.', how: 'In steps. Twelve bits give 4,096 of them.', technical: 'Its own offset, gain and curvature errors are in the datasheet. A two-point calibration of the whole chain removes the first two along with those of the sensor.', inputs: 'A voltage', outputs: 'A number', connects: 'Reference and program', topic: 'adc-dac' },
      { id: 'cal', name: 'Correction', purpose: 'Removes what is always wrong.', how: 'Multiplies by the gain and adds the offset, both measured for this one unit.', inputs: 'A raw number', outputs: 'A physical value', connects: 'Stored calibration data', topic: 'sensor-integration' },
      { id: 'digital', name: 'Digital filter', purpose: 'Calms what is random.', how: 'An average, a running filter, or a median that throws out single wild values.', technical: 'A median of five removes isolated spikes completely, which an average cannot. Put it before the smoothing filter.', inputs: 'Corrected values', outputs: 'A calmer value, a little later', connects: 'Correction and check', topic: 'sensor-integration' },
      { id: 'check', name: 'Plausibility check', purpose: 'Doubts.', how: 'Is this value possible? Did it change faster than physics allows? Is it frozen?', inputs: 'A calm value', outputs: 'A value, or “I do not know”', connects: 'The rest of the program', topic: 'sensor-integration' },
    ] },
  ],
  system: [
    'In a product, calibration is part of production and of service, not a one-time trick.',
    { type: 'mermaid', label: 'The life of a calibration: chosen in design, measured in the factory, applied in use, checked in service.', caption: 'The chain of comparisons should end at a national standard. This is called traceability.', code: 'flowchart LR\n  A[Error budget in design] --> B[Factory: two points for each unit]\n  B --> C[Gain, offset and date stored]\n  C --> D[Every reading corrected]\n  D --> E{Still plausible?}\n  E -->|yes| D\n  E -->|no| F[Report, use a safe value]\n  D -->|once a year| G[Check against a reference]\n  G --> C' },
    'Whether each unit is calibrated is a question of money. A minute in the factory may cost more than a better sensor that needs none. Good engineers work out both.',
  ],
  security: [
    'Software usually believes its sensors. So the easiest way to mislead a device may be to mislead what it feels.',
    { type: 'concepts', items: [
      { name: 'A broken wire looks like a value', body: 'An open or shorted sensor often reads as the lowest or highest possible number. Reserve the ends of the range and treat them as faults.' },
      { name: 'Stuck is suspicious', body: 'A real signal always moves a little. If the last digit has not changed for an hour, something is frozen.' },
      { name: 'Two that disagree', body: 'Where a wrong value is dangerous, use two sensors of different kinds. If they disagree, go to the safe state.' },
      { name: 'Protected settings', body: 'Whoever can change the stored gain can change every reading. Protect calibration data like firmware: with a checksum against accidents, and a signature or locked memory against intent.' },
    ] },
    ...technically('Strong radio fields, light, sound or magnets can shift a reading from outside. Shielding, filtering and a check of the rate of change make this harder. Test your design with the disturbances it will meet.'),
  ],
  takeaways: [
    'Accuracy is closeness to the truth. Precision is closeness of the readings to each other. Resolution is only the size of the step.',
    'Offset and gain errors are the same every time, so two known points remove them.',
    'Random noise shrinks with the square root of the number of readings, and costs time.',
    'Drift needs checking again. Averaging does not help against it, nor against a badly placed sensor.',
    'Filter before the converter against aliasing, and after it against noise.',
    'A calibration is never better than the reference you compared with.',
  ],
  check: { questions: [
    ask('group', 'choice', 'Ten readings lie between 24.1 and 24.2 °C. The true value is 21.0 °C. What describes this sensor?',
      wrong('Accurate but not precise', 'Accurate would mean close to 21. It is three degrees away.'),
      right('Precise but not accurate', 'The readings agree with each other and are all wrong by the same amount. A calibration cures that.'),
      wrong('Broken', 'A constant error of this kind is easy to correct. Many cheap sensors behave like this.')),
    ask('average', 'choice', 'You average 4 readings and want to halve the noise that is left. How many readings do you need?',
      wrong('8', 'The improvement follows the square root. Twice as many readings give only 1.4 times less noise.'),
      right('16', 'The noise falls with the square root of the number, so half the noise needs four times as many.'),
      wrong('It cannot be improved', 'It can, as long as the noise is random and there is time.')),
    ask('sun', 'scenario', 'A weather station reads 6 degrees too high every sunny afternoon and is right at night. What helps?',
      wrong('A calibration with two points', 'The error is not fixed. It comes and goes with the sun, so no gain and offset fit.'),
      wrong('Averaging over an hour', 'The error lasts all afternoon. The average would be just as wrong.'),
      right('Shading the sensor and letting air pass', 'It measures its own temperature correctly. It is simply warmer than the air. Fix the mounting, not the number.')),
    ponder('resolution', 'concept', 'Why is a finer converter not always a better measurement?', 'More bits make the steps smaller, but they do not touch offset, gain error, drift or a badly placed sensor. If the reference is off by one per cent, every reading is off by one per cent, whether there are a thousand steps or a million. Finer steps help only when the step was the largest of all errors, or when you care about small changes and not about the value.'),
    ponder('kitchen', 'practice', 'Your sensor reads 0.8 in ice water and 98.8 where the truth is 100.0. Work out gain and offset, and correct a reading of 25.0.', 'The gain is 100.0 divided by 98.0, which is 1.0204. The offset is 0 minus 1.0204 times 0.8, which is −0.816. A reading of 25.0 becomes 25.0 × 1.0204 − 0.816, which is 24.69. As a test, put in 0.8 and 98.8: you must get 0.0 and 100.0.'),
  ] },
  related: [
    { label: 'How sensors work', to: '/learn/how-sensors-work', why: 'What happens before the number exists.' },
    { label: 'Read a temperature sensor', to: '/lab/microcontroller/temperature-sensor', why: 'Turn a raw reading into degrees in code.' },
    { label: 'Connect a resistive sensor', to: '/engineering/design/sensor-interface', why: 'How many steps of the converter is one degree worth?' },
    { label: 'IMU', to: '/engineering/handbook/imu', why: 'Several sensors that make up for each other.' },
  ],
  references: [
    cite('vim', 'The definitions of accuracy, precision, resolution, sensitivity, calibration and drift.'),
    cite('tmp117', 'Its step of 0.0078 °C, its error limits, and its change after 1,000 hours.'),
    cite('bme280', 'A humidity tolerance of ±3 per cent, and its built-in filter.'),
  ],
} satisfies Lesson
