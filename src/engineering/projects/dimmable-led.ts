import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno, uploading } from './write'

const code = `const int KNOB = A0;
const int LED = 9;                  // marked ~ on the board: it can do PWM

int shown = -1;                     // the last value we sent

// Ten bits from the knob to eight bits for the lamp, along a curve.
int brightness(int raw) {
  long square = (long)raw * raw;    // up to 1,046,529: too large for an int
  return square / 4104;             // 1023 squared, divided by 255
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  long total = 0;
  for (int i = 0; i < 8; i++) {     // eight readings calm the noise
    total += analogRead(KNOB);
  }
  int level = brightness(total / 8);
  if (level != shown) {
    analogWrite(LED, level);
    shown = level;
  }
  delay(10);
}
`
export default project({
  id: 'dimmable-led',
  objective: 'A knob that sets the brightness from dark to full in even steps, as your eye judges them.',
  requirements: ['Fully left is completely dark.', 'The middle of the knob looks about half as bright as full.', 'No visible flicker, and no jumping when the knob is left alone.'],
  diagram: { label: 'A potentiometer gives a voltage, the converter reads it, a curve is applied, and a timer drives an LED with pulses.', nodes: { knob: ['Potentiometer', 0, 0, 'matter'], adc: ['ADC', 1, 0, 'matter'], curve: ['Curve for the eye', 2, 0, 'code'], timer: ['PWM timer', 2, 1, 'code'], led: ['Resistor and LED', 1, 1, 'machines'] }, links: ['knob>adc: 0 to 5 V', 'adc>curve: 0 to 1023', 'curve>timer: 0 to 255', 'timer>led: pulses'] },
  blocks: [
    block('knob', 'Potentiometer', 'Turns an angle into a voltage.', 'A sliding contact on a resistor: a voltage divider that you turn.'), block('adc', 'ADC', 'Turns the voltage into a number.', 'Ten bits, so 1,024 steps of about 5 mV.'),
    block('curve', 'Curve for the eye', 'Makes the steps look even.', 'The eye notices ratios and not differences. Squaring the value makes small settings finer.'), block('timer', 'PWM timer', 'Switches the pin about 490 times a second.', 'It runs in hardware. The program only tells it the share of time.'), block('led', 'Resistor and LED', 'Give the light.', 'Always either fully on or fully off. The eye does the averaging.'),
  ],
  parts: [board5v, part('Potentiometer 10 kΩ, linear', 1, 'Three legs. The middle one is the slider.', 'resistor'), part('LED', 1, 'Any colour.', 'led'), part('Resistor 330 Ω', 1, 'As before.', 'resistor'), breadboard],
  circuit: ['The outer legs of the knob go to 5 V and ground, and the middle one to A0.', 'Pin 9 feeds the LED through 330 ohms.'],
  sums: [sum('One step of the converter', '5 V ÷ 1,024', '4.9 mV'), sum('Current through the knob', '5 V ÷ 10 kΩ', '0.5 mA'), sum('Knob in the middle, without the curve', '512 ÷ 4', '128 of 255, which looks like about three quarters'), sum('The same with the curve', '512² ÷ 4104', '63 of 255, which looks like half')],
  pins: [pin('A0', 'Knob, middle leg', 'Analog input'), pin('5V and GND', 'Knob, outer legs', 'Swap them to reverse the direction'), pin('9', '330 Ω, then LED', 'PWM output')],
  architecture: ['Read, convert, write, wait 10 ms: a pipeline in one loop.', 'The curve is a function of its own. It has no hardware in it, so you can test it with a pencil: 0 gives 0, and 1023 gives 255.', 'The output is written only when it has changed. That costs nothing here, and saves a lot with slow displays.'],
  code: [source('dimmable-led.ino', code, [['long square', 'On this chip an int ends at 32,767. Without (long), 200 × 200 would already overflow and become negative.'], ['return square', '1023 × 1023 ÷ 4104 = 255. Whole numbers only, no floating point needed.'], ['i < 8', 'Adding first and dividing once keeps more detail than averaging step by step.'], ['analogWrite(LED', 'analogWrite makes no analog voltage. It sets the share of time in which the pin is high.']])],
  checked: compiledUno,
  assembly: ['Turn the knob to the middle before you connect it.', ...uploading],
  tests: [test('Turn fully left.', 'Dark. Not a faint glow.'), test('Turn slowly from left to right.', 'The brightness grows evenly, with no sudden jump at the beginning.'), test('Replace the curve by raw / 4.', 'Now nearly everything happens in the first third of the turn. Put the curve back.'), test('Wave the LED quickly in the dark.', 'You see a row of dots: the pulses.')],
  debugging: [bug('Only on or off', 'The LED sits on a pin without the ~ mark.'), bug('Bright at 0, dark at full', 'The outer legs of the knob are swapped.'), bug('It jumps while nobody touches the knob', 'A loose slider contact, or the average is missing.')],
  security: ['This device trusts its input completely. If a wire comes loose, A0 floats and the light does as it likes. Where that matters, watch for values that cannot come from the knob.'],
  improvements: ['Fade towards the new value over half a second.', 'Drive a 12 V strip with a MOSFET. The project “Smart lighting controller” shows how.', 'Use a table of 256 values made for the eye, and compare it with the square.'],
  bench: { lab: 'microcontroller', config: { board: uno({ POT1: ['pot', -80, 200, { at: 50 }, 1], R1: ['resistor', 340, 140, { ohms: 330 }], LED1: ['led', 500, 180, { colour: 'blue' }, 1] }, 'POT1.a UNO1.gnd', 'POT1.b UNO1.5v', 'POT1.w UNO1.a0', 'UNO1.d9 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2'), code } },
  virtual: 'The lab shows the average brightness and not the single pulses. Its converter has no noise.',
  references: [cite('atmega328', 'Converter with 10 bits and timers with PWM.')],
})
