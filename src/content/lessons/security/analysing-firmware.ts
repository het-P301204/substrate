import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'analysing-firmware',
  intro: {
    what: 'Analysing [[firmware]] means finding out what is in an image: its parts, its programs, its settings, and what should not be there. Most of it can be done by reading alone, without starting anything.',
    why: 'Somebody is responsible for every device in a network. The maker says “secure”, and the box says nothing. A look into the image shows how old the parts are, which services it brings, and whether everybody’s password is the same.',
    problem: 'A file of four megabytes arrives, with a name such as `update_231.bin`. No description, no file list. To a text editor it is garbage. Where do you begin?',
    where: 'At makers before a release, in test laboratories, at companies that buy cameras and routers by the hundred, and in research.',
    engineer: 'Even if you never examine a foreign device, you should examine your **own** image before it goes out. An hour with simple tools finds test passwords, forgotten keys and a library from 2016, before somebody else finds them.',
  },
  simple: [
    { type: 'statement', text: 'You find a trunk in the attic. No label. You could break it open. Or you could first lift it, shake it, look at the hinges, and read the scraps that stick to it.' },
    'A firmware image is such a trunk. Everything that a small device needs has been packed into one file: a program that starts, a system, pages for the browser, settings, pictures.',
    'The first look is at the **front**. Many files begin with a few characters that give away their kind, as a letter gives itself away by its letterhead. Programs exist that know thousands of such beginnings.',
    'The second look is for **words**. Between the unreadable bytes there are pieces of text: names of programs, messages, addresses, versions. A simple program lists all of them. This is the most rewarding ten minutes of the whole work.',
    'The third look is at the **texture**. Text is uneven: some letters are frequent, others rare. Compressed or encrypted data look like perfect noise. If you draw how even the bytes are from the beginning of the file to its end, you see the compartments of the trunk, with walls in between, without having opened one.',
    'Only then do you unpack, and now you know what to expect. You still do not run anything. You read lists, versions and settings, and write down what you find.',
    'And before all of this comes a question that has nothing to do with computers. **May you?** Your own image: yes. A sample made for practice: yes. A device of your company: with written permission. Somebody else’s: no.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Image', body: 'One file with everything that is written into the memory of a device.' },
      { name: 'Magic number', body: 'The first bytes of a format. `7F 45 4C 46` stands for a Linux program, `1F 8B` for gzip.' },
      { name: 'Offset', body: 'The distance from the beginning of the file, usually in hexadecimal.', term: 'hexadecimal' },
      { name: 'Entropy', body: 'A measure of how evenly the 256 possible bytes are spread, from 0 to 8 bits for each byte.', term: 'entropy' },
      { name: 'File system', body: 'Many images contain a whole one, compressed and read-only. SquashFS is common in routers and cameras.', term: 'file-system' },
      { name: 'Component', body: 'Somebody else’s software inside: a kernel, a web server, a library. Each has a version, and perhaps known holes.' },
      { name: 'Bill of materials (SBOM)', body: 'The list of all components. A maker should have one. If not, the analysis makes a first draft.', term: 'sbom' },
    ] },
    'Entropy deserves a closer look, because it is the map of the whole trunk. For a source with only two signs it is easy to calculate. If one of them is as likely as the other, each sign brings one full bit of news. If one nearly always comes, hardly anything is new.',
    { type: 'formula', tex: 'H = -p\\log_2 p - (1-p)\\log_2(1-p)', inputs: [
      { symbol: 'p', name: 'share of the more frequent sign', unit: '', min: 0.5, max: 0.999, value: 0.9, step: 0.001 },
    ], result: { symbol: 'H', name: 'news in each sign', unit: 'bits', of: (v) => -v.p * Math.log2(v.p) - (1 - v.p) * Math.log2(1 - v.p) }, say: (_, h) => `${h > 0.99 ? 'As even as a coin. Compressed and encrypted data look like this.' : h > 0.6 ? 'Uneven, and there is still much to learn from each sign. Machine code lies in this region.' : 'Very predictable. Such data could be packed to a fraction of its size.'} A million of these signs could be squeezed into about ${Math.round(h * 1000)} thousand bits.` },
    'For whole bytes the scale goes to 8. Empty flash has nearly 0, plain text 4 to 5, machine code 5 to 7, compressed or encrypted data just under 8. These are typical ranges. Note the last pair: **entropy cannot tell compressed from encrypted**. For that you need the magic number, or an unpacker that succeeds.',
  ],
  inside: [
    'The order of work is the same for every image. OWASP describes nine stages for examining firmware. The first five, from collecting information to reading the file system, only look, and they are the subject here.',
    { type: 'walk', title: 'From a file to a report', diagram: {
      label: 'An image is obtained with permission, identified, mapped, unpacked in an isolated machine, read, compared with lists of known holes, and described in a report to the maker.',
      nodes: { ok: ['Permission', 0, 0, 'machines'], get: ['Image and hash', 1, 0, 'connection'], id: ['What is it?', 2, 0, 'logic'], map: ['Map of entropy', 3, 0, 'logic'], unpack: ['Unpack', 3, 1, 'code'], read: ['Read files', 2, 1, 'code'], known: ['Known holes', 1, 1, 'connection'], report: ['Report', 0, 1, 'machines'] },
      links: ['ok>get', 'get>id', 'id>map', 'map>unpack', 'unpack>read', 'read>known', 'known>report'],
      frames: [{ name: 'In an isolated virtual machine', from: [2, 0], to: [3, 1] }],
    }, steps: [
      { title: 'Permission and origin', body: 'Who owns the device and the software, and who allows the work? The best source of an image is the maker. The second best is the official download page.', technical: 'Write down scope, date and names. If the licence of a product forbids taking it apart, ask, or let a lawyer look.', at: ['ok'] },
      { title: 'Take the fingerprint', body: 'Before anything else you note the SHA-256 value of the file, and work on a copy.', technical: 'So you can show later which file your findings are about. `Get-FileHash` in PowerShell, `sha256sum` in Linux.', at: ['get'] },
      { title: 'What is it?', body: '`file` compares the beginning with known patterns. `strings` lists readable text. `hexdump` shows the bytes themselves.', technical: '`strings` reports runs of at least four printable characters unless told otherwise. A longer minimum, such as `-n 8`, removes most of the chance finds.', at: ['id'] },
      { title: 'Draw the map', body: 'Binwalk looks for known beginnings at every position, not only at the front, and can draw the entropy along the file.', technical: 'A pattern of two or three bytes appears by chance in large files. A find counts only if the header behind it makes sense, or if unpacking works.', at: ['map'] },
      { title: 'Unpack', body: 'In a virtual machine without a network, on a copy. Unpackers are programs that read foreign data, and they have had holes themselves.', technical: 'Compressed parts and file systems are extracted. If everything is even noise from the first to the last byte, the image is probably encrypted. Then ask the maker. The work ends here.', at: ['unpack'] },
      { title: 'Read', body: 'What starts by itself? Which services, which users, which settings, which keys, which addresses?', technical: 'In a Linux image: `etc/passwd` and `etc/shadow`, start scripts, settings of the web server, files that end in `.pem`, and the versions of kernel, busybox and libraries.', at: ['read'] },
      { title: 'Compare and report', body: 'The versions are compared with lists of known holes. Then you write down what you found, how certain it is, and what would help.', technical: 'A version number is a hint. Makers often repair an old version without raising its number. Say “version suggests”, and not “is vulnerable”, until it was checked.', at: ['known', 'report'] },
    ] },
    { type: 'code', language: 'python', title: 'Build a harmless image, then read it', code: `import gzip, math, re, struct
from collections import Counter
from random import Random

# 1. Build a harmless image: a header, a readable part, a compressed part, and empty flash.
notes = b"NORTHWIND-OVEN fw 2.3.1\\0build 2026-03-02\\0libexample 1.0.2\\0http://update.northwind.example/oven\\0user=service\\0pass=<password>\\0"
luck = Random(1)
pages = "".join(f"<li>{luck.randrange(10**6)} loaves, oven {luck.randrange(10**4)}</li>\\n" for _ in range(1200))
site = gzip.compress(pages.encode(), mtime=0)
image = (struct.pack(">4sIII", b"NWOV", 0x00020301, 0x200, 0x1000) + bytes(496) + notes).ljust(0x1000, b"\\0") + site
image = image.ljust(0x4000, b"\\xff")

# 2. Read it as if it came from somebody else.
def entropy(block):
    return -sum(n / len(block) * math.log2(n / len(block)) for n in Counter(block).values()) + 0.0

for at in range(0, len(image), 0x800):
    h = entropy(image[at:at + 0x800])
    print(f"{at:06x}  {h:4.1f}  {'#' * round(h * 4)}")
for name, magic in {"own header": b"NWOV", "gzip": b"\\x1f\\x8b\\x08", "squashfs": b"hsqs", "ELF": b"\\x7fELF"}.items():
    print(f"{name:11}", [hex(m.start()) for m in re.finditer(re.escape(magic), image)])
for m in re.finditer(rb"[ -~]{8,}", image[:0x1000]):
    print(f"{m.start():06x}  {m.group().decode()}")`, notes: [
      { line: 10, text: 'The header: four letters, version 2.3.1, and the places where the two parts begin. In a foreign image you would have to guess these fields.' },
      { line: 17, text: 'The map. It prints 0.7 for the first block, then 0.0, then four blocks with 7.9, one with 3.1 where the compressed part ends, and 0.0 for the empty rest.' },
      { line: 20, text: 'It finds the header at 0x0 and gzip at 0x1000, exactly where the map jumps to 7.9. No SquashFS and no Linux program.' },
      { line: 22, text: 'The words: name, build date, `libexample 1.0.2`, an update address without encryption, a user and a password. Three findings in six lines.' },
    ] },
  ],
  deep: [
    ...simply(
      'What do people find in real images? The list is short, and it repeats itself. A **password** that is the same in every device. A **key** that should be known only to the maker. A **web server** that nobody has renewed for six years. A **service** left over from development, with which one could log in. An address to which the device reports, without encryption.',
      'None of this needs genius. Often it is a search for the words `pass`, `key`, `BEGIN` and `http`. That should be comforting and alarming at once: you can find it in an hour, and so can anybody.',
      'What do you do with a finding? If it is your own product, you repair it, and you ask how it got in. If it is another maker’s product that your company uses, you tell the maker through the address that they give for this purpose, and leave them time. You do not publish the password. You do not try whether it works on other people’s devices. That last step would be an attack.',
      { type: 'expand', title: 'What if the image is encrypted?', text: 'Then the maker does not want everybody to read along, which may be good or merely convenient. For your own product you have the unencrypted version anyway, and you examine that. For a bought product, ask the maker for a bill of materials, for the result of an independent test, and for the length of time for which updates are promised. The answers say a good deal, even without a look inside.' },
    ),
    ...technically(
      '**Tell the parts apart.** A PC image is different from that of a camera. UEFITool shows a PC firmware as a tree of volumes and modules, and can do so without changing it. A Linux image usually has a bootloader such as U-Boot, a compressed kernel, a device tree and a read-only file system. An image for a [[microcontroller]] has none of that: a table of start addresses, code, and constant data. There `strings` and a [[disassembler]] are all you have, and you need the memory map from the datasheet.',
      '**From program to understanding.** Programs taken from the image can be opened in Ghidra. Begin with calls that matter: where is input read, where is a command started, where is a password compared? The lesson on [reading programs](/learn/reading-binaries) goes on from here.',
      '**Secrets have shapes.** Private keys have a headline, tokens of large services have fixed prefixes, password hashes have a method in front. Tools such as Gitleaks and EMBA search for them. In the report, name the place and the kind, and leave out the secret itself. If the report is passed on, it must not become the next leak.',
      '**Versions and their pitfalls.** The version of a library stands in its texts, in a file name or in the kernel banner. Compare it with a database of known holes, and then ask three questions. Is the part of the library that has the hole used at all? Can anybody reach it from outside? Did the maker repair it without changing the number? This is where a list of 400 hits becomes a report with six findings.',
      '**What reading cannot tell.** Whether a service is really started, what the device does at three in the morning, which data it sends. For this one lets the device or an emulated copy run, in a closed network. That is a stage of its own, with rules of its own, and part of [testing hardware security](/learn/testing-hardware-security).',
      '**The makers’ side.** All of this can run by itself at each build: unpack the finished image, list the components, search for keys, compare with the last version, and stop if something new and unexplained is in it. It takes minutes. It is the cheapest security measure in this whole area.',
    ),
  ],
  world: [
    'A worked case with an invented company. Before version 2.4 of its oven firmware goes out, Northwind Bakery has the image read by somebody who did not write it.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'The image had grown by 900 kilobytes, though only a small fault had been repaired. The map showed a new block of high entropy near the end.' },
      { name: 'What it was', body: 'A packed folder from a developer’s desk: test scripts, a list of customer ovens, and the private key for the test server. The build had copied a directory with too many files in it.' },
      { name: 'What was done', body: 'The release was stopped, the key replaced, the build limited to a list of named files. The customer list had not left the house.' },
      { name: 'What prevents it from now on', body: 'A check of the finished image at each build: size, list of files, search for keys. It fails when a file appears that is not on the list.' },
    ] },
    { type: 'examples', items: [
      { title: 'A camera in the car park', body: 'Before a company buys two hundred, it lets somebody read the image. The age of the web server decides more than the resolution.', to: '/how-things-work/security-camera' },
      { title: 'A home router', body: 'Its image usually contains a complete small Linux, with a kernel, a shell and a web page for the settings.', to: '/how-things-work/wifi-router' },
      { title: 'A smart lamp', body: 'One chip, one program, no file system. Only texts and code remain to be read.', to: '/how-things-work/smart-bulb' },
      { title: 'A PC', body: 'After suspicion of a changed firmware, the content of the chip is compared with the file of the maker, module by module.', to: '/learn/firmware-and-secure-boot' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A typical image of a small Linux device from beginning to end: header, bootloader, kernel, device tree, file system with programs, settings and secrets, and the signature.',
      nodes: { head: ['Header', 0, 0, 'connection'], boot: ['Bootloader', 1, 0, 'code'], kernel: ['Packed kernel', 2, 0, 'code'], tree: ['Device tree', 3, 0, 'machines'], fs: ['File system', 1, 1, 'connection'], apps: ['Programs', 0, 2, 'code'], conf: ['Settings', 1, 2, 'logic'], secret: ['Secrets', 2, 2, 'matter'], seal: ['Signature', 3, 1, 'logic'] },
      links: ['head>boot', 'boot>kernel', 'kernel>tree', 'tree>seal', 'kernel>fs: starts from', 'fs>apps', 'fs>conf', 'fs>secret'],
      frames: [{ name: 'Inside the file system', from: [0, 2], to: [2, 2] }],
    }, components: [
      { id: 'head', name: 'Header', purpose: 'Says what follows.', how: 'Name, version, lengths, a checksum.', technical: 'Often each maker has a format of its own. Compare two versions: what changes is version, length or checksum.', inputs: 'The build', outputs: 'A table of contents', connects: 'The bootloader', topic: 'firmware-security' },
      { id: 'boot', name: 'Bootloader', purpose: 'Starts the rest.', how: 'U-Boot is common. Its texts show version and start command.', technical: 'Check whether it can be interrupted over the serial port, in your own product.', inputs: 'Header', outputs: 'A running kernel', connects: 'Kernel', topic: 'bootloaders', fails: 'If it starts anything unchecked, the signature further on is worthless.' },
      { id: 'kernel', name: 'Packed kernel', purpose: 'The system itself.', how: 'Compressed, so it appears as a high plateau on the map.', inputs: 'Bootloader', outputs: 'Drivers and processes', connects: 'Device tree, file system', topic: 'kernel-architecture' },
      { id: 'tree', name: 'Device tree', purpose: 'Describes the hardware.', how: 'It names the parts on the board and their addresses.', technical: 'Can be turned back into text. It also names serial ports, which helps when you document your board.', inputs: 'The design of the board', outputs: 'Knowledge for the kernel', connects: 'Kernel', topic: 'embedded-linux' },
      { id: 'fs', name: 'File system', purpose: 'Holds everything else.', how: 'Usually SquashFS: compressed and read-only.', inputs: 'Folders from the build', outputs: 'Files', connects: 'Kernel', topic: 'file-systems' },
      { id: 'apps', name: 'Programs', purpose: 'Do the work of the device.', how: 'Web server, shell, the maker’s own programs, libraries.', technical: 'Versions first. Then the maker’s own programs, since nobody else has looked at those.', inputs: 'Settings, requests', outputs: 'Services', connects: 'The network', topic: 'software-reverse-engineering' },
      { id: 'conf', name: 'Settings', purpose: 'Decide what is open.', how: 'Start scripts, users, ports, addresses for updates.', inputs: 'Defaults from the factory', outputs: 'Behaviour', connects: 'Programs', topic: 'linux-security', fails: 'A service that starts by default is open in every device.' },
      { id: 'secret', name: 'Secrets', purpose: 'Should not be here.', how: 'A shared password, a private key, a token for a cloud.', technical: 'A public key or a certificate of the maker is no finding. It belongs here.', inputs: 'Carelessness', outputs: 'A finding', connects: 'All devices with this image', topic: 'key-management' },
      { id: 'seal', name: 'Signature', purpose: 'Proves who released the image.', how: 'At the end or in the header, over everything else.', technical: 'Check what exactly it covers. A part that it leaves out can be exchanged.', inputs: 'The finished image', outputs: 'Accept or refuse, in the device', connects: 'Boot ROM or bootloader', topic: 'secure-boot' },
    ] },
  ],
  system: [
    'An image is the end of a long chain: source code, libraries, a compiler, a build, a signature. You read it backwards. What you find tells you about the chain. An old library means that nobody keeps a list. A test key means that test and release use the same settings. So a good report names the finding and the place in the process where it can be prevented.',
    'You already know the tools of thought from other lessons. [How file systems work](/learn/how-file-systems-work) explains what an unpacker sees. [From source to firmware](/learn/from-source-to-firmware) shows how sections come into being. [Text and byte order](/learn/text-and-byte-order) tells you why the version 2.3.1 stands in the header as `00 02 03 01`.',
    ...simply('Try it with something harmless. Copy a picture from your phone to the computer, and read its first bytes with Python: `open("photo.jpg", "rb").read(3).hex()`. A picture in the JPEG format begins with `ffd8ff`. Rename the file to `photo.txt`, and look again. The name lies, the first bytes do not.'),
    ...technically('Tools at a glance, with pages in the [toolkit](/security/toolkit#binwalk): `file`, `strings` and `hexdump` for the first questions, Binwalk for the map, UEFITool for PCs, Ghidra for code, EMBA for a whole run with a report. Automatic reports are a starting point. They contain hits that mean nothing, and they miss what makes your device special. Read them with a pencil.'),
  ],
  security: [
    'A small threat model of the image itself. What is worth protecting: secrets in it, and the trust in updates. From whom: everybody, because a file that is delivered to customers is public, whatever the contract says. What remains: somebody will read it. So write it in such a way that reading does no harm.',
    { type: 'concepts', items: [
      { name: '1. No secrets in the image', body: 'Each device gets its own key at the factory. What is the same in all devices is not a secret.' },
      { name: '2. Keep a list of components', body: 'With versions, renewed at each build. Then a new hole costs you a search and no investigation.' },
      { name: '3. Remove what nobody needs', body: 'Test services, debugging tools, spare shells. What is not there has no holes.' },
      { name: '4. Sign everything', body: 'Header and settings included. See [firmware and secure boot](/learn/firmware-and-secure-boot).' },
      { name: '5. Give people an address', body: 'A page and a mailbox for reports, and a person who answers. RFC 9116 describes a small text file for this.' },
    ] },
    'And three rules for the one who looks. Work only with permission, and stop where it ends. Unpack foreign files in an isolated machine without a network and without your own data. Treat what you find as confidential, until the maker has had time to repair it.',
  ],
  takeaways: [
    'Begin with permission and a fingerprint, then look, then unpack. Nothing has to be started for this.',
    'First bytes, readable words and the map of entropy show the structure of an unknown file in minutes.',
    'High entropy means compressed or encrypted. Only a header or a successful unpacker tells which.',
    'The usual findings are shared passwords, keys, old components and forgotten services.',
    'A version number is a hint. Whether a hole is really there, and can be reached, has to be checked.',
    'Read your own image at each build. Assume that everybody else will.',
  ],
  check: { questions: [
    ask('af-entropy', 'concept', 'The map shows a block with 7.9 bits for each byte. What do you conclude?',
      wrong('It is encrypted', 'It may be. Compressed data look the same, and they are far more common.'),
      wrong('It is damaged', 'Damage does not raise the entropy of a whole block to nearly 8.'),
      right('It is compressed or encrypted, and I look for a header next', 'A magic number at its beginning, or an unpacker that succeeds, decides the question.')),
    ask('af-first', 'choice', 'A colleague hands you an image of a camera that your company uses. What do you do first?',
      right('Clarify the permission, note the hash, and work on a copy', 'Then it is certain what you may do, and which file your findings are about.'),
      wrong('Start it in an emulator to see what it does', 'Running comes much later, if at all, and in a closed network.'),
      wrong('Upload it to a public analysis website', 'Then strangers have the file too. This needs permission, like everything else.')),
    ask('af-version', 'scenario', 'A tool reports 312 known holes in an image, because it contains an old kernel. What do you write in the report?',
      wrong('“The device has 312 holes”', 'Many belong to drivers that are not in this kernel, and some may have been repaired without a new number.'),
      right('That the kernel is old, which of the holes apply here, and that the maker should confirm it', 'It is a finding with a reason and a next step. The number alone helps nobody.'),
      wrong('Nothing, because version numbers prove nothing', 'An old kernel is a finding, even if not every single hole applies.')),
    ponder('af-map', 'practice', 'Change the program of this lesson: add a second compressed part after the first, and 4 kilobytes of text in between. Predict the map before you run it.', 'The text gives a low valley of 4 to 5 between two plateaus of 7.9, and the search for gzip finds two places instead of one. If the text repeats itself a great deal, the valley is no lower, since the entropy counts only how often each byte occurs and does not see repetitions. That is a limit worth knowing: a block with every byte in order from 0 to 255, again and again, has the full 8 bits and no news in it at all.'),
    ponder('af-found', 'scenario', 'In the image of a thermostat that you own, you find a user name and a password for a server of the maker. What do you do, and what do you not do?', 'You do not try it. Logging in to somebody else’s server with a password that you found is illegal in many countries, even with good intentions. You write down the file, its hash, the place in it, and the kind of finding, without spreading the password itself. You look for the maker’s address for security reports and describe it in a few sentences, with what it could mean and how it could be repaired: a separate key for each device, and a change of this one. You agree on a date before anything becomes public. If nobody answers, a national computer emergency team can help.'),
  ] },
  related: [
    { label: 'Read a firmware image', to: '/lab/defence/read-a-firmware', why: 'A harmless image, with one secret that should not be in it.' },
    { label: 'Open a firmware image', to: '/security/projects/analyse-firmware', why: 'Build an image and a reader of your own.' },
    { label: 'A program file, opened', to: '/visualizations/program-file', why: 'What the first bytes of a Linux program mean.' },
    { label: 'Tools for firmware', to: '/security/toolkit#binwalk', why: 'What each one does, and where it stops.' },
    { label: 'Embedded Linux', to: '/learn/embedded-linux', why: 'How such an image is built in the first place.' },
  ],
  references: [
    cite('owaspFstm', 'Nine stages for examining firmware, from information to the running device.'),
    cite('manStrings', 'What strings prints, and its default of four characters.'),
    cite('manFile', 'How file recognises a format by its first bytes.'),
    cite('binwalk', 'The tool that looks for known formats inside a file.'),
    cite('emba', 'An analyser that runs many checks and writes a report.'),
    cite('rfcSecurityTxt', 'A text file that says where security reports should go.'),
  ],
} satisfies Lesson
