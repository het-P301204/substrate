import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, source, sum, test } from './write'

const code = `#include <Adafruit_BME280.h>
#include <Adafruit_SSD1306.h>
#include <BH1750.h>
#include <Wire.h>

Adafruit_SSD1306 screen(128, 64, &Wire, -1);
Adafruit_BME280 air;
BH1750 light;
bool hasScreen, hasAir, hasLight;
float history[128];                  // one value for each column
int filled = 0;

void scan() {
  for (uint8_t address = 8; address < 120; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) Serial.printf("Found 0x%02X\\n", address);
  }
}

void remember(float value) {
  if (filled == 128) memmove(history, history + 1, 127 * sizeof(float));
  else filled++;
  history[filled - 1] = value;
}

void drawHistory(int top, int height) {
  float low = history[0], high = history[0];
  for (int i = 1; i < filled; i++) {
    low = min(low, history[i]);
    high = max(high, history[i]);
  }
  if (high - low < 1) high = low + 1;   // do not blow up tiny noise
  for (int x = 0; x < filled; x++) {
    int y = top + height - 1 - (int)((history[x] - low) / (high - low) * (height - 1));
    screen.drawPixel(x, y, SSD1306_WHITE);
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  Wire.setClock(400000);
  scan();
  hasScreen = screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  hasAir = air.begin(0x76) || air.begin(0x77);
  hasLight = light.begin(BH1750::CONTINUOUS_HIGH_RES_MODE, 0x23);
  if (!hasScreen) Serial.println("No display at 0x3C.");
}

void loop() {
  float celsius = hasAir ? air.readTemperature() : NAN;
  float lux = hasLight ? light.readLightLevel() : -1;
  if (!isnan(celsius)) remember(celsius);

  if (hasScreen) {
    screen.clearDisplay();              // clears our copy, not the glass
    screen.setTextColor(SSD1306_WHITE);
    screen.setTextSize(2);
    screen.setCursor(0, 0);
    if (isnan(celsius)) screen.print("-- C");
    else screen.printf("%.1f C", celsius);
    screen.setTextSize(1);
    screen.setCursor(0, 20);
    if (lux < 0) screen.print("no light sensor");
    else screen.printf("%.0f lx", lux);
    if (filled > 1) drawHistory(32, 32);
    screen.display();                   // now send all 1024 bytes
  }
  delay(1000);
}
`
export default project({
  id: 'oled-dashboard',
  objective: 'Put two sensors and a display on the same two wires, and draw a small curve of the last two minutes.',
  requirements: ['All three devices share SDA and SCL.', 'If one of them is missing, the others keep working, and the display says what is missing.', 'New values every second, without flicker.', 'The curve shows the last 128 values and chooses its own scale.'],
  diagram: { label: 'An ESP32 controls an I²C bus with pull-up resistors, on which a climate sensor, a light sensor and a display each have an address.', nodes: { esp: ['ESP32', 0, 1, 'code'], bus: ['SDA and SCL', 1, 1, 'connection'], pull: ['Pull-ups', 1, 0, 'matter'], air: ['BME280, 0x76', 2, 0, 'matter'], light: ['BH1750, 0x23', 2, 1, 'matter'], screen: ['Display, 0x3C', 2, 2, 'machines'], history: ['Last 128 values', 0, 2, 'code'] }, links: ['esp<>bus', 'pull>bus: holds high', 'bus<>air', 'bus<>light', 'bus>screen', 'esp<>history'] },
  blocks: [
    block('esp', 'ESP32', 'Runs the bus.', 'It speaks first, always. The others only answer.'), block('bus', 'SDA and SCL', 'Carry everything.', 'Each message begins with an address, so only one device answers.'), block('pull', 'Pull-ups', 'Bring the lines back up.', 'Every module brings its own, and they add up. Three modules with 10 kΩ make 3.3 kΩ, which is fine.'), block('air', 'BME280', 'Temperature, humidity, pressure.', 'Its address is 0x76 or 0x77, chosen by one pin.'),
    block('light', 'BH1750', 'Light in lux.', 'Digital, with an address of 0x23 or 0x5C.'), block('screen', 'Display', '128 by 64 points.', 'Each point is one bit, so a picture has 1,024 bytes. The whole picture is built in memory and sent at once.'), block('history', 'Last 128 values', 'One for each column.', 'New ones enter on the right, and old ones fall off on the left.'),
  ],
  parts: [esp32, part('OLED display 0.96 inch, SSD1306, I²C', 1, '3.3 V. Four pins.', 'i2c-interface', cite('ssd1306', 'Resolution and memory of the controller.')), part('BME280 module', 1, '', 'temperature-sensor'), part('BH1750 module', 1, 'A light sensor with a digital output.', 'light-sensor'), breadboard],
  circuit: ['3.3 V, ground, SDA and SCL run past all three modules. That is the whole circuit.', 'Look at the order of the pins on each module. Some displays have VCC first, others GND.'],
  sums: [sum('Total pull-up of three modules', '10 kΩ ÷ 3', '3.3 kΩ'), sum('Current when a line is low', '3.3 V ÷ 3.3 kΩ', '1 mA, allowed are 3'), sum('Sending one picture', '1,024 bytes × 9 bits ÷ 400,000', '23 ms'), sum('Smallest pull-up for 3.3 V', '(3.3 V − 0.4 V) ÷ 3 mA', '967 Ω, so do not add many more modules')],
  pins: [pin('21', 'SDA of all three', 'Data'), pin('22', 'SCL of all three', 'Clock'), pin('3V3', 'VCC of all three', ''), pin('GND', 'GND of all three', '')],
  architecture: ['At the start the program looks at who is there, and remembers it. After that, every part of the loop copes with a missing device.', 'Drawing happens in memory. Only one call sends the picture, so the glass never shows half of it.', 'The scan is left in on purpose. It is the first thing you need when something does not answer.'],
  code: [source('oled-dashboard.ino', code, [['endTransmission() == 0', 'Zero means: somebody confirmed this address.'], ['memmove', 'Shifts everything one place to the left. Slow for large data, unnoticeable for 128 numbers.'], ['high - low < 1', 'Without this line, a change of 0.02 degrees would look like a mountain.'], ['Wire.setClock(400000)', 'Fast mode. If something fails, try 100000 first.'], ['hasAir = ', 'Try both addresses, and remember the answer.'], ['screen.display();', 'Everything before happened in memory. This is the only slow line.']])],
  checked: compiledEsp,
  assembly: ['Connect one module at a time, and look at the scan after each.', 'You should see 0x23, 0x3C and 0x76 or 0x77.', 'Mount the climate sensor away from the display and the ESP32.'],
  tests: [test('Look at the scan.', 'Three addresses.'), test('Breathe on the sensor.', 'The curve climbs, and the scale adapts.'), test('Shine a torch on the light sensor.', 'The number jumps to thousands.'), test('Remove the light sensor and restart.', '“no light sensor”, and the rest goes on.')],
  debugging: [bug('The scan finds nothing at all', 'SDA and SCL swapped, or no common ground.'), bug('The display shows snow', 'It is an SH1106 and not an SSD1306. They look the same. Use the library for that one.'), bug('Everything freezes when you touch a wire', 'A device lost the rhythm in the middle of a byte and holds the line. Restart its power.')],
  security: ['Anyone on the bus can pretend to be the sensor. Inside a closed case that is acceptable. On a connector that sticks out of the case, it is not.'],
  improvements: ['Turn the display off after a minute. OLEDs age while they glow.', 'Show the pressure trend of three hours as a weather hint.', 'Add an encoder knob to choose what the curve shows.'],
  references: [cite('ssd1306', 'How the picture memory is arranged.'), cite('i2cSpec', 'Addresses, speeds and the 3 mA limit.'), cite('i2cPullups', 'The smallest and largest pull-up.')],
})
