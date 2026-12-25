import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno, uploading } from './write'

const code = `const int LIGHT = A0;
const int LAMP = 13;
const int DARK = 300;               // below this: switch on
const int BRIGHT = 420;             // above this: switch off
const unsigned long PATIENCE = 3000; // it must last this long, in ms

bool on = false;
unsigned long since = 0;            // when the wish to change began

void setup() {
  pinMode(LAMP, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(LIGHT);
  bool wish = on;                   // between the limits, stay as you are
  if (light < DARK) wish = true;
  if (light > BRIGHT) wish = false;

  if (wish == on) {
    since = millis();               // nothing to change: start again
  } else if (millis() - since >= PATIENCE) {
    on = wish;
    digitalWrite(LAMP, on ? HIGH : LOW);
  }
  Serial.println(light);
  delay(50);
}
`
export default project({
  id: 'night-lamp',
  objective: 'A lamp that switches on at dusk and off at dawn, and is not fooled by a shadow, a passing car or its own light.',
  requirements: ['On when it has been dark for three seconds, off when it has been bright for three seconds.', 'At dusk it switches once, without flickering.', 'A hand over the sensor for one second changes nothing.', 'Its own light must not switch it off.'],
  diagram: { label: 'A light-dependent resistor in a divider feeds the converter. Two limits and a waiting time decide, then the lamp is switched.', nodes: { ldr: ['Light sensor', 0, 0, 'matter'], divider: ['Divider', 1, 0, 'matter'], limits: ['Two limits', 2, 0, 'code'], wait: ['Three seconds', 2, 1, 'code'], lamp: ['Lamp', 1, 1, 'machines'] }, links: ['ldr>divider', 'divider>limits: 0 to 1023', 'limits>wait: wish', 'wait>lamp: on or off', 'lamp>ldr: must not reach it'] },
  blocks: [
    block('ldr', 'Light sensor', 'Conducts better in the light.', 'Some hundred ohms in the sun, and over 100 kΩ in the dark.'), block('divider', 'Divider', 'Turns resistance into a voltage.', 'With 10 kΩ to ground, more light gives a higher voltage.'), block('limits', 'Two limits', 'Prevent flicker.', 'On below 300, off above 420. In between, nothing changes. This is called hysteresis.'),
    block('wait', 'Three seconds', 'Ignores what passes.', 'A wish must last before it is granted.'), block('lamp', 'Lamp', 'A white LED here.', 'A stronger lamp needs a transistor.'),
  ],
  parts: [board5v, part('Light-dependent resistor', 1, 'About 10 kΩ at 10 lux. They vary a lot.', 'light-sensor'), part('Resistor 10 kΩ', 1, 'Brown, black, orange.', 'resistor'), part('White LED', 1, 'About 3 V.', 'led'), part('Resistor 220 Ω', 1, 'Red, red, brown.', 'resistor'), breadboard],
  circuit: ['5 V, sensor, A0, 10 kΩ, ground: a [[resistance|resistor]] divider whose upper half depends on light.', 'Pin 13 feeds the white LED through 220 ohms.', 'Point the sensor away from the lamp, or put a short black tube over it.'],
  sums: [sum('Reading at dusk, sensor 25 kΩ', '10 ÷ (10 + 25) × 1,024', '293, just below the limit'), sum('Reading in a lit room, sensor 1 kΩ', '10 ÷ (10 + 1) × 1,024', '931'), sum('Current of the LED', '(5 V − 3 V) ÷ 220 Ω', '9 mA')],
  pins: [pin('A0', 'Between sensor and 10 kΩ', 'Analog input'), pin('5V', 'Sensor, other leg', ''), pin('GND', '10 kΩ, other end, and LED cathode', ''), pin('13', '220 Ω, then LED', 'Output')],
  architecture: ['The program separates wish and deed. The limits produce a wish. Time decides whether it becomes a deed.', 'There are no long delays, so it could watch a button too.', 'It prints every reading, because the right limits depend on your room. Watch it for one evening, then choose.'],
  code: [source('night-lamp.ino', code, [['DARK = 300', 'The gap to the next line is what prevents flicker. Start with these, then measure.'], ['bool wish = on', 'Between the two limits the wish is to stay as it is.'], ['since = millis()', 'As soon as wish and state agree, the waiting time starts from the beginning.']])],
  checked: compiledUno,
  assembly: ['Bend the sensor away from the LED.', ...uploading, 'Open the serial monitor, and note the readings in light, at dusk and in the dark. Set DARK and BRIGHT between them.'],
  tests: [test('Cover the sensor for one second.', 'Nothing changes.'), test('Cover it for five seconds.', 'The lamp comes on after three.'), test('Set BRIGHT equal to DARK and PATIENCE to 0, and find the exact edge with your hand.', 'The lamp flickers. That is what both measures prevent.'), test('Point the lamp at the sensor in the dark.', 'It switches off and on every few seconds: a loop you built by accident. Move the sensor.')],
  debugging: [bug('Always on', 'Read the numbers. If they stay near 0, the sensor is not connected to 5 V.'), bug('Works at noon, not in the evening', 'The room’s lamps are bright enough. Raise both limits, or shade the sensor.'), bug('Numbers swing in lamplight', 'Mains lamps flicker 100 or 120 times a second. Average over 20 or 100 ms.')],
  security: ['A torch switches this lamp off from a distance. For a night light that is harmless. For a light that protects an entrance, it is a way to attack it, and the design needs a second condition such as the time of day.'],
  improvements: ['Add a motion sensor, so that it lights only when someone comes. The lab experiment “Make an automatic night light” does that.', 'Do it without a processor: a comparator with hysteresis is enough.', 'Fade in slowly with [[pwm|PWM]].'],
  bench: { lab: 'microcontroller', config: { board: uno({ LDR1: ['ldr', -120, 160, { lux: 300 }], R2: ['resistor', -80, 250, { ohms: 10000 }, 1], R1: ['resistor', 340, 80, { ohms: 220 }], LED1: ['led', 500, 120, { colour: 'white' }, 1] }, 'UNO1.5v LDR1.a', 'LDR1.b UNO1.a0', 'LDR1.b R2.a', 'R2.b UNO1.gnd', 'UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2'), code } },
  virtual: 'In the lab the lamp does not shine on the sensor, and light does not flicker.',
  references: [cite('atmega328', 'The converter and its input.'), cite('lm393', 'A comparator for the version without a processor.')],
})
