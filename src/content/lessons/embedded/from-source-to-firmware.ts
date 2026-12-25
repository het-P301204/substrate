import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'from-source-to-firmware',
  intro: {
    what: 'You write text. A chip runs numbers. Between the two stands a chain of tools: preprocessor, [[compiler]], assembler, [[linker]] and a loader that puts the result into the flash of the chip. Together they are called a **toolchain**.',
    why: 'One big program could do all of it, but separate steps can be checked, exchanged and repeated one by one. If you change one file out of a hundred, only that file has to be translated again.',
    problem: 'The chip that will run the program is too small to translate it. So the work is done on your computer, for a different kind of processor. That is called **cross-compiling**, and it means that your computer cannot simply run the result.',
    where: 'Behind the upload button of the Arduino software, behind every firmware update for a watch or a router, and in the servers of companies that build their firmware again after every change.',
    engineer: 'Error messages come from different tools and mean different things. Who knows the chain sees at once whether a message is about a typing mistake, a missing file or a full memory. It also tells you exactly what is inside the device you ship.',
  },
  simple: [
    { type: 'statement', text: 'Think of a book that is written in one language, translated chapter by chapter, bound together, and then carried to a reader who knows only the other language.' },
    'You are the author. The **compiler** is the translator. It takes one chapter at a time and knows nothing about the others. When your chapter says “see the map in the appendix”, the translator writes down “see the map, page to follow”.',
    'The **linker** is the bookbinder. It puts all chapters in order, numbers the pages, and fills in every “page to follow”. If somebody mentions a map that is in no chapter, the binder refuses, and says so.',
    'Then somebody has to carry the finished book to the reader. That is **flashing**: a cable, a small helper program, and the numbers move into the memory of the chip. After that, the chip needs you and your computer no longer. It opens the book at page one each time the power comes on.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Source file', body: 'The text you write, usually ending in .c or .cpp. Headers end in .h.' },
      { name: 'Object file', body: 'One translated chapter, with gaps where it refers to others. It ends in .o.' },
      { name: 'Library', body: 'A bundle of object files that somebody else has written. The linker takes only what is needed.' },
      { name: 'ELF file', body: 'The bound book, with extra information for a debugger: names, line numbers, addresses.', term: 'elf' },
      { name: 'Binary', body: 'Only the numbers that go into the chip, nothing else. It ends in .bin or .hex.' },
      { name: 'Build system', body: 'The helper that knows which steps are needed after a change, and runs them in the right order.' },
    ] },
    'We will follow one real program through all of this: a light that changes a thousand times and then rests, on an ATmega328P. It has two source files and one header. All the numbers in this lesson come from building it.',
    { type: 'code', language: 'c', title: 'main.c', code: `#include <util/delay.h>
#include "led.h"

static unsigned int changes = 1000;

int main(void)
{
    led_init();
    while (changes > 0) {
        led_toggle();
        _delay_ms(500);
        changes--;
    }
    return 0;
}`, notes: [
      { line: 2, text: 'The header says that led_init and led_toggle exist. How they work is in led.c, which this file never sees.' },
      { line: 4, text: 'A variable with a first value. Remember it: it needs room in flash and in RAM.' },
      { line: 8, text: 'A call to a function in another file. The compiler has to leave a gap here.' },
      { line: 14, text: 'After this line, start-up code from the library stops the chip in an endless loop.' },
    ] },
  ],
  inside: [
    { type: 'walk', title: 'Fifteen lines on their way into a chip', diagram: {
      label: 'Source files go through preprocessor, compiler and assembler to object files. The linker joins them with libraries and a memory map into an ELF file. A converter makes a hex or bin file, which a loader writes into the flash of the chip.',
      nodes: { source: ['main.c, led.c', 0, 0, 'code'], pre: ['Preprocessor', 1, 0, 'code'], comp: ['Compiler', 2, 0, 'code'], asm: ['Assembler', 3, 0, 'code'], objects: ['Object files', 3, 1, 'connection'], linker: ['Linker', 2, 1, 'logic'], libs: ['Libraries, memory map', 1, 1, 'connection'], elf: ['ELF file', 2, 2, 'connection'], bin: ['Hex or bin file', 1, 2, 'connection'], chip: ['Chip', 0, 2, 'machines'] },
      links: ['source>pre', 'pre>comp: plain C', 'comp>asm: assembly', 'asm>objects', 'objects>linker', 'libs>linker', 'linker>elf', 'elf>bin: numbers only', 'bin>chip: flash'],
    }, steps: [
      { title: 'Preprocessor', body: 'It works on text only. It copies in the headers, replaces names such as F_CPU with their values, and removes comments.', technical: 'Our 15 lines became 457. All errors about missing headers come from here. `avr-gcc -E` shows the result, which helps when a macro does something odd.', at: ['source', 'pre'] },
      { title: 'Compiler', body: 'It checks the grammar, understands the meaning, and writes instructions for exactly this processor. It also improves them on the way.', technical: 'With -Os it aims for small code, with -O2 for fast code, with -Og for code that is pleasant to debug. Warnings come from this step, because it is the only one that understands C.', at: ['pre', 'comp'] },
      { title: 'Assembler', body: 'It turns the readable instructions into numbers, one line at a time, and writes an object file.', technical: 'Unknown addresses stay open. `avr-nm main.o` lists `U led_init` and `U led_toggle`: U for undefined.', at: ['comp', 'asm', 'objects'] },
      { title: 'Linker', body: 'It collects all object files and libraries, decides where each piece goes in the memory, and fills in the addresses.', technical: 'The linker script describes the memory of the chip: where flash begins, where RAM begins, and how large they are. Here led_init landed at 0x96 and main at 0xA4 in flash.', at: ['objects', 'linker', 'libs', 'elf'] },
      { title: 'Convert', body: 'The ELF file is full of notes for people and debuggers. A small tool takes out only what the chip needs.', technical: 'Our ELF file has 7,512 bytes. The raw binary has 234.', at: ['elf', 'bin'] },
      { title: 'Flash', body: 'A loader on your computer talks to the chip, erases its flash, writes the numbers and reads them back to compare.', technical: 'Either to a [[bootloader]] over a serial line or USB, or directly to the hardware through a debug port such as [[swd]] or [[jtag]].', at: ['bin', 'chip'] },
      { title: 'Run', body: 'The chip restarts, reads the first address and goes. From here on it is alone.', at: ['chip'] },
    ] },
  ],
  deep: [
    ...simply(
      '**What do the error messages mean?** Look at who is speaking.',
      { type: 'concepts', items: [
        { name: '“No such file or directory”', body: 'The preprocessor cannot find a header. A library is missing, or its name is misspelt.' },
        { name: '“Expected ; before …”', body: 'The compiler does not understand a sentence. The mistake is on this line or the one above it.' },
        { name: '“Undefined reference to …”', body: 'The linker is missing a chapter. A function was announced but written nowhere, or its file was not included in the build.' },
        { name: '“Region overflowed”', body: 'The linker says that the book is too thick for the memory. Remove something, or choose a larger chip.' },
        { name: '“Can’t open port”', body: 'The loader cannot reach the board. Wrong port, a cable without data wires, or another program is using it.' },
      ] },
      '**Does the Arduino software do all of this?** Yes. The tick button runs everything as far as the binary. The arrow also carries it to the board. If you switch on “show verbose output” in the settings, you can watch every command go by.',
      { type: 'expand', title: 'Can I get my program back out of the chip?', text: 'Not as you wrote it. The numbers can be read out if the chip is not locked, but names, comments and structure are gone. A tool can turn the numbers back into assembly. So keep your source safe, for example in Git. The chip is no backup.' },
    ),
    ...technically(
      'These are the commands behind the button. You can run them one by one.',
      { type: 'code', language: 'bash', title: 'By hand, for an Arduino Uno', code: `FLAGS="-mmcu=atmega328p -DF_CPU=16000000UL -Os -Wall -Wextra"
avr-gcc $FLAGS -c main.c -o main.o
avr-gcc $FLAGS -c led.c -o led.o
avr-gcc $FLAGS -Wl,-Map=blink.map main.o led.o -o blink.elf
avr-size blink.elf
avr-objcopy -O ihex -R .eeprom blink.elf blink.hex
avrdude -p m328p -c arduino -P COM5 -b 115200 -U flash:w:blink.hex`, notes: [
        { line: 1, text: 'Which chip, how fast its clock is, optimise for size, and warn about everything suspicious.' },
        { line: 2, text: '-c means: compile and assemble, but do not link. The result is one object file.' },
        { line: 4, text: 'Here the same command acts as the linker. -Map asks for a list of everything it did.' },
        { line: 5, text: 'Prints text 232, data 2, bss 0.' },
        { line: 6, text: 'Takes the loadable parts out of the ELF file and writes them as Intel HEX, a text format with checksums.' },
        { line: 7, text: 'Sends it to the bootloader on the board. The port has another name on your computer.' },
      ] },
      '**Sections.** The linker sorts everything into groups. `.text` is code, `.rodata` constants, `.data` variables with a first value, `.bss` variables that start at zero. Our `changes` has 2 bytes in `.data`, and they count twice: 1000 has to be stored in flash, and is copied to RAM at the start. So flash = text + data = 234 bytes, and RAM = data + bss = 2 bytes, plus the stack.',
      '**The map file** is the most useful file that nobody reads. It lists each function with its address and size, and says which object file asked for it. If your program suddenly grows by 20 KB, search there first. Often a single `printf` with decimals or an unnoticed library is the reason.',
      'How long does loading take over a serial line? Each byte needs ten bits: one start bit, eight data bits and one stop bit.',
      { type: 'formula', tex: 't = \\frac{10\\,S}{b}', inputs: [
        { symbol: 'S', name: 'size of the firmware', unit: '', min: 234, max: 2e6, value: 30000, log: true },
        { symbol: 'b', name: 'speed of the line, in bits per second', unit: '', min: 9600, max: 2e6, value: 115200, log: true },
      ], result: { symbol: 't', name: 'time on the wire', unit: 's', of: (v) => (10 * v.S) / v.b }, say: (v, t) => `${t < 1 ? 'Less than a second' : t < 90 ? `About ${Math.round(t)} seconds` : `About ${Math.round(t / 60)} minutes`} for ${Math.round(v.S).toLocaleString('en-GB')} bytes, not counting the time the flash needs to erase and write.` },
      '**Build systems.** Make compares times: if a source file is newer than its object file, it is translated again. CMake writes such rules for you, and the SDKs for the Pico and the ESP32 use it. PlatformIO and the Arduino software hide it further. Whatever you use, write down the versions of the tools. The same source with another compiler version gives another binary, and one day you will need to build an old release again.',
      '**Debugging.** The ELF file joins addresses to lines of your source. A [[jtag|debug probe]] on the chip and a debugger on your computer use it to stop at a line, show variables and step on. The chip has only a few hardware breakpoints, because its program lies in flash and cannot simply be changed. If there is no probe, print over the serial line. It is slow, but it works everywhere.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A watch update', body: 'What arrives over Bluetooth is the binary, packed with a signature and a version number. The source never leaves the company.', to: '/how-things-work/smartwatch' },
      { title: 'A router with other software', body: 'Projects such as OpenWrt build complete firmware from source for hundreds of devices. The toolchain itself is built first.', to: '/how-things-work/wifi-router' },
      { title: 'Raspberry Pi Pico', body: 'Hold a button while you plug it in, and the board appears as a USB drive. Drop a .uf2 file on it, and a bootloader in the chip writes it to flash.', to: '/engineering/handbook/raspberry-pi-pico' },
      { title: 'A small laboratory for this', body: 'In the processor lab you can write assembly and see at once which numbers it becomes.', to: '/lab/computer-architecture/run-a-program' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The tools and files of a build: build system, compiler, assembler, linker, linker script, libraries, map file, loader, serial monitor and debugger.',
      nodes: { build: ['Build system', 0, 0, 'code'], compiler: ['Compiler', 1, 0, 'code'], assembler: ['Assembler', 2, 0, 'code'], script: ['Linker script', 0, 1, 'connection'], linker: ['Linker', 1, 1, 'logic'], map: ['Map file', 2, 1, 'connection'], loader: ['Loader', 0, 2, 'machines'], debugger: ['Debugger', 2, 2, 'machines'], monitor: ['Serial monitor', 1, 2, 'machines'] },
      links: ['build>compiler: what changed', 'compiler>assembler', 'assembler>linker: objects', 'script>linker', 'linker>map', 'linker>loader: binary', 'linker>debugger: ELF', 'loader<>monitor: same port'],
    }, components: [
      { id: 'build', name: 'Build system', purpose: 'Runs only the steps that are needed.', how: 'It knows which file depends on which, and compares times.', technical: 'If strange faults disappear after a complete rebuild, a dependency was missing from its list.', inputs: 'Rules and files', outputs: 'Commands', connects: 'All other tools', common: 'Make, CMake with Ninja, PlatformIO', topic: 'firmware-development' },
      { id: 'compiler', name: 'Compiler', purpose: 'Translates C into instructions for one processor.', how: 'It reads one file at a time, checks it and improves the result.', technical: 'A cross-compiler carries its target in its name: avr-gcc, arm-none-eabi-gcc, riscv32-esp-elf-gcc.', inputs: 'Source and headers', outputs: 'Assembly and warnings', connects: 'Assembler', common: 'GCC, Clang', topic: 'source-to-machine-code' },
      { id: 'assembler', name: 'Assembler', purpose: 'Turns instruction names into numbers.', how: 'One line becomes one instruction, two or four bytes long.', inputs: 'Assembly', outputs: 'An object file', connects: 'Linker', topic: 'instruction-sets' },
      { id: 'script', name: 'Linker script', purpose: 'Describes the memory of the chip.', how: 'It says where flash and RAM lie, and which section goes where.', technical: 'It also reserves the first addresses for the vector table, and leaves room for a bootloader. A wrong script gives firmware that builds well and never starts.', inputs: 'The memory map in the datasheet', outputs: 'A plan for the linker', connects: 'Linker', topic: 'firmware-development' },
      { id: 'linker', name: 'Linker', purpose: 'Joins the pieces and gives everything an address.', how: 'It looks for each open name in the other object files and in the libraries.', technical: 'With -ffunction-sections and --gc-sections, it leaves out functions that nobody calls.', inputs: 'Object files, libraries, script', outputs: 'ELF file and map', connects: 'Loader and debugger', topic: 'firmware-development' },
      { id: 'map', name: 'Map file', purpose: 'Shows what fills the memory.', how: 'A long list of names, addresses and sizes.', inputs: 'The decisions of the linker', outputs: 'An answer to “why is it so large?”', connects: 'You', topic: 'c-memory' },
      { id: 'loader', name: 'Loader', purpose: 'Carries the binary into the chip.', how: 'It speaks with the bootloader or a debug probe: erase, write, compare.', technical: 'Always let it verify. A bad cable causes single wrong bits.', inputs: 'Hex or bin file', outputs: 'A programmed chip', connects: 'Serial port, USB, debug port', common: 'avrdude, esptool, OpenOCD', topic: 'bootloaders' },
      { id: 'debugger', name: 'Debugger', purpose: 'Stops the program and looks inside.', how: 'It uses the ELF file to show your source lines and not bare addresses.', technical: 'Stopping the core does not stop the motor. Think about what your hardware does while the program stands still.', inputs: 'ELF file and a probe', outputs: 'Variables, registers, call stack', connects: 'Debug port', common: 'GDB', topic: 'hardware-debugging' },
      { id: 'monitor', name: 'Serial monitor', purpose: 'Shows what the program prints.', how: 'A window for the text that comes over the serial line.', technical: 'Both ends must use the same speed, or you see random characters. Printing takes time and can hide timing faults.', inputs: 'Bytes from the chip', outputs: 'Text', connects: 'UART or USB', common: '115,200 bits per second', topic: 'uart' },
    ] },
  ],
  system: [
    'In a team, a server does the building. Each change is built from an empty folder, with the same tool versions, for each kind of device. Then the tests run. The result gets a number, and the ELF file is kept beside the binary for years. When a device in the field reports a crash at address 0x1A4C, that ELF file translates the address into a line of source.',
    ...technically('Put the version into the binary by itself: let the build system pass the Git commit as a definition, such as `-DFW_VERSION=\\"1.4.2-g3f2a1c\\"`, and print it at start-up. Then nobody ever has to ask which firmware a device runs. A tool such as `addr2line -e firmware.elf 0x1A4C` answers the crash question.'),
    ...simply('Even alone, do two things from the first day. Keep your source in Git, so that you can always go back to what worked. And give each version that leaves your desk a number.'),
    { type: 'note', title: 'Why the first build takes so long', text: 'The first time, the complete library is translated as well, hundreds of files. After that only your changed files are, and a build takes seconds. If every build is slow, look for a header that everybody includes and that changes all the time.' },
  ],
  security: [
    'Whoever controls the toolchain controls the device. The best source is worthless if somebody changes the binary afterwards.',
    { type: 'concepts', items: [
      { name: 'Sign what you ship', body: 'The last step of a build should be a signature. The chip checks it before it runs the program. The signing key does not belong on the build computer of a developer.' },
      { name: 'Known sources', body: 'A library from the internet runs with all the rights of your firmware. Fix its version, and know who maintains it.' },
      { name: 'Repeatable builds', body: 'If two people get exactly the same bytes from the same source, nobody can slip something in unnoticed.' },
      { name: 'No secrets in the program', body: 'Texts in a binary can be read by anyone with one simple command. Passwords and keys have no place there.' },
    ] },
    ...technically('Debug builds often contain assertions with file names, test commands and an open debug port. Make the release build a separate configuration, and check the finished binary, not only the settings.'),
  ],
  takeaways: [
    'Preprocess, compile, assemble, link, convert, flash: each tool does one thing.',
    'The compiler sees one file at a time. The linker joins them and gives everything an address.',
    '“Undefined reference” is a linker message: something was announced and never found.',
    'Flash holds text + data. RAM holds data + bss, and the stack.',
    'Keep the ELF file and the tool versions of every release you ship.',
  ],
  check: { questions: [
    ask('undefined', 'choice', 'You call `sensor_read()`, include its header, and get “undefined reference to sensor_read”. What is wrong?',
      wrong('The header was not found', 'Then the message would come earlier, from the preprocessor, and speak of a missing file.'),
      right('The file or library with the function was not linked', 'The header promised it. The linker could not find it anywhere.'),
      wrong('The function has the wrong type', 'The compiler checks types, and its message would name the line.')),
    ask('sizes', 'choice', 'A build reports text 20,000, data 500 and bss 1,200. How much flash and how much RAM does it need, without the stack?',
      wrong('Flash 20,000 and RAM 500', 'The first values of data also lie in flash, and bss also needs RAM.'),
      right('Flash 20,500 and RAM 1,700', 'data counts twice: its values are stored in flash and copied to RAM. bss only needs RAM.'),
      wrong('Flash 21,700 and RAM 1,700', 'bss is only zeros. It takes no room in flash.')),
    ask('cross', 'concept', 'Why can your laptop not run the firmware that it has just built?',
      right('It contains instructions for a different processor', 'The compiler translated for the chip. A laptop with another instruction set would need an emulator.'),
      wrong('The file is too small', 'Size makes no difference. The language of the instructions does.'),
      wrong('Firmware must first be signed', 'A signature matters for the device, if at all. It does not translate anything.')),
    ask('grow', 'scenario', 'After adding one line, your firmware no longer fits. Where do you look first?',
      wrong('In the preprocessor output', 'It shows text, not the size of the result.'),
      right('In the map file, compared with the one before', 'It lists every function with its size, and shows which large library came in with that line.'),
      wrong('In the serial monitor', 'The program was never loaded, so it prints nothing.')),
    ponder('release', 'practice', 'You send ten devices to friends. Which files and notes do you keep, so that you can repair a fault in one year?', 'The exact source, as a tagged commit in Git. The binary that was loaded and the ELF file that belongs to it. The versions of the compiler, the SDK and all libraries, and the build settings. The version number that the devices print at start-up. And, if the devices accept updates, the signing key, kept safe in a second place. With these you can translate a crash address into a line, build the same firmware again and send a corrected one.'),
  ] },
  related: [
    { label: 'Memory of a processor', to: '/lab/computer-architecture/write-a-program', why: 'Write assembly yourself, and see what an assembler makes of it.' },
    { label: 'How a computer boots', to: '/learn/how-a-computer-boots', why: 'What happens on a large machine after the power comes on.' },
    { label: 'The architecture of firmware', to: '/learn/firmware-architecture', why: 'What the start-up code does before main, and how to structure what follows.' },
    { label: 'Handbook: debug probe', to: '/engineering/handbook/debug-probe', why: 'The tool that uses the ELF file to look into a running chip.' },
  ],
  references: [
    cite('gccStages', 'The four stages of a build and the options that stop after each.'),
    cite('linker', 'How a linker script places .text, .data and .bss.'),
    cite('objcopy', 'Turning an ELF file into a raw binary or a hex file.'),
    cite('gdb', 'Breakpoints and the limited number of hardware breakpoints.'),
    cite('pico', 'Loading a .uf2 file onto a Pico by drag and drop.'),
  ],
} satisfies Lesson
