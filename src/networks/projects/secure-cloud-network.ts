import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'secure-cloud-network',
  objective: 'Describe a cloud network as data, and write a program that reads the description before anything is built and names the commonest rules that open too much.',
  prerequisites: [need('Networks in the cloud', '/learn/cloud-networks'), need('Firewalls and segments', '/learn/firewalls-and-segmentation'), need('Networks written as data', '/learn/network-automation'), need('Project: rules for a firewall', '/networks/projects/firewall-policy')],
  setup: ['Python 3, and nothing else. No cloud account is needed, and none is used.', 'A folder with `network.json`, `audit.py` and `try_audit.py`.', 'The names in the file are general ones. Each provider has its own words for them: see [[region|regions]], zones and groups in the lesson.'],
  safety: 'Use the program for your own descriptions. If you ever test a real account, stay inside your own, and follow the rules of the provider for tests.',
  requirements: ['The good description has no findings.', 'No administrative port can be reached from the whole internet.', 'The database has no route to the internet, and only the application may ask it.', 'Every part stands in two zones.', 'Each of nine built-in mistakes is found, and the program ends with an error code if one of them is serious.'],
  architecture: {
    label: 'A balancer in two public subnets, the application in two private ones, and the database in two subnets without a way out. Administrators come through a VPN.',
    nodes: { world: ['Visitors', 1, 0, 'machines'], front: ['Balancer, front-a and front-b', 1, 1, 'connection'], app: ['Application, app-a and app-b', 1, 2, 'code'], data: ['Database, data-a and data-b', 1, 3, 'logic'], admin: ['Administrators, through the VPN', 0, 2, 'machines'], nat: ['Way out, for updates only', 2, 2, 'connection'] },
    links: ['world>front: 443', 'front>app: 8080', 'app>data: 5432', 'admin>app: 22', 'app>nat'],
  },
  steps: [
    { title: 'Say who may talk to whom', text: 'Before any file is written, write four sentences: “Visitors reach the balancer on port 443.” “The balancer reaches the application.” And so on. Whatever is in none of the four sentences is forbidden. If you cannot say it in a sentence, you do not need the rule.' },
    { title: 'Write the description', text: 'Six subnets in one range, three groups. A rule names its source either as a range of addresses or as a group. A group is better, because it stays right when machines come and go.', code: source('network.json', `{
  "range": "10.40.0.0/16",
  "zones": ["zone-a", "zone-b"],
  "admin_from": ["10.10.0.0/22"],
  "subnets": [
    {"name": "front-a", "range": "10.40.0.0/24", "zone": "zone-a", "route_out": "internet"},
    {"name": "front-b", "range": "10.40.1.0/24", "zone": "zone-b", "route_out": "internet"},
    {"name": "app-a", "range": "10.40.16.0/22", "zone": "zone-a", "route_out": "nat"},
    {"name": "app-b", "range": "10.40.20.0/22", "zone": "zone-b", "route_out": "nat"},
    {"name": "data-a", "range": "10.40.32.0/24", "zone": "zone-a", "route_out": "none"},
    {"name": "data-b", "range": "10.40.33.0/24", "zone": "zone-b", "route_out": "none"}
  ],
  "groups": {
    "balancer": {"in": ["front-a", "front-b"], "allow": [
      {"port": 443, "from": "0.0.0.0/0", "why": "visitors"}]},
    "app": {"in": ["app-a", "app-b"], "allow": [
      {"port": 8080, "from": "group:balancer", "why": "requests"},
      {"port": 22, "from": "10.10.0.0/22", "why": "administrators, through the VPN"}]},
    "database": {"in": ["data-a", "data-b"], "holds_data": true, "allow": [
      {"port": 5432, "from": "group:app", "why": "queries"}]}
  }
}`, [
      ['"route_out": "nat"', 'Private: machines can fetch updates, and nobody can call them.'],
      ['"route_out": "none"', 'The database has no way out at all. Data that was stolen would have to find another road.'],
      ['"from": "group:balancer"', 'Not an address, but “whoever is a balancer”.'],
      ['"why": "administrators, through the VPN"', 'Every rule says what it is for. In two years, somebody will want to delete it, and will be glad.'],
    ], 'json') },
    { title: 'Write the checker', text: 'It reads the file, asks a few dozen small questions, and sorts what it finds into three levels: stop, look, note.', code: source('audit.py', `"""Reads the description of a cloud network, and looks for rules that open too much. It asks no cloud anything."""
import ipaddress, json, sys
from itertools import combinations

net = ipaddress.ip_network
ADMIN = {22: "SSH", 3389: "remote desktop"}
DATABASE = {3306, 5432, 1433, 6379, 27017}


def sources(rule, plan):
    """The address ranges that a rule lets in. A group stands for the subnets it lives in."""
    if rule["from"].startswith("group:"):
        group = plan["groups"][rule["from"][6:]]
        return [net(s["range"]) for s in plan["subnets"] if s["name"] in group["in"]]
    return [net(rule["from"])]


def is_world(ranges):
    return any(r.prefixlen < 8 for r in ranges)


def audit(plan):
    """(how bad, where, what), the worst first."""
    found = []
    def say(level, where, what):
        found.append((level, where, what))

    whole, subnets = net(plan["range"]), {s["name"]: s for s in plan["subnets"]}
    for s in plan["subnets"]:
        if not net(s["range"]).subnet_of(whole):
            say(1, s["name"], f"{s['range']} lies outside {whole}")
        if s["zone"] not in plan["zones"]:
            say(1, s["name"], f"there is no {s['zone']}")
    for a, b in combinations(plan["subnets"], 2):
        if net(a["range"]).overlaps(net(b["range"])):
            say(1, f"{a['name']}, {b['name']}", f"{a['range']} and {b['range']} overlap")
    public = [net(s["range"]) for s in plan["subnets"] if s["route_out"] == "internet"]

    for name, group in plan["groups"].items():
        missing = [z for z in plan["zones"] if z not in {subnets[s]["zone"] for s in group["in"]}]
        if missing:
            say(2, name, f"nothing in {', '.join(missing)}: if the other zone fails, this part is gone")
        if group.get("holds_data") and any(subnets[s]["route_out"] == "internet" for s in group["in"]):
            say(1, name, "keeps data in a subnet with a route to the internet")
        for rule in group["allow"]:
            where, ports = f"{name}, port {rule['port']}", {rule["port"]} if rule["port"] != "all" else {*ADMIN, *DATABASE}
            if rule["from"].startswith("group:") and rule["from"][6:] not in plan["groups"]:
                say(1, where, f"there is no {rule['from']}")
                continue
            ranges = sources(rule, plan)
            if not rule.get("why"):
                say(3, where, "nobody wrote down what this rule is for")
            if rule["port"] == "all":
                say(2, where, "opens every port")
            for port in sorted(ports & set(ADMIN)):
                if is_world(ranges):
                    say(1, where, f"{ADMIN[port]} is open to the whole internet")
                elif not all(any(r.subnet_of(net(a)) for a in plan["admin_from"]) for r in ranges):
                    say(2, where, f"{ADMIN[port]} is open to more than the administrators")
            if ports & DATABASE or group.get("holds_data"):
                if is_world(ranges):
                    say(1, where, "a database is open to the whole internet")
                elif any(r.overlaps(p) for r in ranges for p in public):
                    say(1, where, "a database can be reached from a public subnet")
                elif not rule["from"].startswith("group:"):
                    say(2, where, "a database is open to addresses, and not only to the application")
            if is_world(ranges) and rule["port"] not in (80, 443) and not ports & set(ADMIN) and not ports & DATABASE:
                say(2, where, "is open to the whole internet, and is not a web port")
    return sorted(set(found))


def table(plan):
    """Who may talk to whom. Read it aloud: if a line surprises you, it is wrong."""
    for name, group in plan["groups"].items():
        for rule in group["allow"]:
            who = "the internet" if rule["from"] == "0.0.0.0/0" else rule["from"].removeprefix("group:")
            print(f"  {who:14} -> {name}, port {rule['port']}  ({rule.get('why', '?')})")


if __name__ == "__main__":
    with open(sys.argv[1] if len(sys.argv) > 1 else "network.json", encoding="utf-8") as f:
        plan = json.load(f)
    table(plan)
    problems = audit(plan)
    for level, where, what in problems:
        print(f"{['', 'STOP', 'LOOK', 'NOTE'][level]}  {where}: {what}")
    print(f"{len(problems)} findings")
    sys.exit(1 if any(level == 1 for level, _, _ in problems) else 0)`, [
      ['It asks no cloud anything', 'The check runs before anything exists. A mistake costs nothing at this moment.'],
      ['return [net(s["range"]) for s in plan["subnets"]', 'A group is translated into the subnets it lives in. This is a little too strict, and so on the safe side.'],
      ['return any(r.prefixlen < 8', '0.0.0.0/0 means everybody, and a range larger than a /8 counts as everybody too. Two rules with 0.0.0.0/1 and 128.0.0.0/1 would otherwise slip through.'],
      ['found.append((level, where, what))', 'The program collects everything instead of stopping at the first mistake. Nobody likes to be told one thing at a time.'],
      ['elif not all(any(r.subnet_of', 'Not open to the world, and still open to too many. 10.0.0.0/8 looks harmless and contains sixteen million addresses.'],
      ['elif any(r.overlaps(p) for r in ranges for p in public)', 'A machine in a public subnet is the first that a stranger reaches. It must not be able to ask the database.'],
      ['sys.exit(1 if any(level == 1', 'The error code lets another program refuse to go on. This is how a check becomes a gate.'],
    ]) },
    { title: 'Check the good plan', text: 'Run `python audit.py`, and read the first four lines aloud. They should be your four sentences.', output: `  the internet   -> balancer, port 443  (visitors)
  balancer       -> app, port 8080  (requests)
  10.10.0.0/22   -> app, port 22  (administrators, through the VPN)
  app            -> database, port 5432  (queries)
0 findings` },
    { title: 'Make nine mistakes', text: 'Each of them has happened to somebody. The program changes a copy, never the file.', code: source('try_audit.py', `import copy, json
from audit import audit

plan = json.load(open("network.json", encoding="utf-8"))
assert audit(plan) == [], "the good plan should have no findings"

def mistake(name, change):
    p = copy.deepcopy(plan)
    change(p)
    found = audit(p)
    assert found, name
    print(f"{name:24}" + f"\\n{'':24}".join(f"{'STOP LOOK NOTE'.split()[level - 1]}  {where}: {what}" for level, where, what in found))

g = lambda p, name: p["groups"][name]
mistake("SSH for everybody", lambda p: g(p, "app")["allow"][1].update({"from": "0.0.0.0/0"}))
mistake("a wide office range", lambda p: g(p, "app")["allow"][1].update({"from": "10.0.0.0/8"}))
mistake("the balancer may ask", lambda p: g(p, "database")["allow"].append({"port": 5432, "from": "group:balancer", "why": "a quick test"}))
mistake("database, open", lambda p: g(p, "database")["allow"][0].update({"from": "0.0.0.0/0"}))
mistake("overlapping ranges", lambda p: p["subnets"][3].update({"range": "10.40.18.0/23"}))
mistake("one zone only", lambda p: g(p, "database").update({"in": ["data-a"]}))
mistake("data in front", lambda p: p["subnets"][4].update({"route_out": "internet"}))
mistake("all ports, no reason", lambda p: g(p, "app")["allow"].append({"port": "all", "from": "group:app"}))
mistake("an unknown zone", lambda p: p["subnets"][1].update({"zone": "zone-c"}))
print("all checks passed")`, [
      ['assert audit(plan) == []', 'A checker that complains about a good plan will be ignored within a week.'],
      ['"why": "a quick test"', 'The most lasting kind of rule.'],
      ['assert found, name', 'If a mistake is not found, the test fails, and not the network.'],
    ]) },
    { title: 'Read the findings', text: 'For each line, say what could happen, and what you would write instead.', output: `SSH for everybody       STOP  app, port 22: SSH is open to the whole internet
a wide office range     LOOK  app, port 22: SSH is open to more than the administrators
the balancer may ask    STOP  database, port 5432: a database can be reached from a public subnet
database, open          STOP  database, port 5432: a database is open to the whole internet
overlapping ranges      STOP  app-a, app-b: 10.40.16.0/22 and 10.40.18.0/23 overlap
one zone only           LOOK  database: nothing in zone-b: if the other zone fails, this part is gone
data in front           STOP  database: keeps data in a subnet with a route to the internet
all ports, no reason    LOOK  app, port all: SSH is open to more than the administrators
                        LOOK  app, port all: opens every port
                        LOOK  app, port all: remote desktop is open to more than the administrators
                        NOTE  app, port all: nobody wrote down what this rule is for
an unknown zone         STOP  front-b: there is no zone-c
                        LOOK  balancer: nothing in zone-b: if the other zone fails, this part is gone
all checks passed` },
    { title: 'Look for what it does not see', text: 'The checker knows only what is in the file. Write down three dangers that it cannot find. Some ideas: a password in a program, a storage area that is open to everybody, a person with more rights than needed.' },
  ],
  explanation: ['In a cloud, a network is a description that a program reads. So another program can read it first. Changing a line costs a second, and closing a hole that strangers have found costs much more.', 'The three layers follow one idea: each knows only its neighbour. Somebody who breaks into the balancer sees the port of the application, and never the database.', 'Provider and customer share the work. The provider looks after buildings, machines and the software that divides them. The rules in this file are yours, and no provider can know whether you meant them.'],
  tests: [test('Run `audit.py` on the good plan.', 'Four sentences, 0 findings, and exit code 0.'), test('Run `try_audit.py`.', 'Nine mistakes, each with at least one finding, and “all checks passed”.'), test('Copy the file, set the source of port 5432 to 10.40.0.0/16, and check the copy.', '`STOP`: the range contains the public subnets, so the balancer could ask the database.'), test('Remove `"why"` from one rule.', '`NOTE`: nobody wrote down what this rule is for.')],
  result: 'A network in one readable file, and a gate of 88 lines that stops the commonest careless rules.',
  real: ['Real clouds have more kinds of rule: some belong to a subnet and look at each direction separately, others belong to a machine and remember conversations. The words and details differ from provider to provider.', 'Rights matter as much as rules. Whoever may change the network, or read a backup, needs no open port.', 'Descriptions are usually written in a tool made for it, kept in version control, and read by a second person before they are applied.', 'What is really running can differ from the file, because somebody helped out by hand. Real checks compare both.'],
  checked: 'Run with Python 3.12 on Windows 11, on the good plan and on nine changed copies. The outputs shown are the real ones. No cloud account was used, and nothing was built from the file.',
  improvements: ['Add outgoing rules, and a check that the database starts no conversation.', 'Add an expiry date to rules, and report those that are past it.', 'Compare two versions of the file, and say in words what became more open.', 'Draw the network from the file, with everything public in another colour.', 'Add IPv6. A rule for `::/0` must be treated like 0.0.0.0/0.'],
  references: [cite('awsShared', 'Who is responsible for what, in the words of one provider.'), cite('awsVpc', 'Subnets, routes and gateways of a virtual network at that provider.'), cite('msVnet', 'The same ideas at another one.'), cite('nistZeroTrust', 'Why being inside a network should not be a reason to trust.')],
} satisfies NetworkProject
