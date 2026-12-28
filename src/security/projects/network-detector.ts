import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'network-detector',
  objective: 'Build a detector that learns what is normal in a small network from a recording of connections, raises four kinds of alarm, and measures how often it is wrong. Then use it on a recording of your own network.',
  prerequisites: [need('Detecting network attacks', '/learn/detecting-network-attacks'), need('Project: what happened on this network?', '/security/projects/analyse-a-pcap'), need('Security operations', '/learn/security-operations'), need('Experiment: investigate an alarm', '/lab/defence/siem-alert'), need('Watching a network', '/learn/network-monitoring')],
  setup: ['Python 3, without any library.', 'An empty folder with `traffic.py` and `detect.py`.', 'For the last step: a list of connections from your own network. Many home routers can export one, and Zeek writes one from a recording.'],
  safety: 'Record only in a network that is yours, and tell the people who use it. A list of connections shows who was awake at three, and what they looked at. Keep it short, and delete it afterwards.',
  requirements: ['The detector learns from days that are known to be quiet, and is judged on other days.', 'It finds: many targets in a short time, regular signals to a new place, far more data than usual, and a service that a device never used.', 'Every alarm says why, in words that a tired person understands.', 'A hundred equal events become one line.', 'You can say how many of the planted incidents were found, and how many alarms were false, for several settings.'],
  architecture: {
    label: 'A list of connections is divided into quiet days and days to watch. Four detectors compare them with what was learned. The marks are only used at the end.',
    nodes: { list: ['Connections: who, whom, when, how much', 0, 1, 'connection'], learn: ['Seven quiet days: what is normal', 1, 0, 'logic'], watch: ['Three days to watch', 1, 1, 'connection'], four: ['Scan, heartbeat, large, new', 2, 1, 'code'], merge: ['One line for each device and day', 3, 1, 'code'], truth: ['Marks: what was planted', 1, 2, 'matter'], score: ['Found, missed, false', 3, 2, 'logic'] },
    links: ['list>learn', 'list>watch', 'learn>four', 'watch>four', 'four>merge', 'merge>score', 'truth>score'],
  },
  steps: [
    { title: 'Make a network that you understand', text: 'Three office computers, a camera and a thermostat, for ten days. Because you plant the incidents yourself, you know the truth, which nobody ever does in reality. The thermostat reports every ten minutes on purpose: regular does not mean bad.', code: source('traffic.py', `"""Makes ten days of invented connections in a small network, with four planted incidents on the last three days."""
import csv
import random

random.seed(7)
HOSTS = {"192.168.1.10": "office", "192.168.1.11": "office", "192.168.1.12": "office", "192.168.1.30": "camera", "192.168.1.40": "thermostat"}
SITES = [f"198.51.100.{n}" for n in range(1, 41)]
MINUTE, DAY = 60, 86400
rows = []


def add(time, source, target, port, sent, truth=""):
    rows.append((round(time), source, target, port, round(sent), truth))


for day in range(10):
    for host, kind in HOSTS.items():
        if kind == "office":
            for _ in range(random.randint(100, 140)):                       # people work from eight to six
                add(day * DAY + random.uniform(8, 18) * 3600, host, random.choice(SITES), 443, random.lognormvariate(9, 1))
            add(day * DAY + 17.5 * 3600, host, "192.168.1.5", 445, random.uniform(2e8, 4e8))      # evening backup
        elif kind == "camera":
            for hour in range(24):
                add(day * DAY + hour * 3600 + random.uniform(0, 3000), host, "203.0.113.20", 443, random.uniform(1e6, 3e6))
        else:
            for step in range(0, DAY, 10 * MINUTE):                          # honest, and as regular as a clock
                add(day * DAY + step + random.uniform(0, 4), host, "203.0.113.30", 8883, random.uniform(200, 400))

for n in range(120):                                                         # day 8: the camera looks for neighbours
    add(7 * DAY + 3 * 3600 + n * 2, "192.168.1.30", f"192.168.1.{n + 1}", 23, 60, "scan")
for n in range(144):                                                         # day 9: something reports every five minutes
    add(8 * DAY + 6 * 3600 + n * 5 * MINUTE + random.uniform(-9, 9), "192.168.1.11", "192.0.2.66", 443, random.uniform(300, 500), "heartbeat")
add(9 * DAY + 2.5 * 3600, "192.168.1.12", "192.0.2.77", 443, 4e9, "large")   # day 10: four gigabytes at night
add(9 * DAY + 14 * 3600, "192.168.1.40", "192.168.1.5", 445, 5000, "new")    # and a thermostat that opens shared folders

rows.sort()
with open("traffic.csv", "w", newline="") as file:
    csv.writer(file).writerows([("time", "source", "target", "port", "sent", "truth"), *rows])
print(len(rows), "connections,", sum(bool(r[5]) for r in rows), "of them planted")`, [
      ['random.seed(7)', 'The same dice every time, so that your numbers fit the ones on this page.'],
      ['random.lognormvariate(9, 1)', 'Most pages are small, and a few are very large. Real traffic looks like this.'],
      ['# evening backup', 'Hundreds of megabytes at half past five. Without it, the detector would never learn that this is normal.'],
      ['# honest, and as regular as a clock', 'The trap for the detector of heartbeats.'],
      ['"scan")', 'The last column is the mark. The detector must not look at it.'],
    ]) },
    { title: 'Write four detectors', text: 'Each one is a comparison between today and the quiet days. None of them knows a single attack by name. That is their strength, and the reason for their false alarms.', code: source('detect.py', `"""Learns seven quiet days, then watches three. The column with the truth is only used to mark the work."""
import csv
import statistics
import sys
from collections import defaultdict

DAY, LEARN = 86400, 7
SCAN, BEATS, WOBBLE, TIMES = 20, 12, 0.1, 5        # the four knobs


def read(path):
    with open(path, newline="") as file:
        return [{**r, "time": int(r["time"]), "port": int(r["port"]), "sent": int(r["sent"])} for r in csv.DictReader(file)]


def learn(rows):
    services, daily = defaultdict(set), defaultdict(lambda: defaultdict(int))
    for r in rows:
        services[r["source"]].add(r["port"])
        daily[r["source"]][r["time"] // DAY] += r["sent"]
    pairs = {(r["source"], r["target"]) for r in rows}
    return services, {host: max(days.values()) for host, days in daily.items()}, pairs


def watch(rows, normal, scan=SCAN, wobble=WOBBLE, times=TIMES):
    """Gives alarms as (kind, source, day, why, the rows that caused it)."""
    services, most, pairs = normal
    by_hour, by_pair, by_day, alarms = defaultdict(list), defaultdict(list), defaultdict(list), []
    for r in rows:
        by_hour[r["source"], r["time"] // 3600].append(r)
        by_pair[r["source"], r["target"], r["time"] // DAY].append(r)
        by_day[r["source"], r["time"] // DAY].append(r)
        if r["port"] not in services[r["source"]]:
            alarms.append(("new", r["source"], r["time"] // DAY, f"never used port {r['port']} before", [r]))
    for (source, hour), group in by_hour.items():
        targets = {r["target"] for r in group}
        if len(targets) >= scan:
            alarms.append(("scan", source, hour // 24, f"{len(targets)} targets in one hour", group))
    for (source, target, day), group in by_pair.items():
        gaps = [b["time"] - a["time"] for a, b in zip(group, group[1:])]
        if len(gaps) >= BEATS and statistics.pstdev(gaps) < wobble * statistics.mean(gaps) and (source, target) not in pairs:
            alarms.append(("heartbeat", source, day, f"{len(group)} times, every {statistics.mean(gaps):.0f} s, to {target}", group))
    for (source, day), group in by_day.items():
        sent = sum(r["sent"] for r in group)
        if sent > times * most.get(source, 0):
            alarms.append(("large", source, day, f"{sent / 1e6:.0f} MB, at most {most.get(source, 0) / 1e6:.0f} MB before", group))
    return alarms


def merge(alarms):
    """One line for each kind, device and day. Nobody reads a hundred and twenty."""
    seen = {}
    for kind, source, day, why, group in alarms:
        entry = seen.setdefault((kind, source, day), [why, 0, set()])
        entry[1] += 1
        entry[2] |= {r["truth"] for r in group if r["truth"]}
    return seen


if __name__ == "__main__":
    rows = read(sys.argv[1])
    normal = learn([r for r in rows if r["time"] < LEARN * DAY])
    today = [r for r in rows if r["time"] >= LEARN * DAY]
    planted = {r["truth"] for r in today if r["truth"]}
    for (kind, source, day), (why, count, truth) in merge(watch(today, normal)).items():
        print(f"day {day + 1:<3} {kind:<10} {source:<14} {'right' if truth else 'WRONG'}  {why}{f' (and {count - 1} more)' if count > 1 else ''}")
    print("\\nscan  wobble  times   found  false alarms")
    for scan, wobble, times in [(20, 0.1, 5), (10, 0.1, 5), (5, 0.1, 5), (20, 0.02, 5), (20, 0.1, 1), (200, 0.1, 50)]:
        result = merge(watch(today, normal, scan, wobble, times))
        found = set().union(*(value[2] for value in result.values()))
        print(f"{scan:<5} {wobble:<7} {times:<6}  {len(found)} of {len(planted)}  {sum(not value[2] for value in result.values())}")`, [
      ['SCAN, BEATS, WOBBLE, TIMES', 'Targets in an hour, beats at least, how unsteady a heartbeat may be, and how much more than the busiest quiet day.'],
      ['statistics.pstdev(gaps) < wobble', 'If the pauses are nearly equal, a machine is speaking. People are irregular.'],
      ['(source, target) not in pairs', 'The thermostat always talked to this server, so it is left alone.'],
      ['def merge(alarms)', 'The scan touches a port 120 times. One line says it.'],
      ['if r["truth"]}', 'Used after all decisions, and only to mark the work.'],
    ]) },
    { title: 'Run it', text: 'First the alarms, then the same three days with six settings.', code: shell('Run', 'python traffic.py\npython detect.py traffic.csv'), output: `5599 connections, 266 of them planted
day 8   new        192.168.1.30   right  never used port 23 before (and 119 more)
day 10  new        192.168.1.40   right  never used port 445 before
day 8   scan       192.168.1.30   right  121 targets in one hour
day 9   heartbeat  192.168.1.11   right  144 times, every 300 s, to 192.0.2.66
day 10  large      192.168.1.12   right  4292 MB, at most 390 MB before

scan  wobble  times   found  false alarms
20    0.1     5       4 of 4  0
10    0.1     5       4 of 4  8
5     0.1     5       4 of 4  8
20    0.02    5       3 of 4  0
20    0.1     1       4 of 4  2
200   0.1     50      3 of 4  0` },
    { title: 'Read the table of settings', text: 'With 10 in place of 20 targets, nothing more is found, and there are eight false alarms: people who open ten websites in an hour. With a wobble of 0.02, the heartbeat is missed, because it is a little unsteady. The last line is quiet and blind to one incident. There is no best line. There is only one that fits the time that somebody has for looking.' },
    { title: 'Calculate what a false alarm costs', text: 'Suppose that a detector looks at 5,000 connections a day, and is wrong in one of a thousand. That sounds excellent, and makes five false alarms every day. If a real incident happens once a month, that is 150 false ones for each real one. This is why the rule for merging and the quiet settings matter as much as the detectors.' },
    { title: 'Use it on your own network', text: 'Bring your list into the same columns, and leave `truth` empty. Most lists count the seconds since 1970, so convert them: `time` has to be the whole seconds since midnight of the first day. Otherwise nothing falls into the days for learning. Learn from a week, watch three days. Every line will say `WRONG`, because nobody marked anything. That word now means “look at me”. Expect surprises that are harmless: an update, a visitor, a television that woke up at night. Write for each one what it was, and what would have to change so that you are not called for it again.' },
  ],
  explanation: [
    'There are two ways to notice something. One compares with a list of known signs, and is precise and blind to everything new. The other learns what is normal, as here. It also notices what nobody has described yet, and complains about every change.',
    'A detector is judged by two numbers together. One that is silent never raises a false alarm. One that always shouts never misses anything. Whoever tells you only one of both numbers has not told you anything.',
    'Nothing here looks into the messages. Who, whom, when and how much is enough for four incidents. So it works for encrypted connections too, and it shows how much such a list reveals about people.',
  ],
  tests: [
    test('Run both programs.', '4 of 4 found and no false alarm with the first settings.'),
    test('Let the camera try one address every ten minutes: change `n * 2` in the scan to `n * 600`.', 'The alarm for the scan is gone. The camera is still noticed, because it never used port 23 before. Two weak detectors are better than one strong one.'),
    test('Change the seed to 8, 9 and 10.', 'Still 4 of 4 and none false. If your settings only worked for one set of dice, you would have fitted them to the test.'),
    test('Let the quiet week contain the heartbeat: plant it on day 3 as well.', 'It is never reported again. What is there while the detector learns counts as normal.'),
    test('Give an office computer a new program that uses port 8443 on day 9.', 'A false alarm of the kind “new”. Correct, useful, and harmless.'),
  ],
  result: 'A detector in about seventy lines, a table that shows its price, and a first week of findings about your own network.',
  report: ['What was recorded, where, for how long, and who was told.', 'The four detectors, each with one sentence and its setting.', 'The table with found and false, and the line that you chose, with your reason.', 'Every alarm of your own network, with what it turned out to be.', 'What this detector cannot see: slow scans, devices that were bad from the beginning, and content.', 'What happens after an alarm: who looks, and what may be switched off.'],
  real: ['This network is far too tidy. In a real one, the first week brings dozens of false alarms, and the settings are changed for months.', 'Zeek and Suricata read packets directly, know hundreds of protocols, and cope with millions of connections.', 'Somebody who knows that you look for regular signals makes them irregular. The table with the wobble shows how little is needed.', 'Seven quiet days are an assumption. Nobody can prove that nothing was there.'],
  checked: 'Both programs were run with Python 3.12, with the seed on this page and with three others. The slow scan was tried, too. All traffic is made up by the program. No real network was recorded.',
  improvements: ['Learn separately for day and night, and for weekdays and weekends.', 'Give each alarm points, and add up the points of a device. Report only above a limit.', 'Read the file `conn.log` of Zeek directly.', 'Send the alarms into the small SIEM of the project with the same name.', 'Forget slowly: let what was normal four weeks ago count less than what was normal yesterday.'],
  references: [cite('nistIds', 'Kinds of detection, and why every one of them has to be tuned.'), cite('attack', 'Names and descriptions for what the four detectors notice.'), cite('cisaLog', 'Which events are worth keeping, and for how long.')],
} satisfies SecurityProject
