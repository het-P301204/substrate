import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'load-balanced-web',
  objective: 'Put three web servers behind one address, share the visitors among them, stop one server while they are visiting, and let it come back.',
  prerequisites: [need('How a website works', '/learn/how-websites-work'), need('HTTP and the web', '/learn/http-and-the-web'), need('Balance the load, in the lab', '/lab/internet/load-balancing'), need('Project: a web server without a framework', '/networks/projects/local-web-server')],
  setup: ['Python 3, and nothing else.', 'Two files in one folder, `balancer.py` and `try_balancer.py`.', 'All servers listen on 127.0.0.1 only, on ports that the system chooses. No other computer can reach them.'],
  requirements: ['90 visits by six visitors at once are answered without an error.', 'While one server is stopped, no visitor sees an error.', 'A stopped server is left out after two failed checks, and used again after two good ones.', 'A request that changes something is never sent twice.', 'If no server is left, the visitor gets a clear answer: 503.'],
  architecture: {
    label: 'Visitors talk to the balancer. It passes requests to three servers, and asks each of them again and again whether it is well.',
    nodes: { visitors: ['Six visitors', 1, 0, 'machines'], balancer: ['Balancer, one address', 1, 1, 'connection'], a: ['Server A, quick', 0, 2, 'code'], b: ['Server B, quick, and stopped once', 1, 2, 'code'], c: ['Server C, slow', 2, 2, 'code'] },
    links: ['visitors<>balancer: HTTP', 'balancer<>a', 'balancer<>b: request, health', 'balancer<>c'],
  },
  steps: [
    { title: 'Decide the rules', text: 'Two rules for sharing are common. **In turn** gives each server the same number of requests. **Least busy** gives the next one to the server with the fewest open requests. Server C needs five times as long as the others. Which rule suits it? Write down your guess.' },
    { title: 'Write the balancer', text: 'It is a web server towards the visitors and a client towards the servers. Such a thing is called a **[[reverse-proxy|reverse proxy]]**. A second thread checks the health of the servers all the time.', code: source('balancer.py', `"""Shares HTTP requests among several servers, and leaves out those that do not answer."""
import http.client
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SAFE = {"GET", "HEAD"}                             # asking twice does no harm


class Backend:
    def __init__(self, port):
        self.port, self.well, self.streak = port, True, 0       # streak: checks in a row that disagree
        self.busy, self.served = 0, 0

    def ask(self, method, path, body=None, headers=None, timeout=2.0):
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=timeout)
        try:
            connection.request(method, path, body, headers or {})
            answer = connection.getresponse()
            return answer.status, answer.getheader("Content-Type", "text/plain"), answer.read()
        finally:
            connection.close()


class Balancer:
    def __init__(self, ports, rule="least busy", every=0.25, needed=2):
        self.backends = [Backend(p) for p in ports]
        self.rule, self.every, self.needed = rule, every, needed
        self.lock, self.turn, self.running, self.log = threading.Lock(), 0, True, []

    def choose(self, tried):
        """The next server that is well and was not tried for this request."""
        with self.lock:
            fit = [b for b in self.backends if b.well and b not in tried]
            if not fit:
                return None
            self.turn += 1
            if self.rule == "least busy":
                least = min(b.busy for b in fit)
                fit = [b for b in fit if b.busy == least]
            backend = fit[self.turn % len(fit)]
            backend.busy += 1
            return backend

    def handle(self, method, path, body, headers):
        tried = []
        while (backend := self.choose(tried)) is not None:
            tried.append(backend)
            try:
                answer = backend.ask(method, path, body, headers)
                backend.served += 1
                return answer
            except (OSError, http.client.HTTPException):
                if method not in SAFE:             # it may have been done already: do not do it twice
                    return 502, "text/plain", b"The server stopped in the middle. Nobody knows how far it got.\\n"
            finally:
                with self.lock:
                    backend.busy -= 1
        return 503, "text/plain", b"No server is available.\\n"

    def check_forever(self):
        """Health checks. A server changes sides only after several results in a row."""
        while self.running:
            for b in self.backends:
                try:
                    ok = b.ask("GET", "/health", timeout=0.5)[0] == 200
                except (OSError, http.client.HTTPException):
                    ok = False
                b.streak = 0 if ok == b.well else b.streak + 1
                if b.streak >= self.needed:
                    b.well, b.streak = ok, 0
                    self.log.append(f"{b.port} is {'back' if ok else 'out'}")
            time.sleep(self.every)

    def serve(self, port=0):
        """Starts the front door on this computer only. Port 0 means: any free one."""
        balancer = self

        class Front(BaseHTTPRequestHandler):
            def pass_on(self):
                length = int(self.headers.get("Content-Length") or 0)
                body = self.rfile.read(length) if length else None
                keep = {"X-Forwarded-For": self.client_address[0], "Host": self.headers.get("Host", "")}
                status, kind, data = balancer.handle(self.command, self.path, body, keep)
                self.send_response(status)
                self.send_header("Content-Type", kind)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(data)
            do_GET = do_HEAD = do_POST = pass_on

            def log_message(self, *_):
                pass

        server = ThreadingHTTPServer(("127.0.0.1", port), Front)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        threading.Thread(target=self.check_forever, daemon=True).start()
        return server`, [
      ['SAFE = {"GET", "HEAD"}', 'Reading twice does no harm. Paying twice does.'],
      ['with self.lock:', 'Many visitors arrive at once, each in a thread of its own. Without the lock, two threads could change a counter at the same moment, and one change would be lost.'],
      ['least = min(b.busy for b in fit)', 'A slow server collects open requests, so it gets fewer new ones. Nobody had to tell the balancer that it is slow.'],
      ['if method not in SAFE:', 'The connection broke. Perhaps the server had already done the work. So the balancer says honestly that it does not know.'],
      ['return 503, "text/plain"', '503 means: the service is not available at the moment. 502 means: the server behind me gave no proper answer.'],
      ['b.streak = 0 if ok == b.well else b.streak + 1', 'One failed check is not a dead server. Two in a row are taken seriously, in both directions.'],
      ['"X-Forwarded-For": self.client_address[0]', 'The servers see only the balancer. This header tells them who really asked. They may believe it only because it comes from their own balancer.'],
    ]) },
    { title: 'Write the visitors and the accident', text: 'The three servers are three lines of behaviour. The rest is a story: a crowd, a stop, a return, and two hard cases.', code: source('try_balancer.py', `import http.client, threading, time
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from balancer import Balancer

def web_server(name, port=0, delay=0.0):
    """A small server that says its name. Server C is slow."""
    class Page(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != "/health":
                time.sleep(delay)
            data = (name if self.path != "/health" else "ok").encode()
            self.send_response(200)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        do_POST = do_GET
        def log_message(self, *_):
            pass
    server = ThreadingHTTPServer(("127.0.0.1", port), Page)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

def stop(server):
    server.shutdown()
    server.server_close()

def visit(port, method="GET"):
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    c.request(method, "/")
    r = c.getresponse()
    text = r.read().decode()
    c.close()
    return (r.status, text if r.status == 200 else "error")

def crowd(port, people=6, visits=15):
    """Several visitors at once, each with a row of requests."""
    seen, lock = [], threading.Lock()
    def one():
        for _ in range(visits):
            x = visit(port)
            with lock:
                seen.append(x)
    threads = [threading.Thread(target=one) for _ in range(people)]
    begin = time.perf_counter()
    [t.start() for t in threads], [t.join() for t in threads]
    names = Counter(text for _, text in seen)
    return dict(sorted(names.items())), time.perf_counter() - begin

for rule in ("in turn", "least busy"):
    servers = [web_server("A", delay=0.01), web_server("B", delay=0.01), web_server("C", delay=0.05)]
    ports = [s.server_port for s in servers]
    balancer = Balancer(ports, rule)
    front = balancer.serve()
    names, seconds = crowd(front.server_port)
    print(f"{rule:11}{names}  {seconds:.2f} s")
    assert "error" not in names and sum(names.values()) == 90
    if rule == "in turn":
        balancer.running = False
        for s in (front, *servers): stop(s)

# Stop B while visitors arrive.
stop(servers[1])
names, _ = crowd(front.server_port)
print("B stopped   ", names, balancer.log)
assert "error" not in names and names.get("B", 0) == 0
while "is out" not in " ".join(balancer.log):
    time.sleep(0.05)

# B comes back on its old port.
servers[1] = web_server("B", ports[1], 0.01)
begin = time.perf_counter()
while not balancer.backends[1].well:
    time.sleep(0.01)
print(f"B is back after {time.perf_counter() - begin:.1f} s:", crowd(front.server_port)[0])
assert balancer.log == [f"{ports[1]} is out", f"{ports[1]} is back"]

# Two more cases: a request that must not be repeated, and nobody left.
stop(servers[0]), stop(servers[1])
answers = {visit(front.server_port, "POST")[0] for _ in range(6)}
stop(servers[2])
time.sleep(1.5)
print("POST with two dead servers:", sorted(answers), " all dead:", visit(front.server_port)[0])
assert 502 in answers and visit(front.server_port)[0] == 503
balancer.running = False
print("all checks passed")`, [
      ['if self.path != "/health":', 'The check has a page of its own. It answers quickly even on the slow server.'],
      ['threads = [threading.Thread(target=one)', 'Six visitors at once. One after the other would never show the difference between the rules.'],
      ['# Stop B while visitors arrive.', 'The server is gone, and the balancer does not know it yet. The next lines show whether anyone notices.'],
      ['servers[1] = web_server("B", ports[1]', 'The same port as before, so the balancer recognises it.'],
      ['answers = {visit(front.server_port, "POST")', 'Now a method that must not be repeated.'],
    ]) },
    { title: 'Read the result', text: 'The numbers of your computer will differ a little, because threads run in a different order each time. On Windows, the program takes about a quarter of a minute: a refused connection is noticed only after about two seconds there.', output: `in turn    {'A': 30, 'B': 30, 'C': 30}  0.54 s
least busy {'A': 38, 'B': 38, 'C': 14}  0.70 s
B stopped    {'A': 65, 'C': 25} ['57594 is out']
B is back after 0.3 s: {'A': 38, 'B': 39, 'C': 13}
POST with two dead servers: [200, 502]  all dead: 503
all checks passed` },
    { title: 'Explain the counts', text: 'In turn, everybody gets 30, and the crowd has to wait for the slow server again and again. With “least busy”, C gets about 13. When B is stopped, no visitor sees an error: a request that finds nobody at B is simply sent to another server. Only later do the health checks take B out of the list.' },
    { title: 'Think about POST', text: 'With two dead servers, some POST requests get 502. Would it not be nicer to try again? If the server died after it booked your ticket and before it answered, a second try would book two. Real shops give each order a number, so that a repeated one is recognised. Then the request is [[idempotent]], and may be repeated. Here the connection was refused, so nothing had been sent, and a second try would have been safe. Our balancer does not tell the two cases apart. nginx does: it holds back a POST only if the request has already been sent.' },
  ],
  explanation: ['One address for the visitors, several machines behind it: this is how nearly every large website grows, and how it is repaired during the day.', 'Two mechanisms work together. The second try hides a failure from the visitor at once. The health check keeps the next thousand visitors from trying at all.', 'The balancer has become the part that must not fail. Real sites have two, and a method by which the second takes over the address of the first.'],
  tests: [test('Run `try_balancer.py`.', 'Six lines, no “error” among the counts, and “all checks passed”.'), test('Set the delay of C to 0.01.', 'Both rules now give nearly the same counts.'), test('Set `SAFE` to `set()`, so that nothing is tried twice.', 'When B stops, some visitors see an error, and the check ends the program. Health checks alone are not enough.'), test('Add `"POST"` to `SAFE`.', 'The 502 is gone. Now write down what this would mean in a shop.')],
  result: 'A working reverse proxy with health checks in 99 lines, and a clear picture of what the visitor notices and what not.',
  real: ['Real balancers keep connections open, pass data on while it arrives, handle TLS, and serve many thousands of visitors at once. Ours opens a new connection for each request and holds the whole answer in memory.', 'Our balancer believes every length that a visitor names, and has no limits for size, time or number of requests. It must not face the internet.', 'If the visitor’s basket is kept in the memory of one server, the next request must go to the same one, or the basket must be stored somewhere else. We avoided the question.', 'A health check that only says “ok” misses much. A good one asks whether the database answers too, and a careless one takes all servers out at once when the database is slow.'],
  checked: 'Run several times with Python 3.12 on Windows 11, with real connections between programs on the same computer. The output shown is from one of the runs. All checks held in every run. It was never put on a network, and not tested with a browser or a load tool.',
  improvements: ['Add weights: a server that gets twice as many requests as the others.', 'Take a server out politely: no new requests, but the open ones may finish. Then stop it. This is how an update works without anybody noticing.', 'Limit the number of requests for each visitor and second, and answer 429 beyond that.', 'Run a second balancer, and let a visitor try it when the first is silent.', 'Write the state of all servers to a page `/status` that only this computer may read.'],
  references: [cite('nginxLb', 'The same two rules in a widely used program, and how it leaves out servers that fail.'), cite('httpSemantics', 'Safe and idempotent methods, and the meaning of 502 and 503.'), cite('awsElb', 'How a provider describes its balancers and their health checks.')],
} satisfies NetworkProject
