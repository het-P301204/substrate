import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

export default {
  id: 'firewall-policy',
  objective: 'Write the rules of a small firewall as a table, let a program apply them to packets, and prove with a list of expectations that exactly the right things get through.',
  prerequisites: [need('Firewalls and segments', '/learn/firewalls-and-segmentation'), need('Write firewall rules', '/lab/networking/firewall-rules'), need('Drawing: a firewall, packet by packet', '/visualizations/firewall'), need('Table: firewalls and their relatives', '/networks/tables#firewall-kinds')],
  setup: ['Python 3, and nothing else.', 'An empty folder with two files, `firewall.py` and `prove.py`.', 'The network of the example: staff, guests and servers, each with a range of its own, and everything else as “outside”.'],
  requirements: ['Every rule is one readable line, with a reason at the end.', 'Rules are checked from the top. What no rule allows is dropped.', 'Answers to an allowed conversation pass without a rule of their own.', 'At least twelve expectations are written down **before** the rules, half of them refusals.', 'The program finds rules that can never act.'],
  architecture: {
    label: 'The firewall stands between four zones. The rules and the expectations are two separate lists.',
    nodes: { staff: ['Staff, 192.168.10.0/24', 0, 0, 'machines'], guests: ['Guests, 192.168.20.0/24', 0, 1, 'machines'], fw: ['Firewall', 1, 1, 'logic'], servers: ['Servers, 192.168.30.0/24', 2, 0, 'machines'], out: ['Outside', 2, 1, 'connection'], rules: ['Rules, firewall.py', 1, 0, 'code'], must: ['Expectations, prove.py', 1, 2, 'code'] },
    links: ['staff<>fw', 'guests<>fw', 'fw<>servers', 'fw<>out', 'rules>fw', 'must>fw'],
  },
  steps: [
    { title: 'Write down what must be true', text: 'Begin with sentences, not with rules. “Staff open the intranet.” “A guest does not find shared folders of the staff.” “A stranger does not reach the login of the server.” The refusals are the more important half, because nobody complains when something works that should not.' },
    { title: 'Write the firewall', text: 'The policy is a table with one rule in each line. The program turns every line into a rule, sorts addresses into zones, and keeps a memory of conversations.', code: source('firewall.py', `"""A packet filter with a memory. Rules are checked from the top, and what no rule allows is dropped."""
from dataclasses import dataclass
from ipaddress import ip_address, ip_network

ZONES = {                                     # the most precise network wins
    "guests": ip_network("192.168.20.0/24"),
    "staff": ip_network("192.168.10.0/24"),
    "servers": ip_network("192.168.30.0/24"),
    "outside": ip_network("0.0.0.0/0"),
}
#    action   from       to         protocol  port   why
POLICY = """
     allow    staff      servers    tcp       443    staff use the intranet
     allow    staff      servers    udp       53     names
     allow    guests     servers    udp       53     names
     deny     guests     staff      any       any    guests stay among themselves
     deny     guests     servers    any       any    guests stay among themselves
     allow    staff      outside    any       any    work on the internet
     allow    guests     outside    tcp       443    guests may browse
     allow    outside    servers    tcp       443    customers reach the shop
"""


@dataclass(frozen=True)
class Rule:
    action: str
    source: str
    target: str
    protocol: str
    port: str
    why: str

    def fits(self, source, target, protocol, port):
        return (self.source in ("any", source) and self.target in ("any", target)
                and self.protocol in ("any", protocol) and self.port in ("any", str(port)))

    def covers(self, other):
        """True if this rule takes every packet that the other one is meant for."""
        mine = (self.source, self.target, self.protocol, self.port)
        theirs = (other.source, other.target, other.protocol, other.port)
        return all(a in ("any", b) for a, b in zip(mine, theirs))


def load(text):
    rules = []
    for line in filter(None, (x.strip() for x in text.splitlines())):
        rule = Rule(*line.split(maxsplit=5))
        if rule.action not in ("allow", "deny") or not {rule.source, rule.target} <= {"any", *ZONES}:
            raise ValueError(f"not a rule: {line}")
        rules.append(rule)
    return rules


def zone(address):
    fitting = [name for name, network in ZONES.items() if ip_address(address) in network]
    return max(fitting, key=lambda name: ZONES[name].prefixlen)


class Firewall:
    def __init__(self, rules):
        self.rules, self.known, self.used = rules, set(), dict.fromkeys(rules, 0)

    def check(self, source, sport, target, dport, protocol="tcp"):
        """Returns whether the packet passes, and why."""
        if (target, dport, source, sport, protocol) in self.known:
            return True, "answer to a conversation that was allowed"
        if (source, sport, target, dport, protocol) in self.known:
            return True, "part of a conversation that was allowed"
        for number, rule in enumerate(self.rules, 1):
            if rule.fits(zone(source), zone(target), protocol, dport):
                self.used[rule] += 1
                if rule.action == "allow":
                    self.known.add((source, sport, target, dport, protocol))
                return rule.action == "allow", f"rule {number}: {rule.why}"
        return False, "no rule, so no"


def review(rules):
    """Rules that can never act, because an earlier one takes everything."""
    return [f"rule {j + 1} never acts: rule {i + 1} takes everything first"
            for j, later in enumerate(rules) for i, earlier in enumerate(rules[:j]) if earlier.covers(later)]`, [
      ['"outside": ip_network("0.0.0.0/0")', 'Fits every address. It is only chosen if no more precise zone fits.'],
      ['deny     guests     staff', 'Not needed, strictly speaking, because everything is refused anyway. It is there to be seen, and to count how often it acts.'],
      ['def covers(self, other)', 'If each field of the earlier rule is “any” or the same, nothing is left for the later one.'],
      ['raise ValueError', 'A misspelt zone has to stop the program. A rule that silently does nothing is worse than an error.'],
      ['max(fitting, key=', 'The network with the longest prefix wins, as in a routing table.'],
      ['if (target, dport, source, sport, protocol) in self.known', 'The same conversation, seen from the other end: this is an answer.'],
      ['return False, "no rule, so no"', 'The last line of every good policy.'],
    ]) },
    { title: 'Write the proof', text: 'Twelve packets with the expected result. The last one looks like an answer from a website, but nobody asked: source port 443, to a computer of the staff.', code: source('prove.py', `"""What must pass and what must not, written down before the rules."""
from firewall import POLICY, Firewall, load, review

PC, GUEST, WEB, NAMES, SITE, STRANGER = "192.168.10.5", "192.168.20.5", "192.168.30.10", "192.168.30.53", "198.51.100.7", "203.0.113.9"
MUST = [  # expected, source, port, target, port, protocol, in words
    (True, PC, 50001, WEB, 443, "tcp", "staff open the intranet"),
    (True, WEB, 443, PC, 50001, "tcp", "the intranet answers"),
    (False, WEB, 443, PC, 50002, "tcp", "a server starts a conversation with staff"),
    (False, PC, 50003, WEB, 22, "tcp", "staff try to administer the server"),
    (True, GUEST, 50004, NAMES, 53, "udp", "a guest asks for a name"),
    (False, GUEST, 50005, PC, 445, "tcp", "a guest looks for shared folders"),
    (False, GUEST, 50006, WEB, 443, "tcp", "a guest opens the intranet from inside"),
    (True, GUEST, 50007, SITE, 443, "tcp", "a guest opens a website"),
    (False, GUEST, 50008, SITE, 25, "tcp", "a guest's computer sends mail by itself"),
    (True, STRANGER, 50009, WEB, 443, "tcp", "a customer opens the shop"),
    (False, STRANGER, 50010, WEB, 22, "tcp", "a stranger tries the login of the server"),
    (False, STRANGER, 443, PC, 50011, "tcp", "a packet that only looks like an answer"),
]


def prove(text, title):
    wall = Firewall(load(text))
    print(f"--- {title}")
    wrong = 0
    for expected, source, sport, target, dport, protocol, words in MUST:
        passed, why = wall.check(source, sport, target, dport, protocol)
        wrong += passed != expected
        print(f"{'ok   ' if passed == expected else 'WRONG'} {'pass' if passed else 'drop'}  {words}  ({why})")
    print(f"{len(MUST) - wrong} of {len(MUST)} as wanted")
    for line in review(wall.rules) + [f"rule {i} was not needed: {r.why}" for i, (r, n) in enumerate(wall.used.items(), 1) if not n]:
        print("note:", line)


if __name__ == "__main__":
    prove(POLICY, "the policy")
    lines = POLICY.strip("\\n").splitlines()
    prove("\\n".join(["     allow    any        any        tcp       443    quick fix for the web"] + lines), "after a quick fix")`, [
      ['PC, GUEST, WEB, NAMES', 'One device from each zone, and two addresses outside that are kept for examples.'],
      ['(False, STRANGER, 443, PC, 50011', 'An old firewall without a memory would let this pass, because it can only look at the port.'],
      ['wrong += passed != expected', 'The proof compares. It does not ask whether the result looks reasonable.'],
      ['quick fix for the web', 'The second run puts a careless rule at the top, as it happens on a busy afternoon.'],
    ]) },
    { title: 'Run it', text: 'First the policy as it was meant.', code: shell('Run', 'python prove.py'), output: `--- the policy
ok    pass  staff open the intranet  (rule 1: staff use the intranet)
ok    pass  the intranet answers  (answer to a conversation that was allowed)
ok    drop  a server starts a conversation with staff  (no rule, so no)
ok    drop  staff try to administer the server  (no rule, so no)
ok    pass  a guest asks for a name  (rule 3: names)
ok    drop  a guest looks for shared folders  (rule 4: guests stay among themselves)
ok    drop  a guest opens the intranet from inside  (rule 5: guests stay among themselves)
ok    pass  a guest opens a website  (rule 7: guests may browse)
ok    drop  a guest's computer sends mail by itself  (no rule, so no)
ok    pass  a customer opens the shop  (rule 8: customers reach the shop)
ok    drop  a stranger tries the login of the server  (no rule, so no)
ok    drop  a packet that only looks like an answer  (no rule, so no)
12 of 12 as wanted
note: rule 2 was not needed: names
note: rule 6 was not needed: work on the internet` },
    { title: 'Read the damage of a quick fix', text: 'Somebody could not open a website, and allowed port 443 from everywhere to everywhere. It helped at once. The proof shows what else happened: guests now reach the intranet, and three rules below have become decoration.', output: `--- after a quick fix
...
WRONG pass  a guest opens the intranet from inside  (rule 1: quick fix for the web)
...
11 of 12 as wanted
note: rule 2 never acts: rule 1 takes everything first
note: rule 8 never acts: rule 1 takes everything first
note: rule 9 never acts: rule 1 takes everything first` },
    { title: 'Repair it properly', text: 'Which zone could not reach which website? Write one more expectation for that case, see it fail, and then add the narrowest rule that makes it pass, at the right place. All other expectations must stay as they were.' },
  ],
  explanation: [
    'Order is part of the meaning. The same eight rules in another order are another policy, because the first one that fits decides.',
    'A policy that refuses by default has only one kind of gap: something wanted does not work, and somebody will tell you. A policy that allows by default has gaps that nobody reports.',
    'The expectations are worth more than the rules. Rules change with every new device. “No stranger reaches the login” should be true for years, and a program can check it every night.',
  ],
  tests: [test('Run `prove.py`.', '12 of 12, then 11 of 12 after the careless rule.'), test('Move rule 5 below rule 8.', 'Still 12 of 12: those two speak about different sources, so their order does not matter.'), test('Change the port of rule 7 to `any`.', '11 of 12. A guest’s computer can now send mail by itself.'), test('Misspell a zone, for example `gests`.', 'The program stops with “not a rule”, and shows the line.'), test('Put “allow any any any any” at the top.', 'Every refusal turns `WRONG`, and all eight rules below never act.')],
  result: 'A readable policy, a program that applies it, and a proof that tells you after every change what you have broken.',
  real: ['A real firewall also follows the state of each TCP connection, forgets conversations after a time, and handles pieces of packets and ICMP errors.', 'Many can look at the application behind a port, because today nearly everything uses port 443.', 'A source address can be forged. Real firewalls refuse packets that arrive on the wrong side for their address.', 'This program only decides. It stands in no network and stops nothing.'],
  checked: 'Both programs were run with Python 3.12 on Windows 11, and the outputs are the real ones, shortened where dots stand. The packets are five values each. Nothing was sent.',
  improvements: ['Let conversations be forgotten after 60 seconds without a packet. What does that do to a remote login that stands still?', 'Add a zone for smart devices, and write its expectations first.', 'Let the program refuse an outside packet that carries an inside source address.', 'Keep policy and expectations in version control, and run the proof before every change is accepted. That is the first step to automation.'],
  references: [cite('nistFirewall', 'How firewalls decide, policies that refuse by default, and testing the rules.'), cite('ingressFiltering', 'Refusing packets with a source address that cannot be right.'), cite('nistZeroTrust', 'Why being inside should not be enough.')],
} satisfies NetworkProject
