import type { HandbookEntry } from '../types'
import { cite, entry, lab, v } from './write'

export default [
  entry('multimeter', {
    shows: 'One number: a voltage, a current, a resistance, or a beep when two points are joined.',
    works: 'For voltage it is a very large resistor across two points, so it takes almost nothing. For current it is a very small resistor that the current must pass through. For resistance it sends a small current of its own.',
    first: 'Set it to DC volts. Black lead to ground, red lead to the supply pin of the chip, not only to the connector. Is it within 5% of what it should be? This one measurement solves about half of all dead boards.',
    choose: 'Safety category for what you measure. A continuity beep that is fast. Resolution down to millivolts and microamps. For AC that is not a clean sine, a meter marked “true RMS”.',
    mistakes: 'Leaving the red lead in the current socket and then measuring a voltage: that is a short circuit. Measuring resistance in a powered circuit. Trusting a steady number: a supply that jumps between 0 and 6 volts reads as 3.',
    used: 'You want to know whether power arrives, whether a joint conducts, or whether two tracks touch.',
  }, [['Debugging hardware', '/learn/debugging-hardware'], ['Ohm’s law on the bench', lab('electronics', 'ohms-law')]], []),
  entry('oscilloscope', {
    shows: 'Voltage against time, as a curve. How high, how fast, how clean, and what happened just before.',
    works: 'It measures the voltage millions or billions of times a second and draws the points. A **trigger** decides when to begin, so that a repeating signal stands still.',
    first: 'Clip the probe to the test signal on the front panel. Set the probe to 10× on both the probe and the channel. Adjust the small screw until the corners are square. Now it tells the truth.',
    choose: 'Bandwidth of at least five times the fastest clock, to see edges as they are. Two channels at least, because most questions compare two signals. Memory depth, to see long stretches in detail.',
    mistakes: 'The ground clip of most bench models is joined to earth. Clipped to a live point it makes a short circuit. A long ground lead adds ringing that is not there. A 1× probe loads the circuit and slows it down.',
    used: 'Something is noisy, late, too slow, or happens once in a while.',
  }, [['Read an oscilloscope', lab('electronics', 'waveforms')], ['Debugging hardware', '/learn/debugging-hardware']], []),
  entry('logic-analyser', {
    shows: 'Eight or more digital lines at once, as highs and lows, with the bytes written above them.',
    works: 'It compares each line with a threshold many millions of times a second and stores ones and zeros. Software then recognises the messages of UART, I²C, SPI and many more.',
    first: 'Connect ground, then SDA and SCL. Record while the program starts. Add an I²C decoder. You see at once which address was called and whether anyone answered.',
    choose: 'Sampling at least four times the clock of the bus, better ten. Inputs that stand your voltage. Good decoders. Small ones with open-source software are enough to learn with.',
    mistakes: 'Believing it about voltage: it shows a one, even when the line reaches only 1.9 volts. Slow or noisy edges need an oscilloscope. Forgetting the common ground.',
    used: 'Two chips do not understand each other, or answer in the wrong order.',
  }, [['UART, SPI and I²C', v('serial-buses')], ['UART, I2C or SPI?', '/learn/uart-i2c-spi']], [cite('sigrok', 'Open-source software with decoders for many buses.')]),
  entry('function-generator', {
    shows: 'Nothing. It makes a signal: sine, square, triangle or pulses, with a frequency and size you choose.',
    works: 'It plays a table of numbers through a fast converter, over and over.',
    first: 'Send a 1 kHz sine of 1 volt into an RC filter. Watch input and output on two channels. Turn the frequency up, and see the output shrink and fall behind.',
    choose: 'Frequency range and an adjustable offset. Many oscilloscopes and small USB instruments have one built in, which is enough to begin.',
    mistakes: 'Its output has 50 ohms inside. The display often assumes another 50 ohms outside, so without them you get twice the voltage shown. Negative half-waves can harm a chip that accepts only 0 to 3.3 volts.',
    used: 'You want to test one part alone, without the rest of the circuit.',
  }, [['Filters and resonance', '/learn/filters-and-resonance'], ['Design a filter', lab('circuit-design', 'design-filter')]], []),
  entry('bench-supply', {
    shows: 'The voltage it gives and the current that is being taken. The second one is the more interesting.',
    works: 'It holds the voltage until the current reaches the limit you set. Then it holds the current, and lets the voltage fall.',
    first: 'Before the first power-on of a new board, set the right voltage and a limit of 50 mA. If the current jumps to the limit at once, there is a short circuit, and nothing has burned yet.',
    choose: 'An output that is separate from earth. A current display that reads milliamps. Two outputs are pleasant to have.',
    mistakes: 'Setting the voltage with the board already connected. Forgetting the limit from yesterday. Thin leads: at 2 amps they lose a good part of a volt.',
    used: 'You power anything for the first time, or want to know what a device really consumes.',
  }, [['Debugging hardware', '/learn/debugging-hardware'], ['A regulated supply', lab('circuit-design', 'design-supply')]], []),
  entry('usb-analyser', {
    shows: 'Every packet between a computer and a USB device, with its time and its meaning.',
    works: 'It sits in the cable and listens, or, as software, records what the computer’s driver sees. Hardware sees everything, including what went wrong on the wire.',
    first: 'Record while you plug something in. You can read how the computer asks who is there, gives an address, and fetches the descriptors.',
    choose: 'The speed class of your device: low and full speed are cheap to observe, high speed is not. Begin with free capture software before you buy anything.',
    mistakes: 'Recording more than you need, including passwords typed on a USB keyboard. Capture only your own devices, and treat the file as private.',
    used: 'Your device is not recognised, or drops out now and then.',
  }, [['USB, Ethernet and other interfaces', '/explore/embedded/other-interfaces'], ['USB', '/engineering/handbook/usb-interface']], [cite('usbNutshell', 'What the packets mean.')]),
  entry('debug-probe', {
    shows: 'The inside of a running chip: variables, registers, the line it is on, and how it got there.',
    works: 'It connects to the debug port of the chip, by [[jtag]] or [[swd]], and to your computer by USB. Hardware inside the chip can stop the processor at an address you choose, without changing the program.',
    first: 'Connect ground, SWDIO, SWCLK and the reference voltage. Stop at the first line of main. Step once. Look at a variable. If that works, the chip, its supply and its clock are fine.',
    choose: 'One that supports your chip family and the free tools. Many development boards carry one already.',
    mistakes: 'Swapping the two signal wires. Forgetting the reference voltage. Stopping the processor while a motor is running: the last output stays on.',
    used: 'The program crashes, or does something that printed messages do not explain.',
  }, [['Debugging hardware', '/learn/debugging-hardware'], ['Why products close this port', '/explore/security/debug-security'], ['Close the workshop door', lab('hardware-security', 'debug-ports')]], [cite('openOcd', 'Free software that speaks to many probes and chips.'), cite('gdb', 'Setting breakpoints and looking at variables.')]),
] satisfies HandbookEntry[]
