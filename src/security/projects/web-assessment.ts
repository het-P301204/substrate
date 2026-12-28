import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'web-assessment',
  objective: 'Assess a tiny web shop on your own computer in the order of a professional: scope, look, find, prove, repair, test again, report.',
  prerequisites: [need('Testing with permission', '/learn/security-assessment'), need('When data becomes a command', '/learn/injection-flaws'), need('Nobody asked whose it is', '/learn/broken-access'), need('Lab: assess with permission', '/lab/defence/assessment-steps'), need('The ten most critical risks, 2025', '/learn/owasp-top-ten')],
  setup: ['Python 3, and nothing else.', 'An empty folder with `shop.py` and `assess.py`.', 'A browser, and an evening for each half of the project.'],
  safety: 'The shop is broken on purpose. It listens on 127.0.0.1 only, so nobody else can reach it. Do not change that address, and do not put the program on a server. On somebody else’s website, the same requests are an offence in most countries, unless the owner allowed it in writing.',
  requirements: ['A scope of three sentences is written before the first request.', 'Each flaw is proved with the smallest harmless sign, and not with the greatest possible harm.', 'Each repair changes the cause, and not only the input that you happened to try.', 'After the repair, the flaws are gone and the shop still works.'],
  architecture: {
    label: 'The checks go to both versions of the shop. They differ in four short functions.',
    nodes: { you: ['Browser', 0, 0, 'machines'], assess: ['assess.py', 0, 1, 'code'], weak: ['Shop with five flaws', 1, 0, 'matter'], fixed: ['Repaired shop', 1, 1, 'code'], db: ['Database in memory', 2, 0, 'logic'], files: ['Folder pictures', 2, 1, 'machines'] },
    links: ['you>weak', 'assess>weak', 'assess>fixed', 'weak>db', 'fixed>db', 'weak>files', 'fixed>files'],
    frames: [{ name: 'Your computer, 127.0.0.1', from: [0, 0], to: [2, 1] }],
  },
  steps: [
    { title: 'Write the scope', text: 'What may be tested, by whom, when, and what is out of bounds. For example: “I test the shop on 127.0.0.1, ports 8081 and 8082, today. I change no files outside this folder. I stop when I have a proof.” With a real client this page is signed before anything else happens.' },
    { title: 'Write the shop', text: 'The two versions stand one below the other. Copy it, but read only the class `Weak` for now, and mark the line in each function that makes you uneasy.', code: source('shop.py', `"""A tiny shop with five planted flaws, for this computer only.
python shop.py            with the flaws,  http://127.0.0.1:8081
python shop.py repaired   without them,    http://127.0.0.1:8082"""
import html
import secrets
import sqlite3
import sys
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

HERE = Path(__file__).parent
PICTURES = HERE / "pictures"
USERS = {"visit-anna": "anna", "visit-ben": "ben"}          # invented sessions: cookie value and person


def setup():
    PICTURES.mkdir(exist_ok=True)
    (PICTURES / "bread.txt").write_text("a picture of bread\\n", encoding="utf-8")
    (HERE / "notes.txt").write_text("private note: order flour on Friday\\n", encoding="utf-8")
    db = sqlite3.connect(":memory:", check_same_thread=False)
    db.executescript("""
        CREATE TABLE goods (name TEXT, price REAL, public INTEGER);
        INSERT INTO goods VALUES ('Rye bread', 4.2, 1), ('Rolls', 0.6, 1), ('Secret cake', 30, 0);
        CREATE TABLE orders (id INTEGER, owner TEXT, text TEXT);
        INSERT INTO orders VALUES (1, 'anna', '2 rye breads'), (2, 'ben', '10 rolls for a surprise party');""")
    return db


class Weak:
    """Five flaws, each in one line."""
    def search(self, db, q):
        rows = db.execute(f"SELECT name, price FROM goods WHERE public = 1 AND name LIKE '%{q}%'").fetchall()
        return 200, f"<p>You searched for {q}</p>" + "".join(f"<li>{n}: {p}</li>" for n, p in rows)

    def order(self, db, user, number):
        row = db.execute("SELECT text FROM orders WHERE id = ?", (number,)).fetchone()
        return (200, html.escape(row[0])) if row else (404, "no such order")

    def picture(self, name):
        path = PICTURES / name
        return (200, path.read_text(encoding="utf-8")) if path.is_file() else (404, "no such picture")

    def trouble(self):
        return 500, "<pre>" + html.escape(traceback.format_exc()) + "</pre>"


class Repaired(Weak):
    def search(self, db, q):
        rows = db.execute("SELECT name, price FROM goods WHERE public = 1 AND name LIKE ?", (f"%{q}%",)).fetchall()
        return 200, f"<p>You searched for {html.escape(q)}</p>" + "".join(f"<li>{html.escape(n)}: {p}</li>" for n, p in rows)

    def order(self, db, user, number):
        row = db.execute("SELECT text FROM orders WHERE id = ? AND owner = ?", (number, user)).fetchone()
        return (200, html.escape(row[0])) if row else (404, "no such order")

    def picture(self, name):
        path = (PICTURES / name).resolve()
        inside = path.is_relative_to(PICTURES.resolve())
        return (200, path.read_text(encoding="utf-8")) if inside and path.is_file() else (404, "no such picture")

    def trouble(self):
        number = secrets.token_hex(4)
        print(f"error {number}\\n{traceback.format_exc()}", file=sys.stderr)
        return 500, f"Something went wrong. Please mention number {number}."


def app(rules, db):
    class Shop(BaseHTTPRequestHandler):
        def do_GET(self):
            url = urlsplit(self.path)
            ask = {k: v[0] for k, v in parse_qs(url.query, keep_blank_values=True).items()}
            cookie = (self.headers.get("Cookie") or "").removeprefix("session=")
            user = USERS.get(cookie)
            try:
                if url.path == "/search":
                    status, body = rules.search(db, ask.get("q", ""))
                elif url.path == "/order":
                    status, body = rules.order(db, user, int(ask["id"])) if user else (401, "please sign in")
                elif url.path == "/picture":
                    status, body = rules.picture(ask["name"])
                else:
                    status, body = 200, "<h1>Bakery</h1><a href='/search?q=bread'>Search</a>"
            except Exception:
                status, body = rules.trouble()
            data = body.encode()
            self.send_response(status)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *_):
            pass
    return Shop


def serve(repaired, port):
    return ThreadingHTTPServer(("127.0.0.1", port), app(Repaired() if repaired else Weak(), setup()))


if __name__ == "__main__":
    fixed = "repaired" in sys.argv[1:]
    port = 8082 if fixed else 8081
    print(f"http://127.0.0.1:{port} {'repaired' if fixed else 'with five flaws'} (stop with Ctrl+C)", flush=True)
    serve(fixed, port).serve_forever()`, [
      ["LIKE '%{q}%'\"", 'The search text becomes part of the command. Whoever types it also types the command.'],
      ['f"<p>You searched for {q}</p>"', 'The same mistake towards the browser: text becomes part of the page.'],
      ['WHERE id = ?", (number,)', 'The question mark is right here. Another question is missing: whose order is it?'],
      ['path = PICTURES / name', 'A name such as ../notes.txt leaves the folder.'],
      ['traceback.format_exc()) + "</pre>"', 'Helpful for the author, and for everybody else as well.'],
      ['LIKE ?", (f"%{q}%",)', 'The command stands still, and the text travels beside it. The database never reads it as a command.'],
      ['AND owner = ?', 'The condition belongs into the question to the database. Then nobody can forget the check afterwards.'],
      ['path.is_relative_to(PICTURES.resolve())', 'First work out where the name leads, and only then compare.'],
      ['number = secrets.token_hex(4)', 'The visitor gets a number, the log gets the details. Support can join the two.'],
      ['ThreadingHTTPServer(("127.0.0.1", port)', 'Only this computer. This line is the fence of the whole laboratory.'],
    ]) },
    { title: 'Look round as a visitor', text: 'Start `python shop.py`, and open http://127.0.0.1:8081. Search for bread. Then list all entries: /search with q, /order with id, /picture with name, and a cookie. Four inputs, so four places where somebody can say something unexpected. This list is your plan.' },
    { title: 'Find the first flaw by an accident', text: 'Search for `baker\'s`, an ordinary word with an apostrophe. The shop answers with an error, and the error shows the command. That is two findings at once. The apostrophe ended the text inside the command, so the text is part of the command. And the page tells strangers how the program is built.' },
    { title: 'Prove each one, gently', text: 'A proof shows that a door is open. It does not carry the furniture out. For the search it is enough to see one article that is not public. For the page it is enough that a harmless marker turns bold. For the orders, one line of Ben’s order seen by Anna. For the pictures, one file that you put next to the folder yourself. The program does this for all five, and starts the shop itself.', code: source('assess.py', `"""Five checks for the practice shop, and five checks that it still works. It starts both versions itself, on this computer only."""
import http.client
import threading
from urllib.parse import quote

from shop import serve


def get(port, path, session=None):
    line = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    line.request("GET", path, headers={"Cookie": f"session={session}"} if session else {})
    answer = line.getresponse()
    body = answer.read().decode()
    line.close()
    return answer.status, body


MARK = "<b>marker</b>"
FLAWS = [  # name, why it counts as found, and the request with its sign
    ("Injection", "a condition typed into the search box shows goods that are not public",
     lambda p: "Secret cake" in get(p, "/search?q=" + quote("' OR public = 0 --"))[1]),
    ("Cross-site scripting", "text from the address comes back as part of the page",
     lambda p: MARK in get(p, "/search?q=" + quote(MARK))[1]),
    ("Broken access control", "Anna reads the order of Ben",
     lambda p: "surprise" in get(p, "/order?id=2", "visit-anna")[1]),
    ("Path traversal", "a picture name leads to a file next to the folder",
     lambda p: "private note" in get(p, "/picture?name=" + quote("../notes.txt"))[1]),
    ("Talkative errors", "an error shows the inside of the program",
     lambda p: "Traceback" in get(p, "/order?id=two", "visit-anna")[1]),
]
WORKS = [
    ("search finds bread", lambda p: "Rye bread: 4.2" in get(p, "/search?q=bread")[1]),
    ("a name with an apostrophe is no error", lambda p: get(p, "/search?q=" + quote("baker's"))[0] == 200),
    ("Anna reads her own order", lambda p: "2 rye breads" in get(p, "/order?id=1", "visit-anna")[1]),
    ("a stranger is asked to sign in", lambda p: get(p, "/order?id=1")[0] == 401),
    ("a picture is delivered", lambda p: "picture of bread" in get(p, "/picture?name=bread.txt")[1]),
]


def assess(port, title):
    print(f"--- {title}")
    found = 0
    for name, why, check in FLAWS:
        hit = check(port)
        found += hit
        print(f"{'FOUND ' if hit else 'closed'} {name}{': ' + why if hit else ''}")
    for name, check in WORKS:
        print(f"{'works ' if check(port) else 'BROKEN'} {name}")
    print(f"{found} of {len(FLAWS)} flaws")
    return found


if __name__ == "__main__":
    results = []
    for repaired, title in ((False, "before the repair"), (True, "after the repair")):
        server = serve(repaired, 0)                       # port 0: the system picks a free one
        threading.Thread(target=server.serve_forever, daemon=True).start()
        results.append(assess(server.server_address[1], title))
        server.shutdown()
        server.server_close()
    assert results == [5, 0], results`, [
      ['MARK = "<b>marker</b>"', 'Bold text is proof enough. A script would show nothing more.'],
      ['("a name with an apostrophe is no error"', 'A check for the flaw and for ordinary customers at once: Mrs O’Neill exists.'],
      ['server = serve(repaired, 0)', 'A free port, for this run only.'],
      ['assert results == [5, 0]', 'If a later change brings a flaw back, the program stops here.'],
    ]) },
    { title: 'Run it before and after', text: 'Run `python assess.py`. While the repaired version is asked, one error appears in the terminal with its number: that is the log at work.', output: `--- before the repair
FOUND  Injection: a condition typed into the search box shows goods that are not public
FOUND  Cross-site scripting: text from the address comes back as part of the page
FOUND  Broken access control: Anna reads the order of Ben
FOUND  Path traversal: a picture name leads to a file next to the folder
FOUND  Talkative errors: an error shows the inside of the program
works  search finds bread
BROKEN a name with an apostrophe is no error
works  Anna reads her own order
works  a stranger is asked to sign in
works  a picture is delivered
5 of 5 flaws
--- after the repair
closed Injection
closed Cross-site scripting
closed Broken access control
closed Path traversal
closed Talkative errors
works  search finds bread
works  a name with an apostrophe is no error
works  Anna reads her own order
works  a stranger is asked to sign in
works  a picture is delivered
0 of 5 flaws` },
    { title: 'Now read the repairs', text: 'Read the class `Repaired`. None of the four functions looks for bad characters. Lists of forbidden signs always miss one, and they punish people with unusual names. Each repair takes the cause away: the command stays fixed, text is marked as text, the owner is part of the question, the path is worked out before it is judged.' },
    { title: 'Rate and report', text: 'Order the five by harm. In a real shop, the search comes first, because it can reach the whole database. The orders come second: every customer can read every order by counting upwards. For each finding write: where, what you did, what you saw, what it means, how to repair it, and how you checked the repair. Name the category of the OWASP Top 10:2025 as well: injection for the first two, broken access control for the orders and the pictures, mishandling of exceptional conditions for the error page.' },
  ],
  explanation: [
    'Injection and cross-site scripting are the same mistake in two directions. Data is glued into a text that another program will read as commands. In one case the reader is the database, in the other the browser.',
    'The flaw in the orders cannot be found by looking for strange signs. The request is perfectly formed. Only somebody who knows what the rule should be can see that it is broken, and that is why this kind is so common.',
    'The five checks at the end of the program that begin with “works” are as important as the first five. A shop that answers nothing has no flaws, and no customers.',
  ],
  tests: [test('Run assess.py', '5 of 5 flaws before the repair, 0 of 5 after it.'), test('Look for the word `BROKEN`', 'It appears once, before the repair: an apostrophe is an error. Afterwards everything works.'), test('Take one repair back, such as the owner in the question', 'The program finds it, and stops with an error.'), test('Try to open the shop from your phone', 'No connection. The fence holds.')],
  result: 'An assessment from the first sentence to the retest, a report about five findings, and a program that guards the repairs from now on.',
  real: ['A real application has hundreds of inputs, logins with roles, and flaws that need three steps. The order of work stays the same.', 'Automatic scanners find the first two flaws well, and the third one hardly at all.', 'The shop has no passwords, no HTTPS and no protection against forged requests. A real one needs all of these.', 'For more practice there are applications that are broken on purpose, such as OWASP Juice Shop. Run them on your own computer as well.'],
  checked: 'Written and run with Python 3.12 on Windows, with both versions of the shop. The output is copied, without the error that the repaired version writes into the terminal. The shop was only opened by the program, and not in a browser.',
  improvements: ['Plant a sixth flaw, and give the shop to a friend together with a written permission.', 'Add a form that changes something, and protect it against requests from other sites.', 'Look at the shop through ZAP or Burp Suite, on your own computer, and compare what it finds.', 'Add the protective headers of the project “The notes on the envelope”.'],
  report: ['The permission and the scope, with date and version', 'A summary of five lines for somebody without technical knowledge', 'Each finding: place, steps, proof, harm, category, repair', 'The order in which to repair, with reasons', 'The result of the retest', 'What was not tested'],
  references: [cite('owaspTop10', 'The categories, in the edition of 2025.'), cite('owaspSqli', 'Why commands with places for values are the right repair.'), cite('owaspXss', 'How text is marked as text, depending on where it stands.'), cite('owaspIdor', 'Checking the owner with every request.'), cite('owaspA10', 'Errors that tell too much, and what to do instead.'), cite('nist800115', 'Planning, carrying out and reporting a technical test.')],
} satisfies SecurityProject
