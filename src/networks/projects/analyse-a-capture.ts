import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

const pcap = { title: 'pcap-savefile(5) man page', publisher: 'The Tcpdump Group', url: 'https://www.tcpdump.org/manpages/pcap-savefile.5.html' }

export default {
  id: 'analyse-a-capture',
  objective: 'Read a recording of twelve packets from its first byte, and explain each packet from the frame down to the web request inside.',
  prerequisites: [need('Layers and envelopes', '/learn/osi-and-tcp-ip'), need('How a switch works', '/learn/how-ethernet-switching-works'), need('TCP in depth', '/learn/tcp-in-depth'), need('Drawing: envelopes inside envelopes', '/visualizations/encapsulation')],
  setup: ['Python 3, and nothing else.', 'An empty folder with two files, `write_capture.py` and `read_capture.py`.', 'If you have it: Wireshark, which opens the same file.'],
  safety: 'A recording of a real network shows what other people do. Record only on your own computer, or where you were asked to. This project needs no recording at all: it writes its own, of a network that does not exist.',
  requirements: ['The file has the ordinary format of capture files, so that other programs can open it.', 'The reader names all layers of every packet, and checks the checksums of IP, UDP and TCP.', 'It uses only what is in the packet: no lookup, no guess.', 'You can tell the story of the twelve packets in six sentences.'],
  architecture: {
    label: 'One program writes a capture file of an invented network. Another one reads it, layer by layer.',
    nodes: { write: ['write_capture.py', 0, 0, 'code'], file: ['lesson.pcap', 1, 0, 'logic'], read: ['read_capture.py', 2, 0, 'code'], eth: ['Ethernet', 0, 1, 'connection'], ip: ['IP', 1, 1, 'connection'], tcp: ['TCP, UDP', 2, 1, 'connection'], app: ['DNS, HTTP', 3, 1, 'machines'] },
    links: ['write>file', 'file>read', 'eth>ip', 'ip>tcp', 'tcp>app'],
    frames: [{ name: 'What the reader takes apart', from: [0, 1], to: [3, 1] }],
  },
  steps: [
    { title: 'Write the recording', text: 'A laptop looks for its router, asks for a name, and fetches a page of six bytes. Every byte of it is made here. Read the functions from the inside out: data, then TCP or UDP, then IP, then the frame. That is encapsulation.', code: source('write_capture.py', `"""Writes lesson.pcap: twelve packets of a network that does not exist."""
import socket
import struct

LAPTOP, ROUTER = bytes.fromhex("00005e005310"), bytes.fromhex("00005e005301")
EVERYONE = b"\\xff" * 6
ME, GATE, WEB = (socket.inet_aton(x) for x in ("192.168.1.10", "192.168.1.1", "192.0.2.80"))


def checksum(data):
    total = sum(struct.unpack(f"!{len(data + b'0') // 2}H", data + b"\\0" * (len(data) % 2)))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return ~total & 0xFFFF


def frame(to, sender, kind, inside):
    return (to + sender + struct.pack("!H", kind) + inside).ljust(60, b"\\0")


def arp(operation, sender, sender_ip, target, target_ip):
    return struct.pack("!HHBBH", 1, 0x0800, 6, 4, operation) + sender + sender_ip + target + target_ip


def ip(source, target, protocol, inside):
    head = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(inside), 1, 0x4000, 64, protocol, 0, source, target)
    return head[:10] + struct.pack("!H", checksum(head)) + head[12:] + inside


def with_sum(source, target, protocol, segment, place):
    pseudo = source + target + struct.pack("!BBH", 0, protocol, len(segment))
    return segment[:place] + struct.pack("!H", checksum(pseudo + segment)) + segment[place + 2:]


def udp(source, target, sport, dport, data):
    segment = struct.pack("!4H", sport, dport, 8 + len(data), 0) + data
    return ip(source, target, 17, with_sum(source, target, 17, segment, 6))


def tcp(source, target, sport, dport, seq, ack, flags, data=b""):
    segment = struct.pack("!HHIIBBHHH", sport, dport, seq, ack, 5 << 4, flags, 64240, 0, 0) + data
    return ip(source, target, 6, with_sum(source, target, 6, segment, 16))


NAME = b"\\3www\\7example\\3com\\0"
question = struct.pack("!6H", 0x1234, 0x0100, 1, 0, 0, 0) + NAME + b"\\0\\1\\0\\1"
answer = struct.pack("!6H", 0x1234, 0x8180, 1, 1, 0, 0) + NAME + b"\\0\\1\\0\\1" + b"\\xc0\\x0c\\0\\1\\0\\1\\0\\0\\0\\x3c\\0\\4" + WEB
get = b"GET / HTTP/1.1\\r\\nHost: www.example.com\\r\\n\\r\\n"
page = b"HTTP/1.1 200 OK\\r\\nContent-Type: text/plain\\r\\nContent-Length: 6\\r\\n\\r\\nHello\\n"
SYN, ACK, PUSH, FIN = 2, 16, 24, 17
a, b, up, down = 1000, 9000, len(get), len(page)

out = lambda inside: frame(ROUTER, LAPTOP, 0x0800, inside)
back = lambda inside: frame(LAPTOP, ROUTER, 0x0800, inside)
packets = [
    (0, frame(EVERYONE, LAPTOP, 0x0806, arp(1, LAPTOP, ME, bytes(6), GATE))),
    (1, frame(LAPTOP, ROUTER, 0x0806, arp(2, ROUTER, GATE, LAPTOP, ME))),
    (1, out(udp(ME, GATE, 51000, 53, question))),
    (19, back(udp(GATE, ME, 53, 51000, answer))),
    (20, out(tcp(ME, WEB, 52000, 80, a, 0, SYN))),
    (50, back(tcp(WEB, ME, 80, 52000, b, a + 1, SYN | ACK))),
    (50, out(tcp(ME, WEB, 52000, 80, a + 1, b + 1, ACK))),
    (51, out(tcp(ME, WEB, 52000, 80, a + 1, b + 1, PUSH, get))),
    (84, back(tcp(WEB, ME, 80, 52000, b + 1, a + 1 + up, PUSH, page))),
    (85, out(tcp(ME, WEB, 52000, 80, a + 1 + up, b + 1 + down, FIN))),
    (115, back(tcp(WEB, ME, 80, 52000, b + 1 + down, a + 2 + up, FIN))),
    (115, out(tcp(ME, WEB, 52000, 80, a + 2 + up, b + 2 + down, ACK))),
]
with open("lesson.pcap", "wb") as file:
    file.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1))
    for ms, data in packets:
        file.write(struct.pack("<4I", 1_800_000_000, ms * 1000, len(data), len(data)) + data)
print(f"lesson.pcap: {len(packets)} packets")`, [
      ['def checksum(data)', 'The sum used by IP, TCP and UDP: all 16-bit numbers added, with the overflow added back in, and then turned round.'],
      ['.ljust(60, b"\\0")', 'An Ethernet frame has at least 60 bytes, not counting its own checksum. Short ones are filled up with zeros.'],
      ['head = struct.pack("!BBHHHBBH4s4s"', 'The 20 bytes of an IPv4 header. 0x45 means version 4 and a length of five words.'],
      ['pseudo = source + target', 'TCP and UDP include the IP addresses in their sum, although these belong to the layer below. So a packet at the wrong door is noticed.'],
      ['SYN, ACK, PUSH, FIN = 2, 16, 24, 17', 'Flags are single bits. 24 is PSH and ACK together, 17 is FIN and ACK.'],
      ['b"\\xc0\\x0c', 'In the DNS answer, two bytes that say: the name at position 12.'],
      ['struct.pack("<IHHiIII", 0xA1B2C3D4', 'The head of a capture file. The number at the front says which format this is, and in which order the bytes stand.'],
      ['struct.pack("<4I", 1_800_000_000', 'Before each packet: its time, how many bytes were kept, and how many there were.'],
    ]) },
    { title: 'Read it', text: 'The reader does the same in the other direction. Each layer says what comes next: the type field in the frame, the protocol number in the IP header, the port in TCP or UDP.', code: source('read_capture.py', `"""Explains a small capture file, layer by layer. python read_capture.py lesson.pcap [NUMBER]"""
import socket
import struct
import sys

FLAGS = [(2, "SYN"), (16, "ACK"), (8, "PSH"), (1, "FIN"), (4, "RST")]


def mac(raw):
    return raw.hex(":")


def adds_up(data):
    total = sum(struct.unpack(f"!{(len(data) + 1) // 2}H", data + b"\\0" * (len(data) % 2)))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return total == 0xFFFF                    # with its checksum included, a sound message gives all ones


def packets(path):
    data = open(path, "rb").read()
    if data[:4] == b"\\xd4\\xc3\\xb2\\xa1":
        order = "<"
    elif data[:4] == b"\\xa1\\xb2\\xc3\\xd4":
        order = ">"
    else:
        sys.exit("not a capture file of the kind this program knows")
    if struct.unpack_from(order + "I", data, 20)[0] & 0xFFFF != 1:
        sys.exit("only recordings of Ethernet")
    at, first = 24, None
    while at + 16 <= len(data):
        seconds, micros, kept, _ = struct.unpack_from(order + "4I", data, at)
        now = seconds * 1000 + micros / 1000
        first = now if first is None else first
        yield now - first, data[at + 16:at + 16 + kept]
        at += 16 + kept


def explain(frame):
    """Returns one line for the list, and all layers with their meaning."""
    to, sender, kind = frame[:6], frame[6:12], struct.unpack_from("!H", frame, 12)[0]
    layers = [("Ethernet", f"from {mac(sender)} to {mac(to)}, type 0x{kind:04x}, {len(frame)} bytes")]
    if kind == 0x0806:
        operation = struct.unpack_from("!H", frame, 20)[0]
        asker, wanted = socket.inet_ntoa(frame[28:32]), socket.inet_ntoa(frame[38:42])
        text = f"who has {wanted}? tell {asker}" if operation == 1 else f"{asker} is at {mac(frame[22:28])}"
        return "ARP  " + text, layers + [("ARP", text)]
    if kind != 0x0800:
        return f"type 0x{kind:04x}, not explained here", layers
    head = 14 + (frame[14] & 15) * 4          # the length of the IP header is counted in words
    size, ttl, protocol = struct.unpack_from("!H", frame, 16)[0], frame[22], frame[23]
    source, target = socket.inet_ntoa(frame[26:30]), socket.inet_ntoa(frame[30:34])
    packet, segment = frame[14:14 + size], frame[head:14 + size]
    layers.append(("IP", f"from {source} to {target}, time to live {ttl}, {size} bytes, checksum {'fine' if adds_up(frame[14:head]) else 'WRONG'}"))
    if protocol not in (6, 17):
        return f"IP   {source} > {target}, protocol {protocol}", layers
    pseudo = packet[12:20] + struct.pack("!BBH", 0, protocol, len(segment))
    sound = "fine" if adds_up(pseudo + segment) else "WRONG"
    sport, dport = struct.unpack_from("!HH", segment)
    if protocol == 17:
        name, data, note = "UDP", segment[8:], ""
    else:
        seq, ack, offset, flags, window = struct.unpack_from("!IIBBH", segment, 4)
        name, data = "TCP", segment[(offset >> 4) * 4:]
        note = f" {'+'.join(word for bit, word in FLAGS if flags & bit)} seq {seq} ack {ack}"
    layers.append((name, f"port {sport} to {dport}{note}, {len(data)} bytes inside, checksum {sound}"))
    if data and 53 in (sport, dport):
        layers.append(("DNS", f"{'answer' if data[2] & 128 else 'question'} number 0x{data[:2].hex()}"))
    elif data and 80 in (sport, dport):
        layers.append(("HTTP", data.split(b"\\r\\n")[0].decode("ascii", "replace")))
    last = f" | {layers[-1][0]}: {layers[-1][1]}" if layers[-1][0] in ("DNS", "HTTP") else ""
    return f"{name}  {source}:{sport} > {target}:{dport}{note}{last}", layers


wanted = int(sys.argv[2]) if len(sys.argv) > 2 else None
for number, (ms, frame) in enumerate(packets(sys.argv[1]), 1):
    line, layers = explain(frame)
    if wanted is None:
        print(f"{number:2} {ms:6.1f} ms  {line}")
    elif wanted == number:
        for depth, (layer, text) in enumerate(layers):
            print("  " * depth + f"{layer}: {text}")`, [
      ['if data[:4] == b"\\xd4\\xc3\\xb2\\xa1"', 'The same number, written in either order. This is how a file tells which kind of computer wrote it.'],
      ['& 0xFFFF != 1', '1 stands for Ethernet. A recording of Wi-Fi may use another number, and would need another reader.'],
      ['head = 14 + (frame[14] & 15) * 4', 'The frame header has 14 bytes. The IP header says itself how long it is.'],
      ['packet, segment = frame[14:14 + size]', 'Cut by the length that IP gives. What follows is only filling.'],
      ['(offset >> 4) * 4', 'The TCP header, too, says how long it is.'],
      ['if data and 53 in (sport, dport)', 'A guess from the port. It is right here, and a port is a habit and not a proof.'],
    ]) },
    { title: 'Look at the list', text: 'One line for each packet. The numbers after `seq` and `ack` are explained by one rule: they count bytes, and SYN and FIN count as one byte each.', code: shell('Run', 'python write_capture.py\npython read_capture.py lesson.pcap'), output: ` 1    0.0 ms  ARP  who has 192.168.1.1? tell 192.168.1.10
 2    1.0 ms  ARP  192.168.1.1 is at 00:00:5e:00:53:01
 3    1.0 ms  UDP  192.168.1.10:51000 > 192.168.1.1:53 | DNS: question number 0x1234
 4   19.0 ms  UDP  192.168.1.1:53 > 192.168.1.10:51000 | DNS: answer number 0x1234
 5   20.0 ms  TCP  192.168.1.10:52000 > 192.0.2.80:80 SYN seq 1000 ack 0
 6   50.0 ms  TCP  192.0.2.80:80 > 192.168.1.10:52000 SYN+ACK seq 9000 ack 1001
 7   50.0 ms  TCP  192.168.1.10:52000 > 192.0.2.80:80 ACK seq 1001 ack 9001
 8   51.0 ms  TCP  192.168.1.10:52000 > 192.0.2.80:80 ACK+PSH seq 1001 ack 9001 | HTTP: GET / HTTP/1.1
 9   84.0 ms  TCP  192.0.2.80:80 > 192.168.1.10:52000 ACK+PSH seq 9001 ack 1042 | HTTP: HTTP/1.1 200 OK
10   85.0 ms  TCP  192.168.1.10:52000 > 192.0.2.80:80 ACK+FIN seq 1042 ack 9071
11  115.0 ms  TCP  192.0.2.80:80 > 192.168.1.10:52000 ACK+FIN seq 9071 ack 1043
12  115.0 ms  TCP  192.168.1.10:52000 > 192.0.2.80:80 ACK seq 1043 ack 9072` },
    { title: 'Open one packet', text: 'With a number at the end, the reader shows all layers. Notice the MAC address in packet 8: the frame goes to the router, while the IP packet goes to the web server.', code: shell('Packet 8', 'python read_capture.py lesson.pcap 8'), output: `Ethernet: from 00:00:5e:00:53:10 to 00:00:5e:00:53:01, type 0x0800, 95 bytes
  IP: from 192.168.1.10 to 192.0.2.80, time to live 64, 81 bytes, checksum fine
    TCP: port 52000 to 80 ACK+PSH seq 1001 ack 9001, 41 bytes inside, checksum fine
      HTTP: GET / HTTP/1.1` },
    { title: 'Answer from the list', text: 'How long does the way to the server take, there and back? Which part of the 115 ms was spent on the name? How many bytes did the server send? Where would you see that the server needed time to think? Write the answers down before you read on.' },
    { title: 'Check yourself', text: 'There and back takes 30 ms: packets 5 and 6. The name took 18 ms, packets 3 and 4. The server sent 70 bytes, because the number goes from 9001 to 9071. Between 8 and 9 lie 33 ms, so 3 ms more than the way needs: that was the server.' },
  ],
  explanation: [
    'Each layer answers one question and hands on the rest. The frame names the next neighbour, IP names the final destination, TCP names the program and the position, and only then comes what the person wanted.',
    'Because each header says what follows and how long it is, a program can take a packet apart without knowing what it is for. That is why one tool can show thousands of protocols.',
    'Time is information, too. The gap between question and answer contains the way and the work of the other side. The handshake contains almost only the way, so the difference between the two is the work.',
  ],
  tests: [test('Read `lesson.pcap`.', 'Twelve lines, the first two with ARP.'), test('Change one letter in the text of the web request inside the file, and read packet 8.', 'The checksum of TCP is `WRONG`. That of IP is still fine, because it covers only the IP header.'), test('Give the reader a file that is no recording.', 'It says so and stops.'), test('Open `lesson.pcap` in Wireshark, if you have it.', 'The same twelve packets, with the same numbers. Wireshark shows sequence numbers from 0 by default.')],
  result: 'A capture file of your own making and a reader of about 80 lines that explains it. A large tool shows more, but it does not do anything else.',
  real: ['Real recordings hold thousands of packets from many conversations at once. Filters come first, reading second.', 'Most web traffic is encrypted. You would still see addresses, ports, sizes and times, and no request.', 'On the computer that sends, many checksums look wrong in a recording, because the network card fills them in later.', 'Newer tools write a richer format called pcapng by default.'],
  checked: 'Both programs were run with Python 3.12 on Windows 11, and the outputs are the real ones. A copy with one changed letter was reported as wrong, and a text file was refused. The file was not opened in Wireshark here.',
  improvements: ['Lose packet 9 and add what would follow: another request after a pause.', 'Let the reader explain the DNS answer completely, with the code of the project “Ask a name server by hand”.', 'Add IPv6. The type is 0x86dd, and the header is always 40 bytes long.', 'Add a filter: only packets with a certain port.'],
  references: [{ ...pcap, supports: 'The head of a capture file, its number, and the record before each packet.' }, cite('ipv4', 'The header and its checksum.'), cite('tcp', 'The header, the flags, and the addresses that go into the checksum.'), cite('udp', 'The header and the pseudo header.'), cite('arp', 'The fields of a question and an answer.')],
} satisfies NetworkProject
