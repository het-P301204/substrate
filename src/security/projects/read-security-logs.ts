import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'read-security-logs',
  objective: 'Find three stories in two hundred lines of a sign-in log, first by eye and then with a program that also knows when to stay silent.',
  prerequisites: [need('Security operations', '/learn/security-operations'), need('Identity and access', '/learn/identity-and-access'), need('Lab: read a Windows event log', '/lab/defence/windows-event-log'), need('Hashes and passwords', '/learn/hashing-and-passwords')],
  setup: ['Python 3, and nothing else.', 'An empty folder with `make_log.py`, `read_log.py` and `test_log.py`.', 'A text editor, and ten minutes of patience before you write any code.'],
  safety: 'All names, addresses and events are invented. Real logs show when people work and from where. Read them only if that is your task, and keep them no longer than you need.',
  requirements: ['Lines that the program does not understand are counted, never skipped in silence.', 'A forgotten password and a guesser are told apart.', 'A success after many failures of a stranger is named first.', 'An ordinary day gives no message at all.'],
  architecture: {
    label: 'The log is written by one program and read by another. Events are sorted by the address they come from.',
    nodes: { make: ['make_log.py', 0, 0, 'code'], log: ['signin.log', 1, 0, 'machines'], parse: ['Read, and count what is odd', 2, 0, 'code'], group: ['One group for each address', 2, 1, 'logic'], story: ['Two rules and a story', 1, 1, 'connection'] },
    links: ['make>log', 'log>parse', 'parse>group', 'group>story'],
  },
  steps: [
    { title: 'Make the log', text: 'The program throws dice, but always the same ones, so your log is the same as mine. Do not read the end of the program closely if you want to find the stories by yourself.', code: source('make_log.py', `"""Writes signin.log: 200 invented lines from one day and one night at a bakery that does not exist."""
import random
from datetime import datetime, timedelta

dice = random.Random(12)                       # the same dice every time, so everybody reads the same log
day = datetime(2026, 3, 2, 6, 0)
STAFF = {"anna": "192.168.10.21", "ben": "192.168.10.22", "carla": "192.168.10.23", "dora": "192.168.10.24", "emil": "192.168.10.25", "farid": "192.168.10.26"}
lines = []


def note(when, result, user, source):
    lines.append((when, f"{when:%Y-%m-%d %H:%M:%S} mail sign-in {result:6} user={user} from={source}"))


# ordinary people: they sign in during the day, and mistype now and then
while len(lines) < 155:
    user = dice.choice(list(STAFF))
    when = day + timedelta(seconds=dice.randrange(12 * 3600))
    if dice.random() < 0.06:
        note(when - timedelta(seconds=8), "FAILED", user, STAFF[user])
    note(when, "ok", user, STAFF[user])

# somebody came back from a holiday
back = day + timedelta(hours=2, minutes=11)
for seconds in (0, 14, 31, 58, 95):
    note(back + timedelta(seconds=seconds), "FAILED", "greta", "192.168.10.27")
note(back + timedelta(minutes=9), "ok", "greta", "192.168.10.27")

# a patient guesser: one try for each account, minutes apart, nearly three times round
names = ["admin", "anna", "ben", "carla", "dora", "emil", "farid", "greta", "info", "labels", "office", "orders"]
night = day + timedelta(hours=13)
tries = 0
while len(lines) < 198:
    user = names[tries % len(names)]
    night += timedelta(seconds=dice.randrange(420, 780))
    tries += 1
    note(night, "ok" if tries == 34 else "FAILED", user, "203.0.113.77")
    if tries == 34:
        break
while len(lines) < 200:
    night += timedelta(minutes=2)
    note(night, "ok", "labels", "203.0.113.77")

lines.sort()
with open("signin.log", "w", encoding="utf-8", newline="\\n") as file:
    file.writelines(text + "\\n" for _, text in lines)
print(len(lines), "lines in signin.log")`, [
      ['random.Random(12)', 'A fixed start gives the same “random” numbers in every run.'],
      ['if dice.random() < 0.06', 'Ordinary people mistype now and then. Without this noise the exercise would be too easy.'],
    ]) },
    { title: 'Read it by eye', text: 'Run `python make_log.py`, open signin.log, and look for the word `FAILED`. Write down what you suspect. Two questions help. Do the failures belong to one account or to many? How far apart are they?', output: '2026-03-02 08:11:00 mail sign-in FAILED user=greta from=192.168.10.27\n2026-03-02 08:11:14 mail sign-in FAILED user=greta from=192.168.10.27\n2026-03-02 08:11:31 mail sign-in FAILED user=greta from=192.168.10.27' },
    { title: 'Write the reader', text: 'It turns lines into events, sorts them by address, and applies two rules. Each rule is a sentence that you could say to a colleague.', code: source('read_log.py', `"""Reads a sign-in log and tells three stories apart. python read_log.py signin.log"""
import re
import sys
from collections import defaultdict
from datetime import datetime, timedelta

LINE = re.compile(r"(\\S+ \\S+) \\S+ sign-in (ok|FAILED)\\s+user=(\\S+) from=(\\S+)$")


def parse(text):
    events, unread = [], 0
    for line in text.splitlines():
        found = LINE.match(line)
        if not found:
            unread += 1
            continue
        when, result, user, source = found.groups()
        events.append((datetime.fromisoformat(when), result == "ok", user, source))
    return sorted(events), unread


def per_source(events):
    groups = defaultdict(list)
    for event in events:
        groups[event[3]].append(event)
    return groups


def spraying(group, accounts=5):
    """One source, many accounts, mostly failures: somebody goes from door to door."""
    failed = [e for e in group if not e[1]]
    return len({e[2] for e in failed}) >= accounts and len(failed) > len(group) / 2


def forgotten(group, tries=4, within=timedelta(minutes=15)):
    """One account, several failures in a row from one place, and then it works."""
    row = []
    for when, ok, user, _ in group:
        if not ok:
            row.append((when, user))
            continue
        if len(row) >= tries and when - row[0][0] <= within and {u for _, u in row} == {user}:
            yield user, row[0][0], when, len(row)
        row = []


def story(events):
    out = []
    for source, group in sorted(per_source(events).items()):
        failed = [e for e in group if not e[1]]
        if spraying(group):
            hours = (failed[-1][0] - failed[0][0]).total_seconds() / 3600
            out.append(f"GUESSER   {source}: {len(failed)} failures on {len({e[2] for e in failed})} accounts in {hours:.1f} hours, about one every {hours * 60 / (len(failed) - 1):.0f} minutes")
            for when, ok, user, _ in group:
                if ok:
                    out.append(f"BREAK-IN  {user} signed in from {source} at {when:%Y-%m-%d %H:%M:%S}, after these failures")
                    break
        for user, start, end, n in forgotten(group):
            out.append(f"forgotten {user}: {n} failures from {source} at {start:%H:%M}, and in again at {end:%H:%M}")
    return out


if __name__ == "__main__":
    events, unread = parse(open(sys.argv[1], encoding="utf-8").read())
    failures = sum(not e[1] for e in events)
    print(f"{len(events)} sign-ins read, {unread} lines not understood, {failures} failures")
    for line in story(events) or ["nothing unusual"]:
        print(line)`, [
      ['unread += 1', 'A log that suddenly has many lines which nobody understands is itself a finding.'],
      ['def spraying(group, accounts=5)', 'Counts accounts, not failures. This is the difference between a person and a list of names.'],
      ['when - row[0][0] <= within', 'Four mistakes in a quarter of an hour are a story. Four mistakes in a month are not.'],
      ['BREAK-IN', 'The most important line of the whole log is a success.'],
    ]) },
    { title: 'Run it', text: 'Run `python read_log.py signin.log`. Compare with your notes.', output: `200 sign-ins read, 0 lines not understood, 47 failures
forgotten greta: 5 failures from 192.168.10.27 at 08:11, and in again at 08:20
GUESSER   203.0.113.77: 33 failures on 12 accounts in 5.5 hours, about one every 10 minutes
BREAK-IN  labels signed in from 203.0.113.77 at 2026-03-03 00:50:19, after these failures` },
    { title: 'Tell the three stories', text: 'Greta came back from a holiday and had forgotten her password. Five tries failed, and nine minutes later the right one came to her. Somebody at 203.0.113.77 tried twelve accounts in turn, one attempt about every ten minutes, for five and a half hours. No account saw more than three failures, so no account was locked. The thirty-fourth attempt fitted: `labels`, an account for the label printer that nobody thinks of. This way of guessing is called password spraying.' },
    { title: 'Prove that it can stay silent', text: 'Four short logs, one of which holds nothing but a typing mistake. The third assertion is about a guesser without success, the fourth adds one.', code: source('test_log.py', `"""Four short logs: one of each kind, and one where nothing happened."""
from read_log import parse, story


def log(*rows):
    return parse("\\n".join(f"2026-03-02 {t} mail sign-in {r} user={u} from={s}" for t, r, u, s in rows))[0]


quiet = log(("08:00:00", "ok", "anna", "192.168.10.21"), ("08:05:00", "FAILED", "ben", "192.168.10.22"), ("08:05:09", "ok", "ben", "192.168.10.22"))
assert story(quiet) == []

holiday = log(*[(f"08:0{i}:00", "FAILED", "greta", "192.168.10.27") for i in range(5)], ("08:06:00", "ok", "greta", "192.168.10.27"))
assert [x.split()[0] for x in story(holiday)] == ["forgotten"]

doors = log(*[(f"{20 + i // 6}:{i % 6}0:00", "FAILED", f"user{i}", "203.0.113.5") for i in range(8)])
assert [x.split()[0] for x in story(doors)] == ["GUESSER"]

inside = doors + log(("23:50:00", "ok", "user3", "203.0.113.5"))
assert [x.split()[0] for x in story(inside)] == ["GUESSER", "BREAK-IN"]
assert parse("this is no sign-in")[1] == 1
print("four logs told apart")`), output: `four logs told apart` },
    { title: 'Decide what to do', text: 'End the sessions of `labels`, change its password, and find out what was read in the ten minutes. Then ask the better question: why may a label printer sign in from the internet? The repair is a second factor for people, and no sign-in from outside for machines.' },
  ],
  explanation: [
    'Locking an account after five failures stops somebody who tries many passwords on one account. Turned round, with one password on many accounts, the lock never closes. Only somebody who looks at all accounts together sees it.',
    'The rules use what an attacker cannot easily avoid. To guess, one has to fail often. The attempts can be spread over many addresses, though, and then the rule for a single address goes blind. No rule sees everything.',
    'A failure is common, and a success is common. The order makes the story: many failures from a strange place, and then a success from the same place.',
  ],
  tests: [test('Run the reader on the log', 'Three lines: forgotten, guesser, break-in.'), test('Run test_log.py', 'Four logs told apart.'), test('Raise the limit of `accounts` to 20', 'The guesser disappears. Every limit is a decision about what you want to miss.'), test('Write a line of nonsense into the log', 'It is counted as not understood, and the rest is still read.')],
  result: 'A reader with two rules that you can explain, a log to try them on, and an idea of why the quiet line after the noise is the important one.',
  real: ['Real logs have thousands of lines an hour, several formats, and gaps. The rules stay as short as these, but the exceptions grow.', 'Attackers use many addresses. Then one groups by time, by password pattern or by program instead.', 'On Windows the same stories are told by the events 4624 and 4625, for a sign-in that worked and one that failed.'],
  checked: 'Written and run with Python 3.12 on Windows. The log is always the same, and the output is copied from the run. The catalogue of MITRE ATT&CK was opened to check the name of the technique.',
  improvements: ['Join addresses that belong to the same network, and see what changes.', 'Write the finding as a message for somebody who has two minutes.', 'Learn from a quiet week at which hours each person usually signs in.', 'Read the exported log of a computer of your own, and count how often you mistype.'],
  report: ['Which log was read, from when to when, and how many lines were not understood', 'Each story with first and last time, address and account', 'What is certain, and what is a guess', 'What was done at once', 'What should change, so that it does not happen again', 'What the rules would have missed'],
  references: [{ title: 'Brute Force: Password Spraying (T1110.003)', publisher: 'MITRE ATT&CK', url: 'https://attack.mitre.org/techniques/T1110/003/', supports: 'The technique, how it is noticed and what limits it.' }, cite('owaspLogging', 'What to log, and which signs come early.'), cite('msEvent4625', 'The Windows event for a failed sign-in, and its reasons.'), cite('nist63b', 'Advice on passwords and on limiting attempts.')],
} satisfies SecurityProject
