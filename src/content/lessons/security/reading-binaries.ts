import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'reading-binaries',
  intro: {
    what: 'A finished program is a file full of numbers. This lesson opens a tiny one, 58 bytes of real code, and finds out what it does without its source: from the first four bytes over the texts and the borrowed functions to the shape of its only decision.',
    why: 'Most programs that you run came without source. Sometimes somebody has to know what is in one: because it is old and nobody remembers, because two systems have to fit together, or because it may be harmful.',
    problem: 'A compiler throws away what helps people: names, comments, structure. What is left is complete and exact, and says nothing about intentions. Whoever begins with the first instruction gets lost by the tenth.',
    where: 'In teams that analyse harmful software, with makers who have to repair programs whose source is lost, in tests of firmware, and wherever somebody checks whether a program really contains what its supplier says.',
    engineer: 'Experienced readers do not read everything. They collect clues, form a suspicion, and look for the one place that decides it. That is a skill you can practise on programs you compiled yourself, because there you can look up the answer.',
  },
  simple: [
    { type: 'statement', text: 'You find a machine in a cellar, without a manual. You do not begin with the first screw. You look for a label, count the pipes that go in and out, and find the one big lever.' },
    'A program file has all of this. The **label** is at the very beginning: a few bytes that say for which system it was made. The **pipes** are the functions that it borrows from others, for reading a file, for sending something through the network. Their names stand in the file, because the system must find them. One exception: some programs carry their libraries inside them. Then the list is empty, and says nothing. A program that borrows nothing for the network cannot simply use the network.',
    'Then there are the **texts**. Messages, file names, addresses: they lie in the file as plain letters, unless somebody hid them. Often they tell you in a minute what the program is about.',
    'And the **levers** are its decisions. Somewhere it compares two things and goes one way or the other. If you find these places, you know the shape of the program, without having understood every instruction.',
    'All of it is possible without starting the program. You read a file, like a book in a foreign language. That is the first rule for anything unknown: **look, and do not run it**.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Executable format', body: 'The agreed structure of a program file. PE on Windows, ELF on Linux, APK for Android apps.' },
      { name: 'Header', body: 'The first part. It says what kind of file it is, for which processor, and where everything else lies.' },
      { name: 'Section', body: 'A part of the file with one purpose: code, fixed texts, variables.' },
      { name: 'Entry point', body: 'The address of the first instruction that is executed.' },
      { name: 'Import', body: 'A function that the program borrows from a library, listed by its name.' },
      { name: 'Symbol', body: 'The name of a function or variable of its own. Useful for finding faults, and usually removed before the program is handed out.' },
      { name: 'Disassembler', body: 'Turns the numbers back into instructions. Each one is exact, if it began at the right byte.', term: 'disassembler' },
      { name: 'Decompiler', body: 'Guesses at source code from the instructions. This is a suggestion, with invented names.', term: 'decompiler' },
    ] },
    { type: 'table', id: 'executable-formats' },
    'Why do these traces exist at all? The lesson [From source to firmware](/learn/from-source-to-firmware) follows a program from text to file. Here you walk the same way backwards.',
  ],
  inside: [
    'Here is the object of the investigation: a file called `greet`, 7,616 bytes, for 64-bit Linux. It was written and compiled for this page, and it is harmless. Pretend you do not know that.',
    { type: 'walk', title: 'From an unknown file to an answer', diagram: {
      label: 'Six questions to an unknown file: format, sections, texts, imports, functions and decisions, with the file staying unopened on the left and a running copy only in an isolated machine.',
      nodes: { file: ['Unknown file', 0, 0, 'machines'], head: ['Header', 1, 0, 'code'], sect: ['Sections', 2, 0, 'code'], text: ['Texts', 3, 0, 'code'], imp: ['Imports', 3, 1, 'connection'], code: ['Instructions', 2, 1, 'logic'], graph: ['Decisions', 1, 1, 'logic'], answer: ['Answer and doubt', 0, 1, 'machines'], cage: ['Isolated machine', 1, 2, 'machines'] },
      links: ['file>head', 'head>sect', 'sect>text', 'text>imp', 'imp>code', 'code>graph', 'graph>answer', 'graph>cage: only if needed'],
      frames: [{ name: 'Only reading', from: [1, 0], to: [3, 1] }],
    }, steps: [
      { title: 'What is it?', body: 'The first four bytes are `7f 45 4c 46`. The last three are the letters E, L, F. So it is a program for Linux or something similar.', technical: 'The next bytes say 64 bits and little endian. At offset 18 stands `3e 00`, the number for x86-64. The ending of a file name proves nothing. These bytes do, at least about the form.', at: ['file', 'head'] },
      { title: 'How is it built?', body: 'A table names 31 parts. Only two matter for now: 230 bytes of code, 64 bytes of fixed texts.', technical: '`.text` holds the instructions, `.rodata` data that are only read. There is a `.symtab`, so the names of its functions were not removed.', at: ['head', 'sect'] },
      { title: 'What does it say?', body: '“Good morning, Northwind Bakery” and “The oven is already on”. So it greets somebody, and it knows two cases.', technical: 'The rest are names of libraries, notes of the compiler, and folder names that should not be there. We come back to them. Texts that belong together often lie next to each other.', at: ['sect', 'text'] },
      { title: 'What does it borrow?', body: 'One library, and from it two functions: the usual start, and `write`.', technical: '`write` puts bytes into an open file or onto the screen. There is no `socket`, no `open`, no `execve`. By this way it can reach neither the network nor other files.', at: ['text', 'imp'] },
      { title: 'What does the code do?', body: 'The function `main` has 58 bytes. A disassembler shows 17 instructions, among them two comparisons.', technical: 'You find them in the technical part of the next section, byte by byte.', at: ['imp', 'code'] },
      { title: 'Which way does it go?', body: 'If an argument is given and its first character is 6 or higher, it takes one text, otherwise the other.', technical: 'A graph of blocks makes it visible at a glance: two questions, two texts, one exit.', at: ['code', 'graph'] },
      { title: 'What do you know now?', body: 'It prints one of two sentences and ends. Nothing you saw does anything else.', technical: 'A larger program never gives such a complete answer. There one writes down which parts were read and which were not.', at: ['graph', 'answer'] },
    ] },
    'The box at the bottom stayed empty. It was never necessary to start the program.',
  ],
  deep: [
    ...simply(
      '**Is that not forbidden?** With programs of your own, never. With those of others, laws and licences differ from country to country. In many places it is allowed to look into a program in order to make another one work with it, and not allowed to get round a copy protection. Ask before you do it for work, and practise on your own.',
      '**What is a packed program?** Some files contain nearly no texts, and their main part looks like pure noise. The real program is compressed or encrypted inside, and a small start program unpacks it in memory. Makers do this to save space or to protect their ideas, and authors of harmful software do it to hide. So packing is a hint and not a proof.',
      '**Can the source be restored?** Not really. Imagine a cake. You can find out the ingredients and roughly the recipe. You do not learn that the cook called it “Aunt Mary’s plum cake”. A decompiler writes a recipe that would produce the same cake, with names like `var1` and `sub_1510`. A person has to give them meaning.',
      '**What can you try today?** The short program on this page reads the header of any file on your computer. Let it look at `python.exe`, at a picture, at a document. You will see that a document of a word processor is really an archive with the first letters PK.',
    ),
    ...technically(
      '**The 58 bytes.** Here is `main`, as it lies in the file. Addresses, bytes and instructions belong together, and nothing has been left out:',
      { type: 'code', language: 'text', title: 'main, disassembled (x86-64)', code: '1001510  55                    push  rbp\n1001511  48 89 e5              mov   rbp, rsp\n1001514  83 ff 02              cmp   edi, 2\n1001517  7c 09                 jl    1001522\n1001519  48 8b 46 08           mov   rax, [rsi+8]\n100151d  80 38 36              cmp   byte [rax], 0x36\n1001520  7d 0e                 jge   1001530\n1001522  48 8d 35 b7 ee ff ff  lea   rsi, [10003e0]\n1001529  ba 1f 00 00 00        mov   edx, 31\n100152e  eb 0c                 jmp   100153c\n1001530  48 8d 35 89 ee ff ff  lea   rsi, [10003c0]\n1001537  ba 17 00 00 00        mov   edx, 23\n100153c  bf 01 00 00 00        mov   edi, 1\n1001541  e8 9a 00 00 00        call  10015e0 <write>\n1001546  31 c0                 xor   eax, eax\n1001548  5d                    pop   rbp\n1001549  c3                    ret', notes: [
        { line: 1, text: 'The usual beginning of a function. Such patterns help to find functions when all names are gone.' },
        { line: 3, text: 'By agreement, the first argument arrives in `edi`. For `main` this is the number of words on the command line. Less than two means: no argument was given.' },
        { line: 5, text: 'The second argument is a list of pointers. Eight bytes further lies the second pointer, and so the first real argument.' },
        { line: 6, text: '0x36 is the character “6”. In the source stood a calculation of the hour and a comparison with 6. The compiler has made one comparison out of both.' },
        { line: 8, text: 'The address of a text. It is not in the instruction. The distance from here is.' },
        { line: 9, text: '31 is exactly the length of “Good morning, Northwind Bakery” with the line feed. Such agreements confirm a suspicion.' },
        { line: 14, text: 'First argument 1, the normal output. Second the text, third the length. Then `write` is called.' },
        { line: 15, text: 'A number combined with itself by exclusive or is 0. The program reports success.' },
      ] },
      '**What disappeared.** The source had a function of its own, `is_late`. The compiler put its content directly into `main`, and in the file no such function exists. That happens all the time. So a program is not a picture of its source, and a decompiler that shows you one function is not wrong.',
      '**Finding the text.** The instruction at `1001522` contains the bytes `b7 ee ff ff`, read from the back `ffffeeb7`. As a signed number that is −4,425. The processor adds it to the address of the **next** instruction:',
      { type: 'formula', tex: 'a = p + n + d', inputs: [
        { symbol: 'p', name: 'address of the instruction', unit: '', min: 16782000, max: 16783000, value: 16782626, step: 1 },
        { symbol: 'n', name: 'its length', unit: 'B', min: 1, max: 15, value: 7, step: 1 },
        { symbol: 'd', name: 'distance in the instruction', unit: 'B', min: -8000, max: 8000, value: -4425, step: 1 },
      ], result: { symbol: 'a', name: 'address that is meant', unit: '', of: (v) => v.p + v.n + v.d }, say: (v, a) => `In hexadecimal: 0x${v.p.toString(16)} + ${v.n} ${v.d < 0 ? '−' : '+'} ${Math.abs(v.d)} = 0x${a.toString(16)}. ${a === 0x10003e0 ? 'There, 32 bytes after the beginning of .rodata, begins “Good morning”.' : a >= 0x10003c0 && a < 0x1000400 ? 'This lies in .rodata, among the texts.' : 'This lies outside the 64 bytes of texts, which begin at 0x10003c0.'}` },
      'Disassemblers do this sum for you and show the text next to the instruction. The other direction is even more useful: select a text, and ask which places use it. This is called a **cross-reference**, and it leads you straight to the interesting place in a program of a million instructions.',
      '**Noise, measured.** Entropy says how many bits of news each byte carries, from 0 to 8. Texts lie around 4, code around 6, and compressed or encrypted data close to 8. The code of `notepad.exe` on Windows 11 had 6.24 in our test, and the same code compressed had 8.00 after rounding. A program whose only large section has 7.9 and which imports only two or three functions is almost certainly packed.',
      { type: 'code', language: 'python', title: 'peek.py: the first questions to any file', code: 'import math, re, struct, sys\nfrom collections import Counter\n\nb = open(sys.argv[1], "rb").read()                  # read only, never started\n\ndef entropy(d):\n    return -sum(n / len(d) * math.log2(n / len(d)) for n in Counter(d).values()) if d else 0.0\n\nif b[:4] == b"\\x7fELF":\n    print("ELF: a program for Linux or a small device")\nelif b[:4] == b"PK\\x03\\x04":\n    print("ZIP container: an APK, a DOCX, or simply an archive")\nelif b[:2] == b"MZ":\n    pe = struct.unpack_from("<I", b, 0x3C)[0]\n    machine, count = struct.unpack_from("<HH", b, pe + 4)\n    table = pe + 24 + struct.unpack_from("<H", b, pe + 20)[0]\n    print(f"PE: a program for Windows, machine {machine:#x}")\n    for i in range(count):\n        name, size, at = struct.unpack_from("<8s8xII", b, table + 40 * i)\n        print(f"  {name.rstrip(bytes(1)).decode():8}{size:8} bytes, entropy {entropy(b[at:at + size]):.2f}")\nelse:\n    print("Unknown. First bytes:", b[:8].hex(" "))\ntexts = re.findall(rb"[\\x20-\\x7e]{6,}", b)\nprint(len(texts), "texts, for example", texts[0])\n\n# PE: a program for Windows, machine 0x8664\n#   .text       4096 bytes, entropy 5.63\n#   .rdata      4096 bytes, entropy 4.15\n#   .rsrc      80896 bytes, entropy 6.17        (three small sections left out)\n# 366 texts, for example b\'!This program cannot be run in DOS mode.\'', notes: [
        { line: 9, text: 'The first bytes of an ELF file. Python’s `bytes` are compared like texts.' },
        { line: 14, text: 'A Windows program still begins with a small one for MS-DOS. At 0x3C stands where the real header lies.' },
        { line: 19, text: 'Each line of the section table has 40 bytes: a name of 8, then sizes and places.' },
        { line: 23, text: 'Everything that is at least six printable characters long. The tool `strings` does the same.' },
        { line: 26, text: 'The real output for `python.exe` of version 3.12. The surprise: most of the file is resources, above all icons.' },
      ] },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A machine from 1998', body: 'The program that controls it still works, the company that made it does not. Somebody has to find out what it writes to the serial port.', to: '/learn/uart-i2c-spi' },
      { title: 'A supplier’s update', body: 'Two versions of a program are compared. Where they differ, something was repaired. Careful customers look at what.', to: '/learn/software-supply-chain' },
      { title: 'Firmware of a camera', body: 'The same questions, for another processor, and often with a whole Linux around the program.', to: '/learn/analysing-firmware' },
      { title: 'An app of your own', body: 'An APK is an archive with bytecode. Bytecode keeps far more names than machine code, so it can be read again almost like source.', to: '/learn/mobile-security' },
    ] },
    'A failure worked through, and a true one. When `greet` had been compiled for this lesson, we looked through its texts.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'Next to the two greetings stood complete folder names of the computer on which it had been compiled, with the name of the user account.' },
      { name: 'What it was', body: 'Notes for the debugger, which say where a source lies. They had been switched off for our own few lines. They came in with a piece of the C library that every program gets at its start. Nobody had put them there on purpose, and nobody would have noticed.' },
      { name: 'What would have prevented it', body: 'Removing all notes from the finished file with `strip`, and then a last look with `strings`. The cleaned file has 3,552 bytes and none of the folder names. That look finds passwords in programs, too.' },
      { name: 'What it is good for', body: 'Analysts of harmful software are grateful for such traces. Two programs with the same folder name probably come from the same workshop. It is a hint, since names can also be left on purpose.' },
    ] },
  ],
  parts: [
    'What lies in a program file, and what each part tells a reader.',
    { type: 'explorer', diagram: {
      label: 'Parts of an executable: header, section table, code, constants, imports, symbols, resources and signature, and the tools that read them.',
      nodes: { head: ['Header', 0, 0, 'code'], table: ['Section table', 1, 0, 'code'], sym: ['Symbols', 2, 0, 'code'], code: ['Code', 0, 1, 'logic'], ro: ['Constants', 1, 1, 'code'], imp: ['Imports', 2, 1, 'connection'], dis: ['Disassembler', 0, 2, 'machines'], dec: ['Decompiler', 1, 2, 'machines'], sig: ['Signature', 2, 2, 'logic'] },
      links: ['head>table', 'table>sym', 'table>ro', 'sym>imp', 'code<>ro', 'ro>imp', 'code>dis', 'dis>dec', 'imp<>sig'],
    }, components: [
      { id: 'head', name: 'Header', purpose: 'Says what the file is and where it begins.', how: 'Magic bytes, processor, entry point, places of the tables.', technical: 'It also holds dates and versions. They can be wrong, by intention or because the same source should always give the same file.', inputs: 'The first bytes', outputs: 'A map', connects: 'All parts', topic: 'software-reverse-engineering', common: '7f 45 4c 46 for ELF, 4d 5a for Windows' },
      { id: 'table', name: 'Section table', purpose: 'Names the parts and their rights.', how: 'Name, size, place, and whether it is read, written or executed.', technical: 'A section that is writable **and** executable is unusual, and worth a look.', inputs: 'Header', outputs: 'A list of parts', connects: 'Code and data', topic: 'source-to-machine-code' },
      { id: 'sym', name: 'Symbols', purpose: 'Give names to functions.', how: 'Address, size, name.', inputs: 'What the compiler knew', outputs: 'Names', connects: 'Code', topic: 'source-to-machine-code', fails: 'Usually removed. In our example the file shrinks from 7,616 to 3,552 bytes, and `main` becomes a nameless address.' },
      { id: 'code', name: 'Code', purpose: 'Is what the processor executes.', how: 'Instructions, one after the other, with jumps.', technical: 'On x86, instructions have different lengths. Whoever begins one byte too late reads different, also valid instructions. Good disassemblers follow the jumps from the entry point.', inputs: 'Bytes', outputs: 'Behaviour', connects: 'Constants, imports', topic: 'assembly-programming' },
      { id: 'ro', name: 'Constants', purpose: 'Hold texts and tables.', how: 'Read and never written.', inputs: 'What the source contained in quotes', outputs: 'The best first clues', connects: 'Code, by address', topic: 'software-reverse-engineering' },
      { id: 'imp', name: 'Imports', purpose: 'Name the borrowed functions.', how: 'The system looks them up when the program starts.', technical: 'Imports show abilities and not deeds. And a program can fetch functions later by name (`dlopen`, `GetProcAddress`). If it does, that itself is a clue.', inputs: 'Names of libraries and functions', outputs: 'Addresses at start', connects: 'Operating system', topic: 'system-calls' },
      { id: 'dis', name: 'Disassembler', purpose: 'Makes instructions out of bytes.', how: 'By the table of the processor’s maker.', inputs: 'Bytes', outputs: 'Assembly', connects: 'Code', topic: 'assembly-programming', common: 'objdump, Ghidra, IDA' },
      { id: 'dec', name: 'Decompiler', purpose: 'Suggests source code.', how: 'It recognises loops, conditions and calls, and invents names.', technical: 'Types and names improve while you work: rename one variable, and it changes everywhere. If something looks absurd, look at the instructions. They are much closer to the truth.', inputs: 'Assembly', outputs: 'Something like C', connects: 'Disassembler', topic: 'software-reverse-engineering', common: 'Ghidra, IDA, JADX for Android' },
      { id: 'sig', name: 'Signature', purpose: 'Says who published the file, and that it is unchanged.', how: 'A block at the end that is checked by the system.', inputs: 'The file', outputs: 'A name, or a warning', connects: 'The whole file', topic: 'public-key-cryptography', fails: 'A valid signature does not mean that the program is harmless. Certificates have been stolen.' },
    ] },
  ],
  system: [
    'This is where several lessons meet. The [stack and its frames](/learn/stack-and-function-calls) explain the first two and the last two instructions. The [instruction set](/learn/instruction-set-architecture) explains the bytes. The [system call](/learn/system-calls) explains what `write` finally does. If a line of the listing is unclear, one of them has the answer.',
    { type: 'mermaid', label: 'Control flow graph of the example: start, check whether an argument exists, check whether its first character is at least 6, two texts, one call of write, end.', caption: 'Blocks without a jump inside, joined by the ways between them. Loops would show as arrows that lead back up.', code: `flowchart TD
  A["1001510<br/>argument given?"] -- no --> C["1001522<br/>text: Good morning"]
  A -- yes --> B["1001519<br/>first character ≥ 6?"]
  B -- no --> C
  B -- yes --> D["1001530<br/>text: The oven is already on"]
  C --> E["100153c<br/>write, return 0"]
  D --> E` },
    'This drawing is called a **control flow graph**. Tools draw it for every function. A long narrow one is a list of steps, one with many arrows back is a calculation, and one with a wide fan is a choice between commands. With some practice you recognise the kind of function before you read a single line.',
  ],
  security: [
    'A program that you examine is not your friend until you know it. A small threat model for the person who reads:',
    { type: 'concepts', items: [
      { name: 'You start it by accident', body: 'By a double click. Limited by: an ending that starts nothing, such as `.sample`, and a folder on a machine where it cannot run.' },
      { name: 'It attacks your tool', body: 'Disassemblers and viewers have flaws, too. Limited by: up-to-date tools in a virtual machine without a network and without your own files.' },
      { name: 'It deceives you', body: 'False texts, useless code, confusing jumps. Limited by: believing only what two independent clues say.' },
      { name: 'It tells others', body: 'If you upload it to a public checking service, others can fetch it, with everything that is in it. For a file of your company, compare only its fingerprint.' },
    ] },
    'And from the other side: what do **you** publish when you hand out a program? This order has proved itself.',
    { type: 'concepts', items: [
      { name: '1. No secrets in programs', body: 'Whatever is in the file can be found. A key in a program is a published key.' },
      { name: '2. Look through your own texts', body: 'With `strings`, before each release.' },
      { name: '3. Remove notes for the debugger', body: 'And keep them for yourself, because you will need them for the first crash report.' },
      { name: '4. Sign', body: 'So that others can recognise a changed copy.' },
      { name: '5. Do not rely on hiding', body: 'Obfuscation costs a reader some days. A design that is safe when everybody knows it costs them more.' },
    ] },
    'Harmful files belong to the next step, with stricter rules. [Malware analysis](/learn/malware-analysis) describes the cage that they need. Until then, practise with programs of your own.',
  ],
  takeaways: [
    'Look first, and run nothing. Format, texts and imports answer most first questions.',
    'The first bytes tell what a file is. Its name does not.',
    'Imports show what a program could do, and the code shows what it does.',
    'Disassembly is exact where it begins at the right byte. Decompilation is a suggestion that you improve.',
    'Read decisions and not lines. The graph of a function shows its shape.',
    'High entropy and few imports mean packed, which is not the same as harmful.',
  ],
  check: { questions: [
    ask('magic', 'practice', 'A file is called `photo.jpg`. Its first bytes are `4d 5a 90 00`. What do you do?',
      wrong('Open it with a picture viewer', 'A picture in the JPEG format begins with `ff d8`.'),
      right('Treat it as a Windows program, and do not open it', '`4d 5a` are the letters MZ. A program with the name of a picture wants to be mistaken for one.'),
      wrong('Rename it to `.png` and try again', 'The name changes nothing about the content.')),
    ask('imports', 'choice', 'A program imports no network functions. What follows?',
      wrong('It cannot communicate', 'It could fetch such functions later, or start another program that can.'),
      wrong('It is harmless', 'Deleting files needs no network.'),
      right('It does not use the network in the ordinary way, and you check whether it loads functions later by name', 'The absence of an import is a clue. `GetProcAddress` or `dlopen` in the list would weaken it, and in a program that carries its libraries inside, the list says nothing at all.')),
    ask('gone', 'concept', 'The source had a function `is_late`, and the file has none. Why?',
      right('The compiler put its content into the caller', 'Short functions are often built in. That saves the call.'),
      wrong('The symbols were removed', 'Then the name would be missing, and the code still there. Here there is no separate code either.'),
      wrong('The decompiler has overlooked it', 'It is really not there. Only the comparison is left.')),
    ask('entropy', 'scenario', 'A program has one large section with an entropy of 7.95, three imports, and almost no texts. What is the most sensible next thought?',
      wrong('It is harmful', 'Installers and protected games look like this, too.'),
      right('It is packed, so what I see is only the unpacking part', 'The real content appears only in memory. That is a case for an isolated laboratory, if there is a reason to go on.'),
      wrong('It is damaged', 'A damaged file rarely has such an even distribution.')),
    ponder('argument', 'practice', 'Use the listing: what does the program print if it is started as `greet 12`? And what with `greet x`? Give the instruction that decides.', 'With `12` there is an argument, so `cmp edi, 2` does not jump. Then only the first character is compared: “1” is 0x31, which is less than 0x36. The jump `jge` is not taken, and it prints “Good morning, Northwind Bakery”, although twelve is later than six. So the program has a fault: it looks only at the first character. With `x`, which is 0x78 and greater than 0x36, the jump at 1001520 is taken, and the oven is already on. You have found a fault in a program without its source, and you even know the reason: whoever wrote it subtracted the character “0” from one character and called the result the hour.'),
    ponder('supplier', 'scenario', 'A supplier sends a small Windows program that “only reads the temperature of the oven”. You may examine it, and there is no source. In which order do you proceed, and what would make you stop and ask?', 'First clarify whether the contract allows it, and take a fingerprint of the file so that everybody talks about the same one. Then, without starting it, on a separate machine: is it really a PE file, is it signed, and by whom? Which texts does it contain: addresses, file names, commands? Which functions does it import: a serial port or a network connection would fit, the reading of saved passwords or the installation of a service would not. Is it packed? Look up the places that use the most interesting texts and imports. Stop and ask if it contacts an address that nobody mentioned, if it wants to start by itself with the system, if it is packed without a reason, or if the signature is missing. Only then does it run, in a virtual machine with a network that leads nowhere, and you watch whether it does what you read. In the report you say which parts you did not look at.'),
  ] },
  related: [
    { label: 'Assembly language', to: '/learn/assembly-language', why: 'Read the instructions of the listing without hurry.' },
    { label: 'Stack and function calls', to: '/learn/stack-and-function-calls', why: 'What push, call and ret do.' },
    { label: 'A program file, opened', to: '/visualizations/program-file', why: 'Click through header, code, texts and imports.' },
    { label: 'Examine a harmless program', to: '/lab/defence/benign-program', why: 'Ask the questions of this lesson yourself.' },
    { label: 'Ghidra', to: '/security/toolkit#ghidra', why: 'Disassembler, decompiler and graphs in one free tool.' },
    { label: 'Understanding malware, safely', to: '/learn/malware-analysis', why: 'The same method for files that may do harm.' },
  ],
  references: [
    cite('manElf', 'The header, the sections and the first bytes of an ELF file.'),
    cite('peFormat', 'Where the header of a Windows program lies, and how the section table is built.'),
    cite('manStrings', 'Finding printable texts in any file.'),
    cite('manReadelf', 'Showing headers, sections, symbols and imports without starting the program.'),
    cite('ghidra', 'A free suite for disassembly, decompilation and graphs.'),
    cite('jadx', 'Turning the bytecode of an Android app back into readable source.'),
  ],
} satisfies Lesson
