import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, source, sum, test } from './write'

const code = `#include <Adafruit_BME280.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <time.h>
#include "secrets.h"

const char *BROKER = "192.168.1.20"; // the computer that runs the broker
const char *TOPIC = "home/study/air";
const char *ALIVE = "home/study/status";
const unsigned long EVERY = 60000;   // one reading a minute

struct Reading {
  uint32_t at;                       // seconds since 1970
  float celsius, humidity, hpa;
};
const int ROOM = 240;                // four hours without a connection
Reading waiting[ROOM];
int first = 0, count = 0;

Adafruit_BME280 sensor;
WiFiClient network;
PubSubClient mqtt(network);
unsigned long measured = 0, tried = 0;

void keep(const Reading &r) {
  if (count == ROOM) {               // full: let the oldest one go
    first = (first + 1) % ROOM;
    count--;
  }
  waiting[(first + count) % ROOM] = r;
  count++;
}

bool sendOldest() {
  const Reading &r = waiting[first];
  char text[96];
  snprintf(text, sizeof text, "{\\"t\\":%lu,\\"c\\":%.2f,\\"h\\":%.1f,\\"p\\":%.1f}",
           (unsigned long)r.at, r.celsius, r.humidity, r.hpa);
  if (!mqtt.publish(TOPIC, text)) return false;
  first = (first + 1) % ROOM;
  count--;
  return true;
}

void measure() {
  time_t now = time(nullptr);
  Reading r = {(uint32_t)now, sensor.readTemperature(), sensor.readHumidity(),
               sensor.readPressure() / 100.0f};
  bool clockIsSet = now > 1700000000;
  if (clockIsSet && !isnan(r.celsius) && r.hpa > 300 && r.hpa < 1100) keep(r);
}

void connect() {
  if (!WiFi.isConnected() || mqtt.connected() || millis() - tried < 5000) return;
  tried = millis();
  if (mqtt.connect("study-station", MQTT_USER, MQTT_PASSWORD, ALIVE, 1, true, "offline"))
    mqtt.publish(ALIVE, "online", true);
}

void setup() {
  Serial.begin(115200);
  if (!sensor.begin(0x76) && !sensor.begin(0x77)) Serial.println("No BME280 found.");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  configTime(0, 0, "pool.ntp.org");  // world time, no summer time
  mqtt.setServer(BROKER, 1883);
  mqtt.setSocketTimeout(2);          // never block the loop for long
}

void loop() {
  if (millis() - measured >= EVERY) {
    measured += EVERY;               // stays in step, even after a delay
    measure();
  }
  connect();
  mqtt.loop();
  if (count > 0 && mqtt.connected()) sendOldest();
  delay(10);
}
`
const more = source('secrets.h', `// Never share this file, and never put it into version control.
#define WIFI_NAME "your network"
#define WIFI_PASSWORD "your password"
#define MQTT_USER "station"
#define MQTT_PASSWORD "another password"
`)

export default project({
  id: 'environment-station',
  objective: 'Measure temperature, humidity and pressure every minute, send them to a broker, and lose almost nothing when the network is away for a few hours.',
  requirements: ['One reading a minute, with its own time.', 'An outage of up to four hours costs one reading at most.', 'Others can see within about half a minute that the station is gone.', 'A failing sensor sends nothing, rather than something wrong.'],
  diagram: { label: 'Readings go from a sensor into a waiting line in memory. When the broker is reachable, they are sent oldest first. Other programs subscribe.', nodes: { sensor: ['BME280', 0, 0, 'matter'], stamp: ['Time stamp', 1, 0, 'code'], queue: ['Waiting line, 240', 2, 0, 'code'], sender: ['Sender', 2, 1, 'code'], broker: ['MQTT broker', 1, 1, 'connection'], store: ['Database and chart', 0, 1, 'machines'] }, links: ['sensor>stamp', 'stamp>queue', 'queue>sender: oldest first', 'sender>broker: Wi-Fi', 'broker>store'] },
  blocks: [
    block('sensor', 'BME280', 'Three quantities from one chip.', 'Read once a minute, so that it does not warm itself.'), block('stamp', 'Time stamp', 'Notes when it was measured, not when it was sent.', 'The time comes from the internet. Until it is known, nothing is kept.'), block('queue', 'Waiting line', 'Holds up to 240 readings.', 'A ring in memory. When it is full, the oldest one gives way.'),
    block('sender', 'Sender', 'Empties the line, one reading in each turn.', 'A reading leaves the line only after it was handed over.'), block('broker', 'MQTT broker', 'Passes messages on.', 'For example Mosquitto on a small computer. It also announces “offline” if the station falls silent.'), block('store', 'Database and chart', 'Keep and show.', 'Home Assistant or Grafana, for instance.'),
  ],
  parts: [esp32, part('BME280 module', 1, 'As in the project before.', 'pressure-sensor', cite('bme280', 'Ranges and accuracy.')), part('A computer that is always on', 1, 'For the broker. A Raspberry Pi is plenty.'), breadboard],
  circuit: ['The same four wires as the Wi-Fi sensor: 3.3 V, ground, SDA on 21, SCL on 22.', 'Outside, put the sensor under a small roof with slits, in the shade, about 2 m above the ground.'],
  sums: [sum('Memory of the waiting line', '240 × 16 bytes', '3,840 bytes of 520,000'), sum('Longest outage', '240 × 1 min', '4 hours'), sum('Time to catch up', '240 × about 10 ms and more', 'a few seconds'), sum('Data in a day', '1,440 × about 60 bytes', 'under 100 KB')],
  pins: [pin('3V3 and GND', 'Sensor', ''), pin('21', 'SDA', ''), pin('22', 'SCL', '')],
  architecture: ['Measuring does not know whether there is a network. Sending does not know where the readings come from. Between them is the waiting line.', 'The broker is told in advance what to say if we disappear. This last will replaces every kind of “are you still there?”.', 'All waiting has a limit: two seconds for the network, five between attempts.', 'The next minute is calculated from the last one, and not from now. So the rhythm does not drift.'],
  code: [source('environment-station.ino', code, [['ROOM = 240', 'A fixed size, decided from the requirement. Nothing is requested from the heap while it runs.'], ['full: let the oldest', 'What to lose must be decided. Here new data is worth more than old.'], ['if (!mqtt.publish', 'Only when the message was handed over does the reading leave the line. The broker confirms nothing here, so when a connection dies silently, one reading can be lost.'], ['clockIsSet', 'A reading without a time is worthless, and one from 1970 is worse.'], ['"offline"', 'The broker publishes this by itself when the connection dies.'], ['measured += EVERY', 'Adding keeps the rhythm. Using millis() here would shift it a little every time.']]), more],
  checked: compiledEsp,
  assembly: ['Set up a broker with a user name and a password. Do not allow anonymous access.', 'Give the station a user that may write only to its own topics.', 'Wire, fill in secrets.h, upload, and watch with a tool such as MQTT Explorer.'],
  tests: [test('Subscribe to home/study/#.', '“online”, then one line a minute.'), test('Stop the broker for ten minutes, and start it again.', 'Ten readings arrive within seconds, each with its own time.'), test('Pull the plug of the station.', '“offline” after about half a minute.'), test('Compare the pressure with a weather service.', 'Equal, after you correct for your height: about 12 Pa for each metre.')],
  debugging: [bug('Nothing arrives although Wi-Fi is there', 'Look at the messages of the broker. Usually user, password or rights.'), bug('Readings are missing at the start', 'The time is not known yet. Can the station reach the internet?'), bug('Connects and disconnects without end', 'Two devices with the same client name throw each other out.')],
  security: ['This version sends in the clear, inside your own network. Passwords can be read there by anyone who listens. The project “Basic IoT device” adds encryption.', 'One user for each device, with rights for its own topics only. Then a stolen station cannot switch your heating.', 'Readings of humidity and CO₂ show when you are at home. Treat them as personal data.'],
  improvements: ['Keep the line in flash, so that it survives a power cut.', 'Send the average and the extremes of each minute.', 'Add an [[adc]] channel for a light sensor.'],
  references: [cite('bme280', 'What the sensor measures and how exactly.'), cite('esp32', 'Memory and radio.'), cite('homeAssistant', 'One place to collect and show the data.')],
})
