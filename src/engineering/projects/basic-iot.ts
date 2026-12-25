import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, source, sum, test } from './write'

const code = `#include <Preferences.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <esp_task_wdt.h>
#include <time.h>
#include "certificate.h"             // CA_CERTIFICATE: who may vouch for the broker

const char *VERSION = "1.0.0";
const int RESET_BUTTON = 27;         // to ground when pressed

struct Settings {
  String wifi, wifiPassword, broker, user, password;
  bool complete() const { return wifi.length() && broker.length() && user.length() && password.length(); }
};
Settings settings;
Preferences store;
WiFiClientSecure network;
PubSubClient mqtt(network);
String base;                         // for example devices/a1b2c3d4e5f6
unsigned long tried = 0, reported = 0, pressedAt = 0;
unsigned long pauseFor = 1000;       // grows after each failure

void load() {
  store.begin("settings", true);     // true: read only
  settings.wifi = store.getString("wifi", "");
  settings.wifiPassword = store.getString("wifiPw", "");
  settings.broker = store.getString("broker", "");
  settings.user = store.getString("user", "");
  settings.password = store.getString("pw", "");
  store.end();
}

// One line on the serial port sets one value: "broker=mqtt.example.org"
void readSerialSettings() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\\n');
  line.trim();
  int at = line.indexOf('=');
  if (at < 1 || line.length() > 160) return;
  String key = line.substring(0, at), value = line.substring(at + 1);
  const char *known[] = {"wifi", "wifiPw", "broker", "user", "pw"};
  for (const char *k : known) {
    if (key != k) continue;
    store.begin("settings", false);
    store.putString(k, value);
    store.end();
    Serial.printf("%s saved\\n", k);  // the name, never the value
    load();
    if (settings.complete()) ESP.restart();
  }
}

void watchResetButton() {
  if (digitalRead(RESET_BUTTON) == HIGH) { pressedAt = 0; return; }
  if (pressedAt == 0) pressedAt = millis();
  if (millis() - pressedAt < 8000) return;
  store.begin("settings", false);
  store.clear();                     // back to how it left the factory
  store.end();
  ESP.restart();
}

void connect() {
  static bool online = false;
  if (mqtt.connected()) { online = true; return; }
  if (online) {                      // just lost: all the others may have lost it too
    online = false;
    tried = millis();
    pauseFor = random(20000);
  }
  if (!WiFi.isConnected() || millis() - tried < pauseFor) return;
  tried = millis();
  String will = base + "/status";
  if (time(nullptr) > 1700000000 &&  // certificates need the right time
      mqtt.connect(base.c_str(), settings.user.c_str(), settings.password.c_str(),
                   will.c_str(), 1, true, "offline")) {
    mqtt.publish(will.c_str(), "online", true);
    pauseFor = 1000;
  } else {
    pauseFor = min(pauseFor * 2, 240000UL);
    pauseFor += random(pauseFor / 4);
  }
}

void report() {
  if (!mqtt.connected() || millis() - reported < 60000) return;
  reported = millis();
  char text[120];
  snprintf(text, sizeof text, "{\\"v\\":\\"%s\\",\\"up\\":%lu,\\"rssi\\":%d,\\"heap\\":%u}", VERSION,
           millis() / 1000, (int)WiFi.RSSI(), (unsigned)ESP.getMinFreeHeap());
  mqtt.publish((base + "/health").c_str(), text);
}

void setup() {
  Serial.begin(115200);
  pinMode(RESET_BUTTON, INPUT_PULLUP);
  char id[13];
  uint64_t mac = ESP.getEfuseMac();
  snprintf(id, sizeof id, "%04x%08x", (unsigned)(mac >> 32) & 0xFFFF, (unsigned)mac);
  base = String("devices/") + id;
  load();
  pauseFor = 1000 + random(20000);   // after a power cut, all wake up together
  esp_task_wdt_config_t guard = {.timeout_ms = 20000, .idle_core_mask = 0, .trigger_panic = true};
  esp_task_wdt_reconfigure(&guard);  // longer than the slowest connection attempt
  esp_task_wdt_add(NULL);            // restart if the loop ever stops
  if (!settings.complete()) {
    Serial.println("Not set up. Send wifi=, wifiPw=, broker=, user= and pw=.");
    return;
  }
  WiFi.mode(WIFI_STA);
  WiFi.begin(settings.wifi.c_str(), settings.wifiPassword.c_str());
  configTime(0, 0, "pool.ntp.org");
  network.setCACert(CA_CERTIFICATE);
  network.setConnectionTimeout(4000);   // milliseconds
  network.setHandshakeTimeout(4);       // seconds
  mqtt.setServer(settings.broker.c_str(), 8883);
  mqtt.setSocketTimeout(4);
}

void loop() {
  esp_task_wdt_reset();
  watchResetButton();
  readSerialSettings();
  if (settings.complete()) {
    connect();
    mqtt.loop();
    report();
  }
  delay(10);
}
`
export default project({
  id: 'basic-iot',
  objective: 'Build the frame that every connected product needs: its own identity, settings without recompiling, an encrypted connection, a report on its health, and a way back from every mistake.',
  requirements: ['No password stands in the program.', 'It talks only to a broker whose certificate it can check.', 'Wrong settings can always be undone with the button.', 'If the program hangs, it restarts by itself.', 'A thousand of them must not all call at the same second after an outage.'],
  diagram: { label: 'Settings are stored in flash. The device connects over Wi-Fi with TLS to a broker, reports its health, and is guarded by a watchdog and a reset button.', nodes: { button: ['Reset button', 0, 0, 'machines'], store: ['Settings in flash', 1, 0, 'code'], identity: ['Own identity', 2, 0, 'code'], watchdog: ['Watchdog', 0, 1, 'matter'], main: ['Main loop', 1, 1, 'code'], tls: ['TLS', 2, 1, 'connection'], broker: ['Broker', 3, 1, 'connection'] }, links: ['button>store: erase', 'store>main', 'identity>main', 'watchdog>main: restart', 'main<>tls', 'tls<>broker: port 8883'] },
  blocks: [
    block('button', 'Reset button', 'Undoes everything after eight seconds.', 'Long enough that nobody does it by accident.'), block('store', 'Settings in flash', 'Survive power cuts and updates.', 'A small table of names and values in its own part of the flash.'), block('identity', 'Own identity', 'A name that no other device has.', 'Made from the address that was burned into the chip. It is a name, not a secret. A real proof needs a key.'),
    block('watchdog', 'Watchdog', 'Restarts a program that no longer answers.', 'The loop must reset it regularly.'), block('main', 'Main loop', 'Connects, reports, listens.', 'After each failure it waits twice as long, with some chance added.'), block('tls', 'TLS', 'Encrypts, and checks who is there.', 'The device knows the authority that signed the broker’s certificate, and refuses everybody else.'), block('broker', 'Broker', 'Collects reports.', 'Your own with a certificate, or one of a provider.'),
  ],
  parts: [esp32, part('Push button', 1, 'For the way back.', 'mechanical-switch'), part('MQTT broker with TLS', 1, 'For example Mosquitto with a certificate from your own small authority.'), breadboard],
  circuit: ['Only a button between pin 27 and ground. Add your own sensor or switch from an earlier project.'],
  sums: [sum('Waiting after failures', '1, 2, 4, 8 … s, at most 300 s', 'after ten failures one attempt every four to five minutes'), sum('Random part', 'up to a quarter of the pause, and up to 20 s for the first attempt', 'spreads devices that failed at the same moment'), sum('Memory for one TLS connection', 'typically around 40 KB', 'fine on an ESP32, impossible on an Uno')],
  pins: [pin('27', 'Button to GND', 'Hold for eight seconds'), pin('USB', 'Computer', 'Settings go in as text')],
  architecture: ['Three layers: settings, connection, purpose. Your own function comes in one place, beside `report()`.', 'Everything that can fail has a plan: no settings, no network, wrong certificate, hanging program.', 'The device reports its version, how long it has been running, its signal and its lowest free memory. When something goes wrong in the field, these four numbers explain most cases.', 'Passwords go in, but never out. Not even the serial port repeats them.'],
  code: [source('basic-iot.ino', code, [['certificate.h', 'The certificate of the authority is public. It is not a secret, but it must be genuine.'], ['bool complete()', 'One question that the rest of the program can ask.'], ['the name, never the value', 'What is printed ends up in screenshots and forum posts.'], ['store.clear()', 'The way back. Every product needs one that works without a network.'], ['certificates need', 'A certificate has a first and a last day. With a clock at 1970, none is valid.'], ['pauseFor * 2', 'Doubling the pause protects the broker. The random part keeps devices from marching in step.'], ['esp_task_wdt_reset', 'As long as the loop comes past here at least every 20 seconds, all is well.'], ['getMinFreeHeap', 'If this number shrinks from day to day, there is a leak.']]), source('certificate.h', `// Paste the certificate of your authority here. It is public.
const char CA_CERTIFICATE[] = R"(
-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----
)";
`)],
  checked: compiledEsp,
  assembly: ['Create a small certificate authority with OpenSSL, and a certificate for the broker that carries its real name.', 'Let the broker listen on port 8883 with it, and require user and password.', 'Paste the certificate of the authority into certificate.h, and upload.', 'Open the serial monitor with “new line” as line ending. Send the five settings.'],
  tests: [test('Subscribe to devices/#.', '“online”, and a report every minute.'), test('Give the broker a certificate from another authority.', 'The device refuses. This is the most important test on this page.'), test('Set a wrong Wi-Fi password, then hold the button for eight seconds.', 'It asks for settings again.'), test('Put while (true); into the loop for a moment.', 'It restarts after about 20 seconds. Take the line out again.'), test('Leave it running for a week, and look at the lowest free memory.', 'It stays the same after the first hours.')],
  debugging: [bug('Never connects, although everything looks right', 'The time is not set yet, or the name in the certificate differs from the name of the broker.'), bug('Restarts again and again', 'Something blocks longer than the watchdog allows. Shorten the timeouts.'), bug('Settings are not accepted', 'The serial monitor sends no line ending.')],
  security: ['Never call setInsecure() to make a certificate error disappear. It turns the lock into a picture of a lock.', 'The settings lie unencrypted in flash. Someone who opens the device can read them. For a product, switch on flash and NVS encryption.', 'One user and password for each device. If one is stolen, you lock out that one and not all.', 'There is no way to update yet. A connected device without updates should not be sold. The project “Secure firmware update system” adds it.'],
  improvements: ['A setup page of its own over Wi-Fi in place of the serial port, open only for some minutes after a button press.', 'A key and certificate for each device in place of a password.', 'Signed updates.'],
  references: [cite('nistIot', 'What a maker should plan before selling.'), cite('etsiIot', 'No shared passwords, and a way to update.'), cite('idfFlashEncryption', 'Protecting settings and program in flash.'), cite('tls', 'What the encrypted connection guarantees.')],
})
