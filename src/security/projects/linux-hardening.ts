import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'linux-hardening',
  objective: 'Turn twenty questions about a Linux system into a program that only reads, and that says honestly when it does not know the answer.',
  prerequisites: [need('Linux, locked down', '/learn/linux-security'), need('Linux tools', '/learn/linux-tools'), need('Lab: find careless settings', '/lab/defence/insecure-settings'), need('Project: nine letters', '/security/projects/linux-file-permissions')],
  setup: ['Python 3. To write and test, any computer will do: three invented systems lie in folders.', 'For the real thing: a Linux system of your own, best a virtual machine that you can throw away.', 'An empty folder with `questions.py`, `make_sample.py` and `test_questions.py`.'],
  safety: 'The program changes nothing. The changes are yours, one at a time, and first in a virtual machine. If you change SSH on a distant server, keep the old session open until a new one has worked. Otherwise you may lock yourself out.',
  requirements: ['Twenty questions, each with a reason and a repair.', 'Three possible answers: good, look, and no answer.', 'The program works without administrator rights, and then knows less.', 'Every question is proved with invented systems, a careful one and a careless one.'],
  architecture: {
    label: 'The same questions go to a real system or to a folder that looks like one.',
    nodes: { real: ['/ of a Linux system', 0, 0, 'machines'], fake: ['Three invented folders', 0, 1, 'machines'], sys: ['System: reads files', 1, 0, 'code'], ask: ['Twenty questions', 2, 0, 'logic'], out: ['Good, look, or ?', 2, 1, 'connection'], you: ['You change something', 1, 1, 'matter'] },
    links: ['real>sys', 'fake>sys', 'sys>ask', 'ask>out', 'out>you'],
  },
  steps: [
    { title: 'Collect the questions', text: 'Five about SSH, four about the kernel, three about files, two about the network, three about accounts, and one each about the disk, open ports and updates. All answers lie in text files. That is a gift of Linux: even the state of the kernel can be read below /proc.' },
    { title: 'Write the program', text: 'The class `System` reads, and knows nothing about security. The list below it holds the questions, one in each line, with the good answer and the repair.', code: source('questions.py', `"""Twenty questions to a Linux system. This program only reads.
python questions.py              asks the system it runs on
python questions.py FOLDER       asks a copy, such as the invented one in sample"""
import re
import sys
from pathlib import Path


# ::1 and 127.0.0.1 written as IPv6, in the form of /proc on a little-endian machine (PC, ARM)
OWN6 = ("00000000000000000000000001000000", "0000000000000000FFFF00000100007F")


class System:
    def __init__(self, root="/"):
        self.root = Path(root)

    def read(self, path):
        """The text of a file, or None if it is not there or not for us."""
        try:
            return (self.root / path.lstrip("/")).read_text(encoding="utf-8", errors="replace")
        except OSError:
            return None

    def number(self, name):
        text = self.read("/proc/sys/" + name)
        return int(text.split()[0]) if text and text.split() else None

    def ssh(self, key, default):
        """The first value counts, as in sshd itself. If another file is included before it, nobody knows here."""
        text = self.read("/etc/ssh/sshd_config")
        if text is None:
            return None
        head = re.split(r"^\\s*Match\\s", text, flags=re.M | re.I)[0]
        found = re.search(rf"^\\s*(Include|{key})[\\s=]+\\"?([^\\s\\"#]+)", head, re.M | re.I)
        if not found:
            return default
        return None if found[1].lower() == "include" else found[2].lower()

    def listening(self):
        """TCP ports that can be reached from outside, so all but those of the computer's own addresses."""
        ports, seen = set(), False
        for name in ("tcp", "tcp6"):
            text = self.read("/proc/net/" + name)
            seen |= text is not None
            for row in (text or "").splitlines()[1:]:
                address, port = row.split()[1].split(":")
                own = address.endswith("7F") and len(address) == 8 or address in OWN6
                if row.split()[3] == "0A" and not own:
                    ports.add(int(port, 16))
        return ports if seen else None


def is_(value, good):
    return None if value is None else good(value)


def mount_flags(text, place):
    for row in (text or "").splitlines():
        part = row.split()
        if part[1] == place:
            return set(part[3].split(","))
    return None


def questions(s, allowed=(22, 80, 443)):
    """(question, answer, what to do). True is good, False deserves a look, None means that there is no answer."""
    passwd, shadow, sudo, mounts = s.read("/etc/passwd"), s.read("/etc/shadow"), s.read("/etc/sudoers"), s.read("/proc/mounts")
    rows = lambda text: [x.split(":") for x in text.splitlines() if x and not x.startswith("#")]
    exact = lambda name, want: is_(s.number(name), lambda n: n == want)
    least = lambda name, want: is_(s.number(name), lambda n: n >= want)
    ports = s.listening()
    extra = sorted(ports - set(allowed)) if ports is not None else None
    keys_only = [s.ssh(k, "yes") for k in ("PasswordAuthentication", "KbdInteractiveAuthentication")]
    keys_only = False if "yes" in keys_only else None if None in keys_only else True
    free_sudo = is_(sudo, lambda t: bool(re.search(r"^[^#\\n]*NOPASSWD", t, re.M)))
    if free_sudo is False and re.search(r"^\\s*[@#]include", sudo, re.M):
        free_sudo = None                                        # the answer may lie in another file
    updates = s.read("/etc/apt/apt.conf.d/20auto-upgrades")
    return [
        ("SSH: root cannot sign in with a password", is_(s.ssh("PermitRootLogin", "prohibit-password"), lambda v: v != "yes"), "PermitRootLogin no"),
        ("SSH: keys instead of passwords", keys_only, "PasswordAuthentication no and KbdInteractiveAuthentication no, once your key works"),
        ("SSH: no empty passwords", is_(s.ssh("PermitEmptyPasswords", "no"), lambda v: v == "no"), "PermitEmptyPasswords no"),
        ("SSH: no windows from the server", is_(s.ssh("X11Forwarding", "no"), lambda v: v == "no"), "X11Forwarding no"),
        ("SSH: few tries for each connection", is_(s.ssh("MaxAuthTries", "6"), lambda v: int(v) <= 6), "MaxAuthTries 6 or less"),
        ("Kernel: places in memory are shuffled", exact("kernel/randomize_va_space", 2), "kernel.randomize_va_space = 2"),
        ("Kernel: addresses are hidden", least("kernel/kptr_restrict", 1), "kernel.kptr_restrict = 1"),
        ("Kernel: messages only for administrators", exact("kernel/dmesg_restrict", 1), "kernel.dmesg_restrict = 1"),
        ("Kernel: programs cannot look into each other", least("kernel/yama/ptrace_scope", 1), "kernel.yama.ptrace_scope = 1"),
        ("Files: no traps with hard links", least("fs/protected_hardlinks", 1), "fs.protected_hardlinks = 1"),
        ("Files: no traps with symbolic links", least("fs/protected_symlinks", 1), "fs.protected_symlinks = 1"),
        ("Files: no memory dumps of privileged programs", exact("fs/suid_dumpable", 0), "fs.suid_dumpable = 0"),
        ("Network: prepared for a flood of knocks", least("net/ipv4/tcp_syncookies", 1), "net.ipv4.tcp_syncookies = 1"),
        ("Network: takes no detours from strangers", exact("net/ipv4/conf/all/accept_redirects", 0), "net.ipv4.conf.all.accept_redirects = 0"),
        ("Accounts: only root has the number 0", is_(passwd, lambda t: [r[0] for r in rows(t) if r[2] == "0"] == ["root"]), "find out who made the second one"),
        ("Accounts: none without a password", is_(shadow, lambda t: not any(r[1] == "" for r in rows(t))), "lock it, or set a password"),
        ("Accounts: sudo asks for a password", is_(free_sudo, lambda free: not free), "look at the lines with NOPASSWD"),
        ("Disk: /tmp ignores special rights", is_(mount_flags(mounts, "/tmp"), lambda f: {"nosuid", "nodev"} <= f), "mount /tmp with nosuid,nodev"),
        ("Ports: only the expected ones are open", is_(extra, lambda x: not x), f"who is behind port {', '.join(map(str, extra or []))}?"),
        ("Updates: security updates by themselves", is_(updates, lambda t: bool(re.search(r'Unattended-Upgrade\\s+"1"', t))), "switch on unattended upgrades (Debian, Ubuntu)"),
    ]


def report(system):
    good = look = silent = 0
    for question, answer, advice in questions(system):
        good, look, silent = good + (answer is True), look + (answer is False), silent + (answer is None)
        print(f"{ {True: 'good  ', False: 'LOOK  ', None: '?     '}[answer]}{question}{'  -> ' + advice if answer is False else ''}")
    print(f"{good} good, {look} to look at, {silent} without an answer")
    return good, look, silent


if __name__ == "__main__":
    report(System(sys.argv[1] if len(sys.argv) > 1 else "/"))`, [
      ['except OSError', 'Not there, or not allowed. Both mean that there is no answer, which is something else than good.'],
      ['re.split(r"^\\s*Match\\s"', 'Behind the word Match, rules count only for some people. They are left out here.'],
      ['return default', 'If the line is missing, sshd takes its default value. The manual lists them.'],
      ['if found[1].lower() == "include"', 'Many distributions begin the file with such a line. A value in the other file would win, so this program cannot know.'],
      ['keys_only = [s.ssh(k, "yes")', 'Passwords have two ways in. The second is called keyboard-interactive, and it is open unless somebody closes it.'],
      ['if row.split()[3] == "0A"', 'The state 0A means that somebody is listening at this port.'],
      ['own = address.endswith("7F")', 'Addresses stand here with their last part first, so 127.0.0.1 ends in 7F. Such a service listens to its own computer only. All others can be reached, whether they listen everywhere or at one address.'],
      ['mount_flags(mounts, "/tmp")', 'If /tmp is no file system of its own, there is no answer.'],
      ['lambda v: v != "yes"', 'The default, prohibit-password, lets root in with a key only.'],
    ]) },
    { title: 'Invent three systems', text: 'As folders with a few small files. `careful` has everything in order. `sample` has seven planted faults, and one file that an ordinary user may not read. `included` is as careful as the first, but refers to other files, as fresh installations often do.', code: source('make_sample.py', `"""Writes three invented Linux systems as folders: careful, sample, which is careless, and included, which refers to other files."""
from pathlib import Path

HEAD = "  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid\\n"
port = lambda n, address="00000000": f"   0: {address}:{n:04X} 00000000:0000 0A 00000000:00000000 00:00000000 00000000     0\\n"
kernel = {"kernel/randomize_va_space": 2, "kernel/kptr_restrict": 1, "kernel/dmesg_restrict": 1, "kernel/yama/ptrace_scope": 1, "fs/protected_hardlinks": 1,
          "fs/protected_symlinks": 1, "fs/suid_dumpable": 0, "net/ipv4/tcp_syncookies": 1, "net/ipv4/conf/all/accept_redirects": 0}
careful = {
    "etc/ssh/sshd_config": "PermitRootLogin no\\nPasswordAuthentication no\\nKbdInteractiveAuthentication no\\n",
    "etc/passwd": "root:x:0:0:root:/root:/bin/bash\\nanna:x:1000:1000::/home/anna:/bin/bash\\n",
    "etc/shadow": "root:!:20500:0:99999:7:::\\nanna:<hash>:20500:0:99999:7:::\\n",
    "etc/sudoers": "# NOPASSWD would be a bad idea here\\n%sudo ALL=(ALL:ALL) ALL\\n",
    "etc/apt/apt.conf.d/20auto-upgrades": 'APT::Periodic::Unattended-Upgrade "1";\\n',
    "proc/mounts": "/dev/vda1 / ext4 rw,relatime 0 0\\ntmpfs /tmp tmpfs rw,nosuid,nodev 0 0\\n",
    "proc/net/tcp": HEAD + port(22) + port(5432, "0100007F"),
    **{"proc/sys/" + k: f"{v}\\n" for k, v in kernel.items()},
}
careless = careful | {
    "etc/ssh/sshd_config": "# PermitRootLogin no\\nPermitRootLogin yes\\nPermitRootLogin no\\nX11Forwarding yes\\n",
    "etc/passwd": careful["etc/passwd"] + "helper:x:0:0::/tmp:/bin/sh\\n",
    "etc/sudoers": careful["etc/sudoers"] + "labels ALL=(ALL) NOPASSWD: ALL\\n",
    "proc/net/tcp": HEAD + port(22) + port(5432, "050AA8C0"),          # 192.168.10.5, the address in the office
    "proc/sys/kernel/randomize_va_space": "0\\n",
}
del careless["etc/shadow"]                                  # as if an ordinary user asked
included = careful | {                                      # the answers may lie in files that nobody reads here
    "etc/ssh/sshd_config": "Include /etc/ssh/sshd_config.d/*.conf\\n" + careful["etc/ssh/sshd_config"],
    "etc/sudoers": careful["etc/sudoers"] + "@includedir /etc/sudoers.d\\n",
}
for folder, files in (("careful", careful), ("sample", careless), ("included", included)):
    for name, text in files.items():
        path = Path(folder, name)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8", newline="\\n")
print("three folders written: careful, sample and included")`, [
      ['# PermitRootLogin no\\nPermitRootLogin yes\\nPermitRootLogin no', 'A trap from real life: the first valid line counts. Whoever adds the right line at the bottom changes nothing.'],
      ['# NOPASSWD would be a bad idea', 'A comment that contains the word. The program must not fall for it.'],
      ['del careless["etc/shadow"]', 'Only root may read this file. Without these rights, the honest answer is a question mark.'],
    ]) },
    { title: 'Ask the careless system', text: 'Run `python make_sample.py`, then `python questions.py sample`.', output: `LOOK  SSH: root cannot sign in with a password  -> PermitRootLogin no
LOOK  SSH: keys instead of passwords  -> PasswordAuthentication no and KbdInteractiveAuthentication no, once your key works
good  SSH: no empty passwords
LOOK  SSH: no windows from the server  -> X11Forwarding no
good  SSH: few tries for each connection
LOOK  Kernel: places in memory are shuffled  -> kernel.randomize_va_space = 2
good  Kernel: addresses are hidden
good  Kernel: messages only for administrators
good  Kernel: programs cannot look into each other
good  Files: no traps with hard links
good  Files: no traps with symbolic links
good  Files: no memory dumps of privileged programs
good  Network: prepared for a flood of knocks
good  Network: takes no detours from strangers
LOOK  Accounts: only root has the number 0  -> find out who made the second one
?     Accounts: none without a password
LOOK  Accounts: sudo asks for a password  -> look at the lines with NOPASSWD
good  Disk: /tmp ignores special rights
LOOK  Ports: only the expected ones are open  -> who is behind port 5432?
good  Updates: security updates by themselves
12 good, 7 to look at, 1 without an answer` },
    { title: 'Prove the questions', text: 'The careful system must pass without a word, and the third must give six question marks. A checker that always complains is switched off after a week.', code: source('test_questions.py', `"""The careful system must pass, the careless one must fail in seven places, and one without files must stay silent."""
from questions import System, questions

wrong = lambda folder: [q for q, a, _ in questions(System(folder)) if a is False]
assert wrong("careful") == []
assert len(wrong("sample")) == 7, wrong("sample")
silent = [q for q, a, _ in questions(System("included")) if a is None]
assert wrong("included") == [] and len(silent) == 6 and sum(q.startswith("SSH") for q in silent) == 5, silent
assert all(a is None for _, a, _ in questions(System("nowhere")))
assert System("sample").listening() == {22, 5432} and System("careful").listening() == {22}
print("twenty questions, answered as planted")`), output: `twenty questions, answered as planted` },
    { title: 'Ask a real one', text: 'Copy questions.py into your virtual machine and start it, first as an ordinary user, then with sudo. Compare the number of question marks. If the lines about SSH stay question marks, ask sshd itself: the last command prints the settings that are really in force. Read each line with `LOOK` in peace, and ask whether it applies to you. A web server without a desktop needs no windows from the server. A developer who inspects running programs may need the ninth line to be different.', code: shell('Linux, reading only', `python3 questions.py
sudo python3 questions.py
ss -tln
sysctl kernel.randomize_va_space fs.protected_symlinks
sudo sshd -T`, [['ss -tln', 'The same list of open ports, by the usual tool. Both should agree.']]) },
    { title: 'Change one thing', text: 'Take a snapshot of the virtual machine. Change one setting, start the service again, try whether everything still works, and ask the program once more. Write down what you changed, and why. After five such rounds you have a hardened system and a list that explains it.' },
  ],
  explanation: [
    'Hardening means taking away what nobody needs: ports, rights, old ways of signing in. Each removed thing cannot be attacked any more, and also needs no update.',
    'The settings of the kernel do not repair a hole. They make its use more difficult. If the places in memory are shuffled, a mistake in a program leads to a crash more often than to a break-in.',
    'The third answer is the most important part of the design. A list that shows “good” for things it could not read makes people careless.',
  ],
  tests: [test('Ask `careful`', '20 good, 0 to look at, 0 without an answer.'), test('Ask `sample`', '12 good, 7 to look at, 1 without an answer.'), test('Ask `included`', '14 good, 0 to look at, 6 without an answer.'), test('Ask a folder that does not exist', 'Twenty question marks, and no crash.'), test('Move the line `PermitRootLogin no` to the top of the invented file', 'The first question becomes good.')],
  result: 'A checklist that you can run after every change, and that you can defend question by question.',
  real: ['The benchmarks of CIS have hundreds of points for each distribution, and tools exist that check them. Twenty questions are a start.', 'Files that sshd or sudo include are not read here. The program notices the reference, and answers with a question mark.', 'A container shares the kernel of its host. There, the questions about the kernel are answered by the host.', 'A checked system is not a safe one. The most common way in is a hole in a service, and that needs updates.'],
  checked: 'Written and run with Python 3.12 on Windows, with the three invented systems. The outputs are copied. The program has not been run on a real Linux system, and neither have the commands. Settings and default values were read in the manual of sshd and in the documentation of the kernel.',
  improvements: ['Read the included files of SSH and sudo as well, in the order in which the programs read them.', 'Write the result as a table with a date, and compare it with the last one.', 'Add a question about services that run as root and need not.', 'Let one of the answers be explained in more detail with an extra option.'],
  report: ['Which system, which version, which purpose', 'All twenty answers, and with which rights they were asked', 'What was changed, in which order, and how to undo it', 'What was left as it is, with the reason', 'What the checklist does not cover', 'The date of the next check'],
  references: [cite('sshdConfig', 'Every setting of the SSH server, with its default.'), { title: 'Documentation for /proc/sys/kernel/', publisher: 'The Linux kernel documentation', url: 'https://docs.kernel.org/admin-guide/sysctl/kernel.html', supports: 'Shuffled memory, hidden addresses and restricted messages.' }, { title: 'Documentation for /proc/sys/fs/', publisher: 'The Linux kernel documentation', url: 'https://docs.kernel.org/admin-guide/sysctl/fs.html', supports: 'Protection of links, and memory dumps of privileged programs.' }, cite('kernelIpSysctl', 'The settings of the network.'), cite('cisControls', 'Hardening as one of many measures.')],
} satisfies SecurityProject
