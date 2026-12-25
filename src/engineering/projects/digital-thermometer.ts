import { block, board5v, breadboard, bug, cite, compiledUno, part, pin, project, source, sum, test, uno, uploading } from './write'

const code = `#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);   // address, columns, lines
const int SENSOR = A0;
const float OFFSET = 0.0;             // degrees, from your calibration

// The average of 16 readings, still in steps of the converter.
float readSteps() {
  long total = 0;
  for (int i = 0; i < 16; i++) {
    total += analogRead(SENSOR);
    delay(2);
  }
  return total / 16.0;
}

float toCelsius(float steps) {
  float volts = steps * 5.0 / 1024;
  return (volts - 0.5) * 100 + OFFSET;   // 0.5 V at 0 degrees, 10 mV each
}

void setup() {
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
  lcd.print("Temperature");
}

void loop() {
  float celsius = toCelsius(readSteps());
  lcd.setCursor(0, 1);
  if (celsius < -40 || celsius > 125) {  // outside the sensor's range
    lcd.print("Check sensor    ");
  } else {
    lcd.print(celsius, 1);
    lcd.print(" C          ");          // spaces wipe old digits
    Serial.println(celsius, 2);
  }
  delay(500);
}
`
export default project({
  id: 'digital-thermometer',
  objective: 'Show the room temperature on a display, correct to about one degree, and say so when the sensor is not connected.',
  requirements: ['Between 10 and 35 °C the display is within 1 °C of a trusted thermometer after calibration.', 'The last digit does not dance.', 'A missing sensor is reported and not shown as a temperature.', 'Every reading also goes to the serial port.'],
  diagram: { label: 'An analog sensor feeds the converter. The program averages, converts and checks, then writes to a display over I²C and to the serial port.', nodes: { sensor: ['TMP36 sensor', 0, 0, 'matter'], adc: ['ADC', 1, 0, 'matter'], average: ['Average of 16', 2, 0, 'code'], convert: ['Convert and check', 2, 1, 'code'], lcd: ['Display', 1, 1, 'machines'], serial: ['Serial port', 2, 2, 'connection'] }, links: ['sensor>adc: 10 mV each °C', 'adc>average', 'average>convert', 'convert>lcd: I²C', 'convert>serial: text'] },
  blocks: [
    block('sensor', 'TMP36 sensor', 'Gives 0.5 V at 0 °C and 10 mV more for each degree.', 'The 0.5 V allow it to show temperatures below zero without a negative supply.'), block('adc', 'ADC', 'Measures the voltage.', 'One step is 4.9 mV, which is half a degree.'), block('average', 'Average of 16', 'Calms the reading.', 'A little noise is even useful: it lets the average fall between two steps.'),
    block('convert', 'Convert and check', 'Makes degrees, and doubts them.', 'Anything outside −40 to 125 °C cannot come from this sensor.'), block('lcd', 'Display', 'Shows two lines.', 'Two wires are enough, and other chips can share them.'), block('serial', 'Serial port', 'Keeps a record.', 'A computer can plot the values over an evening.'),
  ],
  parts: [board5v, part('TMP36 temperature sensor', 1, 'It looks like a transistor. Seen from the flat side: supply, output, ground.', 'temperature-sensor', cite('tmp36', 'Output voltage, range and accuracy.')), part('LCD, 16 by 2, with I²C adapter', 1, 'Usual address 0x27, sometimes 0x3F.', 'i2c-interface'), part('Capacitor 100 nF', 1, 'Beside the sensor, between supply and ground.', 'capacitor'), breadboard],
  circuit: ['The sensor sits between 5 V and ground, with its output on A0. The capacitor keeps its supply quiet.', 'The display shares 5 V and ground, and listens on SDA (A4) and SCL (A5). Its adapter has the [[pull-up|pull-ups]] already.'],
  sums: [sum('Voltage at 21 °C', '0.5 V + 21 × 0.01 V', '0.71 V'), sum('Number from the converter', '0.71 ÷ 5 × 1,024', '145'), sum('One step in degrees', '4.9 mV ÷ 10 mV', '0.49 °C, which is why one reading alone looks coarse'), sum('Time for 16 readings', '16 × 2 ms', '32 ms')],
  pins: [pin('A0', 'Sensor, middle leg', 'Analog input'), pin('A4', 'Display SDA', 'Data'), pin('A5', 'Display SCL', 'Clock'), pin('5V and GND', 'Sensor and display', 'Look twice at the sensor: turned round, it gets very hot')],
  architecture: ['Three small functions: read, convert, show. Only the first touches the sensor, and only the last the display.', 'The correction from calibration has a name and a place of its own.', 'Checking comes before showing. A wrong number on a display looks exactly as convincing as a right one.'],
  code: [source('digital-thermometer.ino', code, [['OFFSET = 0.0', 'Compare with a trusted thermometer for ten minutes, and write the difference here.'], ['total / 16.0', '16.0 and not 16: this keeps the fraction.'], ['(volts - 0.5)', 'The formula of the sensor, straight from its datasheet.'], ['celsius < -40', 'With the sensor unplugged the pin floats. Often, not always, the result is impossible and is caught here.'], ['" C  ', 'The display keeps old characters until something is written over them.']])],
  checked: compiledUno,
  assembly: ['Turn the flat side of the sensor towards you: the left leg is the supply.', ...uploading, 'If the display lights but stays empty, turn the small screw on its back.', 'After ten seconds touch the sensor. If it is hot, unplug at once: it is the wrong way round.'],
  tests: [test('Compare with another thermometer after ten minutes.', 'Within about 5 °C before calibration, because the 5 V from USB may be off by 5%, and that alone makes 3.5 °C. Enter the difference as OFFSET, and compare again.'), test('Hold the sensor between two fingers.', 'The value climbs smoothly towards 30 °C or more.'), test('Pull out the middle wire.', 'Usually “Check sensor”. Repeat it, and note how often it is caught. A resistor of 100 kΩ from A0 to ground makes it certain: 0 V is −50 °C.')],
  debugging: [bug('“Check sensor” all the time', 'The output is not connected, or ground is missing.'), bug('Constantly some degrees too warm', 'The sensor sits above the board and feels its heat. Move it away.'), bug('Numbers change when the motor next door runs', 'Measure 5 V. The converter compares with the supply, so if that sags, the reading rises.')],
  security: ['The reading decides nothing here. If it controlled a heater, a single broken wire could mean “very cold”, and heating without end. Decide what a missing sensor should mean before you need it.'],
  improvements: ['Use the 1.1 V reference inside the chip, for steps of 0.1 °C. It covers temperatures up to about 60 °C.', 'Use a digital sensor such as the TMP117, and leave the converter out.', 'Remember the lowest and highest value of the day.'],
  bench: { lab: 'microcontroller', config: { board: uno({ TMP1: ['tmp36', -120, 60, { celsius: 21 }], LCD1: ['lcd', 320, -20] }, 'TMP1.vcc UNO1.5v', 'TMP1.out UNO1.a0', 'TMP1.gnd UNO1.gnd', 'LCD1.gnd UNO1.gnd2', 'LCD1.vcc UNO1.5v', 'LCD1.sda UNO1.a4', 'LCD1.scl UNO1.a5'), code } },
  virtual: 'The virtual sensor is exact and without noise, and the display does not check its address.',
  references: [cite('tmp36', '0.5 V at 0 °C, 10 mV for each degree, −40 to 125 °C.'), cite('atmega328', 'Converter with 10 bits and an internal 1.1 V reference.')],
})
