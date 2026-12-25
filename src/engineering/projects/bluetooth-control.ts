import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, source, sum, test } from './write'

const code = `#include <BLE.h>

// Made for this project. Create your own with any UUID generator.
const BLEUUID LAMP_SERVICE("6f0c1a50-3b6e-4c8e-9a54-2f1f0a6b7c01");
const BLEUUID LAMP_SWITCH("6f0c1a51-3b6e-4c8e-9a54-2f1f0a6b7c01");
const int LAMP = 25;

BLECharacteristic lampSwitch;

void setLamp(bool on) {
  digitalWrite(LAMP, on ? HIGH : LOW);
  uint8_t value = on ? 1 : 0;
  lampSwitch.setValue(&value, 1);
  lampSwitch.notify();               // tell the phone what is true now
}

void onWish(BLECharacteristic &c, const BLEConnInfo &) {
  size_t length = 0;
  const uint8_t *data = c.getValue(&length);
  if (length == 1 && data[0] <= 1) setLamp(data[0] == 1);
  else setLamp(digitalRead(LAMP));   // nonsense: show the true state again
}

void showNumber(const BLEConnInfo &, uint32_t number) {
  Serial.printf("Enter this number on the phone: %06u\\n", (unsigned)number);
}

void setup() {
  Serial.begin(115200);
  pinMode(LAMP, OUTPUT);
  if (!BLE.begin("Workshop lamp")) {
    Serial.println("Bluetooth does not start.");
    return;
  }

  BLESecurity security = BLE.getSecurity();
  security.setIOCapability(BLEIOCapability::DisplayOnly);
  security.setPassKey(false);        // a new random number for each pairing
  security.regenPassKeyOnConnect(true); // the same for chips with another Bluetooth stack
  security.setAuthenticationMode(true, true, true);
  security.onPassKeyDisplay(showNumber);

  BLEServer server = BLE.createServer();
  server.advertiseOnDisconnect(true);   // be visible again
  BLEService service = server.createService(LAMP_SERVICE);
  lampSwitch = service.createCharacteristic(
      LAMP_SWITCH, BLEProperty::Read | BLEProperty::Write | BLEProperty::Notify,
      BLEPermission::ReadWriteAuthenticated);
  lampSwitch.onWrite(onWish);
  setLamp(false);
  server.start();

  BLEAdvertising advertising = BLE.getAdvertising();
  advertising.addServiceUUID(LAMP_SERVICE);
  advertising.start();
}

void loop() {
  delay(1000);                       // the radio stack does the work
}
`
export default project({
  id: 'bluetooth-control',
  objective: 'Switch a lamp from your phone over Bluetooth Low Energy, without any network, and without letting any passer-by do the same.',
  requirements: ['A phone within 5 m switches the lamp in under half a second.', 'A phone that has not entered the number can see the device, but not switch it.', 'After the phone has left, the device can be found again.', 'The phone always shows the true state.'],
  diagram: { label: 'A phone pairs with an ESP32 over Bluetooth, writes one byte, and the ESP32 switches an LED through a transistor.', nodes: { phone: ['Phone', 0, 0, 'machines'], pairing: ['Pairing', 1, 0, 'connection'], characteristic: ['Lamp switch, 1 byte', 2, 0, 'code'], check: ['Check the byte', 2, 1, 'code'], lamp: ['Transistor and lamp', 1, 1, 'matter'] }, links: ['phone<>pairing: six digits', 'pairing<>characteristic: encrypted', 'characteristic>check: 0 or 1', 'check>lamp', 'lamp>phone: true state'] },
  blocks: [
    block('phone', 'Phone', 'Sends the wish.', 'A free app for exploring Bluetooth devices is enough. You need no app of your own.'), block('pairing', 'Pairing', 'Turns a stranger into a friend.', 'Both sides prove that they know the six digits, and agree on keys. Afterwards everything is encrypted.'),
    block('characteristic', 'Lamp switch', 'One byte that can be read, written and announced.', 'In Bluetooth Low Energy a device is a list of such values, grouped into services.'), block('check', 'Check the byte', 'Accepts 0 and 1, and nothing else.', 'Length first, then value.'), block('lamp', 'Transistor and lamp', 'Does it.', 'An LED for the first test. A relay module or a MOSFET later.'),
  ],
  parts: [esp32, part('LED with 330 Ω', 1, 'The lamp for testing.', 'led'), breadboard, part('Phone with a Bluetooth explorer app', 1, 'For example nRF Connect or LightBlue.')],
  circuit: ['Pin 25 feeds the LED through 330 ohms. Everything else happens in the air.', 'For a real lamp use low voltage and a transistor. Leave mains voltage to finished, tested devices.'],
  sums: [sum('Current of the LED', '(3.3 V − 1.9 V) ÷ 330 Ω', '4.2 mA'), sum('Chance of guessing the number', '1 ÷ 1,000,000', 'because it is new for each pairing. A fixed one could be found in about 20 tries')],
  pins: [pin('25', '330 Ω, then LED', 'Output'), pin('GND', 'LED cathode', '')],
  architecture: ['Nothing happens in the loop. The Bluetooth stack runs in tasks of its own, and calls our two small functions when something happens.', '`setLamp` is the only function that touches the pin. It also updates the value, so the phone can never show something else than what is true.', 'The rights are part of the value itself: reading and writing demand an encrypted, authenticated connection. No if in our code can forget it.'],
  code: [source('bluetooth-control.ino', code, [['BLEUUID LAMP_SERVICE', 'Long random names. Nobody has to register them, and nobody else will have the same.'], ['lampSwitch.notify', 'If a second phone or a button switches the lamp, this phone learns of it.'], ['length == 1 &&', 'Data from the air is checked like data from a stranger, even after pairing.'], ['DisplayOnly', 'Tells the phone what this device can do: show a number. The phone then offers a field to type it.'], ['setPassKey(false)', 'A fixed number could be found out from one recorded pairing. A number that is used once cannot.'], ['(true, true, true)', 'Remember the phone, protect against someone in the middle, and use secure connections.'], ['advertiseOnDisconnect', 'Without this, the device could be invisible after the first visit.'], ['ReadWriteAuthenticated', 'The rule sits at the value. An unpaired phone gets an error.']])],
  checked: compiledEsp + ' The Bluetooth library was rewritten for version 4 of that core. With an older version, this program does not compile.',
  assembly: ['Connect the LED.', 'Change the two long identifiers.', 'Upload. The program is large, because it contains the whole Bluetooth stack.', 'Search with the app, connect to “Workshop lamp”, and read the value. The phone now asks for a number, and the serial monitor shows it. After that the phone is remembered, and you need no computer.'],
  tests: [test('Write 01 to the value.', 'The LED lights, and the app shows 01.'), test('Write 07, then two bytes.', 'The lamp does not change, and the app shows its true state.'), test('Try with a second phone, and cancel when it asks for the number.', 'Reading and writing are refused.'), test('Walk away until the connection breaks, and come back.', 'The device can be found again.')],
  debugging: [bug('The phone never asks for the number', 'It remembers an old pairing. Remove the device in the phone’s Bluetooth settings, and try again.'), bug('It cannot be found', 'Another phone may still be connected. Only visible while no one is.'), bug('It does not fit into the memory', 'Choose a partition scheme with more room for the program.')],
  security: ['The name and the identifiers are sent openly, so everybody nearby can see that this device exists. The switch itself is protected.', 'The number is new for each pairing. A fixed number on a label is weaker than it looks: someone who records one pairing by radio can work it out, and use it for a pairing of their own.', 'Whoever can read the serial monitor can pair a phone. Anyone can also start a pairing at any time, only to be refused. Better devices allow it only for a minute after a button was pressed.', 'If you sell or give it away, erase the stored pairings.'],
  improvements: ['Show the number on a small display in place of the serial monitor.', 'Allow pairing only for 60 seconds after pressing a button.', 'Add a second value for the brightness.', 'Write your own small web page with Web Bluetooth.'],
  references: [cite('bleSecurity', 'How pairing with a number protects against someone in the middle.'), cite('blePrimer', 'Services, characteristics and advertising.'), cite('esp32', 'The radio of the chip.')],
})
