import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { NetworkProject } from '../types'

export default {
  id: 'multi-router-lab',
  objective: 'Let five routers find the way by themselves, once from what their neighbours claim and once from a map, and measure how long each needs after a cable is cut.',
  prerequisites: [need('How a router chooses', '/learn/how-routing-works'), need('Dynamic routing protocols', '/learn/dynamic-routing-protocols'), need('Three routers in a row, on the bench', '/lab/networking/multi-router'), need('Project: a small school with four networks', '/networks/projects/multi-subnet-network')],
  setup: ['Python 3, and nothing else. The routers are objects in one program, so no packet leaves it.', 'Two files in one folder, `routers.py` and `try_routers.py`.', 'Paper. Draw the ring A, B, C, D, E. Write 1 at every link, and 5 at the one between A and E.'],
  requirements: ['Both methods find the same distances between all 25 pairs of routers.', 'After one link is cut, every router has the right new distance, without being told by you.', 'When a router disappears, the others stop believing in it after a limited number of rounds.', 'You can say, for each method, what a router knows and what it only believes.'],
  architecture: {
    label: 'Five routers in a ring. Four links cost 1. The link between A and E costs 5, so nobody uses it until another one is cut.',
    nodes: { a: ['Router A', 0, 0, 'connection'], b: ['Router B', 1, 0, 'connection'], c: ['Router C', 2, 0, 'connection'], e: ['Router E', 0, 1, 'connection'], d: ['Router D', 2, 1, 'connection'] },
    links: ['a<>b: 1', 'b<>c: 1', 'c<>d: 1', 'd<>e: 1', 'a<>e: 5'],
  },
  steps: [
    { title: 'Work it out on paper first', text: 'Which way does a packet from A to E take, the direct link or the long way round? Then cut the link between D and E in your drawing, and write down the new cost from D to E. The program will check you.' },
    { title: 'Write the routers', text: 'There are two kinds of thinking in this file. `DistanceRouter` only hears numbers: “I can reach E in 3.” It adds the cost of the link and compares. That is **distance vector**, the idea behind RIP. `shortest` gets the whole list of links and calculates the shortest ways with the method of Dijkstra. That is **[[link-state|link state]]**, the idea behind [[ospf]].', code: source('routers.py', `"""Five routers that learn the way: first from distances, then from a map."""
import heapq

LINKS = {("A", "B"): 1, ("B", "C"): 1, ("C", "D"): 1, ("D", "E"): 1, ("A", "E"): 5}
INFINITY = 16                                      # the number that RIP uses for "cannot be reached"


def neighbours(links):
    """Who is joined to whom, and at what cost."""
    table = {name: {} for pair in links for name in pair}
    for (a, b), cost in links.items():
        table[a][b] = table[b][a] = cost
    return table


class DistanceRouter:
    """Knows its neighbours and what they claim. It never sees the whole network."""

    def __init__(self, name):
        self.name, self.routes = name, {name: (0, name)}      # target -> (distance, next hop)

    def tell(self, to, split_horizon):
        """What it says to one neighbour. With split horizon it leaves out what it learned from there."""
        return {target: distance for target, (distance, via) in self.routes.items()
                if not (split_horizon and via == to and target != self.name)}

    def listen(self, sender, cost, claims):
        changed = False
        for target, distance in claims.items():
            offer = min(distance + cost, INFINITY)
            now, via = self.routes.get(target, (INFINITY, None))
            # A better offer counts. So does a worse one, if it comes from the router we use.
            if offer < now or (via == sender and offer != now):
                self.routes[target], changed = (offer, sender), True
        return changed

    def lose(self, neighbour):
        """The cable is dead. Everything that went through it is out of reach."""
        for target, (_, via) in self.routes.items():
            if via == neighbour:
                self.routes[target] = (INFINITY, via)


def exchange(routers, links, split_horizon, watch=None, limit=200):
    """Rounds of messages until nobody learns anything new."""
    near, story = neighbours(links), []
    for round_number in range(1, limit):
        mail = [(to, name, near[name][to], routers[name].tell(to, split_horizon))
                for name in near for to in near[name]]            # everybody speaks at once
        changed = [routers[to].listen(sender, cost, claims) for to, sender, cost, claims in mail]
        if watch:
            story.append(routers[watch[0]].routes[watch[1]][0])
        if not any(changed):
            return round_number, story
    return limit, story


def shortest(links, start):
    """Link state: every router has the whole map, and calculates for itself (Dijkstra)."""
    near, best, queue = neighbours(links), {}, [(0, start, start)]
    while queue:
        distance, here, first = heapq.heappop(queue)
        if here in best:
            continue
        best[here] = (distance, first)
        for there, cost in near[here].items():
            if there not in best:
                heapq.heappush(queue, (distance + cost, there, there if here == start else first))
    return best


def flood(links, start):
    """Rounds until the news from one router has reached all others."""
    near, known, rounds = neighbours(links), {start}, 0
    while len(known) < len(near):
        known |= {there for here in known for there in near[here]}
        rounds += 1
    return rounds


def path(tables, start, target):
    """Follow the next hops. This is what a packet does."""
    way = [start]
    while way[-1] != target and len(way) <= 9:
        distance, hop = tables[way[-1]].get(target, (INFINITY, None))
        if distance >= INFINITY:
            return "no way"
        way.append(hop)
    return " ".join(way) + (" ... in circles" if way[-1] != target else "")


def show(tables):
    names = sorted(tables)
    print("from   " + "".join(f"to {n}    " for n in names))
    for a in names:
        print(f"{a:7}" + "".join(f"{tables[a][b][0]:2} via {tables[a][b][1]} " for b in names))`, [
      ['INFINITY = 16', 'RIP counts at most 15 routers. Sixteen means: not reachable. The limit is what ends the counting later on.'],
      ['if not (split_horizon and via == to', 'Split horizon: do not tell somebody what you know only from them.'],
      ['if offer < now or (via == sender and offer != now)', 'The heart of it. Good news is taken from anybody. Bad news counts only from the router that we rely on.'],
      ['# everybody speaks at once', 'The messages of a round are written before any is read. So a router can still repeat old news, just as in a real network.'],
      ['def shortest(links, start)', 'The nearest router that is not settled yet is always settled next. Its distance can no longer get better.'],
      ['there if here == start else first', 'A router needs only the first step of the way, so that is what is kept.'],
    ]) },
    { title: 'Run it, then cut a link', text: 'The program compares both methods, cuts D-E, and at last removes E altogether.', code: source('try_routers.py', `from routers import LINKS, INFINITY, DistanceRouter, exchange, flood, path, shortest, show

def learn(links, split_horizon=True):
    routers = {n: DistanceRouter(n) for n in "ABCDE"}
    rounds, _ = exchange(routers, links, split_horizon)
    return routers, rounds

routers, rounds = learn(LINKS)
tables = {n: r.routes for n, r in routers.items()}
show(tables)
print(f"distance vector: quiet after {rounds} rounds. A to E: {path(tables, 'A', 'E')}")

maps = {n: shortest(LINKS, n) for n in "ABCDE"}
print(f"link state: news from A needs {flood(LINKS, 'A')} rounds. A to E: {path(maps, 'A', 'E')}")
assert all(tables[a][b][0] == maps[a][b][0] for a in "ABCDE" for b in "ABCDE")

# Cut the cable between D and E.
cut = {pair: cost for pair, cost in LINKS.items() if pair != ("D", "E")}
maps = {n: shortest(cut, n) for n in "ABCDE"}
print(f"\\nD-E is cut. The map says, from D to E: {path(maps, 'D', 'E')}, cost {maps['D']['E'][0]}")
for split in (False, True):
    routers, _ = learn(LINKS, split)
    routers["D"].lose("E"), routers["E"].lose("D")
    rounds, story = exchange(routers, cut, split, watch=("D", "E"))
    after = {n: r.routes for n, r in routers.items()}
    print(f"split horizon {'on ' if split else 'off'}: D believes that E is {story} away, quiet after {rounds} rounds")
    assert all(after[a][b][0] == maps[a][b][0] for a in "ABCDE" for b in "ABCDE")

# Now E is cut off completely.
alone = {pair: cost for pair, cost in LINKS.items() if "E" not in pair}
for split in (False, True):
    routers, _ = learn(LINKS, split)
    routers["D"].lose("E"), routers["A"].lose("E")
    del routers["E"]
    rounds, story = exchange(routers, alone, split, watch=("D", "E"))
    print(f"E is gone, split horizon {'on ' if split else 'off'}: {story}, quiet after {rounds} rounds")
    assert all(r.routes["E"][0] == INFINITY for r in routers.values())
print("all checks passed")`, [
      ['assert all(tables[a][b][0] == maps[a][b][0]', 'Two methods that share no line of code agree on all 25 distances. That is a strong check.'],
      ['routers["D"].lose("E")', 'Only the two ends of the cable notice that it is dead. Everybody else has to be told.'],
      ['del routers["E"]', 'E is switched off. Nobody can say goodbye for it.'],
    ]) },
    { title: 'Read the result', text: 'The numbers in square brackets are what router D believes about its distance to E, round after round.', output: `from   to A    to B    to C    to D    to E    
A       0 via A  1 via B  2 via B  3 via B  4 via B 
B       1 via A  0 via B  1 via C  2 via C  3 via C 
C       2 via B  1 via B  0 via C  1 via D  2 via D 
D       3 via C  2 via C  1 via C  0 via D  1 via E 
E       4 via D  3 via D  2 via D  1 via D  0 via E 
distance vector: quiet after 5 rounds. A to E: A B C D E
link state: news from A needs 2 rounds. A to E: A B C D E

D-E is cut. The map says, from D to E: D C B A E, cost 8
split horizon off: D believes that E is [3, 16, 5, 16, 7, 8, 8] away, quiet after 7 rounds
split horizon on : D believes that E is [16, 16, 16, 16, 16, 8, 8] away, quiet after 7 rounds
E is gone, split horizon off: [3, 16, 5, 16, 7, 16, 9, 16, 11, 16, 13, 16, 15, 16, 16], quiet after 15 rounds
E is gone, split horizon on : [16, 16, 16, 16], quiet after 4 rounds
all checks passed` },
    { title: 'Understand the strange numbers', text: 'Without split horizon, D asks “who knows a way to E?”, and C answers “I do, in 2”. C means the way through D. So D believes in a way that leads back to itself, and a packet would run between the two until its [[ttl]] is used up. When E is really gone, the false distance grows by two every second round, until it reaches 16. This is called **counting to infinity**. With split horizon, C keeps quiet, and it is over after four rounds.' },
    { title: 'Compare the prices', text: 'With link state, the news travels to everybody in two rounds, and then each router calculates once. The price is that every router must hold the same map. Write down which of the two you would choose for five routers, and which for five hundred, and why.' },
  ],
  explanation: ['A router needs two things for a packet: the target and the next hop. How the table was filled makes no difference to the packet. That is why both methods can be compared so easily.', 'Distance vector trusts sums that others have done. It needs little memory, and it is slow with bad news, because nobody can see whether a claim leads through itself.', 'Link state sends facts instead of sums: “I am joined to B, at cost 1”. Everybody calculates from the same facts, so all arrive at ways that fit together. While the facts are still on their way, two routers can disagree for a moment, and loops are possible there too.'],
  tests: [test('Run `try_routers.py`.', 'The table of 25 distances, and “all checks passed” in the last line.'), test('Change the cost of A-E from 5 to 3.', 'A now goes straight to E. B still goes through C and D, at cost 3, because the way through A would cost 4. Check it by hand.'), test('Set `INFINITY` to 64.', 'The last experiment without split horizon runs about four times as long. RIP keeps the number small for this reason.'), test('After the cut, print `path(maps, "B", "E")` as well.', '`B A E`. The expensive link that nobody used before is now the way for everybody.')],
  result: 'Two small routing protocols that agree with each other, a list of rounds for three failures, and a reason why RIP counts only to 15.',
  real: ['Real routers do not work in rounds. RIP sends its table every 30 seconds by default, and at once when something changes. Messages can also get lost.', 'OSPF first has to find its neighbours, agree with them, and keep the map the same everywhere. It also divides large networks into areas. Our program starts with a finished map.', 'Nobody here lies. Real protocols can protect their messages with a shared key, because a router that announces wrong ways can draw traffic to itself.', 'Costs are usually derived from the speed of a link, and an administrator can change them to move traffic.'],
  checked: 'Run with Python 3.12 on Windows 11. The output shown is the real one. The program itself compares all 25 pairs in the whole network, all pairs after the cut with and without split horizon, and the end of the counting. It was not compared with a real router.',
  improvements: ['Add **poisoned reverse**: tell the neighbour “16” where split horizon keeps silent. Does it change the number of rounds?', 'Give every link a delay instead of a round, and find out which router learns the news last.', 'Let one router announce a false distance of 0 to E. Which routers believe it, and how could they notice?', 'Read the links from a JSON file, and draw them with the distances.', 'Let link state count its messages, and compare them with those of distance vector.'],
  references: [cite('ripv2', 'Distance vector in detail: infinity, split horizon and the 30 seconds.'), cite('ospf', 'Link state: every router calculates the shortest paths with itself as the root.'), cite('frrOspf', 'How OSPF is set up in a free implementation.')],
} satisfies NetworkProject
