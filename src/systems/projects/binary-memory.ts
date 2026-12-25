import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

export default {
  id: 'binary-memory',
  objective: 'Take numbers, text and records apart into the bytes they are made of, and learn to read those bytes the way a debugger shows them.',
  prerequisites: [need('Understanding binary', '/learn/understanding-binary'), need('Negative numbers', '/learn/negative-numbers'), need('Text and byte order', '/learn/text-and-byte-order'), need('Drawing: bytes in memory', '/visualizations/memory-bytes')],
  setup: ['Install Python 3 from python.org, or use the one that comes with Linux.', 'Make a folder, and save the program in it as `bytes.py`.', 'On Windows, start it with `python -X utf8 bytes.py`, so that the terminal shows the letters correctly.'],
  steps: [
    { title: 'Predict', text: 'Write down, on paper, the four bytes of the number 1000 in hexadecimal. 1000 is 3 × 256 + 232, and 232 is E8. Which byte do you think comes first in the memory of your computer?' },
    { title: 'Run the program', text: 'It prints a name and then the bytes, two hexadecimal digits for each.', code: source('bytes.py', `import struct

def show(name, data):
    print(f"{name:22} {data.hex(' ')}")

show("1000, little-endian", (1000).to_bytes(4, "little"))
show("1000, big-endian", (1000).to_bytes(4, "big"))
show("-5 in 4 bytes", (-5).to_bytes(4, "little", signed=True))
show("0.1 as float", struct.pack("<f", 0.1))
show("A, é, €, 🙂 in UTF-8", "Aé€🙂".encode("utf-8"))

# The same four bytes, read in four ways.
four = bytes([0x42, 0x69, 0x74, 0x73])
print(int.from_bytes(four, "little"), int.from_bytes(four, "big"),
      struct.unpack("<f", four)[0], four.decode("ascii"))

# A record as C lays it out: a letter, a whole number, a short number.
show("packed", struct.pack("<cih", b"A", 1000, 7))
show("aligned, as in C", struct.pack("@cih2x", b"A", 1000, 7))

# Look at a real file: every PNG picture begins with the same eight bytes.
picture = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000100000000808060000")
width, height = struct.unpack(">II", picture[16:24])
print(picture[1:4], width, "by", height)`, [
      ['def show', '`hex(\' \')` writes each byte with two digits and a space between them.'],
      ['"1000, little-endian"', 'The smallest part first. Nearly every computer you own keeps its numbers like this.'],
      ['"-5 in 4 bytes"', 'Two’s complement. −5 is the pattern that gives 0 when you add 5.'],
      ['four = bytes', 'Four bytes with no meaning of their own.'],
      ['struct.unpack("<f", four)', 'Read as a fraction, the same bytes are an enormous number.'],
      ['"packed"', '`<` packs one thing right behind the other: 1 + 4 + 2 bytes.'],
      ['"aligned, as in C"', '`@` puts things where C puts them on this computer: a number of four bytes begins at an address that divides by four.'],
      ['">II"', '`>` means big-endian. PNG files and network protocols use that order.'],
    ]), output: `1000, little-endian    e8 03 00 00
1000, big-endian       00 00 03 e8
-5 in 4 bytes          fb ff ff ff
0.1 as float           cd cc cc 3d
A, é, €, 🙂 in UTF-8    41 c3 a9 e2 82 ac f0 9f 99 82
1937008962 1114207347 1.9364247368615834e+31 Bits
packed                 41 e8 03 00 00 07 00
aligned, as in C       41 00 00 00 e8 03 00 00 07 00 00 00
b'PNG' 16 by 8` },
    { title: 'Check your prediction', text: 'E8 comes first. A little-endian computer keeps the byte with the lowest value at the lowest address. The number has not changed, only the order in which it lies there. When you read a dump of memory, turn numbers round in your head.' },
    { title: 'Find the letters', text: 'The four signs take ten bytes: one, two, three and four. Look at the first bits of each byte. A byte that begins with `10` always continues a letter, so a program can find the beginning of the next one from anywhere.' },
    { title: 'Find the holes', text: 'The aligned record has 12 bytes, and only 7 of them carry data. After the letter come three empty bytes, so that the number begins at an address that divides by four. At the end come two more, so that the next record in a list fits as well.' },
    { title: 'Look at a file of your own', text: 'Replace the last part, and read the beginning of a real picture. Every PNG file starts with the same eight bytes, and its width and height follow at position 16.', code: source('A real file', `with open("photo.png", "rb") as f:
    picture = f.read(32)
print(picture.hex(" "))
print(struct.unpack(">II", picture[16:24]))`, [['"rb"', 'Read, binary. Without the b, Python would try to turn the bytes into letters.']]) },
  ],
  explanation: ['Memory holds bytes and nothing else. Whether `42 69 74 73` is the word “Bits”, the whole number 1,937,008,962 or a fraction is decided by the program that reads it. That is why file formats begin with a mark: it tells a reader which rules to use.', '0.1 becomes `cd cc cc 3d`. The repeating C is a trace of a fraction that never ends in binary, cut off and rounded up at the last place.', 'Holes in records cost memory, and save time: a processor fetches a number in one go only if it does not lie across a boundary.'],
  tests: [test('Pack 7 as a big-endian number of two bytes.', '`00 07`.'), test('Print `"é".encode("latin-1")` beside `"é".encode("utf-8")`.', 'One byte `e9`, and two bytes `c3 a9`. Opening a file with the wrong rule turns é into Ã©.'), test('Try `(300).to_bytes(1, "little")`.', 'An error. One byte holds 0 to 255, and Python refuses instead of cutting something off. C would cut.'), test('Change the order of the record to the number, the short number, the letter: `"@ihc"`.', '`struct.calcsize` gives 7. In C the record would have 8 bytes, because it is filled up at the end.')],
  result: 'A small tool that shows the bytes of anything, and the ability to read a dump of memory.',
  real: ['Real formats have versions, checksums and optional parts, and a reader must expect every length in them to be wrong or hostile.', 'Large programs do not unpack by hand. They describe the format once and have the code for reading and writing generated.'],
  checked: 'Run with Python 3.12 on Windows 11. The output shown is the real one. The file in the sixth step is yours, so that part was tried with the bytes that stand in the program.',
  improvements: ['Print 16 bytes in each line, with their address in front and the letters behind: that is a hex viewer.', 'Take a WAV or BMP file apart in the same way. Their formats are short and well described.', 'Show the 32 bits of a float in three groups: sign, exponent and fraction.'],
  references: [cite('utf8', 'How many bytes a letter takes, and how they are marked.'), cite('endian', 'Where the names big-endian and little-endian come from.'), cite('goldberg', 'Why 0.1 is rounded.')],
} satisfies SystemProject
