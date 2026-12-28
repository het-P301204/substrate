import type { BankQuestion } from '../../types'

const right = (text: string, why: string) => ({ text, why, right: true as const })
const wrong = (text: string, why: string) => ({ text, why })

export default [
  // What is a microcontroller?
  { id: 'bank:mpu-vs-mcu.parts', topic: 'mpu-vs-mcu', lesson: 'what-is-a-microcontroller', level: 2, form: 'match', prompt: 'What is each part of a microcontroller there for?',
    pairs: [['Flash', 'keeps the program while the power is off'], ['RAM', 'holds values while the program runs, and forgets them without power'], ['Peripheral', 'does one routine job without help from the processor'], ['Interrupt', 'calls the processor away for an event'], ['Watchdog', 'restarts the chip when the program hangs']],
    why: 'Program and working values live in different memories, and the helpers around the core exist so that it can sleep or do something else.' },
  { id: 'bank:mpu-vs-mcu.average-current', topic: 'mpu-vs-mcu', lesson: 'what-is-a-microcontroller', level: 3, form: 'blanks', prompt: 'Work out the average current of a sleeping device.',
    text: 'A device draws 50 mA for 2 seconds in every 100 seconds, and almost nothing in between. Its average current is ___ mA.', gaps: [['1', '1.0', 'one']],
    why: 'It is awake for 2 of 100 seconds, which is 2 per cent, and 2 per cent of 50 mA is 1 mA. That average decides how long a battery lasts.' },

  // Choosing a microcontroller
  { id: 'bank:mcu-platforms.order', topic: 'mcu-platforms', lesson: 'choosing-a-microcontroller', level: 3, form: 'order', prompt: 'Put the steps of a sensible choice in order, from the wish to the decision.',
    items: ['Write requirements with numbers that can be tested', 'Remove every family that misses a requirement that cannot bend', 'Calculate the battery life for the chips that are left', 'Build the riskiest part on a development board', 'Decide, and write down why'],
    why: 'Requirements remove most chips before any calculation is needed, and the test of the riskiest part comes before the decision, while a change is still cheap.' },
  { id: 'bank:mcu-platforms.in-silicon', topic: 'mcu-platforms', lesson: 'choosing-a-microcontroller', level: 3, form: 'multi', prompt: 'Which of these must be bought with the chip, because no firmware can add them later?',
    answers: [right('A place for a key that nobody can overwrite', 'A bootloader that checks signatures needs a key in hardware, such as fuses.'), right('A lock that keeps the flash from being read out', 'Read protection is a function of the silicon. Firmware can only switch it on.'), wrong('Debouncing for the buttons', 'That is a few lines of firmware, or a resistor and a capacitor.'), wrong('A version number in the start message', 'The build system can add that to any firmware.'), right('Enough RAM for the radio software', 'Memory is on the chip or it is not. A missing kilobyte cannot be programmed.')],
    why: 'Anything that rests on hardware has to be decided when the chip is chosen. Everything that is only behaviour can still be added by an update.' },
  { id: 'bank:mcu-platforms.same-core', topic: 'mcu-platforms', lesson: 'choosing-a-microcontroller', level: 2, form: 'truefalse', prompt: 'Cortex-M4 is the name of a chip that you can order from several makers.', right: false,
    why: 'It is the design of a processor core. Makers license it and build their own chips around it, with different memories, pins and peripherals.' },

  // Pins, pull-ups and floating inputs
  { id: 'bank:gpio.flicker', topic: 'gpio', lesson: 'gpio-pins', level: 2, form: 'trouble', prompt: 'A button connects a pin to ground. Without anybody touching it, the program reports presses at random. What is the cause?',
    tests: [{ do: 'Measure the pin while the button is pressed', shows: '0.0 V, and the program steadily reads 0' }, { do: 'Measure the pin while nobody presses', shows: 'A voltage that wanders, and moves when a hand comes near' }, { do: 'Read the line that sets up the pin', shows: '`pinMode(2, INPUT);`' }],
    answers: [wrong('The contacts of the button bounce', 'Bouncing lasts some milliseconds after a press. Here nobody presses, and the trouble goes on for ever.'), right('Nothing holds the pin while the button is open', 'The pin is an input without a pull-up, so it floats and picks up whatever is around it.'), wrong('The pin was damaged by too much current', 'A damaged pin would not read a clean 0 during a press.'), wrong('The button goes to the supply instead of to ground', 'Then a press would give the supply voltage and not 0 V.')],
    why: 'An open input needs almost no current to change its mind. A pull-up, for example `INPUT_PULLUP`, gives it a firm level until the button wins.' },
  { id: 'bank:gpio.pull-up-current', topic: 'gpio', lesson: 'gpio-pins', level: 2, form: 'blanks', prompt: 'How much does a pull-up cost while the button is held?',
    text: 'A pull-up of 10 kΩ goes to 5 V. While the button holds the pin at ground, ___ mA flow through the resistor.', gaps: [['0.5', '1/2', 'half a', 'half']],
    why: 'The whole 5 V lie across the resistor, and 5 V divided by 10,000 Ω is 0.0005 A. A larger resistor would save current and let noise in more easily.' },
  { id: 'bank:gpio.bench', topic: 'gpio', lesson: 'gpio-pins', level: 2, form: 'lab', experiment: 'read-button', prompt: 'Read a button on the bench, first without a pull-up and then with one. Find out what the program sees while nobody presses.',
    why: 'Without the pull-up the monitor shows zeros and ones in no order. With `INPUT_PULLUP` it shows a steady 1, and only a press gives 0.' },

  // Timers and interrupts
  { id: 'bank:timers-interrupts.rate', topic: 'timers-interrupts', lesson: 'timers-and-interrupts', level: 3, form: 'blanks', prompt: 'Work out the beat of a timer.',
    text: 'A timer runs from 8 MHz through a prescaler of 8, and starts again after the compare value 999. It raises ___ interrupts each second.', gaps: [['1000', '1,000', '1 000', 'one thousand']],
    why: 'The prescaler leaves 1,000,000 ticks a second. From 0 to 999 the counter makes 1,000 steps, so there are 1,000 interrupts. Forgetting the step at zero is the usual mistake.' },
  { id: 'bank:timers-interrupts.sequence', topic: 'timers-interrupts', lesson: 'timers-and-interrupts', level: 2, form: 'order', prompt: 'A pin changes, and an interrupt is waiting for it. Put what happens in order.',
    items: ['The edge sets a flag in the hardware', 'The processor saves the place where it was', 'It looks up the address of the handler in the vector table', 'The handler clears the flag and notes what happened', 'The saved state comes back and the main program goes on'],
    why: 'The place must be saved before the jump, or there would be no way back. The flag remembers the event until the handler has dealt with it.' },
  { id: 'bank:timers-interrupts.twice', topic: 'timers-interrupts', lesson: 'timers-and-interrupts', level: 3, form: 'truefalse', prompt: 'If the same event happens twice before its flag is cleared, the handler still runs twice.', right: false,
    why: 'A flag is one bit. It can say that something happened, and not how often, so the second event is lost. That is one reason to keep handlers short.' },

  // How sensors work
  { id: 'bank:sensor-integration.millivolts', topic: 'sensor-integration', lesson: 'how-sensors-work', level: 2, form: 'blanks', prompt: 'Turn a voltage into a temperature.',
    text: 'A sensor gives 500 mV at 0 °C and 10 mV more for every degree. It now gives 750 mV, so it is ___ °C.', gaps: [['25', '25.0']],
    why: 'The offset has to go first: 750 − 500 = 250 mV. At 10 mV a degree that is 25 degrees. Dividing 750 by 10 would forget the offset.' },
  { id: 'bank:sensor-integration.alias', topic: 'sensor-integration', lesson: 'how-sensors-work', level: 3, form: 'diagram', prompt: 'A fast disturbance shows up in the readings as a slow wave that was never there. Which box should have removed the disturbance before it was too late?', right: 'filter',
    diagram: { label: 'A sensing element feeds an amplifier, then a low-pass filter, then a converter that uses a reference voltage, then the program.', nodes: { element: ['Sensing element', 0, 0, 'matter'], amp: ['Amplifier', 1, 0, 'matter'], filter: ['Low-pass filter', 2, 0, 'matter'], adc: ['Converter', 3, 0, 'logic'], ref: ['Voltage reference', 3, 1, 'matter'], code: ['Program', 4, 0, 'code'] }, links: ['element>amp: small signal', 'amp>filter: larger signal', 'filter>adc: slow signal', 'ref>adc: scale', 'adc>code: number'] },
    why: 'Whatever is faster than half the sampling rate folds back into the readings at the moment of conversion. After that no software can tell it from a real signal, so the filter belongs before the converter.' },
  // Accuracy, noise and calibration
  { id: 'bank:sensor-integration.cures', topic: 'sensor-integration', lesson: 'sensor-accuracy', level: 2, form: 'match', prompt: 'Which cure belongs to which error?',
    pairs: [['Offset: every reading is 0.8 too high', 'subtract a constant'], ['Gain error: the error grows with the reading', 'multiply by a factor'], ['Noise: readings jump around the true value', 'average several readings'], ['Drift: the sensor changes over months', 'calibrate again at intervals']],
    why: 'Constant errors can be calculated away once, random ones shrink by averaging, and a slow change needs a new comparison from time to time.' },
  { id: 'bank:sensor-integration.average', topic: 'sensor-integration', lesson: 'sensor-accuracy', level: 2, form: 'blanks', prompt: 'What does averaging buy?',
    text: 'The noise of a sensor is random and independent from reading to reading. The average of 25 readings is ___ times less noisy than a single one.', gaps: [['5', 'five']],
    why: 'Random noise falls with the square root of the number of readings, and the root of 25 is 5. Four times as many readings would only halve it again.' },
  { id: 'bank:sensor-integration.fine-steps', topic: 'sensor-integration', lesson: 'sensor-accuracy', level: 2, form: 'truefalse', prompt: 'A sensor with an error of up to 0.1 °C can still show a change of 0.01 °C usefully.', right: true,
    why: 'Resolution can be much finer than accuracy. The last digits say little about the true value, and a lot about whether it is rising or falling.' },
  { id: 'bank:sensor-integration.bench', topic: 'sensor-integration', lesson: 'how-sensors-work', level: 2, form: 'lab', experiment: 'temperature-sensor', prompt: 'Connect a temperature sensor on the bench and turn its voltage into degrees. Find out how large one step of the converter is, in degrees.',
    why: 'The converter counts in steps of about 5 mV, and the sensor changes by 10 mV for each degree. So one step is about half a degree, however many decimals you print.' },

  // Motors, relays and the driver in between
  { id: 'bank:actuators.which-motor', topic: 'actuators', lesson: 'motors-and-drivers', level: 2, form: 'match', prompt: 'Which actuator fits which movement?',
    pairs: [['Turn a fan, one direction, speed roughly right', 'DC motor'], ['Hold a flap at a chosen angle', 'Servo'], ['Move a print head by exact distances without a sensor', 'Stepper motor'], ['Pull back a bolt with one short push', 'Solenoid']],
    why: 'Begin with the movement. A servo measures its angle itself, a stepper counts steps, a DC motor only turns, and a solenoid knows one short stroke.' },
  { id: 'bank:actuators.restart', topic: 'actuators', lesson: 'motors-and-drivers', level: 3, form: 'trouble', prompt: 'A small robot restarts nearly every time its motor starts. What is the cause?',
    tests: [{ do: 'Read the register that gives the reason for the last reset', shows: 'Brown-out: the supply was too low' }, { do: 'Watch the 5 V rail with an oscilloscope', shows: 'A dip to 3.1 V for some milliseconds, exactly at the start of the motor' }, { do: 'Unplug the motor and send the same commands', shows: 'It runs for hours without a restart' }],
    answers: [wrong('The program hangs and the watchdog bites', 'Then the reset reason would be the watchdog, and unplugging the motor would change nothing.'), right('Motor and controller share a supply that is too weak', 'A standing motor takes its largest current, and the shared voltage collapses with it.'), wrong('The flyback diode is missing', 'Its absence shows when the motor is switched off, as a spike and not as a dip at the start.'), wrong('The PWM frequency is too low', 'That gives a humming motor and no dip at the first moment.')],
    why: 'The starting current pulls the common rail below what the chip needs. A separate supply for the motor, or a large capacitor at the driver, with joined grounds cures it.' },
  { id: 'bank:actuators.shoot-through', topic: 'actuators', lesson: 'motors-and-drivers', level: 3, form: 'truefalse', prompt: 'An H-bridge briefly opens both switches of one side before it changes them over.', right: true,
    why: 'This dead time makes sure that both are never closed together. If they were, the supply would be short-circuited through the two switches.' },
  { id: 'bank:actuators.bench', topic: 'actuators', lesson: 'motors-and-drivers', level: 2, form: 'lab', experiment: 'servo', prompt: 'Let a servo follow a knob on the bench. Find out why the arm sticks at one end and then jumps back, until the range of numbers is converted.',
    why: 'The converter gives 0 to 1023 and the servo expects 0 to 180, so numbers from 180 to 543 all mean the end stop. From 544 upwards the library takes the number as the length of a pulse in microseconds, and the arm jumps back. `map()` turns one range into the other.' },

  // UART, SPI or I2C?
  { id: 'bank:i2c.no-answer', topic: 'i2c', lesson: 'uart-i2c-spi', level: 3, form: 'trouble', prompt: 'A new sensor on an I²C bus never answers. What is the cause?',
    tests: [{ do: 'Measure the supply at the pins of the sensor', shows: '3.3 V, as it should be' }, { do: 'Measure SDA and SCL while nothing is sent', shows: 'Both rest at 3.3 V' }, { do: 'Record a request with a logic analyser', shows: 'Clean edges, address 0x48, and no acknowledge' }, { do: 'Read the datasheet and look at the address pin', shows: 'The pin is tied to the supply, which selects address 0x49' }],
    answers: [wrong('The pull-up resistors are missing', 'Without them the lines would not rest at 3.3 V, and the edges would not be clean.'), right('The program calls the wrong address', 'The chip listens for 0x49 and ignores 0x48, exactly as it should.'), wrong('Another chip holds the bus low', 'Then SDA would rest near 0 V.'), wrong('The sensor has no power', 'The supply was measured at its own pins.')],
    why: 'No acknowledge means that nobody with this address is there. The bus is healthy, and the address pin explains the rest.' },
  { id: 'bank:i2c.which-bus', topic: 'i2c', lesson: 'uart-i2c-spi', level: 2, form: 'match', prompt: 'Which feature belongs to which connection?',
    pairs: [['UART', 'has no clock wire, so both sides must be set to the same speed'], ['SPI', 'has one select wire for each partner'], ['I²C', 'calls its partners by a number of seven bits over two shared wires']],
    why: 'The three differ in how both sides agree on the time, and in how the right partner is chosen. Those two answers also decide the number of wires.' },
  { id: 'bank:i2c.baud', topic: 'i2c', lesson: 'uart-i2c-spi', level: 2, form: 'blanks', prompt: 'How much does a slow serial line carry?',
    text: 'A UART runs at 9,600 baud with eight data bits, no parity and one stop bit. It can carry at most ___ bytes a second.', gaps: [['960']],
    why: 'Each byte travels with a start bit and a stop bit, so it needs ten bit times. 9,600 divided by 10 is 960. Dividing by 8 forgets the frame.' },

  // CAN bus
  { id: 'bank:can-bus.frame-says', topic: 'can-bus', lesson: 'can-bus', level: 3, form: 'multi', prompt: 'A classic CAN message has arrived. What does the frame alone tell the receiver?',
    answers: [right('What the message is about', 'The identifier names the content, such as wheel speeds.'), right('How urgent it is', 'A lower identifier wins the bus, so the number is also a rank.'), wrong('Which device sent it', 'There is no field for the sender. Any node can use any identifier.'), right('That no bit was damaged on the way', 'Every node checks the frame, and an error makes all of them throw it away.'), wrong('That it is not a recording of an earlier message', 'Nothing in the frame proves that it is new. Newer systems add a counter and a short code for that.')],
    why: 'CAN was made to deliver short messages quickly and without damage. Proof of the sender and of freshness has to be added on top.' },
  { id: 'bank:can-bus.arbitration', topic: 'can-bus', lesson: 'can-bus', level: 3, form: 'truefalse', prompt: 'When two CAN devices begin at the same moment, the more urgent message gets through without being sent again.', right: true,
    why: 'A dominant bit covers a recessive one, so the winner never notices the contest. Only the loser withdraws and tries again, and no bit time is lost.' },
  { id: 'bank:can-bus.length', topic: 'can-bus', lesson: 'can-bus', level: 3, form: 'blanks', prompt: 'How long is a full frame?',
    text: 'A classic CAN frame with an 11-bit identifier takes 47 bits plus 8 for each data byte, without stuffed bits. With 8 data bytes that is ___ bits.', gaps: [['111']],
    why: '8 times 8 is 64, and 64 + 47 = 111. More than two fifths of the frame are overhead, which is the price for priority, checks and an acknowledge.' },

  // C for microcontrollers
  { id: 'bank:c-language.promotion', topic: 'c-language', lesson: 'c-for-microcontrollers', level: 3, form: 'blanks', prompt: 'Follow a sum through its types.',
    text: '`uint8_t a = 180, b = 90;` The expression `a + b` has the value ___. Stored in a `uint8_t` it becomes ___.', gaps: [['270'], ['14']],
    why: 'C calculates in `int`, so the sum itself is right. A `uint8_t` holds 0 to 255 and wraps round, and 270 − 256 is 14.' },
  { id: 'bank:c-language.ninth-box', topic: 'c-language', lesson: 'c-for-microcontrollers', level: 2, form: 'truefalse', prompt: 'After `int last[8];` the line `last[i] = 0;` with `i` equal to 8 is stopped by C while the program runs.', right: false,
    why: 'The boxes are numbered 0 to 7, and C does not check. The write lands in whatever lies behind the array, and the fault may show much later and somewhere else.' },
  { id: 'bank:c-language.scaled', topic: 'c-language', lesson: 'c-for-microcontrollers', level: 3, form: 'multi', prompt: 'A small chip has no unit for floating-point numbers. Which habits suit its C code?',
    answers: [right('Calculate in tenths of a degree with whole numbers', 'Whole numbers are quick on every chip, and tenths keep the detail.'), wrong('Divide first, and multiply afterwards', 'Integer division cuts off, so the detail is gone before the multiplication.'), right('Use types that state their size, such as `int32_t`', 'The size of `int` differs between chips, and these types do not.'), right('Turn a value into a wider type before multiplying it', 'The product then fits, instead of overflowing on the way.'), wrong('Rely on signed numbers wrapping round to negative', 'Signed overflow is undefined, and the compiler may assume that it never happens.')],
    why: 'Knowing how wide each step of a calculation is prevents most wrong results: widen first, multiply, and divide at the end.' },

  // Pointers and memory
  { id: 'bank:c-memory.where', topic: 'c-memory', lesson: 'pointers-and-memory', level: 2, form: 'match', prompt: 'Where does each of these live on a typical microcontroller?',
    pairs: [['A global variable without a first value', 'in RAM, set to zero before main'], ['A local variable of a running function', 'on the stack'], ['A block obtained with `malloc`', 'on the heap'], ['The program itself', 'in flash']],
    why: 'The place follows from the lifetime: globals live for ever, locals until the function returns, borrowed memory until it is given back, and the code outlives the power supply.' },
  { id: 'bank:c-memory.risky', topic: 'c-memory', lesson: 'pointers-and-memory', level: 3, form: 'multi', prompt: 'Which of these can write to or read from memory that belongs to somebody else?',
    answers: [right('Returning the address of a local array', 'Its place on the stack is reused by the next function call.'), right('Copying as many bytes as a message claims to have', 'The claim may be larger than the buffer, by accident or on purpose.'), wrong('Passing an array together with its length', 'This is the cure: the function can check before it writes.'), right('Using a pointer after `free`', 'The block may already hold somebody else’s data.'), wrong('Reserving a ring buffer as a global at build time', 'Its place is fixed, and it lives as long as the program.')],
    why: 'A pointer is only an address. It carries neither the length nor the lifetime of what it points to, so the program has to look after both.' },
  { id: 'bank:c-memory.third-element', topic: 'c-memory', lesson: 'pointers-and-memory', level: 2, form: 'blanks', prompt: 'Calculate with a pointer.',
    text: '`uint16_t *p` holds the address 200. The expression `p + 3` is the address ___.', gaps: [['206']],
    why: 'Pointers count in elements and not in bytes. A `uint16_t` has two bytes, so three elements further is 200 + 3 × 2 = 206.' },

  // Registers, volatile and shared data
  { id: 'bank:embedded-c.bits', topic: 'embedded-c', lesson: 'registers-and-volatile', level: 3, form: 'match', prompt: 'What does each line do with bit 3?',
    pairs: [['`REG |= (1 << 3);`', 'switches it on'], ['`REG &= ~(1 << 3);`', 'switches it off'], ['`REG ^= (1 << 3);`', 'turns it over'], ['`if (REG & (1 << 3))`', 'only asks whether it is on']],
    why: 'The mask selects one bit. OR sets it, AND with the inverted mask clears it, XOR flips it, and AND without an assignment leaves the register alone.' },
  { id: 'bank:embedded-c.safe-copy', topic: 'embedded-c', lesson: 'registers-and-volatile', level: 3, form: 'order', prompt: 'An interrupt counts in a 32-bit variable on an 8-bit chip. Put the safe way to use the counter in the main loop in order.',
    items: ['Remember whether interrupts are on, and switch them off', 'Copy all four bytes into a local variable', 'Give interrupts back the state they had', 'Calculate and print with the local copy'],
    why: 'The four bytes are read one after the other, so nothing may change in between. Printing comes last, because interrupts should be off for only a few instructions.' },
  { id: 'bank:embedded-c.volatile-enough', topic: 'embedded-c', lesson: 'registers-and-volatile', level: 3, form: 'truefalse', prompt: 'If `ticks` is declared `volatile`, then `ticks++` in the main loop and in a handler cannot disturb each other.', right: false,
    why: '`volatile` makes every access happen. The increment is still a read, a change and a write, and the handler can strike in between, so one of the counts is lost.' },

  // C++ for embedded systems
  { id: 'bank:embedded-cpp.early-return', topic: 'embedded-cpp', lesson: 'cpp-for-embedded', level: 3, form: 'truefalse', prompt: 'A guard object gives a bus back even if the function returns early because of an error.', right: true,
    why: 'The destructor runs whenever the block is left by a return, wherever that stands. That is why nobody has to remember the release in each branch.' },
  { id: 'bank:embedded-cpp.build-time', topic: 'embedded-cpp', lesson: 'cpp-for-embedded', level: 3, form: 'multi', prompt: 'Which features of C++ do their work, or most of it, while the program is being built?',
    answers: [right('A table that is `constexpr`', 'It is calculated on your computer and lies finished in the chip.'), wrong('A `std::vector` that grows', 'It asks for memory while the program runs, often from the heap.'), right('`private` members', 'The compiler enforces them, and nothing of them is left on the chip.'), right('A template with the size of a buffer as its parameter', 'The compiler writes one version for each size that is used.'), wrong('A virtual function', 'Which version is called is looked up in a table at run time.')],
    why: 'Checks and tables that are finished at build time cost neither time nor memory on the chip beyond the result itself. Measure the rest with the size report.' },

  // From source code to firmware
  { id: 'bank:firmware-development.pipeline', topic: 'firmware-development', lesson: 'from-source-to-firmware', level: 2, form: 'order', prompt: 'Put the way of a program from text to chip in order.',
    items: ['The preprocessor pastes in the headers', 'The compiler turns C into assembly language', 'The assembler turns it into object files', 'The linker joins them and gives everything an address', 'A tool writes the raw binary', 'The loader writes the binary into flash'],
    why: 'Each tool needs the result of the one before. Addresses are decided late, by the linker, because only it sees all files together.' },
  { id: 'bank:firmware-development.who-speaks', topic: 'firmware-development', lesson: 'from-source-to-firmware', level: 2, form: 'match', prompt: 'Which tool speaks in each message?',
    pairs: [['“No such file or directory: sensor.h”', 'Preprocessor'], ['“expected ; before return”', 'Compiler'], ['“undefined reference to sensor_read”', 'Linker'], ['“can’t open port”', 'Loader']],
    why: 'Knowing the speaker tells you where to look: a missing header, a broken sentence, a function that exists nowhere, or a cable.' },
  { id: 'bank:firmware-development.elf', topic: 'firmware-development', lesson: 'from-source-to-firmware', level: 3, form: 'short', prompt: 'A device in the field reports a crash at address 0x1A4C. Why do you need the ELF file of exactly this release, and what does it give you?',
    model: 'The ELF file joins addresses to functions and lines of the source. With it, a tool can turn 0x1A4C into the line where the program stopped. A file from another build has other addresses, because every change moves the code, so it would point to a wrong line. That is why the ELF file of each release is kept.', must: ['addresses are translated into functions or lines', 'another build has different addresses', 'keep the file for every release'],
    why: 'The binary in the chip holds only numbers. Names and lines are left in the ELF file, and only the one of the same build fits.' },

  // What an RTOS does
  { id: 'bank:rtos.load', topic: 'rtos', lesson: 'rtos-tasks', level: 3, form: 'blanks', prompt: 'How busy is the processor?',
    text: 'One task needs 2 ms every 10 ms, another one 5 ms every 50 ms. Together they use ___ per cent of the processor.', gaps: [['30', 'thirty']],
    why: '2 of 10 is 20 per cent and 5 of 50 is 10 per cent. The sum of 30 per cent is far below the limit of about 83 per cent for two tasks, so both can meet their deadlines.' },
  { id: 'bank:rtos.frozen', topic: 'rtos', lesson: 'rtos-tasks', level: 3, form: 'trouble', prompt: 'After some hours the display and the radio of a device both stop. Everything else goes on. What is the cause?',
    tests: [{ do: 'Look at the display task in the debugger', shows: 'Blocked. It holds the display mutex and waits for the radio mutex' }, { do: 'Look at the radio task', shows: 'Blocked. It holds the radio mutex and waits for the display mutex' }, { do: 'Look at the idle task', shows: 'It runs most of the time, and all stacks have reserve' }],
    answers: [wrong('Priority inversion', 'Then a third task would keep the holder from running. Here the processor is idle.'), right('A deadlock between the two tasks', 'Each holds what the other one needs, and neither will ever let go.'), wrong('A stack overflow in the radio task', 'All stacks have reserve, and an overflow would leave damaged data behind.'), wrong('Starvation by an urgent task', 'The idle task runs, so there is time for everybody.')],
    why: 'Two keys were taken in a different order. If every task takes them in the same order, or gives up after a time limit, this cannot happen.' },
  { id: 'bank:rtos.fast', topic: 'rtos', lesson: 'rtos-tasks', level: 3, form: 'truefalse', prompt: 'A system that answers in 2 ms on average is a real-time system, whatever its slowest answer is.', right: false,
    why: 'Real-time means that the deadline is met every time. An average hides the one late answer that matters. A slow system with a sure limit can be real-time, and a fast one without a limit is not.' },

  // Embedded Linux
  { id: 'bank:embedded-linux.start', topic: 'embedded-linux', lesson: 'embedded-linux', level: 3, form: 'order', prompt: 'A camera with Linux gets power. Put its start in order.',
    items: ['Fixed code in the chip loads the first stage', 'The bootloader wakes up the main memory and loads the kernel', 'The kernel reads the device tree and matches drivers to chips', 'The root file system is mounted', 'The first program starts, with process number 1', 'It starts the camera service'],
    why: 'Each piece prepares what the next one needs: memory before the kernel, drivers before the files on the flash chip, files before the first program.' },
  { id: 'bank:embedded-linux.which-piece', topic: 'embedded-linux', lesson: 'embedded-linux', level: 3, form: 'match', prompt: 'Which piece of the system changes for each of these wishes?',
    pairs: [['Choose the second copy of the system after a failed start', 'Bootloader'], ['Say that a chip now sits at another bus address', 'Device tree'], ['Add support for a kind of chip that was unknown so far', 'Kernel'], ['Add a small web page with settings', 'Root file system']],
    why: 'The device tree describes the board, the kernel knows kinds of chips, the file system holds the programs, and the bootloader decides what is started.' },
  { id: 'bank:embedded-linux.who-knows', topic: 'embedded-linux', lesson: 'embedded-linux', level: 3, form: 'diagram', prompt: 'One kernel image runs on three different boards of the same maker. Which box is different on each of them, so that the kernel finds its sensors?', right: 'tree',
    diagram: { label: 'A boot ROM starts a bootloader, which loads the kernel and a device tree. The kernel mounts the root file system and starts init, which starts the application.', nodes: { rom: ['Boot ROM', 0, 0, 'logic'], boot: ['Bootloader', 1, 0, 'code'], kernel: ['Kernel', 2, 0, 'code'], tree: ['Device tree', 1, 1, 'code'], files: ['Root file system', 2, 1, 'code'], init: ['Init', 3, 0, 'code'], app: ['Application', 4, 0, 'machines'] }, links: ['rom>boot: starts', 'boot>kernel: starts', 'boot>tree: loads', 'tree>kernel: list of chips', 'files>kernel: mounted by', 'kernel>init: starts', 'init>app: starts'] },
    why: 'Chips on simple buses do not introduce themselves. The device tree lists what is on this board and where, so the kernel itself can stay the same.' },

  // Debugging hardware
  { id: 'bank:hardware-debugging.instrument', topic: 'hardware-debugging', lesson: 'debugging-hardware', level: 3, form: 'match', prompt: 'Which instrument answers which question?',
    pairs: [['Is there any voltage at all?', 'Multimeter'], ['Does the supply dip for a millisecond?', 'Oscilloscope'], ['Which address did the program send over the bus?', 'Logic analyser'], ['Why did the program take the other branch?', 'Debugger']],
    why: 'A multimeter shows an average, an oscilloscope the shape over time, a logic analyser the message in the bits, and a debugger the inside of the program.' },
  { id: 'bank:hardware-debugging.first-power', topic: 'hardware-debugging', lesson: 'debugging-hardware', level: 3, form: 'order', prompt: 'A new board gets power for the first time. Put the steps in order.',
    items: ['Measure the resistance between each rail and ground', 'Switch on a supply with a current limit', 'Measure every supply voltage at the chips', 'Check that the reset line is released', 'Check that the clock runs', 'Load the smallest possible program'],
    why: 'Shorts are found before power can do harm. After that each step proves what the next one relies on, so the first failure points to its own cause.' },
  { id: 'bank:hardware-debugging.halving', topic: 'hardware-debugging', lesson: 'debugging-hardware', level: 3, form: 'blanks', prompt: 'How far does halving carry you?',
    text: 'A fault can sit in one of 64 places, and every measurement rules out half of what is left. After ___ measurements one place remains.', gaps: [['6', 'six']],
    why: '64, 32, 16, 8, 4, 2, 1: six steps. Checking the places one after another would take up to 63.' },

  // The architecture of firmware
  { id: 'bank:firmware-architecture.start', topic: 'firmware-architecture', lesson: 'firmware-architecture', level: 3, form: 'order', prompt: 'Put the first milliseconds of a well-built device in order.',
    items: ['The bootloader chooses a firmware slot', 'Start-up code gives the global variables their first values', 'main sets the outputs to a safe state', 'The drivers start, and each part is asked whether it answers', 'The main loop begins to collect events'],
    why: 'No variable is valid before the start-up code has run, and no driver should start while a heater or motor could still be in an unknown state.' },
  { id: 'bank:firmware-architecture.who-decides', topic: 'firmware-architecture', lesson: 'firmware-architecture', level: 3, form: 'truefalse', prompt: 'The driver of a thermometer is a good place for the rule that switches the heater off when it gets too warm.', right: false,
    why: 'A driver knows one part and reports degrees. If it also decided, the sensor could not be exchanged without touching the rule, and the rule could not be tested without the sensor.' },
  { id: 'bank:firmware-architecture.probation', topic: 'firmware-architecture', lesson: 'firmware-architecture', level: 3, form: 'short', prompt: 'A new firmware arrived complete and with a genuine signature. Why should it still have to confirm that it works before the device keeps it?',
    model: 'A signature shows who approved the firmware and that it arrived unchanged. It does not show that it runs on this device. A fault that appears only here, for example with the radio, could leave the device unreachable. If the new version has to confirm after its own checks, the bootloader can return to the old slot when no confirmation comes.', must: ['genuine and complete does not mean working', 'the device could become unreachable', 'without a confirmation the old slot returns'],
    why: 'The signature answers who, and the trial start answers whether it works. A device in the field needs both answers.' },

  // Testing hardware and firmware
  { id: 'bank:hardware-testing.nets', topic: 'hardware-testing', lesson: 'testing-hardware', level: 3, form: 'match', prompt: 'Which test is the earliest one that finds each fault?',
    pairs: [['A wrong sign in a calculation', 'Unit test on your computer'], ['The driver talks to the wrong bus address', 'Integration test with the real sensor'], ['A reaction to a storm that you cannot order', 'Hardware in the loop with a simulated world'], ['Solder joints that break after years of heat and cold', 'Reliability test in a chamber'], ['A resistor that is missing on one single unit', 'Test at the end of the production line']],
    why: 'Each net catches another kind of fish. The earlier net is cheaper, but a calculation test cannot know about wires, and a design test cannot know about one badly built unit.' },
  { id: 'bank:hardware-testing.how-many', topic: 'hardware-testing', lesson: 'testing-hardware', level: 4, form: 'blanks', prompt: 'With N = ln(1 − C) ÷ ln(R), rounded up, N units without a failure support the reliability R with the confidence C.',
    text: 'To claim a reliability of 90% with a confidence of 90%, ___ units have to pass without a single failure.', gaps: [['22']],
    why: 'ln(0.1) ÷ ln(0.9) is about 21.9, so 22 units. Five prototypes that work are far from enough for such a claim.' },
  { id: 'bank:hardware-testing.refuse', topic: 'hardware-testing', lesson: 'testing-hardware', level: 3, form: 'multi', prompt: 'You test the update function of your own device on purpose with bad cases. Which files must it refuse, and still start afterwards?',
    answers: [right('A file without a signature', 'Nobody has approved it, so it must not run.'), right('A genuine file that is older than the one installed', 'It may bring back a flaw that was already closed.'), right('A file that breaks off in the middle', 'Half a program must never be started.'), wrong('A genuine newer file that arrives in small pieces', 'Slow delivery is no fault. Once complete and checked, it should be installed.'), wrong('A genuine newer file that is smaller than the old one', 'The size proves nothing. Signature and version count.')],
    why: 'Unsigned, old and incomplete are the three cases that every update path has to survive. A test that also accepts the good cases makes sure that the device does not simply refuse everything.' },

  // Topics that have no lesson yet
  { id: 'bank:pwm.bench', topic: 'pwm', level: 2, form: 'lab', experiment: 'pwm-brightness', prompt: 'Dim an LED with PWM on the bench. Find out what changes on the pin when the light gets darker: the voltage of a pulse, or its length.',
    why: 'Every pulse still reaches the full supply voltage. Only the share of time during which the pin is high gets smaller, and the eye sees the average.' },
  { id: 'bank:pwm.average', topic: 'pwm', level: 2, form: 'blanks', prompt: 'Work out the average of a pulsed voltage.',
    text: 'A pin switches between 0 V and 5 V and is high for 40% of the time. Its average voltage is ___ V.', gaps: [['2', 'two']],
    why: '40 per cent of 5 V is 2 V. A motor or a filter responds to this average, although the pin itself only knows 0 V and 5 V.' },
  { id: 'bank:adc-dac.step', topic: 'adc-dac', level: 2, form: 'blanks', prompt: 'How fine is a converter?',
    text: 'A converter with 10 bits divides its range into 1,024 steps. With a reference of 4.096 V, one step is ___ mV.', gaps: [['4', 'four']],
    why: '4,096 mV divided by 1,024 is 4 mV. Nothing smaller than one step can be seen in a single reading.' },
] satisfies BankQuestion[]
