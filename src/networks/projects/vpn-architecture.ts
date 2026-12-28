import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'vpn-architecture',
  objective: 'Plan a tunnel between two offices and two travelling laptops: addresses, routes and who trusts whom. Let a program write the configuration, and find the mistakes before anybody is locked out.',
  prerequisites: [need('VPNs and tunnels', '/learn/vpn-and-tunnels'), need('Subnetting, bit by bit', '/learn/subnetting'), need('How a router chooses', '/learn/how-routing-works'), need('A packet in a tunnel', '/visualizations/vpn-packet')],
  setup: ['Python 3, and nothing else. The program writes text files. It makes no keys, installs nothing and changes no setting of your computer.', 'A folder with `plan.json`, `vpnplan.py` and `make.py`.', 'Paper for the drawing of both offices.'],
  safety: 'A private key belongs to one machine, is made there, and never leaves it. Do not put one into a file that you share, print or keep in version control. The files of this project contain empty places instead.',
  requirements: ['No two networks in the plan overlap, and none of them uses a range that is usual in homes.', 'Each office has a route to every network of the other one.', 'Each address in the tunnel belongs to exactly one device.', 'A laptop in split mode sends only company traffic into the tunnel. One in full mode sends everything.', 'The configuration contains no key.'],
  architecture: {
    label: 'Two office networks, each behind a gateway. The gateways and the laptops are joined by a tunnel network across the internet.',
    nodes: { pune: ['Office Pune, 10.10.0.0/22', 0, 0, 'machines'], g1: ['Gateway Pune, 10.99.0.1', 1, 0, 'connection'], net: ['Internet, sees only sealed packets', 1, 1, 'connection'], g2: ['Gateway Goa, 10.99.0.2', 1, 2, 'connection'], goa: ['Office Goa, 10.20.0.0/23', 0, 2, 'machines'], laptops: ['Laptops, 10.99.0.11 and .12', 2, 1, 'machines'] },
    links: ['pune<>g1', 'g1<>net: tunnel', 'net<>g2: tunnel', 'g2<>goa', 'laptops<>net: tunnel'],
  },
  steps: [
    { title: 'Choose the addresses', text: 'Pune gets 10.10.0.0/22, Goa 10.20.0.0/23, and the tunnel itself 10.99.0.0/24. All three are private ranges. Why not 192.168.1.0/24? Because somebody who works from home sits in exactly that network. Their laptop would look for the server at home, and the tunnel would never see the packet.' },
    { title: 'Write the plan', text: 'This is the only file that a person edits. Goa has no public name: its provider may change the address, or share it among many customers. So Goa has to call first.', code: source('plan.json', `{
  "tunnel": "10.99.0.0/24",
  "port": 51820,
  "sites": [
    {"name": "Pune", "tunnel_address": "10.99.0.1", "endpoint": "vpn-pune.example.com",
     "networks": ["10.10.0.0/22"], "gateway": "10.10.0.1"},
    {"name": "Goa", "tunnel_address": "10.99.0.2", "endpoint": null,
     "networks": ["10.20.0.0/23"], "gateway": "10.20.0.1"}
  ],
  "people": [
    {"name": "laptop-asha", "tunnel_address": "10.99.0.11", "home": "Pune", "mode": "split"},
    {"name": "laptop-ravi", "tunnel_address": "10.99.0.12", "home": "Pune", "mode": "full"}
  ]
}`, [
      ['"endpoint": null', 'Nobody can call Goa. It opens the connection from its side, and keeps it open.'],
      ['"mode": "split"', 'Only company traffic goes through the tunnel. In “full” mode everything does.'],
    ], 'json') },
    { title: 'Write the generator and the checker', text: 'The files have the form of WireGuard. Its central idea is **cryptokey routing**: each partner has a public key and a list of addresses, `AllowedIPs`. When sending, the list works as a routing table. When receiving, it is a filter: a packet from this partner is accepted only with a source address from its list.', code: source('vpnplan.py', `"""Turns a plan for two offices into WireGuard configuration text, and checks both. It makes no keys."""
import ipaddress
from itertools import combinations

net, addr = ipaddress.ip_network, ipaddress.ip_address


def reach(site, plan):
    """Everything that lies behind a site, as another site sees it: its networks and its laptops."""
    people = [p["tunnel_address"] + "/32" for p in plan["people"] if p["home"] == site["name"]]
    return [site["tunnel_address"] + "/32", *site["networks"], *people]


def section(title, **lines):
    return f"[{title}]\\n" + "".join(f"{key} = {value}\\n" for key, value in lines.items() if value)


def site_config(site, plan):
    text = section("Interface", Address=site["tunnel_address"] + "/24", ListenPort=plan["port"],
                   PrivateKey=f"<private key of {site['name']}, made there, never copied>")
    for other in plan["sites"]:
        if other is not site:
            text += "\\n" + section("Peer", PublicKey=f"<public key of {other['name']}>",
                                   Endpoint=other["endpoint"] and f"{other['endpoint']}:{plan['port']}",
                                   AllowedIPs=", ".join(reach(other, plan)),
                                   # Whoever has no public address must keep its own door open.
                                   PersistentKeepalive=None if site["endpoint"] else 25)
    for person in plan["people"]:
        if person["home"] == site["name"]:
            text += "\\n" + section("Peer", PublicKey=f"<public key of {person['name']}>",
                                   AllowedIPs=person["tunnel_address"] + "/32")
    return text


def person_config(person, plan):
    home = next(s for s in plan["sites"] if s["name"] == person["home"])
    inside = [plan["tunnel"]] + [n for s in plan["sites"] for n in s["networks"]]
    return (section("Interface", Address=person["tunnel_address"] + "/32",
                    PrivateKey=f"<private key of {person['name']}, made on that laptop>",
                    DNS=home["gateway"]) + "\\n"
            + section("Peer", PublicKey=f"<public key of {home['name']}>",
                      Endpoint=f"{home['endpoint']}:{plan['port']}",
                      AllowedIPs="0.0.0.0/0, ::/0" if person["mode"] == "full" else ", ".join(inside),
                      PersistentKeepalive=25))


def configs(plan):
    return ({s["name"]: site_config(s, plan) for s in plan["sites"]}
            | {p["name"]: person_config(p, plan) for p in plan["people"]})


def allowed(text):
    """The AllowedIPs of every peer, read back from the text."""
    lines = [line.split("=")[1] for line in text.splitlines() if line.startswith("AllowedIPs")]
    return [list(map(net, line.replace(" ", "").split(","))) for line in lines]


def check(plan, files):
    """Problems, in words. An empty list means that nothing was found, not that all is well."""
    bad = []
    ranges = [("the tunnel", net(plan["tunnel"]))]
    ranges += [(f"{s['name']} {n}", net(n)) for s in plan["sites"] for n in s["networks"]]
    for (a, x), (b, y) in combinations(ranges, 2):
        if x.overlaps(y):
            bad.append(f"{a} overlaps {b}: a router could not tell the two apart")
    # Nearly every home router uses one of these two. Somebody who works from home would meet them twice.
    for name, x in ranges:
        for home in ("192.168.0.0/24", "192.168.1.0/24"):
            if x.overlaps(net(home)):
                bad.append(f"{name} overlaps {home}, which many home networks use")
    addresses = [x["tunnel_address"] for x in plan["sites"] + plan["people"]]
    for a in sorted({a for a in addresses if addresses.count(a) > 1}):
        bad.append(f"{a} is given out twice")
    for a in addresses:
        if addr(a) not in net(plan["tunnel"]):
            bad.append(f"{a} is outside the tunnel network")
    for s in plan["sites"]:
        peers = allowed(files[s["name"]])
        flat = [n for peer in peers for n in peer]
        for other in plan["sites"]:
            for n in other["networks"] if other is not s else []:
                if not any(net(n).subnet_of(x) for x in flat if x.version == 4):
                    bad.append(f"{s['name']} has no route to {n} in {other['name']}")
        for first, second in combinations(peers, 2):
            for x in first:
                for y in second:
                    if x.version == y.version and x.overlaps(y):
                        bad.append(f"{s['name']}: {x} and {y} stand at two peers, and only one of them would get the packets")
    if not any(s["endpoint"] for s in plan["sites"]):
        bad.append("no site has a public name, so nobody can call first")
    return bad`, [
      ['def reach(site, plan)', 'What lies behind an office also includes its laptops. Goa answers a laptop through Pune, so Pune’s list has to contain it.'],
      ['PersistentKeepalive=None if site["endpoint"] else 25', 'A small packet every 25 seconds keeps the entry in the router’s translation table alive. Otherwise Pune could not reach Goa after a pause.'],
      ['AllowedIPs="0.0.0.0/0, ::/0"', 'Full mode, for IPv4 and for IPv6. If the second part is forgotten, IPv6 traffic goes past the tunnel, and nobody notices.'],
      ['def check(plan, files)', 'The checker reads the finished text, and not only the plan. So it also finds a mistake that somebody made later by hand.'],
      ['"""Problems, in words.', 'A checker finds what its author thought of. Say this aloud when you show it to somebody.'],
    ]) },
    { title: 'Generate, and break it on purpose', text: 'Six mistakes are built in, one after the other. Each must be found, or the program stops.', code: source('make.py', `import copy, json
from pathlib import Path
from vpnplan import check, configs

plan = json.loads(Path("plan.json").read_text())
files = configs(plan)
Path("out").mkdir(exist_ok=True)
for name, text in files.items():
    Path("out", name + ".conf").write_text(text, encoding="utf-8")
print(files["Goa"])
print("problems in the plan:", check(plan, files) or "none found")

# Now break it on purpose. Each mistake must be found.
def broken(change):
    p = copy.deepcopy(plan)
    f = change(p) or configs(p)
    found = check(p, f)
    assert found, "a mistake was not found"
    return found[0]

print("\\nthe same range twice:   ", broken(lambda p: p["sites"][1].update(networks=["10.10.2.0/23"])))
print("a range from home:      ", broken(lambda p: p["sites"][0].update(networks=["192.168.1.0/24"])))
print("an address twice:       ", broken(lambda p: p["people"][1].update(tunnel_address="10.99.0.11")))
print("a forgotten route:      ", broken(lambda p: configs(p) | {"Goa": files["Goa"].replace("10.10.0.0/22, ", "")}))
print("one range, two peers:   ", broken(lambda p: configs(p) | {"Pune": files["Pune"].replace("10.99.0.12/32", "10.99.0.0/24")}))
print("nobody can be called:   ", broken(lambda p: p["sites"][0].update(endpoint=None)))
assert not any("key" in text.lower() and "<" not in text for text in files.values())
print("all checks passed")`, [
      ['Path("out").mkdir', 'One file for each device. It goes to that device, and the key is added there.'],
      ['.replace("10.10.0.0/22, ", "")', 'Somebody removes a route by hand. The checker reads the text, so it notices.'],
      ['assert not any("key" in text.lower()', 'The last line of defence: every place for a key must still be empty.'],
    ]) },
    { title: 'Read the result', text: 'This is Goa’s file, and what the checker says about each mistake.', output: `[Interface]
Address = 10.99.0.2/24
ListenPort = 51820
PrivateKey = <private key of Goa, made there, never copied>

[Peer]
PublicKey = <public key of Pune>
Endpoint = vpn-pune.example.com:51820
AllowedIPs = 10.99.0.1/32, 10.10.0.0/22, 10.99.0.11/32, 10.99.0.12/32
PersistentKeepalive = 25

problems in the plan: none found

the same range twice:    Pune 10.10.0.0/22 overlaps Goa 10.10.2.0/23: a router could not tell the two apart
a range from home:       Pune 192.168.1.0/24 overlaps 192.168.1.0/24, which many home networks use
an address twice:        10.99.0.11 is given out twice
a forgotten route:       Goa has no route to 10.10.0.0/22 in Pune
one range, two peers:    Pune: 10.99.0.2/32 and 10.99.0.0/24 stand at two peers, and only one of them would get the packets
nobody can be called:    no site has a public name, so nobody can call first
all checks passed` },
    { title: 'Follow one packet on paper', text: 'Asha sits in a café, and opens a file on 10.20.0.40 in Goa. Write down for each stage which source and target address the packet has, outside and inside: at the laptop, on the café’s Wi-Fi, at the gateway in Pune, on the way to Goa, in the office there. Then the same for the answer. Which list decides at which place?' },
    { title: 'Decide who may do what', text: 'The tunnel only joins the networks. It says nothing about what a laptop may do inside. Write three rules for the firewall behind the gateway, such as “laptops reach the file server on port 445, and nothing else in the office”.' },
  ],
  explanation: ['A site-to-site tunnel is a routing problem with cryptography round it. Most tunnels that “do not work” have a missing route in one direction, and the answer gets lost.', 'The laptops hang on Pune. If Pune’s line is down, they reach neither office. That is a price for the simple plan, and you should know it before it happens.', 'Full mode moves the view of your traffic from the café to the company. It does not make anybody invisible: Pune’s provider sees the traffic leave there, and the company can see it too.'],
  tests: [test('Run `make.py`.', 'Goa’s file, “none found” for the plan, six findings and “all checks passed”.'), test('Open the four files in the folder `out`.', 'Four files: two offices, two laptops. No key in any of them, only places between angle brackets.'), test('Add a second network, 10.10.8.0/24, to Pune.', 'It appears in Goa’s list and in Asha’s list by itself. Nobody has to remember the other files.'), test('Give Ravi the address 10.98.0.12.', 'The checker says that it is outside the tunnel network.')],
  result: 'A plan in one file, four configurations that follow from it, and a checker that names seven kinds of mistake.',
  real: ['The configuration was written in the style of WireGuard and has never been loaded. Making keys, starting the interface, letting packets through the gateway and opening the UDP port are still missing.', 'A company would want people to sign in, with a second factor, and to be able to lock out a lost laptop within minutes. WireGuard knows only keys, so other software does that part.', 'A packet in a tunnel has less room, because of the outer headers. The largest packet has to be set accordingly, or large transfers hang.', 'Real offices have a second gateway, a second line, and somebody who watches whether the tunnel is up.'],
  checked: 'Run with Python 3.12 on Windows 11. The output shown is the real one, and all six built-in mistakes were found. The generated files were read by the checker and by eye. WireGuard was not installed, and no tunnel was started.',
  improvements: ['Add a third office, and decide: does it talk through Pune, or directly to Goa? Let the generator do both.', 'Add IPv6 with a unique local prefix, and extend the checks.', 'Write a small table for each device: “a packet to X goes to partner Y”, as WireGuard would decide.', 'Let the checker compare the plan with the plan of last month, and say in words what changed.', 'Plan how a key is replaced without an hour in which nothing works.'],
  references: [cite('wireguard', 'Cryptokey routing: the list of allowed addresses as routing table and as filter.'), cite('wireguardPaper', 'The design, including the empty packets that keep a connection open.'), cite('nistVpn', 'Kinds of VPN architecture, and how to plan one. It is written for IPsec.'), cite('privateAddresses', 'The private ranges that both offices use.')],
} satisfies NetworkProject
