import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'inspect-file-hashes',
  objective: 'Write a program that takes the fingerprints of a folder, and later says exactly which files were changed, renamed, removed or added.',
  prerequisites: [need('Hashes and passwords', '/learn/hashing-and-passwords'), need('Lab: compare fingerprints of files', '/lab/defence/file-hashes'), need('Table: hashes, codes, password hashes', '/security/tables#hash-functions')],
  setup: ['Python 3, and nothing else.', 'An empty folder with three files: `make_folder.py`, `fingerprints.py` and `plant.py`.', 'Nothing of your own is touched. The practice files are written by the first program.'],
  safety: 'The program only reads the folder that it examines. The one file it writes is the list, under the name that you give it.',
  requirements: ['The fingerprint is SHA-256, read in pieces, so that a large file does not fill the memory.', 'The list is plain text that other programs understand.', 'Changed, renamed, missing and new files are told apart.', 'The program ends with an error code when something differs, so that another program can react.'],
  architecture: {
    label: 'One run writes the list, a later run compares. The list has to be kept away from the files.',
    nodes: { folder: ['Folder bakery', 0, 0, 'machines'], prog: ['fingerprints.py', 1, 0, 'code'], list: ['list.txt', 2, 0, 'logic'], away: ['A copy somewhere else', 3, 0, 'matter'], report: ['Report', 1, 1, 'connection'] },
    links: ['folder>prog: reads', 'prog<>list: make, check', 'list>away: by hand', 'prog>report'],
  },
  steps: [
    { title: 'Make something to watch', text: 'Five small text files of an invented bakery. They are written byte by byte, so that your fingerprints will be the same as the ones below.', code: source('make_folder.py', `"""Makes a small practice folder with five harmless files."""
from pathlib import Path

FILES = {
    "recipes/bread.txt": "500 g flour, 350 g water, 10 g salt, 3 g yeast\\n",
    "recipes/rolls.txt": "400 g flour, 240 g milk, 8 g salt, 5 g yeast\\n",
    "orders/monday.csv": "customer,loaves\\nSchool,40\\nCafe,12\\n",
    "orders/tuesday.csv": "customer,loaves\\nSchool,40\\nHotel,25\\n",
    "readme.txt": "Practice files of an invented bakery.\\n",
}
for name, text in FILES.items():
    path = Path("bakery") / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(text.encode())
print(f"{len(FILES)} files in the folder bakery")`, [['path.write_bytes', 'Bytes, not text. Otherwise Windows would write other line ends than Linux, and all fingerprints would differ.']]) },
    { title: 'Write the program', text: 'It has two jobs. `make` writes a list, `check` compares a folder with it. The comparison uses sets: names that are only in the old list, only in the new one, or in both.', code: source('fingerprints.py', `"""Fingerprints of a folder.
python fingerprints.py make  FOLDER LIST    writes the list
python fingerprints.py check FOLDER LIST    compares folder and list"""
import hashlib
import sys
from pathlib import Path


def fingerprint(path):
    digest = hashlib.sha256()
    with open(path, "rb") as file:
        while piece := file.read(65536):
            digest.update(piece)
    return digest.hexdigest()


def survey(folder):
    root = Path(folder)
    return {p.relative_to(root).as_posix(): fingerprint(p) for p in sorted(root.rglob("*")) if p.is_file()}


def read(name):
    lines = Path(name).read_text(encoding="utf-8").splitlines()
    return {line[66:]: line[:64] for line in lines}


def compare(old, new):
    gone, extra = sorted(old.keys() - new.keys()), sorted(new.keys() - old.keys())
    report = [("changed", name) for name in sorted(old.keys() & new.keys()) if old[name] != new[name]]
    for name in list(gone):
        twin = next((x for x in extra if new[x] == old[name]), None)
        if twin:
            report.append(("renamed", f"{name} is now {twin}"))
            gone.remove(name)
            extra.remove(twin)
    return report + [("missing", x) for x in gone] + [("new", x) for x in extra]


def main():
    if len(sys.argv) != 4 or sys.argv[1] not in ("make", "check"):
        sys.exit(__doc__)
    _, job, folder, name = sys.argv
    if not Path(folder).is_dir():
        sys.exit(f"{folder} is not a folder")
    now = survey(folder)
    if job == "make":
        Path(name).write_text("".join(f"{h}  {f}\\n" for f, h in now.items()), encoding="utf-8", newline="\\n")
        print(f"{len(now)} fingerprints written to {name}")
        return
    report = compare(read(name), now)
    for what, text in report:
        print(f"{what:8} {text}")
    print(f"{len(now)} files compared, {len(report)} differences" if report else f"{len(now)} files, all as in the list")
    print("fingerprint of the list itself:", fingerprint(name)[:16])
    sys.exit(bool(report))


if __name__ == "__main__":
    main()`, [
      ['while piece := file.read(65536)', 'A film of 20 GB is read in pieces of 64 KB. The result is the same as in one go.'],
      ['p.relative_to(root).as_posix()', 'The name within the folder, with forward slashes on every system.'],
      ['line[66:]: line[:64]', '64 characters of fingerprint, two spaces, and then the name. The tool sha256sum on Linux writes the same form.'],
      ['twin = next(', 'A missing name and a new name with the same fingerprint are most likely one file that was renamed.'],
      ['sys.exit(bool(report))', 'Ends with 1 if there are differences, and with 0 if there are none.'],
    ]) },
    { title: 'Take the fingerprints, and check at once', text: 'Run `python make_folder.py`, then `python fingerprints.py make bakery list.txt`. The check that follows must find nothing. If your first line in list.txt begins with 41e119314d78, your files are the same as mine, down to the last byte.' },
    { title: 'Plant four differences', text: 'One of each kind. In the first, 40 loaves become 46, which nobody would notice by reading.', code: source('plant.py', `"""Plants four differences, one of each kind."""
from pathlib import Path

folder = Path("bakery")
monday = folder / "orders/monday.csv"
monday.write_bytes(monday.read_bytes().replace(b"School,40", b"School,46"))
(folder / "recipes/rolls.txt").rename(folder / "recipes/buns.txt")
(folder / "orders/tuesday.csv").unlink()
(folder / "orders/friday.csv").write_bytes(b"customer,loaves\\nHotel,30\\n")
print("four differences planted")`) },
    { title: 'Check again', text: 'The first check was made before the changes, the second one after them.', output: `5 files in the folder bakery
5 fingerprints written to list.txt
5 files, all as in the list
fingerprint of the list itself: c3b64c820d9a7ee5
four differences planted
changed  orders/monday.csv
renamed  recipes/rolls.txt is now recipes/buns.txt
missing  orders/tuesday.csv
new      orders/friday.csv
5 files compared, 4 differences
fingerprint of the list itself: c3b64c820d9a7ee5` },
    { title: 'Take care of the list', text: 'Whoever can change the files can also change the list, if it lies next to them. Then everything fits again. Copy list.txt to a USB stick, or write down the sixteen characters at the end. They are the fingerprint of the list itself, and are short enough to compare by eye.' },
    { title: 'Compare with another tool', text: 'Windows has a program that calculates the same. It must agree with your list to the last character. On Linux it is `sha256sum bakery/readme.txt`.', code: shell('Windows, PowerShell or command prompt', `certutil -hashfile bakery\\readme.txt SHA256`) },
  ],
  explanation: [
    'A hash makes 256 bits out of any amount of data. If one bit of the file changes, about half of the 256 bits of the fingerprint change too. For “School,40” and “School,46” it is 136 of them.',
    'Finding a second file with the same SHA-256 fingerprint is out of reach for anyone today. For its older relatives MD5 and SHA-1, two files with the same fingerprint have been made on purpose. They still notice accidents, but no intention.',
    'The fingerprint says that something changed. It does not say who did it, when, or whether it was wrong. And it needs a trustworthy list: a comparison is worth exactly as much as the place where the list was kept.',
  ],
  tests: [test('Check the folder before planting anything', 'It reports 5 files, all as in the list, and the program ends with 0.'), test('Run plant.py, and check again', 'Four lines: changed, renamed, missing, new.'), test('Copy a file under a second name', 'It is reported as new, not as renamed, because the old name is still there.'), test('Change a file, and then make the list again', 'The check is silent. The fingerprint of the list is another one, and only your note of it gives the change away.')],
  result: 'A small guard for any folder: photos, a website, the evidence of an investigation. You know what it proves, and that its list has to live elsewhere.',
  real: ['Programs that watch the integrity of servers do the same, with thousands of files, and send the comparison to another machine.', 'They also keep rights and owners. This program notices only contents and names.', 'A list on a website that you download the file from protects against accidents. Against somebody who changed the website, only a signature helps.'],
  checked: 'Written and run with Python 3.12 on Windows. The output is copied from that run. The fingerprint of readme.txt was compared with the result of certutil, and was the same.',
  improvements: ['Leave out a folder, such as one with temporary files.', 'Keep size and date as well, and read only files in which one of them changed. Then think about what that would miss.', 'Sign the list. The page about signatures says how, and why a hash is not enough.', 'Run it every evening, and let it speak up only when something differs.'],
  report: ['What was watched, and since when', 'Which function was used, and why', 'The list, and the place where its copy is kept', 'Each difference with its kind, and whether it was expected', 'What such a check cannot show'],
  references: [cite('fips180', 'The definition of SHA-256.'), cite('nist80086', 'Why investigators take fingerprints of their copies.'), cite('manInode', 'Everything else that a file system keeps about a file.')],
} satisfies SecurityProject
