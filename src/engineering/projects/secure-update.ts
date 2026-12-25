import { block, bug, cite, compiledEsp, esp32, part, pin, project, secrets, source, sum, test } from './write'

const code = `#include <HTTPClient.h>
#include <Preferences.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <esp_ota_ops.h>
#include <mbedtls/pk.h>
#include <psa/crypto.h>
#include "keys.h"                    // CA_CERTIFICATE and UPDATE_PUBLIC_KEY
#include "secrets.h"

const uint32_t VERSION = 7;          // counts up with every release
const char *SERVER = "https://updates.example.org/lamp/";

// Arduino would confirm a new program at once. We want to test it first.
extern "C" bool verifyRollbackLater() { return true; }

struct Offer { uint32_t version, size; uint8_t signature[80]; size_t signatureLength; };

// The signature covers version, size and program, in this order.
bool signatureIsGood(const uint8_t hash[32], const Offer &o) {
  mbedtls_pk_context key;
  mbedtls_pk_init(&key);
  int bad = mbedtls_pk_parse_public_key(&key, (const uint8_t *)UPDATE_PUBLIC_KEY, strlen(UPDATE_PUBLIC_KEY) + 1);
  if (!bad) bad = mbedtls_pk_verify(&key, MBEDTLS_MD_SHA256, hash, 32, o.signature, o.signatureLength);
  mbedtls_pk_free(&key);
  return bad == 0;
}

uint32_t lowestAllowed() {           // never go back behind this version
  Preferences p;
  p.begin("update", true);
  uint32_t v = p.getUInt("floor", 0);
  p.end();
  return max(v, VERSION);
}

bool getOffer(WiFiClientSecure &link, Offer &o) {   // 8 bytes, then the signature
  HTTPClient http;
  if (!http.begin(link, String(SERVER) + "latest.sig") || http.GET() != 200) return false;
  uint8_t raw[8 + sizeof o.signature];
  int length = http.getSize();
  bool ok = length > 8 && length <= (int)sizeof raw &&
            (int)http.getStream().readBytes(raw, length) == length;
  http.end();
  if (!ok) return false;
  memcpy(&o.version, raw, 4);
  memcpy(&o.size, raw + 4, 4);
  o.signatureLength = length - 8;
  memcpy(o.signature, raw + 8, o.signatureLength);
  return true;
}

bool install(WiFiClientSecure &link, const Offer &o) {
  const esp_partition_t *slot = esp_ota_get_next_update_partition(NULL);
  if (!slot || o.size > slot->size) return false;
  HTTPClient http;
  if (!http.begin(link, String(SERVER) + "latest.bin") || http.GET() != 200) return false;

  esp_ota_handle_t ota;
  if (esp_ota_begin(slot, o.size, &ota) != ESP_OK) return false;
  psa_hash_operation_t sha = PSA_HASH_OPERATION_INIT;
  bool ok = psa_hash_setup(&sha, PSA_ALG_SHA_256) == PSA_SUCCESS &&
            psa_hash_update(&sha, (const uint8_t *)&o.version, 4) == PSA_SUCCESS &&
            psa_hash_update(&sha, (const uint8_t *)&o.size, 4) == PSA_SUCCESS;

  static uint8_t piece[1024];
  uint32_t left = o.size;
  while (ok && left > 0) {
    size_t got = http.getStream().readBytes(piece, min((uint32_t)sizeof piece, left));
    ok = got > 0 && esp_ota_write(ota, piece, got) == ESP_OK &&
         psa_hash_update(&sha, piece, got) == PSA_SUCCESS;
    left -= got;
  }
  uint8_t hash[32];
  size_t length = 0;
  ok = ok && psa_hash_finish(&sha, hash, sizeof hash, &length) == PSA_SUCCESS;
  psa_hash_abort(&sha);
  http.end();

  if (!ok || !signatureIsGood(hash, o)) {
    esp_ota_abort(ota);              // the old program was never touched
    return false;
  }
  return esp_ota_end(ota) == ESP_OK && esp_ota_set_boot_partition(slot) == ESP_OK;
}

bool selfTest() {                    // what must work before we trust ourselves
  unsigned long start = millis();
  while (!WiFi.isConnected() && millis() - start < 30000) delay(100);
  return WiFi.isConnected() && ESP.getFreeHeap() > 50000;
}

void confirmOrGoBack() {
  esp_ota_img_states_t state;
  if (esp_ota_get_state_partition(esp_ota_get_running_partition(), &state) != ESP_OK) return;
  if (state != ESP_OTA_IMG_PENDING_VERIFY) return;
  if (!selfTest()) esp_ota_mark_app_invalid_rollback_and_reboot();
  esp_ota_mark_app_valid_cancel_rollback();
  Preferences p;
  p.begin("update", false);
  p.putUInt("floor", VERSION);       // from now on, nothing older
  p.end();
}

void setup() {
  Serial.begin(115200);
  psa_crypto_init();                 // before anything is hashed or checked
  Serial.printf("Version %u\\n", (unsigned)VERSION);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  configTime(0, 0, "pool.ntp.org");
  confirmOrGoBack();
}

void loop() {
  static unsigned long next = 60000;
  if (millis() >= next && WiFi.isConnected()) {
    next = millis() + 3600000UL + random(600000);
    WiFiClientSecure link;
    link.setCACert(CA_CERTIFICATE);
    Offer o;
    if (getOffer(link, o) && o.version > lowestAllowed()) {
      bool ok = install(link, o);
      Serial.println(ok ? "Installed. Restarting." : "Refused.");
      if (ok) ESP.restart();
    }
  }
  delay(100);
}
`
const signing = `#!/bin/sh
# sign.sh VERSION firmware.bin   Run this on a computer that is not online.
set -eu
version=$1 file=$2
size=$(wc -c < "$file")
head=$(mktemp) all=$(mktemp)
trap 'rm -f "$head" "$all"' EXIT
python3 -c 'import struct,sys; sys.stdout.buffer.write(struct.pack("<II", int(sys.argv[1]), int(sys.argv[2])))' "$version" "$size" > "$head"
cat "$head" "$file" > "$all"
openssl dgst -sha256 -sign update-private.pem -out signature.der "$all"
openssl dgst -sha256 -verify update-public.pem -signature signature.der "$all"
cat "$head" signature.der > latest.sig
cp "$file" latest.bin
`
export default project({
  id: 'secure-update',
  objective: 'Update a device from afar so that only your programs are accepted, a power cut never ruins it, and a bad version undoes itself.',
  requirements: ['Only programs signed with your private key are ever started from the new slot.', 'Power may fail at any moment of the update. The device still starts.', 'A version that does not pass its own test is replaced by the old one, without help.', 'An old version with a known hole is refused, although its signature is genuine.', 'The private key never leaves the computer that signs.'],
  diagram: { label: 'A signing computer produces a program and a signature. A server hands them out. The device downloads into the free slot, checks, starts it on probation, and confirms or goes back.', nodes: { signer: ['Signing computer', 0, 0, 'machines'], server: ['Server', 1, 0, 'connection'], download: ['Download to slot B', 2, 0, 'code'], verify: ['Check signature', 2, 1, 'code'], boot: ['Bootloader', 3, 1, 'code'], trial: ['Self-test', 3, 0, 'code'], old: ['Old version, slot A', 3, 2, 'code'] }, links: ['signer>server: program + signature', 'server>download: TLS', 'download>verify', 'verify>boot: start B once', 'boot>trial', 'trial>boot: good, or go back', 'boot<>old: way back'] },
  blocks: [
    block('signer', 'Signing computer', 'Holds the private key.', 'It is the most valuable part of the whole system. Whoever has this key owns every device.'), block('server', 'Server', 'Hands out files.', 'It needs no trust. If it is broken into, the attacker still cannot sign.'), block('download', 'Download to slot B', 'Fills the slot that is not running.', 'In pieces of one kilobyte. The running program stays untouched.'),
    block('verify', 'Check signature', 'Decides whether slot B may start.', 'Over version, size and every byte of the program.'), block('boot', 'Bootloader', 'Starts the chosen slot.', 'If the new version does not confirm itself before the next restart, it returns to the old one.'), block('trial', 'Self-test', 'Asks: can I still do my job, and can I still be updated?', 'The second half matters most. A version that cannot reach the network can never be repaired from afar.'), block('old', 'Old version', 'The safety net.', 'Stays complete in slot A until the next update.'),
  ],
  parts: [esp32, part('A web server with a certificate', 1, 'Any that can hand out files.'), part('OpenSSL and Python', 1, 'On the signing computer.')],
  circuit: ['No parts besides the board. The project is about what happens inside its flash.', 'The partition table needs two program slots. The default ones of the Arduino package have them, the one called “Huge APP” does not.'],
  sums: [sum('Slots in 4 MB of flash', '2 × 1.25 MB with the default table', 'your program may have at most one of them'), sum('Time for 1 MB at 200 KB/s', '1,000 ÷ 200', '5 s, plus erasing'), sum('Length of a signature on the curve P-256', '70 to 72 bytes in this format', 'the buffer has 80')],
  pins: [pin('none', 'none', 'Only USB for the first program')],
  architecture: ['Trust comes from the signature alone. TLS is there as well, but only so that nobody can read the traffic or pretend to be the server. It cannot stop someone from blocking updates.', 'The version is part of what is signed. If it stood beside it, an attacker could sell an old program as a new one.', 'Changing over is a single small write: which slot starts next. Everything before it can be interrupted without harm.', 'The lowest allowed version rises only after the new one has proven itself. Otherwise the way back would be closed too early.', 'In the lab you can switch each of these protections off, and see which attack or accident gets through.'],
  code: [source('secure-update.ino', code, [['verifyRollbackLater', 'Without this function, the Arduino start-up code confirms every new program before our test has run.'], ['covers version, size', 'What is not signed can be changed on the way.'], ['mbedtls_pk_verify', 'Zero means genuine. Every other number means no.'], ['max(v, VERSION)', 'Neither older than what ran successfully, nor older than what is running now.'], ['length <= (int)sizeof raw', 'The length comes from outside. Check it before you copy.'], ['never touched', 'All of this happened in the free slot.'], ['PENDING_VERIFY', 'We are on probation: a restart now would bring the old version back.'], ['3600000UL + random', 'Spread the devices, or they all come at once.']]), source('sign.sh', signing, [['mktemp)', 'Version and size, as eight bytes in front.'], ['-sign update-private', 'The only line that needs the private key.'], ['-verify', 'Check your own work before you publish it.']], 'bash'), source('keys.h', `// Both are public. Their genuineness matters, not their secrecy.
const char CA_CERTIFICATE[] = R"(-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----
)";
const char UPDATE_PUBLIC_KEY[] = R"(-----BEGIN PUBLIC KEY-----
...
-----END PUBLIC KEY-----
)";
`), secrets],
  checked: compiledEsp + ' The signing script was run with a test key, and its signature verified.',
  assembly: ['Make a key pair: `openssl ecparam -genkey -name prime256v1 -noout -out update-private.pem`, then `openssl ec -in update-private.pem -pubout -out update-public.pem`.', 'Keep the private key off the internet, with one copy in a safe place.', 'Paste the public key and the certificate into keys.h, set SERVER, and upload version 7 by USB.', 'Raise VERSION to 8, compile, export the binary, sign it, and put latest.sig and latest.bin on the server.'],
  tests: [test('Wait for the next check, or shorten the time.', '“Installed. Restarting.” Then “Version 8”.'), test('Change one byte of latest.bin on the server.', '“Refused.” Version 8 goes on running.'), test('Sign version 9 with another key.', '“Refused.”'), test('Offer version 7 again, correctly signed.', 'It is not even downloaded.'), test('Pull the plug in the middle of a download. Repeat five times.', 'The old version starts, every time.'), test('Publish a version 9 whose selfTest returns false.', 'It starts, fails, and version 8 is back. After about an hour it tries version 9 again, until you withdraw it.')],
  debugging: [bug('Always refused, although the signature is right', 'Compare the bytes that are hashed: version and size must be little-endian, four bytes each, before the program.'), bug('The connection fails with a certificate error', 'The time is not set yet, or the authority is the wrong one.'), bug('The new version is there after each update, but gone after a restart', 'It never confirms itself. selfTest() fails, or confirmOrGoBack() is not called.')],
  security: ['This checks what it installs. It does not stop someone with a cable from writing another program. For that you need **secure boot** and **flash encryption**, which this chip offers. Read the documentation twice: some of these settings can never be undone.', 'Losing the private key means that no device can ever be updated again. Letting it be stolen is worse. Plan for a second key before the first device is sold.', 'Publish updates in steps: a few devices, one day of waiting, then all.', 'Say how long you will provide updates. Then keep to it.'],
  improvements: ['Remember the number of a version that failed, and do not fetch it again.', 'Secure boot and encrypted flash on a test board that you can afford to lose.', 'Two public keys in the device, so that one can be replaced.', 'Send only the difference between two versions.', 'Report the result of every update.'],
  virtual: 'The experiment “Update without risk” in the lab lets you switch off each protection and shows what gets through. It uses a made-up device.',
  references: [cite('idfOta', 'Slots, probation, confirming and going back.'), cite('idfPartitions', 'The two program slots.'), cite('idfSecureBoot', 'What protects against a cable.'), cite('nist193', 'Protect, detect, recover.'), cite('mcuboot', 'A ready-made bootloader with the same ideas.')],
})
