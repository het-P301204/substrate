import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'software-supply-chain',
  intro: {
    what: 'The way of software from many authors to your computer: who wrote the parts, who put them together, who could change something in between, and how a product can prove that nobody did.',
    why: 'Most of a program was written by people whom its makers have never met. Each of these parts runs with the full rights of the program. A single bad one is enough, and it arrives with an update that you asked for yourself.',
    problem: 'You cannot read two million lines. But you can know which parts are inside, take each only from one agreed place, notice every change, and be able to say within an hour whether a new hole concerns you.',
    where: 'In every project with a package manager, in container images, in the firmware of devices, and in the tools with which developers work.',
    engineer: 'Trust is unavoidable here. The aim is to make it visible: written down, checked by a machine, limited to what is needed, and quick to withdraw.',
  },
  simple: [
    { type: 'statement', text: 'A baker does not grow the wheat, mill the flour or keep the hens. But if the bread makes people ill, they come to the baker.' },
    'A good baker writes down where each ingredient comes from. If the mill calls and says that the flour from Tuesday was bad, it takes a minute to know which loaves are concerned. Without that list, all of them have to be thrown away, or none, and both are wrong.',
    'Software is baked in the same way. A program of two thousand lines of your own uses a library, which uses three others, and these use more. In the end several hundred people have worked on it. Nearly all of them mean well. But somebody can lose a password, sell a project, or give a package a name that differs from a famous one by a single letter.',
    'So there are three questions. **What is inside?** A list of ingredients answers it. In English it is called a software bill of materials, [[sbom|SBOM]]. **Is it what I meant?** A fingerprint that was written down on a quiet day answers it. **Where was it baked, and from which recipe?** A signed note from the bakery answers it. In this field the note is called provenance.',
    'None of these three proves that the software is good. They prove that you know what you have, and that nobody changed it on the way. That is a great deal.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Dependency', body: 'A piece of foreign software that yours needs.' },
      { name: 'Transitive dependency', body: 'A dependency of a dependency. You did not choose it, and you ship it all the same.' },
      { name: 'Registry', body: 'The public store from which a package manager fetches, for example npm for JavaScript or PyPI for Python.' },
      { name: 'Lock file', body: 'A list with the exact version and the fingerprint of every package, direct or not. Fixing versions like this is called pinning.' },
      { name: 'Bill of materials', body: 'A list of ingredients in a form that machines can read. SPDX and CycloneDX are the two common formats.', term: 'sbom' },
      { name: 'Provenance', body: 'A statement about how something was built: by whom, with which steps, from which source.' },
      { name: 'Code signing', body: 'A signature that says who released something, and that it has not been changed since.', term: 'code-signing' },
      { name: 'Reproducible build', body: 'From the same source, environment and instructions, anybody can produce the same file, bit by bit.' },
      { name: 'Software composition analysis', body: 'Comparing the list of ingredients with lists of known holes. SCA for short.' },
    ] },
    { type: 'table', id: 'chain-attacks' },
    'In the OWASP Top 10:2025 this subject stands in third place. In the survey that belongs to the list, half of those who answered put it first.',
  ],
  inside: [
    'Follow a small change in the shop program of the invented Northwind Bakery on its way to the server. At each station something could slip in, and at each there is one check that would notice.',
    { type: 'walk', title: 'From the keyboard to the server', diagram: {
      label: 'A developer sends code to a repository. A build server fetches it and packages from a registry, builds, signs and stores the result. The server checks before it runs it.',
      nodes: { dev: ['Developer', 0, 0, 'machines'], repo: ['Repository', 1, 0, 'code'], build: ['Build server', 2, 0, 'logic'], store: ['Store for images', 3, 0, 'matter'], registry: ['Public registry', 1, 1, 'connection'], proof: ['Provenance and SBOM', 2, 1, 'logic'], server: ['Shop server', 3, 1, 'machines'] },
      links: ['dev>repo', 'repo>build', 'registry>build', 'build>store', 'build>proof', 'proof>server: check', 'store>server'],
      frames: [{ name: 'Your own workshop', from: [2, 0], to: [3, 1] }],
    }, steps: [
      { title: 'Somebody writes', body: 'The change comes from Ada’s computer. If a stranger has her password, it comes from the stranger.', technical: 'Second factor with a key that cannot be phished, short-lived tokens, and no secrets lying in files on the laptop.', at: ['dev'] },
      { title: 'Somebody else reads', body: 'A colleague looks at the change before it counts.', technical: 'Protected branches: nobody can bring code in alone, not even an administrator. The rule is worth more than the signature on each commit.', at: ['dev', 'repo'] },
      { title: 'Ingredients are fetched', body: 'The build server needs eleven packages. It takes exactly the versions from the lock file and compares their fingerprints.', technical: 'Without fingerprints it would accept whatever the registry returns today. Names of internal packages are bound to the internal source, so that a public package with the same name has no chance.', at: ['registry', 'build'] },
      { title: 'It is built in a clean room', body: 'A fresh machine is started, builds, and is thrown away.', technical: 'The rules of the build are part of the repository and are reviewed like code. A step of the build cannot reach the key with which the result is signed.', at: ['repo', 'build'] },
      { title: 'A note is written', body: 'The build server signs: this image, from this source, with these steps. A list of ingredients is attached.', technical: 'Provenance contains the fingerprint of the result, so that note and image cannot be exchanged separately.', at: ['build', 'proof', 'store'] },
      { title: 'The server is suspicious', body: 'Before it starts the image, it checks the note: right signature, right source? If not, it does not start.', technical: 'This last step is often missing. A signature that nobody checks is decoration.', at: ['proof', 'store', 'server'] },
      { title: 'Months later', body: 'A hole becomes known in one of the eleven packages. A program finds it in the stored list, on the same day.', technical: 'The list is searched again whenever new holes are published, not only at the build.', at: ['proof', 'server'] },
    ] },
  ],
  deep: [
    ...simply(
      '**The wrong name.** You want “breadcalc” and type “bredcalc”. Somebody has hoped for exactly that, and has put a package with that name into the store. This is called typosquatting. The cure is to copy names and not type them, to look twice at a new package, and to let a program warn you.',
      '**The same name in two shops.** The bakery has an internal package “shopfront”. A stranger puts a package with the same name into the public store, with a higher version number. A careless package manager takes the higher one. This is dependency confusion. The cure is to tell it firmly which names come from inside.',
      '**The good package that turns bad.** A maintainer loses their password, or hands the project over to somebody friendly. The next version contains something extra. Nothing in your code has changed, and yet you now ship it. That is why you do not take new versions on the first day and without looking, unless they close a hole.',
      '**The seal and the note.** A seal says who packed the parcel. A note from the bakery says how it was made. You need both, and you need somebody who looks at them when the parcel arrives.',
      '**Baking twice.** If two people in two cities bake from the same recipe and get exactly the same loaf, down to the last crumb, then nobody has added anything in secret in either kitchen. With bread that is impossible. With software it can be done, with some care.',
    ),
    ...technically(
      '**How large is the exposure?** Suppose that each package has the same small chance of bringing something bad within a year, independently of the others. That is a crude model, and it shows why the number of parts matters:',
      { type: 'formula', tex: 'P = 1-(1-p)^{n}', inputs: [
        { symbol: 'p', name: 'chance for one package in a year', unit: '%', min: 0.001, max: 2, value: 0.1, log: true },
        { symbol: 'n', name: 'packages, direct and indirect', unit: '', min: 1, max: 2000, value: 700, log: true },
      ], result: { symbol: 'P', name: 'chance that at least one is bad', unit: '%', of: (v) => 100 * (1 - (1 - v.p / 100) ** v.n) }, say: (_, p) => `${p > 40 ? 'You should expect it, and be able to react.' : p > 5 ? 'Unlikely in any single year, likely over ten.' : 'A small risk. Few parts are the simplest protection.'} The chance for one package is an assumption, not a measurement.` },
      '**Fingerprints and names, checked by a program.** This one stops at four things: an unknown name, a name that is suspiciously close to a known one, a missing fingerprint, and changed content.',
      { type: 'code', language: 'python', title: 'names.py, before anything is installed', code: `import difflib, hashlib

KNOWN = {"breadcalc", "ovenclock", "recipe-parser", "shopfront"}      # what we meant to use
LOCK = {"breadcalc": hashlib.sha256(b"breadcalc 2.1.0").hexdigest()}  # written down on a quiet day

def check(name, content):
    if name not in KNOWN:
        near = difflib.get_close_matches(name, KNOWN, n=1, cutoff=0.8)
        return f"STOP: unknown name, very close to {near[0]}" if near else "STOP: unknown name"
    if name not in LOCK:
        return "STOP: no fingerprint written down yet"
    return "ok" if hashlib.sha256(content).hexdigest() == LOCK[name] else "STOP: content has changed"

for name, content in [("breadcalc", b"breadcalc 2.1.0"), ("breadcalc", b"breadcalc 2.1.0 "), ("bredcalc", b"?"), ("shopfront", b"?")]:
    print(f"{name:11}{check(name, content)}")

# breadcalc  ok
# breadcalc  STOP: content has changed
# bredcalc   STOP: unknown name, very close to breadcalc
# shopfront  STOP: no fingerprint written down yet`, notes: [
        { line: 4, text: 'A lock file does the same for every package. pip checks fingerprints with the option --require-hashes, and then insists on one for each package.' },
        { line: 8, text: 'Similar names are not proof of anything. They are a reason to ask a person.' },
        { line: 18, text: 'One added space at the end, and the fingerprint is another one.' },
      ] },
      '**SBOM formats.** SPDX comes from the Linux Foundation, CycloneDX from OWASP, where version 1.7 is also published as standard ECMA-424. Both describe parts, versions, licences, fingerprints and who depends on whom. A small piece of a CycloneDX list looks like this:',
      { type: 'code', language: 'json', title: 'Part of bom.json (invented package)', code: `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.7",
  "components": [
    { "type": "library", "bom-ref": "breadcalc", "name": "breadcalc", "version": "2.1.0",
      "purl": "pkg:pypi/breadcalc@2.1.0",
      "licenses": [ { "license": { "id": "MIT" } } ] }
  ],
  "dependencies": [
    { "ref": "shop", "dependsOn": [ "breadcalc" ] }
  ]
}`, notes: [
        { line: 6, text: 'A package URL: the store, the name and the version in one line. Tools compare it with lists of known holes.' },
        { line: 10, text: 'The graph. It answers the question who brought this in.' },
      ] },
      'A list of ingredients leads to many hits, and a good part of them does not matter, since the dangerous function is never called. A second kind of document, VEX, lets the maker say which holes really affect the product.',
      '**Signing without a key to lose.** With Sigstore, the signer proves an identity, for example that of a build job, and receives a certificate that is valid for a short time. The key is thrown away after one signature. The act of signing is recorded in a public log to which entries can only be added. Whoever checks looks at three things: the signature, whether the identity is the expected one, and whether the log contains the entry.',
      '**SLSA** puts provenance into levels. In its build track, level 1 means that a provenance exists, which helps against mistakes. Level 2 means that a hosted build service signs it, which reveals changes after the build. Level 3 means a hardened service, in which one build cannot influence another and no step can reach the signing key, which protects during the build. The current version is 1.2, and it adds a track for the source. A level describes how something was made. It says nothing about whether the code is good.',
      '**Reproducible builds** are the strongest answer to the question whether the build server itself was honest. The enemies are small: times written into files, the order of files, paths, random values. They have to be fixed or removed.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A container image', body: 'You add one program and get a whole small system with it. A scan of the image often finds more in the base than in your own part.', to: '/learn/containers' },
      { title: 'The firmware of a camera', body: 'A library from a maker of chips, which took it from somebody else, in a version from five years ago. Without a list nobody knows.', to: '/how-things-work/security-camera' },
      { title: 'An extension for the editor', body: 'It runs on the computer of the developer, next to all keys. It belongs to the supply chain, too.' },
      { title: 'A chip on a board', body: 'The same questions, one floor lower: who made it, who could exchange it, how do I check a delivery?', to: '/learn/designing-secure-hardware' },
    ] },
    'A real case. On 29 March 2024, CISA warned of malicious code in XZ Utils, a program for compressing data that is part of many Linux systems. The number is CVE-2024-3094.',
    { type: 'concepts', items: [
      { name: 'What was affected', body: 'Versions 5.6.0 and 5.6.1. According to the warning, the code could allow unauthorised access to affected systems.' },
      { name: 'What makes it special', body: 'The change did not come from outside. It came with the regular releases of the project itself, under the name that everybody trusted. A correct signature would not have helped.' },
      { name: 'What was advised', body: 'Going back to a version without it, such as 5.4.6, and searching the systems for signs of misuse.' },
      { name: 'Who was lucky', body: 'Whoever still used an older version, as stable distributions often do. New is not always safer. For a hole that is being used, waiting is wrong, and for everything else a few days of patience cost little.' },
      { name: 'What helps in general', body: 'A list of ingredients to answer “do we have it?” within minutes, builds from the reviewed source, and support for the few people who maintain such parts.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Eight things that make a supply chain trustworthy, from people and source to inventory and reaction.',
      nodes: { people: ['People and accounts', 0, 0, 'machines'], source: ['Source', 1, 0, 'code'], deps: ['Dependencies', 2, 0, 'connection'], build: ['Build', 3, 0, 'logic'], sign: ['Signature and provenance', 3, 1, 'logic'], sbom: ['Bill of materials', 2, 1, 'matter'], verify: ['Check at the target', 1, 1, 'logic'], react: ['Reaction', 0, 1, 'machines'] },
      links: ['people>source', 'source>deps', 'deps>build', 'build>sign', 'sign>sbom', 'sbom>verify', 'verify>react'],
    }, components: [
      { id: 'people', name: 'People and accounts', purpose: 'Decide what goes in.', how: 'A second factor for everybody who can publish, few with that right, and two pairs of eyes.', technical: 'npm calls the takeover of accounts by lost passwords the most common attack it sees, and recommends security keys.', inputs: 'Identity', outputs: 'Approved changes', connects: 'Source', topic: 'enterprise-security', fails: 'A tired volunteer hands a project over to the first friendly helper.' },
      { id: 'source', name: 'Source', purpose: 'The recipe.', how: 'History that cannot be rewritten, protected branches, no secrets in it.', inputs: 'Changes', outputs: 'One exact state', connects: 'People, build', topic: 'application-security', fails: 'A key is in the history, and the project becomes public.' },
      { id: 'deps', name: 'Dependencies', purpose: 'The ingredients of others.', how: 'Few, known, with exact versions and fingerprints, from one agreed source.', technical: 'Before you add one: is it maintained, by how many, how many more does it bring, and could twenty lines of your own replace it?', inputs: 'A wish', outputs: 'Packages', connects: 'Registry, build', topic: 'software-supply-chain', fails: 'Typosquatting, confusion of names, a poisoned update.' },
      { id: 'build', name: 'Build', purpose: 'Turns a recipe into a product.', how: 'Automatic, on a fresh machine, with rules that are reviewed.', technical: 'It has access to everything and is often protected worse than what it builds. Treat it like a production server.', inputs: 'Source and packages', outputs: 'An artefact', connects: 'Signature', topic: 'containers', fails: 'Something is added here, and nobody compares source and product.' },
      { id: 'sign', name: 'Signature and provenance', purpose: 'Say who built it, and from what.', how: 'The build service signs a statement that contains the fingerprint of the product.', inputs: 'Artefact', outputs: 'A statement', connects: 'Check at the target', topic: 'key-management', fails: 'The key lies in a variable that each step of the build can read.' },
      { id: 'sbom', name: 'Bill of materials', purpose: 'Says what is inside.', how: 'Created at each build, stored with the product, searched again every day.', inputs: 'Packages', outputs: 'A list', connects: 'Lists of known holes', topic: 'software-supply-chain', fails: 'It is made once for a customer, and never read again.' },
      { id: 'verify', name: 'Check at the target', purpose: 'Refuses what cannot prove its origin.', how: 'Before starting, the server or the device checks signature, identity and version.', inputs: 'Product and statement', outputs: 'Yes or no', connects: 'Reaction', topic: 'secure-boot', fails: 'The check is switched off “for now” during an outage.' },
      { id: 'react', name: 'Reaction', purpose: 'Repairs quickly when a part turns out to be bad.', how: 'Search the lists, decide, update, and look for signs that it was used.', technical: 'Practise with an old example: how long does it take to say where package X runs?', inputs: 'A warning', outputs: 'An update', connects: 'People', topic: 'incident-response', fails: 'The search alone takes a week.' },
    ] },
  ],
  system: [
    'A device that checks its firmware before it starts is the last link of the same chain. Secure boot answers whether the maker released this image. The supply chain answers what the maker put in. If the maker signs a poisoned library, the device will start it with a clear conscience. That is why both are needed, and why a signature at the end does not repair a careless beginning.',
    { type: 'mermaid', label: 'A new version of a dependency appears. If it closes a hole that is being used, test and install quickly. Otherwise wait some days, read the changes, test, install for a few, then for all.', caption: 'A calm way to deal with updates.', code: `flowchart TD
  A["New version of a part"] --> B{"Closes a hole<br/>that concerns us?"}
  B -- "yes, being used" --> C["Test and install<br/>within days"]
  B -- no --> D["Wait a few days,<br/>read what changed"]
  D --> E["Update the lock file,<br/>second person reads"]
  C --> E
  E --> F["Build, sign, list"]
  F --> G["To a few first, then to all"]` },
    ...simply('Even at home the thinking helps. Take programs from their maker or from the store of your system, not from the third result of a search. And uninstall what you do not use.'),
    ...technically('For known holes, combine three numbers and one fact: the severity by CVSS, the estimate of EPSS for exploitation in the next 30 days, whether the hole stands in CISA’s catalogue of those already used, and whether your program calls the affected part at all. The last one often decides, and no list can tell you.'),
  ],
  security: [
    'A threat model for the bakery’s program. Worth protecting: the program that customers run, the keys on the build server, and the good name. From whom: thieves who spread poisoned packages widely and take what they find, rarely somebody who wants exactly this bakery. The main entrances are the accounts of developers, the packages, and the build server.',
    'What to do first? In this order.',
    { type: 'concepts', items: [
      { name: '1. Lock file with fingerprints', body: 'Half an hour of work. From then on nothing changes unnoticed.' },
      { name: '2. Second factor for all who can publish', body: 'Registry, repository, cloud.' },
      { name: '3. Remove what is not used', body: 'The safest dependency is the one that is gone.' },
      { name: '4. A list for each release', body: 'Created automatically, compared daily with known holes.' },
      { name: '5. A clean build', body: 'Fresh machine, short-lived credentials, scripts at installation switched off where that works.' },
      { name: '6. Sign, and check', body: 'Both, or neither is worth the effort.' },
      { name: '7. Reproduce', body: 'For what matters most, let a second place build it and compare.' },
    ] },
    'What remains is the case of XZ: the project itself is deceived, from inside, over a long time. Against that only slower means help. Many eyes, projects with more than one maintainer, and systems in which a compression library has no rights that would interest a thief.',
  ],
  takeaways: [
    'Every part that you use runs with the rights of your program, whoever wrote it.',
    'Fix versions and fingerprints. Then a change is a decision and not a surprise.',
    'A bill of materials answers “are we affected?” within minutes.',
    'A signature says who released it, provenance says how it was built. Neither says that it is good.',
    'A proof that nobody checks at the target protects nothing.',
    'Fewer dependencies are the cheapest protection.',
  ],
  check: { questions: [
    ask('signed', 'concept', 'A package has a valid signature from its maintainer. What do you know now?',
      wrong('That it contains no harmful code', 'The case of XZ shows the opposite. Harmful code came with regular releases.'),
      right('That the holder of this identity released it, and that it was not changed since', 'Origin and integrity. The content still has to be trusted or examined.'),
      wrong('That it has no known holes', 'For that you compare the version with lists of holes.')),
    ask('confusion', 'scenario', 'Your internal package “shopfront” suddenly comes from the public registry, in version 99.0. What happened, most likely?',
      wrong('A colleague published it by mistake', 'Possible, and version 99.0 is an odd number for a mistake.'),
      wrong('The registry has a fault', 'It delivered what it was asked for, from a stranger with the same name.'),
      right('Dependency confusion: a stranger used the same name with a higher number', 'Bind internal names to the internal source, and treat the machine that installed it as compromised.')),
    ask('slsa', 'choice', 'What does level 3 of the SLSA build track add to level 2?',
      right('Protection during the build: builds cannot influence each other or reach the signing key', 'Level 2 reveals changes after the build. Level 3 makes changes during it much harder.'),
      wrong('A review of the code by experts', 'The build track says nothing about the quality of the code.'),
      wrong('A longer key', 'The length of the key is not what separates the levels.')),
    ask('patience', 'scenario', 'A library releases a new version with prettier colours. Another releases one that closes a hole which is already being used. Both arrive today. What do you do?',
      wrong('Install both at once, since new is safe', 'New versions have brought poisoned code more than once. The colours can wait.'),
      right('Test and install the repair quickly, and let the other wait some days', 'The risk of waiting is large for one and nearly zero for the other.'),
      wrong('Install neither before the next quarter', 'Then a hole that is being used stays open for months.')),
    ponder('draw', 'practice', 'Draw the way of one library into a program of yours. Put one check at each station, and mark those that you have today.', 'An example with five stations. The author writes: I cannot check that, but I can see whether the project is alive and has more than one maintainer. The registry stores: I copy the name from the project’s own page. The download: the lock file contains the fingerprint, and the installation stops if it differs. My computer: the installation runs without scripts and without my keys within reach. My program: a tool compares the list with known holes each week. In honesty, many people have today only the second and perhaps the third. The next step that costs least is usually the lock file, and after that a reminder to look at the list.'),
    ponder('hour', 'scenario', 'It is ten o’clock. A hole in a widely used library has been published. By eleven your manager wants to know whether you are affected. What do you need, and what do you do if you do not have it?', 'With stored lists of ingredients it is one search: all products, all versions, the name of the library, and the answer contains where it runs. Then you check whether the affected function is reachable from outside. Without lists you have to search the lock files of all projects, look into the images that are running, and ask the makers of bought products, whose answer will not arrive by eleven. Say honestly what you know and what you do not, begin with the systems that face the internet, and put a filter in front of them where that is possible. In the evening, write down how long the search took. That number is the best argument for the list.'),
  ] },
  related: [
    { label: 'Look into a dependency tree', to: '/lab/defence/dependency-tree', why: 'Eleven packages, one of them with an odd name.' },
    { label: 'A software factory', to: '/visualizations/software-factory', why: 'Six stations, six ways in.' },
    { label: 'The XZ backdoor', to: '/security/flaws#xz', why: 'The case on six points, with sources.' },
    { label: 'Trivy', to: '/security/toolkit#trivy', why: 'Lists what is inside an image, and compares.' },
    { label: 'From source to firmware', to: '/learn/from-source-to-firmware', why: 'What a build does, step by step.' },
    { label: 'Containers', to: '/learn/containers', why: 'The parcels in which most software travels.' },
    { label: 'What is my program made of?', to: '/security/projects/supply-chain-assessment', why: 'Write the list for a folder of your own.' },
  ],
  references: [
    cite('owaspA03', 'Software supply chain failures in the edition of 2025, their forms and remedies.'),
    cite('slsa12', 'The levels of the build track, here in version 1.0. Version 1.2 is the current one.'),
    cite('sigstore', 'Signing with an identity, a short-lived certificate and a public log.'),
    cite('cyclonedx', 'The parts of a CycloneDX list, and its standard ECMA-424.'),
    cite('spdx', 'What SPDX describes, and what it leaves out.'),
    cite('npmTypos', 'Lost accounts, similar names and confusion of names, seen by the operator of a registry.'),
    cite('reproducible', 'When a build may be called reproducible.'),
    cite('xzAdvisory', 'Affected versions of XZ Utils, and the advice to go back.'),
  ],
} satisfies Lesson
