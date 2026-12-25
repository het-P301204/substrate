import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno } from './write'

const code = `const int BATTERY = A0;
const int GOOD = 9;                  // green LED
const int LOW_LED = 10;              // red LED
const float R_TOP = 22000;           // ohms, from battery to A0
const float R_BOTTOM = 10000;        // ohms, from A0 to ground
const float SUPPLY = 5.0;            // measure your 5V pin and write it here

bool empty = false;

float readVolts() {
  long total = 0;
  for (int i = 0; i < 32; i++) total += analogRead(BATTERY);
  float atPin = total / 32.0 * SUPPLY / 1024;
  return atPin * (R_TOP + R_BOTTOM) / R_BOTTOM;
}

void setup() {
  pinMode(GOOD, OUTPUT);
  pinMode(LOW_LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float volts = readVolts();
  if (volts < 11.8) empty = true;      // two limits, so it does not flicker
  if (volts > 12.4) empty = false;
  digitalWrite(GOOD, empty ? LOW : HIGH);
  digitalWrite(LOW_LED, empty ? HIGH : LOW);
  Serial.println(volts, 2);
  delay(200);
}
`
export default project({
  id: 'voltage-monitor',
  objective: 'Watch a 12 V battery with a chip whose pins must never see more than 5 V, and warn before the battery suffers.',
  requirements: ['Shows 9 to 15 V with an error below 2%, after its supply was measured once.', 'The pin never sees more than 5 V, not even at 15 V.', 'The red light comes on below 11.8 V, and goes off only above 12.4 V.', 'It takes less than 1 mA from the battery it watches.'],
  diagram: { label: 'A battery feeds a divider with a protection diode. The converter reads it, the program scales it, and two LEDs show the result.', nodes: { battery: ['12 V battery', 0, 0, 'matter'], divider: ['Divider 22k and 10k', 1, 0, 'matter'], guard: ['Protection', 1, 1, 'matter'], adc: ['ADC', 2, 0, 'matter'], scale: ['Scale and compare', 2, 1, 'code'], lights: ['Two LEDs', 2, 2, 'machines'] }, links: ['battery>divider: up to 15 V', 'divider>adc: at most 4.7 V', 'guard>divider: cuts off peaks', 'adc>scale', 'scale>lights'] },
  blocks: [
    block('battery', '12 V battery', 'The thing we measure.', 'A lead battery at rest has about 12.7 V when full, and is close to empty below 12. While charging it reaches over 14.'), block('divider', 'Divider', 'Makes the voltage 3.2 times smaller.', 'Two resistors share the voltage in proportion to their size.'), block('guard', 'Protection', 'Catches what should never happen.', 'A small Schottky diode from A0 to the 5V pin. It conducts only when A0 rises above 5 V. The 22 kΩ resistor limits the current through it.'),
    block('adc', 'ADC', 'Measures against its own supply.', 'If the 5 V are really 4.8, every result is 4% too high. That is why SUPPLY is measured.'), block('scale', 'Scale and compare', 'Undoes the divider, then decides.', 'Two limits prevent flicker near the edge.'), block('lights', 'Two LEDs', 'Good, or charge me.', 'Exactly one of them is on.'),
  ],
  parts: [board5v, part('Resistor 22 kΩ, 1%', 1, 'The upper one.', 'resistor'), part('Resistor 10 kΩ, 1%', 1, 'The lower one.', 'resistor'), part('Schottky diode, for example BAT85', 1, 'Its ring points to 5V.', 'diode'), part('Fuse 100 mA with holder', 1, 'Right at the battery terminal.'), part('Green and red LED, each with 330 Ω', 1, '', 'led'), breadboard],
  circuit: ['Battery plus, fuse, 22 kΩ, A0, 10 kΩ, ground. Battery minus and the board’s ground are joined.', 'The diode lies from A0 to the 5V pin, ring at 5V. Up to 15 V at the battery it does nothing. A Zener diode of 5.1 V would be a poor choice here: at such small currents it begins to conduct well below 5 V, and falsifies the reading.', 'The board gets its power from USB, not from the battery that it watches.'],
  sums: [sum('Factor of the divider', '(22 + 10) ÷ 10', '3.2'), sum('At 15 V', '15 V ÷ 3.2', '4.69 V at the pin'), sum('One step of the converter', '4.9 mV × 3.2', '15.6 mV of battery voltage'), sum('Current from the battery', '15 V ÷ 32 kΩ', '0.47 mA'), sum('If 24 V were connected by mistake', '(24 V − 5.3 V) ÷ 22 kΩ', '0.85 mA through the diode, which it and the 5 V supply bear with ease')],
  pins: [pin('A0', 'Between the two resistors', 'Never directly to the battery'), pin('GND', 'Battery −', 'Without it there is nothing to compare with'), pin('9', '330 Ω, green LED', ''), pin('10', '330 Ω, red LED', '')],
  architecture: ['One function turns the pin into volts. Whoever calls it needs to know nothing about resistors.', 'Real values stand at the top as constants. Measure your resistors and enter what you read. It costs a minute and removes most of the error.', 'The decision has two limits and a memory.'],
  code: [source('voltage-monitor.ino', code, [['R_TOP = ', 'Measured values are better than printed ones.'], ['float atPin', 'Average, then steps to volts at the pin.'], ['return atPin', 'Undo the divider. With these resistors: times 3.2.'], ['volts < 11.8', 'Between 11.8 and 12.4 nothing changes.']])],
  checked: compiledUno,
  assembly: ['Build the divider and the diode first, without the board.', 'Connect the battery through the fuse, and measure the middle point. It must be below 5 V. Only then go on.', 'Disconnect the battery, add the board and the LEDs, and join the grounds.', 'Measure the 5V pin while everything runs, and enter the value as SUPPLY.'],
  tests: [test('Compare with a multimeter at the battery.', 'Within 0.2 V.'), test('Use a bench supply and turn slowly from 13 to 11 V and back.', 'Red comes on just below 11.8 V, and green returns just above 12.4 V.'), test('Set the bench supply to 15 V, and measure A0.', 'About 4.7 V.')],
  debugging: [bug('Always 0 V', 'The fuse, or the ground between battery and board.'), bug('The value is wrong by a few percent', 'SUPPLY, or the tolerance of the resistors.'), bug('It moves when the LEDs switch', 'The 5 V sag. Measure them in both states.')],
  security: ['Everything that comes from outside is limited in voltage and current before it reaches the chip. That protects against accidents, and equally against someone who feeds a wrong voltage on purpose.', 'If a pump or a charger obeys this number, limit how often it may switch.'],
  improvements: ['Use the 1.1 V reference inside the chip, and a larger divider. Then the 5 V no longer matter.', 'Measure the current as well, and count the charge.', 'Large batteries need divider resistors of 100 kΩ and more, with a small capacitor at the pin.'],
  safety: 'A 12 V battery cannot shock you, but it can deliver hundreds of amperes. A dropped tool across its poles glows and can burn you. Put the fuse directly at the battery, take off rings and watch straps, and do not work beside a charging lead battery with sparks or flames: it gives off hydrogen.',
  bench: { lab: 'microcontroller', config: { board: uno({ BAT1: ['battery', -240, 160, { volts: 12.6 }], R1: ['resistor', -160, 100, { ohms: 22000 }], R2: ['resistor', -60, 230, { ohms: 10000 }, 1], R3: ['resistor', 340, 140, { ohms: 330 }], LED1: ['led', 500, 180, { colour: 'green' }, 1], R4: ['resistor', 340, 60, { ohms: 330 }], LED2: ['led', 600, 100, { colour: 'red' }, 1] }, 'BAT1.p R1.a', 'R1.b UNO1.a0', 'R1.b R2.a', 'R2.b UNO1.gnd', 'BAT1.n UNO1.gnd', 'UNO1.d9 R3.a', 'R3.b LED1.a', 'LED1.k UNO1.gnd2', 'UNO1.d10 R4.a', 'R4.b LED2.a', 'LED2.k UNO1.gnd2'), code } },
  virtual: 'The diode and the fuse are left out in the lab. Change the voltage of the battery, and watch the two lights.',
  references: [cite('atmega328', 'Highest voltage at a pin and the 1.1 V reference.')],
})
