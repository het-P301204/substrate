import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

const rfc1035 = { title: 'RFC 1035: Domain names - implementation and specification', publisher: 'RFC Editor', url: 'https://www.rfc-editor.org/rfc/rfc1035' }

export default {
  id: 'explore-dns-lookups',
  objective: 'Build a DNS question from single bytes, send it to a small name server on your own computer, and take the answer apart again.',
  prerequisites: [need('How a name is looked up', '/learn/how-dns-works'), need('UDP and QUIC', '/learn/udp-and-quic'), need('Drawing: who knows this name?', '/visualizations/dns-lookup'), need('Look at bytes in memory', '/systems/projects/binary-memory')],
  setup: ['Python 3, and nothing else.', 'An empty folder with three files: `dns_wire.py`, `name_server.py` and `ask.py`.', 'Two terminals, one for the server and one for you.'],
  requirements: ['The question is built without a DNS library, and is exactly as long as you calculated.', 'The server answers only on 127.0.0.1, so no other computer can reach it.', 'The reader understands compressed names, and does not run in circles when a message is broken on purpose.', 'An unknown name and a known name without the wanted record give different answers.'],
  architecture: {
    label: 'The program asks a small server on the same computer. As an option, it can ask a public resolver.',
    nodes: { ask: ['ask.py', 0, 0, 'code'], wire: ['dns_wire.py', 1, 0, 'logic'], srv: ['name_server.py, 127.0.0.1:5300', 2, 0, 'code'], real: ['A public resolver, port 53', 0, 1, 'connection'] },
    links: ['ask<>wire', 'wire<>srv', 'ask<>real: only if you want'],
  },
  steps: [
    { title: 'Know the shape', text: 'A DNS message has a head of 12 bytes: a number to recognise the answer by, a field of flags, and four counters. Then comes the question. A name is written as pieces, each with its length in front, and a zero at the end: `www.example.com` becomes `3 www 7 example 3 com 0`. That is 17 bytes. With two bytes for the type and two for the class, the whole question has 12 + 17 + 4 = 33 bytes.' },
    { title: 'Write and read messages', text: 'This file does both. Answers may shorten a name: two bytes that begin with the bits 11 point back to a place further up, where the rest of the name already stands.', code: source('dns_wire.py', `"""DNS messages as bytes: how to write them, and how to read them."""
import struct

TYPES = {"A": 1, "NS": 2, "CNAME": 5, "AAAA": 28}
NAMES = {number: name for name, number in TYPES.items()}


def pack_name(name):
    out = b""
    for label in name.strip(".").split("."):
        raw = label.encode("ascii")
        if not 0 < len(raw) <= 63:
            raise ValueError(f"not a name: {name}")
        out += bytes([len(raw)]) + raw
    return out + b"\\0"


def pack_data(kind, text):
    if kind == "A":
        return bytes(int(part) for part in text.split("."))
    return pack_name(text)


def message(number, flags, name, kind, *parts):
    """parts: answers, authority, additional. Each record is (name, kind, ttl, text)."""
    parts = list(parts) + [[]] * (3 - len(parts))
    out = struct.pack("!6H", number, flags, 1, *(len(p) for p in parts))
    out += pack_name(name) + struct.pack("!2H", TYPES[kind], 1)
    for owner, type_, ttl, text in (record for part in parts for record in part):
        data = pack_data(type_, text)
        out += pack_name(owner) + struct.pack("!2HIH", TYPES[type_], 1, ttl, len(data)) + data
    return out


def read_name(data, at):
    labels, after, jumps = [], None, 0
    while data[at]:
        if data[at] >= 0xC0:                  # a pointer to a name further up
            if after is None:
                after = at + 2
            at, jumps = struct.unpack_from("!H", data, at)[0] & 0x3FFF, jumps + 1
            if jumps > 20:
                raise ValueError("the pointers run in a circle")
        else:
            labels.append(data[at + 1:at + 1 + data[at]].decode("ascii"))
            at += 1 + data[at]
    return ".".join(labels), after if after is not None else at + 1


def read(data):
    number, flags, _, *counts = struct.unpack_from("!6H", data)
    name, at = read_name(data, 12)
    kind = struct.unpack_from("!H", data, at)[0]
    at, parts = at + 4, []
    for count in counts:
        part = []
        for _ in range(count):
            owner, at = read_name(data, at)
            type_, _, ttl, size = struct.unpack_from("!2HIH", data, at)
            at, raw = at + 10, data[at + 10:at + 10 + size]
            if type_ == 1:
                text = ".".join(str(b) for b in raw)
            elif type_ in (2, 5):
                text = read_name(data, at)[0]
            else:
                text = raw.hex()
            part.append((owner, NAMES.get(type_, str(type_)), ttl, text))
            at += size
        parts.append(part)
    return {"number": number, "reply": bool(flags & 0x8000), "own": bool(flags & 0x0400), "code": flags & 15,
            "name": name, "kind": NAMES.get(kind, str(kind)),
            "answers": parts[0], "authority": parts[1], "additional": parts[2]}`, [
      ['if not 0 < len(raw) <= 63', 'A piece has at most 63 letters, because the two highest bits of the length are taken for pointers.'],
      ['return out + b"\\0"', 'The end is an empty piece: the root.'],
      ['def message(', 'Question and answer have the same shape. An answer repeats the question and adds records.'],
      ['if data[at] >= 0xC0', 'Both highest bits are set, so this is a pointer and not a length.'],
      ['if jumps > 20', 'Without this line, two pointers that point at each other would stop the program for ever. A reader must not trust what arrives.'],
      ['"own": bool(flags & 0x0400)', 'The flag that says: I am responsible for this name, and did not ask anybody.'],
      ['"code": flags & 15', '0 means fine, 3 means that the name does not exist.'],
    ]) },
    { title: 'Start a server of your own', text: 'It knows three names of `example.com`, a domain that is kept for examples, with addresses that are kept for examples as well. Port 53 would need special rights on many systems, so it uses 5300.', code: source('name_server.py', `"""A name server for three made-up names. Only this computer can reach it."""
import socket
import struct

from dns_wire import message, read

RECORDS = {
    ("www.example.com", "A"): [("www.example.com", "CNAME", 300, "web.example.com"), ("web.example.com", "A", 60, "192.0.2.80")],
    ("web.example.com", "A"): [("web.example.com", "A", 60, "192.0.2.80")],
    ("example.com", "NS"): [("example.com", "NS", 3600, "ns1.example.com")],
}

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
    sock.bind(("127.0.0.1", 5300))
    print("listening on 127.0.0.1, port 5300. Stop with Ctrl+C.")
    while True:
        try:
            data, who = sock.recvfrom(512)
        except ConnectionResetError:          # Windows reports a client that has gone
            continue
        try:
            q = read(data)
            found = RECORDS.get((q["name"].lower(), q["kind"]), [])
            known = any(name == q["name"].lower() for name, _ in RECORDS)
            code = 0 if known else 3          # 3: this name does not exist
            sock.sendto(message(q["number"], 0x8400 | code, q["name"], q["kind"], found), who)
        except (ValueError, IndexError, KeyError, struct.error) as fault:
            print("not a question for me:", fault)
            continue
        print(q["name"], q["kind"], "->", len(found), "records")`, [
      ['"CNAME", 300, "web.example.com"', 'The name is only another name for something else. The server adds the address at once, because the next question would be for that.'],
      ['sock.bind(("127.0.0.1", 5300))', 'Only programs on this computer can reach this address.'],
      ['code = 0 if known else 3', 'A name that exists without an address is something else than a name that does not exist.'],
      ['0x8400 | code', 'Two flags: this is an answer, and I am responsible.'],
    ]) },
    { title: 'Ask', text: 'The program prints the question byte by byte, sends it, and explains the answer. The number is drawn at random. An answer with another number is not ours.', code: source('ask.py', `"""python ask.py NAME [TYPE] [SERVER] [PORT]"""
import secrets
import socket
import sys
import time

from dns_wire import message, read

name = sys.argv[1]
kind = sys.argv[2] if len(sys.argv) > 2 else "A"
server = sys.argv[3] if len(sys.argv) > 3 else "127.0.0.1"
port = int(sys.argv[4]) if len(sys.argv) > 4 else (5300 if server == "127.0.0.1" else 53)

number = secrets.randbelow(65536)
query = message(number, 0x0100, name, kind)
print("question,", len(query), "bytes:")
for start in range(0, len(query), 16):
    row = query[start:start + 16]
    print(f"  {start:3}  {row.hex(' '):47}  {''.join(chr(b) if 32 <= b < 127 else '.' for b in row)}")

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
    sock.settimeout(3)
    sock.connect((server, port))
    begin = time.perf_counter()
    try:
        sock.send(query)
        data = sock.recv(1232)
    except (TimeoutError, ConnectionError):
        sys.exit("no answer. Is the server running, and is the port right?")
    took = (time.perf_counter() - begin) * 1000

reply = read(data)
if reply["number"] != number or not reply["reply"]:
    sys.exit("this is not the answer to our question")
print(f"answer, {len(data)} bytes, {took:.1f} ms, code {reply['code']}, "
      f"{'from the server responsible' if reply['own'] else 'passed on by a resolver'}:")
for part in ("answers", "authority", "additional"):
    for owner, type_, ttl, text in reply[part]:
        print(f"  {part:10} {owner:18} {type_:6} {ttl:5} s  {text}")`, [
      ['number = secrets.randbelow(65536)', 'A stranger who wants to slip in a false answer has to guess it.'],
      ['message(number, 0x0100', 'One flag is set: please do the whole search for me. Our little server ignores it, a resolver does not.'],
      ['sock.connect((server, port))', 'Nothing is sent by this in UDP. It tells the system to ignore answers from anybody else.'],
      ['if reply["number"] != number', 'Checks the number, and that it is an answer at all.'],
    ]) },
    { title: 'Compare with your calculation', text: 'Start `python name_server.py` in one terminal and ask in the other. Find the 12 bytes of the head, the three lengths, and the zero at the end.', code: shell('Questions', 'python ask.py www.example.com\npython ask.py example.com NS\npython ask.py nothing.example.com'), output: `question, 33 bytes:
    0  dc da 01 00 00 01 00 00 00 00 00 00 03 77 77 77  .............www
   16  07 65 78 61 6d 70 6c 65 03 63 6f 6d 00 00 01 00  .example.com....
   32  01                                               .
answer, 108 bytes, 0.4 ms, code 0, from the server responsible:
  answers    www.example.com    CNAME    300 s  web.example.com
  answers    web.example.com    A         60 s  192.0.2.80` },
    { title: 'If you like: ask a real resolver', text: 'Put the address of your own DNS server at the end. This sends one ordinary question for `example.com` into your network, the kind your browser sends all day. Compare: the answer is shorter, because the name in it is a pointer, and it comes from somebody who had to ask.', code: shell('Optional', 'python ask.py example.com A 192.168.1.1', [['192.168.1.1', 'Replace it by the DNS server that you found in the project “Read your own network settings”.']]) },
  ],
  explanation: [
    'A protocol is an agreement about bytes. There is nothing in a DNS question that you could not write with a pencil, and after this project you know what every one of its bytes says.',
    'The question travels in a single UDP packet. If it is lost, nobody complains, and the program has to ask again. This one gives up after three seconds.',
    'Anyone on the way can read the question, and nothing in this answer proves where it comes from. The number protects a little, because a forger who cannot see the question has to guess. DNSSEC and encrypted DNS repair one of the two weaknesses each.',
  ],
  tests: [test('Ask for `www.example.com`.', 'A question of 33 bytes, and two records in the answer.'), test('Ask for `nothing.example.com`.', 'Code 3 and no records.'), test('Ask for the A record of `example.com`.', 'Code 0 and no records: the name exists, the record does not.'), test('Stop the server and ask again.', '“no answer”, at once or after three seconds, depending on the system.'), test('Send five letters to port 5300 instead of a message.', 'The server says that it is no question for it, and goes on working.')],
  result: 'A DNS client and a tiny name server in about 140 lines, and the ability to read the bytes of a DNS message in a recording.',
  real: ['Real clients also use TCP when an answer does not fit into one packet, and announce how large a packet they can take.', 'Real servers know dozens of record types, several classes of errors, and read their names from files or databases.', 'Real answers are kept until their time is over, and most questions never leave the house. See the project “A resolver with a memory”.'],
  checked: 'Run with Python 3.12 on Windows 11. The server and all questions ran on 127.0.0.1, and the output above is a real one. The server was also sent three broken messages, one of them with a pointer to itself, and went on answering. The optional step was tried once with a public resolver.',
  improvements: ['Add the type TXT, whose data is one length and a text.', 'Shorten names in the answers of your server with pointers, and check that `ask.py` still understands them.', 'Send the question twice if nothing comes back within a second.', 'Set the highest number of records your reader accepts. What could somebody do with a message that announces 65,535?'],
  references: [{ ...rfc1035, supports: 'The format of messages, names and pointers, the types and the response codes.' }, cite('dns', 'The ideas behind it: tree, zones and resolvers.'), cite('dnsTerms', 'What the words mean today.')],
} satisfies NetworkProject
