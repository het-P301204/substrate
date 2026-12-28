import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'network-automation',
  intro: {
    what: 'Network automation means that you describe a network as data, and programs do the rest: they write the settings of every device, check them before and after, and put them in place.',
    why: 'Forty switches with three hundred lines each are twelve thousand lines. People make typing mistakes in them, and nobody notices until the day on which something fails.',
    problem: 'A script repeats a mistake as fast as it repeats a success. In one minute it can lock you out of a hundred devices. So the more important half of automation is checking, and a way back.',
    where: 'In companies with more than a handful of devices, at providers, and in every cloud, where a network can only be described and never plugged in.',
    engineer: 'You need little for a beginning: a text file, a template and forty lines of Python. The ideas behind it, desired state, validation and small steps, are the same as in the large tools.',
  },
  simple: [
    { type: 'statement', text: 'A good cook writes the recipe down. Then everybody can cook the dish, and everybody can see what was changed.' },
    'Without a recipe, one adds salt “until it is right”. The dish turns out a little different each time, and only one person knows how. Many networks have grown like that. Someone sat down at a switch, typed some lines, and went home. Two years later nobody knows why port 14 is special.',
    'With automation you first write down **what** the network should be. There are three networks: staff, guests, cameras. These switches exist. This port belongs to that one. This description is a plain text file.',
    'A program takes a form with gaps, fills in the values, and out come the settings for every switch, all in the same style. If you add a fourth network, you change one line and not forty devices.',
    'Then a second program looks for nonsense, before anything reaches a device. Do two networks use the same addresses? Does a cable have only one end? If it finds something, everything stops. Finding a mistake on paper costs a minute.',
    'And then comes patience. First one switch, then a look at whether all is well, then five, then the rest. And always with a way back.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Source of truth', body: 'The one place that says how the network should be. If a device differs from it, the device is wrong.' },
      { name: 'JSON', body: 'A text format for data: names with values, lists, nested as deep as you like. Strict and easy for programs.' },
      { name: 'YAML', body: 'The same kind of data, written with indentation. Easier for people, with a few traps.' },
      { name: 'Template', body: 'A text with gaps that a program fills in.' },
      { name: 'Idempotent', body: 'A step that may be repeated without doing anything a second time.', term: 'idempotent' },
      { name: 'Version control', body: 'A store for text that keeps every change with its author, time and reason. Git is the usual one.' },
      { name: 'Infrastructure as code', body: 'Networks and servers are described in files, reviewed, tested and built from them.' },
      { name: 'API', body: 'A door for programs. A device answers in data, and not in text made for eyes.' },
    ] },
    'The same small piece in both formats:',
    { type: 'code', language: 'text', title: 'JSON and YAML', code: '{ "vlans": { "staff": { "id": 10, "subnet": "10.1.10.0/24" },\n             "guests": { "id": 20, "subnet": "10.1.20.0/24" } } }\n\n# the same in YAML\nvlans:\n  staff:  { id: 10, subnet: 10.1.10.0/24 }\n  guests:\n    id: 20\n    subnet: 10.1.20.0/24', notes: [
      { line: 1, text: 'JSON has quotation marks round every name, and no comments.' },
      { line: 4, text: 'In YAML a line that begins with # is a comment. You can write down why something is as it is.' },
      { line: 7, text: 'What is indented belongs to the line above. One space too many changes the meaning, and tabs are not allowed for it.' },
      { line: 8, text: 'Some values look like something else. In older versions, a bare `no` was read as “false”. Put texts into quotation marks if in doubt.' },
    ] },
  ],
  inside: [
    'A small office with three switches in a triangle. From a changed line to a changed network:',
    { type: 'walk', title: 'One change on its way', diagram: {
      label: 'An engineer changes a description in version control. Checks and a generator run, a person approves, the change goes to one device, is tested, and then to the rest.',
      nodes: { person: ['Engineer', 0, 0, 'machines'], repo: ['Version control', 1, 0, 'logic'], check: ['Checks', 2, 0, 'code'], gen: ['Generator', 2, 1, 'code'], review: ['Second person', 1, 1, 'machines'], first: ['First switch', 1, 2, 'connection'], rest: ['All others', 2, 2, 'connection'], test: ['Tests afterwards', 0, 2, 'code'], back: ['Way back', 0, 1, 'logic'] },
      links: ['person>repo', 'repo>check', 'check>gen', 'gen>review', 'review>first', 'first>test', 'first>rest', 'test>back', 'back>person'],
    }, steps: [
      { title: 'Change one line', body: 'The engineer wants a network for cameras. She adds it to the description, and writes one sentence about why.', technical: 'On a branch in Git. The running network is still untouched.', at: ['person', 'repo'] },
      { title: 'Checks run by themselves', body: 'A program reads the description and looks for contradictions. It takes a second.', at: ['repo', 'check'] },
      { title: 'New settings, and the difference', body: 'The generator writes the settings of all switches. Shown is only what differs from today.', technical: 'A difference of 12 lines is read carefully. A difference of 900 lines, when you expected 12, is a warning in itself.', at: ['check', 'gen'] },
      { title: 'Another pair of eyes', body: 'A colleague reads the difference and agrees, or asks.', at: ['gen', 'review'] },
      { title: 'One switch first', body: 'The change goes to a single switch with few users.', technical: 'If the device knows a “confirmed commit”, it goes back by itself unless you confirm within some minutes. That also helps when you have locked yourself out.', at: ['review', 'first'] },
      { title: 'Test, not hope', body: 'A program tests: do the neighbours still answer, are all the old networks there, does the new one work?', at: ['first', 'test'] },
      { title: 'The rest, or back', body: 'If all is well, the others follow in groups. If not, the last version is put back, and the reason is sought in peace.', at: ['test', 'back', 'rest'] },
    ] },
    'The two programs in the middle are shorter than one might think. First the generator. It reads the description from `network.json`, with three VLANs and three switches in a triangle:',
    { type: 'code', language: 'python', title: 'generate.py, from data to configuration (run with Python 3.12)', code: 'import json\nfrom string import Template\n\nACCESS = Template("""interface $port\n  description $name\n  switchport mode access\n  switchport access vlan $vlan\n""")\nTRUNK = Template("""interface $port\n  description to $peer\n  switchport mode trunk\n  switchport trunk allowed vlan $vlans\n""")\n\ndef config(name, net):\n    ids = {k: v["id"] for k, v in net["vlans"].items()}\n    allowed = ",".join(str(i) for i in sorted(ids.values()))\n    out = [f"hostname {name}\\n"]\n    out += [f"vlan {i}\\n  name {k}\\n" for k, i in ids.items()]\n    sw = net["switches"][name]\n    out += [ACCESS.substitute(port=p, name=v, vlan=ids[v]) for p, v in sw["access"].items()]\n    out += [TRUNK.substitute(port=p, peer=q, vlans=allowed) for p, q in sw["trunks"].items()]\n    return "".join(out)\n\nif __name__ == "__main__":\n    net = json.load(open("network.json"))\n    for name in net["switches"]:\n        with open(f"{name}.cfg", "w") as f:\n            f.write(config(name, net))\n    print(config("sw3", net))', notes: [
        { line: 4, text: 'The form of the text stands in one place. Everything that changes is a `$name`. The style resembles that of common switches, and belongs to no particular one.' },
        { line: 17, text: 'Every trunk carries exactly the VLANs that exist. Nobody has to remember it when a fourth is added.' },
        { line: 15, text: 'A function from data to text. It touches no device, so it can be tested as often as you like.' },
        { line: 28, text: 'One file for each switch. These files are generated, so nobody edits them by hand.' },
      ] },
  ],
  deep: [
    ...simply(
      'What does the generator write for the third switch? This:',
      { type: 'code', language: 'text', title: 'sw3.cfg, written by the program', code: 'hostname sw3\nvlan 10\n  name staff\nvlan 20\n  name guests\nvlan 30\n  name cams\ninterface 1\n  description cams\n  switchport mode access\n  switchport access vlan 30\ninterface 24\n  description to sw1\n  switchport mode trunk\n  switchport trunk allowed vlan 10,20,30\ninterface 23\n  description to sw2\n  switchport mode trunk\n  switchport trunk allowed vlan 10,20,30', notes: [
        { line: 9, text: 'Every port explains itself. By hand, nobody does that forty times.' },
        { line: 15, text: 'The same list on every trunk, because it comes from the same place.' },
      ] },
      'And what does the checker say to a bad description? We gave it one with three mistakes built in: the cameras got addresses from the range of the guests, nobody changed their gateway to match, and one switch no longer mentioned a cable. It answered with three sentences: “guests and cams overlap”, “gateway of cams is outside its subnet”, and “sw2 has a trunk to sw3, and sw3 does not know of it”. Nothing was sent.',
      '**Say what, not how.** “Add VLAN 30” is an order. If you give it twice, you get an error or a double entry. “There shall be VLANs 10, 20 and 30” is a wish for a state. A program compares it with what is there, and does only what is missing. You may say it a hundred times.',
      '**Is it worth the effort for a small network?** For three switches you do not need a large tool. But the description as a file, and a check that runs in a second, are worth it from the second switch on.',
    ),
    ...technically(
      'The checker is the more valuable half. It knows nothing about devices and everything about contradictions:',
      { type: 'code', language: 'python', title: 'check.py, before anything is sent (run with Python 3.12)', code: 'import json, sys\nfrom ipaddress import ip_address, ip_network\nfrom itertools import combinations\n\ndef reach(links, start):\n    seen, todo = {start}, [start]\n    while todo:\n        here = todo.pop()\n        for a, b in links:\n            other = b if a == here else a if b == here else None\n            if other and other not in seen:\n                seen.add(other); todo.append(other)\n    return seen\n\ndef problems(net):\n    vlans, switches = net["vlans"], net["switches"]\n    for (a, x), (b, y) in combinations(vlans.items(), 2):\n        if x["id"] == y["id"]:\n            yield f"{a} and {b} share VLAN {x[\'id\']}"\n        if ip_network(x["subnet"]).overlaps(ip_network(y["subnet"])):\n            yield f"{a} and {b} overlap"\n    for name, v in vlans.items():\n        if ip_address(v["gateway"]) not in ip_network(v["subnet"]):\n            yield f"gateway of {name} is outside its subnet"\n    links = set()\n    for s, sw in switches.items():\n        for v in sw["access"].values():\n            if v not in vlans:\n                yield f"{s} uses unknown VLAN {v}"\n        for q in sw["trunks"].values():\n            if s not in switches.get(q, {"trunks": {}})["trunks"].values():\n                yield f"{s} has a trunk to {q}, and {q} does not know of it"\n            links.add(tuple(sorted((s, q))))\n    for cut in [None, *sorted(links)]:\n        left = reach(links - {cut}, next(iter(switches)))\n        if len(left) < len(switches):\n            yield f"without link {cut}: only {sorted(left)} are joined"\n\nif __name__ == "__main__":\n    found = list(problems(json.load(open(sys.argv[1]))))\n    print("\\n".join(found) or "no problems found")\n    sys.exit(1 if found else 0)', notes: [
        { line: 5, text: 'Walks from one switch to all that can be reached. What it returns can be compared with the full list.' },
        { line: 17, text: 'Every pair of VLANs once. The module `ipaddress` does the arithmetic of prefixes.' },
        { line: 32, text: 'A cable has two ends. If only one of them is described, then the description is wrong, or the hall is.' },
        { line: 34, text: 'The topology test. First with all links, then with each one missing in turn: is every switch still joined to the others?' },
        { line: 42, text: 'A status other than 0 stops the next step of a pipeline, and nothing is sent.' },
      ] },
      'For the good description it prints “no problems found”. The last loop is a small simulation of failures. In a triangle, every single link may be missing. If the link between switch 2 and 3 had never been built, this loop would report two lines, one for each link on which everything hangs.',
      '**Idempotence** in fifteen lines. A plan is the difference between two states:',
      { type: 'code', language: 'python', title: 'desired.py, only the difference (run with Python 3.12)', code: 'def plan(now, wanted):\n    """What has to change so that `now` becomes `wanted`."""\n    add = {k: v for k, v in wanted.items() if now.get(k) != v}\n    remove = [k for k in now if k not in wanted]\n    return add, remove\n\nnow = {10: "staff", 20: "visitors", 99: "test"}\nwanted = {10: "staff", 20: "guests", 30: "cams"}\nadd, remove = plan(now, wanted)\nprint("set   ", add)\nprint("remove", remove)\n\nfor k in remove: del now[k]\nnow.update(add)\nprint("again ", plan(now, wanted))', notes: [
        { line: 3, text: 'Wanted, but missing or different.' },
        { line: 4, text: 'There, but no longer wanted. Look at this list with special care before you agree.' },
        { line: 15, text: 'The second run finds nothing to do. That is what idempotent means.' },
      ] },
      '**How do the settings reach the device?** There are four ways, from old to new.',
      { type: 'concepts', items: [
        { name: 'SSH and a pretended person', body: '**Netmiko** opens an SSH session, types commands, and waits for the prompt. It works with nearly every device. The answers are text for people, which has to be taken apart.' },
        { name: 'One interface for many makers', body: '**NAPALM** offers the same functions for several systems: read facts, load a configuration, show the difference, accept it or go back.' },
        { name: 'Structured doors', body: '**NETCONF** carries configuration as XML over SSH, with locks, a candidate that can be checked, and a confirmed commit. **YANG** describes which data exist and which values are allowed. RESTCONF offers the same over HTTP with JSON.' },
        { name: 'Descriptions for whole fleets', body: '**Ansible** reads playbooks in YAML and needs no program on the device. **Terraform** is used mostly for clouds: it keeps a record of what exists, shows a plan, and carries it out after your approval.' },
      ] },
      'The next piece shows how Netmiko looks. It was **not run** here, because neither the library nor a switch was there:',
      { type: 'code', language: 'python', title: 'Sending with Netmiko (a fragment, not run)', code: 'from netmiko import ConnectHandler\n\ndevice = {\n    "device_type": "cisco_ios",\n    "host": "192.0.2.11",\n    "username": "automation",\n    "use_keys": True,\n    "key_file": "path/to/key",\n}\nwith ConnectHandler(**device) as conn:\n    print(conn.send_command("show vlan brief"))\n    print(conn.send_config_set(["vlan 30", "name cams"]))', notes: [
        { line: 4, text: 'Tells the library which prompts and habits to expect.' },
        { line: 8, text: 'A path to a key, and no password in the program. The key itself never goes into version control.' },
        { line: 11, text: 'Reading is harmless. Begin your first scripts with this alone.' },
        { line: 12, text: 'This changes the device. First in a lab, with permission, and with a way back.' },
      ] },
      '**How much does it save?** Let p be the chance of a mistake when one device is changed by hand. Over n devices the chance that at least one is wrong grows quickly:',
      { type: 'formula', tex: 'P = 1 - (1 - p)^{n}', inputs: [
        { symbol: 'p', name: 'chance of a mistake on one device', unit: '', min: 0.001, max: 0.1, value: 0.02, step: 0.001 },
        { symbol: 'n', name: 'devices', unit: '', min: 1, max: 300, value: 40, step: 1 },
      ], result: { symbol: 'P', name: 'chance of at least one mistake', unit: '%', of: (v) => 100 * (1 - (1 - v.p) ** v.n) }, say: (v, P) => `${P.toFixed(0)}% for ${v.n} devices, if mistakes happen independently. On average ${(v.p * v.n).toFixed(1)} devices end up different from the plan. A generated file has either no mistake or the same one everywhere, and the second case is what the checks are for.` },
      '**Two traps.** The first is drift: somebody changes a device by hand at night, and the next run undoes it, or fails. Compare every night, and report differences instead of quietly correcting them. The second is the source of truth itself. A wrong line in it is wrong everywhere, and looks official.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A cloud network', body: 'Subnets, routes and rules in files, a plan before every change, and a program that looks for rules that open too much.', to: '/learn/cloud-networks' },
      { title: 'A provider', body: 'Filters for BGP neighbours are generated from public registers, because nobody can type thousands of prefixes without a mistake.', to: '/learn/bgp-and-global-routing' },
      { title: 'A school', body: 'Before each year begins, a list of rooms becomes the settings for all access points.' },
      { title: 'Firmware', body: 'A build that anyone can repeat from source follows the same idea.', to: '/learn/from-source-to-firmware' },
    ] },
    { type: 'note', title: 'A worked fault: the script that cut its own branch', text: 'An engineer lets a script change the list of allowed VLANs on all trunks. After the ninth of forty switches, the output stops: connection lost. What does she see? Switches 1 to 8 answer, number 9 and everything behind it do not. She compares the generated file for number 9 with the old one. The new list lacks VLAN 99, over which the switches themselves are managed. On the first eight this had no effect, because they are reached by another way. So the script had sawn off the branch on which it sat. Somebody has to walk to number 9 with a cable. Afterwards two things change. A new check: the management VLAN must be on every trunk. And a new order: one device, then a test, then the next group. The mistake was in the data. That it hit nine devices was a mistake in the procedure.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of an automation system: description, templates, secrets, checks, runner, devices and the comparison afterwards.',
      nodes: { truth: ['Description', 0, 0, 'logic'], tpl: ['Templates', 1, 0, 'code'], secrets: ['Secrets', 3, 0, 'logic'], check: ['Checks before', 0, 1, 'code'], gen: ['Generator', 1, 1, 'code'], run: ['Runner', 2, 1, 'code'], api: ['Doors of the devices', 3, 1, 'connection'], after: ['Tests after', 2, 2, 'code'], drift: ['Nightly comparison', 1, 2, 'code'], dev: ['Devices', 3, 2, 'connection'] },
      links: ['truth>check', 'tpl>gen', 'check>gen', 'gen>run', 'secrets>run', 'run>api', 'api>dev', 'dev>after', 'after>drift'],
    }, components: [
      { id: 'truth', name: 'Description', purpose: 'Says how the network should be.', how: 'Files in JSON or YAML under version control, or a database for addresses and devices.', inputs: 'Decisions of people', outputs: 'Data', connects: 'Checks, generator', fails: 'If it is out of date, every program after it works on false data.', topic: 'network-automation' },
      { id: 'tpl', name: 'Templates', purpose: 'Know the language of each device.', how: 'Text with gaps, one set for each maker.', technical: 'In Python `string.Template` is enough for a start. Jinja adds loops and conditions, and Ansible uses it.', inputs: 'Data', outputs: 'Text', connects: 'Generator', topic: 'network-automation' },
      { id: 'secrets', name: 'Secrets', purpose: 'Keep keys and passwords apart.', how: 'A store of its own that hands them out only to the runner, for a short time.', inputs: 'Keys', outputs: 'Access', connects: 'Doors of the devices', fails: 'A key in version control stays in its history even after you delete it.', topic: 'cryptography-basics' },
      { id: 'check', name: 'Checks before', purpose: 'Find contradictions on paper.', how: 'Double numbers, overlapping ranges, one-sided cables, missing ways round.', inputs: 'The description', outputs: 'Yes or no, with reasons', connects: 'Generator', topic: 'network-automation' },
      { id: 'gen', name: 'Generator', purpose: 'Makes settings from data.', how: 'Fills the templates, and shows the difference from the last version.', inputs: 'Data, templates', outputs: 'Files', connects: 'Runner', topic: 'network-automation' },
      { id: 'run', name: 'Runner', purpose: 'Brings the settings to the devices.', how: 'In groups, with pauses, and it stops at the first error.', inputs: 'Files', outputs: 'Changes', connects: 'Devices', common: 'Ansible, or a script of your own', topic: 'network-automation' },
      { id: 'api', name: 'Doors of the devices', purpose: 'Let programs in.', how: 'SSH, NETCONF or HTTPS, only from the runner, with an account of its own.', inputs: 'Requests', outputs: 'Answers', connects: 'Runner and device', topic: 'network-hardware-security' },
      { id: 'dev', name: 'Devices', purpose: 'Do the work.', how: 'Switches, routers, firewalls, access points.', inputs: 'Settings', outputs: 'Traffic', connects: 'Doors', topic: 'routing-switching' },
      { id: 'after', name: 'Tests after', purpose: 'Prove that it works.', how: 'Pings, neighbours, tables. The same tests ran before the change, so that one can compare.', inputs: 'The changed network', outputs: 'Good, or back', connects: 'Runner', topic: 'network-operations' },
      { id: 'drift', name: 'Nightly comparison', purpose: 'Finds changes that nobody wrote down.', how: 'Reads the settings of all devices and compares them with the generated ones.', inputs: 'Settings', outputs: 'A list of differences', connects: 'Description', topic: 'network-operations' },
    ] },
  ],
  system: [
    'All the tools follow the same circle. They differ in who describes, who compares and who carries out.',
    { type: 'mermaid', label: 'A cycle: describe, check, show the plan, approve, change a small group, test, continue or go back.', caption: 'The arrow back is as important as the arrow forward.', code: `flowchart LR
  A["Describe"] --> B["Check"]
  B -->|contradiction| A
  B --> C["Show the plan"]
  C --> D["Approve"]
  D --> E["Change a small group"]
  E --> F{"Tests good?"}
  F -->|yes| G["Next group"]
  G --> E
  F -->|no| H["Go back"]
  H --> A` },
    'If this circle never stops, and a program does it many times a minute, then one calls it a **controller**. That is the step to software-defined networks.',
    { type: 'note', title: 'Exercises', text: '1. Add a fourth VLAN to `network.json`, generate, and compare the files before and after. 2. Add a check that no port is used twice, as access port and as trunk. 3. Add a rule that VLAN 1 may not be used. 4. Remove the link between sw2 and sw3 from both sides, run the checker, and explain its two lines.' },
  ],
  security: [
    'A system that can change every device is the most valuable target in the network.',
    { type: 'concepts', items: [
      { name: 'No secrets in files', body: 'Neither keys nor passwords belong in version control, not even “for a moment”. Leave the place empty and let the runner fetch the value.' },
      { name: 'An account with few rights', body: 'The nightly comparison only needs to read. Only the runner may write, and only from one address.' },
      { name: 'Four eyes', body: 'Nobody can bring a change to the network alone, neither by mistake nor on purpose.' },
      { name: 'Text from outside is not harmless', body: 'If a name from a form ends up in a template, it could contain a line break and a second command. Check every value against a list of permitted characters.' },
      { name: 'The history as evidence', body: 'Who changed what, when and why? Version control answers this without additional work.' },
    ] },
  ],
  takeaways: [
    'Describe the network once as data, and generate everything else.',
    'Check for contradictions before a device sees anything.',
    'Describe a state and not a sequence of commands. Then a repetition does no harm.',
    'Begin with one device, test, and keep a way back that works without the network.',
    'Keys and passwords never belong in the description.',
  ],
  check: { questions: [
    ask('idem', 'choice', 'Which step is idempotent?',
      wrong('Add 1 to the number of allowed users', 'Each repetition changes the value again.'),
      right('Make sure that VLAN 30 exists with the name “cams”', 'The second time there is nothing left to do.'),
      wrong('Append this line to the end of the file', 'Every run adds another line.')),
    ask('order', 'scenario', 'A change for sixty switches is ready and checked. How do you roll it out?',
      wrong('All at once, since it was checked', 'Checks find contradictions in the data, and not every effect on a device.'),
      right('One, test, then small groups with a stop at the first error', 'A surprise then hits one switch and not sixty.'),
      wrong('By hand, to be safe', 'That brings back the typing mistakes that you wanted to be rid of.')),
    ask('expected', 'scenario', 'You changed one description of a port. The tool shows a difference of 800 lines. What do you do?',
      wrong('Approve. The tool knows better', 'It carries out what the data say, and something in the data or the template is not as you believe.'),
      right('Stop, and find out why so much differs', 'Perhaps devices were changed by hand, or a template was. Both have to be understood first.'),
      wrong('Send only the first 20 lines', 'Half a configuration is worse than either whole one.')),
    ask('one-sided', 'concept', 'Why does the checker test that a trunk is described on both switches?',
      right('A cable has two ends. A one-sided entry shows that description and reality differ', 'It is a cheap test that finds typing mistakes in names and forgotten changes.'),
      wrong('Because trunks only work in one direction', 'They work in both directions.'),
      wrong('To save memory in the switches', 'It has nothing to do with memory.')),
    ponder('newcheck', 'practice', 'Write a check in Python that reports when two subnets have the same gateway address, for a dictionary `vlans` as in the lesson.', 'One way: collect the names by address and report those with more than one. `seen = {}`, then `for name, v in vlans.items(): seen.setdefault(v["gateway"], []).append(name)`, and at the end `for ip, names in seen.items(): if len(names) > 1: yield f"{ip} is the gateway of {names}"`. A dictionary of lists shows all names together, and not only the second. Test it with a description in which the mistake is built in, because a check that never reports anything may simply be broken.'),
    ponder('nighthand', 'concept', 'At night somebody changes a switch by hand to end an outage. What should happen the next morning?', 'The change was right, because ending the outage came first. But now device and description differ, and the next automatic run would undo the repair. So in the morning the nightly comparison reports the difference, and a person decides. Either the change goes into the description, with a sentence about the reason, or it is taken back in a planned way. The tool should not overwrite it silently, and nobody should be blamed for it. If such cases become frequent, then the normal way is too slow and needs work.'),
  ] },
  related: [
    { label: 'VLANs, trunks and spanning tree', to: '/learn/vlans-and-spanning-tree', why: 'What the generated lines mean.' },
    { label: 'Subnetting', to: '/learn/subnetting', why: 'The arithmetic behind the check for overlaps.' },
    { label: 'Break a switching loop', to: '/lab/networking/spanning-tree', why: 'The triangle of three switches on the bench.' },
    { label: 'A cloud network that says no', to: '/networks/projects/secure-cloud-network', why: 'Checks for rules that open too much.' },
    { label: 'Testing hardware', to: '/learn/testing-hardware', why: 'Tests that run by themselves, on the scale of a board.' },
    { label: 'Software-defined networks', to: '/learn/software-defined-networks', why: 'What happens when the circle never stops.' },
  ],
  references: [
    cite('json', 'The exact form of JSON.'),
    cite('yamlSpec', 'Indentation, comments and values in YAML.'),
    cite('ansibleIntro', 'Playbooks, no agent on the device, and idempotence.'),
    cite('netmiko', 'SSH sessions with network devices, and the calls shown in the fragment.'),
    cite('napalm', 'One interface for several network systems.'),
    cite('netconf', 'Candidate, commit and the confirmed commit.'),
    cite('yang', 'Describing which configuration data exist.'),
    cite('terraform', 'Plan, approval, apply, and the recorded state.'),
  ],
} satisfies Lesson
