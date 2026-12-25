import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'cpp-for-embedded',
  intro: {
    what: 'C++ is C with more tools for keeping order. The most important one is the **class**: data and the functions that work on it, joined into one thing with a clear front and a hidden inside.',
    why: 'As firmware grows, people forget things: to switch off a pin, to free a bus, to start a timer first. C++ can make such mistakes impossible to write, and the compiler checks it. Many of these checks cost nothing on the chip.',
    problem: 'C++ is also huge, and some of its parts are made for large computers. They allocate memory in secret, or take a varying amount of time. On a small chip you need to know which parts to use and which to leave alone.',
    where: 'Every Arduino sketch is C++. So are many drone and 3D printer programs, large parts of car software, and the code of many smart devices.',
    engineer: 'You will read C++ in libraries whether you write it or not. Used with care, it gives clearer interfaces and fewer faults for the same number of bytes. The skill lies in choosing a small, sensible part of the language.',
  },
  simple: [
    { type: 'statement', text: 'A coffee machine has two buttons on the outside, and pumps, valves and heaters inside. You are glad that you can reach only the buttons.' },
    'That is a **class**. The outside says what you can ask for: one coffee, please. The inside knows the order: heat first, then pump, and never pump without water. Nobody can open the valve at the wrong moment, because there is no lever for it on the outside.',
    'A class is the **plan**. An **object** is one real machine built from that plan. From one plan for “LED” you can make three objects: red, yellow and green. Each one knows its own pin, and all behave in the same way.',
    'And there is something else that is very useful. An object can be told what to do when it **begins** and when it **ends**. The machine rinses itself when you switch it on, and closes its valve when you switch it off. You cannot forget it, because you never have to ask for it.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Class', body: 'A plan: which data belongs to a thing, and what it can do.' },
      { name: 'Object', body: 'One thing made from the plan, with its own data.' },
      { name: 'Method', body: 'A function that belongs to a class. You call it with a dot: `lamp.on()`.' },
      { name: 'Constructor', body: 'Runs by itself when an object is made. It leaves the object ready to use.' },
      { name: 'Destructor', body: 'Runs by itself when an object disappears. It tidies up.' },
      { name: 'Private', body: 'Only the class itself may touch it. The compiler enforces this.' },
    ] },
    'Here is a class for a light on an Arduino, and three lights made from it.',
    { type: 'code', language: 'cpp', title: 'One plan, three lamps', code: `class Lamp {
public:
  Lamp(uint8_t pin) : pin(pin) {}
  void begin()  { pinMode(pin, OUTPUT); off(); }
  void on()     { digitalWrite(pin, HIGH); lit = true; }
  void off()    { digitalWrite(pin, LOW);  lit = false; }
  void toggle() { if (lit) off(); else on(); }
private:
  uint8_t pin;
  bool lit = false;
};

Lamp red(9), yellow(10), green(11);

void setup() { red.begin(); yellow.begin(); green.begin(); }
void loop()  { red.toggle(); delay(500); }`, notes: [
      { line: 2, text: 'What follows can be used from outside: the buttons of the machine.' },
      { line: 3, text: 'The constructor. It has the name of the class, and puts the number you give into the private pin.' },
      { line: 7, text: 'The lamp remembers its own state, so nobody outside has to.' },
      { line: 8, text: 'What follows can be reached only by the class itself.' },
      { line: 13, text: 'Three objects. Each takes two bytes of RAM: its pin and its state. The code exists only once.' },
      { line: 16, text: 'This reads like a sentence. The word “pin” no longer appears.' },
    ] },
    'Why is `begin()` separate, and not part of the constructor? Because these objects are made before the Arduino library has set up the hardware. So the constructor only takes notes, and `begin()` does the work. Many Arduino libraries follow this habit.',
  ],
  inside: [
    'The strongest idea in C++ for firmware is that an object can own something, and give it back by itself. Watch a sensor being read on a shared bus.',
    { type: 'walk', title: 'A bus that is always given back', diagram: {
      label: 'A function creates a guard object. Its constructor takes the bus. The function reads the sensor and may leave early on an error. In every case the destructor runs and releases the bus, so the display can use it.',
      nodes: { fn: ['Function', 0, 0, 'code'], guard: ['Guard object', 1, 0, 'logic'], bus: ['Bus', 2, 0, 'connection'], sensor: ['Sensor', 2, 1, 'matter'], error: ['Early exit', 0, 1, 'code'], dtor: ['Destructor', 1, 1, 'logic'], display: ['Display', 3, 0, 'machines'] },
      links: ['fn>guard: make', 'guard>bus: take', 'bus<>sensor', 'fn>error: no answer', 'error>dtor', 'dtor>bus: release', 'bus<>display'],
    }, steps: [
      { title: 'Make the guard', body: 'The function creates a small object. In its constructor, it takes the bus. From now on nobody else may talk there.', technical: 'The object lives on the stack and often holds nothing but a reference. An optimising compiler usually leaves only the two calls of it.', at: ['fn', 'guard', 'bus'] },
      { title: 'Work', body: 'The function asks the sensor and waits for its answer.', at: ['fn', 'bus', 'sensor'] },
      { title: 'It goes wrong', body: 'The sensor does not answer. The function leaves early, in the middle.', technical: 'In C, this is where the release gets forgotten. Every return needs its own copy of the tidying up, and somebody adds a new return next year.', at: ['fn', 'error'] },
      { title: 'It tidies up by itself', body: 'As the function ends, the guard disappears. Its destructor runs and gives the bus back, whichever way the function was left.', technical: 'The language guarantees this. The name of the pattern is RAII, resource acquisition is initialisation. It is a poor name for a very good idea.', at: ['error', 'dtor', 'bus'] },
      { title: 'The next one', body: 'The display finds a free bus. Nobody noticed the fault, except the function that reported it.', at: ['bus', 'display'] },
    ] },
  ],
  deep: [
    ...simply(
      '**What does all this cost?** Less than people think. A method is an ordinary function that gets the address of its object. Private and public exist only while the program is being translated. On the chip, nothing of them is left.',
      '**What should you leave alone at first?** Anything that asks for memory while the program runs. The Arduino type `String` is the best-known example. It is comfortable, and on an Uno it can break the free memory into pieces until the device stops after some hours. For short texts, use an array of characters with a fixed size.',
      '**When is a class worth it?** When data and rules belong together, and when there is more than one of a kind. A program with one light and one button does not need classes. One with four motors, each with a speed, a direction and a limit, certainly does.',
      { type: 'expand', title: 'Must I learn C first?', text: 'It helps, because variables, conditions, loops and pointers are the same in both. You can then add classes when a program becomes untidy. That is also how the language came into being: C with classes.' },
    ),
    ...technically(
      'The guard from the walkthrough, in full:',
      { type: 'code', language: 'cpp', title: 'A guard that cannot forget', code: `#include <cstdint>

struct Bus {
    void take();
    void release();
    bool read(uint8_t address, uint8_t &value);
};

class BusGuard {
public:
    explicit BusGuard(Bus &b) : bus(b) { bus.take(); }
    ~BusGuard() { bus.release(); }
    BusGuard(const BusGuard &) = delete;
    BusGuard &operator=(const BusGuard &) = delete;
private:
    Bus &bus;
};

bool read_sensor(Bus &bus, uint8_t &value)
{
    BusGuard guard(bus);
    if (!bus.read(0x48, value)) return false;
    value = static_cast<uint8_t>(value & 0x7F);
    return true;
}`, notes: [
        { line: 11, text: 'Making the object takes the bus. explicit prevents a Bus from turning into a guard by accident.' },
        { line: 12, text: 'The destructor. Its name is the class name with a wave in front.' },
        { line: 13, text: 'Copying is forbidden. Two guards for one bus would release it twice.' },
        { line: 21, text: 'It needs a name. Without one, the object would be made and destroyed on this very line.' },
        { line: 22, text: 'Leaving early is safe: the guard releases the bus.' },
      ] },
      '**constexpr** moves work from the chip to your computer. A value or a whole table is calculated while building, and a wrong setting becomes a compiler error. **Templates** are plans for plans: the compiler writes one version for each type or number you use. Together they give drivers that check themselves:',
      { type: 'code', language: 'cpp', title: 'A setting that is checked while building', code: `#include <cstdint>

template <uint32_t ClockHz, uint32_t Baud>
struct UartTiming {
    static constexpr uint32_t divider = (ClockHz + 8 * Baud) / (16 * Baud);
    static constexpr uint32_t real = ClockHz / (16 * divider);
    static constexpr uint32_t error =
        (real > Baud ? real - Baud : Baud - real) * 1000 / Baud;
    static_assert(error <= 20, "baud rate is off by more than 2%");
};

using Slow = UartTiming<16000000, 38400>;
constexpr uint32_t divider = Slow::divider;    // 26`, notes: [
        { line: 3, text: 'Two numbers as parameters. They are known while building, not while running.' },
        { line: 5, text: 'Rounded division. The compiler does the sum. The chip only ever sees the result.' },
        { line: 8, text: 'The error in thousandths of the wanted speed.' },
        { line: 9, text: 'If the error is too large, the build stops with this sentence. With 115,200 at 16 MHz it does, because the best divider is off by 3.5%.' },
        { line: 13, text: 'A finished number. Nothing is calculated on the chip.' },
      ] },
      '**What to avoid, and why.** The usual agreement in firmware teams looks like this:',
      { type: 'concepts', items: [
        { name: 'Exceptions', body: 'They add code, and the time to handle one is hard to predict. The C++ Core Guidelines name hard real-time systems as a case where they may not fit. Return a status instead.' },
        { name: 'Hidden allocation', body: 'std::string, std::vector and std::function may use the heap. Use std::array, or containers with a fixed size. The compiler for AVR chips brings no C++ standard library, so on an Uno use plain arrays and stdint.h.' },
        { name: 'Virtual functions everywhere', body: 'Each class with them needs a table, and each object a pointer to it. Good for real alternatives such as two kinds of display. Not for everything.' },
        { name: 'Global objects with work in the constructor', body: 'They run before main, in an order that is not fixed between files. Let them take notes only, and start the hardware in begin or init.' },
      ] },
      'Compile with `-fno-exceptions -fno-rtti` if you use neither, and look at the size report after each change. Then “C++ is too big” becomes a question that you can answer with numbers.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Arduino libraries', body: '`Servo`, `Serial` and `Wire` are objects. You use C++ from your first sketch on.', to: '/lab/microcontroller/servo' },
      { title: 'Drones', body: 'Flight software is often written as classes: one for each sensor, one for each controller, with fixed memory.', to: '/how-things-work/drone' },
      { title: 'Smart home hub', body: 'Many kinds of device, one common interface: on, off, state. That is what virtual functions are good for.', to: '/how-things-work/smart-home-hub' },
      { title: 'A mechanism with a servo', body: 'Angle, speed and limits belong together, so they become one class with a front of three methods.', to: '/engineering/projects/servo-mechanism' },
    ] },
  ],
  parts: [
    'The tools of the language that matter for firmware, and what each one is worth.',
    { type: 'explorer', diagram: {
      label: 'C++ features for firmware: class, constructor, destructor, reference, template, constexpr, enum class, fixed-size array and interface.',
      nodes: { ctor: ['Constructor', 0, 0, 'logic'], cls: ['Class', 1, 0, 'code'], dtor: ['Destructor', 2, 0, 'logic'], ref: ['Reference', 0, 1, 'connection'], iface: ['Interface', 1, 1, 'code'], enumc: ['Enum class', 2, 1, 'logic'], tmpl: ['Template', 0, 2, 'code'], cexpr: ['constexpr', 1, 2, 'logic'], arr: ['Fixed array', 2, 2, 'connection'] },
      links: ['ctor>cls', 'dtor>cls', 'cls>iface: fulfils', 'ref>iface', 'enumc>iface', 'tmpl<>cexpr', 'cexpr<>arr', 'cexpr>iface'],
    }, components: [
      { id: 'cls', name: 'Class', purpose: 'Joins data and the rules for it.', how: 'Public methods are the front. Private data is the inside.', technical: 'Without virtual functions, an object is exactly as large as a C structure with the same members.', inputs: 'A design', outputs: 'Objects', connects: 'Everything else here', topic: 'embedded-cpp' },
      { id: 'ctor', name: 'Constructor', purpose: 'Leaves every object in a valid state.', how: 'It runs when the object is made. There is no way round it.', technical: 'List the members after the colon, in the order in which they are declared.', inputs: 'Start values', outputs: 'A ready object', connects: 'Class', topic: 'embedded-cpp' },
      { id: 'dtor', name: 'Destructor', purpose: 'Gives back what the object owns.', how: 'It runs when the object goes out of its block, whichever way that happens.', technical: 'Global objects in firmware are never destroyed, because main never ends.', inputs: 'The end of a block', outputs: 'A free resource', connects: 'Class', topic: 'embedded-cpp' },
      { id: 'ref', name: 'Reference', purpose: 'Another name for an existing thing.', how: 'Like a pointer that can never be empty and never moves.', technical: 'Pass large objects as const T&, so that nothing is copied.', inputs: 'An object', outputs: 'Access to it', connects: 'Functions', topic: 'c-memory' },
      { id: 'iface', name: 'Interface', purpose: 'Says what something can do, not how.', how: 'A class with virtual functions only. Real drivers and pretend ones for tests both fulfil it.', technical: 'One indirect call and one pointer in each object. Where the kind is known while building, a template does the same for nothing.', inputs: 'A list of abilities', outputs: 'Exchangeable parts', connects: 'Application and drivers', topic: 'hardware-abstraction' },
      { id: 'enumc', name: 'Enum class', purpose: 'Gives states names that cannot be mixed up.', how: '`State::Heating` is not a number, so nobody can add 1 to it or compare it with a colour.', technical: 'You can choose its size: enum class State : uint8_t.', inputs: 'A list of names', outputs: 'A safe type', connects: 'State machines', topic: 'finite-state-machines' },
      { id: 'tmpl', name: 'Template', purpose: 'One plan for many types or sizes.', how: 'The compiler writes a version for each one you use.', technical: 'Fast, because everything is known. But ten versions of a large function take ten times the flash.', inputs: 'Types or numbers', outputs: 'Classes and functions', connects: 'constexpr', topic: 'embedded-cpp' },
      { id: 'cexpr', name: 'constexpr', purpose: 'Calculates while building.', how: 'Tables and settings arrive in the chip as finished numbers.', technical: 'Combine it with static_assert, and wrong settings never reach the device.', inputs: 'Values known in advance', outputs: 'Constants in flash', connects: 'Templates and arrays', topic: 'embedded-cpp' },
      { id: 'arr', name: 'Fixed array', purpose: 'An array that knows its own length.', how: 'std::array has a size that is part of its type, so a loop over it cannot go too far.', inputs: 'A type and a number', outputs: 'Memory reserved in advance', connects: 'Loops', topic: 'c-memory' },
    ] },
  ],
  system: [
    'A good structure for C++ firmware has a thin layer of classes over the hardware, and ordinary code on top. A `Thermometer` returns degrees. A `Heater` can be on, off, or locked after a fault. The controller only knows these two. For a test on your computer, you give it a pretend thermometer that reports any temperature you like.',
    ...technically('C and C++ can live in one program. Mark C headers with `extern "C"`, so that the linker finds the names. Interrupt handlers have to be found under fixed names as well, so they are free functions with C linkage, which then call a method of a known object.'),
    ...simply('Try it with something you already have. Take a sketch with two buttons, look for everything that exists twice, and make a class `Button` from it. If the main part gets shorter and easier to read aloud, it was worth it.'),
    { type: 'note', title: 'Three patterns that are always useful', text: 'A guard, which gives something back by itself. An interface with two versions, one real and one for tests. And a state machine with an enum class, in which the compiler warns you if you forget a state in a switch.' },
  ],
  security: [
    'C++ closes some of the doors that C leaves open. It does not close all of them.',
    { type: 'concepts', items: [
      { name: 'Types that prevent mix-ups', body: 'If seconds and milliseconds are different types, nobody can pass the wrong one. Many costly faults are of this kind.' },
      { name: 'Lengths that stay attached', body: 'std::array and std::span carry their length. But the square brackets still do not check it. Use a checked access for data from outside.' },
      { name: 'Objects that wipe themselves', body: 'A class for a key can overwrite its memory in the destructor, on every way out of a function.' },
      { name: 'Clever code is hard to check', body: 'If a colleague cannot follow a template, neither can the person who reviews its safety. Prefer simple code to impressive code.' },
    ] },
  ],
  takeaways: [
    'A class joins data with the functions that may touch it, and hides the rest.',
    'A constructor prepares, and a destructor tidies up, on every way out of a block.',
    'constexpr and templates move work and checks from the chip to the build.',
    'Avoid hidden memory allocation, and agree on which parts of the language to use.',
    'Measure the size. Do not guess what a feature costs.',
  ],
  check: { questions: [
    ask('private', 'choice', 'What does `private` cost on the chip?',
      wrong('One byte for each member', 'There is no marker in memory. The object looks the same as without it.'),
      right('Nothing', 'The compiler checks it while building. Nothing of it is left in the firmware.'),
      wrong('A check at each access', 'The check happens once, on your computer.')),
    ask('raii', 'concept', 'Why is a guard object safer than calling `take()` and `release()` yourself?',
      wrong('It is faster', 'It does the same two calls. Speed is not the reason.'),
      right('The release happens on every way out of the function', 'Also on an early return, and also on one that somebody adds next year.'),
      wrong('It stops interrupts', 'It does so only if you write it for that purpose. In general it just calls two functions.')),
    ask('string', 'scenario', 'A sketch on an Uno builds messages with `String` and freezes after about a day. What is the likely cause?',
      wrong('The flash is worn out', 'Building texts writes to RAM only.'),
      right('The heap has broken into pieces', 'Texts of different lengths come and go. In the end no piece is large enough. A fixed array of characters avoids it.'),
      wrong('The clock runs over', 'millis() starts again after 49.7 days, not after one.')),
    ask('ctor', 'choice', 'You call `digitalWrite` in the constructor of a global Arduino object, and nothing happens. Why?',
      right('The constructor runs before the hardware is set up', 'Global objects are made before setup, and before the library has initialised the chip. Do it in a begin method.'),
      wrong('Constructors cannot call functions', 'They can call any function. It was simply too early.'),
      wrong('The object needs to be private', 'Visibility has nothing to do with the time at which code runs.')),
    ponder('design', 'practice', 'Design a class for a heater that must never be on for more than ten minutes. What is public, what is private, and which mistake becomes impossible?', 'Public: a constructor that takes the pin, begin, on, off, is_on and update, which is called regularly with the current time. Private: the pin, the state and the time at which it was switched on. update switches the heater off after ten minutes, and on refuses for a while after that. Because the pin is private, no other part of the program can switch the heater on past the time limit. A destructor is of little use here, because the object lives for ever. A restart of the chip must leave the pin off, which is a task for a resistor.'),
  ] },
  related: [
    { label: 'Pointers and memory', to: '/learn/pointers-and-memory', why: 'What C++ objects are made of underneath.' },
    { label: 'Project: servo-controlled mechanism', to: '/engineering/projects/servo-mechanism', why: 'Movement, limits and time, gathered in one place.' },
    { label: 'Handbook: Arduino', to: '/engineering/handbook/arduino-boards', why: 'The library with which most people meet C++.' },
    { label: 'Dim an LED in the lab', to: '/lab/microcontroller/pwm-brightness', why: 'A small sketch to practise turning functions into a class.' },
  ],
  references: [
    cite('cppCore', 'RAII, constructors that leave an object ready, constexpr, and when exceptions may not fit.'),
    cite('avrFaq', 'Care with implied copies when C++ is used on small microcontrollers.'),
  ],
} satisfies Lesson
