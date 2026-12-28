import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'siem-investigation',
  objective: 'Bring three kinds of logs into one form, let four rules look at them, and print the timeline of the one person who needs help.',
  prerequisites: [need('Security operations', '/learn/security-operations'), need('Table: EDR, XDR, SIEM, SOAR and others', '/security/tables#watchers'), need('Lab: investigate an alarm', '/lab/defence/siem-alert'), need('Project: reading a log like a story', '/security/projects/read-security-logs')],
  setup: ['Python 3, and nothing else.', 'An empty folder with `make_logs.py`, `mini_siem.py` and `test_siem.py`.', 'The watch room of this site, for comparison.'],
  safety: 'All events are invented. In a real company, such a collection shows the working day of every person. Who may look at it, and for how long it is kept, has to be settled before the first line is collected.',
  requirements: ['All events have the same fields and the same clock.', 'Each rule is a function of its own, with points and a sentence.', 'One remark is no alarm. Several about the same person are.', 'The timeline shows every event of that person, also those that no rule noticed.'],
  architecture: {
    label: 'Three logs, one form, four rules, one timeline.',
    nodes: { signin: ['Sign-ins, JSON, world time', 0, 0, 'machines'], endpoint: ['Laptops, CSV, office time', 0, 1, 'machines'], fire: ['Firewall, seconds since 1970', 0, 2, 'connection'], form: ['One form: Event', 1, 1, 'code'], rules: ['Four rules with points', 2, 0, 'logic'], time: ['Timeline', 2, 1, 'code'], owner: ['Who owns which address', 1, 2, 'code'] },
    links: ['signin>form', 'endpoint>form', 'fire>form', 'owner>form', 'form>rules', 'form>time', 'rules>time'],
  },
  steps: [
    { title: 'Make three logs that do not fit together', text: 'Each program writes time in its own way: one in world time, one in the time of the office, one in seconds since 1970. This is how it is in reality, too.', code: source('make_logs.py', `"""Writes three small logs of one invented morning, each in its own form and with its own clock."""
import json

signin = [  # world time (UTC)
    ("2026-03-03T07:02:11Z", "anna", "192.168.10.21", "success"),
    ("2026-03-03T07:05:40Z", "ben", "192.168.10.22", "failure"),
    ("2026-03-03T07:05:52Z", "ben", "192.168.10.22", "success"),
    ("2026-03-03T07:31:07Z", "carla", "203.0.113.77", "failure"),
    ("2026-03-03T07:31:31Z", "carla", "203.0.113.77", "failure"),
    ("2026-03-03T07:32:02Z", "carla", "203.0.113.77", "failure"),
    ("2026-03-03T07:32:44Z", "carla", "203.0.113.77", "failure"),
    ("2026-03-03T07:33:15Z", "carla", "203.0.113.77", "success"),
    ("2026-03-03T07:58:20Z", "dora", "192.168.10.24", "success"),
]
endpoint = [  # local time of the office, one hour ahead
    ("03.03.2026 08:03:00", "FIN-LT-03", "anna", "explorer.exe", "excel.exe"),
    ("03.03.2026 08:41:12", "FIN-LT-07", "carla", "explorer.exe", "winword.exe"),
    ("03.03.2026 08:41:39", "FIN-LT-07", "carla", "winword.exe", "powershell.exe"),
    ("03.03.2026 09:01:05", "BAK-PC-02", "dora", "explorer.exe", "chrome.exe"),
]
firewall = [  # seconds since 1970, and bytes sent
    (1772521500, "192.168.10.21", "192.0.2.80", 443, 48_000),
    (1772523900, "192.168.10.27", "203.0.113.90", 443, 1_200),
    (1772525400, "192.168.10.27", "203.0.113.90", 443, 734_003_200),
    (1772525700, "192.168.10.24", "192.0.2.80", 443, 91_000),
]
with open("signin.jsonl", "w", encoding="utf-8", newline="\\n") as f:
    for when, user, address, result in signin:
        f.write(json.dumps({"time": when, "user": user, "address": address, "result": result}) + "\\n")
with open("endpoint.csv", "w", encoding="utf-8", newline="\\n") as f:
    f.write("time,computer,user,parent,program\\n")
    f.writelines(",".join(row) + "\\n" for row in endpoint)
with open("firewall.log", "w", encoding="utf-8", newline="\\n") as f:
    f.writelines(f"{t} ALLOW src={s} dst={d} dport={p} sent={n}\\n" for t, s, d, p, n in firewall)
print(len(signin) + len(endpoint) + len(firewall), "events in three files")`) },
    { title: 'Bring them into one form, and look for patterns', text: 'The first half translates. The second half is the interesting one, and it is short because the first half did its work.', code: source('mini_siem.py', `"""One form for three logs, four rules, one timeline."""
import csv
import io
import json
import re
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

OFFICE = timezone(timedelta(hours=1))                                  # what the clock on the laptops shows
OWNERS = {"192.168.10.21": ("FIN-LT-03", "anna"), "192.168.10.22": ("FIN-LT-04", "ben"),
          "192.168.10.24": ("BAK-PC-02", "dora"), "192.168.10.27": ("FIN-LT-07", "carla")}


@dataclass(frozen=True)
class Event:
    time: datetime
    source: str
    user: str
    host: str
    action: str
    detail: str
    size: int = 0


def from_signin(text):
    for line in text.splitlines():
        x = json.loads(line)
        yield Event(datetime.fromisoformat(x["time"]), "sign-in", x["user"], OWNERS.get(x["address"], (x["address"],))[0], x["result"], x["address"])


def from_endpoint(text):
    for x in csv.DictReader(io.StringIO(text)):
        when = datetime.strptime(x["time"], "%d.%m.%Y %H:%M:%S").replace(tzinfo=OFFICE).astimezone(timezone.utc)
        yield Event(when, "endpoint", x["user"], x["computer"], "started", f"{x['parent']} > {x['program']}")


def from_firewall(text):
    for t, source, target, port, sent in re.findall(r"(\\d+) ALLOW src=(\\S+) dst=(\\S+) dport=(\\d+) sent=(\\d+)", text):
        host, user = OWNERS.get(source, (source, "?"))
        yield Event(datetime.fromtimestamp(int(t), timezone.utc), "firewall", user, host, "sent", f"{int(sent):,} bytes to {target}:{port}", int(sent))


def guessed(events):
    """Three or more failures within ten minutes, and then a success from the same address."""
    failed = defaultdict(list)
    for e in events:
        if e.source != "sign-in":
            continue
        key = (e.user, e.detail)
        if e.action == "failure":
            failed[key].append(e.time)
        elif sum(e.time - t <= timedelta(minutes=10) for t in failed[key]) >= 3:
            yield e, 40, "a password may have been guessed"


def outside(events):
    for e in events:
        if e.source == "sign-in" and e.action == "success" and not e.detail.startswith("192.168."):
            yield e, 20, "sign-in from outside the office"


def office_shell(events):
    for e in events:
        if re.fullmatch(r"(winword|excel|outlook)\\.exe > (powershell|cmd|wscript)\\.exe", e.detail):
            yield e, 40, "an office program started a command line"


def upload(events, limit=200_000_000):
    for e in events:
        if e.size > limit:
            yield e, 30, "an unusual amount was sent out"


RULES = [guessed, outside, office_shell, upload]


def investigate(events, alarm=60):
    """Adds up the points of each person. The same remark counts once, however often it comes."""
    events = sorted(events, key=lambda e: e.time)
    hits = defaultdict(list)
    for rule in RULES:
        for e, points, why in rule(events):
            hits[e.user].append((e, points, why))
    cases = {u: (sum({why: p for _, p, why in found}.values()), found) for u, found in hits.items()}
    return events, {u: c for u, c in cases.items() if c[0] >= alarm}, {u: c for u, c in cases.items() if c[0] < alarm}


if __name__ == "__main__":
    read = lambda name: open(name, encoding="utf-8").read()
    events, alarms, remarks = investigate([*from_signin(read("signin.jsonl")), *from_endpoint(read("endpoint.csv")), *from_firewall(read("firewall.log"))])
    print(f"{len(events)} events, {len(alarms)} alarm, {len(remarks)} remarks below the limit")
    for user, (points, found) in alarms.items():
        print(f"\\nALARM {user}, {points} points")
        why = defaultdict(list)
        for e, _, reason in found:
            why[e].append(reason)
        for e in events:
            if e.user == user:
                print(f"  {e.time:%H:%M:%S} UTC  {e.source:9}{e.host:13}{e.action:8} {e.detail}{'   <- ' + '; '.join(why[e]) if e in why else ''}")`, [
      ['.astimezone(timezone.utc)', 'Everything in world time. A timeline with two clocks tells a wrong story.'],
      ['OWNERS = {', 'A list of who sits at which address. Without it, the firewall knows only numbers.'],
      ['def guessed(events)', 'Failures and then a success, from the same address, for the same person.'],
      ['(powershell|cmd|wscript)', 'A letter has no reason to start a command line. If Word does it, somebody put a program into the letter.'],
      ['cases = {u: (sum(', 'Points are added for each person, and each kind of remark counts once. So the limit of 60 needs at least two different ones.'],
      ['if e.user == user:', 'All events of the person, not only the suspicious ones. The quiet ones fill the gaps.'],
    ]) },
    { title: 'Read the timeline', text: 'Run `python make_logs.py`, then `python mini_siem.py`.', output: `17 events, 1 alarm, 0 remarks below the limit

ALARM carla, 130 points
  07:31:07 UTC  sign-in  203.0.113.77 failure  203.0.113.77
  07:31:31 UTC  sign-in  203.0.113.77 failure  203.0.113.77
  07:32:02 UTC  sign-in  203.0.113.77 failure  203.0.113.77
  07:32:44 UTC  sign-in  203.0.113.77 failure  203.0.113.77
  07:33:15 UTC  sign-in  203.0.113.77 success  203.0.113.77   <- a password may have been guessed; sign-in from outside the office
  07:41:12 UTC  endpoint FIN-LT-07    started  explorer.exe > winword.exe
  07:41:39 UTC  endpoint FIN-LT-07    started  winword.exe > powershell.exe   <- an office program started a command line
  07:45:00 UTC  firewall FIN-LT-07    sent     1,200 bytes to 203.0.113.90:443
  08:10:00 UTC  firewall FIN-LT-07    sent     734,003,200 bytes to 203.0.113.90:443   <- an unusual amount was sent out` },
    { title: 'Tell it in five sentences', text: 'At 07:31 somebody outside tries passwords for Carla, and at 07:33 one fits. Eight minutes later Carla opens a letter on her own laptop, and the letter starts a command line. At 07:45 the laptop calls an address that nobody knows. Twenty-five minutes later it sends 734 million bytes there. What connects the first part with the second is a guess: perhaps the intruder read her mail, and sent her a letter that looked familiar. A timeline shows the order. It does not prove the cause.' },
    { title: 'Prove the quiet days', text: 'Anna works from home: one remark, no alarm, even if she signs in three times. Ben mistypes three times over a whole morning: nothing at all. And the same moment from two logs must be the same moment.', code: source('test_siem.py', `"""A quiet morning must stay quiet, and clocks must agree."""
from mini_siem import from_endpoint, from_firewall, from_signin, investigate

line = '{"time": "2026-03-03T%sZ", "user": "%s", "address": "%s", "result": "%s"}'
quiet = "\\n".join([line % ("07:00:00", "ben", "192.168.10.22", "failure"), line % ("07:00:09", "ben", "192.168.10.22", "success"), line % ("18:30:00", "anna", "198.51.100.8", "success")])
_, alarms, remarks = investigate(from_signin(quiet))
assert not alarms and list(remarks) == ["anna"]            # Anna works from home: a remark, no alarm

travel = "\\n".join(line % (f"{h}:00:00", "anna", "198.51.100.8", "success") for h in (18, 19, 20))
assert not investigate(from_signin(travel))[1]             # three times the same remark is still one remark

late = "\\n".join([line % (f"0{h}:00:00", "ben", "192.168.10.22", "failure") for h in (1, 3, 5)] + [line % ("07:00:00", "ben", "192.168.10.22", "success")])
assert investigate(from_signin(late))[1:] == ({}, {})       # three failures, but hours apart

a = next(from_endpoint("time,computer,user,parent,program\\n03.03.2026 08:41:12,X,carla,a.exe,b.exe\\n")).time
b = next(from_firewall("1772523672 ALLOW src=192.168.10.27 dst=192.0.2.1 dport=443 sent=5")).time
assert a == b, (a, b)                                       # 08:41:12 in the office is second 1772523672
print("quiet days stay quiet, and the clocks agree")`), output: `quiet days stay quiet, and the clocks agree` },
    { title: 'Decide, as you would at eight in the morning', text: 'What do you do first? Take the laptop off the network, end all of Carla’s sessions, and call her by phone, because her mail may be read by somebody else. Leave the laptop switched on, since its memory may still hold traces. Then compare with the incidents in the watch room.' },
  ],
  explanation: [
    'A SIEM is mostly translation. Rules are easy once an event from the firewall and an event from a laptop have the same fields. In real projects this part takes the most time.',
    'Each of the four remarks has harmless explanations. People work from home, and some companies have letters with small programs in them. Together, about one person and within forty minutes, they have hardly any. Joining weak signs is what the collection is for.',
    'The points are invented, like in every such system. What matters is that they can be explained and changed, and that somebody looks at what falls below the limit from time to time.',
  ],
  tests: [test('Run mini_siem.py', '17 events, one alarm for carla with 130 points.'), test('Run test_siem.py', 'Quiet days stay quiet, and the clocks agree.'), test('Set `OFFICE` to zero hours', 'The letter appears an hour later, after the large upload. The story turns into nonsense.'), test('Raise `alarm` to 140', 'No alarm, and one remark. The same evidence, a different decision.')],
  result: 'A small collection of logs that turns seventeen lines into one story, and a feeling for how much of the work is translation.',
  real: ['Real systems take in millions of events a day, and keep them for months. The rules run on a stream instead of a list.', 'There is a common way to write such rules, called Sigma, which can be translated for several products.', 'Logs can be missing or changed. A source that falls silent should raise an alarm of its own.', 'Clocks drift. All machines should ask the same time server.'],
  checked: 'Written and run with Python 3.12 on Windows. The outputs are copied. The two changes in the tests, the wrong time zone and the higher limit, were run as well.',
  improvements: ['Write one of the rules in the form of Sigma, and compare.', 'Add a fourth source, such as the door system.', 'Give people who often travel a rule of their own, and think about what that opens.', 'Print the timeline as a page that you could hand to somebody.'],
  report: ['The alarm in one sentence, with the time in UTC', 'The timeline with the source of each line', 'What is certain, what is likely, what is unknown', 'Which measures were taken, by whom and when', 'Which rule helped, and which was missing', 'What the logs could not show'],
  references: [cite('sigma', 'A common language for rules about logs.'), cite('nist80061', 'How noticing and responding belong together.'), cite('cisaLog', 'What to log, and how to keep it, in the view of several national agencies.')],
} satisfies SecurityProject
