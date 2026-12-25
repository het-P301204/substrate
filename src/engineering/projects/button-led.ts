import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno, uploading } from './write'

const code = `const int BUTTON = 2;               // to ground when pressed
const int LED = 9;
const unsigned long SETTLE = 25;    // milliseconds without a change

bool lit = false;
int stable = HIGH;                  // what we believe the button is
int last = HIGH;                    // what we saw the last time
unsigned long changed = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);    // not pressed reads HIGH
  pinMode(LED, OUTPUT);
}

void loop() {
  int now = digitalRead(BUTTON);
  if (now != last) {                // it moved, or it bounced
    last = now;
    changed = millis();
  }
  if (now != stable && millis() - changed >= SETTLE) {
    stable = now;
    if (stable == LOW) {            // only the moment of pressing counts
      lit = !lit;
      digitalWrite(LED, lit ? HIGH : LOW);
    }
  }
}
`
export default project({
  id: 'button-led',
  objective: 'One press switches the light on, the next one switches it off. A press never counts twice, however badly the contacts bounce.',
  requirements: ['Each press changes the light exactly once, in 50 presses out of 50.', 'The light reacts within 50 ms.', 'Holding the button changes nothing further.', 'After power-on the light is off.'],
  diagram: { label: 'A button pulls an input pin to ground. The program filters it and drives an LED through a resistor.', nodes: { button: ['Button', 0, 0, 'machines'], input: ['Input with pull-up', 1, 0, 'matter'], filter: ['Debounce', 2, 0, 'code'], toggle: ['Toggle', 2, 1, 'code'], led: ['Resistor and LED', 1, 1, 'machines'] }, links: ['button>input: 0 or 5 V', 'input>filter: with bounces', 'filter>toggle: one press', 'toggle>led: on or off'] },
  blocks: [
    block('button', 'Button', 'Joins the pin to ground.', 'Its contacts touch and part several times within a few milliseconds.'), block('input', 'Input with pull-up', 'Reads high until the button is pressed.', 'The resistor inside the chip holds the pin at 5 volts. Without it the pin would float and report anything.'),
    block('filter', 'Debounce', 'Waits until the input has been quiet for 25 ms.', 'It remembers when the last change was. Nothing blocks, so the program could do other work meanwhile.'), block('toggle', 'Toggle', 'Changes the state once for each press.', 'It reacts to the change from released to pressed, and not to the pressed state.'), block('led', 'Resistor and LED', 'Show the state.', 'About 9 mA, well below what a pin can give.'),
  ],
  parts: [board5v, part('Push button', 1, 'Four legs, joined in pairs. Use two that lie diagonally.', 'mechanical-switch'), part('LED, any colour', 1, 'Here red.', 'led'), part('Resistor 330 Ω', 1, 'Orange, orange, brown.', 'resistor'), breadboard],
  circuit: ['The button lies between pin 2 and ground. No other part is needed, because the chip has its own [[pull-up]] resistor.', 'Pin 9 feeds the LED through 330 ohms.', 'Pressed therefore reads LOW. This feels upside down for a day, and then never again.'],
  sums: [sum('Current through the LED', '(5 V − 1.9 V) ÷ 330 Ω', '9.4 mA'), sum('Current through the pull-up, with 20 to 50 kΩ inside', '5 V ÷ 20 kΩ', 'at most 0.25 mA, and only while pressed'), sum('Waiting time', 'bounces last some ms, 25 ms is several times that', 'a finger does not notice it')],
  pins: [pin('2', 'Button, first leg', 'Input with pull-up'), pin('GND', 'Button, second leg, and LED cathode', 'Common ground'), pin('9', '330 Ω, then LED anode', 'Output, can also do PWM later')],
  architecture: ['One loop without any waiting. It runs many thousand times a second and does something only when time or input has changed.', 'Three facts are kept: what the input was, when it last changed, and what we believe. Separating “seen” from “believed” is the whole trick.', 'Time is compared as `millis() - changed`, never as `millis() > changed + 25`. The subtraction still works when the counter starts again from zero after 49 days.'],
  code: [source('button-led.ino', code, [['SETTLE = 25', 'A name for every number that you may want to change.'], ['INPUT_PULLUP', 'Switches on the resistor inside the chip. A plain INPUT would float.'], ['now != last', 'Any change starts the clock again. While the contacts bounce, it never reaches 25 ms.'], ['now != stable &&', 'Quiet for long enough, and different from what we believed: now it is true.'], ['if (stable == LOW)', 'Only pressing counts. Letting go is noticed too, but changes nothing.']])],
  checked: compiledUno,
  assembly: ['Set the button across the middle gap of the breadboard.', ...uploading],
  tests: [test('Press 50 times and count.', 'The light changes 50 times.'), test('Press and hold for five seconds.', 'One change, no more.'), test('Set SETTLE to 0 and press 50 times.', 'Now some presses count twice. You have seen the fault that the filter prevents. Set it back.'), test('Unplug and plug in again.', 'The light is off.')],
  debugging: [bug('The light changes by itself when your hand comes near', 'The pin floats. Look for INPUT in place of INPUT_PULLUP, or a loose wire.'), bug('It reacts as if the button were always pressed', 'You used two legs that are joined inside. Turn the button by 90 degrees.'), bug('Nothing happens', 'Print digitalRead(2) to the serial monitor. It must change between 1 and 0.')],
  security: ['A button is an input that a stranger can press. If it unlocks something, ask what happens when it is held at power-on, pressed a thousand times, or shorted with a wire from outside.', 'A wire that leaves the case brings in static electricity. A resistor of 1 kΩ in series with the pin protects the chip.'],
  improvements: ['A long press for a second function.', 'Let an interrupt wake the chip, so that it can sleep between presses.', 'Turn the filter into a small class, and use it for four buttons.'],
  bench: { lab: 'microcontroller', config: { board: uno({ R1: ['resistor', 340, 140, { ohms: 330 }], LED1: ['led', 500, 180, { colour: 'red' }, 1], BTN1: ['button', 340, 300] }, 'UNO1.d9 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2', 'UNO1.d2 BTN1.a', 'BTN1.b UNO1.gnd2'), code } },
  virtual: 'The contacts of the lab do not bounce, so the filter has nothing to do there. That part you can only see with a real button.',
  references: [cite('arduinoDebounce', 'The same idea in the maker’s own example.'), cite('atmega328', 'Pull-up resistors and current limits of the pins.')],
})
