import type { Level } from '@/content'
import { room } from './rooms'
import type { ExperimentSummary, LabRoomId } from './types'

type Row = [id: string, title: string, question: string, summary: string, minutes: number, level: Level, topics: string[], after?: string[]]
const rows: Record<LabRoomId, Row[]> = {
  electronics: [
    ['led-circuit', 'Build an LED circuit', 'Why does an LED need a resistor?', 'Join a battery, a resistor and an LED, and choose a safe current.', 10, 1, ['voltage-current-resistance', 'resistors-potentiometers']],
    ['ohms-law', 'Experiment with Ohm’s law', 'What happens to the current when you double the voltage?', 'Change voltage and resistance, measure, and find the rule.', 12, 1, ['ohms-law', 'power-energy', 'voltage-current-resistance'], ['led-circuit']],
    ['series-parallel', 'Compare series and parallel', 'Why does one broken lamp not darken the whole house?', 'Join the same lamps in two ways, and break one.', 12, 2, ['series-parallel', 'ohms-law'], ['ohms-law']],
    ['voltage-divider', 'Build a voltage divider', 'How do you make 3 volts out of 9?', 'Share a voltage between two resistors, and see what a load does to it.', 14, 2, ['series-parallel', 'circuit-analysis', 'resistors-potentiometers'], ['series-parallel']],
    ['transistor-switch', 'Switch with a transistor', 'How can a tiny current control a large one?', 'Let a small base current turn an LED on, and find out when it is not enough.', 15, 2, ['diodes-transistors', 'relays-switches'], ['led-circuit']],
    ['waveforms', 'Read an oscilloscope', 'What does a voltage do when nobody is looking?', 'Generate four waveforms, and measure frequency, period and amplitude.', 15, 2, ['multimeters-oscilloscopes', 'ac-dc', 'analog-digital-signals'], ['ohms-law']],
    ['rc-charging', 'Charge a capacitor', 'How do you make a circuit wait?', 'Watch a capacitor fill and empty, and choose the time it takes.', 14, 2, ['capacitors-inductors', 'circuit-analysis'], ['voltage-divider']],
    ['rectifier', 'Turn AC into DC', 'What does a one-way street do to a wave?', 'Cut a sine wave in half with a diode, and compare both sides.', 14, 2, ['diodes-transistors', 'ac-dc', 'power-regulation'], ['waveforms']],
  ],
  'circuit-design': [
    ['design-indicator', 'Design an indicator for 12 V', 'Which resistor survives in a car?', 'Two LEDs, one supply, and limits for current and heat.', 15, 2, ['circuit-analysis', 'power-energy', 'resistors-potentiometers'], ['led-circuit', 'ohms-law']],
    ['design-filter', 'Design a low-pass filter', 'How do you keep the hum and lose the hiss?', 'Choose a resistor and a capacitor so that low tones pass and high ones do not.', 18, 3, ['capacitors-inductors', 'circuit-analysis'], ['waveforms', 'rc-charging']],
    ['design-relay-driver', 'Drive a relay safely', 'Why does switching off a coil destroy a transistor?', 'Let a weak signal move a relay, and tame the voltage spike it makes.', 18, 3, ['relays-switches', 'diodes-transistors', 'capacitors-inductors'], ['transistor-switch']],
    ['design-supply', 'Design a small power supply', 'How smooth is smooth enough?', 'Turn AC into DC with less than one volt of ripple.', 18, 3, ['power-regulation', 'ac-dc', 'capacitors-inductors'], ['rectifier']],
  ],
  'digital-logic': [
    ['logic-gates', 'Build with logic gates', 'What can you decide with two switches?', 'Wire up gates, complete their truth tables, and combine two of them.', 12, 2, ['logic-gates', 'truth-tables', 'boolean-algebra']],
    ['binary-adder', 'Build a binary adder', 'How do switches learn to add?', 'From two gates to a circuit that adds two-digit binary numbers.', 18, 2, ['combinational-circuits', 'number-bases', 'logic-gates'], ['logic-gates']],
    ['binary-subtraction', 'Subtract by adding', 'How does a computer subtract without a subtractor?', 'Turn the adder into a subtractor with one more signal.', 16, 3, ['combinational-circuits', 'data-representation'], ['binary-adder']],
    ['simple-alu', 'Build a simple ALU', 'How does a processor choose what to calculate?', 'Four operations work side by side, and a multiplexer picks one.', 18, 3, ['alu-control-unit', 'multiplexers', 'combinational-circuits'], ['binary-adder']],
    ['four-bit-counter', 'Count with flip-flops', 'How does a circuit remember where it was?', 'Build a counter from flip-flops, and read it on a display.', 18, 2, ['counters', 'flip-flops-registers', 'clock-signals'], ['logic-gates']],
    ['memory-register', 'Store a number', 'When exactly does memory change?', 'Load a register, and see why it ignores you between clock edges.', 14, 2, ['flip-flops-registers', 'sequential-circuits', 'cpu-registers'], ['four-bit-counter']],
    ['state-machine', 'Build a traffic light', 'How does a machine know what comes next?', 'Two flip-flops and a few gates walk through a fixed sequence.', 20, 3, ['finite-state-machines', 'sequential-circuits', 'digital-circuit-design'], ['four-bit-counter']],
  ],
  'computer-architecture': [
    ['run-a-program', 'Run a program', 'What happens in a single step?', 'Follow six instructions through a small processor, stage by stage.', 14, 2, ['fetch-decode-execute', 'cpu-architecture', 'cpu-registers']],
    ['loops-and-jumps', 'Loop with jumps', 'How does a processor repeat something?', 'Compare, jump back, and stop at the right moment.', 16, 2, ['instruction-sets', 'alu-control-unit', 'fetch-decode-execute'], ['run-a-program']],
    ['memory-and-pointers', 'Walk through memory', 'How does a program find the next value?', 'Let a register hold an address, and add up a list.', 18, 3, ['ram-rom', 'instruction-sets', 'bus-architecture'], ['loops-and-jumps']],
    ['write-a-program', 'Multiply without multiplying', 'How do you do what the processor cannot?', 'Write a program for something that S16 has no instruction for.', 20, 3, ['source-to-machine-code', 'instruction-sets'], ['loops-and-jumps']],
  ],
  assembly: [
    ['riscv-first-program', 'Your first RISC-V program', 'What does a line of assembly become?', 'Three instructions, their machine code, and the registers they change.', 14, 3, ['assembly-programming', 'instruction-sets', 'cpu-registers'], ['run-a-program']],
    ['riscv-loop', 'Loops and decisions', 'How does a processor do something ten times?', 'Add the numbers from 1 to 10 with a branch that jumps back.', 16, 3, ['assembly-programming', 'fetch-decode-execute'], ['riscv-first-program']],
    ['riscv-bytes', 'Words and bytes in memory', 'Which end of a number comes first?', 'Store a word, read it back byte by byte, and walk through a list.', 16, 3, ['assembly-programming', 'data-representation', 'ram-rom'], ['riscv-first-program']],
    ['riscv-function', 'Call a function', 'How does a program find its way back?', 'Arguments, a result, and a register that must be saved.', 18, 3, ['assembly-programming', 'memory-management'], ['riscv-loop']],
    ['riscv-recursion', 'A function that calls itself', 'Why does the stack grow?', 'Factorial, with one stack frame for each call, and what happens when the frames run out.', 18, 3, ['assembly-programming', 'memory-management'], ['riscv-function']],
    ['riscv-system-call', 'Ask the system', 'How does a program print without knowing the screen?', 'Hand a text to the system with one instruction, and end the program properly.', 14, 3, ['system-calls', 'assembly-programming', 'user-kernel-space'], ['riscv-bytes']],
  ],
  microcontroller: [
    ['blink', 'Blink an LED', 'How does a line of text switch on a light?', 'Wire an LED to a pin, and write the first program everyone writes.', 12, 2, ['gpio', 'arduino', 'what-is-embedded'], ['led-circuit']],
    ['read-button', 'Read a button', 'Why does an open wire say yes and no at once?', 'Read a push button, and learn what a pull-up resistor is for.', 14, 2, ['gpio', 'sensor-integration'], ['blink']],
    ['read-analog', 'Read an analog value', 'How does a voltage become a number?', 'Turn a knob, and watch the converter count from 0 to 1023.', 14, 2, ['adc-dac', 'analog-digital-signals', 'resistors-potentiometers'], ['blink', 'voltage-divider']],
    ['pwm-brightness', 'Dim an LED with PWM', 'How do you make half of on?', 'Switch so fast that the eye sees an average.', 14, 2, ['pwm', 'timers-interrupts'], ['blink']],
    ['servo', 'Move a servo', 'How do you tell a motor an angle?', 'Turn a knob, and let an arm follow it.', 14, 2, ['actuators', 'pwm', 'motors-servos'], ['read-analog']],
    ['temperature-sensor', 'Read a temperature sensor', 'How warm is 710 millivolts?', 'Connect a sensor, and turn its voltage into degrees.', 16, 2, ['sensor-integration', 'adc-dac'], ['read-analog']],
    ['show-readings', 'Show it on a display', 'How do four wires carry a sentence?', 'Send readings to an LCD over the I²C bus.', 16, 2, ['i2c', 'sensor-integration'], ['temperature-sensor']],
    ['automation-rule', 'Make an automatic night light', 'When should a machine act on its own?', 'Combine light and motion into one rule that does not flicker.', 20, 2, ['sensor-integration', 'actuators', 'firmware-development'], ['read-analog', 'read-button']],
  ],
  networking: [
    ['simple-lan', 'Build a simple LAN', 'What do two computers need to talk?', 'Connect three computers with a switch, give them addresses, and say hello.', 14, 2, ['networking-fundamentals', 'ethernet', 'ip-addressing']],
    ['switch-forwarding', 'See how a switch learns', 'Who told the switch where everyone lives?', 'Watch a table of addresses fill, one frame at a time.', 14, 2, ['mac-addresses', 'routing-switching', 'ethernet'], ['simple-lan']],
    ['arp-resolution', 'Follow an ARP request', 'Who has this address?', 'See how a computer finds the hardware address behind an IP address.', 12, 2, ['arp', 'mac-addresses'], ['simple-lan']],
    ['ip-addressing', 'Understand IP addresses', 'Near or far?', 'Find the wrong mask, and see how it changes what a computer believes.', 15, 2, ['ip-addressing', 'ipv4-ipv6'], ['simple-lan']],
    ['subnetting', 'Split a network', 'How do you cut 256 addresses into pieces?', 'Divide one network into two, and join them with a router.', 20, 3, ['subnetting', 'ip-addressing'], ['ip-addressing', 'router-forwarding']],
    ['router-forwarding', 'Forward packets with routers', 'How does a packet find a network it has never seen?', 'Fill in routing tables, and watch what changes at every hop.', 18, 2, ['routing-switching', 'ip-addressing', 'data-across-internet'], ['simple-lan', 'arp-resolution']],
    ['vlans', 'Separate a switch with VLANs', 'Can one switch be two?', 'Keep guests and staff apart on the same box.', 15, 3, ['vlans', 'routing-switching'], ['switch-forwarding']],
    ['dhcp-assignment', 'Get an address by DHCP', 'Who gives a new device its address?', 'Follow four messages that set up a computer without any typing.', 12, 2, ['dhcp', 'ip-addressing'], ['simple-lan']],
    ['dns-resolution', 'Look up a name with DNS', 'Where is www.example.com?', 'Ask for a name, and see what fails when nobody answers.', 14, 2, ['dns', 'http-https'], ['router-forwarding']],
    ['tcp-handshake', 'Observe a TCP handshake', 'How do two machines agree to talk?', 'Three messages, two numbers, and what happens when one gets lost.', 15, 2, ['tcp-udp', 'http-https'], ['router-forwarding']],
    ['udp-messages', 'Send without asking: UDP', 'What if nobody says “received”?', 'Lose a message on purpose, and see who notices.', 12, 2, ['tcp-udp'], ['tcp-handshake']],
    ['nat-gateway', 'Share one address with NAT', 'How do ten devices use one public address?', 'Watch a gateway rewrite addresses, and keep a list.', 16, 2, ['nat', 'modems-routers', 'ipv4-ipv6'], ['router-forwarding', 'dhcp-assignment']],
    ['firewall-rules', 'Write firewall rules', 'What should be let in?', 'Allow the web server, refuse the rest, and mind the order.', 18, 2, ['firewalls', 'tcp-udp'], ['tcp-handshake']],
  ],
  wireless: [
    ['radio-waves', 'Measure a radio wave', 'How long is a radio wave?', 'Change frequency and amplitude, and see how big an antenna must be.', 10, 1, ['frequency-wavelength', 'em-waves', 'amplitude-phase']],
    ['signal-strength', 'Lose a signal', 'Why is the Wi-Fi weak in the kitchen?', 'Move away from the transmitter, and put walls in between.', 15, 2, ['signal-propagation', 'rf-fundamentals', 'wifi-communication'], ['radio-waves']],
    ['modulation', 'Put bits on a wave', 'How does a wave carry a word?', 'Send text in three ways through noise, and count the mistakes.', 16, 2, ['modulation', 'amplitude-phase'], ['radio-waves']],
    ['antenna-direction', 'Turn an antenna', 'Does it matter how you hold it?', 'Rotate two antennas, and find the angle where the signal disappears.', 12, 2, ['antennas'], ['signal-strength']],
    ['interference', 'Drown out a neighbour', 'Why does more power not always help?', 'Two transmitters on one frequency compete for one receiver.', 14, 2, ['interference', 'spectrum-allocation'], ['signal-strength']],
    ['wifi-channels', 'Choose a Wi-Fi channel', 'Which channel should you take?', 'Find room between the neighbours in the 2.4 GHz band.', 14, 3, ['wifi-communication', 'wifi-standards', 'interference'], ['interference']],
    ['bluetooth-hopping', 'Hop with Bluetooth', 'How does Bluetooth survive next to Wi-Fi?', 'Jump between 79 channels, and learn to avoid the busy ones.', 12, 3, ['bluetooth-communication', 'bluetooth'], ['interference']],
    ['nfc-coupling', 'Hold a card to a reader', 'Why does contactless payment need contact, almost?', 'Power a chip through a magnetic field, and see how fast it fades.', 10, 2, ['nfc-rfid'], ['radio-waves']],
    ['rfid-range', 'Read a tag from afar', 'How does a label without a battery answer?', 'Find what limits the range of a passive UHF tag.', 14, 2, ['nfc-rfid', 'rf-fundamentals'], ['nfc-coupling', 'signal-strength']],
    ['cellular-handover', 'Drive between masts', 'When should a phone change sides?', 'Drive along a road, and stop the phone from changing its mind.', 14, 3, ['cellular-architecture', 'cellular-networks'], ['signal-strength']],
  ],
  iot: [
    ['temperature-monitoring', 'Monitor a temperature', 'How does a number get from a sensor to a phone?', 'Build the whole chain, and follow one reading through it.', 16, 2, ['iot-architecture', 'iot-sensors-actuators', 'what-is-iot']],
    ['mqtt-messaging', 'Send messages with MQTT', 'How do devices talk without knowing each other?', 'Use topics, wildcards and a broker, and survive a bad radio link.', 18, 2, ['mqtt', 'device-to-cloud'], ['temperature-monitoring']],
    ['smart-lighting', 'Switch a lamp with a rule', 'Who decides when the light goes on?', 'Connect a light sensor, a rule and a lamp.', 16, 2, ['home-automation', 'iot-sensors-actuators'], ['mqtt-messaging']],
    ['motion-detection', 'Detect motion', 'Why does this sensor not wait its turn?', 'Compare reporting at once with reporting every few seconds.', 14, 2, ['iot-sensors-actuators', 'smart-cameras'], ['temperature-monitoring']],
    ['door-sensor', 'Build a smart door sensor', 'What should happen when a door opens at night?', 'Send one event to a siren and a record.', 14, 2, ['smart-home-ecosystems', 'iot-sensors-actuators'], ['motion-detection']],
    ['environment-monitoring', 'Watch the air in two rooms', 'How do you keep twenty sensors apart?', 'Name topics so that one rule and one filter serve every room.', 18, 2, ['iot-architecture', 'iot-cloud-integration'], ['mqtt-messaging']],
    ['remote-control', 'Control a device from afar', 'What happens between your thumb and the lamp?', 'Send a command from an app, and count the stops.', 14, 2, ['device-to-cloud', 'smart-appliances'], ['smart-lighting']],
    ['sensor-to-cloud', 'Keep data through an outage', 'What happens to a reading when the internet is gone?', 'Cut the line, and make the hub remember.', 16, 3, ['device-to-cloud', 'edge-computing'], ['mqtt-messaging']],
    ['device-to-device', 'Let two devices talk directly', 'Does a light switch need a server?', 'Join a sensor and a lamp by one radio link, and nothing else.', 12, 2, ['device-to-device'], ['motion-detection']],
    ['local-or-cloud', 'Decide at home or in the cloud', 'Where should the rule live?', 'Run the same rule in both places, and time it.', 16, 3, ['edge-computing', 'home-automation', 'iot-cloud-integration'], ['smart-lighting', 'sensor-to-cloud']],
  ],
  robotics: [
    ['two-wheels', 'Move a two-wheeled robot', 'How do two wheels steer?', 'Drive forwards, turn, and come back to where you started.', 14, 1, ['robotics-fundamentals', 'robot-movement']],
    ['motor-speed', 'Control the speed of motors', 'Why does it not drive straight?', 'One motor is weaker. Measure it, and make up for it.', 16, 2, ['motors-servos', 'motor-drivers', 'encoders'], ['two-wheels']],
    ['obstacle-robot', 'Avoid obstacles', 'How does a robot see a wall?', 'Program a robot that measures, decides and turns away.', 20, 2, ['robot-sensors', 'microcontroller-robots'], ['two-wheels']],
    ['line-follower', 'Follow a line', 'How little does a robot need to see?', 'Five light sensors, one line, and a loop round the floor.', 18, 2, ['robot-sensors', 'control-systems'], ['two-wheels']],
    ['feedback-loop', 'Close a feedback loop', 'What is the difference between hoping and checking?', 'Hold a distance to a wall, first blindly and then with a sensor.', 16, 2, ['control-systems'], ['obstacle-robot']],
    ['pid-control', 'Tune a PID controller', 'How do you correct without overdoing it?', 'Turn three knobs, and watch the error fade or grow.', 22, 3, ['pid-control', 'control-systems'], ['line-follower', 'feedback-loop']],
    ['kinematics', 'Predict a curve', 'Where will it be in three seconds?', 'Calculate a circle from two wheel speeds, and then drive it.', 18, 3, ['kinematics', 'robot-movement'], ['two-wheels']],
  ],
  'hardware-security': [
    ['firmware-integrity', 'Check firmware integrity', 'How do you notice one changed letter?', 'Compare a checksum, a hash and a signature, and see which ones can be fooled.', 14, 2, ['cryptography-basics', 'firmware-security']],
    ['secure-boot', 'Start only what you trust', 'What stops a changed program from starting?', 'Follow a chain of checks from the chip to the app, and break it.', 16, 3, ['secure-boot', 'boot-sequence'], ['firmware-integrity']],
    ['root-of-trust', 'Find the root of trust', 'Who checks the checker?', 'Put the key in the wrong place, and lose everything it protects.', 14, 3, ['root-of-trust', 'secure-boot'], ['secure-boot']],
    ['device-identity', 'Prove who you are', 'How does a server know a real device?', 'Try a name, a shared key and a separate key against three impostors.', 15, 3, ['device-identity', 'iot-security'], ['firmware-integrity']],
    ['tpm-sealing', 'Lock a key to the software', 'How can a chip know that something changed?', 'Extend a register, seal a key, and change one version number.', 16, 3, ['tpm', 'encryption-hardware'], ['secure-boot']],
    ['debug-ports', 'Close the workshop door', 'What does a forgotten connector give away?', 'Compare an open, a locked and a closed debug port, with and without encryption.', 12, 3, ['debug-security', 'jtag-swd', 'encryption-hardware'], ['root-of-trust']],
    ['firmware-update', 'Update without risk', 'What can go wrong while a device renews itself?', 'Meet four troubles with an update, and switch on the answer to each.', 16, 3, ['ota-updates', 'firmware-security', 'iot-security'], ['secure-boot']],
    ['threat-model', 'Model the threats to a lock', 'Which risk deserves your money first?', 'Compare six threats to a smart lock, and spend a small budget well.', 18, 3, ['hardware-threat-modelling', 'attack-surfaces'], ['device-identity']],
  ],
}
export const experiments: ExperimentSummary[] = Object.entries(rows).flatMap(([lab, list]) => list.map(([id, title, question, summary, minutes, level, topics, after]) => ({ id, lab: lab as LabRoomId, sim: room(lab as LabRoomId).sim, title, question, summary, minutes, level, topics, after })))
export const getExperiment = (id: string) => experiments.find((e) => e.id === id)
export const experimentsIn = (lab: string) => experiments.filter((e) => e.lab === lab)
export const experimentsOn = (topic: string) => experiments.filter((e) => e.topics.includes(topic))
export const experimentHref = (e: Pick<ExperimentSummary, 'id' | 'lab'>) => `/lab/${e.lab}/${e.id}`
