import { cite } from '@/content/sources'
import { si } from '@/lib/units'
import type { DesignExercise, DesignInput, DesignStep } from '../types'
import { bipolarSwitch, buck, burstCapacitor, divider, ledDrive, linearSupply, loaded, lowPass, mosfetHeat, passes, rating, sensorDivider, standard, standardCapacitor, thermistor, trace } from './models'

const input = (key: string, name: string, unit: string, min: number, max: number, value: number, extra: Partial<DesignInput> = {}): DesignInput => ({ key, name, unit, min, max, value, ...extra })
const step = (name: string, sum: string, result: string, why: string): DesignStep => ({ name, sum, result, why })
const v = (n: number) => si(n, 'V'), a = (n: number) => si(n, 'A'), o = (n: number) => si(n, 'Ω'), w = (n: number) => si(n, 'W'), f = (n: number) => si(n, 'F'), hz = (n: number) => si(n, 'Hz')
const percent = (n: number) => `${(n * 100).toFixed(Math.abs(n) < 0.1 ? 1 : 0)}%`
const rated = (heat: number) => (Number.isFinite(rating(heat)) ? w(rating(heat)) : 'more than 5 W')

export const exercises: DesignExercise[] = [
  {
    id: 'led-resistor', title: 'Drive an LED', question: 'Which resistor, and can the pin supply it?', topic: 'transistor-circuits',
    brief: 'An indicator on a front panel must be clearly visible. It hangs on a supply or directly on a pin. Find the resistor, and decide whether the pin is strong enough.',
    assumptions: ['The LED holds its forward voltage, whatever the current. That is true to within some tenths of a volt.', 'A pin should give no more than 20 mA, and less if many pins work at once.', 'Resistors come in the E24 series. The next larger one is taken, so the current stays below the wish.'],
    inputs: [input('supply', 'Supply', 'V', 2, 24, 5, { step: 0.1 }), input('forward', 'Forward voltage of the LED', 'V', 1.6, 3.6, 1.9, { step: 0.1 }), input('mA', 'Wanted current', 'mA', 1, 350, 8, { log: true })],
    design: ({ supply, forward, mA }) => {
      const d = ledDrive({ supply, forward, wanted: mA / 1000 }), works = d.spare > 0.2
      if (!works) return { steps: [step('Voltage left for the resistor', `${v(supply)} − ${v(forward)}`, v(Math.max(0, d.spare)), 'There is too little left to set a current.')], choose: [], expect: ['The LED stays dark or glows faintly.'], warnings: ['The supply must be clearly higher than the forward voltage. Raise the supply, or use a converter made for LEDs.'] }
      const weak = d.amps <= 0.02, pin = weak && supply <= 5.5
      return {
        steps: [
          step('Voltage left for the resistor', `${v(supply)} − ${v(forward)}`, v(d.spare), 'The LED takes its share first.'), step('Resistor for this current', `${v(d.spare)} ÷ ${a(mA / 1000)}`, o(d.exact), 'Ohm’s law, for the resistor alone.'),
          step('Next larger standard value', 'E24 series', o(d.ohms), 'Larger means a little less current, which is the safe side.'), step('Real current', `${v(d.spare)} ÷ ${o(d.ohms)}`, a(d.amps), 'What will flow with this part.'), step('Heat in the resistor', `${v(d.spare)} × ${a(d.amps)}`, w(d.heat), 'It must bear at least twice that.'),
        ],
        choose: [['Resistor', `${o(d.ohms)}, ${rated(d.heat)}`, 'At least double the heat it will make.'], pin ? ['Switch', 'Directly on the pin', `${a(d.amps)} is within what a pin gives. Check the limit of your chip.`] : ['Switch', 'A transistor', weak ? `The LED hangs on ${v(supply)}. No pin may ever see that voltage.` : `${a(d.amps)} is too much for a pin.`]],
        expect: [`${a(d.amps)} through the LED.`, `${percent(d.heat / d.power)} of the energy becomes heat in the resistor.`, `If the LED needs 0.3 V more, the current falls to ${a(Math.max(0, d.spare - 0.3) / d.ohms)}.`],
        warnings: [...(d.spare < 1 ? ['Little voltage is left for the resistor, so small differences between LEDs change the current a lot.'] : []), ...(d.amps > 0.03 ? ['Small LEDs bear about 30 mA at most. For this current take a power LED on a heat sink.'] : []), ...(d.heat > 0.5 ? ['More than half a watt is lost. A switching LED driver with constant current does this better.'] : [])],
      }
    },
    limits: 'The forward voltage changes with temperature and from part to part. LEDs of several hundred milliamps need a constant-current driver and cooling.',
    tryThis: ['Lower the supply to 3.3 V. How much does the current change if the LED needs 0.3 V more?', 'Take a white LED with 3.0 V on a 3.3 V pin. Why is this combination a poor idea?', 'Put in 12 V and 300 mA, and look at the waste.'],
    see: [{ label: 'Build it in the lab', to: '/lab/circuit-design/design-indicator' }, { label: 'LED in the handbook', to: '/engineering/handbook/led' }], references: [cite('redLed', 'Forward voltage and current limits of a common LED.')],
  },
  {
    id: 'voltage-divider', title: 'Calculate a voltage divider', question: 'Which two resistors make 3 volts out of 12?', topic: 'resistors-potentiometers',
    brief: 'A signal or a battery voltage is too high for the converter of a microcontroller. Make it smaller with two resistors, and check what happens when something is connected to the output.',
    assumptions: ['The output feeds something that takes almost no current, such as a converter input.', 'You choose how much current the divider itself may use. Less saves energy. More makes the output stronger.', 'Both resistors have 1% tolerance.'],
    inputs: [input('vin', 'Highest input voltage', 'V', 1, 60, 15, { step: 0.5 }), input('vout', 'Output at that input', 'V', 0.5, 5, 3, { step: 0.1 }), input('uA', 'Current through the divider', 'µA', 5, 5000, 500, { log: true }), input('load', 'Resistance of the load', 'Ω', 1e3, 1e8, 1e7, { log: true })],
    design: ({ vin, vout, uA, load }) => {
      if (vout >= vin) return { steps: [], choose: [], expect: [], warnings: ['A divider can only make a voltage smaller. For a higher one you need a boost converter.'] }
      const d = divider({ input: vin, output: vout, current: uA / 1e6 }), out = loaded(vin, d.high, d.low, load), spread = 0.02 * (1 - vout / vin)
      return {
        steps: [
          step('Both resistors together', `${v(vin)} ÷ ${a(uA / 1e6)}`, o(vin / (uA / 1e6)), 'This sets the current.'), step('Lower resistor', `${v(vout)} ÷ ${a(uA / 1e6)}`, `${o(vout / (uA / 1e6))}, take ${o(d.low)}`, 'It carries the output voltage.'),
          step('Upper resistor', `${o(d.low)} × (${v(vin)} − ${v(vout)}) ÷ ${v(vout)}`, `${o((d.low * (vin - vout)) / vout)}, take ${o(d.high)}`, 'It carries the rest. Calculated with the lower one you really take.'), step('Real output', `${v(vin)} × ${o(d.low)} ÷ (${o(d.low)} + ${o(d.high)})`, v(d.real), 'With the values you can buy.'),
          step('Strength of the output', `${o(d.low)} ∥ ${o(d.high)}`, o(d.source), 'The output behaves like a source with this resistance inside.'), step('Output with the load', `load ${o(load)}`, v(out), 'The load lies beside the lower resistor.'),
        ],
        choose: [['Upper resistor', `${o(d.high)}, 1%`, `Carries ${v(vin - d.real)}.`], ['Lower resistor', `${o(d.low)}, 1%`, `Carries ${v(d.real)}.`], ...(d.source > 10000 ? [['Capacitor at the output', '100 nF to ground', 'A converter takes a gulp of charge at each reading. This holds it ready.'] as [string, string, string]] : [])],
        expect: [`${v(d.real)} without a load, ${percent(d.error)} away from the wish.`, `With 1% resistors it can be up to ${percent(spread)} higher or lower.`, `The divider uses ${a(d.current)} all the time.`],
        warnings: [...(out < d.real * 0.98 ? [`The load pulls the output down by ${percent(1 - out / d.real)}. Use smaller resistors, or a follower with an op-amp.`] : []), ...(d.heat > 0.1 ? [`${w(d.heat)} become heat. Is a divider the right tool?`] : []), ...(vin > 50 ? ['Above about 50 V touching becomes dangerous. Keep to lower voltages.'] : [])],
      }
    },
    limits: 'Never use a divider as a power supply: the output sinks as soon as the load draws current.',
    tryThis: ['Set the load to 10 kΩ and watch the output sink.', 'Find values for a battery device: less than 10 µA. What happens to the strength of the output?', 'Design the divider of the project “Simple voltage monitor”, and compare.'],
    see: [{ label: 'Build it in the lab', to: '/lab/electronics/voltage-divider' }, { label: 'Project: voltage monitor', to: '/engineering/projects/voltage-monitor' }], references: [cite('crcw', 'Tolerances and power ratings of resistors.')],
  },
  {
    id: 'transistor-switch', title: 'Design a transistor switch', question: 'How much base current is enough?', topic: 'transistor-circuits',
    brief: 'A pin must switch something that needs more current or a higher voltage than the pin can give: a relay, a fan, a strip of LEDs. Compare a bipolar transistor with a MOSFET.',
    assumptions: ['The bipolar transistor is used with a tenth of the load current in its base, because datasheets promise the low saturation voltage only then.', 'Base to emitter 0.75 V. Collector to emitter 0.3 V when fully on, and more at high currents.', 'The MOSFET is a type whose on-resistance is stated at your pin voltage.'],
    inputs: [input('pin', 'Voltage of the pin', 'V', 1.8, 5, 3.3, { step: 0.1 }), input('mA', 'Current of the load', 'mA', 10, 5000, 80, { log: true }), input('supply', 'Supply of the load', 'V', 3, 24, 5, { step: 0.5 }), input('mohm', 'On-resistance of the MOSFET', 'mΩ', 5, 500, 50, { log: true })],
    design: ({ pin, mA, supply, mohm }) => {
      const load = mA / 1000, b = bipolarSwitch({ pin, load }), heat = mosfetHeat(load, mohm / 1000), usable = b.amps <= 0.02 && load <= 0.5
      return {
        steps: [
          step('Base current for full saturation', `${a(load)} ÷ 10`, a(b.wanted), 'Not the gain on the front page. That one holds for amplifying, not for switching.'), step('Base resistor', `(${v(pin)} − 0.75 V) ÷ ${a(b.wanted)}`, `take ${o(b.ohms)}`, 'The next smaller standard value, so that the current is not too low.'),
          step('What the pin has to give', `(${v(pin)} − 0.75 V) ÷ ${o(b.ohms)}`, a(b.amps), 'Compare with the limit of your chip.'), step('Heat in the bipolar transistor', `${a(load)} × 0.3 V + base`, w(b.heat), 'A small package gets hot above about 0.3 W.'), step('Heat in the MOSFET', `(${a(load)})² × ${si(mohm / 1000, 'Ω')}`, w(heat), 'The pin gives no steady current at all.'),
        ],
        choose: usable
          ? [['Transistor', `NPN, at least ${a(load * 2)} and ${v(supply * 2)}`, 'Twice what is needed, for both.'], ['Base resistor', o(b.ohms), 'Between pin and base.'], ['Resistor from base to ground', '10 kΩ', 'Keeps it off while the pin is not driven.'], ['Diode across a coil', '1N4148 up to 150 mA, otherwise 1N4001', 'Only for relays, motors and valves. Its ring points to plus.']]
          : [['Transistor', `N-type MOSFET, at least ${v(supply * 2)}, ${mohm} mΩ or less at ${v(pin)}`, 'The figure must be stated at your pin voltage.'], ['Gate resistor', '100 Ω', 'Calms the edge and protects the pin.'], ['Resistor from gate to ground', '10 kΩ', 'Keeps it off while the pin is not driven.'], ['Diode across a coil', `At least ${a(load)}`, 'Only for relays, motors and valves. Its ring points to plus.']],
        expect: [usable ? `The load gets about ${v(supply - 0.3)} of the ${v(supply)}.` : `The load gets about ${v(supply - load * (mohm / 1000))} of the ${v(supply)}.`, usable ? `The transistor makes ${w(b.heat)} of heat.` : `The MOSFET makes ${w(heat)} of heat.`],
        warnings: [...(b.amps > 0.02 ? [`A bipolar transistor would need ${a(b.amps)} from the pin. That is too much, so a MOSFET is proposed.`] : load > 0.5 ? ['At this current a bipolar transistor loses a volt and gets hot, so a MOSFET is proposed.'] : []), ...(!usable && heat > 0.5 ? ['More than half a watt: the MOSFET needs a lower resistance or a heat sink.'] : []), ...(!usable && pin < 4.5 ? ['Many MOSFETs do not open fully at this gate voltage. Look for the on-resistance at 2.5 V or 3.3 V in the datasheet.'] : [])],
      }
    },
    limits: 'Switching losses are left out. They matter when you switch thousands of times a second. Motors draw many times their normal current at the start.',
    tryThis: ['Raise the load until the proposal changes. What decided it?', 'Take 2 A and a MOSFET with 500 mΩ. Could you touch it?', 'Set the pin to 1.8 V. What becomes difficult?'],
    see: [{ label: 'Drive a relay in the lab', to: '/lab/circuit-design/design-relay-driver' }, { label: 'Lesson: designing a transistor switch', to: '/learn/designing-a-transistor-switch' }], references: [cite('p2n2222', 'Saturation voltage at a tenth of the load current in the base.'), cite('fqp30n06l', 'On-resistance stated at two gate voltages.')],
  },
  {
    id: 'sensor-interface', title: 'Connect a resistive sensor', question: 'Which second resistor gives the best reading?', topic: 'sensor-integration',
    brief: 'A thermistor changes its resistance with temperature. The converter measures only voltages. Choose the second resistor of the divider so that the steps are finest where you need them.',
    assumptions: ['The thermistor follows the Beta equation, which fits to within about a degree over a range of some 50 degrees.', 'The converter measures against the same supply as the divider. Then the supply cancels out.', 'Fixed resistor from the output to ground, thermistor to the supply: warmer gives a higher number.'],
    inputs: [input('r25', 'Thermistor at 25 °C', 'Ω', 1e3, 1e5, 1e4, { log: true }), input('beta', 'Beta value', 'K', 3000, 4500, 3950, { step: 10 }), input('middle', 'Middle of your range', '°C', -10, 90, 22, { step: 1 }), input('bits', 'Bits of the converter', 'bits', 8, 16, 10, { step: 1 })],
    design: ({ r25, beta, middle, bits }) => {
      const d = sensorDivider({ at25: r25, beta, middle, bits }), top = 2 ** bits - 1, code = (c: number) => Math.round(d.share(c) * top), each = d.stepsEach
      const heat = (() => { const amps = 3.3 / (d.sensor + d.fixed); return amps * amps * d.sensor })()
      return {
        steps: [
          step('Resistance in the middle of the range', `${o(r25)} · e^(${beta} · (1/${(middle + 273.15).toFixed(0)} − 1/298))`, o(d.sensor), 'The Beta equation. Temperatures are counted from absolute zero.'), step('Second resistor', 'equal to the sensor there', `take ${o(d.fixed)}`, 'A divider reacts most strongly when both halves are equal.'),
          step('Reading in the middle', `${o(d.fixed)} ÷ (${o(d.fixed)} + ${o(d.sensor)}) × ${top}`, String(code(middle)), 'Close to half of the scale.'), step('Steps for one degree there', `${code(middle - 0.5)} to ${code(middle + 0.5)}`, each.toFixed(1), 'This is your resolution.'), step('Steps for one degree, 40 degrees warmer', '', d.slope(middle + 40).toFixed(1), 'Away from the middle the steps get coarser.'),
        ],
        choose: [['Fixed resistor', `${o(d.fixed)}, 1%`, 'Better 0.1%, because its error looks like a wrong temperature.'], ['Capacitor', '100 nF from the output to ground', 'Quiets the reading, and helps the converter.']],
        expect: [`One step is ${(1 / each).toFixed(each > 20 ? 3 : 2)} °C in the middle of the range.`, `The sensor warms itself with ${w(heat)} at 3.3 V.`, `At ${(middle + 40).toFixed(0)} °C the sensor has ${o(thermistor(middle + 40, r25, beta))}.`],
        warnings: [...(each < 5 ? ['Fewer than five steps for a degree. Take more bits, or average many readings.'] : []), ...(heat > 1e-3 ? ['More than a milliwatt in the sensor warms it noticeably. Take a larger thermistor, or switch it on only for the reading.'] : []), ...(bits > 12 ? ['Beyond 12 bits the noise of most built-in converters is larger than one step.'] : [])],
      }
    },
    limits: 'Real thermistors differ by some percent, so calibrate. For more than 50 degrees of range use the Steinhart-Hart equation or a table from the maker.',
    tryThis: ['Set the middle to 80 °C, as for a 3D printer bed. How does the resistor change?', 'Compare 10 and 12 bits.', 'Take a thermistor of 1 kΩ, and look at its self-heating.'],
    see: [{ label: 'From sensor to decision', to: '/visualizations/sensor-to-microcontroller' }, { label: 'Lesson: accuracy and calibration', to: '/learn/sensor-accuracy' }], references: [cite('atmega328', 'A converter with 10 bits that measures against its supply.')],
  },
  {
    id: 'bulk-capacitor', title: 'Select a capacitor', question: 'How much is needed to ride out a burst?', topic: 'capacitors-inductors',
    brief: 'A radio chip draws a strong current for a moment, and the supply is far away or slow. A capacitor beside the chip must carry it through without the voltage falling too far.',
    assumptions: ['The capacitor alone supplies the burst. That is the worst case.', 'A ceramic part of type X5R or X7R loses capacitance under voltage. You enter how much is left, from the maker’s curve.', 'The voltage rating should be about twice the supply for ceramic parts.'],
    inputs: [input('mA', 'Extra current in the burst', 'mA', 1, 2000, 300, { log: true }), input('us', 'Length of the burst', 'µs', 1, 10000, 100, { log: true }), input('mV', 'Allowed dip', 'mV', 10, 1000, 200, { log: true }), input('supply', 'Supply', 'V', 1.8, 24, 3.3, { step: 0.1 }), input('left', 'Capacitance left at this voltage', '%', 20, 100, 60, { step: 5 })],
    design: ({ mA, us, mV, supply, left }) => {
      const d = burstCapacitor({ amps: mA / 1000, seconds: us / 1e6, dip: mV / 1000 }), printed = d.need / (left / 100), chosen = standardCapacitor(printed), volts = [6.3, 10, 16, 25, 35, 50].find((x) => x >= supply * 1.9) ?? 63, esr = 0.1 * (mV / mA)
      const real = chosen * (left / 100)
      return {
        steps: [
          step('Charge for the burst', `${a(mA / 1000)} × ${si(us / 1e6, 's')}`, si(d.charge, 'C'), 'Current times time.'), step('Capacitance needed', `${si(d.charge, 'C')} ÷ ${v(mV / 1000)}`, f(d.need), 'C = Q ÷ ΔV.'), step('Printed value', `${f(d.need)} ÷ ${percent(left / 100)}`, f(printed), 'What must be on the reel, so that enough is left in use.'), step('Next standard value', '', f(chosen), 'Capacitors come in few steps, so go up.'),
          step('Highest ESR', `a tenth of ${v(mV / 1000)} ÷ ${a(mA / 1000)}`, o(esr), 'The resistance inside makes a dip of its own, at once.'),
        ],
        choose: [['Capacitor', `${f(chosen)}, ${volts} V`, chosen > 47e-6 ? 'As an electrolytic or polymer type, or several ceramic ones in parallel.' : 'Ceramic, X5R or X7R.'], ['Beside it', '100 nF ceramic', 'The big one is slow. The small one serves the first nanoseconds.']],
        expect: [`The voltage dips by about ${v((d.charge / real))}.`, `The lowest point is ${v(supply - d.charge / real)}.`],
        warnings: [...(chosen > 1e-3 ? ['More than 1,000 µF. A better supply is the better answer.'] : []), ...(chosen > 1e-4 ? ['A large capacitor draws a surge when the power is switched on. Check fuse and connector.'] : []), ...(left > 95 ? ['Only C0G and film types keep all of their capacitance, and they do not come in such sizes.'] : [])],
      }
    },
    limits: 'The supply helps in reality, so the true dip is smaller. The length of the traces is left out, and for the first nanoseconds it is what counts.',
    tryThis: ['Compare 100% and 30% left. The price of a wrong assumption is a factor of three.', 'Halve the allowed dip.', 'Set the burst to 5 ms, as in a slow radio. Is a capacitor still the right answer?'],
    see: [{ label: 'Charge a capacitor', to: '/lab/electronics/rc-charging' }, { label: 'Capacitor in the handbook', to: '/engineering/handbook/capacitor' }], references: [cite('dcBias', 'Why X5R and X7R parts lose capacitance under voltage.')],
  },
  {
    id: 'low-pass-filter', title: 'Design a signal filter', question: 'How do you keep noise out of a measurement?', topic: 'filters-resonance',
    brief: 'A slow sensor signal carries hum and noise. One resistor and one capacitor in front of the converter let the slow part through and hold back the fast.',
    assumptions: ['The signal source is much stronger than the filter resistor, and the converter takes no current.', 'The corner frequency is chosen three times higher than the fastest part of the signal, so that this is hardly weakened.', 'You choose the capacitor, because it has fewer values.'],
    inputs: [input('signal', 'Fastest part of the signal', 'Hz', 0.1, 1e4, 5, { log: true }), input('noise', 'Frequency of the noise', 'Hz', 10, 1e6, 1000, { log: true }), input('nF', 'Capacitor', 'nF', 1, 1e4, 1000, { log: true }), input('rate', 'Samples each second', 'Hz', 1, 1e6, 200, { log: true })],
    design: ({ signal, noise, nF, rate }) => {
      const corner = signal * 3, farads = standardCapacitor(nF / 1e9, 'near'), d = lowPass({ corner, farads }), kept = passes(signal, d.real), left = passes(noise, d.real)
      return {
        steps: [
          step('Corner frequency', `3 × ${hz(signal)}`, hz(corner), 'Far enough above the signal.'), step('Resistor', `1 ÷ (2π × ${hz(corner)} × ${f(farads)})`, `${o(d.exact)}, take ${o(d.ohms)}`, 'From f = 1 ÷ (2πRC).'), step('Real corner', `1 ÷ (2π × ${o(d.ohms)} × ${f(farads)})`, hz(d.real), 'With the values you can buy.'),
          step('What is left of the signal', `at ${hz(signal)}`, percent(kept), 'Close to 100% is good.'), step('What is left of the noise', `at ${hz(noise)}`, `${percent(left)}, or ${Math.round(20 * Math.log10(left)) || 0} dB`, 'Ten times the frequency leaves about a tenth.'), step('Time to settle', '5 × R × C', si(d.settle, 's'), 'After a jump you have to wait this long.'),
        ],
        choose: [['Resistor', `${o(d.ohms)}, 1%`, 'Between sensor and converter.'], ['Capacitor', f(farads), farads <= 1e-8 ? 'C0G, for exact values.' : 'X7R is good enough here. Film, if it must be exact.']],
        expect: [`The signal loses ${percent(1 - kept)}.`, `The noise shrinks to ${percent(left)}.`, `Half of the sampling rate is ${hz(rate / 2)}. Of anything at that frequency, ${percent(passes(rate / 2, d.real))} gets through.`],
        warnings: [...(rate < 2 * signal ? ['The sampling is slower than twice the signal. No filter can repair that.'] : passes(rate / 2, d.real) > 0.3 ? ['Too much still arrives above half of the sampling rate and will show up as false slow signals. Sample faster.'] : []), ...(d.ohms > 1e5 ? ['More than 100 kΩ is too weak for most converters. Take a larger capacitor.'] : d.ohms < 100 ? ['Less than 100 Ω loads the source heavily. Take a smaller capacitor.'] : []), ...(noise < corner * 2 ? ['The noise lies too close to the signal. One RC stage cannot separate them.'] : [])],
      }
    },
    limits: 'One stage falls gently. Two stages, or an active filter, are steeper. Every filter also delays the signal.',
    tryThis: ['Set the noise to 50 Hz, the hum of the mains in Europe. How much is left?', 'Take 100 nF in place of 1 µF, and look at the resistor.', 'Lower the sampling rate until the warning appears.'],
    see: [{ label: 'Filters, in motion', to: '/visualizations/filter-response' }, { label: 'Design a filter in the lab', to: '/lab/circuit-design/design-filter' }], references: [cite('lowPass', 'Corner frequency and slope of low-pass filters.')],
  },
  {
    id: 'regulated-supply', title: 'Plan a regulated supply', question: 'Linear or switching?', topic: 'power-regulation',
    brief: 'A device needs a steady voltage from a higher, unsteady one. Compare a linear regulator with a buck converter, and find the coil and the capacitor for the second.',
    assumptions: ['The linear regulator needs 1.2 V more at its input than at its output.', 'The buck converter is ideal, except that it is given an efficiency of 88%. Real ones reach 80 to 95%.', 'The ripple of the coil current is 30% of the output current, a common choice.', 'The junction may become 60 °C warmer than the air, in a package with 60 °C for each watt.'],
    inputs: [input('vin', 'Highest input voltage', 'V', 3, 36, 12, { step: 0.5 }), input('vout', 'Output voltage', 'V', 1, 12, 5, { step: 0.1 }), input('amps', 'Output current', 'A', 0.01, 5, 1, { log: true }), input('khz', 'Switching frequency', 'kHz', 50, 2500, 500, { log: true })],
    design: ({ vin, vout, amps, khz }) => {
      if (vout > vin - 0.3) return { steps: [], choose: [['Regulator', 'Boost or buck-boost', 'The output is not clearly below the input.']], expect: [], warnings: ['Neither a linear regulator nor a buck converter can raise a voltage.'] }
      const l = linearSupply({ input: vin, output: vout, amps }), b = buck({ input: vin, output: vout, amps, hertz: khz * 1000 }), lost = (vout * amps) * (1 / 0.88 - 1), room = vin - vout >= 1.2, cool = l.heat <= 1
      const simple = room && cool, c = Math.max(standardCapacitor(b.capacitor(0.01)), 1e-5)
      return {
        steps: [
          step('Heat in a linear regulator', `(${v(vin)} − ${v(vout)}) × ${a(amps)}`, w(l.heat), 'Everything above the output becomes heat.'), step('Its efficiency', `${v(vout)} ÷ ${v(vin)}`, percent(l.efficiency), 'Whatever the load.'), step('Heat in a buck converter', `${w(vout * amps)} × (1 ÷ 0.88 − 1)`, w(lost), 'Spread over transistor, coil and diode.'), step('Share of time switched on', `${v(vout)} ÷ ${v(vin)}`, percent(b.duty), 'The average of the pulses is the output.'),
          step('Coil', `(${v(vin)} − ${v(vout)}) × ${percent(b.duty)} ÷ (${hz(khz * 1000)} × ${a(0.3 * amps)})`, `${si(b.exact, 'H')}, take ${si(b.henries, 'H')}`, 'For a ripple of 30%.'), step('Highest coil current', `${a(amps)} + ½ × ${a(b.ripple)}`, a(b.peak), 'The coil must not saturate below this.'), step('Capacitor for 10 mV of ripple', `${a(b.ripple)} ÷ (8 × ${hz(khz * 1000)} × 10 mV)`, f(b.capacitor(0.01)), 'The least. The datasheet of the chip usually asks for more.'),
        ],
        choose: simple ? [['Regulator', `Linear, ${v(vout)}, at least ${a(amps * 1.5)}`, `Only ${w(l.heat)} of heat, no coil, no noise.`], ['Capacitors', 'As the datasheet asks, at input and output', 'Some regulators oscillate without the right ones.']] : [['Regulator', `Buck, at least ${v(vin * 1.3)} and ${a(amps * 1.3)}`, room ? `A linear one would have to get rid of ${w(l.heat)}.` : 'Too little voltage is left for a common linear regulator. A low-dropout type is the other choice.'], ['Coil', `${si(b.henries, 'H')}, saturation above ${a(b.peak * 1.3)}`, 'Shielded, and with a low resistance.'], ['Output capacitor', `${f(c)} or more, ceramic`, 'Remember that it loses capacitance under voltage.']],
        expect: [simple ? `The regulator gets about ${(l.heat * 60).toFixed(0)} °C warmer than the air around it.` : `The converter wastes about ${w(lost)}, the linear one would waste ${w(l.heat)}.`, `From the input it draws about ${a(simple ? amps : (vout * amps) / 0.88 / vin)}.`],
        warnings: [...(!room && cool ? ['Less than 1.2 V between input and output. When the input falls, the output falls with it.'] : []), ...(l.heat > 3 ? ['As a linear regulator this would need a large heat sink.'] : []), ...(amps < 0.02 && !simple ? ['At such small currents, the converter’s own consumption decides. Look for its quiescent current.'] : [])],
      }
    },
    limits: 'Losses are estimated, not calculated from real parts. Use the design tool or the datasheet of the chip you choose, and copy its layout.',
    tryThis: ['Compare 5 V to 3.3 V at 100 mA with 12 V to 3.3 V at 1 A.', 'Raise the frequency, and watch the coil shrink.', 'Find the current above which a linear regulator from 5 V to 3.3 V is no longer sensible.'],
    see: [{ label: 'See a buck converter', to: '/visualizations/buck-converter' }, { label: 'Lesson: voltage regulators', to: '/learn/voltage-regulators' }, { label: 'A small supply in the lab', to: '/lab/circuit-design/design-supply' }], references: [cite('buckCalc', 'Duty cycle, coil and capacitor of a buck converter.'), cite('lm1117', 'Dropout of a common linear regulator.')],
  },
  {
    id: 'trace-width', title: 'Size a circuit board trace', question: 'How wide must the copper be?', topic: 'pcb-design',
    brief: 'A trace on a board is a very flat wire. Too narrow, and it gets hot and loses voltage. Find the width for a given current.',
    assumptions: ['The formula of the standard IPC-2221, which most layout programs use too. It is careful for traces on the outside, and very careful for those inside.', 'Copper of 1 oz is 35 µm thick.', 'A straight trace, far from others that also carry current.'],
    inputs: [input('amps', 'Current', 'A', 0.05, 20, 2, { log: true }), input('warming', 'Allowed warming', '°C', 5, 40, 10, { step: 1 }), input('oz', 'Copper thickness', 'oz', 0.5, 3, 1, { step: 0.5 }), input('mm', 'Length', 'mm', 5, 500, 50, { log: true })],
    design: ({ amps, warming, oz, mm }) => {
      const out = trace({ amps, warming, ounces: oz, inside: false, length: mm }), inn = trace({ amps, warming, ounces: oz, inside: true, length: mm }), width = Math.max(0.15, Math.ceil(out.width * 10) / 10), real = out.ohms * (out.width / width)
      return {
        steps: [
          step('Cross-section', `(${a(amps)} ÷ (0.048 × ${warming}^0.44))^(1 ÷ 0.725)`, `${out.area.toFixed(1)} square mil`, 'The formula works in thousandths of an inch.'), step('Width on the outside', `area ÷ (${oz} × 1.378 mil)`, `${out.width.toFixed(2)} mm`, 'Copper of 1 oz is 1.378 mil, or 35 µm, thick.'), step('Width on an inner layer', 'factor 0.024 in place of 0.048', `${inn.width.toFixed(2)} mm`, 'Inside, the heat gets out less easily.'),
          step('Resistance', `${mm.toFixed(0)} mm long, ${width.toFixed(2)} mm wide`, o(real), 'From the resistivity of copper, at its working temperature.'), step('Voltage drop', `${a(amps)} × ${o(real)}`, v(real * amps), 'Count the way back too, if it is also a trace.'),
        ],
        choose: [['Trace', `${width.toFixed(2)} mm or wider`, 'Wider costs nothing where there is room.'], ...(width > 3 ? [['Better', 'A filled copper area', 'On both sides, joined by many vias.'] as [string, string, string]] : [])],
        expect: [`It gets about ${warming} °C warmer than the board.`, `It loses ${v(real * amps)} and turns ${w(real * amps * amps)} into heat.`],
        warnings: [...(out.width < 0.15 ? ['The current would allow a thinner trace than most factories make cheaply. Take 0.15 mm or more.'] : []), ...(real * amps > 0.1 ? ['More than 0.1 V is lost. For 3.3 V that is already a lot, whatever the temperature says.'] : []), ...(amps > 10 ? ['For such currents use thick copper, screw terminals or a bus bar.'] : [])],
      }
    },
    limits: 'The formula is an old fit to measurements. Neighbouring traces, planes and moving air change the result. The current of a fuse that has not blown yet is higher than the normal one: calculate for that.',
    tryThis: ['Double the current. Does the width double?', 'Compare 1 oz and 2 oz.', 'For 3.3 V at 2 A over 200 mm, which matters more: warming or voltage drop?'],
    see: [{ label: 'Lesson: placing and routing', to: '/learn/pcb-layout' }, { label: 'Layers of a board', to: '/visualizations/circuit-board-model' }], references: [cite('kicadCalc', 'The same formula in a layout program.')],
  },
]
export { standard }
