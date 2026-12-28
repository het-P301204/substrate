import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

const mqtt311 = { title: 'MQTT Version 3.1.1', publisher: 'OASIS', url: 'https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html' }

export default {
  id: 'mqtt-system',
  objective: 'Build a broker, two sensors and a listener that speak a small but correct part of MQTT, and follow a temperature from one program to another that does not know it exists.',
  prerequisites: [need('Topic: MQTT', '/explore/iot/mqtt'), need('Send messages with MQTT', '/lab/iot/mqtt-messaging'), need('Networks for small devices', '/learn/iot-networks'), need('TCP in depth', '/learn/tcp-in-depth')],
  setup: ['Python 3, and nothing else.', 'An empty folder with three files: `mqtt_small.py`, `broker.py` and `house.py`.', 'Two terminals. If a real broker already runs on your computer, stop it, or change port 1883 in both programs.'],
  safety: 'The broker accepts everybody and encrypts nothing. That is why it listens on 127.0.0.1, where only this computer reaches it. Do not change that.',
  requirements: ['The packets follow version 3.1.1 of the standard: connect, subscribe, publish at quality level 0, ping, disconnect.', 'Sensors and listener know the broker, and not each other.', 'The last value of each topic is kept for those who come later.', 'Wildcards work: `+` for one level, `#` for all that follow.', 'A client that sends nonsense or disappears does not disturb the others.'],
  architecture: {
    label: 'Two sensors publish to topics at the broker. The listener has subscribed to a pattern and gets both.',
    nodes: { s1: ['Kitchen sensor', 0, 0, 'machines'], s2: ['Garden sensor', 0, 1, 'machines'], br: ['Broker, 127.0.0.1:1883', 1, 0, 'connection'], kept: ['Last values', 1, 1, 'logic'], li: ['Listener', 2, 0, 'code'] },
    links: ['s1>br: home/kitchen/temperature', 's2>br', 'br<>kept', 'br>li: home/+/temperature'],
  },
  steps: [
    { title: 'Know the packet', text: 'Every MQTT packet begins with one byte for kind and flags. Then comes the length of the rest, in one to four bytes: seven bits of each carry the number, and the eighth says whether another one follows. A temperature on a short topic makes a packet of 30 bytes in all.', output: `30 1c | 00 17 | home/garden/temperature | 3.5
kind  length    topic, with its        the message: whatever
      of rest   length in front        is left of the packet` },
    { title: 'Write the packets', text: 'This file knows the bytes and nothing about sockets or threads. That makes it easy to test.', code: source('mqtt_small.py', `"""A small part of MQTT 3.1.1: the packets for connecting, subscribing and publishing at quality level 0."""
import struct

CONNECT, CONNACK, PUBLISH, SUBSCRIBE, SUBACK, PINGREQ, PINGRESP, DISCONNECT = 1, 2, 3, 8, 9, 12, 13, 14


def packet(kind, body=b"", flags=0):
    size, length = len(body), b""
    while True:                               # the length in groups of seven bits, the lowest first
        size, digit = size >> 7, size & 127
        length += bytes([digit | (128 if size else 0)])
        if not size:
            return bytes([kind << 4 | flags]) + length + body


def text(words):
    raw = words.encode()
    return struct.pack("!H", len(raw)) + raw


def take_text(body, at):
    size = struct.unpack_from("!H", body, at)[0]
    raw = body[at + 2:at + 2 + size]
    if len(raw) != size:
        raise ValueError("the text is shorter than announced")
    return raw.decode(), at + 2 + size


def exactly(pipe, count):
    data = pipe.read(count)
    if len(data) != count:
        raise ConnectionError("the other side has gone")
    return data


def receive(pipe):
    """One whole packet: kind, flags, body. TCP delivers bytes, so the borders are found here."""
    first, size = exactly(pipe, 1)[0], 0
    for place in range(4):
        digit = exactly(pipe, 1)[0]
        size |= (digit & 127) << 7 * place
        if digit < 128:
            break
    else:
        raise ValueError("this length is not allowed")
    if size > 65536:
        raise ValueError("too large for this small broker")
    return first >> 4, first & 15, exactly(pipe, size)


def connect(name):
    return packet(CONNECT, text("MQTT") + bytes([4, 2]) + struct.pack("!H", 60) + text(name))


def publish(topic, message, keep=False):
    return packet(PUBLISH, text(topic) + message.encode(), 1 if keep else 0)


def subscribe(number, pattern):
    return packet(SUBSCRIBE, struct.pack("!H", number) + text(pattern) + b"\\0", 2)


def fits(pattern, topic):
    """+ stands for one level, # for all that follow."""
    want, have = pattern.split("/"), topic.split("/")
    for i, level in enumerate(want):
        if level == "#":
            return True
        if i >= len(have) or level not in ("+", have[i]):
            return False
    return len(want) == len(have)`, [
      ['digit | (128 if size else 0)', '321 becomes the two bytes c1 02: 65 with the sign “more follows”, then 2 times 128.'],
      ['def receive(pipe)', 'TCP is a stream. Two packets may arrive in one piece, or one packet in three. Only the length says where it ends.'],
      ['if size > 65536', 'The standard allows 256 MB. A small broker sets its own limit, before it reserves memory.'],
      ['text("MQTT") + bytes([4, 2])', 'The name of the protocol, level 4 for version 3.1.1, and a flag that asks for a fresh start.'],
      ['+ b"\\0", 2)', 'The wanted quality level is 0. The flags of a subscribe packet have to be 2, by the standard.'],
      ['def fits(pattern, topic)', 'Compares level by level. `#` also fits the level above it, so `a/#` fits `a`.'],
    ]) },
    { title: 'Write the broker', text: 'It keeps two dictionaries: who wishes to hear what, and the last value of each topic that asked to be kept. For each message it goes through all wishes.', code: source('broker.py', `"""A broker for this computer only: it passes messages on, and remembers the last value where asked to."""
import socket
import struct
import threading

from mqtt_small import (CONNACK, CONNECT, DISCONNECT, PINGREQ, PINGRESP, PUBLISH, SUBACK, SUBSCRIBE,
                        fits, packet, publish, receive, take_text)


class Broker:
    def __init__(self, port=1883):
        self.listener = socket.create_server(("127.0.0.1", port))
        self.port = self.listener.getsockname()[1]
        self.lock = threading.RLock()
        self.wishes, self.kept = {}, {}       # connection: its patterns. topic: last value

    def run(self):
        while True:
            sock, _ = self.listener.accept()
            threading.Thread(target=self.serve, args=(sock,), daemon=True).start()

    def send(self, sock, data):
        try:
            sock.sendall(data)
        except OSError:
            self.wishes.pop(sock, None)       # it has gone. The others must not suffer

    def spread(self, topic, message, keep):
        with self.lock:
            if keep:
                self.kept[topic] = message
            for sock, patterns in list(self.wishes.items()):
                if any(fits(p, topic) for p in patterns):
                    self.send(sock, publish(topic, message))

    def serve(self, sock):
        sock.settimeout(90)                   # one and a half times the 60 s that the client promised
        name = "?"
        try:
            with sock, sock.makefile("rb") as pipe:
                kind, _, body = receive(pipe)
                if kind != CONNECT or body[:7] != b"\\0\\4MQTT\\4":
                    return                    # the first packet has to say what we speak
                name, _ = take_text(body, 10)
                sock.sendall(packet(CONNACK, b"\\0\\0"))
                print("+", name)
                while True:
                    kind, flags, body = receive(pipe)
                    if kind == PUBLISH and flags & 6 == 0:
                        topic, at = take_text(body, 0)
                        self.spread(topic, body[at:].decode(), bool(flags & 1))
                    elif kind == SUBSCRIBE:
                        pattern, _ = take_text(body, 2)
                        with self.lock:
                            self.wishes.setdefault(sock, []).append(pattern)
                            self.send(sock, packet(SUBACK, body[:2] + b"\\0"))
                            for topic, message in self.kept.items():
                                if fits(pattern, topic):
                                    self.send(sock, publish(topic, message, True))
                    elif kind == PINGREQ:
                        self.send(sock, packet(PINGRESP))
                    elif kind == DISCONNECT:
                        return
                    else:
                        raise ValueError(f"packet kind {kind} is not supported here")
        except (OSError, ValueError, IndexError, struct.error) as fault:
            print("!", name, fault)
        finally:
            with self.lock:
                self.wishes.pop(sock, None)
            print("-", name)


if __name__ == "__main__":
    print("broker on 127.0.0.1, port 1883. Stop with Ctrl+C.")
    Broker().run()`, [
      ['self.lock = threading.RLock()', 'Several threads use both dictionaries. Without a lock, one could change them while another reads.'],
      ['self.wishes.pop(sock, None)', 'A listener that has disappeared is forgotten, and the loop goes on to the next.'],
      ['if any(fits(p, topic) for p in patterns)', 'Somebody with two fitting patterns gets the message once.'],
      ['if kind != CONNECT', 'The first packet has to introduce itself. A web browser that comes by mistake is sent away here.'],
      ['if kind == PUBLISH and flags & 6 == 0', 'Quality level 0 only. The other levels need a number and an answer.'],
      ['self.send(sock, publish(topic, message, True))', 'Kept values come with a flag, so that the listener can tell old from new.'],
    ]) },
    { title: 'Write sensors and listener', text: 'The kitchen sensor finishes before anybody listens. The garden sensor sends while the listener is there.', code: source('house.py', `"""Two sensors and one listener. Start broker.py first."""
import random
import socket
import threading
import time

from mqtt_small import CONNACK, DISCONNECT, PUBLISH, SUBACK, connect, packet, publish, receive, subscribe, take_text


def join(name):
    sock = socket.create_connection(("127.0.0.1", 1883), timeout=5)
    pipe = sock.makefile("rb")
    sock.sendall(connect(name))
    kind, _, body = receive(pipe)
    if kind != CONNACK or body[1]:
        raise ConnectionError("the broker refuses")
    return sock, pipe


def sensor(room, start):
    sock, _ = join(f"sensor-{room}")
    chance = random.Random(room)              # the same "weather" on every run
    with sock:
        for _ in range(3):
            start += chance.choice((-0.5, 0, 0.5))
            sock.sendall(publish(f"home/{room}/temperature", f"{start:.1f}", keep=True))
            time.sleep(0.3)
        sock.sendall(packet(DISCONNECT))


def listener(seconds):
    sock, pipe = join("listener")
    with sock:
        sock.sendall(subscribe(1, "home/+/temperature"))
        sock.settimeout(seconds)
        try:
            while True:
                kind, flags, body = receive(pipe)
                if kind == SUBACK:
                    print("subscribed to home/+/temperature")
                elif kind == PUBLISH:
                    topic, at = take_text(body, 0)
                    print(f"{topic:26} {body[at:].decode()}{'  (kept from before)' if flags & 1 else ''}")
        except TimeoutError:
            print("nothing new for", seconds, "s")
        sock.sendall(packet(DISCONNECT))


kitchen = threading.Thread(target=sensor, args=("kitchen", 21))
kitchen.start()
kitchen.join()                                # it has finished before anyone listens
threading.Timer(0.3, sensor, ("garden", 4)).start()
listener(1)`, [
      ['if kind != CONNACK or body[1]', 'The second byte says whether the broker accepts. 0 is yes.'],
      ['chance = random.Random(room)', 'Invented temperatures, the same in every run.'],
      ['keep=True', 'Please remember this value for those who come later.'],
      ['subscribe(1, "home/+/temperature")', 'One wish for all rooms, including those that will be added next year.'],
      ['except TimeoutError', 'The listener has waited long enough and says goodbye.'],
    ]) },
    { title: 'Run it', text: 'Start the broker first, then the house. Run the house a second time: now the broker remembers the garden as well.', code: shell('Two terminals', 'python broker.py\npython house.py'), output: `subscribed to home/+/temperature
home/kitchen/temperature   20.5  (kept from before)
home/garden/temperature    3.5
home/garden/temperature    3.0
home/garden/temperature    3.0
nothing new for 1 s` },
    { title: 'Look at what was lost', text: 'The kitchen sent three values, and the listener saw one. That is right: only the last one is kept. A message without the wish to be kept, sent when nobody listens, is gone. MQTT passes messages on. It is not a database.' },
  ],
  explanation: [
    'The sensor does not know who listens, and the listener does not know who measures. Both know a name, the topic. That is why a new display needs no change to any sensor.',
    'The price is a box in the middle. If the [[broker]] stops, all are silent, although each of them works.',
    'Quality level 0 means: sent once, and nobody checks. TCP still repeats lost packets while the connection stands. What gets lost are messages at the moment when a connection breaks. Levels 1 and 2 exist for that.',
  ],
  tests: [test('Run `house.py` with the broker running.', 'The kept value of the kitchen first, then three of the garden.'), test('Run it without the broker.', 'The sensors and the listener fail to connect, and say so.'), test('Open `http://127.0.0.1:1883/` in a browser.', 'The browser shows an error. The broker goes on working.'), test('Check `fits("a/#", "a")`, `fits("a/+", "a")` and `fits("a/+/c", "a/b/c")`.', 'True, False, True.'), test('Start two listeners at the same time.', 'Both get every value.')],
  result: 'A working message system of about 200 lines, whose packets you can name byte by byte.',
  real: ['Real brokers ask who is there, use TLS, and decide for each client which topics it may read and write.', 'They support quality levels 1 and 2, remember clients that were away, and announce a last message for a device that disappeared.', 'Version 5 of MQTT adds reasons for errors, expiry times and more. This project uses 3.1.1, because it is shorter.', 'A real sensor sleeps between two values, and has to decide whether to keep its connection or open it anew each time.'],
  checked: 'All three programs were run with Python 3.12 on Windows 11, over 127.0.0.1. The output is the real one. The broker was also sent a web request, and served the next client normally. It was not tested with the client of another maker, and the listener’s ping was not used.',
  improvements: ['Add names and passwords. The connect packet has flags and fields for them. Without TLS they travel as plain text, so what are they worth?', 'Add quality level 1: a number in the packet, an answer called `PUBACK`, and a repetition if it does not come.', 'Let the broker announce “offline” when a sensor disappears without a goodbye.', 'Connect an ESP32 to a real broker in a network of your own, and compare its packets with yours.'],
  references: [{ ...mqtt311, supports: 'The packets, the length field, the flags, wildcards and kept messages of this version.' }, cite('mqtt5', 'The present version, and what it adds.'), cite('mosquitto', 'What a real broker lets you configure, from passwords to TLS.')],
} satisfies NetworkProject
