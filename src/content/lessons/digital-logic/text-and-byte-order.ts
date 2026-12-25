import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'text-and-byte-order',
  intro: {
    what: 'Memory is one long row of numbered bytes. This lesson shows how letters, numbers of several bytes, lists and records are laid out in that row, and in which order.',
    why: 'A byte holds a number from 0 to 255 and nothing else. Everything larger or more meaningful, such as a word, a price or a customer, has to be built from bytes by agreement.',
    problem: 'An agreement only works if both sides know it. When one program writes and another reads by different rules, names turn into rubbish and 1 becomes 16,777,216.',
    where: 'In every file, every network message, and every variable of every program. You notice it only when a name with an accent arrives as nonsense.',
    engineer: 'Sooner or later you will look at a memory dump or a captured message. If you can read bytes, you find in minutes what others search for days: a wrong encoding, swapped bytes, or a gap that nobody expected.',
  },
  simple: [
    { type: 'statement', text: 'Think of a very long street with one small letterbox after the other. Each box has a number, and fits exactly one note with a number from 0 to 255.' },
    'The number of the box is its **address**. If you want to store a letter, you agree on a list: 65 means A, 66 means B, and so on. Then the word “CAT” is three notes in three neighbouring boxes: 67, 65, 84.',
    'What if a number is too large for one note, say 1,000? Then you use several boxes, as you would use several digits. But in which order? You could put the large part first, as in writing, or the small part first. **Both** are used. Most computers you know put the small part first. The internet puts the large part first.',
    'It does not matter which one you choose, as long as everybody does the same. It matters very much when two machines talk and nobody asked. The people who argued about it named the two sides after a story by Jonathan Swift, in which two peoples fight over which end of an egg to open. So there are **little-endian** and **big-endian** machines.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Address', body: 'The number of a byte in memory. The next byte has the next number.', term: 'address-space' },
      { name: 'ASCII', body: 'An agreement from the 1960s: 128 numbers for English letters, digits, punctuation and some control signs. A is 65, a is 97, the digit 0 is 48.' },
      { name: 'Unicode', body: 'One list for all the writing of the world. Each character gets a number, called a code point. The euro sign is 8,364, written U+20AC.' },
      { name: 'UTF-8', body: 'A way to write those numbers in one to four bytes. English text looks exactly like ASCII. Nearly all of the web uses it.' },
      { name: 'Byte order', body: 'Which byte of a larger number comes first. Little-endian: the smallest part. Big-endian: the largest.', term: 'endianness' },
      { name: 'Encoding', body: 'The complete rule for turning characters into bytes. A text without its encoding is a riddle.' },
    ] },
    'Two steps are often mixed up. **Unicode** says which number a character has. An **encoding** such as UTF-8 says how that number becomes bytes. The first is a list, the second a packing method.',
    'And what you see as one character may be several code points. A family emoji can be made of people joined by invisible signs, and é may be stored as one code point, or as e followed by an accent. So “how long is this text?” has three honest answers: in bytes, in code points, and in signs that a reader would count.',
  ],
  inside: [
    'Memory is addressed byte by byte. A variable of four bytes simply takes four neighbouring addresses, and its own address is that of the first. Follow a program that stores three things.',
    { type: 'walk', title: 'A letter, a number and a euro sign', diagram: {
      label: 'A program hands values to the processor, which writes bytes to rising addresses in memory.',
      nodes: { program: ['Program', 0, 0, 'code'], cpu: ['Processor', 0, 1, 'logic'], a: ['100: 41', 1, 0, 'connection'], n: ['104: E8 03 00 00', 1, 1, 'connection'], e: ['108: E2 82 AC', 1, 2, 'connection'], reader: ['Another program', 2, 1, 'code'] },
      links: ['program>cpu', 'cpu>a', 'cpu>n', 'cpu>e', 'n>reader: same order?'],
    }, steps: [
      { title: 'One letter', body: 'The letter A is the number 65, or 41 in [[hexadecimal]]. It goes into one byte, at address 100.', at: ['program', 'cpu', 'a'] },
      { title: 'A gap', body: 'Next comes a number of four bytes. The compiler does not put it at 101 but at 104. Three bytes stay empty.', technical: 'Processors read words fastest, and some only, from addresses that are a multiple of their size. This is called alignment, and the unused bytes are padding.', at: ['program', 'n'] },
      { title: 'A number of four bytes', body: 'The number is 1,000, in hexadecimal 000003E8. The processor writes the small end first: E8, then 03, then 00 and 00.', technical: 'x86 is little-endian, and so are ARM and RISC-V as they are used in practice.', at: ['cpu', 'n'] },
      { title: 'One sign, three bytes', body: 'The euro sign does not fit into one byte. UTF-8 turns its number into three: E2 82 AC.', technical: 'UTF-8 is a sequence of single bytes, so byte order plays no role. That is one reason for its success.', at: ['cpu', 'e'] },
      { title: 'Somebody else reads', body: 'If the other program expects the large part first, it reads E8 03 00 00 as 3,892,510,720. The bytes arrived perfectly. The agreement was missing.', at: ['n', 'reader'] },
    ] },
  ],
  deep: [
    ...simply(
      'How does UTF-8 know how many bytes belong together? The **first byte says so**. If it begins with 0, it is alone. If it begins with 110, there are two bytes. With 1110 there are three, and with 11110 four. All the following bytes begin with 10. So you can jump into the middle of a text and find the next beginning at once.',
      'Larger things are built from small ones in just two ways. You can put them **side by side**. A list of temperatures is one number after the other, and the tenth is easy to find by counting. Or you can write down **where** the next one is. Then the parts may lie anywhere, like a treasure hunt in which every note leads to the next.',
      'Side by side is fast to read. The treasure hunt makes it easy to insert something in the middle. Nearly every data structure is a mixture of these two ideas.',
      { type: 'expand', title: 'Why do I sometimes see “Ã©” in place of “é”?', text: 'The é was written in UTF-8, as the two bytes C3 and A9. The program that shows it believes in an older encoding with one byte for each character. There, C3 is Ã and A9 is ©. The text is not damaged. Tell the program the right encoding, and it is whole again. It only gets lost if somebody saves the wrong version.' },
    ),
    ...technically(
      '**UTF-8, bit by bit.** The euro sign is U+20AC, in binary 10 0000 1010 1100. That is 14 bits. Two bytes offer 11 places and three offer 16, so three are needed.',
      { type: 'code', language: 'text', title: 'U+20AC in three bytes', code: 'code point   0010 0000 1010 1100\nsplit        0010   000010   101100\ntemplate     1110xxxx 10xxxxxx 10xxxxxx\nresult       11100010 10000010 10101100\nhex          E2       82       AC', notes: [
        { line: 2, text: 'Groups of six from the right. The first byte takes the four that remain.' },
        { line: 3, text: 'The template says how many bytes there are, and marks those that follow.' },
      ] },
      'The ranges are 1 byte up to U+007F, 2 up to U+07FF, 3 up to U+FFFF and 4 up to U+10FFFF. A decoder must reject sequences that are longer than necessary. C0 80, for example, would be a second spelling of zero.',
      '**Byte order** as a formula. With bytes B₀ to B₃ at rising addresses:',
      { type: 'equation', tex: 'x_{little} = \\sum_{i=0}^{3} B_i\\,256^{\\,i} \\qquad x_{big} = \\sum_{i=0}^{3} B_i\\,256^{\\,3-i}', where: [{ symbol: 'Bᵢ', meaning: 'the byte at address a + i' }] },
      'Network protocols use big-endian, called network byte order, and C offers `htonl` and `ntohl` to convert. In portable code, better build the number yourself from bytes with shifts: that is right on every machine.',
      '**Arrays** need only one sum, which many processors do as part of a load:',
      { type: 'formula', tex: 'A_i = A_0 + i \\cdot s', inputs: [
        { symbol: 'A0', name: 'address of the first element', unit: '', min: 0, max: 4096, step: 16, value: 1024 },
        { symbol: 'i', name: 'index, counted from 0', unit: '', min: 0, max: 100, step: 1, value: 9 },
        { symbol: 's', name: 'size of an element', unit: 'B', min: 1, max: 64, step: 1, value: 4 },
      ], result: { symbol: 'Ai', name: 'address of element i', unit: '', of: (v) => v.A0 + v.i * v.s }, say: (v, r) => `${v.i ? `Element number ${v.i + 1}` : 'The first element'} fills the bytes ${r} to ${r + v.s - 1}. The time to find it does not depend on the index.` },
      '**Records** keep their fields in the order in which you wrote them, each aligned to its own size.',
      { type: 'code', language: 'c', title: 'The same four fields, 12 bytes or 8', code: 'struct Reading {        // offset\n  uint8_t  id;          // 0, then 3 bytes of padding\n  uint32_t time;        // 4\n  int16_t  celsius;     // 8\n  uint8_t  ok;          // 10, then 1 byte of padding\n};                      // 12 bytes\n\nstruct Better {\n  uint32_t time;        // 0\n  int16_t  celsius;     // 4\n  uint8_t  id;          // 6\n  uint8_t  ok;          // 7\n};                      // 8 bytes\n\n// Reading { 7, 1000, -5, 1 } in memory, little-endian:\n// 07 .. .. .. E8 03 00 00 FB FF 01 ..', notes: [
        { line: 2, text: 'time must begin at a multiple of 4.' },
        { line: 6, text: 'The end is filled up as well, so that in an array the next record is aligned again.' },
        { line: 9, text: 'Largest fields first: no gaps. For a million records, that saves 4 megabytes.' },
        { line: 16, text: 'The dots are padding. Their content is whatever was there before.' },
      ] },
      'A **linked list** stores in each record the address of the next. On a 64-bit system, a node with a 4-byte value and a pointer takes 16 bytes: 4 for the value, 4 of padding, 8 for the address. Walking along it means one memory access after another, each at an address the [[cache]] cannot foresee. That is why an array usually wins, even where the textbook favours the list.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A name with an accent', body: 'A form accepts Zoë, and the delivery label says ZoÃ«. One program in the chain assumed an old encoding.' },
      { title: 'A message with an emoji', body: 'An old kind of text message holds 160 characters of a small alphabet. A single emoji switches the whole message to a wider encoding, and only 70 fit.' },
      { title: 'A sensor with two bytes', body: 'Many sensors send the high byte first, while the microcontroller expects the low one. Swap them, or a mild day becomes a polar night.', to: '/learn/how-sensors-work' },
      { title: 'An IP address', body: 'The bytes of 192.168.1.20 travel in exactly this order, large part first, on every network in the world.', to: '/visualizations/ip-addresses' },
      { title: 'A picture file', body: 'It begins with a few fixed bytes that say what it is. Programs trust those more than the name of the file.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Four ways to lay out data: text, number, record and linked list, in one memory.',
      nodes: { text: ['Text', 0, 0, 'code'], number: ['Number', 1, 0, 'logic'], memory: ['Bytes in memory', 1, 1, 'connection'], record: ['Record', 0, 1, 'code'], array: ['Array', 2, 1, 'code'], list: ['Linked list', 2, 0, 'code'] },
      links: ['text>memory', 'number>memory', 'record>memory', 'array>memory', 'list>memory'],
    }, components: [
      { id: 'memory', name: 'Bytes in memory', purpose: 'Hold everything.', how: 'A row of places with rising numbers, each of eight bits.', technical: 'Hardware moves whole cache lines, usually 64 bytes, but every byte keeps its own address.', inputs: 'An address', outputs: 'One or more bytes', connects: 'The processor', topic: 'ram-rom' },
      { id: 'text', name: 'Text', purpose: 'Stores writing.', how: 'One to four bytes for each code point. The end is marked by a zero byte, as in C, or the length is stored separately.', technical: 'A stored length is safer and faster: with a zero byte, every question about the length means reading the whole text.', inputs: 'Characters', outputs: 'A sequence of bytes', connects: 'Files, screens, networks', common: 'UTF-8', topic: 'data-representation' },
      { id: 'number', name: 'Number', purpose: 'Stores a value in 1, 2, 4 or 8 bytes.', how: 'The bytes are the digits of the number in base 256.', inputs: 'A value and a type', outputs: 'Bytes in the order of the machine', connects: 'Registers', topic: 'number-conversions' },
      { id: 'record', name: 'Record', purpose: 'Keeps together what belongs together.', how: 'Its fields lie one after the other, with gaps where alignment asks for them.', inputs: 'Several values', outputs: 'One block of bytes', connects: 'Files and messages, but only with care', fails: 'Written to a file as it is, it can be unreadable on another machine', topic: 'c-memory' },
      { id: 'array', name: 'Array', purpose: 'Many things of the same kind.', how: 'Side by side, so that the place of each can be calculated.', inputs: 'An index', outputs: 'An element, always equally fast', connects: 'Caches love it', topic: 'c-memory' },
      { id: 'list', name: 'Linked list', purpose: 'A sequence that is easy to change.', how: 'Each element holds the address of the next one. The last holds zero.', inputs: 'A starting address', outputs: 'One element after the other', connects: 'Memory from the heap', fails: 'One wrong address, and the rest is lost', topic: 'c-memory' },
    ] },
  ],
  system: [
    'Wherever data leaves a program, somebody must decide on a layout: a file format, a network protocol, a sensor’s datasheet. Good formats state encoding and byte order in their first lines.',
    { type: 'mermaid', label: 'Program A serialises its data to an agreed byte format, which travels through a file or network, and program B parses and checks it.', caption: 'Never send memory as it is. Write bytes by a rule, and read them by the same rule.', code: `flowchart TB
  A["Record in program A<br/>its own order and gaps"] -->|"write by the rule"| F["Agreed bytes:<br/>file or message"]
  F -->|"check, then read by the rule"| B["Record in program B<br/>its own order and gaps"]` },
    'The [[compiler]] decides about gaps, the processor about byte order, and the format about everything that crosses a border. The next step, how a program finds free memory for its records, belongs to the [[heap]].',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'A length that lies', body: 'A message says “500 bytes follow”, and brings 20. A program that believes it reads 480 bytes of somebody else’s data. Compare every length with what is really there.' },
      { name: 'Letters that look alike', body: 'A Cyrillic а looks like a Latin a, but has another number. Web addresses with such letters can imitate a bank. Browsers therefore show suspicious names in a coded form.' },
      { name: 'Two spellings of one sign', body: 'If a filter looks for forbidden characters before decoding, an unusual encoding can slip past. Decode first, reject what is not valid, then check.' },
      { name: 'Secrets in the gaps', body: 'Padding holds old memory content. If a whole record is sent, it goes along. Clear the record first, or send field by field.' },
    ] },
  ],
  takeaways: [
    'Memory is a row of numbered bytes. All meaning comes from an agreement about how to read them.',
    'Unicode gives every character a number. UTF-8 packs it into one to four bytes.',
    'Little-endian puts the smallest part first, big-endian the largest. Both are fine, mixed up they are not.',
    'Fields in a record are aligned, which can leave gaps. Large fields first avoids most of them.',
    'Between programs, send bytes by a written rule and never a copy of memory.',
  ],
  check: { questions: [
    ask('read-bytes', 'choice', 'At rising addresses lie the bytes 02 01 00 00. Which number is it on a little-endian machine?',
      right('258', 'The first byte counts single units, the second 256s: 2 + 1 × 256 = 258.'),
      wrong('513', 'That would be 2 × 256 + 1, with the first byte as the larger one of two.'),
      wrong('33,619,968', 'That is the big-endian reading of the four bytes.')),
    ask('unicode-utf8', 'concept', 'What is the difference between Unicode and UTF-8?',
      wrong('UTF-8 is a newer list with more characters', 'Both cover the same characters. UTF-8 is a way of writing down their numbers.'),
      right('Unicode numbers the characters, UTF-8 turns the numbers into bytes', 'There are other packings too, such as UTF-16. The list behind them is the same.'),
      wrong('Unicode is for Asian languages, UTF-8 for European ones', 'Unicode holds all of them, and UTF-8 can write all of them.')),
    ask('odd-value', 'scenario', 'Your program reads a 16-bit counter from a sensor. It should rise by 1, but goes 256, 512, 768. What is wrong?',
      wrong('The sensor counts too fast', 'Then the steps would hardly be exactly 256.'),
      wrong('The number has too few bits', 'Overflow would make it fall back to 0, and not grow in steps of 256.'),
      right('The two bytes are swapped', '1 as two bytes is 00 01. Read the other way round it is 256. Swap them when you build the number.')),
    ponder('memcpy', 'concept', 'Why is it a bad idea to write a C structure directly into a file, byte for byte?', 'Because the file then contains decisions that were never part of your format: the byte order of this processor, the gaps this compiler inserted, and the size of types on this system. Another machine, or a later version of the same program, may lay out the record differently and read nonsense. The gaps can also contain leftovers from memory. Write each field by a fixed rule, and note a version number at the beginning.'),
    ponder('by-hand', 'practice', 'Write é (U+00E9) in UTF-8 by hand. Then check it with any programming language.', 'E9 is 1110 1001, eight bits, too many for the seven places of a single byte. Two bytes have the template 110xxxxx 10xxxxxx, with 11 places. Fill up to 11 bits: 00011 101001. Result: 11000011 10101001, which is C3 A9. In Python, "é".encode().hex() returns c3a9.'),
  ] },
  related: [
    { label: 'Bytes in memory', to: '/visualizations/memory-bytes', why: 'Switch the byte order, and see what another program would read.' },
    { label: 'Words and bytes', to: '/lab/assembly/riscv-bytes', why: 'Store a word on a processor and read it back byte by byte.' },
    { label: 'Pointers and memory', to: '/learn/pointers-and-memory', why: 'How C works with addresses.' },
  ],
  references: [
    cite('ascii', 'The 128 characters of ASCII.'),
    cite('utf8', 'The templates of UTF-8, the ranges, and the rule against longer spellings.'),
    cite('unicode', 'UTF-8, UTF-16 and byte order.'),
    cite('endian', 'The essay that brought Swift’s eggs into computing.'),
    cite('armCalls', 'Sizes and alignment of basic types on one platform.'),
  ],
} satisfies Lesson
