import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, secrets, source, sum, test } from './write'

const code = `#include <Adafruit_BME280.h>
#include <WebServer.h>
#include <WiFi.h>
#include "secrets.h"

Adafruit_BME280 sensor;
WebServer server(80);
float celsius = NAN;                 // NAN means: no valid reading
float humidity = NAN;
unsigned long measured = 0;

bool plausible(float c, float h) {
  return !isnan(c) && c > -40 && c < 85 && h >= 0 && h <= 100;
}

void measure() {
  float c = sensor.readTemperature();
  float h = sensor.readHumidity();
  bool ok = plausible(c, h);
  celsius = ok ? c : NAN;
  humidity = ok ? h : NAN;
}

void sendPage() {
  if (isnan(celsius)) {
    server.send(503, "text/plain", "The sensor does not answer.");
    return;
  }
  char page[320];
  snprintf(page, sizeof page,
           "<!doctype html><meta name=viewport content='width=device-width'>"
           "<meta http-equiv=refresh content=10><title>Room</title>"
           "<h1>%.1f &deg;C</h1><p>Humidity %.0f%%</p>",
           celsius, humidity);
  server.send(200, "text/html; charset=utf-8", page);
}

void sendJson() {
  char text[64];
  if (isnan(celsius)) snprintf(text, sizeof text, "{\\"ok\\":false}");
  else snprintf(text, sizeof text, "{\\"ok\\":true,\\"c\\":%.2f,\\"h\\":%.1f}", celsius, humidity);
  server.send(200, "application/json", text);
}

void setup() {
  Serial.begin(115200);
  if (!sensor.begin(0x76) && !sensor.begin(0x77)) Serial.println("No BME280 found.");
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  server.on("/", sendPage);
  server.on("/api", sendJson);
  server.begin();
  measure();
}

void loop() {
  static bool announced = false;
  if (millis() - measured >= 2000) {
    measured = millis();
    measure();
  }
  if (WiFi.isConnected() && !announced) {
    Serial.println(WiFi.localIP());  // type this address into a browser
    announced = true;
  }
  server.handleClient();
}
`
export default project({
  id: 'wifi-sensor',
  objective: 'Show temperature and humidity of a room on a small web page that every phone in your network can open.',
  requirements: ['The page loads in under one second inside your network.', 'The reading is never older than two seconds.', 'If the sensor fails, the page says so. It never shows an old or impossible value.', 'After the router was off, the device returns by itself.'],
  diagram: { label: 'A BME280 sensor on I²C feeds an ESP32, which serves a web page over Wi-Fi to a phone in the same network.', nodes: { sensor: ['BME280', 0, 0, 'matter'], measure: ['Measure and check', 1, 0, 'code'], store: ['Last valid reading', 1, 1, 'code'], server: ['Web server', 2, 1, 'code'], router: ['Your router', 3, 1, 'connection'], phone: ['Phone', 3, 0, 'machines'] }, links: ['sensor>measure: I²C', 'measure>store', 'store>server', 'server<>router: Wi-Fi', 'router<>phone'] },
  blocks: [
    block('sensor', 'BME280', 'Measures temperature, humidity and pressure.', 'It corrects itself with values that were burned in at the factory.'), block('measure', 'Measure and check', 'Reads every two seconds and doubts the result.', 'Anything the sensor cannot produce is thrown away.'), block('store', 'Last valid reading', 'Two numbers, or “not a number”.', 'The page never waits for the sensor.'),
    block('server', 'Web server', 'Answers two addresses.', 'One for people, and `/api` for programs.'), block('router', 'Your router', 'Gives the address.', 'Reserve one for this device in its settings, so that it stays the same.'), block('phone', 'Phone', 'Any browser.', 'No app is needed.'),
  ],
  parts: [esp32, part('BME280 module, 3.3 V', 1, 'Check that it is a BME280. The similar BMP280 has no humidity.', 'humidity-sensor', cite('bme280', 'Accuracy, address and supply.')), breadboard, part('USB cable and supply', 1, 'It must carry data for uploading, and give 500 mA.')],
  circuit: ['The sensor module gets 3.3 V, not 5 V.', 'SDA goes to pin 21 and SCL to pin 22, the usual I²C pins of these boards. The module carries its own [[pull-up|pull-ups]].', 'Keep the sensor on wires, five centimetres away from the ESP32. The chip warms the air around it.'],
  sums: [sum('Pull-ups of a typical module', '3.3 V ÷ 10 kΩ', '0.33 mA for each line, far below the 3 mA that I²C allows'), sum('Page size', 'below 320 characters', 'less than one network packet'), sum('Average current with Wi-Fi on', 'typically around 100 mA', 'fine for USB, hopeless for a small battery')],
  pins: [pin('3V3', 'Sensor VCC', 'Never 5 V'), pin('GND', 'Sensor GND', ''), pin('21', 'Sensor SDA', 'Data'), pin('22', 'Sensor SCL', 'Clock')],
  architecture: ['Measuring and answering are separate. Even if ten browsers ask at once, the sensor is read every two seconds.', '“No reading” is a value of its own, NAN, and every reader must deal with it.', 'Nothing in the loop waits. Wi-Fi may be away for an hour while measuring goes on.', 'The password lives in a file of its own, which never leaves your computer.'],
  code: [source('wifi-sensor.ino', code, [['NAN;                 //', 'Better than 0, which would look like a cold room.'], ['bool plausible', 'Pure arithmetic, so it can be tested without a sensor.'], ['char page[320]', 'A fixed buffer, and snprintf never writes past its end.'], ['503', 'An honest answer: the service is there, the data is not.'], ['setAutoReconnect', 'The radio returns by itself when the router comes back.'], ['server.handleClient', 'Looks for a waiting request, answers it, and returns at once.']]), secrets],
  checked: compiledEsp,
  assembly: ['Install the Arduino package for the ESP32 and the library “Adafruit BME280”, with the parts it asks for.', 'Wire the sensor with the board unplugged.', 'Create secrets.h next to the program, with your own network.', 'Upload, open the serial monitor at 115200, and read the address.'],
  tests: [test('Open the address on a phone in the same network.', 'Temperature and humidity, new every ten seconds.'), test('Open the address with /api behind it.', 'A line such as {"ok":true,"c":21.40,"h":45.0}.'), test('Pull out SDA while it runs.', 'Within two seconds, “The sensor does not answer.”'), test('Switch the router off for one minute and on again.', 'The page returns without touching the device.'), test('Breathe on the sensor.', 'The humidity jumps within a few seconds.')],
  debugging: [bug('“No BME280 found.”', 'SDA and SCL swapped, no 3.3 V, or a BMP280. An I²C scanner shows whether any address answers.'), bug('It restarts again and again, with “Brownout” in the messages', 'The supply is too weak for the radio. Use another cable, and a shorter one.'), bug('No connection', 'The ESP32 speaks 2.4 GHz only. Check that your router offers it.'), bug('Two degrees too warm', 'It measures the board. Move the sensor away.')],
  security: ['Everybody in your network can read the page. That is fine for a temperature. It would not be fine for a switch.', 'Do not forward a port of your router to it. It has no encryption, no login and no updates, so it does not belong on the internet.', 'Anyone who holds the board can read the Wi-Fi password out of its flash, unless flash encryption is on. Use a guest network.'],
  improvements: ['Keep the values of the last day in memory, and draw a curve.', 'Offer a name in place of an address, with mDNS.', 'Send to a broker, so that the device needs no server of its own. The next projects do that.'],
  references: [cite('bme280', 'Supply, address and accuracy of the sensor.'), cite('esp32', 'Radio and pins of the chip.')],
})
