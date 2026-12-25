import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno, uploading } from './write'

const code = `const int BUTTON = 2;    // to ground when pressed
const int DOOR = 3;      // to ground while the door is closed
const int BUZZER = 8;
const int LAMP = 13;

const int OFF = 0;       // the four states
const int LEAVING = 1;
const int WATCHING = 2;
const int ALARM = 3;
int state = OFF;
unsigned long entered = 0;   // when this state began
int lastButton = HIGH;

void enter(int next) {
  state = next;
  entered = millis();
  noTone(BUZZER);            // every state begins silent
  digitalWrite(LAMP, next == WATCHING ? HIGH : LOW);
}

bool pressed() {
  int now = digitalRead(BUTTON);
  bool edge = (now == LOW && lastButton == HIGH);
  lastButton = now;
  return edge;
}

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(DOOR, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(LAMP, OUTPUT);
  enter(OFF);
}

void loop() {
  unsigned long here = millis() - entered;
  bool open = digitalRead(DOOR) == HIGH;   // a cut wire also means open

  if (pressed()) {
    enter(state == OFF ? LEAVING : OFF);
  } else if (state == LEAVING) {
    digitalWrite(LAMP, (here / 250) % 2 ? HIGH : LOW);
    if (here >= 10000 && !open) enter(WATCHING);
  } else if (state == WATCHING) {
    if (open) enter(ALARM);
  } else if (state == ALARM) {
    tone(BUZZER, (here / 300) % 2 ? 880 : 1320);
    if (here >= 60000) enter(WATCHING);    // silent only if the door is shut
  }
  delay(20);                               // also calms the button
}
`
export default project({
  id: 'buzzer-alarm',
  objective: 'A door alarm that gives you ten seconds to leave, then watches the door, and sounds when it opens. Even when someone cuts the wire.',
  requirements: ['One button arms and disarms.', 'After arming there are ten seconds to leave. It will not arm while the door is open.', 'An opened door sounds within 0.1 s. So does a cut wire.', 'It falls silent after one minute if the door is shut again, and keeps watching.'],
  diagram: { label: 'A button and a door contact feed a state machine, which drives a buzzer and a lamp.', nodes: { button: ['Button', 0, 0, 'machines'], door: ['Door contact', 0, 1, 'matter'], states: ['State machine', 1, 0, 'code'], clock: ['Time in state', 1, 1, 'code'], buzzer: ['Buzzer', 2, 0, 'machines'], lamp: ['Lamp', 2, 1, 'machines'] }, links: ['button>states: arm or disarm', 'door>states: open or closed', 'clock>states: 10 s, 60 s', 'states>buzzer: sound', 'states>lamp: state'] },
  blocks: [
    block('button', 'Button', 'Arms and disarms.', 'In a real alarm this would be a code or a key.'), block('door', 'Door contact', 'Closed while the door is shut.', 'A magnet on the door closes a tiny glass switch on the frame. A shut door is a closed loop, so a cut wire looks like an open door.'),
    block('states', 'State machine', 'Decides what each event means now.', 'The same open door means nothing when the alarm is off, and everything while it is watching.'), block('clock', 'Time in state', 'Knows how long this state has lasted.', 'One variable, set in one place, whenever a state begins.'), block('buzzer', 'Buzzer', 'Changes between two tones.', 'A passive one. An active buzzer has its own tone and needs only a high pin.'), block('lamp', 'Lamp', 'Tells you the state.', 'Blinks while you leave, stays on while it watches.'),
  ],
  parts: [board5v, part('Reed contact with magnet', 1, 'Sold as a door sensor. For the first test any switch will do.', 'mechanical-switch'), part('Push button', 1, '', 'mechanical-switch'), part('Passive buzzer', 1, 'Piezo type. It takes only a few milliamps.'), part('LED and resistor 330 Ω', 1, 'The lamp.', 'led'), breadboard],
  circuit: ['Button and door contact each join their pin to ground. Both pins use the pull-up inside the chip.', 'The buzzer lies between pin 8 and ground. A loud one needs a transistor.', 'Pin 13 feeds the LED through 330 ohms.'],
  sums: [sum('Slowest reaction', 'one turn of the loop', '20 ms and a little'), sum('Current through the door loop', '5 V ÷ 20 kΩ at most', '0.25 mA, all the time while the door is shut. A battery version would use a larger resistor.')],
  pins: [pin('2', 'Button to GND', 'Input with pull-up'), pin('3', 'Door contact to GND', 'Input with pull-up'), pin('8', 'Buzzer', 'Tone output'), pin('13', '330 Ω, then LED', 'Output')],
  architecture: ['Four states, and one variable that says which one we are in. Every other question follows from it.', 'All changes go through `enter()`. It stops the sound, sets the lamp and notes the time, so that none of it can be forgotten.', 'Draw the states as circles and the events as arrows before you write a line. If an arrow is missing on paper, it is missing in the program.'],
  code: [source('buzzer-alarm.ino', code, [['void enter(', 'The only door between states. What must happen at every change stands here once.'], ['bool open =', 'The contact is closed while all is well. An open contact, a cut wire and a loose plug all raise the alarm.'], ['here >= 10000', 'If the door is still open after ten seconds, it keeps waiting and does not cry wolf.'], ['tone(BUZZER, ', 'tone() returns at once. The sound goes on while the loop keeps watching the button.'], ['here >= 60000', 'Back to watching. If the door still stands open, the alarm sounds again.']])],
  checked: compiledUno,
  assembly: ['Fix the magnet to the door and the contact to the frame, no more than about a centimetre apart.', ...uploading],
  tests: [test('Arm it, leave the door shut, and wait ten seconds.', 'The lamp blinks, then stays on.'), test('Open the door.', 'Two tones, at once.'), test('Close the door while it sounds.', 'It goes on. Closing a door must not silence an alarm.'), test('Arm it again, and pull out one wire of the contact.', 'It sounds.'), test('Arm it with the door open.', 'It keeps blinking until the door is shut.')],
  debugging: [bug('It keeps blinking although the door is shut', 'The contact is of the other kind, open while the magnet is near. Read it with the serial monitor.'), bug('One press arms and disarms at once', 'The bounce lasts longer than 20 ms. Use the filter from the project before.'), bug('The buzzer only clicks', 'It is an active one. Use digitalWrite in place of tone.')],
  security: ['Choosing the closed loop means that cutting the wire triggers the alarm. This is a small example of “fail secure”.', 'Someone who joins the two wires near the board makes the door look shut for ever. Professional systems put a resistor at the far end, and check that they measure exactly its value.', 'Anyone who can reach the button can switch it off. Hide it, or ask for a code, and limit the number of tries.'],
  improvements: ['A delay before the sound, so that you can enter and disarm.', 'A resistor of 4.7 kΩ in the door contact, read by an analog pin. Then you can tell shut, open, cut and shorted apart.', 'Send a message over Wi-Fi. The project “Basic IoT device” is the next step.'],
  bench: { lab: 'microcontroller', config: { board: uno({ BTN1: ['button', 340, 330], SW1: ['switch', 340, 270, { on: true }], BZ1: ['buzzer', 340, 190], R1: ['resistor', 340, 80, { ohms: 330 }], LED1: ['led', 500, 120, { colour: 'red' }, 1] }, 'UNO1.d2 BTN1.a', 'BTN1.b UNO1.gnd2', 'UNO1.d3 SW1.a', 'SW1.b UNO1.gnd2', 'UNO1.d8 BZ1.a', 'BZ1.b UNO1.gnd2', 'UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2'), code } },
  virtual: 'A switch stands for the door contact. Bounce and cable faults are not simulated, but you can remove a wire.',
  references: [cite('atmega328', 'Pull-up resistors of the inputs.')],
})
