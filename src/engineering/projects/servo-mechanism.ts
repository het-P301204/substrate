import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno, uploading } from './write'

const code = `#include <Servo.h>

const int BUTTON = 2;               // to ground when pressed
const int BLOCKED = 4;              // to ground while something is in the way
const int SHUT = 10;                // degrees: stay clear of the end stops
const int WIDE = 100;
const unsigned long STAY_OPEN = 5000;

Servo lid;
int angle = SHUT;                   // where the arm is told to be
int goal = SHUT;                    // where it should end up
unsigned long moved = 0, opened = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(BLOCKED, INPUT_PULLUP);
  lid.write(SHUT);                  // before attach: no jump at the start
  lid.attach(9);
}

void loop() {
  unsigned long now = millis();
  bool blocked = digitalRead(BLOCKED) == LOW;

  if (digitalRead(BUTTON) == LOW || (blocked && angle > goal)) {
    goal = WIDE;                    // asked to, or something is in the way
  }
  if (angle < WIDE || blocked) {
    opened = now;                   // five seconds, counted from the last reason
  } else if (now - opened >= STAY_OPEN) {
    goal = SHUT;
  }
  if (angle != goal && now - moved >= 15) {
    moved = now;
    angle += goal > angle ? 1 : -1; // one degree every 15 ms
    lid.write(angle);
  }
}
`
export default project({
  id: 'servo-mechanism',
  objective: 'A lid that opens smoothly at the press of a button, waits, closes by itself, and opens again when something is in the way.',
  requirements: ['It opens and closes in about 1.5 s, without a jerk.', 'It stays open for 5 s, then closes.', 'Anything in the light barrier while it closes makes it open again within 50 ms.', 'It does not jump when the power comes on.'],
  diagram: { label: 'A button and a light barrier feed a program that moves a goal angle slowly. The servo has its own supply.', nodes: { button: ['Button', 0, 0, 'machines'], barrier: ['Light barrier', 0, 1, 'matter'], plan: ['Goal and speed', 1, 0, 'code'], servo: ['Servo', 2, 0, 'machines'], lid: ['Lid', 2, 1, 'machines'], supply: ['5 V, 2 A supply', 1, 1, 'matter'] }, links: ['button>plan: open', 'barrier>plan: blocked', 'plan>servo: pulses', 'supply>servo: strong current', 'servo>lid: turns'] },
  blocks: [
    block('button', 'Button', 'Asks for the lid to open.', 'Pressing again while it is closing opens it again.'), block('barrier', 'Light barrier', 'Sees a hand or a cup.', 'A module with an open-collector output pulls the pin low while the beam is broken.'), block('plan', 'Goal and speed', 'Moves in small steps.', 'The program keeps two angles: where the arm is, and where it should be. Every 15 ms it goes one degree closer.'),
    block('servo', 'Servo', 'Holds the angle it is told.', 'A pulse every 20 ms says where. A sensor and a controller inside do the rest.'), block('lid', 'Lid', 'The load.', 'The closer the hinge, the more torque it takes.'), block('supply', 'Supply', 'Feeds the servo.', 'A servo that starts or pushes may take close to an ampere. From the board’s 5 V pin that makes the processor restart.'),
  ],
  parts: [board5v, part('Small servo with arm', 1, 'About 1.5 to 2 kg·cm is enough for a light lid.', 'servo-motor'), part('Supply 5 V, 2 A', 1, 'Only for the servo.', 'bench-supply'), part('Capacitor 470 µF, 10 V', 1, 'Across the supply of the servo. Mind plus and minus.', 'capacitor'), part('Light barrier module', 1, 'With a digital output. A button serves for the first test.', 'proximity-sensor'), part('Push button', 1, '', 'mechanical-switch'), breadboard],
  circuit: ['The servo gets power from its own supply. Its signal wire goes to pin 9.', 'The grounds of supply, servo and board are joined. Without that, the pulses mean nothing.', 'The capacitor sits close to the servo.'],
  sums: [sum('Torque for a lid of 100 g, centre 8 cm from the hinge', '0.1 kg × 8 cm', '0.8 kg·cm, so 1.5 leaves a margin of almost two'), sum('Time to open', '(100 − 10) × 15 ms', '1.35 s'), sum('Pulse for 100°, on an Arduino', '544 µs + 100 ÷ 180 × 1,856 µs', '1,575 µs')],
  pins: [pin('9', 'Servo, signal', 'Often orange or yellow'), pin('2', 'Button to GND', 'Input with pull-up'), pin('4', 'Light barrier, output', 'Low means blocked'), pin('GND', 'Everything', 'Including the servo’s supply')],
  architecture: ['The rules set only the goal. One place moves the arm towards it. So a new rule can never cause a jerk.', 'There is no list of states here: the angle and the goal already say everything. Compare with the alarm project, and ask yourself when each way is clearer.', 'Time for waiting and time for moving are separate variables.'],
  code: [source('servo-mechanism.ino', code, [['SHUT = 10', 'Not 0 and not 180. Many servos hum against their end stop there, and get hot.'], ['lid.write(SHUT)', 'The library sends this angle in its very first pulse. Without this line, the arm jumps to 90 degrees.'], ['blocked && angle', 'While closing, an obstacle counts like a press on the button.'], ['goal > angle ?', 'One small step, and only when it is time. Change 15 to change the speed.']])],
  checked: compiledUno,
  assembly: ['Upload the program first, with the servo connected but without its arm. It now stands at 10 degrees.', 'Fit the arm in the position for “shut”, then the lid.', ...uploading.slice(1, 2), 'Switch on the servo’s supply before or together with the board.'],
  tests: [test('Press the button.', 'Smooth opening, five seconds of rest, smooth closing.'), test('Put a pencil into the barrier while it closes.', 'It turns round at once.'), test('Hold the lid for a second while it moves.', 'It pushes, but does not break your finger. If it does more than push, use a weaker servo.'), test('Switch the power off and on with the lid shut.', 'No jump.')],
  debugging: [bug('The board restarts when the servo moves', 'The supply sags. Separate supply, common ground, capacitor.'), bug('It trembles at rest', 'Poor ground, or a long signal wire beside the supply wire.'), bug('It hums when shut', 'The lid touches before the angle is reached. Raise SHUT by a few degrees.')],
  security: ['A mechanism that moves by itself can trap fingers. Limit the force first, by choosing a weak servo, and only then rely on sensors. A sensor can fail.', 'Decide what an unpowered lid should do. A servo without power lets go.', 'If the command comes over a network one day, the light barrier must stay in this program, and not in the app.'],
  improvements: ['Speed up gently at the start and slow down at the end.', 'Measure the current of the servo, and open again when it rises.', 'Detach the servo once the lid is shut. It then uses almost no power and makes no noise.'],
  safety: 'Keep fingers away from the hinge during the first tests, and use a servo that you can stop with one finger.',
  bench: { lab: 'microcontroller', config: { board: uno({ BTN1: ['button', 340, 330], BTN2: ['button', 340, 260], SV1: ['servo', 360, 140] }, 'UNO1.d2 BTN1.a', 'BTN1.b UNO1.gnd2', 'UNO1.d4 BTN2.a', 'BTN2.b UNO1.gnd2', 'SV1.sig UNO1.d9', 'SV1.vcc UNO1.5v', 'SV1.gnd UNO1.gnd2'), code } },
  virtual: 'A second button stands for the light barrier. The lab has no lid, no force and no sagging supply.',
  references: [cite('atmega328', 'The timers that make the pulses.')],
})
