import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, test } from './write'

export default {
  id: 'inspect-processes',
  objective: 'Follow one harmless program from its start to its end, and read everything the kernel knows about it.',
  prerequisites: [need('Processes and threads', '/learn/processes-and-threads'), need('Linux internals', '/learn/linux-internals'), need('Tools: ps', '/systems/tools#ps'), need('Drawing: a context switch', '/visualizations/context-switch')],
  setup: ['A Linux terminal: a virtual machine, a Raspberry Pi, or the Windows Subsystem for Linux.', 'Work as an ordinary user. Nothing here needs `sudo`, and nothing here changes your system.', 'Open two terminals side by side. The numbers on your screen will differ from the examples.'],
  steps: [
    { title: 'Start a subject', text: 'The program `sleep` does nothing for a given time, and then ends by itself. `&` lets it run in the background, and `$!` is its number.', code: shell('Terminal 1', `sleep 600 &
P=$!
echo "Our subject has number $P"`, [['P=$!', 'Keep the number in a variable. All following commands in this terminal use it.']]) },
    { title: 'Open its folder', text: 'For each process, the kernel shows a folder under `/proc`. The files in it take no room on a drive. Their text is written at the moment you read them.', code: shell('What the kernel knows', `ls /proc/$P
tr '\\0' ' ' < /proc/$P/cmdline; echo
grep -E 'Name|State|PPid|Uid|Threads|VmRSS|ctxt' /proc/$P/status`, [['cmdline', 'The words it was started with. They are separated by zero bytes, so `tr` turns those into spaces.'], ['grep', 'A few of about sixty lines. The last ones count context switches.']]), output: `sleep 600
Name:   sleep
State:  S (sleeping)
PPid:   4127
Uid:    1000    1000    1000    1000
VmRSS:      1920 kB
Threads:        1
voluntary_ctxt_switches:        1
nonvoluntary_ctxt_switches:     0` },
    { title: 'Find its family', text: 'PPid is the number of the parent, here your shell. Follow the chain upwards until you reach number 1.', code: shell('Parents', `ps -o pid,ppid,stat,comm -p $P,$$
Q=$P
while [ "$Q" -gt 0 ]; do
  ps -o pid=,comm= -p $Q
  Q=$(awk '/^PPid/ {print $2}' /proc/$Q/status)
done`, [['$P,$$', '`$$` is the number of the shell itself.'], ['while', 'Go up, one parent at a time. Process 1 has the parent 0, and there the loop ends.']]), output: `  4310 sleep
  4127 bash
  4119 gnome-terminal-
  1702 systemd
     1 systemd` },
    { title: 'See what it has open', text: 'Every program starts with three open files: 0 for input, 1 for output, 2 for errors. Here all three are your terminal.', code: shell('Open files', 'ls -l /proc/$P/fd'), output: `lrwx------ 1 ada ada 64 Dec 25 14:10 0 -> /dev/pts/0
lrwx------ 1 ada ada 64 Dec 25 14:10 1 -> /dev/pts/0
lrwx------ 1 ada ada 64 Dec 25 14:10 2 -> /dev/pts/0` },
    { title: 'Look at its memory', text: 'Each line is a range of addresses with its rights: `r` read, `w` write, `x` run. Look for a range that is both writable and runnable. There should be none.', code: shell('Its address space', `cat /proc/$P/maps
grep -E 'Rss|Pss|Private_Dirty' /proc/$P/smaps_rollup`, [['smaps_rollup', 'Pss divides shared pages among all who use them. Private_Dirty is what this process alone has written.']]), output: `5630a1c02000-5630a1c06000 r-xp 00002000 103:03 1311  /usr/bin/sleep
5630a1c08000-5630a1c09000 rw-p 00008000 103:03 1311  /usr/bin/sleep
5630a2f41000-5630a2f62000 rw-p 00000000 00:00 0      [heap]
7f1c9d428000-7f1c9d5bd000 r-xp 00028000 103:03 2207  /usr/lib/libc.so.6
7ffd1a3e0000-7ffd1a401000 rw-p 00000000 00:00 0      [stack]` },
    { title: 'Compare it with a busy one', text: '`yes` prints the letter y without end. `timeout` ends it after 20 seconds. Read its state several times, and look at the two counters of context switches.', code: shell('Terminal 2', `timeout 20 yes > /dev/null &
sleep 1
B=$(pgrep -n -x yes)
for i in 1 2 3; do grep -E 'State|ctxt' /proc/$B/status; sleep 2; done`, [['pgrep -n -x yes', 'The newest process with exactly this name.'], ['for i in', 'Voluntary means: it went to sleep by itself. Nonvoluntary means: the scheduler took the core away.']]) },
    { title: 'Watch the end', text: 'Start one more that ends soon, and look at its folder before and after.', code: shell('Gone', `sleep 3 & E=$!
ls -d /proc/$E
wait $E; echo "it ended with $?"
ls -d /proc/$E`, [['wait $E', 'The parent collects the result. Until it does, an ended process stays in the list as a zombie, with state Z.']]) },
  ],
  explanation: ['A process is a record in the kernel: a number, an owner, a parent, a state, a memory map, a list of open files, and the saved registers of its threads. `/proc` is a window into those records.', '`sleep` is almost never on a processor. It asks the kernel to be woken at a certain time, and is taken off the list of those who want to run. That is why hundreds of processes can exist on a computer that is doing nothing.', '`yes` wants to run all the time. It gives up its core only when the scheduler takes it away, and its counter of nonvoluntary switches shows that.'],
  tests: [test('Read the state of `sleep` ten times.', 'Always S. It is asleep, and costs nothing.'), test('Read the state of `yes` ten times.', 'Almost always R.'), test('Look at `/proc/1/fd` without `sudo`.', 'Permission denied. The kernel does not show you what other users have open.'), test('Run `ls -d` for the last subject after it has ended.', 'No such file or directory. The record is gone, and its number may be used again one day.')],
  result: 'A filled page about one process: family, state, files, memory and end.',
  real: ['Tools such as `ps`, `top` and `htop` do exactly this, for all processes, and turn the counters into rates.', 'On a server you would not look by hand. An agent reads the same files every few seconds and sends the numbers to a central place.'],
  checked: 'Written after the manual pages. There was no Linux system on the computer where this page was made, so the commands were not run there. The outputs are examples, shortened.',
  improvements: ['Find the process with the most open files that belongs to you.', 'Read `/proc/PID/stat` twice, a second apart, and calculate the use of the processor yourself. The project “A system monitor” goes on from there.', 'Start a program with several threads, such as a browser, and look into `/proc/PID/task`.'],
  references: [cite('kernelProc', 'Every file under /proc, line by line.'), cite('manProcStatus', 'The lines of the status file.'), cite('manPs', 'States and columns of ps.')],
} satisfies SystemProject
