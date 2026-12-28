import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

export default {
  id: 'analyse-a-tcp-connection',
  objective: 'Take the record of one TCP connection in which a packet was lost, and find out from the numbers alone which one it was, how the sender noticed, and what it cost.',
  prerequisites: [need('TCP in depth', '/learn/tcp-in-depth'), need('Drawing: the life of a TCP connection', '/visualizations/tcp-connection'), need('Bandwidth, latency and loss', '/learn/bandwidth-and-latency'), need('Read a recording of packets', '/networks/projects/analyse-a-capture')],
  setup: ['Python 3, and nothing else.', 'An empty folder with two files, `make_connection.py` and `follow_tcp.py`.', 'Paper, for the first look at the numbers.'],
  requirements: ['The record is made by a program, so that you know the truth and can check your analysis against it.', 'The analysis reads only what a sender could see. It does not know that a packet was lost.', 'It gives the round-trip time, the pieces that were sent twice, the time to the last confirmation, and the throughput.', 'You can explain why the lost packet is noticed after 40 ms in one case, and after a second in another.'],
  architecture: {
    label: 'One program imitates sender, network and receiver, and writes down what the sender sees. The other one explains the record.',
    nodes: { a: ['Sender', 0, 0, 'machines'], net: ['Network, 20 ms each way', 1, 0, 'connection'], b: ['Receiver', 2, 0, 'machines'], csv: ['upload.csv', 0, 1, 'logic'], read: ['follow_tcp.py', 1, 1, 'code'] },
    links: ['a<>net', 'net<>b', 'a>csv: what it sees', 'csv>read'],
  },
  steps: [
    { title: 'Make a connection', text: 'Twelve pieces of 1,000 bytes are sent over a line of 20 ms each way. The fifth never arrives. The sender begins with four pieces and may send one more for every new confirmation. That is a much simplified [[congestion-control|congestion control]].', code: source('make_connection.py', `"""Writes upload.csv: what a sender sees of a made-up upload in which one packet is lost.

One line for each packet: time in ms, direction, flags, sequence number, acknowledgement, length, window.
"""
import csv

DELAY = 20                                    # ms one way, so 40 ms there and back
SIZE, PIECES, LOST = 1000, 12, 5              # twelve pieces, and the fifth never arrives
ME, YOU = 3_100_000_000, 700_000_000          # first numbers of both sides, as if drawn at random
lines = []


def note(time, way, flags, seq, ack, length=0, window=64000):
    lines.append((round(time, 1), way, flags, seq, ack, length, window))


note(0, "out", "SYN", ME, 0)
note(2 * DELAY, "in", "SYN ACK", YOU, ME + 1)
note(2 * DELAY + 0.2, "out", "ACK", ME + 1, YOU + 1)

now, window, sent, same = 2 * DELAY + 0.5, 4, 0, 0      # the sender begins with four pieces at once
arrived, next_piece, answers, repeated = set(), 1, [], False
while True:
    while sent < PIECES and sent - (next_piece - 1) < window:
        sent += 1
        note(now, "out", "PSH ACK", ME + 1 + (sent - 1) * SIZE, YOU + 1, SIZE)
        if sent != LOST:
            answers.append((now + 2 * DELAY, sent))
        now += 0.1
    if not answers and next_piece > PIECES:
        break
    if not answers:                           # silence: only the timer is left
        now += 1000
        note(now, "out", "PSH ACK", ME + 1 + (next_piece - 1) * SIZE, YOU + 1, SIZE)
        answers.append((now + 2 * DELAY, next_piece))
    answers.sort()
    now, piece = answers.pop(0)
    arrived.add(piece)
    first_missing = next(n for n in range(1, PIECES + 2) if n not in arrived)
    note(now, "in", "ACK", YOU + 1, ME + 1 + (first_missing - 1) * SIZE)
    same = same + 1 if first_missing == next_piece else 0
    window = window if same else window + 1   # every new confirmation allows one more
    next_piece = first_missing
    if same == 3 and not repeated:            # the third repeated answer: send the missing piece again
        repeated = True
        window = max(2, window // 2)
        note(now + 0.1, "out", "PSH ACK", ME + 1 + (next_piece - 1) * SIZE, YOU + 1, SIZE)
        answers.append((now + 0.1 + 2 * DELAY, next_piece))
end = ME + 1 + PIECES * SIZE
note(now + 0.2, "out", "FIN ACK", end, YOU + 1)
note(now + 0.2 + 2 * DELAY, "in", "FIN ACK", YOU + 1, end + 1)
note(now + 0.4 + 2 * DELAY, "out", "ACK", end + 1, YOU + 2)

with open("upload.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["ms", "way", "flags", "seq", "ack", "length", "window"])
    writer.writerows(sorted(lines, key=lambda line: line[0]))
print(len(lines), "packets written to upload.csv")`, [
      ['ME, YOU = 3_100_000_000', 'Both sides begin at a number that is hard to guess. The analysis has to subtract it.'],
      ['if sent != LOST', 'The only place where something is lost. Nothing is written about it, because the sender does not notice.'],
      ['if not answers:', 'Nothing more will come by itself. The sender waits for its timer, and sends the missing piece again.'],
      ['now += 1000', 'The standard asks for a waiting time of at least one second.'],
      ['first_missing = next(', 'The receiver always names the first byte it does not have yet, whatever else has arrived.'],
      ['if same == 3 and not repeated', 'Three repeated answers are taken as a sign of a loss. A single one could mean that two packets only changed places.'],
    ]) },
    { title: 'Look before you calculate', text: 'Open `upload.csv` in a text editor. Take 3,100,000,000 away from the sequence numbers in your head: SYN has number 0, the first byte of data number 1, and the second piece begins at 1001. Can you find the line where something happens twice?', code: shell('Run', 'python make_connection.py') },
    { title: 'Write the analysis', text: 'It walks through the record once and remembers three things: which pieces were seen, when each was sent for the first time, and which confirmation came last.', code: source('follow_tcp.py', `"""Finds delay, loss and repetition in one recorded TCP connection."""
import csv
import sys

with open(sys.argv[1], newline="") as file:
    rows = [{k: v if k in ("way", "flags") else float(v) if k == "ms" else int(v) for k, v in row.items()} for row in csv.DictReader(file)]

syn = next(r for r in rows if r["flags"] == "SYN")
reply = next(r for r in rows if r["flags"] == "SYN ACK")
mine = syn["seq"]
print(f"handshake: {reply['ms'] - syn['ms']:.1f} ms from question to answer")

waiting = {}                                  # end of a piece: when it was first sent
again, seen, last_ack, same, delays = set(), set(), None, 0, []
print("    ms  way  what")
for r in rows:
    remark = ""
    if r["way"] == "out":
        end = r["seq"] + r["length"]
        if r["length"]:
            if r["seq"] in seen:
                again.add(end)
                remark = f"SENT AGAIN, {r['ms'] - waiting[end]:.1f} ms after the first time"
            else:
                seen.add(r["seq"])
                waiting[end] = r["ms"]
        text = f"{r['flags']:8} bytes {r['seq'] - mine} to {end - mine - 1}" if r["length"] else f"{r['flags']:8} number {r['seq'] - mine}"
    else:
        ack = r["ack"] - mine
        text = f"{r['flags']:8} next, please: {ack}"
        same = same + 1 if r["ack"] == last_ack and "FIN" not in r["flags"] else 0
        if same:
            remark = f"the same answer again ({same})"
        elif r["ack"] in waiting and r["ack"] not in again:
            delays.append(r["ms"] - waiting[r["ack"]])
        last_ack = r["ack"]
    print(f"{r['ms']:6.1f}  {r['way']:3}  {text:32} {remark}")

data = [r for r in rows if r["way"] == "out" and r["length"]]
new = max(waiting) - min(seen)
took = next(r["ms"] for r in rows if r["way"] == "in" and r["ack"] >= max(waiting)) - data[0]["ms"]
print(f"\\n{len(data)} data packets for {len(seen)} pieces, so {len(again)} sent again ({100 * len(again) / len(data):.0f} %)")
print(f"from sending to confirmation: {min(delays):.1f} to {max(delays):.1f} ms")
print(f"{new} bytes confirmed after {took:.1f} ms: {new * 8 / took:.0f} kbit/s")`, [
      ['reply[\'ms\'] - syn[\'ms\']', 'The handshake is the cleanest measurement of the way: the other side has hardly anything to do.'],
      ['if r["seq"] in seen', 'The same number a second time means the same bytes a second time.'],
      ['same = same + 1 if', 'A confirmation that repeats the last one says: something arrived, and it was not what I am waiting for.'],
      ['r["ack"] not in again', 'If a piece was sent twice, nobody knows which of the two is being confirmed. Such pieces are left out of the measurement.'],
      ['new * 8 / took', 'Bits divided by milliseconds are kilobits per second.'],
    ]) },
    { title: 'Read the story', text: 'Eight answers in the middle say the same thing: next, please, byte 4001. The first is news, and the seven repeats belong to pieces six to twelve. Pieces six and later arrive, and the receiver cannot use them yet.', code: shell('Run', 'python follow_tcp.py upload.csv'), output: `handshake: 40.0 ms from question to answer
    ms  way  what
   0.0  out  SYN      number 0
  40.0  in   SYN ACK  next, please: 1
  40.2  out  ACK      number 1
  40.5  out  PSH ACK  bytes 1 to 1000
  40.6  out  PSH ACK  bytes 1001 to 2000
  40.7  out  PSH ACK  bytes 2001 to 3000
  40.8  out  PSH ACK  bytes 3001 to 4000
  80.5  in   ACK      next, please: 1001
  80.5  out  PSH ACK  bytes 4001 to 5000
  ...
 120.6  in   ACK      next, please: 4001      the same answer again (1)
 120.6  in   ACK      next, please: 4001      the same answer again (2)
 120.7  in   ACK      next, please: 4001      the same answer again (3)
 120.7  in   ACK      next, please: 4001      the same answer again (4)
 120.8  out  PSH ACK  bytes 4001 to 5000      SENT AGAIN, 40.3 ms after the first time
  ...
 160.8  in   ACK      next, please: 12001
 161.0  out  FIN ACK  number 12001
 201.0  in   FIN ACK  next, please: 12002
 201.2  out  ACK      number 12002

13 data packets for 12 pieces, so 1 sent again (8 %)
from sending to confirmation: 40.0 to 79.9 ms
12000 bytes confirmed after 120.3 ms: 798 kbit/s` },
    { title: 'Find the jump', text: 'After the repetition, a single answer confirms everything up to byte 12,000. The receiver had kept the later pieces, and was only waiting to close the gap. That is also why some confirmations took 80 ms: the pieces were there, and nobody could say so.' },
    { title: 'Lose another one', text: 'Change the last number of `SIZE, PIECES, LOST` to 0, then to 12, and compare. With piece 12 there are no later pieces, so no repeated answers, and only the timer helps.', output: `lost: none      12000 bytes confirmed after   80.4 ms: 1194 kbit/s
lost: 5         12000 bytes confirmed after  120.3 ms:  798 kbit/s
lost: 12        12000 bytes confirmed after 1120.3 ms:   86 kbit/s` },
  ],
  explanation: [
    'TCP never says “packet five is missing”. It says again and again how far the unbroken row reaches. From this one number the sender can conclude almost everything.',
    'There are two ways to notice a loss. Repeated answers are quick, one round trip. The timer is slow, because it has to be sure. The standard asks for at least a second. Linux waits at least a fifth of a second. Which one works depends on whether anything follows the lost packet.',
    'That is why short exchanges suffer most. A page of three packets that loses the last one waits for the timer, on the fastest line in the world.',
  ],
  tests: [test('Run both programs unchanged.', 'One piece sent again after 40.3 ms, and 798 kbit/s.'), test('Set `LOST` to 0.', 'Nothing sent again, 1,194 kbit/s.'), test('Set `LOST` to 12.', 'Sent again after about 1,040 ms.'), test('Double `DELAY`.', 'The handshake takes 80 ms, and the whole transfer takes about twice as long, although the line did not become narrower.')],
  result: 'A record whose truth you know, and an analysis that finds it again. The same three questions, what was repeated, how was it noticed, how long did it take, work on any recording.',
  real: ['Real receivers also report which later pieces they have (selective acknowledgement), so the sender can repeat several at once.', 'Real senders use better ways to notice a loss at the end of a conversation, and adapt their timer to the measured delay.', 'A recording made at the receiver tells another story than one made at the sender. The lost packet appears in only one of them.', 'Real congestion control starts more slowly, grows differently and shares the line with others. This sender has the line to itself.'],
  checked: 'Both programs were run with Python 3.12 on Windows 11, with the losses 0, 1, 5, 10, 11 and 12. The outputs are the real ones, shortened where dots stand. The connection is simulated: no packet was sent.',
  improvements: ['Read a capture file instead of a table, with the reader from “Read a recording of packets”.', 'Lose two pieces, 5 and 7. How many round trips does the repair take, and why would selective acknowledgement help?', 'Let two packets change places instead of losing one. Does your analysis raise a false alarm?', 'Draw time against sequence number. A loss is a gap that you can see from the other side of the room.'],
  references: [cite('tcp', 'Sequence numbers, acknowledgements, and what SYN and FIN count.'), cite('tcpCongestion', 'Repeating a packet after three duplicate acknowledgements.'), cite('tcpRto', 'The timer, its minimum of one second, and why repeated packets are not measured.'), cite('sack', 'Telling the sender which later pieces have arrived.')],
} satisfies NetworkProject
