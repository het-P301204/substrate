import { block, bug, cite, compiledEsp, esp32, part, pin, project, secrets, source, sum, test } from './write'

const code = `#include <Adafruit_BME280.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include "secrets.h"

const uint64_t SLEEP_SECONDS = 600;
const int BATCH = 6;                 // send once an hour
const int BATTERY = 34;              // from two 1M resistors, with 100 nF
const int SENSOR_POWER = 26;         // feeds the sensor only while awake
const char *SERVER = "http://192.168.1.20:8080/readings";

struct Reading { int16_t centi; uint16_t permille; };
RTC_DATA_ATTR Reading kept[BATCH * 6];   // survives deep sleep
RTC_DATA_ATTR int count = 0;
RTC_DATA_ATTR int failures = 0;
RTC_DATA_ATTR int skip = 0;          // wake-ups to wait before the next try

int batteryMillivolts() {
  uint32_t sum = 0;
  for (int i = 0; i < 16; i++) sum += analogReadMilliVolts(BATTERY);
  return sum / 16 * 2;
}

bool measure(Reading &r) {
  pinMode(SENSOR_POWER, OUTPUT);
  digitalWrite(SENSOR_POWER, HIGH);
  delay(5);
  Wire.begin(21, 22);
  Adafruit_BME280 sensor;
  bool ok = sensor.begin(0x76);
  if (ok) {
    sensor.setSampling(Adafruit_BME280::MODE_FORCED);
    ok = sensor.takeForcedMeasurement();
    r.centi = (int16_t)(sensor.readTemperature() * 100);
    r.permille = (uint16_t)(sensor.readHumidity() * 10);
  }
  Wire.end();
  digitalWrite(SENSOR_POWER, LOW);
  return ok;
}

bool sendAll(int millivolts) {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  unsigned long start = millis();
  while (!WiFi.isConnected()) {
    if (millis() - start > 8000) return false;   // give up: energy is precious
    delay(20);
  }
  String body = "{\\"mv\\":" + String(millivolts) + ",\\"r\\":[";
  for (int i = 0; i < count; i++) {
    if (i) body += ',';
    body += "[" + String(kept[i].centi) + "," + String(kept[i].permille) + "]";
  }
  body += "]}";
  HTTPClient http;
  http.setConnectTimeout(2000);
  http.setTimeout(3000);
  http.begin(SERVER);
  http.addHeader("Content-Type", "application/json");
  int answer = http.POST(body);
  http.end();
  return answer >= 200 && answer < 300;
}

void setup() {                        // runs once after every wake-up
  const int most = sizeof kept / sizeof kept[0];
  int millivolts = batteryMillivolts();
  if (millivolts > 3300) {            // below that, protect the cell
    Reading r;
    if (measure(r)) {
      if (count == most) {
        memmove(kept, kept + 1, (most - 1) * sizeof(Reading));
        count--;
      }
      kept[count++] = r;
    }
    if (skip > 0) skip--;
    if (count >= BATCH && skip == 0) {
      if (sendAll(millivolts)) { count = 0; failures = 0; }
      else if (++failures >= 3) skip = BATCH;   // an hour of rest
    }
  }
  WiFi.mode(WIFI_OFF);
  esp_sleep_enable_timer_wakeup(SLEEP_SECONDS * 1000000ULL);
  esp_deep_sleep_start();             // nothing after this line ever runs
}

void loop() {}
`
export default project({
  id: 'battery-sensor',
  objective: 'A sensor without a cable that measures every ten minutes, reports every hour, and runs for months on one lithium cell.',
  requirements: ['At least six months with a cell of 2,000 mAh.', 'No reading is lost during three hours without a network.', 'Below 3.3 V the device only sleeps, and a protection circuit disconnects the cell in an emergency. The cell is never charged outside its limits.', 'Awake for less than half a second when nothing is sent.'],
  diagram: { label: 'A lithium cell with charger and protection feeds a regulator and an ESP32, which powers its sensor only when needed and sleeps in between.', nodes: { usb: ['USB, for charging', 0, 0, 'matter'], charger: ['Charger, protection', 1, 0, 'matter'], cell: ['Lithium cell', 1, 1, 'matter'], reg: ['Regulator, tiny own use', 2, 0, 'matter'], esp: ['ESP32, asleep', 2, 1, 'code'], sensor: ['BME280', 3, 1, 'matter'], wifi: ['Your server', 3, 0, 'connection'] }, links: ['usb>charger', 'charger<>cell', 'charger>reg: 3.0 to 4.2 V', 'reg>esp: 3.3 V', 'esp>sensor: power when awake', 'esp>wifi: once an hour'] },
  blocks: [
    block('usb', 'USB', 'Fills the cell every few months.', 'The device keeps running while it charges.'), block('charger', 'Charger and protection', 'Two different jobs.', 'The charger fills with constant current, then constant voltage. The protection disconnects in an emergency. You need both.'), block('cell', 'Lithium cell', '2,000 mAh.', 'Buy one with protection, from a known maker.'), block('reg', 'Regulator', 'Makes 3.3 V.', 'It works all the time, so its own use counts more than its efficiency under load.'),
    block('esp', 'ESP32', 'Awake for a moment, asleep for ten minutes.', 'In deep sleep only a small clock and a few kilobytes stay alive.'), block('sensor', 'BME280', 'Gets power from a pin, only when needed.', 'It takes far less than a pin can give.'), block('wifi', 'Your server', 'Receives six readings at once.', 'Connecting costs much more energy than the data.'),
  ],
  parts: [
    esp32, part('Protected lithium cell, 2,000 mAh', 1, 'With a plug that fits, and the right polarity. Check it with a meter.', 'power-management-ic'), part('Charger module with protection', 1, 'Set to at most half the capacity in current, here 500 mA or less.', undefined, cite('mcp73831', 'How such a charger works and is set.')), part('Regulator 3.3 V with low own use', 1, 'A few microamps. The one on common boards takes far more.', 'voltage-regulator'),
    part('BME280 module without regulator and LED', 1, 'Every extra part draws current all day.', 'humidity-sensor'), part('Resistors 1 MΩ', 2, 'To measure the cell.', 'resistor'), part('Capacitors 100 nF and 470 µF', 1, 'The small one at the divider, the large one at the supply of the ESP32.', 'capacitor'),
  ],
  circuit: ['Cell to protection, protection to charger and regulator, regulator to the 3.3 V pin of a bare module. A development board with USB chip and LED is good for testing, and bad for the battery.', 'Two resistors of 1 MΩ halve the voltage of the cell for pin 34, with 100 nF from the pin to ground, because the converter needs a strong source for a moment.', 'Pin 26 feeds the sensor. The bus pull-ups must hang on the same pin, or current leaks through them.'],
  sums: [
    sum('Asleep', '10 µA chip + 5 µA regulator + 2 µA divider', '17 µA'), sum('Measuring, 6 times an hour', '40 mA × 0.4 s × 6', '96 mA·s'), sum('Sending, once an hour', '120 mA × 3 s', '360 mA·s'), sum('Average', '(96 + 360) ÷ 3600 + 0.017 mA', '0.144 mA'),
    sum('Run time with 80% of 2,000 mAh', '1,600 mAh ÷ 0.144 mA', '11,100 h, about 15 months'), sum('The same on a board that takes 5 mA asleep', '1,600 ÷ 5.1', '13 days'),
  ],
  pins: [pin('3V3', 'Regulator output', 'And 470 µF to ground'), pin('34', 'Middle of 2 × 1 MΩ', 'Input only, no pull-up'), pin('26', 'Sensor VCC and the pull-ups', 'High only while awake'), pin('21, 22', 'SDA, SCL', '')],
  architecture: ['There is no loop. Every wake-up is a fresh start: measure, perhaps send, sleep.', 'What must survive sits in the small memory that stays powered in deep sleep.', 'Sending is collected, because most of its energy goes into joining the network. Six readings cost hardly more than one.', 'Every wait has an end. A router that is switched off must not empty the cell overnight.', 'Below 3.3 V it only sleeps. The protection in the cell is the last line, not the first.'],
  code: [source('battery-sensor.ino', code, [['RTC_DATA_ATTR Reading', 'Ordinary variables are gone after deep sleep. These are not.'], ['MODE_FORCED', 'Measure once, then sleep: the thriftiest mode of the sensor.'], ['> 8000', 'Without this limit, one evening without a router costs a month of battery.'], ['millivolts > 3300', 'Leaves the cell a reserve. Lithium cells die when they are emptied completely.'], ['skip = BATCH', 'After three failures it tries only once an hour.'], ['esp_deep_sleep_start', 'The chip switches itself off here. The next line of life is setup().']]), secrets],
  checked: compiledEsp + ' The run time is calculated from typical currents. Measure yours before you believe it.',
  assembly: ['Get everything to work with a development board on USB, with SLEEP_SECONDS set to 20.', 'Check polarity and voltage of the cell with a meter before you plug it in.', 'Move to a bare module and the thrifty regulator.', 'Measure the current asleep with a multimeter in the supply line. Every ten microamps cost weeks.'],
  tests: [test('Measure the current asleep.', 'Below 30 µA. If it is milliamps, look for LEDs, a USB chip or the regulator of the board.'), test('Watch it with a bench supply or a power analyser during a wake-up.', 'A short hill for measuring, and once an hour a mountain for sending.'), test('Switch the server off for two hours.', 'All readings arrive, at the latest an hour after it is back.'), test('Feed 3.2 V in place of the cell.', 'It sleeps, and does not measure.')],
  debugging: [bug('Restarts when the radio starts', 'The regulator or the thin wires cannot deliver the peak. Add the 470 µF close to the module.'), bug('The battery value is far off', 'Capacitor at the divider missing, or the pin is one that cannot be used together with Wi-Fi.'), bug('Much too short a life', 'Measure asleep first. Then count how often it fails to connect.')],
  security: ['It sends without encryption, inside your own network. TLS is possible, and costs about another second of radio time each hour. Decide on purpose.', 'An attacker who blocks Wi-Fi makes the device try in vain, which costs energy. The limits in the program are therefore also a protection.', 'The Wi-Fi password lies in the flash of a device that anyone can carry away. Use a separate network.'],
  improvements: ['Use ESP-NOW or Bluetooth in place of Wi-Fi: milliseconds of radio, not seconds.', 'Remember the channel and address of the router, to connect faster.', 'A small solar cell with a suitable charger.'],
  safety: 'Lithium cells can burn. Never solder on a cell, never charge one that is swollen, dented or below 2.5 V, and never leave a home-made charger alone. Charge on a surface that cannot burn, and do not charge below 0 °C.',
  references: [cite('esp32', '10 µA in deep sleep.'), cite('idfSleep', 'What stays alive, and how to wake up.'), cite('mcp73831', 'Charging in stages, and setting the current.'), cite('bq2970', 'What a protection circuit watches.'), cite('bme280', 'Forced mode and current asleep.')],
})
