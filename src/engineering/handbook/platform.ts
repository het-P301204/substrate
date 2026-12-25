import type { HandbookEntry } from '../types'
import { cite, entry, lab, v } from './write'

export default [
  entry('avr', {
    inside: 'An 8-bit processor in which most instructions take one clock cycle. Program and data have separate memories and separate instructions. No cache, no pipeline surprises.',
    peripherals: 'Timers with PWM, a 10-bit ADC, UART, SPI and I²C (which the documents call TWI), and a little EEPROM for settings.',
    tools: 'avr-gcc and avrdude, free. Microchip Studio and MPLAB X. The Arduino software hides all of it.',
    good: 'You can know every register. Runs directly from 5 volts. A pin can give 20 mA with ease. Available in packages that fit a breadboard.',
    weak: 'Little memory, 8-bit arithmetic, no radio, no secure boot. More expensive than many 32-bit chips today.',
    used: 'Learning, small controls, long-lived products, replacements.',
  }, [['Arduino', '/engineering/handbook/arduino-boards'], ['Registers and volatile', '/learn/registers-and-volatile'], ['Blink an LED', lab('microcontroller', 'blink')]], [cite('atmega328', 'Memory, clock, converter and pin limits.')], {
    part: 'ATmega328P', source: cite('atmega328', 'All values in this table.'), rows: [['Flash, RAM, EEPROM', '32 KB, 2 KB, 1 KB', 'One display buffer of 128 by 64 points takes half of the RAM.'], ['Clock', 'up to 20 MHz at 4.5 V and above, 10 MHz at 2.7 V', 'On a battery it must run slower.'], ['Absolute limit for each pin', '40 mA', 'The limit of damage. Plan with 20 mA or less.']] }),
  entry('arduino-boards', {
    inside: 'A board with a microcontroller, a USB connection, a regulator and sockets. The classic Uno R3 has an ATmega328P. Newer boards carry Arm or ESP32 chips behind the same sockets.',
    peripherals: 'Those of the chip, with friendly names: `analogRead`, `digitalWrite`, `Serial`.',
    tools: 'The Arduino IDE or its command-line tool. Thousands of libraries. Programs are C++, with a hidden main that calls `setup` once and `loop` for ever.',
    good: 'From the box to a blinking light in ten minutes. An answer to nearly every question is already online. Shields plug on top.',
    weak: 'The friendly functions are slow and hide what happens. Libraries vary in quality. The board is not a product.',
    used: 'Learning, prototypes, art, workshops, laboratory helpers.',
  }, [['Topic: Arduino', '/explore/embedded/arduino'], ['Project: button and LED', '/engineering/projects/button-led'], ['Microcontroller lab', '/lab/microcontroller']], [cite('arduinoUno', 'What is on the board.')]),
  entry('esp8266', {
    inside: 'One 32-bit Tensilica L106 core and a 2.4 GHz Wi-Fi radio. The program lies in a separate flash chip on the module.',
    peripherals: 'UART, SPI, I²C and I²S, PWM in software, and one single analog input.',
    tools: 'The Arduino IDE with an extra package, PlatformIO, or Espressif’s own kit.',
    good: 'Very cheap, very well known, and good enough for a switch or a sensor on Wi-Fi.',
    weak: 'Espressif marks it as not recommended for new designs. One analog input, few free pins, no Bluetooth, little protection for firmware.',
    used: 'Existing devices, repairs, and boards you already own. For anything new choose a successor such as the ESP32-C3.',
  }, [['ESP32', '/engineering/handbook/esp32-family'], ['Choosing a microcontroller', '/learn/choosing-a-microcontroller']], [cite('esp8266', 'Core, radio, voltage and product status.')], {
    part: 'ESP8266EX', source: cite('esp8266', 'All values in this table.'), rows: [['Supply', '2.5 to 3.6 V', 'Never connect 5 V.'], ['Average current in use', '80 mA', 'A small battery lasts hours, unless the chip sleeps.'], ['Product status', 'not recommended for new designs', 'The maker’s own words. Believe them.']] }),
  entry('esp32-family', {
    inside: 'The first ESP32 has one or two Xtensa LX6 cores at up to 240 MHz with Wi-Fi and Bluetooth. Later members differ a lot: the C3 and C6 have a RISC-V core, the S3 has a faster Xtensa core and USB.',
    peripherals: 'Almost everything: PWM for LEDs and motors, touch inputs, UART, SPI, I²C, I²S, CAN (called TWAI) and an ADC that needs calibration.',
    tools: 'ESP-IDF, the maker’s own kit, with [[rtos|FreeRTOS]] built in. Arduino and MicroPython run on top of it.',
    good: 'Radio, speed and memory for the price of a sandwich. Excellent documentation. Secure boot and flash encryption are available.',
    weak: 'Hungry while the radio is on: a weak supply makes it restart. Some pins decide how it starts and must be left alone. The ADC is not very exact, and part of it cannot be used together with Wi-Fi.',
    used: 'Smart home devices, sensors, displays, small gateways.',
  }, [['Inside a microcontroller', v('microcontroller-architecture')], ['Project: Wi-Fi sensor', '/engineering/projects/wifi-sensor'], ['Topic: ESP32', '/explore/embedded/esp32']], [cite('esp32', 'Cores, memory, units and sleep current.'), cite('esp32c3', 'A RISC-V member of the family.'), cite('idfAdc', 'Why the converter is calibrated.'), cite('idfGpio', 'Which pins are special.')], {
    part: 'ESP32 and ESP32-C3', source: cite('esp32', 'The ESP32. The other values come from the ESP32-C3 datasheet.'), rows: [['RAM on the chip', '520 KB, and 400 KB in the C3', 'Two hundred times that of an Uno.'], ['Deep sleep', '10 µA, and 5 µA in the C3', 'For the bare chip. The board around it often takes far more.'], ['Clock', 'up to 240 MHz, and 160 MHz in the C3', 'Fast enough for TLS and a small web server.']] }),
  entry('stm32-family', {
    inside: 'Arm Cortex-M cores from the small M0+ to the M7 and M33. The name tells the group: F for general, L for low power, H for high performance, G for newer mainstream, W with a radio.',
    peripherals: 'Rich and exact: several fast ADCs, timers made for motors, DMA, CAN, USB, often a random number generator.',
    tools: 'STM32CubeMX draws the pins and clocks and writes start-up code. STM32CubeIDE, or any editor with arm-gcc. Nucleo boards contain a debug probe.',
    good: 'A chip for every need, a long supply promise, real debugging, thousands of pages of documentation.',
    weak: 'Those thousands of pages. Clocks must be switched on for every unit before it works. The generated code is large.',
    used: 'Drones, machine controls, medical devices, chargers, products of all kinds.',
  }, [['Topic: STM32', '/explore/embedded/stm32'], ['Cortex-M', '/engineering/handbook/cortex-m'], ['Debug probe', '/engineering/handbook/debug-probe']], [cite('stm32f411', 'Core, memory and pins of one member.'), cite('stm32f411Manual', 'Every register of the same chip.')], {
    part: 'STM32F411', source: cite('stm32f411', 'All values in this table.'), rows: [['Core and clock', 'Cortex-M4 with floating point, up to 100 MHz', 'Fast enough to control a motor thousands of times a second.'], ['Flash and RAM', 'up to 512 KB and 128 KB', 'Comfortable without an operating system, and with a small one.'], ['Pins that stand 5 V', 'up to 77', 'Not all of them, and not in every mode. The pin table tells.']] }),
  entry('raspberry-pi-pico', {
    inside: 'A small board with an RP2040, 2 MB of flash, a supply that accepts 1.8 to 5.5 volts, and holes along both sides. The Pico 2 carries an RP2350. Versions with a W have a radio.',
    peripherals: 'Those of the chip: 26 usable pins, three analog inputs, and the programmable PIO blocks.',
    tools: 'The C/C++ SDK, MicroPython, CircuitPython and Arduino. Hold the button while plugging it in, and it appears as a drive. Drop a file on it, and it runs.',
    good: 'Cheap, hard to break, beautifully documented. A second Pico can serve as a debug probe.',
    weak: 'The first one has no secure boot, and its deep sleep is not very deep. It is not a Raspberry Pi computer: it runs no Linux.',
    used: 'Teaching, USB gadgets, unusual protocols, LED strips.',
  }, [['RP2040 and RP2350', '/engineering/handbook/rp2040-chip'], ['Single-board computer', '/how-things-work/single-board-computer']], [cite('pico', 'What is on the board and which supply it accepts.'), cite('picoSdk', 'The C/C++ kit.')]),
  entry('rp2040-chip', {
    inside: 'The RP2040 has two Cortex-M0+ cores at up to 133 MHz and no flash of its own. The RP2350 has two Cortex-M33 cores or two RISC-V cores, chosen at start-up, at 150 MHz.',
    peripherals: 'UART, SPI, I²C, PWM and USB. The special part is PIO: small state machines that run their own tiny programs at the pins, and can speak protocols nobody has built in.',
    tools: 'As for the Pico. The chip can also be bought alone, for your own board.',
    good: 'Much RAM, two cores and PIO at a low price. The RP2350 adds signed boot, protected key storage and a detector for glitches.',
    weak: 'It needs an external flash chip and a crystal, except for some versions of the RP2350. Few analog inputs.',
    used: 'Keyboards, displays, instruments, and as a clever helper beside another processor.',
  }, [['Choosing a microcontroller', '/learn/choosing-a-microcontroller'], ['Topic: platforms', '/explore/embedded/mcu-platforms']], [cite('rp2040', 'Cores, memory and PIO.'), cite('rp2350', 'Cores, memory and security features.')], {
    part: 'RP2040 and RP2350', source: cite('rp2040', 'The RP2040. The other values come from the RP2350 datasheet.'), rows: [['RAM on the chip', '264 KB, and 520 KB in the RP2350', 'Room for pictures and sound.'], ['PIO state machines', '8, and 12 in the RP2350', 'Each can handle one unusual signal without the cores.'], ['Clock', 'up to 133 MHz, and 150 MHz', 'From the datasheets. Hobbyists run them faster at their own risk.']] }),
  entry('cortex-m', {
    inside: 'A family of 32-bit processor designs that Arm licenses to chip makers. M0+ is small and thrifty, M3 and M4 are the middle (the M4 has extra instructions for signals), M7 is fast, M23 and M33 add a wall between trusted and other code.',
    peripherals: 'Only a few belong to the core: the NVIC for [[interrupt|interrupts]], a system timer that every RTOS uses, and the debug unit. Everything else comes from the chip maker.',
    tools: 'arm-gcc or Clang, GDB, OpenOCD. CMSIS gives the same names for the core on every chip.',
    good: 'What you learn on one chip is worth something on all the others. Interrupts are quick, and handlers are plain C functions.',
    weak: 'Peripherals differ completely between makers, so drivers do not move with you.',
    used: 'The STM32, the RP2040, chips from NXP, Nordic, Microchip, TI and many more.',
  }, [['Timers and interrupts', '/learn/timers-and-interrupts'], ['STM32', '/engineering/handbook/stm32-family'], ['Topic: ARM and x86', '/explore/computer-architecture/arm-x86']], [cite('cortexM4', 'What the M4 adds.'), cite('cmsis', 'The common software layer.')]),
  entry('risc-v-mcu', {
    inside: 'A core that follows the open RISC-V instruction set. RV32 has 32-bit registers. Letters name the extras: I is the base, M multiplies, C has short instructions, A does atomic steps.',
    peripherals: 'As different as with Arm: the instruction set says nothing about them.',
    tools: 'GCC and LLVM support it well. Each maker adds a kit. The ESP32-C3 uses the same ESP-IDF as the older Xtensa chips.',
    good: 'No licence is needed for the instruction set, which allows cheap chips and own designs. The documents are public and readable.',
    weak: 'Interrupts and debugging differ more between makers than with Cortex-M. The choice of ready libraries is smaller, but growing quickly.',
    used: 'Radio chips such as the ESP32-C3 and C6, very cheap controllers, helpers inside larger chips, teaching.',
  }, [['Topic: RISC-V', '/explore/emerging/risc-v'], ['RISC and CISC', v('risc-and-cisc')], ['How a CPU executes instructions', '/learn/how-a-cpu-executes-instructions']], [cite('rv32i', 'The base instruction set.'), cite('esp32c3', 'A chip with a RISC-V core.'), cite('rp2350', 'A chip that offers both kinds of core.')]),
] satisfies HandbookEntry[]
