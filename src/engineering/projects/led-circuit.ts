import { block, board, breadboard, bug, cite, part, pin, project, sum, test } from './write'

export default project({
  id: 'led-circuit',
  objective: 'Light an LED from a 9 V battery at a current you have chosen yourself, and prove it by measuring.',
  requirements: ['The LED gets between 5 and 10 mA with a fresh battery.', 'No part gets warmer than you can feel.', 'A switch turns it off completely.', 'It still lights when the battery has dropped to 7 V.'],
  diagram: { label: 'A battery feeds a switch, a resistor and an LED in one loop, and the current returns to the battery.', nodes: { battery: ['9 V battery', 0, 0, 'matter'], switch: ['Switch', 1, 0, 'matter'], resistor: ['Resistor 910 Ω', 2, 0, 'matter'], led: ['Red LED', 2, 1, 'machines'] }, links: ['battery>switch: 9 V', 'switch>resistor', 'resistor>led: 7.8 mA', 'led>battery: back to −'] },
  blocks: [
    block('battery', '9 V battery', 'Gives the push.', 'About 9.5 volts when new, and 7 or less when it is nearly empty. The circuit has to live with both.'),
    block('switch', 'Switch', 'Opens the loop.', 'It can sit anywhere in the loop, because the current is the same everywhere.'),
    block('resistor', 'Resistor', 'Decides the current.', 'It takes the voltage that the LED does not need. The rest is Ohm’s law.'),
    block('led', 'LED', 'Turns part of the energy into light.', 'It holds about 1.9 volts, whatever the current, and cannot limit the current itself.'),
  ],
  parts: [
    part('Red 5 mm LED', 1, 'Forward voltage 1.9 V typical, at most 30 mA.', 'led', cite('redLed', 'Forward voltage and highest current.')), part('Resistor 910 Ω, 0.25 W', 1, 'White, brown, brown, and gold for 5%.', 'resistor'),
    part('9 V battery with clip', 1, 'Any alkaline block.'), part('Small slide switch', 1, 'One pole is enough.', 'mechanical-switch'), breadboard,
  ],
  circuit: ['One loop: battery plus, switch, resistor, LED, battery minus.', 'The longer leg of the LED, the anode, points towards plus. The flat side of its rim marks the other leg.', 'The resistor may stand before or after the LED. In a single loop the order makes no difference.'],
  sums: [
    sum('Voltage left for the resistor', '9 V − 1.9 V', '7.1 V'), sum('Resistor for 8 mA', '7.1 V ÷ 0.008 A', '888 Ω, so 910 Ω, the next value in the E24 series'), sum('Real current', '7.1 V ÷ 910 Ω', '7.8 mA'),
    sum('Heat in the resistor', '7.1 V × 0.0078 A', '55 mW, a fifth of what it can bear'), sum('With a tired battery', '(7 V − 1.9 V) ÷ 910 Ω', '5.6 mA, still well visible'),
  ],
  pins: [pin('Battery +', 'Switch, first contact', 'Red wire'), pin('Switch, second contact', 'Resistor', 'Either end'), pin('Resistor', 'LED anode', 'The longer leg'), pin('LED cathode', 'Battery −', 'Black wire')],
  architecture: ['There is no program. This is worth noticing: many jobs need no processor at all.'],
  code: [],
  checked: 'Calculated by hand, and compared with the circuit simulator of this app. Not built on a real breadboard.',
  assembly: ['Leave the battery off.', 'Put the LED into two different rows of the breadboard.', 'Join the resistor to the row of the longer leg, and the switch to the resistor.', 'Connect minus to the shorter leg and plus to the free contact of the switch.', 'Clip in the battery, and close the switch.'],
  tests: [test('Close the switch.', 'The LED lights at once, evenly and without flicker.'), test('Measure the voltage across the LED.', 'Between 1.8 and 2.3 V.'), test('Measure the voltage across the resistor and divide it by 910.', 'Between 7 and 9 mA. You have measured a current without opening the circuit.'), test('Touch the resistor after five minutes.', 'No warmer than the table.')],
  debugging: [bug('Nothing lights', 'Turn the LED round. It is the cause in most cases, and at 9 volts through the resistor it does no harm for a moment.'), bug('Still nothing', 'Measure the battery, then the voltage after the switch, then after the resistor. The fault lies between the last good point and the first bad one.'), bug('Very faint', 'The resistor is 9.1 or 91 kΩ and not 910 Ω. The third ring is red or orange in place of brown.'), bug('It flashed once and is dead', 'It was connected without the resistor. Replace it.')],
  security: ['Nothing here can be attacked over a network. The same question still applies: what happens if a part fails? If the resistor shorts, the LED burns out and the battery warms up. In a product, a fuse would limit that.'],
  improvements: ['Put a second LED in series, and calculate again. The battery then lasts just as long for twice the light.', 'Use a white LED with about 3 volts.', 'Make it dim with a potentiometer in series. Keep the fixed resistor, or full turn means full current.'],
  bench: { lab: 'electronics', config: { board: board({ BAT1: ['battery', 40, 120, { volts: 9 }], SW1: ['switch', 120, 60, { on: true }], R1: ['resistor', 240, 60, { ohms: 910 }], LED1: ['led', 380, 120, { colour: 'red' }, 1] }, 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b LED1.a', 'LED1.k BAT1.n') } },
  virtual: 'The simulator knows no heat and no tolerances. It shows the current and tells you when a part would be overloaded.',
  references: [cite('redLed', 'Forward voltage 1.9 V typical and 2.3 V at most at 10 mA, 30 mA at most.'), cite('crcw', 'How power ratings of resistors are stated.')],
})
