import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'map-esp32-board',
  objective: 'Draw the complete map of one real development board, the ESP32-DevKitC V4, from its published documents alone: parts, buses, memory, power, and every way in. No board is needed.',
  prerequisites: [need('Reading a board you have never seen', '/learn/hardware-reverse-engineering'), need('Choosing a microcontroller', '/learn/choosing-a-microcontroller'), need('UART, I2C and SPI', '/learn/uart-i2c-spi'), need('Table: buses and ports of a device', '/security/tables#device-buses'), need('Drawing: the board explorer', '/visualizations/board-explorer')],
  setup: ['Paper and four colours, for power, data, start-up and debugging.', 'The user guide of the board and the datasheet of the ESP32, both free on the pages of Espressif. The links stand at the end of this page.', 'If you own such a board: a magnifying glass. It stays without power.'],
  safety: 'This is a map, drawn from public documents of a board that is made for developers. Leave its fuses alone: what is burnt into them stays for ever, and a board can become useless.',
  requirements: ['Every part on the map has a source: guide, datasheet or your own eyes.', 'All ways in are listed, with what each allows on a board as it is delivered.', 'Pins with a second meaning at start-up are marked.', 'The six pins that belong to the flash chip are marked as taken.', 'A last column says which protection the maker offers for each way in.'],
  architecture: {
    label: 'The computer reaches the module through a USB bridge. Inside the module, the chip loads its program from a separate flash memory. Debug pins and buttons lead directly to the chip.',
    nodes: { pc: ['Computer', 0, 1, 'machines'], bridge: ['USB-to-UART bridge', 1, 1, 'connection'], chip: ['ESP32: two cores, ROM, RAM, fuses', 2, 1, 'machines'], flash: ['Flash, 4 MB, in the module', 3, 1, 'matter'], air: ['Antenna: Wi-Fi, Bluetooth', 2, 0, 'connection'], buttons: ['Buttons Boot and EN', 1, 0, 'matter'], header: ['Two rows of 19 pins', 2, 2, 'matter'], jtag: ['Four of them: JTAG', 1, 2, 'code'] },
    links: ['pc<>bridge: USB', 'bridge<>chip: serial line', 'chip<>flash: SPI', 'air<>chip', 'buttons>chip: start, reset', 'header<>chip', 'jtag<>header'],
  },
  steps: [
    { title: 'Collect the documents first', text: 'Look for four things: the user guide of the board, its schematic, the datasheet of the module and the datasheet of the chip. Write down version and date of each. For this board all four are public, which is the exception in the world of products.' },
    { title: 'List the parts', text: 'Go round the picture in the guide, clockwise. For each part write what it does and to whom it speaks. Try it before you compare.', output: `Part                     Work                                          Speaks to
ESP32-WROOM-32E          module: chip, flash, antenna                  everything
USB-to-UART bridge       turns USB into a serial line, up to 3 Mbps    computer, UART0
Micro-USB socket         power and data                                bridge, power
Button EN                reset                                         reset pin of the chip
Button Boot              choice at the start                           GPIO0
LED "5V power on"        shows power                                   5 V
Two rows of 19 pins      most pins of the module                       whatever you connect` },
    { title: 'Follow the program', text: 'The chip contains ROM and RAM, but your program lies in a separate flash memory inside the module, reached over SPI. Six pins, `D0` to `D3`, `CMD` and `CLK`, lead there. They are also on the outer rows, and the guide asks you not to use them. For your map this means: the bus between chip and memory can be touched from outside.' },
    { title: 'Mark the pins that are asked at the start', text: 'At reset the chip reads five pins once, and remembers the answer. The two that matter most are `GPIO0` and `GPIO2`.', output: `Pin             Normal   What it decides at reset
GPIO0           high     high: start the program in flash; low: wait for a download
GPIO2           low      must be low, or free, for a download
GPIO12 (MTDI)   low      voltage for the flash. High on this board: may not start
GPIO15 (MTDO)   high     low: the ROM prints no messages
GPIO5           high     together with GPIO15: timing for a rarely used bus` },
    { title: 'List every way in', text: 'Now the security part. What can somebody do with a new board on which nobody has switched on a protection? A development board is meant to be open, so none of this is a flaw. It becomes one when the same state is shipped inside a product.', output: `Way in                Allows on a new board                      Protection the maker offers
USB and UART0         reading messages; new program over cable   switch off download mode (chip v3.0 or newer)
Button Boot, GPIO0    choosing the download                      the same
JTAG, GPIO12 to 15    stopping the chip, reading its memory      off, together with secure boot or encryption
Pins of the flash     listening to the bus between chip and      flash encryption, one key for each device
                      memory
Wi-Fi, Bluetooth      whatever your program answers to           encrypted connections, checked certificates
Updates by radio      a new program                              signed images, secure boot, counter` },
    { title: 'Draw it on one page', text: 'Boxes for parts, lines for buses, one colour for each kind. Write protocol and direction on every line. Then draw a dashed line round everything that can be reached without opening a case. On a bare board that is everything. In a product it should be the radio and perhaps one button.' },
    { title: 'Check three claims against a second source', text: 'Choose three lines from your map and find each in another document. A good one to begin with: which pins are JTAG? The guide of the board prints `MTMS`, `MTDI`, `MTCK` and `MTDO` beside `GPIO14`, 12, 13 and 15. The page about debugging says the same. If two sources disagree, write down both and the versions.' },
  ],
  explanation: [
    'A map comes before any opinion about security. Whoever begins with weaknesses finds those that they already know. Whoever begins with parts and lines finds the bus that nobody thought of.',
    'Many pins have several jobs, and one of them only for a moment at the start. That is why a wire on the wrong pin can stop a board, and why the start-up pins belong on every security map.',
    'The maker has a protection for nearly every way in. All of them must be chosen, set and tested by whoever builds a product. Chips are delivered open, because closed ones could not be programmed.',
  ],
  tests: [
    test('Ask your map: how does a new program get into the board?', 'Two ways on a new board: over USB and `UART0` in download mode, and by JTAG. A third appears if your program accepts updates by radio.'),
    test('Ask: which pins may I use for a relay without risk?', 'Not the six of the flash, not the five of the start-up without thinking, and not `GPIO34`, 35, 36 and 39, which are inputs only according to the guide.'),
    test('Ask: is there an SWD port?', 'No. This chip has JTAG, and the documentation says that SWD is not supported. If your map shows one, you copied it from another chip.'),
    test('Give the map to somebody with the board in their hand.', 'They find each part within a minute.'),
  ],
  result: 'One page with a map, a list of ways in and the protection for each, with a source for every line.',
  report: ['Name and version of the board, and the documents used, with dates.', 'The map on one page, with a key for the colours.', 'The list of parts, each with its source.', 'Start-up pins and pins that are taken.', 'Ways in, what each allows as delivered, and the protection on offer.', 'Open questions, and where the answer could be found.'],
  real: ['A product has no user guide. There you read the markings on the chips, follow traces, and write “unknown” far more often.', 'Boards change without a new name. The guide itself mentions a capacitor, `C15`, that caused trouble on earlier boards.', 'Copies of this board from other makers look the same, and may carry another bridge, another module, or other pins.', 'The map shows what is possible. Whether a protection is switched on in one particular board, no document can tell you.'],
  checked: 'Every fact about the board was read in the user guide of Espressif, in the datasheet of the ESP32 (version 5.3), and in the documentation about boot mode, JTAG and security. No board was connected, and nothing was measured.',
  improvements: ['Do the same with another board that has public documents, such as a Raspberry Pi Pico, and compare the ways in.', 'Add the power: which part gets 5 V, which 3.3 V, and what makes one from the other?', 'Write the settings that you would choose for a product with this chip, in the order in which they are switched on.', 'Go on with the invented door sensor in the project “Every maintenance door”.'],
  references: [cite('espDevkitV4', 'Parts, buttons, power and all 38 pins of the board.'), cite('esp32', 'Start-up pins, boot modes and memory of the chip.'), cite('espBootMode', 'What `GPIO0`, 2, 12 and 15 do at reset.'), cite('espJtagPins', 'Which four pins form the debug port.'), cite('espSecurity', 'The protections of the chip, and when debug port and download mode are switched off.')],
} satisfies SecurityProject
