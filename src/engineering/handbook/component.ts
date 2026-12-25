import type { HandbookEntry } from '../types'
import { cite, entry, lab, v } from './write'

export default [
  entry('resistor', {
    inside: 'A thin film of metal or carbon on a ceramic body, with a cap at each end. A laser cuts a groove into the film until the value is right. Flat chip resistors on boards are built the same way, only smaller.',
    works: 'Electrons bump their way through the film and lose energy as heat. The voltage across it is current times resistance, whatever the direction and whatever the frequency, within reason.',
    numbers: '**Value** in ohms. **Tolerance**, how far a real one may be off: 1% is normal today. **Power rating**, how much heat it can lose, stated at a certain temperature and reduced above it. **Temperature coefficient** in ppm for each kelvin. **Highest voltage**, which small chips reach before their power limit when the value is large.',
    circuits: 'In series with an LED to set its current. Two in a row as a **voltage divider**. From a pin to the supply as a [[pull-up]]. A very small one in the supply line, to measure current by its voltage drop.',
    choose: 'Calculate the value, then take the next one in the E24 series: 1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1. Calculate the heat with P = I²R, and choose a rating of at least twice that. Then check the voltage.',
    used: 'Everywhere. A phone holds hundreds of them.',
    fails: 'Too much heat burns the film, and it usually ends up open: no current at all. Cracks from a bent board do the same. A slow drift upwards is the quieter kind of failure.',
  }, [['Ohm’s law, in motion', v('ohms-law')], ['Calculate a divider', '/engineering/design/voltage-divider'], ['Build a divider', lab('electronics', 'voltage-divider')]], [cite('crcw', 'Power ratings, voltage limits and tolerances of chip resistors.')], {
    part: 'CRCW0603, a chip resistor of 1.6 by 0.8 mm', source: cite('crcw', 'All values in this table.'), rows: [['Rated power at 70 °C', '0.10 W', 'Above 70 °C it must be loaded less. On a warm board, plan with half.'], ['Highest working voltage', '75 V', 'For large values this limit arrives before the power limit.'], ['Tolerance', '1% or 5%', 'Two 1% resistors in a divider can shift its output by about 1% if they are equal, and by up to 2% if they are very different.']] }),
  entry('capacitor', {
    inside: 'Two conductors with an insulator between them. In a ceramic chip these are hundreds of thin layers. In an electrolytic can they are two rolled foils with a wet film between them, and one side must stay positive.',
    works: 'Charge collects on both sides and pulls across the gap. The voltage rises as charge flows in, so it can never jump. Changing current gets through, steady current does not.',
    numbers: '**Capacitance** in farads, usually µF, nF or pF. **Rated voltage**. **[[esr|ESR]]**, the small resistance inside. **Dielectric**: C0G stays exact, X7R and X5R hold much more but change with temperature and voltage. **Ripple current** and lifetime for electrolytic types.',
    circuits: 'Beside every chip as [[decoupling]]. After a rectifier, to fill the gaps. With a resistor as a filter or a delay. In series, to let a signal through and hold back its steady part.',
    choose: 'Work out how much charge is needed: C = I · t / ΔV. Take a voltage rating well above the supply, often twice. For X7R and X5R look up how much is left at your voltage: a 10 µF part can have less than half of it. The maker’s curves show it.',
    used: 'Supplies, filters, timers, touch keys, camera flashes and memory cells.',
    fails: 'Ceramic parts crack when a board bends, and then often short. Electrolytic ones dry out over years, faster when hot, and lose capacity. Connected backwards, or above their voltage, they can burst. Large ones stay charged after power is off.',
  }, [['See it charge', lab('electronics', 'rc-charging')], ['Select a capacitor', '/engineering/design/bulk-capacitor'], ['Lesson: filters', '/learn/filters-and-resonance']], [cite('dcBias', 'Capacitance of X5R and X7R parts falls with DC voltage, and that of C0G parts does not.')]),
  entry('inductor', {
    inside: 'A coil of wire, usually around a core of ferrite or iron powder. The core gathers the magnetic field, so that fewer turns are needed.',
    works: 'Current builds a magnetic field, and the field resists every change of the current. Switch the current off, and the coil raises its voltage as far as it must to keep it flowing.',
    numbers: '**Inductance** in henries, usually µH. **Saturation current**: above it the core is full, the inductance collapses, and the current shoots up. **Wire resistance**, which becomes heat. **Self-resonant frequency**, above which it behaves like a capacitor.',
    circuits: 'As the energy store of a [[buck|buck]] or boost converter. With a capacitor as a filter for a supply. As a ferrite bead, which turns fast noise into heat.',
    choose: 'For a converter, choose the inductance for a ripple of about 20 to 40% of the output current. The saturation current must be above the highest peak, with margin for heat. Shielded types disturb their neighbours less.',
    used: 'Every switching supply, radio circuits, motors and wireless chargers.',
    fails: 'It saturates when it is too small, and the transistor beside it dies first. Vibration breaks leads. A coil that whines has loose turns moved by the current.',
  }, [['How each part behaves', v('basic-parts')], ['Lesson: switching converters', '/learn/switching-converters'], ['Plan a supply', '/engineering/design/regulated-supply']], [cite('buckCalc', 'How inductance and ripple current are chosen for a step-down converter.')]),
  entry('diode', {
    inside: 'A crystal with a p side and an n side. A ring on the package marks the cathode, the end that current leaves by. Schottky diodes have metal against silicon instead.',
    works: 'Forwards, about 0.6 to 0.7 volts open the junction, and current rises steeply from there. Backwards, only a trace flows, until the voltage breaks through.',
    numbers: '**Forward voltage** at a stated current. **Highest reverse voltage**. **Average and peak current**. **Reverse recovery time**: how long it still conducts after the voltage has turned round. **Leakage**, which grows quickly with heat.',
    circuits: 'One, two or four as a rectifier. Backwards across a coil as a flyback diode. From a signal to the supply rails as a clamp. In the supply line against wrong polarity.',
    choose: 'Current and reverse voltage with a margin of at least two. For fast switching take a Schottky or a fast type. For low loss a Schottky: about 0.3 to 0.5 volts. For mains frequency a plain rectifier is enough.',
    used: 'Chargers, solar panels, relay drivers, and the protection inside almost every chip.',
    fails: 'Too much current melts the junction, and it usually shorts. Too much reverse voltage does the same. A slow diode in a fast converter gets hot although its current rating looks sufficient.',
  }, [['Inside a diode', v('pn-junction')], ['Turn AC into DC', lab('electronics', 'rectifier')], ['Protecting a circuit', '/learn/protecting-a-circuit']], [cite('d1n4148', 'Limits and recovery time of a small-signal diode.'), cite('d1n4001', 'Limits of a mains rectifier.')], {
    part: '1N4148, a small fast diode', source: cite('d1n4148', 'All values in this table.'), rows: [['Forward voltage at 10 mA', '1 V at most', 'Typical parts show less. Plan with the guaranteed figure.'], ['Repetitive peak reverse voltage', '100 V', 'Fine beside a 12 V relay. Not for the mains.'], ['Average forward current', '150 mA', 'Too little for most motors. A 1N4001 carries 1 A.'], ['Reverse recovery time', '8 ns, or 4 ns, depending on the test', 'The same part has two figures because two tests are described. Always read the conditions.']] }),
  entry('led', {
    inside: 'A tiny crystal in a clear or coloured dome. White ones are blue crystals under a yellow layer. The longer leg is the anode.',
    works: 'Electrons and holes meet in the junction and give their energy away as light. The colour depends on the material, and so does the voltage.',
    numbers: '**Forward voltage**: about 1.8 to 2.3 volts for red, about 3 volts for blue and white. **Highest steady current**, often 20 to 30 mA for small ones. **Brightness** in millicandela at a stated current. **Reverse voltage**, which is small: often only 5 volts.',
    circuits: 'With a series resistor from a pin. In a string from a constant-current driver. Dimmed with [[pwm|PWM]] through a transistor.',
    choose: 'Take the brightness you need at the current you can afford. Modern indicator LEDs are bright at 1 or 2 mA. Check that the supply is well above the forward voltage, or the current will depend on every small change.',
    used: 'Indicators, screens, room lights, remote controls, and light barriers.',
    fails: 'Without a resistor the current runs away and the crystal burns. Heat makes it dimmer over the years. Connected backwards to more than a few volts, it breaks down.',
  }, [['Drive an LED', '/engineering/design/led-resistor'], ['Build it', lab('electronics', 'led-circuit')], ['Project: LED circuit', '/engineering/projects/led-circuit']], [cite('redLed', 'Forward voltage and current limits of a common red LED.')], {
    part: 'WP7113ID, a red 5 mm LED', source: cite('redLed', 'All values in this table.'), rows: [['Forward voltage at 10 mA', '1.9 V typical, 2.3 V at most', 'Two LEDs from one bag can differ by some tenths of a volt.'], ['Highest steady current', '30 mA', 'This is where damage may begin, not where to use it. 5 to 10 mA is plenty.'], ['Highest reverse voltage', '5 V', 'An LED connected backwards to 9 V may be damaged.'], ['Power', '75 mW', 'At 30 mA and 2.3 V you are at 69 mW, almost at the edge.']] }),
  entry('zener-diode', {
    inside: 'A diode whose crystal is doped so strongly that it breaks through at a chosen reverse voltage, without damage as long as the current is limited.',
    works: 'Forwards it is an ordinary diode. Backwards nothing flows until the Zener voltage is reached. Then it conducts, and holds the voltage almost still.',
    numbers: '**Zener voltage** at a stated test current. **Power**. **Dynamic resistance**: how much the voltage still moves with the current. **Temperature drift**, which is smallest for types around 5 to 6 volts.',
    circuits: 'With a resistor in front as a simple reference. From a signal to ground as a limit. Its close relatives, TVS diodes, are made to swallow short strong pulses.',
    choose: 'Take the voltage you want to hold or must not pass. Calculate the resistor so that enough current remains at the lowest input. Then calculate the heat at the highest input with no load. For static and surges use a TVS diode, not a Zener.',
    used: 'Voltage limits at inputs, gate protection of MOSFETs, simple references.',
    fails: 'Without a resistor it carries whatever the supply gives, and dies. As a regulator it wastes current all the time, which is why regulators have replaced it for supplies.',
  }, [['Protecting a circuit', '/learn/protecting-a-circuit'], ['Topic: circuit protection', '/explore/electronics/circuit-protection']], [cite('zener', 'Zener voltages, test currents and limits of the 1N47xx series.')], {
    part: '1N4733A, 5.1 V', source: cite('zener', 'All values in this table.'), rows: [['Zener voltage at 49 mA', '5.1 V', 'The voltage holds only near its test current. At 1 mA it is lower.'], ['Highest steady current', '178 mA', 'Follows from the power limit. The resistor in front has to keep it well below that.'], ['Dynamic resistance', '7 Ω', 'Another 10 mA move the voltage by about 0.07 V.']] }),
  entry('bjt', {
    inside: 'Three layers of doped silicon: emitter, base and collector. In an NPN type the middle one is p-type and extremely thin.',
    works: 'A small current from base to emitter lets a much larger one flow from collector to emitter. The base needs about 0.6 to 0.7 volts first. The ratio of the two currents is called gain, or hFE.',
    numbers: '**Highest collector current** and **voltage**. **Gain**, which varies widely between parts and with current. **Saturation voltage**: what is left between collector and emitter when it is fully on. **Power** and heat.',
    circuits: 'As a switch for relays and LEDs, with a base resistor. As an amplifier with a set resting point. Two in a row, called a Darlington pair, for a very high gain and a higher loss.',
    choose: 'For a switch, take a collector current rating of at least twice the load. Then ignore the typical gain: divide the load current by 10, or by 20, to get the base current, because that is how the saturation voltage is specified. Above roughly half an ampere a MOSFET is usually better.',
    used: 'Small switches, audio, sensors, and inside many analog chips.',
    fails: 'Too little base current leaves it half open, and it gets hot. Too much heat makes it conduct more, and get hotter still. A coil without a flyback diode kills it at the first switch-off.',
  }, [['See it switch', v('transistor-switch')], ['Design a switch', '/engineering/design/transistor-switch'], ['Lesson: transistor switch', '/learn/designing-a-transistor-switch']], [cite('p2n2222', 'Gain and saturation at several currents.')], {
    part: 'P2N2222A, NPN', source: cite('p2n2222', 'All values in this table.'), rows: [['Highest collector current', '600 mA', 'A limit, not a target.'], ['Gain at 150 mA and 10 V', '100 to 300', 'A factor of three between two good parts. Never design for one exact gain.'], ['Saturation voltage at 150 mA with 15 mA into the base', '0.3 V at most', 'The test uses a tenth of the load current. So should you.'], ['Saturation voltage at 500 mA with 50 mA into the base', '1.0 V at most', 'Half a watt of heat, in a package the size of a pea.']] }),
  entry('mosfet', {
    inside: 'Source and drain, two doped regions, with a gate above the gap between them. The gate is insulated by a layer of glass a few nanometres thick. Every power MOSFET also contains a diode from source to drain.',
    works: 'A voltage on the gate pulls charge into the gap and opens a channel. Because the gate touches nothing, no current is needed to hold it, only a short pulse to fill or empty it.',
    numbers: '**Highest drain voltage** and **current**. **On-resistance** at a stated gate voltage. **Threshold voltage**, where it only just begins to conduct. **Gate charge**, which decides how fast it can switch. **Highest gate voltage**, often 20 volts, sometimes much less.',
    circuits: 'N-type between load and ground, the simplest strong switch. P-type between supply and load. Four of them as an [[h-bridge|H-bridge]]. Two in a [[buck]].',
    choose: 'Look at the on-resistance **at the voltage your pin gives**. A part that promises 35 milliohms at 10 volts may hardly conduct at 3.3. Heat is I² times that resistance. Add a resistor from gate to ground, so that it stays off while the controller starts.',
    used: 'Motor drivers, chargers, dimmers, and in the billions inside processors.',
    fails: 'Static destroys the glass under the gate. Half open for too long, it overheats. The threshold voltage is often mistaken for the voltage that turns it on. At threshold it passes a fraction of a milliampere.',
  }, [['Inside a MOSFET', '/learn/inside-a-mosfet'], ['See it switch', v('transistor-switch')], ['Drive a relay safely', lab('circuit-design', 'design-relay-driver')]], [cite('fqp30n06l', 'Resistance and threshold of a logic-level power MOSFET.'), cite('bss138', 'The same for a small one.'), cite('gateDrive', 'Gate charge and switching.')], {
    part: 'FQP30N06L, N-type, logic level', source: cite('fqp30n06l', 'All values in this table.'), rows: [['Highest drain voltage', '60 V', 'Good for 12 and 24 V systems, with room for spikes.'], ['Threshold voltage', '1.0 to 2.5 V', 'Measured at 0.25 mA. It says where the door opens a crack, not where it is open.'], ['On-resistance with 5 V at the gate', '35 mΩ typical, 45 mΩ at most', 'At 3 A that is at most 0.4 W. No heat sink needed.'], ['On-resistance with 10 V at the gate', '27 mΩ typical, 35 mΩ at most', 'There is no figure for 3.3 V. With a 3.3 V pin, choose a part that has one.'], ['Highest gate voltage', '20 V', 'Above it, the insulation breaks, for good.']] }),
  entry('operational-amplifier', {
    inside: 'A few dozen transistors on one chip: a pair that compares the two inputs, a stage with huge gain, and an output that can push and pull.',
    works: 'It raises its output until its two inputs are equal, as long as a part of the output is fed back to the minus input. The feedback resistors then decide the gain, and not the amplifier.',
    numbers: '**Offset voltage**: the small error between the inputs. **Gain-bandwidth product**: gain times the highest usable frequency. **Slew rate**: how fast the output can move. **Input and output range**: how close to the supply both may come. **Current draw**.',
    circuits: 'As a follower that copies a voltage and can drive a load. Non-inverting with gain 1 + R₂/R₁. Inverting with gain −R₂/R₁. As a filter, an adder, or an amplifier for the difference of two voltages.',
    choose: 'Start with the supply and the input range. With 3.3 or 5 volts, take a rail-to-rail type unless you know that you do not need it. Then offset against the size of your signal, and gain-bandwidth against gain times frequency, with a factor of ten.',
    used: 'Sensor inputs, microphones, audio, measuring instruments, control loops.',
    fails: 'Without feedback, or with the inputs swapped, the output sticks at one end. A long cable at the output can make it oscillate. An input outside the supply range can invert the output of some types.',
  }, [['Op-amps and comparators', '/learn/op-amps-and-comparators'], ['See it amplify', v('op-amp-gain')]], [cite('lm358', 'Ranges, offset and bandwidth.'), cite('opAmps', 'The classic circuits.')], {
    part: 'LM358B, two in one package', source: cite('lm358', 'All values in this table.'), rows: [['Supply', '3 to 36 V', 'Works from almost anything.'], ['Input range', 'from the negative supply up to 1.5 V below the positive one', 'With a 5 V supply, inputs above 3.5 V are not measured correctly.'], ['Gain-bandwidth product', '1.2 MHz', 'With a gain of 100, good up to about 12 kHz, and exact only far below that.'], ['Offset voltage at 25 °C', '3 mV at most', 'With a gain of 100, that is up to 0.3 V of error at the output.'], ['Slew rate', '0.5 V/µs', 'A jump of 5 V takes 10 µs.']] }),
  entry('voltage-comparator', {
    inside: 'Like an operational amplifier, but built to switch and not to amplify. Many have an output that can only pull down.',
    works: 'If the plus input is higher, the output is high. If the minus input is higher, it is low. Nothing in between is meant to happen.',
    numbers: '**Response time**. **Offset voltage**: how exact the decision is. **Output type**: open collector needs a [[pull-up]]. **Input range**.',
    circuits: 'With a divider as reference, for “too hot” or “battery low”. With a large resistor from output to plus input as hysteresis, so that it does not flicker near the limit.',
    choose: 'Decide how fast and how exact it must be. Always add hysteresis when the signal is slow or noisy. An open-collector output is handy for changing from 12 volts to 3.3.',
    used: 'Battery monitors, zero-crossing detectors, over-current protection, and inside every converter from analog to digital.',
    fails: 'A forgotten pull-up: the output never goes high. No hysteresis: dozens of edges at every crossing. An operational amplifier used in its place works, but recovers slowly.',
  }, [['Op-amps and comparators', '/learn/op-amps-and-comparators'], ['Project: night lamp', '/engineering/projects/night-lamp']], [cite('lm393', 'Open-collector outputs, input range and response time.')], {
    part: 'LM393B, two in one package', source: cite('lm393', 'All values in this table.'), rows: [['Response time', '1 µs', 'Plenty for a battery. Too slow for a fast data line.'], ['Offset voltage', '0.37 mV typical, 4 mV at most', 'Near the limit, two devices may decide differently.'], ['Lowest input voltage', 'ground', 'A signal near 0 V can be compared without a negative supply.']] }),
  entry('power-relay', {
    inside: 'A coil around an iron core, a movable iron plate, a spring, and contacts. The common contact rests on NC, normally closed, and moves to NO, normally open.',
    works: 'Current through the coil makes a magnet that pulls the plate over. Take it away, and the spring pulls it back. Between coil and contacts there is only air and plastic, so the two circuits never meet.',
    numbers: '**Coil voltage** and resistance. **Contact rating**: current and voltage, separately for AC and DC. **Operate and release time**, some milliseconds. **Life** in thousands of switching cycles under load.',
    circuits: 'A transistor drives the coil, with a flyback diode across it. A module adds the transistor, the diode and often an optocoupler.',
    choose: 'Contacts for the voltage and the kind of load: motors and lamps draw many times their normal current at the start. DC is much harder to switch off than AC, because the arc does not go out by itself. For frequent or silent switching use a transistor.',
    used: 'Heaters, thermostats, cars, washing machines, and where a safe separation is required.',
    fails: 'Contacts burn, stick or weld together, and then the load stays on. That is why anything dangerous needs a second way to be switched off. Without a flyback diode the coil destroys its driver.',
  }, [['Drive a relay safely', lab('circuit-design', 'design-relay-driver')], ['Motors and drivers', '/learn/motors-and-drivers']], [cite('relay', 'Contact ratings and operating time.')], {
    part: 'G5LE, a common one-pole relay', source: cite('relay', 'All values in this table.'), rows: [['Rated load, standard type', '10 A at 120 V AC, 8 A at 30 V DC', 'For a load without a coil. Motors and valves are harder on the contacts.'], ['Highest switching voltage', '250 V AC, 125 V DC', 'The higher the DC voltage, the less current it may switch.'], ['Operate and release time', '10 ms and 5 ms at most', 'An age for a processor. Plan for it.'], ['Mechanical life', '10 million operations at least', 'Without a load. With 10 A flowing it is far shorter.']] }),
  entry('mechanical-switch', {
    inside: 'Two or more metal contacts, one of them on a spring. SPST joins two wires. SPDT chooses between two.',
    works: 'Pressing brings the metal together. It bounces like a dropped ball for a few milliseconds before it rests.',
    numbers: '**Contact rating**. **Least current**: tiny currents do not clean the contacts, so gold-plated ones are used for signals. **Life** in presses. **Bounce time**.',
    circuits: 'From a pin to ground, with a pull-up resistor. In the supply line as a real off switch. In a matrix, to read many keys with few pins.',
    choose: 'Momentary or latching. Signal or power. Sealed, if it can get wet. How it feels matters more than most engineers expect.',
    used: 'Keyboards, doorbells, limit switches in printers, tilt sensors.',
    fails: 'One press counts as five if nobody filters the bounce. Dirt and corrosion make it unreliable. A power switch welds when the first current is too large.',
  }, [['Read a button', lab('microcontroller', 'read-button')], ['Pins and pull-ups', '/learn/gpio-pins'], ['Project: button and LED', '/engineering/projects/button-led']], [cite('arduinoDebounce', 'Why a button must be read twice.')]),
  entry('quartz-crystal', {
    inside: 'A thin slice of quartz with a metal film on both sides, in a small sealed case. An oscillator module adds the amplifier and needs only power.',
    works: 'Quartz bends when a voltage is applied, and makes a voltage when it is bent. At one frequency it rings like a bell, for a very long time. An amplifier in the chip keeps it going.',
    numbers: '**Frequency**. **Accuracy** in ppm: 20 ppm is a little less than a minute each month. **Load capacitance**, which the two capacitors beside it must provide. **[[esr|ESR]]**, which the amplifier has to overcome. **Drift** with temperature and age.',
    circuits: 'Between two pins of the chip, with a small capacitor from each to ground. C = 2 · (C_L − C_stray), with about 2 to 5 pF of stray capacitance.',
    choose: 'Check that the ESR suits the amplifier of your chip. Take the load capacitance from the crystal’s datasheet and calculate, rather than copying 22 pF from elsewhere. For time of day use 32.768 kHz, which halves exactly to one second.',
    used: 'Clocks, radios, USB, Ethernet. UART often manages without one.',
    fails: 'Wrong capacitors move the frequency or stop it from starting. A finger or a probe on the pin can stop it too. A fall can crack it.',
  }, [['Clocks in a circuit', v('clocked-circuits')], ['Topic: crystals', '/explore/electronics/oscillators']], [cite('crystal', 'Load capacitance, stray capacitance and starting.'), cite('stOscillator', 'How to check that a crystal suits a chip.')]),
  entry('voltage-regulator', {
    inside: 'A reference voltage, an amplifier that compares, and a transistor that obeys. A switching regulator adds an oscillator and works with a coil outside.',
    works: 'It measures its own output and corrects it all the time. A linear one turns the surplus into heat. A switching one passes energy on in small portions and wastes little.',
    numbers: '**Output voltage** and accuracy. **Highest input voltage** and **current**. **Dropout**: how much higher the input must be. **Quiescent current**: what it uses for itself. **Noise and ripple**. **Thermal resistance**.',
    circuits: 'One capacitor at the input and one at the output, close by. Some older types need a certain [[esr|ESR]] at the output to stay stable. The datasheet says so.',
    choose: 'Heat first: (input − output) times current. Above about half a watt, use a switching one. For a battery device look at the quiescent current. For a sensor or a radio, look at the noise.',
    used: 'On every board. A phone has dozens.',
    fails: 'It overheats and switches itself off, again and again. It oscillates with the wrong capacitor. It loses control when the battery falls below output plus dropout.',
  }, [['Voltage regulators', '/learn/voltage-regulators'], ['Plan a supply', '/engineering/design/regulated-supply'], ['See a buck converter', v('buck-converter')]], [cite('lm7805', 'Dropout and limits of a classic regulator.'), cite('lm1117', 'A low-dropout type.'), cite('tps62840', 'A switching type for batteries.')], {
    part: 'Three regulators compared', source: cite('lm7805', 'The first row. The others come from the LM1117 and TPS62840 datasheets.'), rows: [['LM7805, dropout at 1 A', '2 V', 'Needs at least about 7 V to give 5 V. A 6 V battery is not enough.'], ['LM1117, dropout at 800 mA', '1.2 V', '5 V to 3.3 V works. A single lithium cell does not.'], ['TPS62840, own consumption', '60 nA', 'A coin cell would feed it for longer than the cell itself lasts.']] }),
  entry('power-management-ic', {
    inside: 'Several switching and linear regulators, often a battery charger, a fuel gauge, a clock and a small controller, all in one package.',
    works: 'It starts the supplies in a fixed order, because processors are damaged or confused if their voltages arrive in the wrong one. The processor then asks it over [[i2c]] to raise, lower or switch off each supply.',
    numbers: 'Number and strength of outputs. **Sequence**. **Quiescent current** in the lowest state. **Charging current**. Which faults it reports.',
    circuits: 'Between battery, USB socket and everything else. The list of all supplies with their voltages, currents and order is called a power tree. Draw it before you choose the chip.',
    choose: 'Processor makers recommend a matching one, and it is wise to follow. For a small device, a charger and one regulator are often simpler and cheaper.',
    used: 'Phones, watches, tablets, single-board computers.',
    fails: 'Without the right settings it does not start the processor at all. One short circuit on one output can shut down the whole device, which is good protection and hard to debug.',
  }, [['Battery systems', '/learn/battery-systems'], ['A smartphone in layers', v('smartphone-model')], ['Smartphone', '/how-things-work/smartphone']], [cite('buckBoost', 'Why supplies near the battery voltage need to step both ways.')]),
] satisfies HandbookEntry[]
