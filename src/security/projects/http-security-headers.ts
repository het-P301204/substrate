import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'http-security-headers',
  objective: 'Run a small web server on your own computer, and write a program that reads its answer and says which protective headers are missing, and what that means.',
  prerequisites: [need('HTTP and the web', '/learn/http-and-the-web'), need('Building software that holds', '/learn/secure-development'), need('Lab: send HTTP requests', '/lab/internet/http-requests'), need('Table: flaws of applications', '/security/tables#application-flaws')],
  setup: ['Python 3, and nothing else.', 'An empty folder with three files: `server.py`, `check_headers.py` and `test_check.py`.', 'Two terminal windows: one for the server, one for the questions.'],
  safety: 'The server listens on 127.0.0.1 only, so no other machine can reach it. Point the program at your own pages. One request to a website is an ordinary visit, but a judgement about other people’s sites belongs to those who asked for it.',
  requirements: ['The server has a careless and a careful side.', 'The program judges contents, too: a rule that allows everything is no rule.', 'Each complaint says in one sentence what could happen.', 'What cannot be judged is called a note, not a fault.'],
  architecture: {
    label: 'Everything happens on one computer. The browser obeys the notes that the server puts on the envelope.',
    nodes: { server: ['server.py on 127.0.0.1:8080', 0, 0, 'machines'], check: ['check_headers.py', 1, 0, 'code'], report: ['Report', 2, 0, 'logic'], browser: ['Browser', 0, 1, 'connection'] },
    links: ['server>check: headers', 'check>report', 'server>browser: page and headers'],
    frames: [{ name: 'Your computer', from: [0, 0], to: [2, 1] }],
  },
  steps: [
    { title: 'A server with two characters', text: 'Without a word it behaves like many small servers: it sends the page and nothing else. With the word `careful` it adds four lines of advice for the browser, and stricter flags for the cookie.', code: source('server.py', `"""A small website, only for this computer. python server.py [careful]"""
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

CAREFUL = "careful" in sys.argv[1:]
PAGE = b"<!doctype html><title>Bakery</title><h1>Fresh bread</h1><p>Open from seven.</p>"
CAREFUL_HEADERS = {
    "Content-Security-Policy": "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "geolocation=(), camera=(), microphone=()",
}


class Site(BaseHTTPRequestHandler):
    if CAREFUL:
        server_version, sys_version = "webserver", ""

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(PAGE)))
        if CAREFUL:
            for name, value in CAREFUL_HEADERS.items():
                self.send_header(name, value)
            self.send_header("Set-Cookie", "visit=example; HttpOnly; SameSite=Lax; Path=/")
        else:
            self.send_header("Set-Cookie", "visit=example")
        self.end_headers()
        self.wfile.write(PAGE)

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    print("http://127.0.0.1:8080,", "with protective headers" if CAREFUL else "without protective headers", "(stop with Ctrl+C)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8080), Site).serve_forever()`, [
      ['"Content-Security-Policy"', 'Scripts, pictures and styles only from this site. No old plug-ins, and nobody may show this page in a frame.'],
      ['"X-Content-Type-Options"', 'The browser believes the Content-Type, and does not guess.'],
      ['server_version, sys_version', 'Without this, the answer tells the name and version of the program. The standard library puts it there by itself.'],
      ['("127.0.0.1", 8080)', 'The address of the computer itself. “0.0.0.0” would open the server to the whole network.'],
    ]) },
    { title: 'A program that reads the notes', text: 'It makes one request, looks at the headers, and gives each a verdict. The policy for contents is taken apart, because a policy can be there and still allow everything.', code: source('check_headers.py', `"""Says which protective headers an answer lacks. python check_headers.py [http://127.0.0.1:8080]"""
import http.client
import re
import sys
from urllib.parse import urlsplit


def directives(policy):
    parts = [x.split() for x in policy.split(";") if x.strip()]
    return {p[0].lower(): p[1:] for p in parts}


DISCREET = {"no-referrer", "same-origin", "origin", "strict-origin", "origin-when-cross-origin", "strict-origin-when-cross-origin"}
ANYWHERE = {"*", "http:", "https:", "data:"}                  # each of these lets half the internet in


def open_to_all(scripts):
    """True if a rule for scripts lets strangers in, although it exists."""
    marked = any(x.startswith(("'nonce-", "'sha256-", "'sha384-", "'sha512-")) for x in scripts)
    if marked and "'strict-dynamic'" in scripts:
        return False                                           # browsers then ignore the list of places
    return bool(ANYWHERE & set(scripts)) or ("'unsafe-inline'" in scripts and not marked)


def judge(headers, https):
    """headers: list of (name, value). Returns a list of (verdict, name, reason)."""
    get = lambda name: next((v for n, v in headers if n.lower() == name), None)
    out = []
    say = lambda good, name, yes, no: out.append(("ok" if good else "MISSING", name, yes if good else no))

    csp = directives(get("content-security-policy") or "")
    scripts = csp.get("script-src", csp.get("default-src"))
    if scripts is None:
        say(False, "Content-Security-Policy", "", "a script that slips into the page would run")
    elif open_to_all(scripts):
        out.append(("WEAK", "Content-Security-Policy", "there is one, but it allows scripts from anywhere or inside the page"))
    else:
        say(True, "Content-Security-Policy", "scripts only from named places", "")
    if "frame-ancestors" in csp:                               # where both exist, browsers follow this one
        framed = not ANYWHERE & set(csp["frame-ancestors"])
    else:
        framed = (get("x-frame-options") or "").upper() in ("DENY", "SAMEORIGIN")
    say(framed, "frame-ancestors", "strange pages cannot show this one in a frame", "a strange page could show this one in a frame and catch clicks")
    say((get("x-content-type-options") or "").lower() == "nosniff", "X-Content-Type-Options", "the browser believes the type", "the browser may guess what a file is")
    referrer = [x.strip().lower() for x in (get("referrer-policy") or "").split(",")][-1]
    say(referrer in DISCREET, "Referrer-Policy", "strangers learn little about where you came from", "not set, or it tells strangers the whole address")
    say(get("permissions-policy") is not None, "Permissions-Policy", "camera, microphone and place are settled", "camera, microphone and place are not settled")

    age = re.search(r"max-age=(\\d+)", get("strict-transport-security") or "")
    if not https:
        out.append(("note", "Strict-Transport-Security", "counts only over HTTPS, so it cannot be judged here"))
    else:
        say(bool(age) and int(age[1]) >= 15_552_000, "Strict-Transport-Security", "browsers stay with HTTPS", "missing, or for less than 180 days")
    if re.search(r"\\d", get("server") or ""):
        out.append(("note", "Server", f"tells its version: {get('server')}"))
    for name, value in headers:
        if name.lower() == "set-cookie":
            flags = {x.strip().lower() for x in value.split(";")[1:]}
            lacking = [f for f in ("HttpOnly", "Secure") if f.lower() not in flags and (https or f != "Secure")]
            if not flags & {"samesite=lax", "samesite=strict"}:
                lacking.append("SameSite=Lax or Strict")
            say(not lacking, f"cookie {value.split('=')[0]}", "flags are set", "without " + ", ".join(lacking))
    return out


def fetch(address):
    url = urlsplit(address)
    kind = http.client.HTTPSConnection if url.scheme == "https" else http.client.HTTPConnection
    line = kind(url.hostname, url.port, timeout=5)
    line.request("GET", url.path or "/")
    answer = line.getresponse()
    answer.read()
    line.close()
    return answer.status, answer.getheaders(), url.scheme == "https"


if __name__ == "__main__":
    address = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080"
    status, headers, https = fetch(address)
    print(f"{address} answers with {status}")
    report = judge(headers, https)
    for verdict, name, reason in report:
        print(f"{verdict:8}{name:27}{reason}")
    print(sum(v in ("MISSING", "WEAK") for v, _, _ in report), "things to repair")`, [
      ['scripts = csp.get("script-src", csp.get("default-src"))', 'If there is no rule for scripts, the general one counts. If there is none of these either, scripts are free.'],
      ['ANYWHERE = {', 'A star, or a bare “https:”, names no place at all. Such a rule exists, and lets in scripts from nearly anywhere.'],
      ['("\'unsafe-inline\'" in scripts and not marked)', 'Allows scripts written into the page itself. That is just what an attacker would try to put there. With a nonce or a hash in the rule, browsers ignore this word.'],
      ['if "frame-ancestors" in csp:', 'The newer rule replaces the older header X-Frame-Options. If it is there, only it counts.'],
      ['if not https:', 'A browser ignores this header on an unencrypted connection. On the practice server it cannot be judged.'],
      ['("HttpOnly", "Secure")', 'HttpOnly hides the cookie from scripts. Secure keeps it to encrypted connections.'],
      ['"samesite=lax", "samesite=strict"', 'Keeps the cookie from travelling along with requests that other sites started. The value None switches this off, so the word alone is not enough.'],
    ]) },
    { title: 'Ask the careless server', text: 'Start `python server.py` in one window and `python check_headers.py` in the other.', output: `http://127.0.0.1:8080 answers with 200
MISSING Content-Security-Policy    a script that slips into the page would run
MISSING frame-ancestors            a strange page could show this one in a frame and catch clicks
MISSING X-Content-Type-Options     the browser may guess what a file is
MISSING Referrer-Policy            not set, or it tells strangers the whole address
MISSING Permissions-Policy         camera, microphone and place are not settled
note    Strict-Transport-Security  counts only over HTTPS, so it cannot be judged here
note    Server                     tells its version: BaseHTTP/0.6 Python/3.12.10
MISSING cookie visit               without HttpOnly, SameSite=Lax or Strict
6 things to repair` },
    { title: 'Ask the careful one', text: 'Stop the server with Ctrl+C, start it with `python server.py careful`, and ask again.', output: `http://127.0.0.1:8080 answers with 200
ok      Content-Security-Policy    scripts only from named places
ok      frame-ancestors            strange pages cannot show this one in a frame
ok      X-Content-Type-Options     the browser believes the type
ok      Referrer-Policy            strangers learn little about where you came from
ok      Permissions-Policy         camera, microphone and place are settled
note    Strict-Transport-Security  counts only over HTTPS, so it cannot be judged here
ok      cookie visit               flags are set
0 things to repair` },
    { title: 'Prove the judge', text: 'Fourteen invented answers with a known verdict. In nine of them the header is there and is still wrong or weak. A checker that only looks whether a header exists would praise all nine.', code: source('test_check.py', `"""Fourteen invented answers with the verdict they deserve."""
from check_headers import judge

CASES = [  # header, value, https, the line that must appear
    ("Content-Security-Policy", "default-src 'self'", False, ("ok", "Content-Security-Policy")),
    ("Content-Security-Policy", "script-src * 'unsafe-inline'", False, ("WEAK", "Content-Security-Policy")),
    ("Content-Security-Policy", "img-src 'self'", False, ("MISSING", "Content-Security-Policy")),
    ("Content-Security-Policy", "script-src https:", False, ("WEAK", "Content-Security-Policy")),
    ("Content-Security-Policy", "script-src * 'nonce-abc'", False, ("WEAK", "Content-Security-Policy")),
    ("Content-Security-Policy", "script-src 'self' 'nonce-abc' 'unsafe-inline'", False, ("ok", "Content-Security-Policy")),
    ("Content-Security-Policy", "script-src 'strict-dynamic' 'nonce-abc' https:", False, ("ok", "Content-Security-Policy")),
    ("Content-Security-Policy", "frame-ancestors https:", False, ("MISSING", "frame-ancestors")),
    ("Content-Security-Policy", "frame-ancestors 'self'", False, ("ok", "frame-ancestors")),
    ("X-Frame-Options", "DENY", False, ("ok", "frame-ancestors")),
    ("Referrer-Policy", "no-referrer-when-downgrade", False, ("MISSING", "Referrer-Policy")),
    ("Strict-Transport-Security", "max-age=300", True, ("MISSING", "Strict-Transport-Security")),
    ("Set-Cookie", "id=1; HttpOnly; SameSite=Lax", True, ("MISSING", "cookie id")),
    ("Set-Cookie", "id=1; HttpOnly; SameSite=None", False, ("MISSING", "cookie id")),
]
for name, value, https, expected in CASES:
    found = [(v, n) for v, n, _ in judge([(name, value)], https)]
    assert expected in found, (name, value, found)
print(len(CASES), "cases judged as expected")`), output: `14 cases judged as expected` },
    { title: 'Look at it in the browser', text: 'Open http://127.0.0.1:8080, press the key `F12`, choose the network view, reload, and click the first line. The same headers stand there. Now add `<script>alert(1)</script>` to the page in server.py, and start the careful server: the browser refuses the script, and says why in its console.' },
  ],
  explanation: [
    'A security header is a request from the server to the browser: please forbid this page something. The browser does the work. A program that is not a browser can ignore all of it, so headers protect the visitor, not the server.',
    'They are a second line. A page into which nobody can write a script needs no Content-Security-Policy to be safe. The header is there for the day on which somebody made a mistake after all.',
    'Hiding the version of the server is the weakest of these measures. It removes a hint, and no hole. An old version stays old, whether it says so or not.',
  ],
  tests: [test('Ask the server without the word careful', 'Six things to repair, and two notes.'), test('Ask it with the word careful', 'Nothing to repair.'), test('Set `script-src *` in the policy', 'The verdict becomes `WEAK`, although the header is there.'), test('Try to open the server from your phone', 'No answer. It listens to this computer only.')],
  result: 'A checker for your own sites that explains itself, and a server on which you can see what each header does.',
  real: ['A header belongs into the settings of the web server or the framework, so that no page forgets it.', 'A strict policy for contents breaks many existing pages. There is a mode in which the browser only reports what it would forbid. Start with that.', 'X-XSS-Protection is outdated. OWASP advises to switch it off or to leave it out, and this program does not ask for it.'],
  checked: 'Written and run with Python 3.12 on Windows, with both characters of the server. The outputs are copied from those runs. The refusal of a script in the browser was not run. The program has not been tried on a site with HTTPS.',
  improvements: ['Read several addresses from a file, and print one line for each.', 'Check that http:// leads to https://.', 'Use the reporting mode of the policy, and collect the reports in a small program.', 'Add a header of your own choice, after you have read what it does.'],
  report: ['Which address was asked, when, and with whose permission', 'Each header with its value and the verdict', 'For each complaint: what could happen, and the line that repairs it', 'What was left as it is, and why', 'The answer after the repair'],
  references: [cite('owaspHeaders', 'Each header with the advised value, and those that are outdated.'), cite('owaspSession', 'The attributes of a cookie.'), cite('httpSemantics', 'What headers are, in the standard itself.')],
} satisfies SecurityProject
