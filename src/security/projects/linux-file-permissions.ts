import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'linux-file-permissions',
  objective: 'Translate the nine letters of Linux into numbers and decisions, and find the entries in a list that allow too much.',
  prerequisites: [need('Linux, locked down', '/learn/linux-security'), need('How file systems work', '/learn/how-file-systems-work'), need('Lab: read Linux permissions', '/lab/defence/linux-permissions'), need('Table: ways to decide who may', '/security/tables#access-models')],
  setup: ['Python 3 on any computer. No Linux is needed: the program reads an invented list.', 'An empty folder with `permissions.py`, `listing.txt` and `test_permissions.py`.', 'On a Linux system of your own, the same program can read a real folder.'],
  safety: 'The program changes nothing. Do not repair what it finds in system folders without knowing the reason: some entries that look odd have to be that way.',
  requirements: ['Letters are translated into a number, including the three special bits.', 'Decisions follow the order of the kernel: owner, then group, then the rest, and only the first one that fits counts.', 'The search knows exceptions, such as a shared folder for temporary files.', 'All rules are proved with cases that were worked out by hand.'],
  architecture: {
    label: 'One entry goes two ways: a decision for one person, and a search for what allows too much.',
    nodes: { list: ['listing.txt', 0, 0, 'machines'], disk: ['A folder on Linux', 0, 1, 'machines'], entry: ['Letters, owner, group', 1, 0, 'logic'], may: ['may: one decision', 2, 0, 'code'], audit: ['audit: the search', 2, 1, 'code'] },
    links: ['list>entry', 'disk>entry', 'entry>may', 'entry>audit'],
  },
  steps: [
    { title: 'Read the letters by hand', text: 'Take `-rwsr-x---`. The first sign is the kind: a dash for a file, d for a folder, l for a link. Then come three groups of three: owner, group, everybody else. Read counts 4, write 2, execute 1, so rwx is 7, r-x is 5 and --- is 0. The s in place of the x of the owner means: this program runs with the rights of its owner, whoever starts it. It is written as a 4 in front: 4750.' },
    { title: 'Write the invented list', text: 'Twelve entries. Before you run anything, mark those that worry you.', code: source('listing.txt', `-rw-r--r-- root  root   /etc/passwd
-rw-r----- root  shadow /etc/shadow
drwxrwxrwt root  root   /tmp
-rwsr-xr-x root  root   /usr/bin/passwd
-rwsrwxr-x root  staff  /usr/local/bin/print-labels
-rw------- anna  anna   /home/anna/.ssh/id_key
-rw-r--r-- anna  anna   /home/anna/.ssh/id_key.pub
-rw-r--r-- shop  shop   /srv/shop/.env
-rw-rw-rw- shop  shop   /srv/shop/prices.csv
drwxrwxrwx shop  shop   /srv/shop/upload
----r----- ben   bakers /srv/recipes/secret-dough.txt
lrwxrwxrwx root  root   /srv/current`, [], 'text') },
    { title: 'Write the program', text: 'Three functions do the work: `mode` translates, `may` decides, `audit` searches.', code: source('permissions.py', `"""Linux permissions, read as people do and decided as the kernel does.
python permissions.py             reads the invented list listing.txt
python permissions.py FOLDER      reads a real folder, on Linux"""
import os
import stat
import sys
from dataclasses import dataclass


@dataclass
class Entry:
    letters: str       # such as -rw-r-----
    owner: str
    group: str
    path: str

    @property
    def mode(self):
        """Nine letters and three special bits, as one number."""
        number = 0
        for i, letter in enumerate(self.letters[1:10]):
            if letter not in "-ST":
                number |= 0o400 >> i
        for place, bit in ((3, 0o4000), (6, 0o2000), (9, 0o1000)):
            if self.letters[place] in "sStT":
                number |= bit
        return number


def may(entry, user, groups, want):
    """Decides like the kernel: only the first class that fits counts. want is r, w or x."""
    bit = {"r": 4, "w": 2, "x": 1}[want]
    if user == "root":
        return want != "x" or bool(entry.mode & 0o111) or entry.letters[0] == "d"
    if user == entry.owner:
        return bool(entry.mode >> 6 & bit)
    if entry.group in groups:
        return bool(entry.mode >> 3 & bit)
    return bool(entry.mode & bit)


SECRET = ("key", "secret", "password", "shadow", ".env", "backup")


def audit(entry):
    kind, mode, found = entry.letters[0], entry.mode, []
    if kind == "l":
        return found                                  # the rights of a link say nothing, those of its target count
    if mode & 0o002:
        if kind == "d" and mode & 0o1000:
            pass                                      # everybody may write, but only delete what is theirs: /tmp
        else:
            found.append("everybody may change it")
    if mode & 0o4000 and kind == "-":
        found.append(f"runs with the rights of {entry.owner}")
        if mode & 0o022:
            found.append("and others may replace what it does")
    name = entry.path.rsplit("/", 1)[-1].lower()
    if kind == "-" and any(word in name for word in SECRET) and not name.endswith(".pub"):
        if mode & 0o004:
            found.append("looks secret, and everybody may read it")
        elif mode & 0o040:
            found.append(f"looks secret, and the group {entry.group} may read it")
    return found


def from_text(path):
    for line in open(path, encoding="utf-8"):
        if line.strip():
            letters, owner, group, name = line.split(maxsplit=3)
            yield Entry(letters, owner, group, name.strip())


def from_disk(folder):
    import grp
    import pwd
    for place, folders, files in os.walk(folder):
        for name in folders + files:
            path = os.path.join(place, name)
            try:
                s = os.lstat(path)
                yield Entry(stat.filemode(s.st_mode), pwd.getpwuid(s.st_uid).pw_name, grp.getgrgid(s.st_gid).gr_name, path)
            except (OSError, KeyError):
                continue


if __name__ == "__main__":
    entries = list(from_disk(sys.argv[1]) if len(sys.argv) > 1 else from_text("listing.txt"))
    suspicious = 0
    for e in entries:
        for remark in audit(e):
            suspicious += 1
            print(f"{e.letters} {e.mode:04o} {e.owner}:{e.group}  {e.path}\\n    {remark}")
    print(f"{len(entries)} entries, {suspicious} remarks")`, [
      ['if letter not in "-ST"', 'A capital S or T means that the special bit is set, but not the x below it.'],
      ['if user == entry.owner:', 'The owner is judged by the first group only. If it says no, a yes in the other groups does not help.'],
      ['if user == "root":', 'For the administrator nearly everything is allowed. Only starting a program needs an x somewhere.'],
      ['if kind == "l":', 'A link always shows all nine letters. What counts are the rights of the file it points to.'],
      ['if kind == "d" and mode & 0o1000', 'The t at the end: everybody may put files here, but may only remove their own.'],
      ['if mode & 0o022:', 'Others may put their own text into a program that people trust. Linux takes the s away when an ordinary user writes to the file, so this alone does not make them root. It does as soon as root starts the file, or somebody sets the s again.'],
      ['import grp', 'These two modules exist only on Linux and its relatives. They are loaded only when a real folder is read.'],
    ]) },
    { title: 'Let it search', text: 'Run `python permissions.py`. Compare the remarks with your own marks.', output: `-rw-r----- 0640 root:shadow  /etc/shadow
    looks secret, and the group shadow may read it
-rwsr-xr-x 4755 root:root  /usr/bin/passwd
    runs with the rights of root
-rwsrwxr-x 4775 root:staff  /usr/local/bin/print-labels
    runs with the rights of root
-rwsrwxr-x 4775 root:staff  /usr/local/bin/print-labels
    and others may replace what it does
-rw-r--r-- 0644 shop:shop  /srv/shop/.env
    looks secret, and everybody may read it
-rw-rw-rw- 0666 shop:shop  /srv/shop/prices.csv
    everybody may change it
drwxrwxrwx 0777 shop:shop  /srv/shop/upload
    everybody may change it
----r----- 0040 ben:bakers  /srv/recipes/secret-dough.txt
    looks secret, and the group bakers may read it
12 entries, 8 remarks` },
    { title: 'Judge the remarks', text: 'Eight remarks, and not all are faults. `/etc/shadow` belongs to a group of its own on many systems, and that is intended. `/usr/bin/passwd` must run as root, because it changes a file that only root may write. About the dough you have to ask Ben. The others deserve a repair. `print-labels` runs as root and can be rewritten by the whole group. The settings of the shop can be read by everybody. The price list can be changed by everybody, and so can the folder for uploads.' },
    { title: 'Prove the rules', text: 'Each line is a case that was worked out on paper. The first is the strangest: Ben owns a file, he is a member of the group that may read it, and he is refused.', code: source('test_permissions.py', `"""Rights worked out by hand, compared with the program."""
import stat

from permissions import Entry, audit, may

dough = Entry("----r-----", "ben", "bakers", "/srv/recipes/secret-dough.txt")
assert not may(dough, "ben", {"bakers"}, "r")      # the owner is refused, although his group may read
assert may(dough, "anna", {"bakers"}, "r")
assert not may(dough, "guest", set(), "r")
assert may(dough, "root", set(), "r")

for letters, mode in [("-rw-r--r--", 0o644), ("-rwxr-x---", 0o750), ("drwxrwxrwt", 0o1777), ("-rwsr-xr-x", 0o4755), ("-rwSr--r--", 0o4644), ("drwxr-sr-x", 0o2755), ("----------", 0)]:
    assert Entry(letters, "a", "a", "x").mode == mode, letters
    kind = stat.S_IFDIR if letters[0] == "d" else stat.S_IFREG
    assert stat.filemode(kind | mode) == letters

assert audit(Entry("drwxrwxrwt", "root", "root", "/tmp")) == []
assert audit(Entry("-rw-------", "anna", "anna", "/home/anna/.ssh/id_key")) == []
assert audit(Entry("lrwxrwxrwx", "root", "root", "/srv/current")) == []
assert len(audit(Entry("-rwsrwxr-x", "root", "staff", "/usr/local/bin/print-labels"))) == 2
print("all as worked out by hand")`, [['assert stat.filemode(kind | mode) == letters', 'The standard library can translate in the other direction. Both have to agree.']]), output: `all as worked out by hand` },
    { title: 'If you have a Linux system', text: 'Let the program read a folder of your own. These commands only look, and the second one shows the rights along the whole path to a file.', code: shell('Linux, reading only', `python3 permissions.py /srv
namei -l /etc/ssh/sshd_config
stat -c '%A %a %U:%G %n' /etc/passwd /tmp`, [['namei -l', 'A file can only be reached if every folder on the way has an x for you.']]) },
  ],
  explanation: [
    'The kernel does not collect rights. It asks which class you belong to, takes the first that fits, and reads three bits. This is quick, and it explains the case of Ben.',
    'For a folder the letters mean something else: r lists the names, w adds and removes entries, x lets you pass through. That is why the right to delete a file is a right on the folder, and not on the file.',
    'A search like this finds candidates. Whether a file is secret is not written in its rights. The program guesses from the name, and the last word is yours.',
  ],
  tests: [test('Run test_permissions.py', 'All cases hold, among them /tmp without a remark.'), test('Remove the t from /tmp in the list', 'A remark appears: everybody may change it, including the files of others.'), test('Change `print-labels` to -rwsr-xr-x', 'One of its two remarks disappears.'), test('Ask `may` for Ben, with the letters ----r-----', 'False. Then give the file to Anna: now Ben may read it.')],
  result: 'You read nine letters at a glance, and you have a program that goes through thousands of them and leaves you a handful of questions.',
  real: ['Linux knows more than nine letters: access lists for single people, capabilities in place of the s, and rules by SELinux or AppArmor. The program sees none of these.', 'Whether you reach a file also depends on every folder above it. The program judges each entry alone.', 'Distributions differ in what is normal. Compare with a fresh installation before you call something a fault.'],
  checked: 'Written and run with Python 3.12 on Windows, with the invented list. The outputs are copied. The part that reads a real folder, and the three commands, were not run, because no Linux is available here.',
  improvements: ['Print the shortest chmod that would repair each entry, but do not let the program run it.', 'Compare two lists: what became more open since last month?', 'Add access lists: a plus sign at the end of the letters says that there are some.', 'Follow the path to a file, and say at which folder somebody is stopped.'],
  report: ['Which folders were read, when, and with which rights', 'Each remark with letters, owner and group', 'Your judgement: intended, to be repaired, or to be asked about', 'The repair in one command, and how to undo it', 'What the search cannot see'],
  references: [cite('manInode', 'All bits of the mode, with their meaning for files and folders.'), cite('manChmod', 'Letters and numbers, and the special bits.'), cite('manCapabilities', 'What replaces the all-or-nothing of root.')],
} satisfies SecurityProject
