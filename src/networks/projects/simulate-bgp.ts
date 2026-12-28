import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'simulate-bgp',
  objective: 'Let seven invented networks announce addresses to each other, choose by contract, and then see what a careless and what a false announcement do, and which check stops them.',
  prerequisites: [need('BGP and global routing', '/learn/bgp-and-global-routing'), need('How the internet is built', '/learn/internet-infrastructure'), need('Announce a route, in the lab', '/lab/internet/bgp-announcements'), need('Project: routers that find their own way', '/networks/projects/multi-router-lab')],
  setup: ['Python 3, and nothing else. Everything happens inside one program. It opens no connection.', 'Two files in one folder, `bgp.py` and `try_bgp.py`.', 'The names, the numbers 64496 to 64502 and the addresses 192.0.2.0/24 are kept for examples. They belong to nobody.'],
  safety: 'This is a model on your own computer. Never announce addresses to a real network unless they are yours and the other side has agreed. A mistake there reaches other people within minutes.',
  requirements: ['Every network reaches the school, and no way contains the same network twice.', 'No network carries traffic for two others that pay it nothing.', 'A leak changes at least one way, and you can say why the receiving network prefers it.', 'With origin validation in every network, the false announcement reaches nobody.'],
  architecture: {
    label: 'Seven networks. North and South sell to Coast and Hill. Coast sells to the school and the shop. Hill sells to the shop and the café. North and South, and Coast and Hill, are peers.',
    nodes: { north: ['North, 64496', 0, 0, 'connection'], south: ['South, 64497', 2, 0, 'connection'], coast: ['Coast, 64498', 0, 1, 'connection'], hill: ['Hill, 64499', 2, 1, 'connection'], school: ['School, 64500', 0, 2, 'machines'], shop: ['Shop, 64501', 1, 2, 'machines'], cafe: ['Café, 64502', 2, 2, 'machines'] },
    links: ['north<>south: peers', 'north>coast: sells to', 'south>hill: sells to', 'coast<>hill: peers', 'coast>school: sells to', 'coast>shop', 'hill>shop', 'hill>cafe: sells to'],
  },
  steps: [
    { title: 'Read the contracts', text: 'Each of the seven is an [[autonomous-system|autonomous system]] with a policy of its own. An arrow in the drawing means that one network sells [[transit]] to another. Two networks without an arrow are peers: they exchange what belongs to their own customers, without payment. Cover the next steps, and write down which way South will take to the school.' },
    { title: 'Write the networks', text: 'Two rules make up nearly everything. **Choosing:** a way through a customer earns money, one through a peer is free, one through a provider costs. Only among equals does the shorter list of networks win. **Telling:** what a customer said is passed on to everybody. What a peer or a provider said is passed on to customers only, because nobody carries strangers for nothing.', code: source('bgp.py', `"""Seven invented networks tell each other which addresses they can reach."""
import ipaddress
from collections import deque

CUSTOMER, PEER, PROVIDER = "customer", "peer", "provider"
PREFERENCE = {None: 400, CUSTOMER: 300, PEER: 200, PROVIDER: 100}      # who earns, who is free, who costs
NAMES = {64496: "North", 64497: "South", 64498: "Coast", 64499: "Hill", 64500: "School", 64501: "Shop", 64502: "Café"}

# (provider, customer), then (peer, peer)
CONTRACTS = [(64496, 64498), (64497, 64499), (64498, 64500), (64498, 64501), (64499, 64501), (64499, 64502)]
PEERS = [(64496, 64497), (64498, 64499)]


class Network:
    def __init__(self, number, checks_origin=False):
        self.number, self.checks_origin, self.leaks = number, checks_origin, False
        self.near = {}                             # neighbour -> what it is to us
        self.heard = {}                            # (prefix, neighbour) -> AS path, first number is the neighbour
        self.own = set()

    def ways(self, prefix):
        own = [((), None)] if prefix in self.own else []
        return own + [(path, n) for (p, n), path in self.heard.items() if p == prefix]

    def best(self, prefix):
        """Contract first, then the shorter path, then the smaller number, so that the choice is never open."""
        ways = self.ways(prefix)
        return min(ways, key=lambda w: (-PREFERENCE[self.near.get(w[1])], len(w[0]), w[1] or 0)) if ways else None

    def may_tell(self, neighbour, learned_from):
        """What a customer said goes to everybody. Everything else goes to customers only."""
        return (self.leaks or learned_from is None or self.near[learned_from] == CUSTOMER
                or self.near[neighbour] == CUSTOMER)


class Internet:
    def __init__(self, checking=(), signed=()):
        self.nets = {n: Network(n, n in checking) for n in NAMES}
        self.signed = [(ipaddress.ip_network(p), longest, origin) for p, longest, origin in signed]
        self.mail, self.messages, self.refused = deque(), 0, 0
        for provider, customer in CONTRACTS:
            self.nets[provider].near[customer], self.nets[customer].near[provider] = CUSTOMER, PROVIDER
        for a, b in PEERS:
            self.nets[a].near[b] = self.nets[b].near[a] = PEER

    def validate(self, prefix, origin):
        """Origin validation, as in RFC 6811: valid, invalid or not found."""
        covering = [r for r in self.signed if prefix.subnet_of(r[0])]
        if not covering:
            return "not found"
        return "valid" if any(o == origin and prefix.prefixlen <= longest for _, longest, o in covering) else "invalid"

    def announce(self, number, prefix):
        prefix = ipaddress.ip_network(prefix)
        self.nets[number].own.add(prefix)
        self.spread(self.nets[number], prefix)
        self.settle()

    def leak(self, number):
        """This network now passes on everything to everybody."""
        net = self.nets[number]
        net.leaks = True
        for prefix in {p for p, _ in net.heard} | net.own:
            self.spread(net, prefix)
        self.settle()

    def spread(self, net, prefix):
        best = net.best(prefix)
        for neighbour in net.near:
            tell = best and best[1] != neighbour and net.may_tell(neighbour, best[1])
            self.mail.append((net.number, neighbour, prefix, (net.number, *best[0]) if tell else None))

    def settle(self):
        """Deliver messages until nobody changes their mind."""
        while self.mail:
            sender, to, prefix, path = self.mail.popleft()
            net, key = self.nets[to], (prefix, sender)
            before = net.best(prefix)
            if path and to in path:
                path = None                        # our own number: the news went round in a circle
            if path and net.checks_origin and self.validate(prefix, path[-1]) == "invalid":
                path, self.refused = None, self.refused + 1
            if path:
                net.heard[key] = path
                self.messages += 1
            else:
                net.heard.pop(key, None)
            if net.best(prefix) != before:
                self.spread(net, prefix)

    def way(self, start, address):
        """Follow a packet: at every network the most precise prefix, then its best way."""
        address, here, way = ipaddress.ip_address(address), start, [start]
        while len(way) < 9:
            net = self.nets[here]
            fits = [p for p in {p for p, _ in net.heard} | net.own if address in p]
            if not fits:
                return way, "no route"
            _, following = net.best(max(fits, key=lambda p: p.prefixlen))
            if following is None:
                return way, "arrived"
            here = following
            way.append(here)
        return way, "goes in circles"`, [
      ['PREFERENCE = {None: 400', 'Real networks write such numbers into their routers as the local preference. It is looked at before the length of the path.'],
      ['return min(ways, key=', 'Three questions, one after the other: what does it earn, how long is it, and which neighbour has the smaller number? The last one only makes sure that there is always an answer.'],
      ['def may_tell(self, neighbour, learned_from)', 'The rule of telling, in two lines. A network that forgets it leaks.'],
      ['return "valid" if any(o == origin', 'Two things must fit: the network at the end of the path, and the length of the prefix.'],
      ['if path and to in path:', 'A network that finds itself in a path ignores it. This is how [[bgp]] avoids circles.'],
      ['max(fits, key=lambda p: p.prefixlen)', 'Packets always follow the most precise prefix, whatever the contracts say. This will matter in a moment.'],
    ]) },
    { title: 'Let them talk', text: 'First everybody behaves. Then the shop makes a mistake. Then the café claims what is not its own.', code: source('try_bgp.py', `from bgp import NAMES, Internet

SCHOOL, SHOP, CAFE = 64500, 64501, 64502
def show(title, net, address="192.0.2.10"):
    print(title)
    for start in NAMES:
        way, end = net.way(start, address)
        print(f"  {NAMES[start]:7}" + " > ".join(NAMES[n] for n in way) + ("" if end == "arrived" else f"  ({end})"))

quiet = Internet()
quiet.announce(SCHOOL, "192.0.2.0/24")
show("1. Everybody behaves. The way to the school, 192.0.2.10:", quiet)

# The shop buys from Coast and from Hill. Then it repeats to each what the other one said.
leaky = Internet()
leaky.announce(SCHOOL, "192.0.2.0/24")
leaky.leak(SHOP)
show("2. The shop leaks what it hears:", leaky)

def hijack(prefix, checking=(), signed=()):
    net = Internet(checking, signed)
    net.announce(SCHOOL, "192.0.2.0/24")
    net.announce(CAFE, prefix)
    lost = [NAMES[n] for n in NAMES if n not in (SCHOOL, CAFE) and net.way(n, "192.0.2.10")[0][-1] == CAFE]
    return net, lost

roa = [("192.0.2.0/24", 24, SCHOOL)]               # signed: only the school, and nothing longer than /24
everyone = tuple(NAMES)
print("3. The café announces the school's addresses. Who sends to the wrong place?")
for text, prefix, checking in [("same prefix, nobody checks", "192.0.2.0/24", ()), ("longer prefix, nobody checks", "192.0.2.0/25", ()),
                               ("longer prefix, Hill checks", "192.0.2.0/25", (64499,)), ("longer prefix, North and South check", "192.0.2.0/25", (64496, 64497)),
                               ("longer prefix, all check", "192.0.2.0/25", everyone)]:
    net, lost = hijack(prefix, checking, roa)
    print(f"  {text:38}{', '.join(lost) or 'nobody'}")

# What must always be true.
for start in NAMES:
    way, end = quiet.way(start, "192.0.2.10")
    assert end == "arrived" and way[-1] == SCHOOL and len(set(way)) == len(way)
assert SHOP not in [n for s in NAMES if s != SHOP for n in quiet.way(s, "192.0.2.10")[0]]
assert hijack("192.0.2.0/25", everyone, roa)[1] == []
assert quiet.validate(next(iter(quiet.nets[SCHOOL].own)), SCHOOL) == "not found"
forged = Internet(everyone, roa)                   # a path can lie: here the café adds the school's number at the end
forged.nets[64499].heard[(next(iter(quiet.nets[SCHOOL].own)), CAFE)] = (CAFE, SCHOOL)
print("4. A path that only ends in the right number is", forged.validate(next(iter(quiet.nets[SCHOOL].own)), SCHOOL))
print("all checks passed")`, [
      ['leaky.leak(SHOP)', 'The shop buys from two providers, and now repeats to each what the other one said.'],
      ['roa = [("192.0.2.0/24", 24, SCHOOL)]', 'A signed statement of the holder: only network 64500 may announce this, and nothing longer than /24. In the real world this is a route origin authorization.'],
      ['net.announce(CAFE, prefix)', 'The false claim. In real life it is most often a typing mistake.'],
      ['forged.nets[64499].heard', 'What the check cannot see: a path that was made up, with the right number at its end.'],
    ]) },
    { title: 'Read the result', text: 'Compare the second part with the first, line by line.', output: `1. Everybody behaves. The way to the school, 192.0.2.10:
  North  North > Coast > School
  South  South > North > Coast > School
  Coast  Coast > School
  Hill   Hill > Coast > School
  School School
  Shop   Shop > Coast > School
  Café   Café > Hill > Coast > School
2. The shop leaks what it hears:
  North  North > Coast > School
  South  South > Hill > Shop > Coast > School
  Coast  Coast > School
  Hill   Hill > Shop > Coast > School
  School School
  Shop   Shop > Coast > School
  Café   Café > Hill > Shop > Coast > School
3. The café announces the school's addresses. Who sends to the wrong place?
  same prefix, nobody checks            South, Hill
  longer prefix, nobody checks          North, South, Coast, Hill, Shop
  longer prefix, Hill checks            nobody
  longer prefix, North and South check  North, South, Coast, Hill, Shop
  longer prefix, all check              nobody
4. A path that only ends in the right number is valid
all checks passed` },
    { title: 'Explain the leak', text: 'Hill has two ways to the school: through its peer Coast, or through its customer, the shop. The way through the customer earns money, so Hill takes it, although it is longer. Now a small shop carries the traffic of Hill, South and the café. In reality its line would be full at once. RFC 7908 calls this a **hairpin turn**, and it is an accident far more often than an attack.' },
    { title: 'Explain the false announcement', text: 'With the same prefix, only those who are nearer to the café by contract are misled. With a longer prefix, everybody is, because precision beats everything else. Now look at the line where only North and South check. They refuse the false prefix, and send their packets to Coast, the right way. Coast does not check, and passes them to the café all the same. A check protects your decision, and not that of the next network. When Hill checks, the claim gets no further, because Hill is the only way out of the café.' },
  ],
  explanation: ['There is no centre in this program, and none in the internet. Each network decides for itself, from what its neighbours told it. That the whole works is a result of many separate contracts.', 'The shortest way is often not the one that is taken. A router inside a company asks “how far?”. A network among networks asks “who pays?” first.', 'Origin validation answers one question: may this network announce this prefix? It says nothing about the networks in between. That is why filters at the border to each customer are needed as well.'],
  tests: [test('Run `try_bgp.py`.', 'Four parts, and “all checks passed”. In the first part, the way from South leads through North.'), test('Make the shop a customer of Coast only.', 'It has nothing left to leak: the second part looks like the first.'), test('Let only Coast check, and announce the /25.', 'Only Coast itself is safe. North hears the claim from South, and the shop hears it from Hill. Predict this before you run it.'), test('Change the signed length from 24 to 25.', 'The café is still refused, because its number is wrong. But a made-up path that ends in 64500 would now pass for the /25 as well. Sign only the lengths that you really announce.')],
  result: 'A model of 104 lines in which contracts decide, and a table that shows who is protected by whose checks.',
  real: ['Real BGP has more steps in its choice, many routers inside each network, and sessions that can break. About a dozen criteria are common, and each maker orders some of them in its own way.', 'The contracts here are the simple kind. Real ones have exceptions, prices for certain regions, and agreements that nobody publishes.', 'Real networks also filter: by lists of what a customer may announce, by the largest number of prefixes, and by length. RFC 7454 collects such habits.', 'Our messages arrive in order, and settle quickly. In the internet, news of a change can take minutes to be known everywhere.'],
  checked: 'Run with Python 3.12 on Windows 11. The output shown is the real one. The checks at the end cover all seven starting points, the rule that the shop carries nobody, and the false announcement with everybody checking. No real network, route collector or registry was asked.',
  improvements: ['Add filters: Hill accepts from the shop only what belongs to the shop. Does the leak still happen?', 'Let the café announce the same /24, and find a contract that makes its claim lose everywhere.', 'Cut the link between Coast and the school, and let the school buy from Hill too. Count the messages until it is quiet.', 'Give each network two routers, so that the rules inside a network matter as well.', 'Draw the seven networks, and colour those that reach the wrong place.'],
  references: [cite('routeLeaks', 'What a route leak is, with six types. The shop is of type 1.'), cite('rov', 'Valid, invalid and not found, and the remark that the path itself is not checked.'), cite('bgpOps', 'Filters and habits that keep an announcement where it belongs.'), cite('cloudflareBgp', 'A readable introduction to BGP and autonomous systems.')],
} satisfies NetworkProject
