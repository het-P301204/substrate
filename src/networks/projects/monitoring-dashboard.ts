import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'monitoring-dashboard',
  objective: 'Measure three services on your own computer, let the program learn what is normal, and raise an alarm that means something. The result is a page that you can open in a browser.',
  prerequisites: [need('Watching a network', '/learn/network-monitoring'), need('Bandwidth, latency and loss', '/learn/bandwidth-and-latency'), need('HTTP and the web', '/learn/http-and-the-web'), need('Project: a web server without a framework', '/networks/projects/local-web-server')],
  setup: ['Python 3, and nothing else.', 'Two files in one folder, `watch.py` and `try_watch.py`.', 'The three services run inside the program and listen on 127.0.0.1 only.'],
  safety: 'Watch services that are yours. Measuring somebody else’s server every second is a nuisance, even if each request is small.',
  requirements: ['Each service gets its own normal value and its own limit, learned from 30 measurements.', 'A single slow answer raises no alarm.', 'A service that stays slow, or silent, raises exactly one alarm within five rounds, and exactly one message when it is over.', 'The page needs no internet, no script and no server.'],
  architecture: {
    label: 'The watcher asks three services in each round, compares with the baseline, and writes events and measurements into one page.',
    nodes: { web: ['web, sometimes slow', 0, 0, 'code'], files: ['files, slow for a while', 1, 0, 'code'], names: ['names, gone for a while', 2, 0, 'code'], watch: ['Watcher, with a baseline', 1, 1, 'logic'], page: ['report.html', 1, 2, 'machines'] },
    links: ['web<>watch', 'files<>watch: one request a round', 'names<>watch', 'watch>page: writes'],
  },
  steps: [
    { title: 'Decide what an alarm is for', text: 'An alarm asks a person to stop what they are doing. So it should ring only if somebody has to act now. Write down for your own home: which three things would you want to be told about at night? Everything else belongs on a page that you read when you like.' },
    { title: 'Write the watcher', text: 'The [[baseline]] is the middle value of the first 30 answers. The limit lies above it by six times the usual distance from the middle, and by at least 25 ms. Why the middle, and not the average? Because one answer of ten seconds would spoil an average, and the middle does not even notice it.', code: source('watch.py', `"""Measures services, learns what is normal, and raises an alarm only when it lasts."""
import html
import http.client
import statistics
import time
from collections import deque


def probe(port, timeout=0.5):
    """Milliseconds until the answer is complete, or None if there was none."""
    begin = time.perf_counter()
    connection = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout)
    try:
        connection.request("GET", "/")
        answer = connection.getresponse()
        answer.read()
        return (time.perf_counter() - begin) * 1000 if answer.status == 200 else None
    except (OSError, http.client.HTTPException):
        return None
    finally:
        connection.close()


class Watched:
    """One service: its history, its baseline and its alarm."""

    def __init__(self, name, port, learn=30, window=5, needed=3):
        self.name, self.port, self.learn = name, port, learn
        self.values, self.recent, self.needed = [], deque(maxlen=window), needed
        self.normal = self.limit = None
        self.alarm, self.events, self.single = False, [], 0     # single: how often one bad value would have rung

    def add(self, number, ms):
        self.values.append(ms)
        if len(self.values) == self.learn:
            self.set_baseline([v for v in self.values if v is not None])
        if self.limit is None:
            return
        bad = ms is None or ms > self.limit
        self.single += bad and not self.alarm
        self.recent.append(bad)
        # The alarm rings when most of the last values are bad, and ends when all of them are good.
        if not self.alarm and sum(self.recent) >= self.needed:
            self.alarm = True
            self.events.append((number, "ALARM", "no answer" if ms is None else f"{ms:.0f} ms, normal is {self.normal:.0f}"))
        elif self.alarm and not any(self.recent) and len(self.recent) == self.recent.maxlen:
            self.alarm = False
            self.events.append((number, "over", f"{ms:.0f} ms"))

    def set_baseline(self, good):
        """The middle value, and the usual distance from it. A few outliers do not move either of them."""
        if not good:
            raise ValueError(f"{self.name} never answered, so there is nothing to learn from")
        self.normal = statistics.median(good)
        spread = statistics.median(abs(v - self.normal) for v in good)
        self.limit = self.normal + max(6 * spread, 25)

    def availability(self):
        return 100 * sum(v is not None for v in self.values) / len(self.values)


def curve(w, width=640, height=110):
    """A small drawing: the band of normal values, the limit, one dot for each measurement."""
    top = max([v for v in w.values if v is not None] + [w.limit]) * 1.1
    x = lambda i: 4 + i * (width - 8) / max(len(w.values) - 1, 1)
    y = lambda v: height - 4 - v / top * (height - 8)
    dots = "".join(f'<circle cx="{x(i):.0f}" cy="{y(v):.0f}" r="2.5"/>' if v is not None
                   else f'<path class="gone" d="M{x(i):.0f} 4V{height - 4}"/>' for i, v in enumerate(w.values))
    return (f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="Times of {html.escape(w.name)}">'
            f'<path class="limit" d="M0 {y(w.limit):.0f}H{width}"/><path class="normal" d="M0 {y(w.normal):.0f}H{width}"/>{dots}</svg>')


STYLE = """body{font:16px/1.5 system-ui;max-width:760px;margin:2rem auto;padding:0 1rem;color:#1d2433}
section{border-top:1px solid #ccd;padding:1rem 0}svg{width:100%}circle{fill:#1d2433}
.limit{stroke:#b3261e;stroke-dasharray:6 4}.normal{stroke:#2a7d4f}.gone{stroke:#b3261e;stroke-width:3}"""


def page(services):
    """One HTML file without scripts, to be opened from the drive."""
    body = ""
    for w in services:
        good = sorted(v for v in w.values if v is not None)
        slow = good[int(len(good) * 0.95)]
        events = "".join(f"<li>round {n}: <strong>{kind}</strong>, {html.escape(text)}</li>" for n, kind, text in w.events)
        body += (f"<section><h2>{html.escape(w.name)}: {'ALARM' if w.alarm else 'well'}</h2>"
                 f"<p>Answered {w.availability():.0f}% of the time. Normal {w.normal:.0f} ms, limit {w.limit:.0f} ms, "
                 f"19 of 20 answers within {slow:.0f} ms.</p>{curve(w)}<ul>{events or '<li>no alarm</li>'}</ul></section>")
    return ('<!doctype html><html lang="en"><meta charset="utf-8"><title>My services</title>'
            f"<style>{STYLE}</style><h1>My services</h1>"
            f"<p>Green: the normal value. Red, dashed: the limit. Red, upright: no answer.</p>{body}</html>")`, [
      ['time.perf_counter()', 'A clock made for measuring. The ordinary clock can be set back while you look at it.'],
      ['return None', 'No answer is not the same as zero milliseconds. It has a value of its own.'],
      ['deque(maxlen=window)', 'Only the last five results are remembered. Older ones fall out by themselves.'],
      ['self.single += bad and not self.alarm', 'For comparison: so often would a simple alarm have rung, one that starts at every bad value.'],
      ['if not self.alarm and sum(self.recent) >= self.needed', 'Three of five. Once it rings, it does not ring again until it is over.'],
      ['spread = statistics.median(abs(v - self.normal)', 'How far a normal answer usually lies from the middle. A restless service gets a wider limit.'],
      ['19 of 20 answers within', 'What nearly everybody experiences. An average would hide the slow ones.'],
      ['html.escape(w.name)', 'Text that goes into a page is always made harmless first, even here.'],
    ]) },
    { title: 'Write the services and their troubles', text: 'Each service waits a little before it answers, as a real one does. `web` has a slow moment now and then, and that is normal. `files` becomes slow in round 45. `names` is switched off in round 50.', code: source('try_watch.py', `import random, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from watch import Watched, page, probe

random.seed(7)
delay = {"web": 0.02, "files": 0.04, "names": 0.01}         # seconds, before anything goes wrong

def service(name, port=0):
    class Answer(BaseHTTPRequestHandler):
        def do_GET(self):
            wait = delay[name] * random.uniform(0.8, 1.2)
            if name == "web" and random.random() < 0.08:
                wait += 0.12                                # now and then a slow answer. This is normal.
            time.sleep(wait)
            self.send_response(200)
            self.send_header("Content-Length", "3")
            self.end_headers()
            self.wfile.write(b"ok\\n")
        def log_message(self, *_):
            pass
    server = ThreadingHTTPServer(("127.0.0.1", port), Answer)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

servers = {name: service(name) for name in delay}
watched = [Watched(name, s.server_port) for name, s in servers.items()]
for number in range(1, 91):
    if number == 45: delay["files"] = 0.12                  # a full drive
    if number == 60: delay["files"] = 0.04
    if number == 50: servers["names"].shutdown(), servers["names"].server_close()
    if number == 65: servers["names"] = service("names", watched[2].port)
    for w in watched:
        w.add(number, probe(w.port))
    time.sleep(0.02)

print("service  answers  normal  limit  alarms  single bad values")
for w in watched:
    alarms = [n for n, kind, _ in w.events if kind == "ALARM"]
    print(f"{w.name:8}{w.availability():7.0f}%{w.normal:6.0f} ms{w.limit:4.0f} ms  {alarms!s:8}{w.single:8}")
for w in watched:
    for number, kind, text in w.events:
        print(f"  round {number}: {w.name} {kind}, {text}")
Path("report.html").write_text(page(watched), encoding="utf-8")

web, files, names = watched
assert web.events == [] and web.single > 0, "a slow answer now and then is not an alarm"
assert [k for _, k, _ in files.events] == ["ALARM", "over"] and 47 <= files.events[0][0] <= 49
assert [k for _, k, _ in names.events] == ["ALARM", "over"] and 50 <= names.events[0][0] <= 52
print("all checks passed, see report.html")`, [
      ['if name == "web" and random.random() < 0.08', 'About one answer in twelve is slow. A person who is woken for each of them will soon switch the alarm off.'],
      ['if number == 45: delay["files"] = 0.12', 'The service still answers. Only a measurement of time shows that something is wrong.'],
      ['assert web.events == [] and web.single > 0', 'The requirement as a check: there were slow answers, and there was no alarm.'],
    ]) },
    { title: 'Read the result', text: 'The numbers are measured on a real computer, so yours will differ. The last column shows how often a simple alarm would have rung.', output: `service  answers  normal  limit  alarms  single bad values
web         100%    28 ms  73 ms  []             7
files       100%    45 ms  83 ms  [47]           3
names        83%    12 ms  37 ms  [52]           3
  round 47: files ALARM, 157 ms, normal is 45
  round 64: files over, 60 ms
  round 52: names ALARM, no answer
  round 69: names over, 13 ms
all checks passed, see report.html` },
    { title: 'Open the page', text: 'Open `report.html` in a browser. Each dot is one measurement. The green line is normal, the dashed one is the limit, and a red bar is a round without an answer. Can you see the three stories without reading the text?' },
    { title: 'Judge your alarm', text: 'Each alarm came two rounds after the trouble began. With one measurement a minute, that would be two or three minutes. Is that quick enough? For a shop perhaps not, for a printer certainly. Change `window` and `needed`, and write down what you gain and what you pay.' },
  ],
  explanation: ['“Is 60 ms slow?” has no answer. For one service it is excellent, for another a sign of trouble. Only its own past can tell.', 'Every alarm is a bargain between two mistakes: ringing for nothing, and being late. Asking for three bad values out of five moves the bargain in a useful direction, because accidents rarely come three at a time.', 'Slowness often comes before silence. A watcher that only asks “are you there?” sees the trouble last.'],
  tests: [test('Run `try_watch.py`. It takes about 20 seconds.', 'No alarm for `web`, one for `files` near round 47, one for `names` near round 52, and “all checks passed”.'), test('Set `needed` to 1.', 'Now `web` rings several times for nothing, and the check at the end fails. That is the point.'), test('Let the trouble of `files` begin in round 10, while the watcher is still learning.', 'The baseline is wrong, and the watcher believes that slow is normal. Learn only from days that you know were good.'), test('Start the real program from `local-web-server`, and watch its port instead.', 'One more section on the page, with a baseline of its own.')],
  result: 'A watcher of 90 lines, a page that explains itself, and an alarm that you would not switch off.',
  real: ['Real systems keep measurements for months, in a database made for them, and ask from several places, so that a fault of the watcher itself is not mistaken for one of the service.', 'Normal changes during the day and the week. A good baseline compares a Monday morning with other Monday mornings.', 'Network devices are asked for their counters, by [[snmp|SNMP]] or newer ways. A web request alone does not tell which switch is dropping packets.', 'Somebody must notice when the watcher itself has stopped. Silence is not good news.'],
  checked: 'Run several times with Python 3.12 on Windows 11, with real connections to three small servers on the same computer. The output shown is from one of the runs. With the limits as printed, all checks held in each of the last four runs. The page was written and read as text, and not opened in a browser by us.',
  improvements: ['Keep the measurements in a file, and learn from yesterday instead of from the first 30.', 'Measure how long a name lookup and a TCP handshake take, each on its own.', 'Join alarms that begin together. If everything is silent at once, the cause is probably shared.', 'Write a sentence for each alarm that says what to do first.', 'Let the page load itself anew every minute, and let the program write it in regular steps.'],
  references: [cite('googleSre', 'When a person should be woken, and which few values tell most about a service.'), cite('prometheus', 'How a widely used monitoring system collects values and raises alarms.'), cite('snmp', 'The architecture behind the counters of network devices.')],
} satisfies NetworkProject
