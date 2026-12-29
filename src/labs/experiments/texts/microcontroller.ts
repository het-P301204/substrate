import { ask, ponder, right, wrong } from '@/content/write'
import { cite } from '@/content/sources'
import type { Board, Settings } from '../../engine/types'
import { microKinds as kinds } from '../../microcontroller/parts'
import { board, experiment, linked, near, see, tuned, valueOf, wired } from '../write'

const joined = (b: Board, x: string, y: string) => linked(b, kinds, x, y)
const value = (b: Board, id: string, key: string) => valueOf(b, kinds, id, key) as number
const GND = 'UNO1.gnd|UNO1.gnd2'
const uno = (parts: Record<string, [string, number, number, Settings?, number?]>, ...wires: string[]) => board({ UNO1: ['uno', 60, 40], ...parts }, ...wires)

const led = uno({ R1: ['resistor', 340, 80, { ohms: 220 }], LED1: ['led', 500, 120, { colour: 'red' }, 1] })
const ledDone = wired(led, 'UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2')
const blink = `void setup() {
  pinMode(13, OUTPUT);       // pin 13 gives voltage out
}

void loop() {
  digitalWrite(13, HIGH);    // 5 volts: the LED lights up
  delay(1000);               // wait 1000 milliseconds
  digitalWrite(13, LOW);     // 0 volts: it goes dark
  delay(1000);
}
`
const button = uno({ R1: ['resistor', 340, 80, { ohms: 220 }], LED1: ['led', 500, 120, { colour: 'green' }, 1], BTN1: ['button', 340, 280] }, 'UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2', 'UNO1.d2 BTN1.a')
const buttonDone = wired(button, 'BTN1.b UNO1.gnd2')
const readButton = `void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT);         // pin 2 listens
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(2);
  Serial.println(state);
  if (state == LOW) {        // pressed: pin 2 is joined to GND
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}
`
const knob = uno({ POT1: ['pot', -80, 200, { at: 50 }, 1] })
const knobDone = wired(knob, 'POT1.a UNO1.5v', 'POT1.b UNO1.gnd', 'POT1.w UNO1.a0')
const readAnalog = `void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);           // 0 to 1023
  float volts = raw * 5.0 / 1024;
  Serial.print(raw);
  Serial.print("  ");
  Serial.println(volts);
  delay(200);
}
`
const dim = uno({ R1: ['resistor', 340, 140, { ohms: 220 }], LED1: ['led', 500, 180, { colour: 'blue' }, 1] }, 'UNO1.d9 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2')
const fade = `int level = 0;

void setup() {
  pinMode(9, OUTPUT);        // pin 9 has a ~, so it can do PWM
}

void loop() {
  analogWrite(9, level);     // 0 is off, 255 is fully on
  delay(20);
}
`
const servo = uno({ POT1: ['pot', -80, 200, { at: 20 }, 1], SV1: ['servo', 360, 140] }, 'POT1.a UNO1.5v', 'POT1.b UNO1.gnd', 'POT1.w UNO1.a0')
const servoDone = wired(servo, 'SV1.sig UNO1.d9', 'SV1.vcc UNO1.5v', 'SV1.gnd UNO1.gnd2')
const follow = `#include <Servo.h>

Servo arm;

void setup() {
  arm.attach(9);
}

void loop() {
  int raw = analogRead(A0);
  int angle = raw;           // this is not right yet
  arm.write(angle);
  delay(20);
}
`
const thermo = uno({ TMP1: ['tmp36', -120, 60, { celsius: 21 }] })
const thermoDone = wired(thermo, 'TMP1.vcc UNO1.5v', 'TMP1.out UNO1.a0', 'TMP1.gnd UNO1.gnd')
const readTemp = `void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);
  float volts = raw * 5.0 / 1024;
  float celsius = 0;         // work it out here
  Serial.println(celsius, 1);
  delay(500);
}
`
const readTempDone = readTemp.replace('float celsius = 0;         // work it out here', 'float celsius = (volts - 0.5) * 100;')
const display = uno({ TMP1: ['tmp36', -120, 60, { celsius: 21 }], LCD1: ['lcd', 320, -20] }, 'TMP1.vcc UNO1.5v', 'TMP1.out UNO1.a0', 'TMP1.gnd UNO1.gnd')
const displayDone = wired(display, 'LCD1.gnd UNO1.gnd2', 'LCD1.vcc UNO1.5v', 'LCD1.sda UNO1.a4', 'LCD1.scl UNO1.a5')
const showTemp = `#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);   // address, columns, lines

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Temperature");
}

void loop() {
  float volts = analogRead(A0) * 5.0 / 1024;
  float celsius = (volts - 0.5) * 100;
  lcd.setCursor(0, 1);                // first column, second line
  lcd.print(celsius, 1);
  delay(500);
}
`
const night = uno({ LDR1: ['ldr', -120, 160, { lux: 300 }], R2: ['resistor', -80, 250, { ohms: 10000 }, 1], PIR1: ['pir', 330, 260], R1: ['resistor', 340, 80, { ohms: 220 }], LED1: ['led', 500, 120, { colour: 'white' }, 1] },
  'UNO1.5v LDR1.a', 'LDR1.b UNO1.a0', 'LDR1.b R2.a', 'R2.b UNO1.gnd', 'PIR1.vcc UNO1.5v', 'PIR1.out UNO1.d2', 'PIR1.gnd UNO1.gnd2', 'UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2')
const nightCode = `const int DARK = 400;        // below this it counts as dark

void setup() {
  pinMode(2, INPUT);         // motion sensor
  pinMode(13, OUTPUT);       // lamp
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(A0);
  bool someone = digitalRead(2) == HIGH;
  Serial.println(light);

  digitalWrite(13, LOW);     // write your rule here

  delay(100);
}
`
const nightDone = `const int DARK = 400;
unsigned long lastSeen = 0;
bool lamp = false;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(A0);
  bool someone = digitalRead(2) == HIGH;

  if (someone && light < DARK) {
    lamp = true;
    lastSeen = millis();
  }
  if (lamp && someone) lastSeen = millis();
  if (lamp && millis() - lastSeen > 3000) lamp = false;

  digitalWrite(13, lamp);
  delay(100);
}
`
const tail = (text: string) => text.trim().split('\n').at(-1) ?? ''
const outputs = ['resistor', 'led', 'button', 'joint']

export default [
  experiment<'micro'>({
    id: 'blink', sim: 'micro', palette: ['uno', 'esp32', ...outputs],
    intro: 'The first program on any new board makes an LED blink. It looks like a toy, and it proves a lot at once: the wiring is right, the program was understood, and a line of text can move charge. Here you do all three.',
    background: ['A [[microcontroller]] is a small computer whose pins can be switched by a program.', 'setup() runs once. loop() runs again and again, for as long as there is power.', 'A pin set to HIGH gives 5 V on this board. It can deliver about 20 mA without trouble.'],
    objectives: ['Wire an LED to a pin', 'Understand setup() and loop()', 'Change the timing of a program'],
    parts: ['An Arduino-style board', 'An LED and a 220 Ω resistor'],
    start: { board: led, code: blink }, solution: { board: ledDone, code: blink.replaceAll('1000', '250') },
    steps: [
      { text: 'Join pin 13 to one end of the resistor, the other end to the anode of the LED, and its cathode to GND.', when: (_, c) => joined(c.board, 'UNO1.d13', 'R1.a|R1.b') && joined(c.board, 'R1.a|R1.b', 'LED1.a') && joined(c.board, 'LED1.k', GND) },
      { text: 'Press Run. The LED is on for one second, and off for one second.', when: (r) => r.running && !!r.parts.LED1?.on && r.millis > 1500 },
      { text: 'Pause, and press “One line” a few times. The marked line is the one that comes next. Watch pin 13 change.', hint: 'delay() takes a whole second of the board’s time, and is over at once when you step.', when: (r) => !r.running && r.millis > 1500 && r.line > 0 },
      { text: 'Make it blink twice a second: 250 milliseconds on, 250 off. Then run the new version.', hint: 'Change both numbers in delay().', when: (r, c) => r.running && !r.fault && /delay\s*\(\s*250\s*\)/.test(c.code) && !/delay\s*\(\s*1000\s*\)/.test(c.code) && r.millis > 300 && (r.gpio[13]?.mode === 'out') },
    ],
    explanation: [
      'pinMode() tells the pin to drive a voltage instead of listening to one. digitalWrite() then connects it to 5 V or to 0 V, through a transistor inside the chip. The current that lights the LED comes out of the pin, passes the resistor and the LED, and returns through GND.',
      { tex: 'I=\\frac{5\\ \\text{V}-2\\ \\text{V}}{220\\ \\Omega+25\\ \\Omega}\\approx 12\\ \\text{mA}', where: [['2\\ \\text{V}', 'held by the red LED'], ['25\\ \\Omega', 'the pin itself, roughly']] },
      'delay() does nothing, on purpose. Without it, the LED would switch thousands of times a second, and you would see a dim, steady light. Remember that. It is how dimming works.',
    ],
    simplified: 'The lab reads a small part of the language, and each line takes 10 µs. The pin is a switch with 25 Ω inside. A real Arduino Uno also has an LED on the board itself, on pin 13.',
    challenges: [
      { text: 'Send SOS: three short, three long, three short, and a pause.', hint: 'A for loop saves a lot of typing.', when: (r, c) => r.running && !r.fault && !!r.parts.LED1 && new Set([...c.code.matchAll(/delay\s*\(([^;]*)\)\s*;/g)].map((m) => m[1].trim())).size >= 2 && (/for|while|\w+\s*\(\s*\w*\s*\)\s*\{[^}]*digitalWrite/.test(c.code) || (c.code.match(/digitalWrite/g) ?? []).length >= 18) && r.millis > 2500 },
      { text: 'Take the resistor away, and join the LED directly to pin 13. What does the bench say?', when: (r) => r.problems.some((p) => p.text.startsWith('Pin 13 carries')) },
      { text: 'Add a second LED on another pin, and let the two take turns.', when: (r, c) => r.running && c.board.items.filter((i) => i.kind === 'led').length >= 2 && Object.values(r.gpio).filter((p) => p.mode === 'out').length >= 2 && c.board.items.filter((i) => i.kind === 'led' && r.parts[i.id]?.on).length === 1 },
    ],
    questions: [
      ask('q1', 'choice', 'How often does setup() run?', right('Once, after the board starts', 'It prepares things. After that, only loop() is repeated.'), wrong('Before every round of loop()', 'Then every round would start from scratch.'), wrong('Whenever a pin changes', 'Nothing watches the pins on its own here.')),
      ask('q2', 'scenario', 'You wrote the program correctly, and the LED stays dark. What do you check first?', right('The direction of the LED and the connection to GND', 'Both are easy to miss, and both leave the circuit without a path.'), wrong('Whether the board is fast enough', 'Even the slowest board blinks an LED without effort.'), wrong('Whether the delay is long enough', 'A shorter delay would change the rhythm, not the light.')),
      ponder('q3', 'concept', 'What else can the board do during delay(1000)?', 'Nothing in this program. It would not notice a button that is pressed and released during that second. Better programs compare millis() with a stored time, and go on doing other things.'),
    ],
    see: [see('What is a microcontroller?', '/learn/what-is-a-microcontroller', 'What is inside the chip, and how it differs from a computer.'), see('Build an LED circuit', '/lab/electronics/led-circuit', 'The same circuit with a battery.')],
    sources: [cite('atmega328', 'The limits of an output pin: recommended 20 mA, absolute maximum 40 mA.')],
  }),
  experiment<'micro'>({
    id: 'read-button', sim: 'micro', palette: ['uno', ...outputs],
    intro: 'A button seems like the simplest input there is: pressed or not. But an open button leaves the pin connected to nothing, and nothing is not the same as zero. This experiment shows you a fault that has cost countless beginners an evening, and the one word that cures it.',
    background: ['A pin set to INPUT takes almost no current. It only looks at the voltage.', 'A wire that leads nowhere picks up whatever is around it. Such a pin is called floating.', 'A pull-up resistor gently holds the pin at 5 V until something stronger pulls it down.'],
    objectives: ['Read a digital input', 'Recognise a floating pin', 'Use the pull-up inside the chip'],
    parts: ['A push button between pin 2 and GND', 'An LED on pin 13'],
    start: { board: button, code: readButton }, solution: { board: buttonDone, code: readButton.replace('pinMode(2, INPUT);         // pin 2 listens', 'pinMode(2, INPUT_PULLUP);  // held at 5 V until pressed') },
    steps: [
      { text: 'One side of the button already goes to pin 2. Join the other side to GND.', when: (_, c) => joined(c.board, 'BTN1.b', GND) },
      { text: 'Press Run without touching the button. The serial monitor shows zeros and ones in no order, and the LED flickers.', when: (r) => r.running && /0/.test(r.serial) && /1/.test(r.serial) && r.millis > 800 },
      { text: 'Hold the button down. Now the pin is firmly at 0 V, and the monitor shows only zeros.', hint: 'Press the button on the board, and keep it pressed.', when: (r, c) => !!value(c.board, 'BTN1', 'on') && /(^|\n)0\n0\n0\n0\n$/.test(r.serial) },
      { text: 'Change INPUT to INPUT_PULLUP, and run the new version. Without the button the monitor shows 1, steadily.', when: (r, c) => r.running && /INPUT_PULLUP/.test(c.code) && !value(c.board, 'BTN1', 'on') && r.millis > 600 && r.serial.endsWith('1\n1\n1\n1\n1\n') },
      { text: 'Press the button once more. The LED obeys, and does nothing else.', when: (r, c) => r.running && /INPUT_PULLUP/.test(c.code) && !!value(c.board, 'BTN1', 'on') && !!r.parts.LED1?.on },
    ],
    explanation: [
      'With INPUT, nothing decides the voltage of an open pin. Tiny charges from the air, from a nearby hand or from a neighbouring wire are enough to push it up or down. So the program reads nonsense, and it reads it faithfully.',
      'INPUT_PULLUP switches on a resistor of about 36 kΩ inside the chip, between the pin and 5 V. An open button now reads HIGH. A pressed one joins the pin to GND, which is far stronger than the resistor, and reads LOW. Pressed means LOW: it feels upside down, and is the most common way to wire a button.',
      'The pull-up costs almost nothing. While the button is pressed, 5 V across 36 kΩ is about 0.14 mA.',
    ],
    simplified: 'The random values of a floating pin come from a random generator here. In reality they depend on your surroundings, and may even look steady for a while. Real buttons also bounce: their contacts open and close several times within a few milliseconds.',
    challenges: [
      { text: 'Make the button a switch: press once for on, press again for off.', hint: 'Remember the last state, and act only when it changes from HIGH to LOW.', when: (r, c) => r.running && !value(c.board, 'BTN1', 'on') && !!r.parts.LED1?.on && /INPUT_PULLUP/.test(c.code) && r.millis > 500 },
      { text: 'Count how often the button was pressed, and print the count only when it changes.', when: (r, c) => r.running && /\+\+|\+=\s*1/.test(c.code) && r.serial.trim().split('\n').length <= r.millis / 200 && Number(tail(r.serial)) >= 2 },
    ],
    questions: [
      ask('q1', 'choice', 'Why does the pin read HIGH while the button is not pressed?', right('The pull-up resistor holds it at 5 V', 'Nothing else is connected to the pin at that moment, so the weak pull is enough.'), wrong('The button stores a charge', 'It is only a contact.'), wrong('HIGH is the default of every pin', 'Without a pull-up there is no default.')),
      ask('q2', 'scenario', 'A device works on your desk, and goes mad when someone touches its cable. What do you suspect?', right('An input that floats', 'A hand brings enough charge to move an input that nothing holds in place.'), wrong('A program that is too slow', 'Then it would misbehave without being touched too.'), wrong('A weak battery', 'It would not react to touch.')),
      ponder('q3', 'concept', 'Why not join the pin directly to 5 V with a wire, instead of a pull-up resistor?', 'With the pin joined to 5 V by a wire, pressing the button would connect 5 V to GND directly: a short circuit. The resistor limits the current while the button is pressed.'),
    ],
    see: [see('How logic gates work', '/learn/how-logic-gates-work', 'What an input does inside the chip.')],
  }),
  experiment<'micro'>({
    id: 'read-analog', sim: 'micro', palette: ['uno', 'pot', 'resistor', 'joint'],
    intro: 'The world has shades, and a computer has numbers. Between them stands a converter that compares a voltage with a ladder of steps, and tells you the step. You will turn a knob and watch it count, and find out how fine its ladder is.',
    background: ['An analog-to-digital converter, or [[adc|ADC]], turns a voltage into a number.', 'On this board it has 10 bits, so 1,024 steps between 0 and 5 V.', 'A potentiometer is a voltage divider that you can turn.'],
    objectives: ['Read an analog pin', 'Turn a raw number back into volts', 'Know the size of one step'],
    parts: ['A 10 kΩ potentiometer', 'Pin A0'],
    start: { board: knob, code: readAnalog }, solution: { board: tuned(knobDone, 'POT1', { at: 100 }), code: readAnalog },
    steps: [
      { text: 'Join one end of the potentiometer to 5V, the other end to GND, and the wiper to A0.', when: (_, c) => joined(c.board, 'POT1.w', 'UNO1.a0') && ((joined(c.board, 'POT1.a', 'UNO1.5v') && joined(c.board, 'POT1.b', GND)) || (joined(c.board, 'POT1.b', 'UNO1.5v') && joined(c.board, 'POT1.a', GND))) },
      { text: 'Run the program. In the middle position it reports about 512, and 2.5 V.', when: (r) => r.running && near(Number(tail(r.serial).split(/\s+/)[0]), 512, 0.05) },
      { text: 'Turn the knob until it reports about 1 V.', hint: 'Select the potentiometer, and move its position.', when: (r) => r.running && near(Number(tail(r.serial).split(/\s+/)[1]), 1, 0.08) },
      { text: 'Turn it to the end that gives 5 V. The highest number is 1023, not 1024.', when: (r) => r.running && Number(tail(r.serial).split(/\s+/)[0]) >= 1022 },
    ],
    explanation: [
      { tex: 'n=\\left\\lfloor \\frac{V}{V_{ref}}\\cdot 1024\\right\\rfloor\\qquad \\text{one step}=\\frac{5\\ \\text{V}}{1024}\\approx 4.9\\ \\text{mV}', where: [['V_{ref}', 'the reference, 5 V here'], ['n', 'the number that analogRead() returns']] },
      'Everything within one step gives the same number. A change of 2 mV may go unnoticed. If that matters, you need a converter with more bits, or a sensor whose signal is amplified first.',
      'There are 1,024 steps, and they are numbered from 0. That is why the last one is 1023, and why the program divides by 1024 and not by 1023.',
    ],
    simplified: 'The converter is perfect here. A real one is off by a step or two, jitters a little, and takes about 100 µs for each reading. The reference is assumed to be exactly 5 V, and on USB power it often is not.',
    challenges: [
      { text: 'Print the position of the knob in per cent.', hint: 'map(raw, 0, 1023, 0, 100)', when: (r, c) => r.running && Math.abs(Number(tail(r.serial).replace('%', '')) - (joined(c.board, 'POT1.a', 'UNO1.5v') ? 100 - value(c.board, 'POT1', 'at') : value(c.board, 'POT1', 'at'))) <= 2 && !/\s\s/.test(tail(r.serial)) },
      { text: 'Swap the two outer wires of the potentiometer. What changes?', when: (_, c) => joined(c.board, 'POT1.b', 'UNO1.5v') && joined(c.board, 'POT1.a', GND) },
    ],
    questions: [
      ask('q1', 'choice', 'What does analogRead() return for 1.25 V on this board?', right('256', 'A quarter of 5 V is a quarter of 1024.'), wrong('125', 'The number counts steps, not hundredths of a volt.'), wrong('1.25', 'It returns a whole number of steps.')),
      ask('q2', 'scenario', 'The same program runs on an ESP32 board, with 3.3 V and 12 bits. What must change?', right('Both the voltage and the number of steps in the sum', 'It would be raw × 3.3 / 4096. And no pin may ever see 5 V.'), wrong('Nothing, volts are volts', 'The raw number means something else there.'), wrong('Only the pin number', 'The pin changes too, but the sum would still be wrong.')),
      ponder('q3', 'concept', 'Why is a potentiometer wired with three wires, and not with two?', 'With both ends connected it is a voltage divider, and the wiper gives a clear voltage at every position. With two wires it would only be a changing resistance, and the pin cannot measure resistance.'),
    ],
    see: [see('Build a voltage divider', '/lab/electronics/voltage-divider', 'What the potentiometer does inside.'), see('How sensors work', '/learn/how-sensors-work', 'From a quantity to a number.')],
    sources: [cite('atmega328', 'The 10-bit converter, and how the result relates to the reference voltage.')],
  }),
  experiment<'micro'>({
    id: 'pwm-brightness', sim: 'micro', palette: ['uno', 'pot', ...outputs],
    intro: 'A digital pin knows on and off, and nothing between. Yet LEDs glow softly and motors turn slowly. The trick is to be on only part of the time, and to change so fast that nobody can follow. It is called pulse-width modulation, or [[pwm|PWM]].',
    background: ['An Uno switches a PWM pin several hundred times a second.', 'The share of the time it is on is called the duty cycle.', 'Only some pins can do it by themselves. On this board they carry a ~.'],
    objectives: ['Set a brightness with analogWrite()', 'Fade an LED up and down', 'Know that PWM is not a lower voltage'],
    parts: ['A blue LED and a resistor on pin 9'],
    start: { board: dim, code: fade }, solution: { board: dim, code: 'int level = 0;\nint change = 5;\n\nvoid setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  analogWrite(9, level);\n  level = level + change;\n  if (level <= 0 || level >= 255) {\n    change = -change;\n  }\n  delay(20);\n}\n' },
    steps: [
      { text: 'Run the program. The level is 0, so the LED is off. Set level to 128 in the first line, and run the new version.', when: (r) => r.running && near(r.gpio[9]?.duty, 0.5, 0.03) },
      { text: 'Select the LED and read its average current. Then set the level to 25. The LED glows faintly.', when: (r) => r.running && near(r.gpio[9]?.duty, 0.098, 0.1) },
      { text: 'Let the program raise the level by 5 in every round, up to 255.', hint: 'level = level + 5; and when it is above 255, start again at 0.', when: (r, c) => r.running && !r.fault && /level/.test(c.code) && r.millis > 700 && (r.gpio[9]?.duty ?? 0) > 0.3 && /level\s*(\+=|=\s*level\s*\+|\+\+)/.test(c.code) },
      { text: 'Now let it fade up and down again and again, without any jump.', hint: 'Keep the change in a variable, and turn its sign round at both ends.', when: (r, c) => r.running && !r.fault && r.millis > 3000 && /-\s*(change|step|\w+)\s*;|-=|--|-\s*\d/.test(c.code) && /if|for|while/.test(c.code) },
    ],
    explanation: [
      { tex: '\\text{duty}=\\frac{t_{on}}{T}=\\frac{level}{255}\\qquad I_{average}=I_{on}\\cdot\\text{duty}', where: [['t_{on}', 'time that the pin is high'], ['T', 'length of one cycle, about 2 ms on this pin']] },
      'While the pin is on, the LED gets its full current, as always. While it is off, it gets none. The eye adds up the light over a few hundredths of a second, and sees an average. A camera with a short exposure sees the flicker.',
      'That is different from a lower voltage. A steady 2.5 V would hardly light a blue LED at all, since it needs about 3 V. With PWM at 50% it glows with half its light, because during the pulses it has the full 5 V to work with.',
    ],
    simplified: 'The bench calculates the on-part and the off-part separately, and shows the average. It does not draw the individual pulses. The eye is also not a fair judge: half the light looks like much more than half as bright.',
    challenges: [
      { text: 'Let a potentiometer on A0 set the brightness.', when: (r, c) => r.running && /analogRead\s*\(\s*A0\s*\)/.test(c.code) && joined(c.board, 'POT1.w', 'UNO1.a0') && (r.gpio[9]?.duty ?? 0) > 0.02 && (r.gpio[9]?.duty ?? 1) < 0.98 },
      { text: 'Move the LED to pin 8, which has no ~. What happens to the levels between 0 and 255?', when: (r) => r.running && r.gpio[8]?.mode === 'out' && (r.gpio[8].duty === 0 || r.gpio[8].duty === 1) },
    ],
    questions: [
      ask('q1', 'choice', 'What does analogWrite(9, 64) do?', right('It switches the pin on for a quarter of every cycle', '64 out of 255 is about 25%.'), wrong('It sets the pin to 64 volts', 'The pin never gives more than 5 V.'), wrong('It sets the pin to a steady 1.25 V', 'That is the average. At any moment the pin is at 0 V or 5 V.')),
      ask('q2', 'scenario', 'In a film, the LED lights of a car seem to flicker, although they look steady to you. Why?', right('They are dimmed with PWM, and the camera catches some frames in the dark part', 'Your eye averages, and the camera takes short samples.'), wrong('The camera disturbs the lamps', 'It only receives light.'), wrong('The lamps are broken', 'They work as designed.')),
      ponder('q3', 'concept', 'Why is PWM better than a resistor for running a motor slowly?', 'A resistor would turn the unused energy into heat. A switch that is either fully on or fully off wastes very little, because it never holds voltage and carries current at the same time.'),
    ],
    see: [see('What is a transistor?', '/learn/what-is-a-transistor', 'The switch that makes the pulses.')],
    sources: [cite('atmega328', 'The timers that produce PWM.'), cite('ledDimming', 'Dimming LEDs with pulses.')],
  }),
  experiment<'micro'>({
    id: 'servo', sim: 'micro', palette: ['uno', 'pot', 'servo', 'button', 'joint'],
    intro: 'A plain motor turns until you stop it. A servo goes to an angle and stays there, even if you push. Model planes, robot arms and camera heads use them. All it needs is one wire that tells it where to go.',
    background: ['Inside a servo are a motor, gears, a sensor for the angle, and a small circuit that compares.', 'The wanted angle is the length of a pulse, usually between 1 and 2 milliseconds, repeated about 50 times a second.', 'The Servo library makes these pulses for you.'],
    objectives: ['Connect a servo', 'Turn one range of numbers into another with map()', 'Know that a servo closes its own loop'],
    parts: ['A servo with three wires', 'A potentiometer on A0'],
    start: { board: servo, code: follow }, solution: { board: tuned(servoDone, 'POT1', { at: 90 }), code: follow.replace('int angle = raw;           // this is not right yet', 'int angle = map(raw, 0, 1023, 0, 180);') },
    steps: [
      { text: 'Join the servo: signal to pin 9, + to 5V, and − to GND.', when: (_, c) => joined(c.board, 'SV1.sig', 'UNO1.d9') && joined(c.board, 'SV1.vcc', 'UNO1.5v') && joined(c.board, 'SV1.gnd', GND) },
      { text: 'Run the program, and turn the potentiometer slowly from end to end. The arm runs to 180° within the first fifth and sticks there. Past the middle it suddenly jumps back.', hint: 'Go to about 60%. The library takes numbers from 544 upwards as the length of a pulse in microseconds, and no longer as an angle.', when: (r) => r.running && (r.servos.SV1 ?? 0) >= 179 },
      { text: 'The converter gives 0 to 1023, and the servo wants 0 to 180. Use map() to turn one into the other.', hint: 'int angle = map(raw, 0, 1023, 0, 180);', when: (r, c) => r.running && /map\s*\(/.test(c.code) && Math.abs((r.servos.SV1 ?? -99) - Math.trunc((180 * (joined(c.board, 'POT1.a', 'UNO1.5v') ? 100 - value(c.board, 'POT1', 'at') : value(c.board, 'POT1', 'at'))) / 100)) < 5 && (r.servos.SV1 ?? 180) < 178 },
      { text: 'Turn the knob until the arm points straight up, at 90°.', when: (r, c) => r.running && /map\s*\(/.test(c.code) && Math.abs((r.servos.SV1 ?? 0) - 90) < 3 && r.millis > 300 },
    ],
    explanation: [
      'map() stretches or squeezes a range. It calculates with whole numbers and cuts off the rest, which is fine for a servo. The formula is a straight line, and it does not stop at the ends. If the input leaves its range, the output does too.', 'Before the repair, the arm did something odd in the upper half. The Servo library reads small numbers as degrees, and everything from 544 as microseconds. A function that guesses what you mean is convenient until it guesses wrongly.',
      'The board sends the wanted angle, and has no idea whether the arm ever gets there. The servo itself measures its angle with a small potentiometer, compares, and drives its motor until the difference is gone. It is a complete feedback loop in a plastic box.',
    ],
    simplified: 'The arm turns at 400° a second, and never misses. A real servo is slower under load, hums when it is held back, and can take several hundred milliamps. For more than one small servo, use a separate supply instead of the board’s 5 V pin.',
    challenges: [
      { text: 'Make the arm sweep from 0° to 180° and back, slowly, without the knob.', when: (r, c) => r.running && /for|while|if/.test(c.code) && !/analogRead/.test(c.code) && r.millis > 1500 && (r.servos.SV1 ?? 0) > 3 && (r.servos.SV1 ?? 180) < 177 },
      { text: 'Let the arm move only between 45° and 135°, over the whole range of the knob.', when: (r, c) => r.running && /45/.test(c.code) && /135/.test(c.code) && (r.servos.SV1 ?? 0) >= 44 && (r.servos.SV1 ?? 180) <= 136 },
    ],
    questions: [
      ask('q1', 'choice', 'What does map(512, 0, 1023, 0, 180) return?', right('90', '512 is about half of 1023, and half of 180 is 90.'), wrong('180', 'That would be the result for 1023.'), wrong('512', 'map() changes the number.')),
      ask('q2', 'scenario', 'As soon as the servo moves, the whole board restarts. What is the likely reason?', right('The servo draws so much current that the supply voltage collapses', 'Motors take a large current at the start. A separate supply, with GND joined, solves it.'), wrong('The program has a mistake in map()', 'Then the angle would be wrong, but the board would go on.'), wrong('The signal wire is too long', 'That could disturb the angle, not restart the board.')),
      ponder('q3', 'concept', 'How does a servo differ from a plain motor with PWM?', 'PWM sets how hard a motor is driven, and nobody checks what comes of it. A servo gets a goal, measures where it is, and corrects itself.'),
    ],
    see: [see('Close a feedback loop', '/lab/robotics/feedback-loop', 'The idea inside every servo, on wheels.')],
  }),
  experiment<'micro'>({
    id: 'temperature-sensor', sim: 'micro', palette: ['uno', 'tmp36', ...outputs],
    intro: 'A temperature sensor does not send “21 degrees”. It sends a voltage, and leaves the rest to you. The data sheet holds one sentence that turns the two into each other. Finding that sentence, and writing it as a line of code, is everyday work for an engineer.',
    background: ['The sensor gives 0.5 V at 0 °C, and 10 mV more for every degree.', 'It has three wires: supply, ground and output.', 'The offset of 0.5 V lets it show temperatures below zero, without a negative voltage.'],
    objectives: ['Connect a sensor with three wires', 'Turn a formula from a data sheet into code', 'Judge how fine the reading is'],
    parts: ['A temperature sensor of the TMP36 kind', 'Pin A0'],
    start: { board: thermo, code: readTemp }, solution: { board: tuned(thermoDone, 'TMP1', { celsius: 30 }), code: readTempDone },
    steps: [
      { text: 'Join the sensor: + to 5V, − to GND, and out to A0.', when: (_, c) => joined(c.board, 'TMP1.vcc', 'UNO1.5v') && joined(c.board, 'TMP1.gnd', GND) && joined(c.board, 'TMP1.out', 'UNO1.a0') },
      { text: 'Run the program. It prints 0.0, because the formula is missing. At 21 °C the output is at 0.71 V. Work out how to get from volts to degrees, and write it into the program.', hint: 'Take away 0.5 V. What remains is 0.01 V for each degree, so multiply by 100.', when: (r) => r.running && near(Number(tail(r.serial)), 21, 0.04) },
      { text: 'Warm the sensor to 30 °C, and check that the program follows.', hint: 'Select the sensor, and change its temperature.', when: (r, c) => r.running && value(c.board, 'TMP1', 'celsius') === 30 && Math.abs(Number(tail(r.serial)) - 30) < 0.7 },
      { text: 'Now cool it to −10 °C. If your formula is right, the program shows a negative number.', when: (r, c) => r.running && value(c.board, 'TMP1', 'celsius') === -10 && Math.abs(Number(tail(r.serial)) + 10) < 0.7 },
    ],
    explanation: [
      { tex: 'T=\\frac{V-0.5\\ \\text{V}}{0.01\\ \\text{V/°C}}', where: [['V', 'the output of the sensor'], ['T', 'the temperature']] },
      'One step of the converter is 4.9 mV, and one degree is 10 mV. So the reading can only move in steps of about half a degree, however many digits you print. That is the resolution. It is a different thing from accuracy: how close the value is to the truth.',
      'Printing one digit after the point is honest here. Printing three would pretend to know something that was never measured.',
    ],
    simplified: 'The simulated sensor is exact and answers at once. A real one of this kind may be off by one or two degrees, and needs minutes to take on the temperature of the air around it.',
    challenges: [
      { text: 'Light an LED on pin 13 when it is warmer than 28 °C.', when: (r, c) => r.running && value(c.board, 'TMP1', 'celsius') > 28 && c.board.items.some((i) => i.kind === 'led' && r.parts[i.id]?.on) && /if/.test(c.code) },
      { text: 'Print the temperature in Fahrenheit too.', hint: 'F = C × 9 / 5 + 32. Be careful with 9 / 5: with whole numbers it is 1.', when: (r, c) => r.running && r.serial.trim().split(/\s+/).slice(-6).some((x) => Math.abs(Number(x) - (value(c.board, 'TMP1', 'celsius') * 1.8 + 32)) < 1.3) && /32/.test(c.code) },
      { text: 'Average 16 readings, and print the result.', when: (r, c) => r.running && /for\s*\(/.test(c.code) && /16/.test(c.code) && /\+=|\+ analogRead|sum/.test(c.code) && Math.abs(Number(tail(r.serial)) - value(c.board, 'TMP1', 'celsius')) < 1 },
    ],
    questions: [
      ask('q1', 'choice', 'The sensor gives 0.35 V. How cold is it?', right('−15 °C', '0.35 − 0.5 = −0.15 V, and −0.15 / 0.01 = −15.'), wrong('35 °C', 'That forgets the offset of 0.5 V.'), wrong('15 °C', 'The voltage is below 0.5 V, so the temperature is below zero.')),
      ask('q2', 'scenario', 'The display jumps between 20.8 and 21.3, although the room is steady. What is going on?', right('The true value lies between two steps of the converter', 'Tiny disturbances push it to one side or the other. Averaging several readings helps.'), wrong('The sensor is broken', 'A jump of one step is normal.'), wrong('The room really changes that fast', 'Air does not change by half a degree within a second.')),
      ponder('q3', 'practice', 'How would you make the reading four times finer without buying a new board?', 'Use a lower reference voltage. The Uno has a reference of 1.1 V, which makes one step about 1.1 mV. The sensor then may not exceed 60 °C, because its output would pass 1.1 V.'),
    ],
    see: [see('How sensors work', '/learn/how-sensors-work', 'Accuracy, resolution and calibration.')],
    sources: [cite('tmp36', 'Output of 500 mV at 0 °C and 10 mV per degree.'), cite('atmega328', 'The converter and its internal reference.')],
  }),
  experiment<'micro'>({
    id: 'show-readings', sim: 'micro', palette: ['uno', 'tmp36', 'lcd', 'pot', 'joint'],
    intro: 'So far the board has only spoken to your computer. A display lets it stand on its own. This one needs just two wires for its data, and could share them with a hundred other devices, because each has an address.',
    background: ['[[i2c|I²C]] is a bus with two wires: SDA carries the data, and SCL the clock.', 'Every device on it has an address. Displays like this one often use 0x27.', 'On this board, SDA is A4 and SCL is A5.'],
    objectives: ['Connect a device to an I²C bus', 'Write text at a chosen place', 'Clean up what was written before'],
    parts: ['A display with two lines of 16 characters', 'The temperature sensor on A0, already connected'],
    start: { board: display, code: showTemp }, solution: { board: tuned(displayDone, 'TMP1', { celsius: 9 }), code: showTemp.replace('lcd.print(celsius, 1);', 'lcd.print(celsius, 1);\n  lcd.print(" C   ");') },
    steps: [
      { text: 'Join the display: GND to GND, VCC to 5V, SDA to A4 and SCL to A5.', when: (_, c) => joined(c.board, 'LCD1.gnd', GND) && joined(c.board, 'LCD1.vcc', 'UNO1.5v') && joined(c.board, 'LCD1.sda', 'UNO1.a4') && joined(c.board, 'LCD1.scl', 'UNO1.a5') },
      { text: 'Run the program. The first line shows a word, the second the temperature.', when: (r) => r.running && /Temperature/.test(r.screens.LCD1?.[0] ?? '') && near(parseFloat(r.screens.LCD1?.[1] ?? ''), 21, 0.05) },
      { text: 'Cool the sensor from 21 °C to 9 °C, and look closely at the second line. A digit is left over.', hint: 'A number such as “20.8” has four characters, and “8.6” has three. The fourth stays where it was.', when: (r, c) => r.running && value(c.board, 'TMP1', 'celsius') < 10 && value(c.board, 'TMP1', 'celsius') >= 0 && /^\d\.\d\d/.test(r.screens.LCD1?.[1] ?? '') },
      { text: 'Repair it, and add the unit: print " C" and a few spaces after the number.', when: (r, c) => r.running && value(c.board, 'TMP1', 'celsius') < 10 && /^-?\d+\.\d ?°?C\s*$/.test(r.screens.LCD1?.[1] ?? '') },
    ],
    explanation: [
      'The library turns lcd.print() into bytes, and sends each one bit by bit over SDA, while SCL marks when a bit is valid. First comes the address, and only the device that has it listens.',
      'The display remembers every character until something else is written in the same place. lcd.clear() would wipe everything, but it is slow and makes the display flicker. Overwriting with spaces is the better habit.',
      'That is a small example of a large problem: a screen shows what was written last, not what is true now. Every interface has to decide when to refresh what.',
    ],
    simplified: 'The bench checks the wiring, and passes the text straight to the display. The bits on the bus are not shown, and the address is not compared. Real displays also need the right contrast, set with a tiny screw on the back.',
    challenges: [
      { text: 'Show how many seconds the board has been running on the first line.', hint: 'millis() / 1000', when: (r) => r.running && r.millis > 2500 && new RegExp(`(^|\\D)${Math.floor(r.millis / 1000)}(\\D|$)|(^|\\D)${Math.floor(r.millis / 1000) - 1}(\\D|$)`).test(r.screens.LCD1?.[0] ?? '') },
      { text: 'Show the highest temperature since the start.', when: (r, c) => r.running && /max|>/.test(c.code) && (r.screens.LCD1 ?? ['', '']).some((l) => (l.match(/-?\d+\.\d/g) ?? []).some((x) => Number(x) > value(c.board, 'TMP1', 'celsius') + 1.5)) },
    ],
    questions: [
      ask('q1', 'choice', 'How can many devices share the same two wires?', right('Each has an address, and only the one that is called answers', 'The board speaks first, and names the address.'), wrong('Each uses its own voltage', 'All use the same levels.'), wrong('They all listen to everything and pick what they like', 'They hear everything, but answer only to their address.')),
      ask('q2', 'scenario', 'The display lights up, but shows no text. What do you check?', right('The contrast screw on the back, the address, and whether SDA and SCL are swapped', 'Power is there. A wrong contrast is the most common cause, and shows nothing or only blocks. A few displays use the address 0x3F instead of 0x27.'), wrong('Whether the display has power', 'It lights up, so it does.'), wrong('Whether the text is too long', 'Then you would at least see its beginning.')),
      ponder('q3', 'concept', 'Why does the bus need a clock wire at all?', 'The receiver has to know when to look at the data wire. With a separate clock both sides stay in step, even if the sender slows down or pauses. A serial line without a clock needs both sides to agree on the speed beforehand.'),
    ],
    see: [see('Read a temperature sensor', '/lab/microcontroller/temperature-sensor', 'Where the number comes from.')],
  }),
  experiment<'micro'>({
    id: 'automation-rule', sim: 'micro', palette: ['uno', 'ldr', 'pir', 'tmp36', ...outputs],
    intro: 'A lamp that comes on when somebody walks by, but only in the dark, and goes off a while later. It sounds like one sentence. Written as a program, it asks for a decision about every “but” and every “while”. This is where automation begins.',
    background: ['The light sensor forms a divider with a 10 kΩ resistor. More light gives a higher number.', 'The motion sensor gives HIGH while it sees movement.', 'millis() counts the milliseconds since the start, and does not make the program wait.'],
    objectives: ['Combine two sensors in one condition', 'Let time pass without delay()', 'Avoid a lamp that flickers or switches itself off'],
    parts: ['A light sensor on A0', 'A motion sensor on pin 2', 'A white LED on pin 13 as the lamp'],
    start: { board: night, code: nightCode }, solution: { board: tuned(tuned(night, 'LDR1', { lux: 3 }), 'PIR1', { motion: true }), code: nightDone },
    steps: [
      { text: 'Run the program, and change the light on LDR1. Watch the number in the serial monitor fall when it gets dark. Go below 5 lx.', when: (r, c) => r.running && value(c.board, 'LDR1', 'lux') < 5 && Number(tail(r.serial)) < 400 && r.serial.trim() !== '' },
      { text: 'Write the rule: the lamp is on when someone moves AND it is dark. Run it, and try motion in the dark.', hint: 'digitalWrite(13, someone && light < DARK);', when: (r, c) => r.running && value(c.board, 'LDR1', 'lux') < 5 && !!value(c.board, 'PIR1', 'motion') && !!r.parts.LED1?.on },
      { text: 'Now motion by day: the lamp must stay off.', when: (r, c) => r.running && value(c.board, 'LDR1', 'lux') > 100 && !!value(c.board, 'PIR1', 'motion') && r.millis > 400 && !r.parts.LED1?.on && /&&|if[^;]*if/s.test(c.code) },
      { text: 'Let the lamp stay on for three seconds after the last movement, and go off then. Try it in the dark: switch motion on and off again, and wait.', hint: 'Store millis() whenever someone is seen. The lamp is on while millis() minus that time is less than 3000.', when: (r, c) => r.running && /millis\s*\(/.test(c.code) && value(c.board, 'LDR1', 'lux') < 5 && !value(c.board, 'PIR1', 'motion') && !!r.parts.LED1?.on },
    ],
    explanation: [
      'The rule has a condition for starting, and another for stopping. Starting needs two things at once: someone, and darkness. Stopping needs only time. Mixing the two up is the most common mistake in automation.',
      'Think about a real room. As soon as the lamp is on, the room is bright, and the light sensor says “not dark”. If the program asks for darkness again and again, it switches its own lamp off, sees darkness, and switches it on: it flickers. So darkness may only be asked for at the start.',
      'delay(3000) would also keep the lamp on for three seconds. But during that time the board is blind and deaf. Comparing millis() lets it go on watching, so a new movement can extend the time.',
    ],
    simplified: 'The lamp does not light up the sensor here, so the flicker does not show by itself. Real motion sensors also hold their signal for a few seconds, and need a minute to settle after they are switched on.',
    challenges: [
      { text: 'Make sure the lamp stays on in bright light, if it was switched on in the dark and someone still moves.', hint: 'Keep the state of the lamp in a variable. Ask for darkness only while it is off.', when: (r, c) => r.running && value(c.board, 'LDR1', 'lux') > 100 && !!value(c.board, 'PIR1', 'motion') && !!r.parts.LED1?.on && /DARK|light\s*[<>]|\d+\s*[<>]\s*light/.test(c.code.replace(/^.*(const|#define).*$/gm, '')) },
      { text: 'Use two thresholds, so that the lamp does not hesitate at dusk: dark below 350, bright above 450.', when: (r, c) => r.running && /350/.test(c.code) && /450/.test(c.code) && !r.fault },
    ],
    questions: [
      ask('q1', 'choice', 'Why should the program not use delay(3000) to keep the lamp on?', right('It would not notice anything during those three seconds', 'With millis() the program goes on looking.'), wrong('delay() cannot wait that long', 'It can wait for weeks.'), wrong('The lamp would go off during delay()', 'Pins keep their state while the program waits.')),
      ask('q2', 'scenario', 'A garden lamp switches on and off every second at nightfall. What is the most likely cause?', right('Its own light reaches the light sensor', 'It sees brightness, goes off, sees darkness, and goes on again.'), wrong('The motion sensor is too sensitive', 'That would keep the lamp on, and not make it blink so regularly.'), wrong('The night has not fully begun', 'Dusk causes some hesitation, and not a steady rhythm.')),
      ponder('q3', 'concept', 'What does it mean for a rule to have a state?', 'The rule remembers something from before, such as “the lamp is on, and the last movement was at this time”. The same sensor values can then lead to different actions, depending on what happened earlier.'),
    ],
    see: [see('Build a traffic light', '/lab/digital-logic/state-machine', 'States, built from gates.'), see('Switch a lamp with a rule', '/lab/iot/smart-lighting', 'The same rule, spread over several devices.')],
  }),
]
