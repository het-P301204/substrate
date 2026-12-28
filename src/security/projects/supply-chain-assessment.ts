import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'supply-chain-assessment',
  objective: 'Find out what a program is really made of: every package, how it got in, whether its file is the expected one, whether a hole is known, and whether its name only looks familiar. Write the list of ingredients in a form that other programs understand.',
  prerequisites: [need('Software supply chain', '/learn/software-supply-chain'), need('Experiment: look into a dependency tree', '/lab/defence/dependency-tree'), need('Drawing: a software factory', '/visualizations/software-factory'), need('Table: attacks on the supply chain', '/security/tables#chain-attacks'), need('Project: fingerprints of files', '/security/projects/inspect-file-hashes')],
  setup: ['Python 3, without any library.', 'An empty folder with `sample.py`, `assess.py` and `mine.py`.', 'Later: a project of your own that has a lock file.'],
  safety: 'Nothing is installed, and no package is started. Do not install a package with a suspicious name “to have a look”: many run a program of their own while they are being installed.',
  requirements: ['The assessment only reads.', 'For each finding, the way in is named: who wanted this package, or who brought it along.', 'Five questions are asked of every package: right file, known hole, right source, look-alike name, fingerprint written down.', 'The list of ingredients is written in the CycloneDX format, with fingerprints and dependencies.', 'The report separates what must be done today from what can wait.'],
  architecture: {
    label: 'The lock file says what should be there, the folder what is there. Three more lists help to judge. Two results come out: findings, and a list of ingredients.',
    nodes: { wanted: ['Wanted: five packages', 0, 0, 'logic'], lock: ['Lock file: ten, with fingerprints', 1, 0, 'code'], folder: ['Folder with the files', 0, 1, 'matter'], assess: ['Assessment', 1, 1, 'code'], known: ['Known holes', 0, 2, 'connection'], inside: ['Names that are ours', 1, 2, 'logic'], notes: ['Findings with the way in', 2, 0, 'logic'], bill: ['List of ingredients', 2, 1, 'code'] },
    links: ['wanted>lock', 'lock>assess', 'folder>assess', 'known>assess', 'inside>assess', 'assess>notes', 'assess>bill'],
  },
  steps: [
    { title: 'Write a shop with ten packages', text: 'The shop asks for five packages. They bring five more. Six things are wrong with them, and the comments in the file give most of them away, so do not read it too closely.', code: source('sample.py', `"""Writes a small project for practice. Every package, company and hole in it is invented."""
import hashlib
import json
from pathlib import Path

PACKAGES = {  # name: version, needs, source
    "webframe": ("4.2.1", ["routeline", "jsonlet", "colourlog"], "registry"),
    "routeline": ("2.0.3", [], "registry"),
    "jsonlet": ("0.9.3", [], "registry"),
    "colourlog": ("1.1.0", ["termcolours"], "registry"),
    "termcolours": ("3.0.0", [], "registry"),
    "northwind-prices": ("9.9.9", [], "registry"),      # an internal package, suddenly from the public registry
    "datelib": ("5.4.0", ["tzlist"], "registry"),
    "tzlist": ("2026.2", [], "registry"),
    "datelibb": ("1.0.0", [], "registry"),              # one letter too many
    "httpling": ("1.2.0", ["jsonlet"], "registry"),
}
Path("shop/vendor").mkdir(parents=True, exist_ok=True)
lock = {}
for name, (version, needs, source) in PACKAGES.items():
    data = f"package {name} {version}, invented\\n".encode()
    Path(f"shop/vendor/{name}.pkg").write_bytes(data)
    lock[name] = {"version": version, "needs": needs, "source": source, "sha256": hashlib.sha256(data).hexdigest()}
del lock["tzlist"]["sha256"]                            # nobody wrote it down
Path("shop/vendor/colourlog.pkg").write_bytes(b"package colourlog 1.1.0, invented, and one line more\\n")
Path("shop/wanted.json").write_text(json.dumps(["webframe", "datelib", "datelibb", "httpling", "northwind-prices"], indent=1))
Path("shop/lock.json").write_text(json.dumps(lock, indent=1))
Path("shop/internal.json").write_text(json.dumps({"northwind-prices": "intern"}))
Path("shop/advisories.json").write_text(json.dumps([
    {"id": "EXAMPLE-1", "package": "httpling", "before": "1.3.0", "severity": "high", "text": "a long header line overwrites memory"},
    {"id": "EXAMPLE-2", "package": "jsonlet", "before": "0.9.5", "severity": "medium", "text": "a deep structure stops the program"},
    {"id": "EXAMPLE-4", "package": "routeline", "before": "2.0.0", "severity": "high", "text": "a path can leave its folder"}]))
print(len(PACKAGES), "packages written to shop/")`, [
      ['"northwind-prices": ("9.9.9"', 'The company’s own package, with a suspiciously high number, from the public registry. This is called dependency confusion.'],
      ['"datelibb"', 'The classic slip of the finger, waiting for somebody who makes it.'],
      ['and one line more', 'After the lock file was written, the file changed.'],
      ['"before": "2.0.0"', 'A hole that is already repaired here. The assessment must stay silent about it.'],
    ]) },
    { title: 'Write the assessment', text: 'The program first finds the shortest way in for each package. Then it asks its five questions. At the end it writes the list of ingredients.', code: source('assess.py', `"""What is this project made of, and what is wrong with it? Reads files, installs nothing, runs nothing."""
import hashlib
import json
import sys
from difflib import SequenceMatcher
from pathlib import Path


def number(version):
    return tuple(int(part) for part in version.split("."))


def ways(lock, wanted):
    """For each package the shortest way in. Whoever is on no way is there without a reason."""
    found, queue = {name: [name] for name in wanted}, list(wanted)
    while queue:
        name = queue.pop(0)
        for other in lock[name]["needs"]:
            if other not in found:
                found[other] = found[name] + [other]
                queue.append(other)
    return found


def alike(one, other):
    """Close enough to be a slip of the finger, or of the eye."""
    return one != other and SequenceMatcher(None, one, other).ratio() > 0.85


def assess(folder):
    folder = Path(folder)
    wanted, lock, internal, advisories = (json.loads((folder / f"{f}.json").read_text()) for f in ("wanted", "lock", "internal", "advisories"))
    way, notes = ways(lock, wanted), []
    for name, entry in lock.items():
        say = lambda level, text: notes.append((level, name, text, " > ".join(way.get(name, ["nobody asked for it"]))))
        file = folder / "vendor" / f"{name}.pkg"
        if "sha256" not in entry:
            say("medium", "no fingerprint in the lock file")
        elif hashlib.sha256(file.read_bytes()).hexdigest() != entry["sha256"]:
            say("high", "the file is not the one in the lock file")
        for hole in advisories:
            if hole["package"] == name and number(entry["version"]) < number(hole["before"]):
                say(hole["severity"], f"{hole['id']}: {hole['text']}, repaired in {hole['before']}")
        if name in internal and entry["source"] != internal[name]:
            say("high", f"an internal name, but it came from: {entry['source']}")
        for other in lock:
            if alike(name, other) and (len(name), name) > (len(other), other):
                say("high", f"the name is almost {other}")
    return lock, way, sorted(notes, key=lambda n: ["high", "medium", "low"].index(n[0]))


def bill(lock):
    """A list of ingredients in the form of CycloneDX, with the fields that every reader expects."""
    parts = []
    for name, entry in lock.items():
        part = {"type": "library", "bom-ref": f"{name}@{entry['version']}", "name": name, "version": entry["version"]}
        if "sha256" in entry:
            part["hashes"] = [{"alg": "SHA-256", "content": entry["sha256"]}]
        parts.append(part)
    needs = [{"ref": f"{n}@{e['version']}", "dependsOn": [f"{o}@{lock[o]['version']}" for o in e["needs"]]} for n, e in lock.items()]
    return {"bomFormat": "CycloneDX", "specVersion": "1.7", "version": 1, "components": parts, "dependencies": needs}


if __name__ == "__main__":
    lock, way, notes = assess(sys.argv[1])
    Path("bill.cdx.json").write_text(json.dumps(bill(lock), indent=1))
    print(f"{len(lock)} packages, {sum(len(w) == 1 for w in way.values())} wanted, {sum(len(w) > 1 for w in way.values())} came along")
    for level, name, text, path in notes:
        print(f"{level:<7} {name:<17} {text}\\n{'':<8}way in: {path}")`, [
      ['return tuple(int(part)', 'Versions compared as numbers, part by part. Real version rules are longer than this.'],
      ['def ways(lock, wanted)', 'A search that goes outwards step by step, so the first way found is the shortest.'],
      ['SequenceMatcher(None, one, other).ratio() > 0.85', 'How much two names have in common, from 0 to 1. At 0.85 it finds one letter too many, and one exchanged letter in names of seven letters or more. Shorter names need a different rule.'],
      ['(len(name), name) > (len(other), other)', 'Reports each pair once. If both names are equally long, the program cannot know which one is the copy, so look at both.'],
      ['if name in internal and', 'Only you can write this list. No public service knows which names are yours.'],
      ['"bomFormat": "CycloneDX"', 'The common form for a list of ingredients. SPDX is the other one.'],
    ]) },
    { title: 'Run it', text: 'Six findings about ten packages. Look at the ways in: three of the six packages were never asked for.', code: shell('Run', 'python sample.py\npython assess.py shop'), output: `10 packages, 5 wanted, 5 came along
high    colourlog         the file is not the one in the lock file
        way in: webframe > colourlog
high    northwind-prices  an internal name, but it came from: registry
        way in: northwind-prices
high    datelibb          the name is almost datelib
        way in: datelibb
high    httpling          EXAMPLE-1: a long header line overwrites memory, repaired in 1.3.0
        way in: httpling
medium  jsonlet           EXAMPLE-2: a deep structure stops the program, repaired in 0.9.5
        way in: webframe > jsonlet
medium  tzlist            no fingerprint in the lock file
        way in: datelib > tzlist` },
    { title: 'Decide what happens today', text: 'The first three are not holes. They are signs that something foreign may be inside already. They come first, although no list of known holes mentions them.', output: `Today, before anything else is built
  colourlog         stop builds, keep the changed file, find out who changed it and when
  northwind-prices  remove; fetch it from our own source; ask what ran on which machines
  datelibb          remove; nobody can say why it is there

This week
  httpling          update to 1.3.0, test the shop
  jsonlet           comes with webframe: update webframe, or pin 0.9.5

This month
  tzlist            write the lock file again, with a fingerprint for everything
  rule              own names only from our own source, in the settings of the package manager
  rule              a new package needs a second person who says yes` },
    { title: 'Look at the list of ingredients', text: 'The file `bill.cdx.json` contains every package with its fingerprint, and who needs whom. Give it to somebody who runs your shop. When a hole becomes known next year, they can look up in a minute whether they are affected, without asking you.', output: `{
 "bomFormat": "CycloneDX",
 "specVersion": "1.7",
 "version": 1,
 "components": [
  {
   "type": "library",
   "bom-ref": "webframe@4.2.1",
   "name": "webframe",
   "version": "4.2.1",
   "hashes": [ { "alg": "SHA-256", "content": "daea3e60…" } ]
  },
  …` },
    { title: 'Ask your own Python', text: 'This small program lists what is installed on your computer, and looks for names that are nearly equal. Expect a surprise about the number.', code: source('mine.py', `"""How many packages live in this Python, and do any two names look alike? Only reads."""
from importlib.metadata import distributions

from assess import alike

names = sorted({d.metadata["Name"].lower() for d in distributions()})
print(len(names), "packages")
for one in names:
    for other in names:
        if (len(one), one) > (len(other), other) and alike(one, other):
            print("look twice:", one, "and", other)`, [
      ['distributions()', 'Every installed package, as Python itself sees it. Nothing is changed.'],
    ]) },
  ],
  explanation: [
    'A lock file answers one question: is this the same thing as last time? That is a strong protection against changes, and none against a package that was bad on the first day. For that, a person has to look once.',
    'Most packages are nobody’s decision. They came along with another one. That is why the way in belongs to the finding: a package that you never asked for can only be repaired by the one that brought it.',
    'Known holes are the easy part, because others have already found them. A changed file, a wrong source and a strange name are found by no list. They need rules of your own.',
  ],
  tests: [
    test('Run both programs.', 'Six findings: four high, two medium. `routeline` does not appear, although a hole is known: version 2.0.3 is repaired.'),
    test('Write `colourlog.pkg` again without the additional line.', 'Its finding disappears. The fingerprint fits.'),
    test('Lower the limit for names from 0.85 to 0.5.', 'A second pair appears, `termcolours` and `colourlog`, which only share a word. In a project with hundreds of packages the list would be long. Look-alikes need a human at the end.'),
    test('Add `"tzlist"` to `wanted.json`.', 'The way in becomes shorter: `tzlist` alone. Now it is your decision, and your duty.'),
    test('Write a version as `2.0.0-rc1`.', 'The program stops with an error. Better than comparing wrongly without a word. A real tool knows these forms.'),
  ],
  result: 'Six findings with their ways in, a list of work sorted by day, week and month, and a list of ingredients that other tools can read.',
  report: ['Which project was examined, at which state, with a fingerprint of the lock file.', 'The number of packages: asked for, and brought along.', 'Findings with the way in, the evidence and the decision.', 'What had to be stopped at once, and who was told.', 'The list of ingredients as a file.', 'Three rules for the future, with the person who looks after each.'],
  real: ['Tools such as Trivy and Grype compare with public databases that are updated every day. Your list has three lines.', 'A list of ingredients that was made from a lock file does not know what was copied into the source by hand.', 'A signature or a proof of origin, as SLSA describes it, also tells who built a package and from what. The model has only fingerprints.', 'Even a perfect list does not help against somebody who wins the trust of a project over years. See [the XZ Utils backdoor](/security/flaws#xz).'],
  checked: 'All three programs were run with Python 3.12 on Windows 11, and the outputs are the real ones. The list of ingredients was compared by hand with the required fields of the official CycloneDX 1.7 schema: all are there, and none is unknown. It was not sent through a full validator. The limit for names was tried with exchanged letters as well. All packages and holes are invented.',
  improvements: ['Read a real lock file, such as `package-lock.json`, in place of the invented one.', 'Add the age of each package and the number of its maintainers as questions six and seven.', 'Compare two lists of ingredients, and show only what is new since last week. That list is short enough to read.', 'Run the assessment before every build, and let findings with “high” stop it.'],
  references: [cite('cyclonedx', 'The format of the list of ingredients.'), cite('cisaSbom', 'What a list of ingredients is for, and who should have one.'), cite('slsa12', 'Levels of proof of where a package was built.'), cite('npmTypos', 'A registry about names that differ by a slip of the finger.'), cite('owaspA03', 'Supply chain failures in the OWASP Top 10:2025.')],
} satisfies SecurityProject
