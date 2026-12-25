import { block, bug, cite, part, pin, project, source, sum, test } from './write'

const code = `// First program for a new board. It uses no sensor library on purpose:
// it answers one question at a time.
#include <Wire.h>

const int LED = 3;
const int SDA_PIN = 4;
const int SCL_PIN = 5;
const int SUPPLY = 0;                 // half of 3.3 V, from two 100k resistors

bool answers(uint8_t address) {
  Wire.beginTransmission(address);
  return Wire.endTransmission() == 0;
}

void say(const char *name, bool ok) {
  Serial.printf("%-22s %s\\n", name, ok ? "PASS" : "FAIL");
}

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
  delay(1500);                        // time to open the monitor
  Serial.println("\\nBoard test 1.0");

  int millivolts = analogReadMilliVolts(SUPPLY) * 2;
  Serial.printf("Supply reads %d mV\\n", millivolts);
  say("Supply 3.3 V +-5%", millivolts > 3135 && millivolts < 3465);

  pinMode(SDA_PIN, INPUT);            // no pull-up from us: is the resistor there?
  pinMode(SCL_PIN, INPUT);
  delay(2);
  say("I2C lines rest high", digitalRead(SDA_PIN) && digitalRead(SCL_PIN));

  Wire.begin(SDA_PIN, SCL_PIN);
  bool sensor = answers(0x76) || answers(0x77);
  say("Sensor answers", sensor);
  uint8_t id = 0;
  if (sensor) {
    uint8_t at = answers(0x76) ? 0x76 : 0x77;
    Wire.beginTransmission(at);
    Wire.write(0xD0);                 // the register that holds the chip's name
    Wire.endTransmission(false);
    if (Wire.requestFrom(at, (uint8_t)1) == 1) id = Wire.read();
  }
  Serial.printf("Chip id 0x%02X\\n", id);
  say("It is a BME280", id == 0x60);
}

void loop() {
  digitalWrite(LED, (millis() / 500) % 2);  // alive
}
`
export default project({
  id: 'sensor-pcb',
  objective: 'Design a small sensor board of your own, have it made, assemble it, and bring it to life step by step.',
  requirements: ['50 by 30 mm, two layers, all parts on one side.', 'Power from USB-C. The board accepts 5 V and makes 3.3 V for up to 500 mA.', 'The sensor sits at the far end, thermally separated, and reads within 1 °C of the air.', 'Every supply and every bus has a test point.', 'The design passes the electrical and the design rule check without errors.'],
  diagram: { label: 'USB-C feeds protection and a regulator. A radio module with a microcontroller talks to a sensor over I²C and shows its state with an LED.', nodes: { usb: ['USB-C socket', 0, 0, 'connection'], guard: ['Fuse and ESD diodes', 1, 0, 'matter'], ldo: ['3.3 V regulator', 2, 0, 'matter'], module: ['ESP32-C3 module', 2, 1, 'code'], sensor: ['BME280', 3, 1, 'matter'], buttons: ['Boot and reset', 1, 1, 'machines'], points: ['Test points', 3, 0, 'machines'] }, links: ['usb>guard: 5 V', 'guard>ldo', 'ldo>module: 3.3 V', 'module<>sensor: I²C', 'buttons>module', 'ldo>points', 'usb<>module: data'] },
  blocks: [
    block('usb', 'USB-C socket', 'Brings power and data.', 'Two resistors of 5.1 kΩ from CC1 and CC2 to ground tell the charger that we are a device. Without them many chargers give nothing.'), block('guard', 'Fuse and ESD diodes', 'Stand at the door.', 'A resettable fuse of 500 mA, and a small array of diodes right beside the socket.'), block('ldo', '3.3 V regulator', 'Makes the supply.', 'A linear one is fine: the module takes little on average. It needs the capacitors its datasheet asks for.'),
    block('module', 'ESP32-C3 module', 'Computer, radio and antenna, already certified.', 'Using a module saves you the hardest part of the board: the antenna.'), block('sensor', 'BME280', 'The reason for the board.', 'On a narrow tongue between two slots, so that the heat of the module does not reach it.'), block('buttons', 'Boot and reset', 'Bring the chip into its loader.', 'Needed only if USB alone does not do it. Leave room for them anyway.'), block('points', 'Test points', 'Bare pads with names.', 'For 5 V, 3.3 V, ground, SDA and SCL. You will thank yourself.'),
  ],
  parts: [
    part('ESP32-C3 module with antenna', 1, 'For example ESP32-C3-MINI-1 or WROOM-02. Take its symbol and footprint from the maker.', 'esp32-family', cite('esp32c3', 'The chip inside the module.')), part('BME280', 1, 'In its small metal case.', 'humidity-sensor', cite('bme280', 'Layout advice and address pin.')), part('Regulator 3.3 V, 500 mA, low dropout', 1, 'With 5 V in, (5 − 3.3) V × 0.3 A gives 0.5 W. Choose the package for that.', 'voltage-regulator'),
    part('USB-C socket, 16 pins', 1, 'USB 2.0 type.', 'usb-interface', cite('usbC', 'Configuration resistors.')), part('Resettable fuse 500 mA', 1, ''), part('ESD diode array for USB', 1, 'Low capacitance.'), part('Resistors 0603', 10, '2 × 5.1 kΩ, 2 × 4.7 kΩ, 3 × 10 kΩ, 2 × 100 kΩ, 1 × 1 kΩ.', 'resistor'), part('Capacitors 0603 and 0805', 9, '100 nF beside each supply pin and at the test divider, 1 µF at EN, 10 µF at the regulator and at the module.', 'capacitor'), part('LED 0603', 1, '', 'led'), part('Bare boards', 5, 'Usually the smallest order.'),
  ],
  circuit: ['Copy the reference circuits from the datasheets of the module, the regulator and the sensor. That is not cheating. It is what they are for.', 'The strapping pins of the module need the levels its datasheet asks for. Check each one, and give it a 10 kΩ resistor where needed.', '4.7 kΩ from SDA and from SCL to 3.3 V.', 'Two resistors of 100 kΩ, with 100 nF from their middle to ground, bring half of the 3.3 V to an analog pin, so that the board can test itself.'],
  sums: [sum('Heat in the regulator while sending', '(5 V − 3.3 V) × 0.3 A', '0.51 W for short moments'), sum('Average, with the radio mostly idle', '1.7 V × 0.05 A', '85 mW'), sum('Width of the 5 V trace for 0.5 A', 'see “Size a circuit board trace”', '0.3 mm would do. Take 0.5 mm, because there is room'), sum('Current into the test divider', '3.3 V ÷ 200 kΩ', '17 µA')],
  pins: [pin('GPIO 3', 'LED, 1 kΩ', ''), pin('GPIO 4', 'SDA', 'With 4.7 kΩ to 3.3 V'), pin('GPIO 5', 'SCL', 'With 4.7 kΩ to 3.3 V'), pin('GPIO 0', 'Middle of 2 × 100 kΩ', 'Self-test of the supply'), pin('GPIO 18, 19', 'USB D−, D+', 'Fixed inside the chip'), pin('EN', '10 kΩ to 3.3 V, 1 µF to ground, reset button', 'Starts the chip a moment after the supply'), pin('GPIO 2, 8', '10 kΩ each to 3.3 V', 'Must be high at the start'), pin('GPIO 9', 'Boot button', 'Low at the start means: wait for a new program')],
  architecture: ['The first program is a test program. It asks: is the supply right, do the bus lines rest high, does the sensor answer, is it the right one?', 'It uses nothing but the bus. If a library fails, you do not know whether the library or the board is wrong.', 'Keep it. It becomes the last station of your small factory.'],
  code: [source('board-test.ino', code, [['Supply 3.3 V', 'A board that measures itself finds a bad joint in seconds.'], ['is the resistor there', 'With the pins as plain inputs, only the resistors on the board can hold the lines high.'], ['0xD0', 'From the datasheet: this register always contains 0x60 in a BME280.'], ['id == 0x60', 'A similar chip without humidity has another number. This line finds the wrong delivery.']])],
  checked: 'The test program was compiled for an ESP32-C3 with all warnings on, using version 4.0 of the Arduino core. The board described here is a plan. It was not laid out, ordered or built, so treat values and pins as a design to review, not as a finished product.',
  assembly: ['Draw the schematic in KiCad. Run the electrical rules check until it is clean.', 'Give every part a footprint, and compare each with the drawing in its datasheet. Print the board at 1:1 on paper, and lay the parts on it.', 'Place in this order: socket at the edge, module with its antenna over the other edge with no copper beneath it, sensor on its tongue, regulator near the socket, capacitors at their pins.', 'Route supply and USB first, then the bus, then the rest. Fill both layers with ground, and join them with many vias.', 'Run the design rules check with the limits of your manufacturer. Export Gerber and drill files, and look at them in a viewer.', 'Order five boards and a stencil. Print the paste, place the parts under a magnifier, and heat them in a small oven or with hot air.', 'Inspect with a magnifier. Look for bridges at the USB socket.'],
  tests: [test('Before any power: measure the resistance between 5 V and ground, and 3.3 V and ground.', 'More than a few hundred ohms, and rising. Near zero means a short circuit: do not switch on.'), test('Supply 5 V from a bench supply with a limit of 100 mA.', 'A few tens of milliamps. The regulator gives 3.3 V.'), test('Connect USB, set “USB CDC On Boot” to “Enabled” in the board menu, and upload the test program.', 'All lines say PASS.'), test('Compare the temperature with a trusted thermometer after 30 minutes.', 'Within 1 °C. If it is warmer, the slots are too short.'), test('Touch the case of the USB plug after walking over a carpet.', 'Nothing happens. The diodes did their work.')],
  debugging: [bug('No device appears on USB', 'Check the 5.1 kΩ resistors, then D+ and D− for a swap or a bridge. Hold the boot button while connecting.'), bug('It uploads, but the monitor stays empty', '“USB CDC On Boot” is off. The text then goes to the UART pins, and not to USB.'), bug('It draws hundreds of milliamps at once', 'A short circuit. Feed 1 V with a limit of 100 mA, and feel or look for the warm spot.'), bug('The sensor does not answer', 'Measure SDA and SCL: both must rest at 3.3 V. Then look at the address pin and the soldering under the sensor.'), bug('The radio is weak', 'Copper or a battery near the antenna. The module’s datasheet shows the zone that must stay free.')],
  security: ['Test points are doors. On the finished product, remove their names, or lock what lies behind them.', 'The chip offers secure boot and flash encryption. Switch them on only when the design is final, because they cannot be undone.', 'Anyone who makes the boards has your files. Do not print secrets on the board, and program keys yourself.'],
  improvements: ['A second version. Everybody needs one. Keep a list of what you want to change, from the first day.', 'A charger and a lithium cell.', 'A panel of several boards, with a test adapter that has spring pins.'],
  safety: 'Solder in fresh air, and do not touch your face. Wash your hands afterwards. Hot air and ovens burn: do not use the kitchen oven for food again.',
  references: [cite('kicad', 'The workflow from schematic to fabrication files.'), cite('esp32c3', 'Strapping pins, USB pins and supply.'), cite('bme280', 'Register 0xD0 and layout advice.'), cite('usbC', 'The two resistors on the configuration wires.'), cite('esdLayout', 'Where the protection diodes belong.')],
})
