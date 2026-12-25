import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'c-for-microcontrollers',
  intro: {
    what: '[[c|C]] is a programming language from the early 1970s. It has few words, it is translated straight into machine instructions, and most of the firmware in the world is written in it or in its close relative C++.',
    why: 'A small chip has a few kilobytes of memory and no operating system. C adds almost nothing of its own: you can see how many bytes each variable takes, and roughly which instructions each line becomes.',
    problem: 'Writing machine instructions by hand is slow, and works for one kind of processor only. C keeps the control over the hardware, but the same program can be translated for an AVR, an ESP32 or an STM32.',
    where: 'In microwaves, car engines, satellites, routers and the kernels of Linux and Windows. An Arduino sketch is C++, and nearly everything in this lesson works there unchanged.',
    engineer: 'C does exactly what you wrote. It does not check that a number fits or that a list has a tenth entry. Knowing what the language promises, and what it does not, is the difference between code that works and code that seems to.',
  },
  simple: [
    { type: 'statement', text: 'A program is a recipe for somebody who is fast, tireless and has no common sense at all.' },
    'A recipe has ingredients and steps. In a program, the ingredients are **variables**: labelled boxes that each hold one value. The steps are **statements**, one after the other. Some steps say “if the pan is hot, add the butter”. That is a **condition**. Some say “stir until it is smooth”. That is a **loop**. And a recipe can say “make the pastry, see page 12”. That is a **function**, a small recipe with a name, which you can use again and again.',
    'That is nearly all of it. With variables, conditions, loops and functions, you can describe anything a computer can do.',
    'What takes practice is the missing common sense. A cook knows that you cannot add minus three eggs. The processor does not. If a box is made for numbers up to 255 and you put 256 in, it does not complain. The box simply shows 0, like the counter of an old car after its last kilometre.',
  ],
  fundamentals: [
    'Here is a complete small program for an Arduino. Read it aloud, line by line, before you read the notes.',
    { type: 'code', language: 'cpp', title: 'A fan with a memory', code: `const int LIMIT = 28;          // degrees
int warm_seconds = 0;

int read_celsius() {
  int raw = analogRead(A0);
  return map(raw, 0, 1023, -50, 450);
}

void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  if (read_celsius() > LIMIT) {
    if (warm_seconds < 10) warm_seconds++;
  } else {
    warm_seconds = 0;
  }
  digitalWrite(9, warm_seconds >= 10 ? HIGH : LOW);
  delay(1000);
}`, notes: [
      { line: 1, text: 'A value that never changes, with a name. If you want 26 degrees later, you change one line. Everything after // is a comment for people.' },
      { line: 2, text: 'A variable: a box for a whole number, called warm_seconds, starting at 0.' },
      { line: 4, text: 'A function. int says that it gives back a whole number. The empty brackets say that it needs nothing.' },
      { line: 6, text: 'return hands the result back to whoever asked. This sensor gives half a volt at 0 °C and 10 millivolts for each degree, so 0 to 5 volts means −50 to 450 °C.' },
      { line: 14, text: 'A condition. The part in the first braces happens only if it is true. Otherwise the part after else.' },
      { line: 15, text: '++ adds one. The count stops at ten, because without a limit it would no longer fit into an int after nine hours.' },
      { line: 19, text: 'The fan runs only after ten warm seconds in a row, so a short sunbeam does not start it.' },
    ] },
    { type: 'concepts', items: [
      { name: 'Type', body: 'What kind of value a box can hold, and how many bytes it takes. `int` is a whole number, `bool` is true or false, `float` has a decimal point.' },
      { name: 'Assignment', body: 'A single = puts the value on the right into the box on the left. It is an order, not a statement of fact.' },
      { name: 'Comparison', body: 'A double == asks whether two values are equal. Mixing up = and == is the classic beginner’s mistake.' },
      { name: 'Block', body: 'Everything between { and }. A variable made inside a block disappears at its end.' },
    ] },
  ],
  inside: [
    'What does the chip make of such a program? Follow one line on its way.',
    { type: 'walk', title: 'What becomes of warm_seconds++', diagram: {
      label: 'A line of C is translated by the compiler into three instructions in flash. The core loads the variable from RAM into a register, adds one and stores it back.',
      nodes: { line: ['Your line of C', 0, 0, 'code'], compiler: ['Compiler', 1, 0, 'code'], flash: ['Instructions in flash', 2, 0, 'connection'], core: ['Core', 2, 1, 'logic'], register: ['Register', 1, 1, 'logic'], ram: ['Variable in RAM', 0, 1, 'connection'] },
      links: ['line>compiler', 'compiler>flash: on your computer', 'flash>core: fetch', 'core>register: add 1', 'ram<>register: load, store'],
    }, steps: [
      { title: 'You write one line', body: '`warm_seconds++;` says: make this box one larger.', at: ['line'] },
      { title: 'The compiler translates it', body: 'On your computer, the [[compiler]] turns the line into instructions for your chip. It also decides where in memory the box will be.', technical: 'For an Arduino Uno, an int has 16 bits and the core works with 8, so there are two loads, an addition across both bytes and two stores. A 32-bit chip needs one of each.', at: ['line', 'compiler', 'flash'] },
      { title: 'Load', body: 'The core copies the value from RAM into a register, its own small working space.', at: ['flash', 'core', 'register', 'ram'] },
      { title: 'Add', body: 'One is added in the register. RAM still holds the old value at this moment.', technical: 'If an interrupt changes the variable exactly now, its change will be overwritten. A later lesson is about that.', at: ['core', 'register'] },
      { title: 'Store', body: 'The new value goes back to RAM.', at: ['register', 'ram'] },
    ] },
    'Every line of C is a promise about the result, not about the instructions. The compiler may keep the variable in a register, merge two lines, or leave out work that has no effect. That is why C is fast, and also why it sometimes surprises people.',
  ],
  deep: [
    ...simply(
      '**Loops** come in two kinds. `while (…)` repeats as long as something is true. `for` counts. This one blinks three times:',
      { type: 'code', language: 'cpp', title: 'Blink three times', code: `for (int i = 0; i < 3; i++) {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}`, notes: [
        { line: 1, text: 'Three parts: start with i at 0, go on while i is less than 3, add one after each round. So i is 0, 1, 2.' },
        { line: 5, text: 'Without this second pause the light would seem to stay on.' },
      ] },
      '**Lists** of values are called arrays. `int last[8];` makes eight boxes in a row, numbered from 0 to 7. There is no box number 8, and C will not stop you from using it. That one mistake has caused more trouble than any other.',
      '**Numbers have limits.** On an Arduino Uno, an `int` goes up to 32,767. Milliseconds since the start pass that after half a minute. That is why time is kept in a larger type, `unsigned long`.',
      { type: 'expand', title: 'Do I have to learn all the rules first?', text: 'No. Take a program that works, change one number, and see what happens. Then change one line. The compiler tells you when it does not understand something, and its first message is usually the useful one. Read that one and ignore the rest.' },
    ),
    ...technically(
      'The sizes of `int` and `long` depend on the chip. On an AVR an int has 16 bits, and on a 32-bit chip 32. So firmware uses the types from `stdint.h`, which say what they are: `uint8_t` is an unsigned number of 8 bits, `int32_t` a signed one of 32.',
      { type: 'formula', tex: 'max = 2^{n} - 1', inputs: [
        { symbol: 'n', name: 'bits in an unsigned type', unit: 'bits', min: 1, max: 32, value: 16, step: 1 },
      ], result: { symbol: 'max', name: 'largest value', unit: '', of: (v) => 2 ** v.n - 1 }, say: (v, m) => `As milliseconds, that lasts ${m < 1000 ? `${m} ms` : m < 6e4 ? `${(m / 1000).toFixed(1)} s` : m < 3.6e6 ? `${(m / 6e4).toFixed(1)} minutes` : m < 8.64e7 ? `${(m / 3.6e6).toFixed(1)} hours` : `${(m / 8.64e7).toFixed(1)} days`}, and then the counter starts again at 0. A signed type of ${v.n} bits reaches about half as far.` },
      'When an **unsigned** number passes its largest value it starts again at zero, and the language guarantees this. When a **signed** number overflows, the behaviour is undefined: the compiler may assume that it never happens, and build strange code around that assumption. Use the guarantee to compare times:',
      { type: 'code', language: 'c', title: 'Two pieces every firmware needs', code: `#include <stdbool.h>
#include <stdint.h>

/* True once "wait" milliseconds have passed since "start". */
bool elapsed(uint32_t now, uint32_t start, uint32_t wait)
{
    return now - start >= wait;
}

/* 10-bit reading of a TMP36 at a 5 V reference, in tenths of a degree. */
int16_t to_tenths(uint16_t raw)
{
    int32_t millivolts = (int32_t)raw * 5000 / 1024;
    return (int16_t)(millivolts - 500);
}`, notes: [
        { line: 7, text: 'This stays right when the counter wraps round. The version “now >= start + wait” fails at that moment, after 49.7 days.' },
        { line: 13, text: 'raw is widened first. On an Uno, raw * 5000 in 16 bits would overflow as soon as raw is 14.' },
        { line: 14, text: '500 mV means 0 °C, and 1 mV is a tenth of a degree. No floating point is needed.' },
      ] },
      '**Integer promotion** is the rule behind most surprises. Before calculating, C turns small types into int. So `uint8_t a = 200, b = 100;` gives `a + b` as 300, not 44. It becomes 44 only when you store it in a uint8_t again. And if an operation mixes signed and unsigned numbers of the same size, the signed one is converted: `-1 < 1u` is false. Let the compiler warn you. Switch on `-Wall -Wextra`, and treat each warning as a question that deserves an answer.',
      'Other habits come from small chips. Integer division cuts off, so multiply before you divide. A chip without a floating-point unit does float arithmetic in software, which is slow and large, so calculate in tenths or thousandths. And `const` on a table lets the linker keep it in flash instead of RAM, on most chips.',
      '**Several files.** A header (`.h`) says what exists. A source file (`.c`) says how it works.',
      { type: 'code', language: 'c', title: 'thermo.h: the shop window of a module', code: `#ifndef THERMO_H
#define THERMO_H

#include <stdint.h>

/** Temperature in tenths of a degree Celsius. */
int16_t thermo_read(void);

#endif`, notes: [
        { line: 1, text: 'This guard makes sure the contents are used only once, even if two files include the header.' },
        { line: 6, text: 'The unit belongs in the comment, or even in the name. Many faults are units that somebody assumed.' },
        { line: 7, text: 'A declaration: name, result and inputs, without the body. void in the brackets means “takes nothing”.' },
      ] },
      'Keep everything that others do not need out of the header, and mark it `static` in the source file. Then nobody can depend on it by accident.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'The start of a computer', body: 'The first code of a laptop and large parts of every operating system kernel are C, because nothing else is there yet to help.', to: '/learn/how-a-computer-boots' },
      { title: 'Wi-Fi router', body: 'Its Linux system, its drivers and most of its tools are C programs.', to: '/how-things-work/wifi-router' },
      { title: 'Electric car', body: 'Safety-critical control units are written in a restricted C, with rules that forbid its dangerous corners and tools that check them.', to: '/how-things-work/electric-car' },
      { title: 'Your lab', body: 'The microcontroller lab here runs a small part of this language. Everything you type there also makes sense on a real board.', to: '/lab/microcontroller/read-analog' },
    ] },
  ],
  parts: [
    'The building blocks of a C program, and how they lean on each other.',
    { type: 'explorer', diagram: {
      label: 'Building blocks of a C program: types describe variables, operators combine them, conditions and loops decide what runs, functions group statements, headers announce them, and main or setup and loop is where it starts.',
      nodes: { types: ['Types', 0, 0, 'logic'], variables: ['Variables', 1, 0, 'connection'], operators: ['Operators', 2, 0, 'logic'], conditions: ['Conditions', 0, 1, 'code'], functions: ['Functions', 1, 1, 'code'], loops: ['Loops', 2, 1, 'code'], headers: ['Headers', 0, 2, 'connection'], main: ['The start', 1, 2, 'machines'], arrays: ['Arrays', 2, 2, 'connection'] },
      links: ['types>variables', 'variables<>operators', 'conditions>functions', 'loops>functions', 'variables>functions', 'headers>functions', 'main>functions: calls', 'loops>arrays: walk through'],
    }, components: [
      { id: 'types', name: 'Types', purpose: 'Say what a value is and how large it can be.', how: 'Choose the smallest type that surely fits, and an unsigned one if it can never be negative.', technical: 'uint8_t, int16_t, uint32_t and bool cover nearly everything. A float has about seven good digits.', inputs: 'Your knowledge of the range', outputs: 'Bytes in memory', connects: 'Every variable and function', topic: 'data-representation' },
      { id: 'variables', name: 'Variables', purpose: 'Remember values.', how: 'Outside a function they live as long as the program. Inside, only until the function ends.', technical: 'static inside a function gives it a memory between calls. static outside hides the name from other files.', inputs: 'Assignments', outputs: 'Values', connects: 'RAM', topic: 'c-memory' },
      { id: 'operators', name: 'Operators', purpose: 'Calculate and compare.', how: '+ − * / % for arithmetic, == != < > for comparing, && || ! for combining.', technical: '% is the remainder. & | ^ ~ << >> work on single bits, and beginners often confuse & with &&.', inputs: 'One or two values', outputs: 'A new value', connects: 'Variables', topic: 'boolean-algebra' },
      { id: 'conditions', name: 'Conditions', purpose: 'Choose between ways.', how: 'if and else for one question, switch for a list of cases.', technical: 'In a switch, each case needs its own break, or the next one runs as well.', inputs: 'Something true or false', outputs: 'One of two ways', connects: 'Functions', topic: 'c-language' },
      { id: 'functions', name: 'Functions', purpose: 'Give a piece of work a name.', how: 'They take values, do something and may give one back. A good one does a single thing that its name describes.', technical: 'Arguments are copies. A function cannot change the caller’s variable unless it is given its address.', inputs: 'Arguments', outputs: 'A result', connects: 'Each other', common: '5 to 40 lines', topic: 'c-language' },
      { id: 'loops', name: 'Loops', purpose: 'Repeat.', how: 'for when you know how often, while when you wait for something.', technical: 'A loop that waits for hardware needs a way out, or a broken sensor stops the whole device.', inputs: 'A condition', outputs: 'Repetition', connects: 'Arrays and conditions', topic: 'c-language' },
      { id: 'headers', name: 'Headers', purpose: 'Announce what a file offers.', how: 'Other files include them, and then know the names, types and constants.', inputs: 'Declarations', outputs: 'An agreement between files', connects: 'The files of a program', topic: 'firmware-development' },
      { id: 'main', name: 'The start', purpose: 'Where your code begins.', how: 'In plain C it is main. In an Arduino sketch, main is hidden, and calls setup once and loop for ever.', inputs: 'Reset', outputs: 'The life of the device', connects: 'Start-up code before it', topic: 'arduino' },
      { id: 'arrays', name: 'Arrays', purpose: 'Hold many values of one kind.', how: 'Boxes in a row, counted from 0.', technical: 'Their size is fixed when the program is translated. Nothing checks the index.', inputs: 'An index', outputs: 'One element', connects: 'Loops and memory', topic: 'c-memory' },
    ] },
  ],
  system: [
    'A program for a device usually has three layers. At the bottom are files that know the hardware: read this pin, start that timer. In the middle are files that know the parts: read the thermometer in degrees. On top is the part that knows what the device is for: if it is too warm for ten seconds, start the fan. In C you express these layers with files and headers.',
    'When something does not work, use the order in which the program was made. Does it compile without warnings? Does a printed line show the value that you expect? Is the value wrong already when it arrives, or only after your calculation? Halving the distance like this finds most faults quickly.',
    ...technically('You can also test the upper two layers on your computer. A function such as `to_tenths` needs no chip at all. Compile it with an ordinary compiler, feed it the readings 0, 154 and 1023, and compare the results with your own sums: −500, 251 and 4495 tenths of a degree.'),
    ...simply('Write small pieces and try each one at once. A program of a hundred lines that was never run has several faults in it, and they hide behind each other.'),
  ],
  security: [
    'C trusts you completely. That makes it fast, and it makes mistakes expensive.',
    { type: 'concepts', items: [
      { name: 'Writing past the end', body: 'If a message is longer than its array, the rest overwrites whatever lies behind it. Attackers have used this for decades. Always check the length first.' },
      { name: 'Numbers that wrap', body: 'A length that wraps round to a small number passes a check it should have failed. Check before you add, not after.' },
      { name: 'Values from outside', body: 'Everything that arrives by cable or radio may be wrong on purpose. Test that it lies in a sensible range before you use it.' },
      { name: 'Ignored warnings', body: 'Many weaknesses were announced by the compiler, and somebody scrolled past. Aim for a build with no warnings at all.' },
    ] },
  ],
  takeaways: [
    'Variables, conditions, loops and functions are enough to describe any program.',
    'Use types that state their size, such as uint8_t and int32_t.',
    'Unsigned numbers wrap round to zero. Signed overflow is undefined, so never let it happen.',
    'C calculates in int at least. Widen a value before you multiply it.',
    'Headers say what a module offers. Source files say how it does it.',
  ],
  check: { questions: [
    ask('wrap', 'choice', 'A uint8_t holds 250. You add 10 and store the result in it again. What does it hold?',
      wrong('260', 'Eight bits reach only to 255.'),
      right('4', '260 minus 256. Unsigned numbers wrap round, and the language guarantees it.'),
      wrong('255', 'C does not stop at the largest value. It starts again from zero.')),
    ask('equals', 'choice', 'What does `if (state = 3)` do?',
      wrong('It tests whether state is 3', 'That needs two equals signs.'),
      right('It puts 3 into state and is always true', 'A single = is an assignment. Its value is 3, and anything other than 0 counts as true.'),
      wrong('It is an error, and the program is not built', 'It is allowed, so it builds. With warnings switched on, the compiler at least points at it.')),
    ask('order', 'scenario', 'On an Arduino Uno, `int mv = raw * 5000 / 1024;` gives nonsense for most readings. Why?',
      wrong('5000 / 1024 is calculated first and gives 4', 'Multiplication and division run from left to right, so the product comes first.'),
      right('raw * 5000 does not fit into 16 bits', 'An int on this chip ends at 32,767. Widen raw to int32_t before multiplying.'),
      wrong('analogRead returns a text', 'It returns a whole number from 0 to 1023.')),
    ponder('static', 'concept', 'What is the difference between a variable inside a function with `static`, and one without?', 'Without static, the variable is made afresh each time the function is called, and it is gone when the function ends. With static, there is one box that exists for the whole life of the program. It is set to its first value once, and keeps what it holds between calls. Both can be used only inside that function. The debouncing function in the lesson on pins relies on this.'),
    ponder('average', 'practice', 'Write a function that returns the average of eight readings in an array of uint16_t, without overflowing and without floating point.', 'Add them up in a uint32_t, because eight values of up to 65,535 do not fit into 16 bits. Then divide by 8. In words: uint32_t sum = 0; for (uint8_t i = 0; i < 8; i++) sum += readings[i]; return sum / 8; The loop must stop before 8, because the last element has number 7. To round and not cut off, add 4 before dividing.'),
  ] },
  related: [
    { label: 'Try it: read an analog value', to: '/lab/microcontroller/read-analog', why: 'Write and run this language on a simulated board.' },
    { label: 'Project: digital temperature monitor', to: '/engineering/projects/digital-thermometer', why: 'Types, functions and a conversion without floating point, in a finished device.' },
    { label: 'Adding in binary', to: '/visualizations/binary-addition', why: 'See the carry that falls off the end when a number wraps round.' },
    { label: 'Pointers and memory', to: '/learn/pointers-and-memory', why: 'The next step: where variables live, and how functions share them.' },
  ],
  references: [
    cite('gccStages', 'How source files are compiled, and the options that control it.'),
    cite('tmp36', 'The 500 mV offset and 10 mV for each degree used in the examples.'),
    cite('atmega328', 'The 8-bit core and 10-bit converter behind the 16-bit examples.'),
  ],
} satisfies Lesson
