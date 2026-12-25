import type { HandbookKind, HandbookSummary } from '../types'

/** What each kind of entry answers, in this order. */
export const questions: Record<HandbookKind, { key: string; name: string }[]> = {
  component: [
    { key: 'inside', name: 'What is inside' }, { key: 'works', name: 'How it works' }, { key: 'numbers', name: 'The numbers that describe it' }, { key: 'circuits', name: 'Common circuits' },
    { key: 'choose', name: 'How to choose one' }, { key: 'used', name: 'Where it is used' }, { key: 'fails', name: 'How it fails' },
  ],
  platform: [
    { key: 'inside', name: 'Architecture' }, { key: 'peripherals', name: 'Peripherals' }, { key: 'tools', name: 'Development tools' }, { key: 'good', name: 'Strengths' }, { key: 'weak', name: 'Limitations' }, { key: 'used', name: 'Good for' },
  ],
  sensor: [
    { key: 'measures', name: 'What it measures' }, { key: 'works', name: 'How it works' }, { key: 'output', name: 'What comes out' }, { key: 'errors', name: 'What misleads it' }, { key: 'calibrate', name: 'How to check and calibrate it' }, { key: 'used', name: 'Where it is used' },
  ],
  actuator: [
    { key: 'inside', name: 'What is inside' }, { key: 'works', name: 'How it works' }, { key: 'drive', name: 'How to drive it' }, { key: 'control', name: 'How to control it' }, { key: 'choose', name: 'How to choose one' }, { key: 'fails', name: 'What goes wrong' }, { key: 'used', name: 'Where it is used' },
  ],
  interface: [
    { key: 'wires', name: 'The wires' }, { key: 'works', name: 'How a message travels' }, { key: 'numbers', name: 'Speed and distance' }, { key: 'good', name: 'Choose it when' }, { key: 'weak', name: 'Choose something else when' }, { key: 'fails', name: 'What goes wrong' }, { key: 'security', name: 'Security' },
  ],
  instrument: [
    { key: 'shows', name: 'What it shows' }, { key: 'works', name: 'How it works' }, { key: 'first', name: 'A first measurement' }, { key: 'choose', name: 'What to look for in one' }, { key: 'mistakes', name: 'Common mistakes' }, { key: 'used', name: 'Reach for it when' },
  ],
}
export const kinds: Record<HandbookKind, { name: string; about: string }> = {
  component: { name: 'Components', about: 'What is inside, which numbers matter, and how each one fails.' },
  platform: { name: 'Microcontroller platforms', about: 'Nine families and boards, compared on the same six points.' },
  sensor: { name: 'Sensors', about: 'What they really measure, and what misleads them.' },
  actuator: { name: 'Actuators', about: 'Parts that move something, and the circuits that drive them.' },
  interface: { name: 'Interfaces', about: 'How chips and devices talk, and when to choose which.' },
  instrument: { name: 'Instruments', about: 'What each one shows, and how it can fool you.' },
}

type Row = [id: string, name: string, summary: string, topic: string, keywords?: string]
const rows: Record<HandbookKind, Row[]> = {
  component: [
    ['resistor', 'Resistor', 'Limits current and divides voltage. The most used part of all.', 'resistors-potentiometers', 'ohm pull-up divider tolerance'],
    ['capacitor', 'Capacitor', 'Stores a little charge, smooths a supply and blocks steady current.', 'capacitors-inductors', 'farad ceramic electrolytic decoupling'],
    ['inductor', 'Inductor', 'A coil that keeps its current flowing. The heart of every switching supply.', 'capacitors-inductors', 'henry coil choke ferrite'],
    ['diode', 'Diode', 'Lets current through in one direction only.', 'diodes-transistors', 'rectifier schottky flyback'],
    ['led', 'LED', 'A diode that gives light, and must be told how much current to take.', 'diodes-transistors', 'light-emitting diode'],
    ['zener-diode', 'Zener diode', 'Conducts backwards at a chosen voltage, as a limit or a reference.', 'circuit-protection', 'breakdown clamp tvs'],
    ['bjt', 'Bipolar transistor', 'A small current into the base controls a larger one through the collector.', 'transistor-circuits', 'npn pnp hfe transistor'],
    ['mosfet', 'MOSFET', 'A voltage on the gate opens a path. Almost no current is needed to keep it open.', 'transistor-circuits', 'gate threshold rds transistor'],
    ['operational-amplifier', 'Operational amplifier', 'Makes small voltages larger, by a factor set with two resistors.', 'op-amps', 'gain feedback'],
    ['voltage-comparator', 'Comparator', 'Answers one question: which of two voltages is higher?', 'op-amps', 'hysteresis open collector'],
    ['power-relay', 'Relay', 'A switch moved by a magnet, with nothing but air between the two circuits.', 'relays-switches', 'contact coil isolation'],
    ['mechanical-switch', 'Switches and buttons', 'Two pieces of metal that touch, bounce, and touch again.', 'relays-switches', 'button spdt bounce'],
    ['quartz-crystal', 'Crystals and oscillators', 'A vibrating slice of quartz that keeps a clock honest.', 'oscillators', 'ppm load capacitance'],
    ['voltage-regulator', 'Voltage regulator', 'Turns an unsteady voltage into a steady one.', 'power-regulation', 'ldo linear buck 7805'],
    ['power-management-ic', 'Power management IC', 'Several supplies, a charger and a referee for all of them on one chip.', 'battery-systems', 'pmic sequencing'],
  ],
  platform: [
    ['avr', 'AVR', 'Eight-bit chips that are simple enough to understand completely.', 'arduino', 'atmega328p attiny'],
    ['arduino-boards', 'Arduino', 'A board, a library and a community that make the first step easy.', 'arduino', 'uno ide sketch'],
    ['esp8266', 'ESP8266', 'The chip that made Wi-Fi cheap. Now replaced by its successors.', 'esp32', 'wifi nodemcu'],
    ['esp32-family', 'ESP32', 'Wi-Fi and Bluetooth in one chip with plenty of memory.', 'esp32', 'espressif idf wifi bluetooth'],
    ['stm32-family', 'STM32', 'Hundreds of Arm chips that share the same tools, from tiny to very fast.', 'stm32', 'st cortex cube'],
    ['raspberry-pi-pico', 'Raspberry Pi Pico', 'A small, cheap board with excellent documentation.', 'mcu-platforms', 'pico board micropython'],
    ['rp2040-chip', 'RP2040 and RP2350', 'Two cores, much memory, and small programmable machines at the pins.', 'mcu-platforms', 'pio raspberry'],
    ['cortex-m', 'Arm Cortex-M', 'Not a chip but a processor design, found in chips of dozens of makers.', 'mcu-platforms', 'arm m0 m4 m33 nvic'],
    ['risc-v-mcu', 'RISC-V microcontrollers', 'Chips with an instruction set that nobody has to pay for.', 'mcu-platforms', 'riscv esp32-c3 open'],
  ],
  sensor: [
    ['temperature-sensor', 'Temperature', 'From a resistor that dislikes heat to a chip that sends degrees.', 'sensor-integration', 'thermistor ntc tmp117 thermocouple'],
    ['humidity-sensor', 'Humidity', 'A film that soaks up water and changes a capacitor.', 'sensor-integration', 'bme280 moisture'],
    ['pressure-sensor', 'Pressure', 'A thin membrane that bends, and tells height as well as weather.', 'sensor-integration', 'barometer altitude'],
    ['air-quality-sensor', 'Air quality', 'Counts dust with light, or guesses how stuffy a room is.', 'sensor-integration', 'particles co2 voc'],
    ['gas-sensor', 'Gas', 'A hot film or a small chemical cell that reacts to a gas.', 'sensor-integration', 'mox electrochemical'],
    ['light-sensor', 'Light and photodiodes', 'Light becomes a tiny current, or a change of resistance.', 'sensor-integration', 'lux ldr photodiode opt3001'],
    ['infrared-sensor', 'Infrared and motion', 'Sees warmth that moves, or a beam that comes back.', 'sensor-integration', 'pir remote'],
    ['accelerometer', 'Accelerometer', 'A weight on tiny springs. It feels gravity even when still.', 'robot-sensors', 'mems tilt adxl345'],
    ['gyroscope', 'Gyroscope', 'Measures how fast something turns, and slowly loses its way.', 'robot-sensors', 'mems drift rotation'],
    ['magnetometer', 'Magnetometer', 'A compass that also notices every screw nearby.', 'robot-sensors', 'compass heading'],
    ['imu', 'IMU', 'Several motion sensors that make up for each other’s weaknesses.', 'robot-sensors', 'sensor fusion orientation'],
    ['proximity-sensor', 'Proximity', 'Is something there? With light, a magnetic field or a capacitor.', 'robot-sensors', 'inductive capacitive hall'],
    ['distance-sensor', 'Distance', 'Times the echo of a sound, or the flight of light.', 'robot-sensors', 'ultrasonic hc-sr04 time of flight'],
    ['force-sensor', 'Force and pressure pads', 'A layer that conducts better when it is pressed.', 'sensor-integration', 'fsr grip'],
    ['load-cell', 'Weight', 'Metal that bends by a hair, and four resistors that notice.', 'sensor-integration', 'strain gauge hx711 scale'],
    ['vibration-sensor', 'Vibration', 'Hears a bearing wear out weeks before it breaks.', 'sensor-integration', 'piezo condition monitoring'],
    ['touch-sensor', 'Touch', 'Your finger is one half of a capacitor.', 'sensor-integration', 'capacitive button'],
    ['position-sensor', 'Position and encoders', 'Counts slots, or measures an angle directly.', 'encoders', 'quadrature encoder potentiometer hall'],
    ['camera-sensor', 'Camera', 'Millions of light sensors, read row by row.', 'computer-vision', 'image cmos pixel'],
  ],
  actuator: [
    ['dc-motor', 'DC motor', 'Turns when you give it a voltage. Simple, strong and a little noisy.', 'motors-servos', 'brushed motor pwm'],
    ['servo-motor', 'Servo', 'A motor with gears, a sensor and a small controller that holds an angle.', 'motors-servos', 'rc servo pulse'],
    ['stepper-motor', 'Stepper motor', 'Moves in exact steps, and does not notice when it misses one.', 'motors-servos', 'nema microstepping'],
    ['brushless-motor', 'Brushless DC motor', 'The magnets turn and the coils stand still, so electronics must do the switching.', 'motors-servos', 'bldc esc foc drone'],
    ['solenoid', 'Solenoid', 'A coil that pulls a piece of iron: one short, strong movement.', 'actuators', 'valve lock'],
    ['linear-actuator', 'Linear actuator', 'A motor and a screw that push instead of turn.', 'actuators', 'screw stroke'],
    ['motor-driver', 'Motor driver and H-bridge', 'Four switches that decide direction, speed and braking.', 'motor-drivers', 'drv8833 h-bridge pwm'],
  ],
  interface: [
    ['uart-interface', 'UART', 'Two wires, no clock, and an agreement about speed.', 'uart', 'serial tx rx baud parity'],
    ['i2c-interface', 'I²C', 'Two wires for many chips, each with an address.', 'i2c', 'sda scl pull-up address'],
    ['spi-interface', 'SPI', 'Four wires, a clock, and data in both directions at once.', 'spi', 'mosi miso sclk chip select'],
    ['can-interface', 'CAN', 'A tough pair of wires on which the most urgent message wins.', 'can-bus', 'arbitration differential automotive'],
    ['usb-interface', 'USB', 'Data and power in one plug, with the computer in charge.', 'other-interfaces', 'host device enumeration type-c'],
    ['i2s-interface', 'I²S', 'Three wires that carry stereo sound between chips.', 'other-interfaces', 'audio word select dac'],
    ['jtag-interface', 'JTAG', 'A port that tests the solder joints of a board and debugs the chip.', 'jtag-swd', 'boundary scan tck tms'],
    ['swd-interface', 'SWD', 'Debugging an Arm chip through two wires.', 'jtag-swd', 'swdio swclk probe'],
    ['ethernet-interface', 'Ethernet', 'The cable that connects a device to a network over a hundred metres.', 'ethernet', 'phy rj45 magnetics'],
    ['pcie-interface', 'PCIe', 'Fast serial lanes between a processor and its cards.', 'bus-architecture', 'lane nvme gen'],
  ],
  instrument: [
    ['multimeter', 'Digital multimeter', 'One number at a time: volts, amps, ohms, and a beep for a connection.', 'multimeters-oscilloscopes', 'continuity voltage current'],
    ['oscilloscope', 'Oscilloscope', 'Draws how a voltage changes, down to millionths of a second.', 'multimeters-oscilloscopes', 'probe trigger bandwidth'],
    ['logic-analyser', 'Logic analyser', 'Records many digital lines and reads their messages for you.', 'hardware-debugging', 'protocol decode sigrok'],
    ['function-generator', 'Function generator', 'Makes a known signal, so that you can watch what a circuit does to it.', 'multimeters-oscilloscopes', 'sine square waveform'],
    ['bench-supply', 'Bench power supply', 'A supply with a voltage knob, and a current limit that saves boards.', 'multimeters-oscilloscopes', 'current limit constant'],
    ['usb-analyser', 'USB analyser', 'Shows what a plug and a computer really say to each other.', 'other-interfaces', 'packets enumeration'],
    ['debug-probe', 'JTAG and SWD debug probe', 'Stops a chip in the middle of its program and looks inside.', 'hardware-debugging', 'breakpoint gdb openocd st-link'],
  ],
}
export const handbook: HandbookSummary[] = (Object.keys(rows) as HandbookKind[]).flatMap((kind) => rows[kind].map(([id, name, summary, topic, keywords]) => ({ id, kind, name, summary, topic, keywords })))
const byId = new Map(handbook.map((x) => [x.id, x]))
export const getHandbook = (id: string) => byId.get(id)
export const handbookHref = (x: Pick<HandbookSummary, 'id'>) => `/engineering/handbook/${x.id}`
