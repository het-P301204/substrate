import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, source, test } from './write'

export default {
  id: 'system-monitor',
  objective: 'Write a small `top`: use of the processor, memory, waiting times and the busiest programs, calculated from the numbers the kernel shows.',
  prerequisites: [need('Finding the bottleneck', '/learn/performance-engineering'), need('Linux tools', '/learn/linux-tools'), need('Tools: top', '/systems/tools#top'), need('Project: inspect Linux processes', '/systems/projects/inspect-processes')],
  setup: ['Linux with Python 3. No root rights are needed, and nothing has to be installed.', 'Two files in one folder: `monitor.py` and `test_monitor.py`. The test runs on any system, because it brings its own numbers.'],
  steps: [
    { title: 'Counters, not percentages', text: 'Look at `/proc/stat`. The first line says how many ticks all cores have spent since the start: in programs, in the kernel, at rest. These numbers only grow. A percentage is something you make yourself: read twice, subtract, and divide.', code: shell('Look first', `head -n 1 /proc/stat; sleep 1; head -n 1 /proc/stat
grep -E 'MemTotal|MemFree|MemAvailable' /proc/meminfo
cat /proc/pressure/io`, [['/proc/pressure/io', 'How much time tasks lost by waiting for drives. Kernels since version 4.20 can show it.']]) },
    { title: 'Write the calculating part and the display', text: 'The functions that calculate get text and return numbers. They do not open files. That makes them easy to test without a Linux system.', code: source('monitor.py', `#!/usr/bin/env python3
"""A system monitor for Linux. It only reads. The kernel shows all of this as text."""
import os
import sys
import time


def read(path):
    try:
        with open(path) as f:
            return f.read()
    except (OSError, UnicodeDecodeError):
        return ""                              # the process has ended, or it is not ours to see


def cpu_times(stat):
    """Two numbers from the first line of /proc/stat: time at rest, and all time."""
    t = [int(x) for x in stat.split("\\n", 1)[0].split()[1:9]]
    idle = t[3] + t[4]                         # idle, and waiting for a drive
    return idle, sum(t)                        # guest time is already inside user time


def busy(before, after):
    idle, total = after[0] - before[0], after[1] - before[1]
    return 100 * (1 - idle / total) if total > 0 else 0.0


def memory(meminfo):
    """In use and total, in MB. "Available" counts what the kernel could give back."""
    kb = {name: int(rest.split()[0]) for name, rest in
          (line.split(":") for line in meminfo.splitlines() if ":" in line)}
    return (kb["MemTotal"] - kb["MemAvailable"]) / 1024, kb["MemTotal"] / 1024


def pressure(text):
    """The share of the last ten seconds in which someone had to wait."""
    for line in text.splitlines():
        if line.startswith("some"):
            return float(line.split("avg10=")[1].split()[0])
    return None                                # an old kernel, or switched off


def process(stat):
    """Name, state and used clock ticks from /proc/PID/stat."""
    name = stat[stat.index("(") + 1:stat.rindex(")")]     # a name may contain spaces and brackets
    rest = stat[stat.rindex(")") + 2:].split()
    return name, rest[0], int(rest[11]) + int(rest[12])


def processes():
    found = {}
    for pid in filter(str.isdigit, os.listdir("/proc")):
        text = read(f"/proc/{pid}/stat")
        if text:
            found[int(pid)] = process(text)
    return found


def bar(percent, width=30):
    full = round(max(0, min(100, percent)) / 100 * width)
    return "#" * full + "." * (width - full)


def main(seconds=2.0):
    ticks = os.sysconf("SC_CLK_TCK")
    cpu, old, at = cpu_times(read("/proc/stat")), processes(), time.monotonic()
    while True:
        time.sleep(seconds)
        now, new, then = cpu_times(read("/proc/stat")), processes(), time.monotonic()
        used, total = memory(read("/proc/meminfo"))
        share = busy(cpu, now)
        print(f"\\033[2J\\033[HProcessor {bar(share)} {share:5.1f}%")
        print(f"Memory    {bar(100 * used / total)} {used:,.0f} of {total:,.0f} MB")
        for what in ("cpu", "memory", "io"):
            p = pressure(read(f"/proc/pressure/{what}"))
            print(f"Waiting for {what:7}", "not shown by this kernel" if p is None else f"{p:5.1f}%")
        print("\\n    PID  CPU %  STATE  NAME")
        spent = {pid: (p[2] - old[pid][2]) / ticks / (then - at) * 100
                 for pid, p in new.items() if pid in old and old[pid][0] == p[0]}
        for pid in sorted(spent, key=spent.get, reverse=True)[:8]:
            print(f"{pid:7} {spent[pid]:6.1f}  {new[pid][1]:5}  {new[pid][0]}")
        cpu, old, at = now, new, then


if __name__ == "__main__":
    try:
        main(float(sys.argv[1]) if len(sys.argv) > 1 else 2.0)
    except KeyboardInterrupt:
        pass`, [
      ['return ""', 'Processes come and go while you read. That is not an error, so do not treat it as one.'],
      ['idle = t[3] + t[4]', 'Waiting for a drive counts as rest: the processor would have had time for others.'],
      ['return 100 * (1 - idle / total)', 'If both readings are the same, there is nothing to divide by.'],
      ['kb["MemAvailable"]', 'Not MemFree. Memory full of cached files is not a shortage.'],
      ['rindex(")")', 'Search from the end. A program may call itself “a) R 1”, and a careless reader would believe it.'],
      ['rest[11]', 'Fields 14 and 15 of the line: ticks in the program and in the kernel.'],
      ['os.sysconf("SC_CLK_TCK")', 'How many ticks a second has, usually 100.'],
      ['old[pid][0] == p[0]', 'Numbers of processes are used again. If the name has changed, it is somebody else.'],
    ]) },
    { title: 'Test it with known numbers', text: 'The texts are invented, and the results were worked out by hand. One name is made to be as unpleasant as possible.', code: source('test_monitor.py', `"""Known texts in, known numbers out. Runs on any computer."""
from monitor import bar, busy, cpu_times, memory, pressure, process

a = cpu_times("cpu  1000 0 500 8000 500 0 0 0 0 0\\ncpu0 1 2 3 4 5 6 7 8 9 10\\n")
b = cpu_times("cpu  1300 0 600 8500 600 0 0 0 0 0\\n")
assert a == (8500, 10000)
assert round(busy(a, b), 6) == 40.0            # 1,000 ticks went by, 600 of them at rest
assert busy(a, a) == 0.0
used, total = memory("MemTotal: 8192000 kB\\nMemFree: 512000 kB\\nMemAvailable: 6144000 kB\\n")
assert (used, total) == (2000.0, 8000.0)
assert pressure("some avg10=3.25 avg60=1.00 avg300=0.50 total=99\\nfull avg10=0.00 avg60=0 avg300=0 total=9\\n") == 3.25
assert pressure("") is None
line = "42 (odd) name (x)) S 1 42 42 0 -1 4194560 100 0 0 0 250 50 0 0 20 0 1 0 1234 5000000 300\\n"
assert process(line) == ("odd) name (x)", "S", 300)
assert bar(50, 10) == "#####....."
assert bar(130, 4) == "####"
print("all right")`, [
      ['assert round(busy(a, b), 6) == 40.0', '1,000 ticks went by, and 600 of them were rest. So 40% were work.'],
      ['line = "42 (odd) name (x)) S', 'A process whose name contains brackets and a space.'],
    ]), output: 'all right' },
    { title: 'Run it', text: 'The first picture appears after two seconds, because a difference needs two readings. Stop it with Ctrl+C.', code: shell('Terminal', 'python3 monitor.py 2'), output: `Processor ############..................  40.0%
Memory    ########...................... 2,000 of 8,000 MB
Waiting for cpu       3.2%
Waiting for memory    0.0%
Waiting for io        0.4%

    PID  CPU %  STATE  NAME
   2143   62.5  R      python3
   1890    8.0  S      gnome-shell` },
    { title: 'Give it something to see', text: 'In a second terminal, make work that ends by itself, and watch which line moves.', code: shell('Terminal 2', `timeout 20 yes > /dev/null
timeout 20 dd if=/dev/zero of=test.bin bs=1M count=2000 oflag=dsync
rm test.bin`, [['yes', 'One core, entirely.'], ['oflag=dsync', 'Wait for the drive after every megabyte. This needs 2 GB of free space for a moment.']]) },
  ],
  explanation: ['Every monitor in the world works like this. It takes two readings and shows a difference. That is why all of them are wrong for very short events: whatever begins and ends between two readings is never seen.', 'Use of the processor tells you how busy it is, and not whether anybody suffers. **Pressure** answers that: it counts the time in which some task could have worked, but had to wait. A machine at 100% with no pressure is well used. One at 60% with high pressure for the drive is slow.', 'The program costs time itself. It reads one file for each process. On a system with thousands of them, a good monitor reads less often.'],
  tests: [test('Run `python3 test_monitor.py`.', '“all right”.'), test('Compare with `top` beside it.', 'Nearly equal, but never exactly: the two do not read at the same moment.'), test('Run `timeout 20 yes > /dev/null`.', '`yes` appears at the top with nearly 100. The bar rises by the share of one core.'), test('Start more busy programs than you have cores.', 'Waiting for cpu rises well above zero.')],
  result: 'A monitor of about 90 lines that you can explain line by line.',
  real: ['Services that watch many computers keep the values for months, draw them, and send a warning when something is unusual, and not merely high.', 'They measure each core, each drive and each network card by itself, because an average hides the one that is overloaded.', 'In a container, `/proc` shows the numbers of the whole machine. The limits and the use of the container are found under `/sys/fs/cgroup`.'],
  checked: 'The calculating functions were tested with Python 3.12 on known texts. The whole program was run once with invented files in place of `/proc`, and showed the right numbers. It was not run on a Linux system. The last output is an example.',
  improvements: ['Show each core on its own line, from `cpu0`, `cpu1` and so on.', 'Add drives: `/proc/diskstats` counts finished requests and the time they took.', 'Write the values to a file with a time, and draw them afterwards.', 'Print a warning when pressure stays above 10% for a minute.'],
  references: [cite('kernelProc', 'The meaning of the fields in /proc/stat and /proc/PID/stat.'), cite('useMethod', 'Three questions for each part: how busy is it, is there a queue, are there errors.'), cite('manTop', 'How top names and calculates the same things.')],
} satisfies SystemProject
