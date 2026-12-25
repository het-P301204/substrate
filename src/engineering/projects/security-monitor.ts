import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, source, sum, test } from './write'

const code = `#include <Preferences.h>
#include <bootloader_random.h>
#include <esp_ota_ops.h>
#include <esp_random.h>
#include <psa/crypto.h>

const int LID = 27;                  // to ground while the case is closed
const int LIGHT = 34;                // light sensor inside the dark case
const int SUPPLY = 35;               // half of the supply voltage
const int ALARM_LED = 26;

enum Kind : uint8_t { STARTED = 1, LID_OPEN, LIGHT_SEEN, SUPPLY_BAD, FIRMWARE_CHANGED, ALL_WELL };

struct Event {                       // 48 bytes, fixed layout
  uint32_t number;                   // never repeats, never skips
  uint32_t seconds;                  // since the start
  uint8_t kind;
  uint8_t spare[3];
  int32_t value;
  uint8_t proof[32];                 // depends on this event and all before it
};
static_assert(sizeof(Event) == 48, "layout");

Preferences store;
uint8_t key[32], last[32];
psa_key_id_t chainKey;               // the same key, inside the crypto library
uint32_t number = 0;

void hmac(const uint8_t *a, size_t aLength, const uint8_t *b, size_t bLength, uint8_t out[32]) {
  psa_mac_operation_t work = PSA_MAC_OPERATION_INIT;
  size_t length = 0;
  bool ok = psa_mac_sign_setup(&work, chainKey, PSA_ALG_HMAC(PSA_ALG_SHA_256)) == PSA_SUCCESS &&
            psa_mac_update(&work, a, aLength) == PSA_SUCCESS &&
            psa_mac_update(&work, b, bLength) == PSA_SUCCESS &&
            psa_mac_sign_finish(&work, out, 32, &length) == PSA_SUCCESS;
  configASSERT(ok && length == 32);  // better no record than a false one
}

void prepareKey() {
  psa_key_attributes_t use = PSA_KEY_ATTRIBUTES_INIT;
  psa_set_key_type(&use, PSA_KEY_TYPE_HMAC);
  psa_set_key_usage_flags(&use, PSA_KEY_USAGE_SIGN_MESSAGE);
  psa_set_key_algorithm(&use, PSA_ALG_HMAC(PSA_ALG_SHA_256));
  bool ok = psa_crypto_init() == PSA_SUCCESS &&
            psa_import_key(&use, key, sizeof key, &chainKey) == PSA_SUCCESS;
  configASSERT(ok);
}

void record(Kind kind, int32_t value) {
  Event e = {};
  e.number = ++number;
  e.seconds = millis() / 1000;
  e.kind = kind;
  e.value = value;
  hmac(last, sizeof last, (const uint8_t *)&e, offsetof(Event, proof), e.proof);
  memcpy(last, e.proof, sizeof last);
  store.putBytes("last", last, sizeof last);
  store.putUInt("number", number);
  Serial.print("EVENT ");            // here: the serial port. Later: your server.
  for (size_t i = 0; i < sizeof e; i++) Serial.printf("%02x", ((const uint8_t *)&e)[i]);
  Serial.println();
  if (kind != STARTED && kind != ALL_WELL) digitalWrite(ALARM_LED, HIGH);
}

bool firmwareIsKnown() {
  uint8_t now[32], known[32];
  if (esp_partition_get_sha256(esp_ota_get_running_partition(), now) != ESP_OK) return false;
  if (store.getBytes("firmware", known, sizeof known) != sizeof known) {
    store.putBytes("firmware", now, sizeof now);   // first start: remember it
    return true;
  }
  return memcmp(now, known, sizeof now) == 0;
}

void setup() {
  Serial.begin(115200);
  pinMode(LID, INPUT_PULLUP);
  pinMode(ALARM_LED, OUTPUT);
  store.begin("monitor", false);
  if (store.getBytes("key", key, sizeof key) != sizeof key) {
    bootloader_random_enable();      // no radio here, so switch on a source of noise
    esp_fill_random(key, sizeof key);
    bootloader_random_disable();     // before the converter is used
    store.putBytes("key", key, sizeof key);
    Serial.print("ENROL ");          // once, in a safe place: tell the server
    for (uint8_t b : key) Serial.printf("%02x", b);
    Serial.println();
  }
  prepareKey();
  store.getBytes("last", last, sizeof last);
  number = store.getUInt("number", 0);
  record(STARTED, (int32_t)esp_reset_reason());
  if (!firmwareIsKnown()) record(FIRMWARE_CHANGED, 0);
}

// Reports when something turns bad, and not again until it was good for a while.
void watch(bool bad, Kind kind, int32_t value, bool &reported, unsigned long &goodSince) {
  if (!bad) {
    if (goodSince == 0) goodSince = millis();
    if (millis() - goodSince > 5000) reported = false;
    return;
  }
  goodSince = 0;
  if (!reported) {
    reported = true;
    record(kind, value);
  }
}

void loop() {
  static bool lidSaid, lightSaid, supplySaid;
  static unsigned long lidGood, lightGood, supplyGood, nextSign = 0;
  int light = analogReadMilliVolts(LIGHT);
  int supply = analogReadMilliVolts(SUPPLY) * 2;
  watch(digitalRead(LID) == HIGH, LID_OPEN, 1, lidSaid, lidGood);
  watch(light > 300, LIGHT_SEEN, light, lightSaid, lightGood);
  watch(supply < 3100 || supply > 3500, SUPPLY_BAD, supply, supplySaid, supplyGood);
  if (millis() >= nextSign) {
    nextSign = millis() + 60000;
    record(ALL_WELL, supply);        // silence is a message too
  }
  delay(20);
}
`
const checker = `#!/usr/bin/env python3
"""Checks a log from the monitor. Usage: check.py KEY_IN_HEX < log.txt"""
import hashlib, hmac, struct, sys

NAMES = {1: "started", 2: "lid open", 3: "light inside", 4: "supply out of range",
         5: "firmware changed", 6: "all well"}
key = bytes.fromhex(sys.argv[1])
last, expected, bad = bytes(32), 1, 0
for line in sys.stdin:
    if not line.startswith("EVENT "):
        continue
    raw = bytes.fromhex(line.split()[1])
    number, seconds, kind, value = struct.unpack("<IIB3xi", raw[:16])
    right = hmac.new(key, last + raw[:16], hashlib.sha256).digest()
    genuine = hmac.compare_digest(right, raw[16:])
    note = "" if genuine else "  <- NOT GENUINE, or something before it is missing"
    if number != expected:
        note += f"  <- expected number {expected}"
    print(f"{number:6} {seconds:8}s  {NAMES.get(kind, '?'):20} {value}{note}")
    bad += bool(note)
    last, expected = raw[16:], number + 1
sys.exit(1 if bad else 0)
`
export default project({
  id: 'security-monitor',
  objective: 'A small device for the inside of a case that notices when somebody opens it, feeds it a strange voltage or changes its program, and keeps a record that cannot be altered without being noticed.',
  requirements: ['Opening the case is reported within 0.1 s, in two independent ways.', 'A supply outside 3.1 to 3.5 V is reported.', 'A changed program is reported at the next start.', 'Nobody can change, insert or remove an entry in the middle of the record without the checker noticing.', 'The device gives a sign of life every minute, so that whoever receives the record can notice silence within two minutes.'],
  diagram: { label: 'A lid switch, a light sensor and a supply measurement feed a watcher. Each event is chained to the one before with a secret key and sent out. A checker elsewhere verifies the chain.', nodes: { lid: ['Lid switch', 0, 0, 'matter'], light: ['Light sensor', 0, 1, 'matter'], supply: ['Supply', 0, 2, 'matter'], watch: ['Watcher', 1, 1, 'code'], firmware: ['Firmware hash', 1, 0, 'code'], chain: ['Chained record', 2, 1, 'code'], key: ['Key of this device', 2, 0, 'connection'], checker: ['Checker, elsewhere', 3, 1, 'machines'] }, links: ['lid>watch', 'light>watch', 'supply>watch', 'firmware>watch: at the start', 'watch>chain: event', 'key>chain', 'chain>checker: EVENT …'] },
  blocks: [
    block('lid', 'Lid switch', 'Closed while the lid presses on it.', 'The pin rests on a pull-up, so a cut wire looks like an open lid.'), block('light', 'Light sensor', 'Sees light where there should be none.', 'It notices a drilled hole that the switch would miss. Two different principles are harder to fool than two equal ones.'), block('supply', 'Supply', 'Measured all the time.', 'Dips and spikes are a known way to make processors stumble. The converter sees slow ones. Very short ones need a special circuit.'),
    block('watch', 'Watcher', 'Reports each change once.', 'After an alarm the state must be good for five seconds before it can report again.'), block('firmware', 'Firmware hash', 'Compares the program with the first one.', 'After an official update the known value must be renewed on purpose.'), block('chain', 'Chained record', 'Ties each event to the one before.', 'Change one entry, and its proof no longer fits. Remove one, and the next proof no longer fits.'), block('key', 'Key of this device', 'Made by the device at its first start.', 'Read out once, in a safe place. Afterwards only the device and the checker know it.'), block('checker', 'Checker', 'Recalculates every proof.', 'It must run somewhere else. A guard who checks himself is no guard.'),
  ],
  parts: [esp32, part('Micro switch with lever', 1, 'Pressed by the closed lid.', 'mechanical-switch'), part('Phototransistor, or a light-dependent resistor', 1, 'To 3.3 V, with 10 kΩ from the pin to ground.', 'light-sensor'), part('Resistors 10 kΩ', 3, 'One for the light sensor, two to halve the supply.', 'resistor'), part('LED with 330 Ω', 1, 'The alarm.', 'led'), part('Black, light-proof case', 1, 'Test it with a torch in a dark room.'), breadboard],
  circuit: ['The switch lies between pin 27 and ground, closed by the lid.', 'Light sensor from 3.3 V to pin 34, 10 kΩ from there to ground. In the dark the pin is near 0 V.', 'Two resistors of 10 kΩ halve the 3.3 V for pin 35.'],
  sums: [sum('Supply at the pin', '3.3 V ÷ 2', '1.65 V, in the best range of the converter'), sum('Size of an event', '4 + 4 + 1 + 3 + 4 + 32', '48 bytes'), sum('Events in a day', '1,440 signs of life and a few more', '69 KB'), sum('Writes to flash with one event a minute', '2 small entries each time', 'the store spreads them over its pages. For ten years of use, keep the last proof in memory with a battery')],
  pins: [pin('27', 'Lid switch to GND', 'Input with pull-up'), pin('34', 'Light sensor and 10 kΩ', 'Analog'), pin('35', 'Middle of 2 × 10 kΩ', 'Analog'), pin('26', '330 Ω, then LED', 'Alarm, stays on')],
  architecture: ['Sensing, judging and proving are three separate functions.', 'The number of each event goes up by one, and its proof contains the proof before it. So a missing, changed or added entry breaks the chain at exactly that place.', 'The device says “all well” every minute. An attacker who cuts the line thus creates an alarm and not silence.', 'The checker is written in another language on another machine. That way it also tests the device.'],
  code: [source('security-monitor.ino', code, [['static_assert', 'The checker relies on this layout. If the compiler ever changed it, the build would stop.'], ['hmac(last', 'This is the chain: the last proof goes into the next one.'], ['if (kind != STARTED', 'The lamp stays on until someone comes. An alarm that goes out by itself is not seen.'], ['first start: remember', 'Trust on first use. Do the first start in a safe place.'], ['bootloader_random_enable', 'Without radio, and without this line, the numbers would only look random.'], ['esp_fill_random', 'Each device makes its own key. No list of keys in a factory file.'], ['silence is a message', 'Whoever receives this must also notice when it stops.']]), source('check.py', checker, [['last + raw[:16]', 'The same calculation as in the device.'], ['compare_digest', 'Compares in constant time, a good habit with proofs.'], ['expected number', 'Finds gaps even before looking at the proof.']], 'python')],
  checked: compiledEsp + ' The checker was run against a log made by a copy of the same chain on a computer: genuine, with one digit changed, and with an entry removed. Both changes were found at the right line.',
  assembly: ['Build it on a breadboard, and start it in a safe place.', 'Copy the line that begins with ENROL, and store the key where the checker runs. Then remove that part of the program, or allow it only with a button pressed.', 'Put it into the case, close the lid, and restart. The LED must stay dark.'],
  tests: [test('Open the lid in a lit room.', 'Two events, lid and light, and the LED stays on.'), test('Open it in a dark room.', 'One event, from the switch.'), test('Hold the switch down with tape, and drill a hole or use a torch.', 'One event, from the light.'), test('Send the log through check.py.', 'Every line is genuine.'), test('Change one digit in the log, then delete a line.', 'The checker shows the place.'), test('Upload another version of the program.', '“firmware changed” after the start.')],
  debugging: [bug('Light events with the case closed', 'The LED on the board. Cover it, or remove it.'), bug('The supply is reported again and again', 'Look at the value in the event. If it is real, the supply is weak. If not, correct the limits to your resistors.'), bug('Every proof is wrong', 'The key was copied with an error, or the checker did not begin with the first event.')],
  security: ['If somebody cuts off the end of a record, what is left is still a genuine chain. The checker sees that only when the next event arrives with a number that is too high, or when no sign of life comes for two minutes. So keep the record on another machine, as it arrives.', 'check.py does not watch the clock. The program that receives the events must raise the alarm when it gets no sign of life.', 'Be clear about what this can and cannot do. It notices and reports. It does not prevent anything.', 'The key lies in the flash of the chip. Without flash encryption, someone with time and tools can read it and then write a perfect false record. Switching on flash encryption and secure boot belongs to this project once it leaves the desk. A separate secure element is better still.', 'The hash of the firmware is calculated by the firmware itself. A clever change could lie about it. Only a check from outside or from the boot ROM is a real proof.', 'Use it in things that belong to you, or with written permission. A device that watches a room may also watch people, and the law has something to say about that.'],
  improvements: ['Send the events over the encrypted connection of the project “Basic IoT device”.', 'Keep the key in a secure element, or in a protected key block of a newer chip.', 'Fine wires glued across the inside of the lid, which break when it is opened.', 'A battery, so that it can still report when the supply is cut.'],
  references: [cite('esp32', 'Converter, pins and random numbers.'), cite('idfFlashEncryption', 'Protecting the key in flash.'), cite('idfSecureBoot', 'A check that does not rely on the program itself.'), cite('nistIot', 'Logging and knowing the state of a device.'), cite('hmac', 'How the proof is calculated.')],
})
