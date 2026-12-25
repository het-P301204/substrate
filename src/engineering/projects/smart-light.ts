import { block, bug, cite, compiledEsp, esp32, part, pin, project, secrets, source, sum, test } from './write'

const code = `#include <PubSubClient.h>
#include <WiFi.h>
#include "secrets.h"

const int STRIP = 25;                // gate of the MOSFET
const int BUTTON = 27;               // to ground when pressed
const char *COMMAND = "home/desk/light/set";
const char *STATE = "home/desk/light/state";

WiFiClient network;
PubSubClient mqtt(network);
int goal = 0;                        // 0 to 100 percent
int lastLevel = 60;                  // what "on" means
float now = 0;                       // follows the goal slowly
unsigned long stepped = 0, tried = 0, changed = 0;
int seen = HIGH, stable = HIGH;

// Percent as the eye sees it, to the share of time that gives it.
int toDuty(float percent) {
  float x = percent / 100;
  return (int)(x * x * 255 + 0.5f);
}

void setGoal(int percent) {
  goal = constrain(percent, 0, 100);
  if (goal > 0) lastLevel = goal;
  char text[4];
  snprintf(text, sizeof text, "%d", goal);
  if (mqtt.connected()) mqtt.publish(STATE, text, true);
}

void onMessage(char *, byte *data, unsigned int length) {
  if (length < 1 || length > 3) return;
  int value = 0;
  for (unsigned int i = 0; i < length; i++) {
    if (data[i] < '0' || data[i] > '9') return;
    value = value * 10 + (data[i] - '0');
  }
  if (value <= 100) setGoal(value);
}

void readButton() {
  int level = digitalRead(BUTTON);
  if (level != seen) { seen = level; changed = millis(); }
  if (level != stable && millis() - changed >= 25) {
    stable = level;
    if (stable == LOW) setGoal(goal > 0 ? 0 : lastLevel);
  }
}

void fade() {
  if (millis() - stepped < 10) return;
  stepped = millis();
  if (now < goal) now = min(now + 1.0f, (float)goal);
  if (now > goal) now = max(now - 1.0f, (float)goal);
  analogWrite(STRIP, toDuty(now));
}

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  analogWrite(STRIP, 0);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  mqtt.setServer("192.168.1.20", 1883);
  mqtt.setCallback(onMessage);
  mqtt.setSocketTimeout(1);
  network.setConnectionTimeout(300);    // milliseconds: a missing broker must not block the button
}

void loop() {
  readButton();                      // works with or without a network
  fade();
  if (WiFi.isConnected() && !mqtt.connected() && millis() - tried >= 10000) {
    tried = millis();
    if (mqtt.connect("desk-light")) {
      mqtt.subscribe(COMMAND);
      setGoal(goal);                 // say what is true
    }
  }
  mqtt.loop();
}
`
export default project({
  id: 'smart-light',
  objective: 'Dim a 12 V LED strip smoothly from the network, and always from a button on the wall, even when the network is down.',
  requirements: ['The button works within 50 ms, also without Wi-Fi. Only while it looks for a missing broker may it take a third of a second.', 'Every change takes about a second and shows no steps.', 'The state that others see is always the real one.', 'At full brightness the transistor stays below 60 °C.', 'While the ESP32 starts, the strip stays dark.'],
  diagram: { label: 'A button and messages from a broker set a goal. The program fades towards it, and a MOSFET switches the 12 V strip with pulses.', nodes: { button: ['Wall button', 0, 0, 'machines'], broker: ['MQTT broker', 0, 1, 'connection'], goal: ['Goal, 0 to 100', 1, 0, 'code'], fade: ['Fade and curve', 2, 0, 'code'], mosfet: ['MOSFET', 2, 1, 'matter'], strip: ['12 V LED strip', 3, 1, 'machines'], supply: ['12 V supply', 3, 0, 'matter'] }, links: ['button>goal: on or off', 'broker<>goal: set, state', 'goal>fade', 'fade>mosfet: PWM 3.3 V', 'supply>strip: 12 V', 'strip>mosfet: 1 A'] },
  blocks: [
    block('button', 'Wall button', 'The way that always works.', 'It talks to the program directly. A lamp that needs the internet to go off is a bad lamp.'), block('broker', 'MQTT broker', 'Brings wishes, and carries the state.', 'The state is kept there, so an app that opens later sees it at once.'), block('goal', 'Goal', 'One number, whoever set it.', 'Button and network both call the same function.'), block('fade', 'Fade and curve', 'Moves one percent every 10 ms, and bends it for the eye.', 'Without the curve, the lower half of the range would do almost everything.'),
    block('mosfet', 'MOSFET', 'Switches the current between strip and ground.', 'N-type, on the low side. Its gate gets 3.3 volts, so it must be a type made for that.'), block('strip', '12 V LED strip', 'Groups of three LEDs with a resistor.', 'About 5 to 10 watts for each metre, depending on the type. Read its label.'), block('supply', '12 V supply', 'Feeds strip and board.', 'With some reserve: 24 W for a strip of 12 W.'),
  ],
  parts: [
    esp32, part('N-type MOSFET for 3.3 V gates', 1, 'Its datasheet must state the on-resistance at 2.5 V or 3.3 V. Below 50 mΩ, 30 V, a few amperes.', 'mosfet'), part('Resistor 100 Ω', 1, 'Between pin and gate.', 'resistor'), part('Resistor 10 kΩ', 1, 'From gate to ground.', 'resistor'), part('12 V LED strip, 1 A', 1, 'One colour.'), part('12 V supply, 2 A', 1, 'A finished one with a plug and approval marks.'), part('Converter 12 V to 5 V', 1, 'For the board.', 'voltage-regulator'), part('Capacitor 470 µF, 25 V', 1, 'Across the 12 V.', 'capacitor'), part('Fuse 2 A', 1, 'In the 12 V line.'), part('Push button', 1, '', 'mechanical-switch'),
  ],
  circuit: ['Strip plus goes to 12 V, strip minus to the drain of the MOSFET, source to ground.', 'Pin 25 reaches the gate through 100 ohms. The 10 kΩ from gate to ground keep the strip dark while the chip starts and its pins still float.', 'The converter makes 5 V for the board. All grounds are joined.', 'The strip has no coil, so a flyback diode is not needed. For a motor it would be.'],
  sums: [sum('Heat in the MOSFET', '(1 A)² × 0.05 Ω', '0.05 W, hardly noticeable'), sum('Current into the gate at the start', '3.3 V ÷ 100 Ω', '33 mA for less than a microsecond'), sum('Half brightness for the eye', '0.5² × 255', '64 of 255'), sum('Full fade', '100 steps × 10 ms', '1 s')],
  pins: [pin('25', '100 Ω, then gate', 'PWM'), pin('27', 'Button to GND', 'Input with pull-up'), pin('5V (VIN)', 'Converter output', 'Never 12 V'), pin('GND', 'Supply, MOSFET source, button', 'One common ground')],
  architecture: ['Two sources of wishes, one goal. The one who came last wins, and everybody is told.', 'The fade runs in the loop in tiny steps. Nothing waits, so the button never feels slow.', 'Text from the network is read digit by digit. Anything that is not a number from 0 to 100 is ignored.'],
  code: [source('smart-light.ino', code, [['float x = percent', 'The square again: simple, and close to what the eye does.'], ['goal = constrain', 'Whatever comes in, the goal stays between 0 and 100.'], ['publish(STATE', 'true at the end means: keep it. A new listener gets it at once.'], ["data[i] < '0'", 'No library that guesses. A letter anywhere, and the whole message is dropped.'], ['analogWrite(STRIP, 0)', 'Dark, before anything else happens.'], ['readButton();  ', 'First in the loop, and independent of the network.']]), secrets],
  checked: compiledEsp,
  assembly: ['Test the program first with an LED and 330 Ω on pin 25.', 'Build the power part without the board. Join the gate to ground, then to 3.3 V: dark, then bright.', 'Set the converter to 5.0 V before you connect the board.', 'Connect everything, and touch the MOSFET after ten minutes at full brightness.'],
  tests: [test('Press the button.', 'A smooth fade in one second.'), test('Switch the router off, and press the button.', 'Works as before.'), test('Send 30, then “abc”, then 999.', '30 is accepted. The other two change nothing.'), test('Restart the board while you watch the strip.', 'No flash.')],
  debugging: [bug('The strip never gets fully dark', 'A wrong MOSFET, or the 10 kΩ are missing.'), bug('Dim even at 100%, and the MOSFET gets hot', 'It needs more gate voltage than 3.3 V. This is the most common mistake here.'), bug('Flicker at low brightness', 'Eight bits are coarse near zero. Use the LEDC unit with 12 bits.'), bug('It stops for a moment now and then', 'The attempt to reach the broker blocks. Give the network a task of its own.')],
  security: ['Whoever may write to the topic controls the light. Give each device its own user at the broker, and rights only for its own topics.', 'Local control is also a security feature: an attack on the network cannot keep you in the dark.', 'Limit how fast the lamp can change, so that nobody can make it strobe. Flashing light can trigger seizures.'],
  improvements: ['Dim by holding the button.', 'Follow a schedule, with warm light in the evening.', 'Use the LEDC unit with 12 bits and fading in hardware.'],
  safety: 'Work on the 12 V side only. The mains supply is a finished, closed device with approval marks, and stays closed. Strips get warm: fix them to metal, not to paper or cloth.',
  references: [cite('gateDrive', 'Why the gate needs a short, strong current.'), cite('idfLedc', 'The PWM unit, its resolution and fading.'), cite('esp32', 'Pins and their state at the start.')],
})
