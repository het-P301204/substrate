import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'firmware-report',
  objective: 'Go from an image that nobody has explained to a report that its makers can act on: contents, components, known holes, findings with their place and a repair, and an honest list of what was not examined.',
  prerequisites: [need('Analysing firmware', '/learn/analysing-firmware'), need('Project: open a firmware image', '/security/projects/analyse-firmware'), need('Experiment: read a firmware image', '/lab/defence/read-a-firmware'), need('Testing the security of a device', '/learn/testing-hardware-security'), need('Tool: Binwalk', '/security/toolkit#binwalk')],
  setup: ['Python 3.', 'An empty folder with `sample.py` and `report.py`.', 'Later perhaps an image of your own, built by yourself or examined with written permission.'],
  safety: 'The image is invented and harmless. Nothing in it is ever started. Downloading the firmware of a product and looking inside may be restricted by its licence or by law where you live, so begin with what is yours.',
  requirements: ['The report begins with a fingerprint of the image, so that everybody speaks about the same file.', 'Each finding has a place, what was seen, how bad it is, and what to do.', 'A secret is never copied into the report. Its place is enough.', 'Component versions are compared with a list of known holes.', 'The reader learns what was **not** examined.', 'A damaged or strange file ends with a sentence, and not with a wall of errors.'],
  architecture: {
    label: 'The image is cut into its parts, each part is searched in two ways, and both results meet in one sorted report.',
    nodes: { image: ['Image, read only', 0, 1, 'matter'], cut: ['Table of parts, checksums', 1, 1, 'code'], parts: ['Names and versions', 2, 0, 'code'], rules: ['Rules for careless settings', 2, 2, 'code'], known: ['List of known holes', 1, 0, 'connection'], judge: ['Severity and order', 2, 1, 'logic'], report: ['Report for the makers', 3, 1, 'logic'] },
    links: ['image>cut', 'cut>parts', 'cut>rules', 'known>parts', 'parts>judge', 'rules>judge', 'judge>report'],
  },
  steps: [
    { title: 'Build something to examine', text: 'A door sensor that never existed. The format is a small header, a table with three parts, and their contents. Read this file only once, then try to forget it: in a real case you would not have it.', code: source('sample.py', `"""Builds a harmless image for practice. Nothing in it can run, and every name is invented."""
import struct
import zlib
from pathlib import Path

PARTS = {
    "boot": b"\\x7fLOAD" + b"tinyboot 2.1.0 (example)\\0console=on baud=115200\\0verify=crc32\\0" + bytes(300),
    "app": b"doorsensor 1.4.2 (example)\\0httpling/1.2.0\\0jsonlet 0.9.3\\0buslib 4.1.7\\0"
           b"http://updates.northwind.example/door/\\0https://api.northwind.example/v1/\\0GET /open HTTP/1.1\\0" + bytes(200),
    "config": b"device_name=door-01\\0wifi_name=Northwind-Things\\0admin_password=<password>\\0debug_menu=1\\0" + bytes(100),
}


def build():
    table, body, at = b"", b"", 16 + 32 * len(PARTS)
    for name, data in PARTS.items():
        table += struct.pack("<16sIII4x", name.encode(), at + len(body), len(data), zlib.crc32(data))
        body += data
    return struct.pack("<4sHH8x", b"NWFW", 1, len(PARTS)) + table + body


if __name__ == "__main__":
    Path("door.bin").write_bytes(build())
    print("door.bin,", len(build()), "bytes")`, [
      ['"<16sIII4x"', 'Name, start, length and checksum. 32 bytes for each part.'],
      ['admin_password=<password>', 'A placeholder. The finding is that a password stands here at all.'],
      ['zlib.crc32(data)', 'A checksum, which anybody can calculate again after a change.'],
    ]) },
    { title: 'Read, compare, write', text: 'Three questions to the image: what are its parts, which components are in them, and which settings are careless? The list `KNOWN` is invented like its components. For your own work, it is replaced by a real source.', code: source('report.py', `"""Reads an image without running it, compares its parts with a list of known holes, and writes a report."""
import hashlib
import re
import struct
import sys
import zlib
from pathlib import Path

# Invented holes in invented components. The real list for your own work is the advisory page of each maker, or a database.
KNOWN = [
    ("httpling", (1, 3, 0), "high", "a long header line overwrites memory", "EXAMPLE-1"),
    ("jsonlet", (0, 9, 0), "medium", "a deep structure stops the program", "EXAMPLE-2"),
    ("tinyboot", (2, 2, 0), "medium", "the console accepts commands without a password", "EXAMPLE-3"),
]
RULES = [  # pattern, severity, title, advice
    (rb"(?i)(pass(word)?|secret|token)=[^\\0]+", "high", "A password stands in the image", "Give each device a secret of its own, made at the factory, and take this one out of every copy."),
    (rb"http://[^\\0]+", "high", "An address without encryption", "Use HTTPS, check the certificate, and sign what is loaded."),
    (rb"verify=crc32", "high", "Only a checksum protects the program", "A checksum finds accidents. Check a signature instead."),
    (rb"console=on", "medium", "The console is on", "Switch it off in products, or ask for proof of identity."),
    (rb"debug_menu=1", "low", "A debug menu is enabled", "Build products without it."),
]
ORDER = ["high", "medium", "low"]


def parts(image):
    if len(image) < 16:
        raise SystemExit("too short to be an image")
    magic, version, count = struct.unpack_from("<4sHH", image)
    if magic != b"NWFW":
        raise SystemExit("not an image of this kind")
    if len(image) < 16 + 32 * count:
        raise SystemExit("the table of parts is cut off")
    for i in range(count):
        name, at, size, check = struct.unpack_from("<16sIII", image, 16 + 32 * i)
        name, data = name.rstrip(b"\\0").decode("ascii", "replace"), image[at:at + size]
        if len(data) != size:
            raise SystemExit(f"{name}: the table points outside the file")
        yield name, at, data, zlib.crc32(data) == check


def components(data):
    for found in re.finditer(rb"([a-z]{4,})[ /](\\d+)\\.(\\d+)\\.(\\d+)", data):
        yield found[1].decode(), tuple(int(found[i]) for i in (2, 3, 4)), found.start()


def hide(text):
    """A report travels. It names the place of a secret, and never the secret."""
    text = re.sub(r"(?s)://.*@", "://(removed)@", text)            # name and password in front of an address
    return re.sub(r"(?s)=.*", "=(removed)", text) if re.search("(?i)pass|secret|token", text) else text


def examine(image):
    listing, contents, findings = [], [], []
    for name, start, data, whole in parts(image):
        contents.append(f"| {name} | {start} | {len(data)} | {'fits' if whole else 'DOES NOT FIT'} |")
        for title, version, at in components(data):
            listing.append(f"| {title} | {'.'.join(map(str, version))} | {name}, byte {start + at} |")
            for hole, repaired, severity, effect, number in KNOWN:
                if hole == title and version < repaired:
                    findings.append((severity, f"{title} is out of date ({number})", f"{name}, byte {start + at}", f"Known: {effect}.", f"Update to {'.'.join(map(str, repaired))} or later."))
        for pattern, severity, title, advice in RULES:
            for found in re.finditer(pattern, data):
                findings.append((severity, title, f"{name}, byte {start + found.start()}", f"\`{hide(found[0].decode("utf-8", "replace"))}\`", advice))
    return contents, listing, sorted(findings, key=lambda f: ORDER.index(f[0]))


def write(path):
    image = Path(path).read_bytes()
    contents, listing, findings = examine(image)
    lines = [f"# Firmware report: {path}", "", f"SHA-256: \`{hashlib.sha256(image).hexdigest()}\`, {len(image)} bytes.",
             "Read only. The image was never started.", "", "## Contents", "", "| Part | Starts at | Bytes | Checksum |", "|---|---|---|---|", *contents,
             "", "## Components", "", "| Name | Version | Seen in |", "|---|---|---|", *listing, "", "## Findings"]
    for number, (severity, title, place, seen, advice) in enumerate(findings, 1):
        lines += ["", f"### {number}. {title} ({severity})", f"Where: {place}  ", f"Seen: {seen}  ", f"Advice: {advice}"]
    lines += ["", "## Not examined", "", "Whether the parts really run as their names say, the radio, the server, and the board."]
    return "\\n".join(lines) + "\\n", findings


if __name__ == "__main__":
    text, found = write(sys.argv[1])
    Path("report.md").write_text(text, encoding="utf-8")
    print(f"{len(found)} findings: " + ", ".join(f"{sum(f[0] == s for f in found)} {s}" for s in ORDER))`, [
      ['raise SystemExit("too short to be an image")', 'Every length is checked before something is read. A strange file gets a sentence.'],
      ['if len(data) != size', 'A table inside a file is a claim. Check it before you follow it.'],
      ['version < repaired', 'Versions are compared as numbers. As text, 1.10.0 would be smaller than 1.9.0.'],
      ['def hide(text)', 'Reports are mailed, printed and forgotten in meeting rooms. A name and password in front of an address are removed as well.'],
      ['sorted(findings, key=', 'The worst comes first. Many readers never reach the end.'],
      ['"## Not examined"', 'The most honest part of the report, and the one that is most often missing.'],
    ]) },
    { title: 'Run both', text: 'One line for each program. The report itself lies in `report.md`.', code: shell('Run', 'python sample.py\npython report.py door.bin'), output: `door.bin, 1025 bytes
7 findings: 4 high, 2 medium, 1 low` },
    { title: 'Read the report as its receiver', text: 'Imagine you built this sensor and have one hour. Does the first page tell you what to do first? Here is the beginning.', output: `# Firmware report: door.bin

SHA-256: \`864575cf7ad1a24e6de45a8fc1341f365ac605efd4f295d8da1cb2e0fb406501\`, 1025 bytes.
Read only. The image was never started.

## Contents

| Part | Starts at | Bytes | Checksum |
|---|---|---|---|
| boot | 112 | 366 | fits |
| app | 478 | 361 | fits |
| config | 839 | 186 | fits |

## Components

| Name | Version | Seen in |
|---|---|---|
| tinyboot | 2.1.0 | boot, byte 117 |
| doorsensor | 1.4.2 | app, byte 478 |
| httpling | 1.2.0 | app, byte 505 |
| jsonlet | 0.9.3 | app, byte 520 |
| buslib | 4.1.7 | app, byte 534 |

## Findings

### 1. Only a checksum protects the program (high)
Where: boot, byte 165  
Seen: \`verify=crc32\`  
Advice: A checksum finds accidents. Check a signature instead.

### 2. httpling is out of date (EXAMPLE-1) (high)
Where: app, byte 505  
Seen: Known: a long header line overwrites memory.  
Advice: Update to 1.3.0 or later.

### 3. An address without encryption (high)
Where: app, byte 547  
Seen: \`http://updates.northwind.example/door/\`  
Advice: Use HTTPS, check the certificate, and sign what is loaded.

### 4. A password stands in the image (high)
Where: config, byte 892  
Seen: \`password=(removed)\`  
Advice: Give each device a secret of its own, made at the factory, and take this one out of every copy.` },
    { title: 'Judge again, with your head', text: 'A program knows patterns, and no circumstances. “Only a checksum” and “an address without encryption” are both high. Together they are more than that: whoever can stand between the device and its server can give it any program. Write this chain as finding number one. And a debug menu that only shows the temperature may be no finding at all.', output: `1. Anybody on the way can replace the program (critical, from findings 1 and 3)
Where:   updates are loaded over http://, and only CRC-32 is checked
Needs:   a place between device and server, such as the same Wi-Fi
Effect:  a foreign program on every sensor that asks for updates there
Repair:  sign images, check the signature before writing and at every start;
         HTTPS as well. The signature is the repair, HTTPS is the addition.
Proof:   read from the image. Not tried on a device.` },
    { title: 'Send it properly', text: 'Findings about somebody else’s product go to the maker first, through the contact in their `security.txt` or their policy. Agree on a date before anything is published. Findings about your own product go into the list of work, each with a name and a date.' },
  ],
  explanation: [
    'An assessment is only worth as much as its repairs. That is why place and advice belong to every finding, and why the order matters more than the number.',
    'A list of components ages. Tomorrow somebody finds a hole in `buslib`, and the image has not changed at all. Whoever keeps the list can answer within minutes whether they are affected. That is the idea behind an SBOM.',
    '“Out of date” does not yet mean “can be attacked”. Perhaps the device never uses the function with the hole. The report says what is known, and marks what would have to be tried.',
  ],
  tests: [
    test('Run both programs.', 'Seven findings: four high, two medium, one low.'),
    test('Search `report.md` for the value of the password.', 'It is not there. You find `password=(removed)` and the number of the byte.'),
    test('Change a single byte at position 150 of the image, and run the report again.', 'The checksum of `boot` no longer fits, and only six findings are left: the byte belongs to `console=on`. Look at the checksums before you trust any other line.'),
    test('Cut the file off after 400 bytes.', 'One sentence: “boot: the table points outside the file”.'),
    test('Raise `httpling` to 1.10.0 in `sample.py`.', 'The finding disappears. With versions compared as text, it would stay.'),
  ],
  result: 'A report of about two pages with a fingerprint, contents, components and sorted findings, and one finding that only a human could write.',
  report: ['Which file was examined, with fingerprint, size, source and permission.', 'A summary of five sentences for somebody who decides about money.', 'Contents and components as tables.', 'Findings, the worst first, each with place, evidence, effect and repair.', 'Chains: findings that are worse together than alone.', 'What was not examined, and what would be needed for it.'],
  real: ['Real images hold compressed parts and whole file systems with thousands of files. Binwalk and EMBA unpack and search them.', 'Encrypted images show nothing but noise. That is a good sign for the maker, and the end of this method.', 'A real comparison uses public databases, and the names in them seldom match the names in the image.', 'Many components carry repaired holes under an old version number, because a distributor added only the repair. Always ask before you accuse.'],
  checked: 'Both programs were run with Python 3.12 on Windows 11, and the outputs are the real ones. The changed byte, files cut off after 0, 4, 10, 16, 50 and 400 bytes, a password that is not readable text, and an address with a password in it were tried as well. All components, holes and addresses are invented. No firmware of a real product was opened.',
  improvements: ['Write the component list in the CycloneDX format as well. The project “What is my program made of?” shows how.', 'Rate each finding with the public scale CVSS, and compare with your own feeling.', 'Compare two versions of an image, and report only what is new.', 'Add a rule for private keys that looks only for the first line of such a file.'],
  references: [cite('owaspFstm', 'A complete method in nine stages, from gathering information to proving that a hole can be used.'), cite('cvss4', 'A public scale for severity.'), cite('cvdGuide', 'How to report a hole so that it gets repaired.'), cite('rfcSecurityTxt', 'Where makers say whom to write to.')],
} satisfies SecurityProject
