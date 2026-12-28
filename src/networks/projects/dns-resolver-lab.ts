import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

const rfc1035 = { title: 'RFC 1035: Domain names - implementation and specification', publisher: 'RFC Editor', url: 'https://www.rfc-editor.org/rfc/rfc1035' }

export default {
  id: 'dns-resolver-lab',
  objective: 'Build a DNS resolver that knows only the address of the root, finds every other name by asking its way down, and remembers what it was told for as long as it may.',
  prerequisites: [need('How a name is looked up', '/learn/how-dns-works'), need('Ask a name server by hand', '/networks/projects/explore-dns-lookups'), need('Drawing: who knows this name?', '/visualizations/dns-lookup'), need('Look up a name with DNS', '/lab/networking/dns-resolution')],
  setup: ['Python 3, and nothing else.', 'The file `dns_wire.py` from the project “Ask a name server by hand”, copied into a new folder.', 'Two new files beside it, `servers.py` and `resolver.py`.'],
  requirements: ['Three name servers, each responsible for a different part of the tree.', 'The resolver starts with one address and no other knowledge.', 'A second question for the same name needs no message at all, until its time is over.', 'A name that does not exist is remembered as well.', 'The resolver refuses to be sent to a zone that the answering server has no say over.'],
  architecture: {
    label: 'A program asks the resolver. The resolver asks the root, then the server of example, then the server of garden.example.',
    nodes: { you: ['Your question', 0, 1, 'machines'], res: ['Resolver', 1, 1, 'code'], mem: ['Its memory', 1, 2, 'logic'], root: ['Root, 198.51.100.1', 2, 0, 'connection'], tld: ['example, 198.51.100.2', 2, 1, 'connection'], auth: ['garden.example, 198.51.100.3', 2, 2, 'connection'] },
    links: ['you<>res', 'res<>mem', 'res<>root', 'res<>tld', 'res<>auth'],
  },
  steps: [
    { title: 'Draw the tree', text: 'The root knows who looks after `example`. That server knows who looks after `garden.example` and `library.example`. Only the third one knows addresses. No server has the whole list, and that is the point. `example` is a top-level domain that is kept for examples, so none of these names exists outside your computer.' },
    { title: 'Write the servers', text: 'All three run in one program. Each has an invented address, and a small table says which local port plays it. A server answers in one of three ways: with a record it is responsible for, with the name of somebody who knows more, or with “no such name”.', code: source('servers.py', `"""Three name servers on this computer. Their addresses are invented, and WHERE says which local port plays each one."""
import socket
import threading

from dns_wire import message, read

WHERE = {"198.51.100.1": 5301, "198.51.100.2": 5302, "198.51.100.3": 5303}
# For every server: the records it is responsible for, and the zones it has handed to somebody else.
ZONES = {
    "198.51.100.1": ({}, {"example": ("ns.example", "198.51.100.2")}),
    "198.51.100.2": ({}, {"garden.example": ("ns.garden.example", "198.51.100.3"),
                          "library.example": ("ns.garden.example", "198.51.100.3")}),
    "198.51.100.3": ({("www.garden.example", "A"): (60, "192.0.2.10"),
                      ("shop.garden.example", "CNAME"): (300, "www.library.example"),
                      ("www.library.example", "A"): (30, "192.0.2.20")}, {}),
}


def reply(address, data):
    records, children = ZONES[address]
    q = read(data)
    name, kind = q["name"].lower(), q["kind"]
    for type_ in (kind, "CNAME"):
        if (name, type_) in records:
            ttl, text = records[name, type_]
            return message(q["number"], 0x8400, name, kind, [(name, type_, ttl, text)])
    for zone, (server, glue) in children.items():
        if name == zone or name.endswith("." + zone):
            return message(q["number"], 0x8000, name, kind, [], [(zone, "NS", 600, server)], [(server, "A", 600, glue)])
    known = any(owner == name for owner, _ in records)
    return message(q["number"], 0x8400 | (0 if known else 3), name, kind)


def run(address, sock):
    while True:
        try:
            data, who = sock.recvfrom(512)
            sock.sendto(reply(address, data), who)
        except ConnectionResetError:          # Windows reports a client that has gone
            continue


def start():
    for address, port in WHERE.items():
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.bind(("127.0.0.1", port))
        threading.Thread(target=run, args=(address, sock), daemon=True).start()`, [
      ['WHERE = {', 'Real name servers all listen on port 53, at different addresses. Here the addresses are imaginary and the ports real.'],
      ['ZONES = {', 'First the records, then the zones that were handed to others. This handing over is called delegation.'],
      ['for type_ in (kind, "CNAME")', 'If the name is only another name for something else, that is the answer, whatever was asked.'],
      ['[(server, "A", 600, glue)]', 'The address of the server for the next zone. Without it the resolver would have to look up a name inside the zone it is trying to reach.'],
      ['0x8400 | (0 if known else 3)', 'Responsible, and certain that the name does not exist.'],
    ]) },
    { title: 'Write the resolver', text: 'It keeps two kinds of things in the same memory: answers, and who is responsible for which zone. For a new name it begins at the most precise zone it remembers, and only as a last resort at the root.', code: source('resolver.py', `"""A resolver that knows one address, that of the root, and finds the rest by asking."""
import secrets
import socket
import time

from dns_wire import message, read
from servers import WHERE, start

ROOT = "198.51.100.1"


class Resolver:
    def __init__(self, clock=time.monotonic):
        self.clock, self.cache, self.asked = clock, {}, 0

    def keep(self, name, kind, ttl, value):
        self.cache[name, kind] = (self.clock() + ttl, value)

    def remembered(self, name, kind):
        until, value = self.cache.get((name, kind), (0, None))
        return value if until > self.clock() else None

    def ask(self, server, name, kind):
        self.asked += 1
        number = secrets.randbelow(65536)
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.settimeout(1)
            sock.connect(("127.0.0.1", WHERE[server]))      # answers from anybody else are ignored
            for _ in range(2):
                sock.send(message(number, 0, name, kind))
                try:
                    answer = read(sock.recv(512))
                except (TimeoutError, ConnectionError):
                    continue
                if (answer["number"], answer["name"], answer["kind"], answer["reply"]) == (number, name, kind, True):
                    return answer
        raise OSError(f"{server} does not answer")

    def nearest(self, name):
        """The most precise zone whose server we remember."""
        labels = name.split(".")
        for i in range(len(labels)):
            zone = ".".join(labels[i:])
            server = self.remembered(zone, "NS")
            if server:
                return zone, server
        return "", ROOT

    def resolve(self, name, kind="A", depth=0):
        if depth > 8:
            raise OSError("the names point at each other in a circle")
        name = name.lower().rstrip(".")
        value = self.remembered(name, kind)
        if value is not None:
            print(f"  {name}: from memory")
            return value
        alias = self.remembered(name, "CNAME")
        if alias:
            print(f"  {name}: is {alias}, from memory")
            return self.resolve(alias, kind, depth + 1)
        zone, server = self.nearest(name)
        for _ in range(10):
            answer = self.ask(server, name, kind)
            if answer["answers"]:
                _, type_, ttl, text = answer["answers"][0]
                print(f"  {server} ({zone or 'the root'}): {type_} {text}, may be kept {ttl} s")
                if type_ == "CNAME" and kind != "CNAME":
                    self.keep(name, "CNAME", ttl, text)
                    return self.resolve(text, kind, depth + 1)
                self.keep(name, kind, ttl, text)
                return text
            if not answer["authority"]:
                print(f"  {server} ({zone or 'the root'}): {'no such name' if answer['code'] == 3 else 'no such record'}")
                self.keep(name, kind, 30, "")
                return ""
            child, _, ttl, _ = answer["authority"][0]
            inside = ("." + name).endswith("." + child) and child != zone and ("." + child).endswith("." + zone if zone else "")
            if not inside or not answer["additional"]:
                raise OSError(f"{server} sends us somewhere it has no say over")
            glue = answer["additional"][0][3]
            print(f"  {server} ({zone or 'the root'}): ask {glue}, responsible for {child}")
            self.keep(child, "NS", ttl, glue)
            zone, server = child, glue
        raise OSError("sent from one server to the next without end")


if __name__ == "__main__":
    start()
    now = [0]                                 # a clock that we can move by hand
    resolver = Resolver(clock=lambda: now[0])
    for seconds, name in [(0, "www.garden.example"), (1, "www.garden.example"), (2, "shop.garden.example"),
                          (3, "nothing.garden.example"), (70, "www.garden.example"), (700, "www.garden.example")]:
        now[0], before = seconds, resolver.asked
        print(f"after {seconds} s: {name}")
        print("  =", resolver.resolve(name) or "nothing", f"({resolver.asked - before} questions)")`, [
      ['def __init__(self, clock=time.monotonic)', 'The clock can be exchanged. That is how ten minutes pass in a test without waiting.'],
      ['self.cache[name, kind] = ', 'Kept until a certain moment. The server decides how long, by the time to live in each record.'],
      ['sock.connect((', 'Answers from any other sender are ignored.'],
      ['== (number, name, kind, True)', 'An answer counts only if it repeats our number and our question.'],
      ['def nearest(self, name)', 'For `shop.garden.example` it looks for that name first, then `garden.example`, then `example`.'],
      ['return self.resolve(text, kind, depth + 1)', 'The name is another name. The search begins again for the new one.'],
      ['self.keep(name, kind, 30, "")', 'Remembers that there is nothing. Otherwise every misspelt name would cost a full search each time.'],
      ['inside = ("." + name)', 'The server may only send us further down, towards the name we asked for. Anything else is refused.'],
    ]) },
    { title: 'Run it', text: 'Six questions, at times that the program sets itself. Before you read the output, guess how many messages each of them needs.', code: shell('Run', 'python resolver.py'), output: `after 0 s: www.garden.example
  198.51.100.1 (the root): ask 198.51.100.2, responsible for example
  198.51.100.2 (example): ask 198.51.100.3, responsible for garden.example
  198.51.100.3 (garden.example): A 192.0.2.10, may be kept 60 s
  = 192.0.2.10 (3 questions)
after 1 s: www.garden.example
  www.garden.example: from memory
  = 192.0.2.10 (0 questions)
after 2 s: shop.garden.example
  198.51.100.3 (garden.example): CNAME www.library.example, may be kept 300 s
  198.51.100.2 (example): ask 198.51.100.3, responsible for library.example
  198.51.100.3 (library.example): A 192.0.2.20, may be kept 30 s
  = 192.0.2.20 (3 questions)
after 3 s: nothing.garden.example
  198.51.100.3 (garden.example): no such name
  = nothing (1 questions)
after 70 s: www.garden.example
  198.51.100.3 (garden.example): A 192.0.2.10, may be kept 60 s
  = 192.0.2.10 (1 questions)
after 700 s: www.garden.example
  198.51.100.1 (the root): ask 198.51.100.2, responsible for example
  198.51.100.2 (example): ask 198.51.100.3, responsible for garden.example
  198.51.100.3 (garden.example): A 192.0.2.10, may be kept 60 s
  = 192.0.2.10 (3 questions)` },
    { title: 'Read the difference between 70 and 700', text: 'After 70 seconds the address was forgotten, but the resolver still knew whom to ask: one question. After 700 seconds the delegations had run out too, and it began at the root again. The upper part of the tree is asked rarely, because its answers are kept long and everybody needs them.' },
    { title: 'Change something', text: 'Give the shop a new address in `ZONES` while the resolver still remembers the old one. For up to 30 seconds it hands out the wrong address, and nothing is broken. Whoever moves a server lowers the [[ttl]] some time before.' },
  ],
  explanation: [
    'Two kinds of question are at work. You ask the resolver **recursively**: find it for me. The resolver asks the servers **iteratively**: tell me what you know, or who knows more.',
    'Memory is what makes the system bearable. Without it, every page in the world would begin with a question to the root.',
    'A resolver believes strangers, and must therefore limit what each may say. A server for `garden.example` may speak about names below it, and about nothing else.',
  ],
  tests: [test('Ask for `www.garden.example` twice within a minute.', 'Three questions, then none.'), test('Ask for the name in capital letters.', 'The same answer from memory. Names do not depend on the case of letters.'), test('Let `start()` leave out the third server.', 'An error: the server does not answer. The resolver has tried twice.'), test('Let two CNAME records point at each other.', 'The resolver gives up after nine rounds instead of running for ever.'), test('Let the server of `example` answer with a delegation for `test`.', 'The resolver refuses: this server has no say over that zone.')],
  result: 'A resolver of 95 lines that does what the resolver of your provider does, in small, and a picture of where an answer comes from and how long it lives.',
  real: ['The root and the large zones are served by many machines in many places under the same addresses, by [[anycast]].', 'Real zones have several name servers, and a resolver prefers the one that answered fastest.', 'Real resolvers check signatures with DNSSEC, take a random source port for every question, limit how much one client may ask, and refuse strangers.', 'The time for which a missing name may be remembered comes from the zone itself. Here it is fixed at 30 seconds.'],
  checked: 'Run with Python 3.12 on Windows 11, with all three servers on 127.0.0.1. The output is the real one. The names and addresses are invented, and nothing was sent to a real name server.',
  improvements: ['Give the third zone a second server, and let the resolver try it when the first is silent.', 'Give out records with the time that is left, and not with the original one.', 'Turn the resolver into a server of its own on port 5310, and ask it with `ask.py`.', 'Count how many of 1,000 questions reach the root, if names are drawn so that a few are very popular.'],
  references: [cite('dns', 'The tree, zones, delegation, and the search that a resolver performs.'), { ...rfc1035, supports: 'The format of the messages and records.' }, cite('dnsTerms', 'Recursive, iterative, authoritative, glue, and what each word means today.'), cite('unbound', 'What can be set in a real resolver.')],
} satisfies NetworkProject
