import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'analyse-a-pcap',
  objective: 'Read a recording of one hour, and find the three conversations that do not belong there: a scan, strange names, and a heartbeat.',
  prerequisites: [need('Noticing attacks on the network', '/learn/detecting-network-attacks'), need('Read a recording, byte by byte', '/networks/projects/analyse-a-capture'), need('TCP in depth', '/learn/tcp-in-depth'), need('How DNS works', '/learn/how-dns-works'), need('Lab: examine a prepared recording', '/lab/defence/read-a-capture')],
  setup: ['Python 3, and nothing else.', 'An empty folder with `make_capture.py`, `investigate.py` and `test_investigate.py`.', 'If you have it: Wireshark, which opens the same file.'],
  safety: 'The recording is made up by a program. Nothing is sent, and nobody is scanned. Record real traffic only in a network of your own, or by written order, because it shows what people do.',
  requirements: ['The recording has the usual format, so that other tools can open it.', 'The program looks at behaviour, not at a list of bad addresses.', 'Each finding names who, whom, how often and since when it can be checked.', 'Busy but ordinary traffic gives no alarm, and that is proved.'],
  architecture: {
    label: 'One program invents an hour of traffic. The other one asks it three questions.',
    nodes: { make: ['make_capture.py', 0, 0, 'code'], file: ['night.pcap', 1, 0, 'machines'], read: ['Read frames, IP, TCP, DNS', 2, 0, 'code'], ports: ['Many ports?', 0, 1, 'logic'], names: ['Odd names?', 1, 1, 'logic'], beat: ['A heartbeat?', 2, 1, 'logic'] },
    links: ['make>file', 'file>read', 'read>ports', 'read>names', 'read>beat'],
  },
  steps: [
    { title: 'Invent an hour', text: 'Sixty ordinary visits by four people, and three things that happen among them. The addresses are private ones or come from ranges that are reserved for examples. Checksums are correct. The sequence numbers are not counted up, so Wireshark may mark some packets as repeated.', code: source('make_capture.py', `"""Writes night.pcap: one invented hour in the network of a bakery that does not exist."""
import hashlib
import random
import socket
import struct

dice = random.Random(5)
SYN, SYNACK, ACK, PUSH, RST, FIN = 2, 18, 16, 24, 20, 17
NAMES, WEB, SHOP, FAR = "192.168.10.53", "192.0.2.80", "192.168.10.5", "203.0.113.50"
packets = []


def checksum(data):
    data += b"\\0" * (len(data) % 2)
    total = sum(struct.unpack(f"!{len(data) // 2}H", data))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return ~total & 0xFFFF


def ip(source, target, protocol, inside):
    a, b = socket.inet_aton(source), socket.inet_aton(target)
    place = 16 if protocol == 6 else 6
    total = checksum(a + b + struct.pack("!BBH", 0, protocol, len(inside)) + inside)
    inside = inside[:place] + struct.pack("!H", total) + inside[place + 2:]
    head = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(inside), 0, 0x4000, 64, protocol, 0, a, b)
    return head[:10] + struct.pack("!H", checksum(head)) + head[12:] + inside


def add(when, source, target, protocol, inside):
    frame = bytes.fromhex("00005e005301 00005e005302 0800") + ip(source, target, protocol, inside)
    packets.append((when, frame.ljust(60, b"\\0")))


def tcp(when, source, sport, target, dport, flags, data=b""):
    add(when, source, target, 6, struct.pack("!HHIIBBHHH", sport, dport, 1, 1, 5 << 4, flags, 64240, 0, 0) + data)


def ask(when, source, name):
    text = b"".join(bytes([len(x)]) + x.encode() for x in name.split(".")) + b"\\0"
    question = struct.pack("!6H", dice.randrange(65536), 0x0100, 1, 0, 0, 0) + text + struct.pack("!2H", 1, 1)
    add(when, source, NAMES, 17, struct.pack("!4H", 51000, 53, 8 + len(question), 0) + question)


def talk(when, source, target, port, sizes):
    sport = dice.randrange(50000, 60000)
    tcp(when, source, sport, target, port, SYN)
    tcp(when + 0.02, target, port, source, sport, SYNACK)
    tcp(when + 0.03, source, sport, target, port, ACK)
    for i, (out, back) in enumerate(sizes):
        tcp(when + 0.05 + i, source, sport, target, port, PUSH, bytes(out))
        tcp(when + 0.09 + i, target, port, source, sport, PUSH, bytes(back))
    tcp(when + 0.2 + len(sizes), source, sport, target, port, FIN)


# an ordinary hour
for n in range(60):
    person = f"192.168.10.{dice.choice([21, 22, 23, 24])}"
    when = dice.uniform(0, 3500)
    ask(when, person, dice.choice(["www.example.com", "mail.example.org", "news.example.net", "shop.northwind.example"]))
    talk(when + 0.1, person, WEB, 443, [(300, dice.randrange(500, 1300)) for _ in range(dice.randrange(1, 4))])

# 1: one computer tries many ports of the shop server; two of them answer
for n, port in enumerate([21, 22, 23, 25, 53, 80, 110, 135, 139, 143, 443, 445, 993, 1433, 3306, 3389, 5432, 5900, 8080, 8443]):
    when = 900 + n * 0.4
    tcp(when, "192.168.10.66", 40000 + n, SHOP, port, SYN)
    tcp(when + 0.01, SHOP, port, "192.168.10.66", 40000 + n, SYNACK if port in (80, 443) else RST)

# 2: names that nobody would type
for n in range(24):
    ask(1500 + n * 7, "192.168.10.24", hashlib.sha256(bytes([n])).hexdigest()[:40] + ".data.example.net")

# 3: a short message to the same address every five minutes, almost to the second
for n in range(12):
    talk(60 + n * 300 + dice.uniform(-2, 2), "192.168.10.23", FAR, 443, [(120, 80)])

packets.sort(key=lambda p: p[0])
with open("night.pcap", "wb") as file:
    file.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1))
    for when, frame in packets:
        at = 1_800_000_000 + when
        file.write(struct.pack("<4I", int(at), int(at % 1 * 1_000_000), len(frame), len(frame)) + frame)
print(len(packets), "packets in night.pcap")`, [
      ['dice = random.Random(5)', 'The same dice in every run, so that your file is the same as mine.'],
      ['def talk(', 'A whole conversation: greeting, some questions and answers, goodbye.'],
      ['SYNACK if port in (80, 443) else RST', 'Two doors open, the others say no.'],
      ['+ dice.uniform(-2, 2)', 'Programs that want to hide do not come to the second. Two seconds in five minutes are still very regular.'],
    ]) },
    { title: 'Guess before you look', text: 'Run `python make_capture.py`. What would you search for in 644 packets? Write down three questions. If you have Wireshark, open night.pcap, and look at the menu Statistics, Conversations. It answers “who talks to whom, and how much” in one picture.' },
    { title: 'Write the investigation', text: 'Reading takes thirty lines. The three questions take ten lines each, and each has numbers in its first line that you can turn.', code: source('investigate.py', `"""Asks a recording three questions. python investigate.py night.pcap"""
import math
import socket
import struct
import sys
from collections import Counter, defaultdict
from statistics import mean, pstdev


def packets(path):
    data = open(path, "rb").read()
    if data[:4] != b"\\xd4\\xc3\\xb2\\xa1":
        sys.exit("only capture files of the usual kind (little endian, microseconds)")
    at = 24
    while at + 16 <= len(data):
        seconds, micros, kept, _ = struct.unpack_from("<4I", data, at)
        yield seconds + micros / 1e6, data[at + 16:at + 16 + kept]
        at += 16 + kept


def read(path):
    """Two lists: TCP packets as (time, from, port, to, port, flags, bytes) and questions as (time, from, name)."""
    tcp, questions, others = [], [], 0
    for when, frame in packets(path):
        if frame[12:14] != b"\\x08\\x00":
            others += 1
            continue
        head = (frame[14] & 15) * 4
        length = struct.unpack_from("!H", frame, 16)[0]
        source, target = socket.inet_ntoa(frame[26:30]), socket.inet_ntoa(frame[30:34])
        inside = frame[14 + head:14 + length]
        if frame[23] == 6:
            sport, dport = struct.unpack_from("!2H", inside)
            tcp.append((when, source, sport, target, dport, inside[13], len(inside) - (inside[12] >> 4) * 4))
        elif frame[23] == 17 and inside[2:4] == b"\\0\\x35":
            parts, at = [], 20
            while inside[at]:
                parts.append(inside[at + 1:at + 1 + inside[at]].decode("ascii", "replace"))
                at += 1 + inside[at]
            questions.append((when, source, ".".join(parts)))
        else:
            others += 1
    return tcp, questions, others


def scans(tcp, ports=10):
    """One machine that opens conversations with many ports of another."""
    tried, answered = defaultdict(set), defaultdict(set)
    for _, source, sport, target, dport, flags, _ in tcp:
        if flags & 0x12 == 0x02:                          # SYN without ACK: a first knock
            tried[source, target].add(dport)
        elif flags & 0x12 == 0x12:                        # SYN and ACK: the door opens
            answered[target, source].add(sport)
    for (source, target), doors in tried.items():
        if len(doors) >= ports:
            yield f"{source} knocked at {len(doors)} ports of {target}. Open: {sorted(answered[source, target])}"


def entropy(text):
    return -sum(n / len(text) * math.log2(n / len(text)) for n in Counter(text).values())


def odd_names(questions, count=10):
    """Many different long names that look like dice, below one domain."""
    groups = defaultdict(set)
    for _, source, name in questions:
        first, _, rest = name.partition(".")
        if len(first) >= 25 and entropy(first) > 3.2:
            groups[source, rest].add(first)
    for (source, domain), names in groups.items():
        if len(names) >= count:
            yield f"{source} asked for {len(names)} different names below {domain}, such as {min(names)[:16]}..."


def heartbeats(tcp, times=8, spread=0.1):
    """Conversations that begin at nearly equal distances."""
    starts = defaultdict(list)
    for when, source, _, target, dport, flags, _ in tcp:
        if flags & 0x12 == 0x02:
            starts[source, target, dport].append(when)
    for (source, target, port), when in starts.items():
        gaps = [b - a for a, b in zip(when, when[1:])]
        if len(when) >= times and pstdev(gaps) < spread * mean(gaps):
            yield f"{source} calls {target}:{port} every {mean(gaps):.0f} s, {len(when)} times, give or take {pstdev(gaps):.1f} s"


if __name__ == "__main__":
    tcp, questions, others = read(sys.argv[1])
    print(f"{len(tcp)} TCP packets, {len(questions)} questions for names, {others} others")
    for title, lines in (("many ports", scans(tcp)), ("odd names", odd_names(questions)), ("heartbeat", heartbeats(tcp))):
        for line in list(lines) or ["nothing"]:
            print(f"{title:11}{line}")`, [
      ['if flags & 0x12 == 0x02', 'SYN is set and ACK is not: somebody wants to begin a conversation.'],
      ['answered[target, source].add(sport)', 'The answer comes from the port that was tried. An open port says SYN and ACK, a closed one says RST.'],
      ['def entropy(text)', 'How much surprise there is in each sign. Words have little, dice have much.'],
      ['if len(first) >= 25 and entropy(first) > 3.2', 'Long and like dice. Both together, because content networks also use long names.'],
      ['pstdev(gaps) < spread * mean(gaps)', 'The gaps differ by less than a tenth of their average. People are never that punctual.'],
    ]) },
    { title: 'Ask the recording', text: 'Run `python investigate.py night.pcap`.', output: `560 TCP packets, 84 questions for names, 0 others
many ports 192.168.10.66 knocked at 20 ports of 192.168.10.5. Open: [80, 443]
odd names  192.168.10.24 asked for 24 different names below data.example.net, such as 01ba4719c80b6fe9...
heartbeat  192.168.10.23 calls 203.0.113.50:443 every 300 s, 12 times, give or take 1.7 s` },
    { title: 'Read the three answers', text: 'The first: 192.168.10.66 tried twenty ports of the shop server within eight seconds, and found two. It might be an intruder, or the colleague who tests the server on Tuesdays. Ask before you accuse. The second: 192.168.10.24 asks for names that nobody would type, all below one domain. Data can be carried out in names, because questions for names are allowed nearly everywhere. The third: 192.168.10.23 calls the same address every five minutes, for the whole hour. Updates do that, and so does malware that asks for orders.' },
    { title: 'Prove the silence', text: 'The six assertions are about the border. Five hundred visits to one port are no scan. A hundred machines on one port are not found by this rule, although they may be a scan of another kind.', code: source('test_investigate.py', `"""What must be found, and what must stay quiet."""
from investigate import heartbeats, odd_names, scans

knock = lambda when, source, target, port: (when, source, 40000, target, port, 2, 0)
assert list(scans([knock(i, "192.168.10.9", "192.168.10.5", 1000 + i) for i in range(12)]))
assert not list(scans([knock(i, "192.168.10.9", "192.0.2.80", 443) for i in range(500)]))          # many visits, one port
assert not list(scans([knock(i, "192.168.10.9", f"192.0.2.{i}", 443) for i in range(100)]))        # many machines, one port
assert not list(odd_names([(i, "192.168.10.9", f"picture-{i}.example.com") for i in range(50)]))   # many short names
assert list(heartbeats([knock(i * 60, "192.168.10.9", "192.0.2.1", 443) for i in range(10)]))
assert not list(heartbeats([knock(i * i * 20, "192.168.10.9", "192.0.2.1", 443) for i in range(10)]))
print("six expectations hold")`), output: `six expectations hold` },
    { title: 'Turn a finding into a next step', text: 'For each of the three, write down what you would look at next: the owner of the machine, the program that opened the conversation, the time it began. The network shows that something is odd. The reason lies on the computer.' },
  ],
  explanation: [
    'None of the three questions needs to read the contents. Who, whom, when, how often and how much are enough. That is why encryption does not blind this kind of watching.',
    'All three describe a pattern that comes with the purpose. A scan has to try many doors. Data in names needs many different names. A program that waits for orders has to ask again and again.',
    'Each number in the rules is a compromise. With a lower limit for the scan you catch slower ones, and also the printer software that looks for printers. The question is never whether a rule is right, but how many false alarms you can answer in a day.',
  ],
  tests: [test('Run the investigation', 'One line for each question, with the addresses .66, .24 and .23.'), test('Run test_investigate.py', 'Six expectations hold.'), test('Change the heartbeat in make_capture.py from 2 to 120 seconds of spread', 'It is no longer found. Now you know the price of the limit.'), test('Remove the three blocks with numbers from make_capture.py', 'Three times “nothing”.')],
  result: 'An investigation of a recording that you can repeat, with three rules whose limits you know because you moved them.',
  real: ['Tools such as Zeek and Suricata do this all day, for many protocols, and write records instead of keeping every packet.', 'Real recordings are too large to be read at once. They are filtered while they are read.', 'Encrypted questions for names hide the names from the network. Then the name server or the computer has to report them.', 'The three patterns have entries in MITRE ATT&CK: `T1046` for looking for services, `T1071.004` for DNS as a channel, `T1071.001` for web protocols as a channel.'],
  checked: 'Written and run with Python 3.12 on Windows. The recording is always the same, and the outputs are copied. The changes in the tests were tried as well. The file was not opened with Wireshark, which is not installed here. The names of the three techniques were looked up at MITRE.',
  improvements: ['Find a scan of one port on many machines.', 'Measure how many bytes each computer sent out, and compare it with the day before.', 'Read recordings in the other byte order, and the newer format pcapng.', 'Mark addresses that are allowed to scan, and keep that list short.'],
  report: ['Where the recording comes from, and its fingerprint', 'Period, number of packets, and what could not be read', 'Each finding with addresses, times and count', 'Two explanations for each, one of them harmless', 'What to look at next, and on which machine', 'The limits of the rules'],
  references: [cite('pcapFile', 'The format of the file.'), cite('tcp', 'The flags, and how a conversation begins.'), cite('nistIds', 'Signatures, anomalies and false alarms.'), cite('attack', 'A catalogue of the ways in which attackers work.')],
} satisfies SecurityProject
