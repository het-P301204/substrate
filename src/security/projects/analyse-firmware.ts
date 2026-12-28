import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'analyse-firmware',
  objective: 'Build a harmless firmware image, and write a program that finds its parts, its files, its components and its careless secret without starting anything.',
  prerequisites: [need('Reading a firmware image', '/learn/analysing-firmware'), need('From source to firmware', '/learn/from-source-to-firmware'), need('Lab: read a firmware image', '/lab/defence/read-a-firmware'), need('Tool: Binwalk', '/security/toolkit#binwalk')],
  setup: ['Python 3, and nothing else.', 'An empty folder with `build_firmware.py`, `open_firmware.py` and `test_firmware.py`.', 'About 30 KB of patience: the image is small enough to be read in a hex editor, too.'],
  safety: 'The image is invented, and nothing in it can run. Analyse other images only if they are yours, if they are made for practice, or if the maker allows it. Licences often have a word to say here. Never start a file from an image on the computer that you work with.',
  requirements: ['Nothing is started, and nothing is written to the disk.', 'Every sign that is found is tried out before it is believed.', 'A small file that unpacks to an enormous one does no harm.', 'Secrets are reported without being repeated in full.'],
  architecture: {
    label: 'One program builds the image, the other takes it apart. All unpacked data stays in memory.',
    nodes: { build: ['build_firmware.py', 0, 0, 'code'], image: ['oven.bin, 64 KB', 1, 0, 'machines'], head: ['Header, checksum', 2, 0, 'logic'], map: ['Map of disorder', 1, 1, 'logic'], parts: ['Known signs', 2, 1, 'logic'], files: ['Files, in memory', 3, 1, 'code'], judge: ['Secrets, services, components', 3, 0, 'connection'] },
    links: ['build>image', 'image>head', 'image>map', 'image>parts', 'parts>files', 'files>judge'],
  },
  steps: [
    { title: 'Build the image', text: 'It looks like the content of a small flash chip. There is a header with a version and addresses, a compressed block where the kernel would be, an archive with files, and in between nothing but FF, the value of erased flash.', code: source('build_firmware.py', `"""Builds oven.bin: a harmless, invented firmware image. Nothing in it can run."""
import gzip
import io
import struct
import zipfile
import zlib

FILES = {
    "etc/version": "oven-controller 1.4.2\\n",
    "etc/components.txt": "busybox 1.20.0\\nopenssl 1.0.1e\\nzlib 1.3.1\\n",
    "etc/settings.conf": "mode=normal\\ncloud_host=oven.northwind.example\\ncloud_user=oven\\ncloud_password=bread-and-butter\\n",
    "etc/services": "telnet=on\\nweb=on\\n",
    "www/index.html": "<h1>Oven</h1><p>180 degrees</p>\\n",
}
kernel = gzip.compress(b"This is no kernel. It only stands where one would be.\\n" * 400, mtime=0)
store = io.BytesIO()
with zipfile.ZipFile(store, "w", zipfile.ZIP_DEFLATED) as z:
    for name, text in FILES.items():
        z.writestr(zipfile.ZipInfo(name, (2026, 3, 2, 8, 0, 0)), text)
files = store.getvalue()

KERNEL_AT, FILES_AT, SIZE = 0x1000, 0x8000, 0x10000
body = bytearray(b"\\xff" * SIZE)
body[KERNEL_AT:KERNEL_AT + len(kernel)] = kernel
body[FILES_AT:FILES_AT + len(files)] = files
head = b"NWOV" + struct.pack("<4I", 0x00010402, KERNEL_AT, FILES_AT, zlib.crc32(bytes(body[0x20:])))
body[:len(head)] = head
with open("oven.bin", "wb") as f:
    f.write(body)
print(f"oven.bin, {len(body)} bytes")`, [
      ['cloud_password=bread-and-butter', 'The careless secret. Every oven that was sold would have the same one.'],
      ['openssl 1.0.1e', 'An old version of a well-known library. You will look it up later.'],
      ['body = bytearray(b"\\xff" * SIZE)', 'Erased flash reads as FF. Long stretches of it separate the parts of many real images.'],
      ['zlib.crc32(bytes(body[0x20:]))', 'A checksum over everything behind the header.'],
    ]) },
    { title: 'Think before you open it', text: 'Five questions, in this order. What does the maker say about it? What kind of file is it? Which parts does it have? Which files are inside? What do these files give away? Each answer makes the next question cheaper.' },
    { title: 'Write the program', text: 'It follows the five questions. The map shows one sign for each kilobyte: a dot for empty, a plus for ordinary, a # for compressed or encrypted.', code: source('open_firmware.py', `"""Looks into an image without starting anything. python open_firmware.py oven.bin"""
import io
import math
import re
import struct
import sys
import zipfile
import zlib
from collections import Counter

SIGNS = {b"\\x1f\\x8b\\x08": "gzip data", b"PK\\x03\\x04": "ZIP archive", b"hsqs": "SquashFS", b"\\x7fELF": "ELF program", b"\\x27\\x05\\x19\\x56": "U-Boot image", b"UBI#": "UBI"}
SECRET = re.compile(r"^[ \\t]*([\\w.-]*(?:password|passwd|secret|token|api_key))[ \\t]*[=:][ \\t]*(\\S+)", re.I | re.M)
LIMIT = 16 * 1024 * 1024                       # unpack at most this much: a small file can hide a huge one


def entropy(piece):
    return -sum(n / len(piece) * math.log2(n / len(piece)) for n in Counter(piece).values())


def signs(data):
    return sorted((m.start(), name) for sign, name in SIGNS.items() for m in re.finditer(re.escape(sign), data))


def ungzip(data, at):
    try:
        return zlib.decompressobj(31).decompress(data[at:], LIMIT)
    except zlib.error:
        return None


def unzip(data, at):
    """Reads the files into memory, or returns None. Nothing is written, so no name can lead out of the folder."""
    end, left, files = data.find(b"PK\\x05\\x06", at), LIMIT, {}
    if end < 0:
        return None
    try:
        with zipfile.ZipFile(io.BytesIO(data[at:end + 22])) as z:
            sizes, places = [i.file_size for i in z.infolist()], [i.header_offset for i in z.infolist()]
            if not places or min(places) or sum(sizes) > LIMIT:         # an archive begins exactly at its sign
                return None
            for i in z.infolist():
                with z.open(i) as member:
                    files[i.filename] = member.read(left + 1)      # the size in the list is only a claim
                left -= len(files[i.filename])
                if left < 0:
                    return None
    except (zipfile.BadZipFile, zlib.error, RuntimeError, ValueError, EOFError, OSError):
        return None
    return files


def judge(files):
    out = []
    for name, raw in files.items():
        text = raw.decode("utf-8", "replace")
        out += [("secret in the image", f"{name}: {m[1]} = {m[2][0]}***") for m in SECRET.finditer(text)]
        if name.endswith("services") and re.search(r"^telnet=on", text, re.M):
            out.append(("open service", f"{name}: telnet, which sends passwords unencrypted"))
        if name.endswith("components.txt"):
            out += [("component", line) for line in text.splitlines()]
    return out


def main(path):
    data = open(path, "rb").read()
    print(f"{path}: {len(data)} bytes")
    if data[:4] == b"NWOV":
        version, kernel, files, check = struct.unpack_from("<4I", data, 4)
        good = zlib.crc32(data[0x20:]) == check
        print(f"header: version {version >> 16}.{version >> 8 & 255}.{version & 255}, kernel at {kernel:#x}, files at {files:#x}, checksum {'fits' if good else 'DOES NOT FIT'}")
    print("map: " + "".join("." if e < 1 else "+" if e < 7 else "#" for e in (entropy(data[i:i + 1024]) for i in range(0, len(data), 1024))))
    files, last = {}, -1
    for at, name in signs(data):
        if at < last:
            continue                           # a sign inside something that was already opened
        if name == "gzip data":
            inside = ungzip(data, at)
            detail = inside is not None and f"{name}, {len(inside)} bytes, begins with {inside[:24]!r}"
        elif name == "ZIP archive":
            inside = unzip(data, at)
            detail = inside is not None and f"{name}, {len(inside)} files: {', '.join(inside)}"
            if inside is not None:
                files |= inside
                last = data.find(b"PK\\x05\\x06", at)
        else:
            detail = f"looks like {name}, which this program cannot open"
        print(f"{at:#8x}  {detail or f'looks like {name}, but could not be opened'}")
    for what, text in judge(files):
        print(f"{what:20}{text}")


if __name__ == "__main__":
    main(sys.argv[1])`, [
      ['SIGNS = {', 'Many formats begin with fixed bytes. This is the whole secret of tools that find parts in an image.'],
      ['LIMIT = 16 * 1024 * 1024', 'A few kilobytes can unpack to gigabytes of zeros. A limit takes the danger out of it.'],
      ['member.read(left + 1)', 'The list in the archive says how large each file is, and the list may lie. So the limit also counts what really comes out.'],
      ['if not places or min(places)', 'A false sign in front of a real archive would otherwise be taken for its beginning.'],
      ['but could not be opened', 'A sign that leads nowhere is still told. It may be chance, damage or encryption.'],
      ['zlib.decompressobj(31)', 'The 31 stands for the gzip format, and the object stops at the end of the block. What follows does not disturb it.'],
      ['except zlib.error', 'Three bytes are easily found by chance. If it cannot be unpacked, it was none.'],
      ['Nothing is written, so no name can lead out of the folder', 'Archives can hold names such as ../../autostart. Whoever unpacks them carelessly writes files where they do not belong.'],
      ['{m[2][0]}***', 'One letter is enough to find it again. The report will be passed on.'],
    ]) },
    { title: 'Open the image', text: 'Run `python build_firmware.py`, then `python open_firmware.py oven.bin`.', output: `oven.bin: 65536 bytes
header: version 1.4.2, kernel at 0x1000, files at 0x8000, checksum fits
map: ....+...........................+...............................
  0x1000  gzip data, 21600 bytes, begins with b'This is no kernel. It on'
  0x8000  ZIP archive, 5 files: etc/version, etc/components.txt, etc/settings.conf, etc/services, www/index.html
component           busybox 1.20.0
component           openssl 1.0.1e
component           zlib 1.3.1
secret in the image etc/settings.conf: cloud_password = b***
open service        etc/services: telnet, which sends passwords unencrypted` },
    { title: 'Judge what you see', text: 'There are three findings. The password for the cloud is the same in every device, and everybody who has the file knows it. Telnet is switched on: a login that travels unencrypted. And the component list names OpenSSL 1.0.1e. The makers of OpenSSL published in April 2014 that all versions 1.0.1 up to 1.0.1f have the Heartbleed hole. The maps of real images are more colourful. A stretch of # over the whole image would mean compressed or encrypted.' },
    { title: 'Look at the checksum again', text: 'Change one byte in the middle of the image with a hex editor. The program reports that the checksum does not fit. Then change the byte, and write a new checksum into the header. Everything fits again. A checksum notices accidents. Against intention only a signature helps, because it needs a key that is not in the image.' },
    { title: 'Prove your program', text: 'It has to find the parts, reject false signs, stop at the limit, and leave ordinary settings alone. For the limit, the test makes an archive whose list lies about the size.', code: source('test_firmware.py', `"""Finds what is there, and invents nothing."""
import io
import zipfile

import open_firmware
from open_firmware import entropy, judge, signs, ungzip, unzip

data = open("oven.bin", "rb").read()
assert [(at, n) for at, n in signs(data) if n == "gzip data"] == [(0x1000, "gzip data")]
assert ungzip(data, 0x1000).startswith(b"This is no kernel")
assert ungzip(b"\\x1f\\x8b\\x08 this only looks like gzip", 0) is None
assert unzip(b"PK\\x03\\x04 this only looks like an archive", 0) is None
assert unzip(b"PK\\x03\\x04 a false sign in front" + data[0x8000:], 0) is None
assert unzip(b"PK\\x03\\x04 nor this" + b"PK\\x05\\x06" + bytes(18), 0) is None

bomb = io.BytesIO()                                       # 40 KB of zeros that claim to be 10 bytes
with zipfile.ZipFile(bomb, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("zeros", bytes(40_000))
lie = bytearray(bomb.getvalue())
for sign, place in ((b"PK\\x03\\x04", 22), (b"PK\\x01\\x02", 24)):
    at = lie.find(sign) + place
    lie[at:at + 4] = (10).to_bytes(4, "little")
open_firmware.LIMIT = 1000
assert unzip(bomb.getvalue(), 0) is None and len((unzip(bytes(lie), 0) or {"zeros": b""})["zeros"]) <= 1000
open_firmware.LIMIT = 16 * 1024 * 1024

assert entropy(b"\\xff" * 1024) == 0 and entropy(bytes(range(256)) * 4) == 8
kinds = lambda files: [k for k, _ in judge(files)]
assert kinds({"etc/settings.conf": b"cloud_password=x1\\n", "etc/services": b"telnet=on\\n"}) == ["secret in the image", "open service"]
assert kinds({"etc/settings.conf": b"password_length=12\\ncloud_password=\\nmode=normal\\n", "etc/services": b"telnet=off\\n"}) == []
print("finds what is there, and nothing else")`), output: `finds what is there, and nothing else` },
    { title: 'Write to the maker', text: 'Draft a message of ten lines: which version, what you found, what it means, how it could be repaired. A key for each device in place of the common password, telnet off, a current library. Many makers have an address for such reports, and a file that names it.' },
  ],
  explanation: [
    'An image is a map with several countries. You find the borders by known first bytes, and by the disorder of the content. Text has little disorder, compressed and encrypted data nearly as much as dice.',
    'Compressed and encrypted data look alike on this map. If a known sign stands at the beginning and unpacking works, it was compressed. If there is no sign at all, it may be encrypted, and the analysis of the content ends there.',
    'A secret in an image is no secret. It has been delivered to every customer. It does not become one again by being hidden better, only by being different in each device or by not being there.',
  ],
  tests: [test('Open the untouched image', 'The checksum fits, two parts, five files, one secret, one open service.'), test('Change one byte behind the header', 'The line with the header ends with `DOES NOT FIT`.'), test('Run test_firmware.py', 'Finds what is there, and nothing else.'), test('Replace the password by `<from secure element>` in a design of your own', 'The finding is still reported, because the program cannot know what is meant. Findings are read by people.')],
  result: 'A reader for images that starts nothing, and three findings written so that the maker can act on them.',
  real: ['Binwalk knows hundreds of signs and unpacks file systems such as SquashFS. Your program knows six, and you know how they work.', 'Real images have bootloaders, several partitions and copies of older versions.', 'Many images are signed and encrypted. This is good news, and the end of an analysis from outside.', 'A list of components is a beginning. Whether a hole can really be reached depends on how the library is used.'],
  checked: 'Written and run with Python 3.12 on Windows. The outputs are copied, and the changed byte and four false signs in the image were tried. The versions affected by Heartbleed were read in the announcement of OpenSSL. No real firmware was opened.',
  improvements: ['Write the list of components in the format CycloneDX.', 'Compare two versions of the image: which files changed?', 'Add a signature with a key that stays outside, and let the reader check it. Use a proven library for that.', 'Search for private keys by their first line, and report only the file name.'],
  report: ['Where the image comes from, with permission, version and fingerprint', 'The map: parts with address and size', 'What was looked at, and what could not be opened', 'Each finding with file, meaning, severity and repair', 'The components with versions and known holes', 'How and when the maker was told'],
  references: [cite('owaspFstm', 'The stages of a firmware analysis.'), cite('binwalk', 'The tool that does this for real images.'), cite('etsi303645', 'No common passwords, and no secrets in the software.'), { title: 'Security advisory, 7 April 2014 (CVE-2014-0160)', publisher: 'OpenSSL', url: 'https://openssl-library.org/news/secadv/20140407.txt', supports: 'Which versions are affected by Heartbleed.' }, cite('rfcSecurityTxt', 'A file that says where to report a weakness.')],
} satisfies SecurityProject
