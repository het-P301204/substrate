import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'data-centre-topology',
  objective: 'Design a small data centre with four racks, and calculate what is left when a switch, a rack or a power feed fails.',
  prerequisites: [need('The network inside a data centre', '/learn/data-centre-networks'), need('Leaf and spine, in a drawing', '/visualizations/spine-leaf'), need('A rack, unit by unit', '/visualizations/rack-explorer'), need('Plan a data centre network, in the lab', '/lab/internet/data-centre-fabric')],
  setup: ['Python 3, and nothing else.', 'Two files in one folder, `fabric.py` and `try_fabric.py`.', 'Paper with a grid, for the drawing of one rack with its 42 units.'],
  requirements: ['64 servers in four racks, each joined to two different leaf switches.', 'Any single switch may fail, and no server is cut off.', 'With everything in order, a leaf promises its servers at most four times what its uplinks can carry.', 'Each rack keeps running on one of its two power feeds.'],
  architecture: {
    label: 'Two spine switches at the top, four leaf switches below, each leaf joined to each spine. Racks 1 and 2 hang on the first pair of leaves, racks 3 and 4 on the second pair.',
    nodes: { s1: ['Spine 1', 1, 0, 'connection'], s2: ['Spine 2', 2, 0, 'connection'], l1: ['Leaf 1', 0, 1, 'connection'], l2: ['Leaf 2', 1, 1, 'connection'], l3: ['Leaf 3', 2, 1, 'connection'], l4: ['Leaf 4', 3, 1, 'connection'], r1: ['Rack 1, 16 servers', 0, 2, 'machines'], r2: ['Rack 2, 16 servers', 1, 2, 'machines'], r3: ['Rack 3, 16 servers', 2, 2, 'machines'], r4: ['Rack 4, 16 servers', 3, 2, 'machines'] },
    links: ['s1<>l1: 100', 's1<>l2', 's1<>l3', 's1<>l4', 's2<>l1', 's2<>l2', 's2<>l3', 's2<>l4: 100', 'l1<>r1: 25', 'l1<>r2', 'l2<>r1', 'l2<>r2: 25', 'l3<>r3: 25', 'l3<>r4', 'l4<>r3', 'l4<>r4: 25'],
  },
  steps: [
    { title: 'Count cables on paper', text: 'Each server has two cables, each leaf has one to each spine. How many cables are there? Then calculate the **[[oversubscription]]** of one leaf: 32 server ports of 25 Gbit/s, two uplinks of 100 Gbit/s. A ratio of 4 to 1 means that not everybody can send at full speed to other racks at once. That is usual, and it is a decision.' },
    { title: 'Write the model', text: 'The network is a dictionary: every box, and the boxes it is joined to. A search from box to box finds the shortest ways and counts how many are equally short. The power of a rack is one sum.', code: source('fabric.py', `"""A small data centre as numbers: leaves, spines, racks and two power feeds."""
from collections import deque

LEAVES, SPINES, SERVERS_PER_RACK = 4, 2, 16
SERVER_LINKS, SERVER_SPEED, UPLINK_SPEED = 2, 25, 100            # each server hangs on both leaves of its pair
WATT = {"server": 450, "leaf": 350, "spine": 500}
FEED_LIMIT = 11_000                                              # watts that one feed can give to one rack


def build():
    """Name of every box -> the boxes it is joined to, with the speed in Gbit/s."""
    links = {}
    def join(a, b, speed):
        links.setdefault(a, {})[b] = speed
        links.setdefault(b, {})[a] = speed
    for leaf in range(1, LEAVES + 1):
        for spine in range(1, SPINES + 1):
            join(f"leaf{leaf}", f"spine{spine}", UPLINK_SPEED)
    for rack in range(1, LEAVES + 1):
        partner = rack + 1 if rack % 2 else rack - 1             # racks 1 and 2 share their leaves, so do 3 and 4
        for n in range(1, SERVERS_PER_RACK + 1):
            for leaf in (rack, partner):
                join(f"r{rack}s{n}", f"leaf{leaf}", SERVER_SPEED)
    return links


def without(links, *dead):
    return {a: {b: s for b, s in near.items() if b not in dead} for a, near in links.items() if a not in dead}


def shortest_ways(links, start, target):
    """Number of steps, and how many equally short ways there are."""
    steps, ways, queue = {start: 0}, {start: 1}, deque([start])
    while queue:
        here = queue.popleft()
        for there in links[here]:
            if here != start and here.startswith("r"):
                continue                                         # servers do not pass on other people's packets
            if there not in steps:
                steps[there], ways[there] = steps[here] + 1, 0
                queue.append(there)
            if steps[there] == steps[here] + 1:
                ways[there] += ways[here]
    return steps.get(target), ways.get(target, 0)


def oversubscription(links, leaf):
    """What the servers could send at once, divided by what leads upwards."""
    down = sum(speed for box, speed in links[leaf].items() if box.startswith("r"))
    up = sum(speed for box, speed in links[leaf].items() if box.startswith("spine"))
    return down / up if up else float("inf")


def servers(links):
    return [box for box in links if box.startswith("r")]


def cut_off(links):
    """Servers outside the largest group that can still talk to each other."""
    alive = servers(links)
    groups = [{b for b in alive if shortest_ways(links, a, b)[0] is not None} for a in alive]
    return sorted(set(alive) - max(groups, key=len))


def rack_power(rack, feeds=2):
    """Watts for each feed. Every box has two power supplies, which share the load while both feeds live."""
    spine = WATT["spine"] if rack <= SPINES else 0               # the spines stand in the first racks
    return (SERVERS_PER_RACK * WATT["server"] + WATT["leaf"] + spine) / feeds`, [
      ['LEAVES, SPINES, SERVERS_PER_RACK', 'All decisions stand at the top. Change one number, and everything is calculated again.'],
      ['WATT = {"server": 450', 'Our own assumptions, not values of a product. In a real plan they come from measurements under load.'],
      ['partner = rack + 1 if rack % 2', 'Each server hangs on the leaf of its own rack and on the one next door. So a leaf may die.'],
      ['if here != start and here.startswith("r")', 'Servers are ends of the network, not roads through it. Without this line, the model would find ways that do not exist.'],
      ['ways[there] += ways[here]', 'Equally short ways are added up. The switches spread the conversations over all of them.'],
      ['return sorted(set(alive) - max(groups, key=len))', 'If the network falls apart, the largest group counts as “the network”, and the others are cut off.'],
    ]) },
    { title: 'Break it', text: 'One switch at a time, a whole rack, then pairs of switches.', code: source('try_fabric.py', `from itertools import combinations
from fabric import FEED_LIMIT, LEAVES, SPINES, build, cut_off, oversubscription, rack_power, servers, shortest_ways, without

whole = build()
boxes = [b for b in whole if not b.startswith("r")]
print(f"{len(servers(whole))} servers, {len(boxes)} switches, {sum(map(len, whole.values())) // 2} cables")
print("same rack:      steps, ways =", shortest_ways(whole, "r1s1", "r1s2"))
print("other end:      steps, ways =", shortest_ways(whole, "r1s1", "r4s16"))
print(f"oversubscription of a leaf: {oversubscription(whole, 'leaf1'):.1f} to 1\\n")

print("dead            servers left  cut off  oversubscription")
def line(name, *dead):
    rest = without(whole, *dead)
    worst = max(oversubscription(rest, b) for b in rest if b.startswith("leaf"))
    print(f"{name:16}{len(servers(rest)):12}{len(cut_off(rest)):9}{worst:15.1f} to 1")
    return rest
line("nothing")
line("one spine", "spine1")
line("one leaf", "leaf1")
line("rack 1", "leaf1", *[b for b in whole if b.startswith("r1s")])
line("leaf 1 and 2", "leaf1", "leaf2")

print("\\nrack   both feeds   one feed   limit")
for rack in range(1, LEAVES + 1):
    print(f"{rack:4}{rack_power(rack):10.0f} W{rack_power(rack, 1):9.0f} W{FEED_LIMIT:7} W")
    assert rack_power(rack, 1) <= FEED_LIMIT, f"rack {rack} dies with its first feed"

# No single box may cut anybody off. Which pairs do?
for box in boxes:
    assert not cut_off(without(whole, box)), box
pairs = [p for p in combinations(boxes, 2) if cut_off(without(whole, *p))]
print("\\nany single switch may fail. Pairs that hurt:", ", ".join("+".join(p) for p in pairs))
print("all checks passed")`, [
      ['line("rack 1", "leaf1"', 'A whole rack: its servers and its leaf together, as in a fire or a leak of cooling water.'],
      ['assert rack_power(rack, 1) <= FEED_LIMIT', 'The most forgotten check. Two feeds help only if one of them can carry everything.'],
      ['for box in boxes:', 'Every single switch is taken away once. The requirement is tested, not believed.'],
      ['pairs = [p for p in combinations(boxes, 2)', 'Fifteen pairs. Three of them hurt, and now you know which.'],
    ]) },
    { title: 'Read the result', text: 'Compare the fourth column. A dead spine doubles it. A dead leaf does not change it, and costs something all the same: the 32 servers below it keep one cable of two, so both what they can send and what leads upwards are halved.', output: `64 servers, 6 switches, 136 cables
same rack:      steps, ways = (2, 2)
other end:      steps, ways = (4, 8)
oversubscription of a leaf: 4.0 to 1

dead            servers left  cut off  oversubscription
nothing                   64        0            4.0 to 1
one spine                 64        0            8.0 to 1
one leaf                  64        0            4.0 to 1
rack 1                    48        0            4.0 to 1
leaf 1 and 2              64       32            4.0 to 1

rack   both feeds   one feed   limit
   1      4025 W     8050 W  11000 W
   2      4025 W     8050 W  11000 W
   3      3775 W     7550 W  11000 W
   4      3775 W     7550 W  11000 W

any single switch may fail. Pairs that hurt: leaf1+leaf2, spine1+spine2, leaf3+leaf4
all checks passed` },
    { title: 'Draw rack 1', text: 'A rack has 42 units of 44.45 mm. Place 16 servers of one unit each, the leaf, one spine, two power strips at the sides, and a shelf for cables. Heavy things go to the bottom. Mark which plug of each server goes to feed A and which to feed B. Why should the two cables never go to the same strip?' },
    { title: 'Change one decision', text: 'Give the data centre a third spine by changing one number. Then compare: how much does the ratio improve in normal times, and how much with one spine dead? Write one sentence for the person who has to pay for it.' },
  ],
  explanation: ['In a spine-leaf network, every server is two or four steps away from every other. There is no far corner, so it does not matter much where a program runs.', 'A dead spine cuts nobody off. It takes half the capacity between the racks. The ratio of 8 to 1 is the honest price of the first failure, and it will be noticed on a busy day.', 'Losing leaf 1 and leaf 2 together cuts off 32 servers. So the two must not share a power strip, a cable tray or an update at the same minute. What is redundant on paper has to be independent in the building.'],
  tests: [test('Run `try_fabric.py`.', '136 cables, the two tables, three pairs that hurt, and “all checks passed”.'), test('Set `SPINES` to 3.', 'The ratio falls to 2.7 to 1, and with one spine dead it is 4 to 1. The pair of spines no longer hurts.'), test('Set `WATT["server"]` to 700.', 'The program stops: rack 1 dies with its first feed, although both feeds together would be enough.'), test('Replace `(rack, partner)` by `(rack,)`.', 'The program stops at leaf 1. With one cable each, 16 servers depend on one switch.')],
  result: 'A small data centre in 68 lines, a list of the pairs that must be kept apart, and numbers instead of a feeling of safety.',
  real: ['Real switches spread conversations, not single packets, and they do it by a hash. Two large transfers can meet on the same cable while another one is empty.', 'The rest of the building is missing: cooling, batteries, generators, fire protection, and the lines to the outside. Each of them can stop everything.', 'Electrical limits come with rules of their own, and circuits are not loaded to the full. An electrician plans that part.', 'Two leaves that serve the same server have to act as one towards it, or the server has to route by itself. Both need configuration that this model leaves out.'],
  checked: 'Run with Python 3.12 on Windows 11. The output shown is the real one. The three changes in the tests were made and gave the results described. The numbers for power are assumptions, and nothing was compared with a real installation.',
  improvements: ['Let 200 random pairs of servers send at once, choose one of the equal ways for each at random, and find the busiest cable.', 'Add a border leaf that leads to the internet, and test what its failure means.', 'Give each box a feed, A, B or both, and calculate who is left when feed A fails.', 'Write the cable list as a table: from port, to port, length, colour. This is what somebody in the building needs.', 'Plan a second data centre, and decide what is copied there and how old the copy may be.'],
  references: [cite('closBgp', 'Networks of leaves and spines in large data centres, and how they are routed.'), cite('uptimeTiers', 'Four classes of data centre, by what may fail or be repaired without a stop.'), cite('opencompute', 'Open designs for racks and their power.')],
} satisfies NetworkProject
