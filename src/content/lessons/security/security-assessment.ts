import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'security-assessment',
  intro: {
    what: 'How to look for weaknesses in a system in an orderly way, with permission and without doing harm: eleven steps, from the first conversation to the check whether the repair works.',
    why: 'Everybody has weaknesses. The only question is who finds them first. A good assessment finds them in time, ranks them, and describes them so that somebody can repair them on Monday.',
    problem: 'Tools make it look easy: enter an address, press start, print a hundred pages. Without permission that is a crime, without a plan it can stop a factory, and without judgement the hundred pages help nobody.',
    where: 'In companies before a release, once a year for important systems, after large changes, and at home for your own network.',
    engineer: 'The valuable part is not breaking in. It is the sentence “this is the cause, this is what it could cost you, and this is the smallest change that closes it”.',
  },
  simple: [
    { type: 'statement', text: 'A locksmith who tests your front door has a contract. A stranger who does the same at night has a problem.' },
    'Both may use the same tool and move their hands in the same way. The difference is a sheet of paper on which it says: this door, this day, this person, and these limits. With security tests it is no different. **Permission in writing comes first, always.** Good intentions do not replace it.',
    'After that the work is like that of a building inspector. First they ask what the building is for, and which rooms they may not enter. They get a plan and compare it with reality, since there is often a cellar window that nobody remembered. Then they check doors and pipes. If something looks rotten, they press on it carefully with a finger. They do not kick it to prove a point.',
    'In the end they write down what they found, the most important things first. For each one it says where it is, why it matters and what should be done. Some weeks later they come back and look whether the repair holds. Only then is the work finished.',
    'You can do all this at home, in your own network, with your own devices. It is one of the best ways to learn. But the network of your school, your employer or your neighbour is not yours, even if you know the password.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Vulnerability assessment', body: 'Finding and ranking weaknesses, broadly. Suspicions are confirmed as gently as possible.' },
      { name: 'Penetration test', body: 'Trying to reach a goal by using weaknesses, to see how far one gets. Deeper, and narrower. The two together are often called VAPT.', term: 'penetration-test' },
      { name: 'Authorisation', body: 'Permission in writing from somebody who is entitled to give it. If a system stands at a provider, the provider usually has to agree as well.' },
      { name: 'Scope', body: 'What is examined, and by name what is not.' },
      { name: 'Rules of engagement', body: 'When, from where, with which means, whom to call, and when to stop at once.' },
      { name: 'Finding', body: 'One described weakness: place, cause, proof, effect, remedy.' },
      { name: 'Severity', body: 'How bad the hole is by itself. [[cvss|CVSS]] expresses it by a number from 0 to 10.' },
      { name: 'Risk', body: 'Severity together with your situation: who can reach it, what is behind it, whether it is being used.', term: 'risk' },
      { name: 'Retest', body: 'Checking after the repair whether the hole is closed, and whether a new one has appeared.' },
    ] },
    { type: 'table', id: 'assessment-kinds' },
  ],
  inside: [
    'The invented Northwind Bakery wants to know how its web shop is doing. It has agreed on a range of sixteen addresses, 192.0.2.0/28, with one exception: the till at 192.0.2.9. Follow the eleven steps.',
    { type: 'walk', title: 'Eleven steps, in this order', diagram: {
      label: 'Client, contract, plan, test computer, the bakery’s systems, list of findings, developers and report.',
      nodes: { client: ['Client', 0, 0, 'machines'], paper: ['Permission and scope', 1, 0, 'logic'], plan: ['Inventory and threats', 2, 0, 'connection'], tester: ['Test computer', 2, 1, 'code'], target: ['Systems in scope', 3, 1, 'machines'], list: ['Findings', 1, 1, 'code'], dev: ['Developers', 2, 2, 'machines'], report: ['Report', 1, 2, 'connection'] },
      links: ['client>paper', 'paper>plan', 'plan>tester', 'tester<>target', 'tester>list', 'list>dev', 'list>report', 'dev>target: repair'],
    }, steps: [
      { title: '1. Authorisation', body: 'The owner of the bakery signs. The provider of the server agrees, too.', technical: 'NIST SP 800-115 asks that all parties whose systems are touched approve the plan. Carry a short version with you, with a telephone number.', at: ['client', 'paper'] },
      { title: '2. Scope', body: 'Sixteen addresses, without the till. Between 8 pm and 2 am. No attempt to overload anything.', technical: 'Write down excluded systems by address and by name. Also: how data that you see are treated, and what happens if you find traces of a real break-in.', at: ['paper'] },
      { title: '3. Inventory', body: 'What should be there? The bakery names nine systems.', technical: 'The list of the client is the expectation. The difference to reality is often the first finding.', at: ['paper', 'plan'] },
      { title: '4. Threat model', body: 'What would hurt most? Orders that cannot be read in the morning, and a leaked list of customers.', technical: 'It decides where the hours go. Without it, you test what the tool likes to test.', at: ['plan'] },
      { title: '5. Reconnaissance', body: 'The computer asks which of the fifteen permitted addresses answer, and with which services. Ten answer.', technical: 'Gently: a limited number of questions each second. Before each start, the program compares its targets with the scope.', at: ['plan', 'tester', 'target'] },
      { title: '6. Finding weaknesses', body: 'The tenth system is an old test server. Its software has not been updated for two years.', technical: 'Automatic comparison with known holes, and by hand what no tool sees: rights, processes, combinations.', at: ['tester', 'target', 'list'] },
      { title: '7. Validating', body: 'Is it really open, or does the version number only look old? The gentlest test that answers this is enough.', technical: 'Distributions repair holes without changing the version, so scanners raise false alarms. Reading a harmless value proves access. Copying the customers would prove nothing more, and would be a breach.', at: ['tester', 'target'] },
      { title: '8. Risk', body: 'The hole is severe, the server faces the internet, and a copy of the customer data lies on it. This goes to the top.', technical: 'The client is called on the same evening. A critical finding does not wait for the report.', at: ['list', 'client'] },
      { title: '9. Remediation', body: 'The bakery switches the test server off. The developers repair the rest in the shop.', technical: 'Repair the cause and the kind. Who tests advises, and does not change anything themselves.', at: ['list', 'dev', 'target'] },
      { title: '10. Verification', body: 'The same test again. It fails now, and the shop still works.', technical: 'Repeat the exact steps from the finding, and look at the neighbours.', at: ['tester', 'target'] },
      { title: '11. Report', body: 'One page for the owner, details for the developers, and a sentence about what was not examined.', technical: 'Access of the testers is removed, their files on the systems are deleted, their notes are stored encrypted until an agreed date.', at: ['list', 'report', 'client'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Why the order matters.** Many beginners start at step five, because that is where the tools are. But the answers of the tools are only worth something if you know what should be there and what would hurt.',
      '**How careful is careful?** An old machine can stop working when it is asked too many questions at once. So ask slowly, ask at night, and have a telephone number ready. If something behaves oddly, stop first and think afterwards.',
      '**Is it really a hole?** A scanner is like a dog that barks at the postman, at a cat and at a burglar. It is good to have one, and somebody still has to look out of the window. Each alarm is checked before it goes into the report.',
      '**Severe is not the same as urgent.** A rotten step is dangerous. If it leads to a locked attic, it can wait. If it is the stair to the shop, it is repaired today. The number of the scanner knows the step and not the house.',
      '**What a good sentence looks like.** “The system has critical vulnerabilities” helps nobody. “Anybody can open the orders of other customers by changing the number in the address. In the function that shows orders, the check of the owner is missing” can be repaired before lunch.',
    ),
    ...technically(
      '**Keep to the scope by machine.** People mistype addresses, above all late at night. So a small program decides, and every tool gets its targets from it.',
      { type: 'code', language: 'python', title: 'scope.py, asked before every test', code: `from ipaddress import ip_address, ip_network

ALLOWED = [ip_network("192.0.2.0/28")]
EXCLUDED = [ip_address("192.0.2.9")]              # the till: must not be touched

def in_scope(text):
    a = ip_address(text)
    if a in EXCLUDED:
        return "NO, on the list of exclusions"
    return "yes" if any(a in net for net in ALLOWED) else "NO, outside the agreed range"

for target in ("192.0.2.5", "192.0.2.9", "192.0.2.20", "198.51.100.7"):
    print(f"{target:15}{in_scope(target)}")

# 192.0.2.5      yes
# 192.0.2.9      NO, on the list of exclusions
# 192.0.2.20     NO, outside the agreed range
# 198.51.100.7   NO, outside the agreed range`, notes: [
        { line: 3, text: 'Copied from the signed paper, and read by a second person.' },
        { line: 8, text: 'Exclusions come first. They win over every permission.' },
        { line: 17, text: 'Five addresses beyond the end of the range. A /28 that starts at .0 ends at .15. This is how accidents happen.' },
      ] },
      '**How long does a careful scan take?** The number of questions divided by how many you ask each second:',
      { type: 'formula', tex: 't = \\frac{h\\,p}{r}', inputs: [
        { symbol: 'h', name: 'systems', unit: '', min: 1, max: 1000, value: 13, log: true },
        { symbol: 'p', name: 'ports on each', unit: '', min: 10, max: 65535, value: 1000, log: true },
        { symbol: 'r', name: 'questions each second', unit: '1/s', min: 1, max: 5000, value: 50, log: true },
      ], result: { symbol: 't', name: 'time without repeats', unit: 'min', of: (v) => (v.h * v.p) / v.r / 60 }, say: (_, t) => `${t < 60 ? 'Fits into an evening, even with repeats.' : t < 600 ? 'A whole night. Agree on it beforehand.' : 'Too long at this pace. Choose fewer ports, or more nights, before you choose more speed.'} Ports that do not answer cost extra, because the tool waits and asks again.` },
      '**Severity and priority.** CVSS 4.0 sorts its numbers into low (0.1 to 3.9), medium (4.0 to 6.9), high (7.0 to 8.9) and critical (9.0 to 10.0). The number that you find in a database is usually the base score. It describes the hole in general. The specification provides further metrics for threat and environment, and it is up to you to fill them in. Two more sources help: EPSS estimates for each CVE how likely it is to be exploited within the next 30 days, and the catalogue of CISA lists those that are known to be used already. A “medium” in that catalogue, on a machine that faces the internet, comes before a “critical” in the cellar.',
      '**A finding, written so that it helps** (invented):',
      { type: 'code', language: 'text', title: 'Finding 3 of 7', code: `Title       Customers can open the orders of other customers
Where       shop.northwind.example, page "order", parameter "number"
Severity    high (own judgement: reading only, but all names and addresses)
Seen        12 December, 21:40, with two test accounts A and B
Steps       1. Sign in as A.  2. Open an order of A.
            3. Replace its number by that of an order of B.  4. B's order appears.
Cause       The function checks the session, but not the owner of the order.
Effect      Anybody with an account could read all 40,000 orders.
Remedy      Search for number AND owner. Add a test that expects "not found".
Limits      Tested with one foreign order of our own. No customer data were read.
Retest      19 December: closed. The two neighbouring pages are closed as well.`, notes: [
        { line: 1, text: 'The title names the effect in plain words. The owner of the bakery understands it, too.' },
        { line: 5, text: 'Exact enough that a developer can repeat it without calling.' },
        { line: 7, text: 'The cause, not the symptom. Only this leads to a lasting repair.' },
        { line: 10, text: 'What was not done belongs into the report as well.' },
      ] },
      '**Ways to test.** With full knowledge of code and plans, one finds more in the same time. Without any, one learns what a stranger would see. In between lies the usual way: some accounts, some documents. For most purposes, more knowledge is better value.',
      '**Tools, with their place.** Nmap finds services. Greenbone and Nessus compare versions with known holes. ZAP and Burp Suite look at web applications. Semgrep and Trivy read code and images. Metasploit shows, in a training lab or under a contract that allows it, whether a known hole can really be used. No tool finds a wrong business rule, and none knows your scope.',
      '**If you find something in a foreign product**, there is a proper way: tell the maker first, agree on time for a repair, and publish afterwards. It is called coordinated disclosure. Look for the file `security.txt` on the maker’s site.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Your own home', body: 'List your devices, compare the list with the router, look which ones offer services, and switch off what nobody uses. That is a complete small assessment.', to: '/learn/home-network' },
      { title: 'A factory', body: 'Old controllers can stop when they are scanned. There one listens to traffic and reads settings, and tests on a spare machine.', to: '/learn/industrial-networks' },
      { title: 'A connected lock', body: 'App, radio, cloud and board are examined together. The weak point is often in the gap between two of them.', to: '/how-things-work/smart-lock' },
      { title: 'An app for practice', body: 'OWASP Juice Shop has weaknesses on purpose. On your own computer you may try everything with it.' },
    ] },
    'An invented test that went wrong. On the second evening, the bakery’s ovens showed an error.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'At 22:10 two ovens lost their connection. The baker on night duty called the number on the paper.' },
      { name: 'What it was', body: 'The ovens asked a small server at 192.0.2.12 for their programs. The server was inside the range, and nobody had said what it was for. The scan with 400 questions each second was too much for it.' },
      { name: 'What helped', body: 'The telephone number, and a tester who stopped at once. After a restart everything ran, and no bread was lost.' },
      { name: 'What was learned', body: 'An unknown system is asked about before it is scanned. The pace begins at 20 questions each second. And the server itself became a finding: if a scan can stop it, so can chance.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of an assessment: paper, people, a separate test computer, tools, evidence, findings, retest and clean-up.',
      nodes: { paper: ['Paper', 0, 0, 'logic'], people: ['People', 1, 0, 'machines'], bench: ['Test computer', 2, 0, 'code'], tools: ['Tools', 3, 0, 'code'], proof: ['Evidence', 3, 1, 'matter'], finding: ['Findings', 2, 1, 'connection'], retest: ['Retest', 1, 1, 'logic'], clean: ['Clean-up', 0, 1, 'machines'] },
      links: ['paper>people', 'people>bench', 'bench>tools', 'tools>proof', 'proof>finding', 'finding>retest', 'retest>clean'],
    }, components: [
      { id: 'paper', name: 'Paper', purpose: 'Makes the difference between a test and a crime.', how: 'Permission, scope, times, limits, contacts, signatures.', technical: 'NIST offers an outline for rules of engagement in an appendix of SP 800-115.', inputs: 'A conversation', outputs: 'A signed plan', connects: 'People', topic: 'risk-governance', fails: 'Signed by somebody who does not own the system.' },
      { id: 'people', name: 'People', purpose: 'Decide, answer, and stop.', how: 'One contact on each side who can be reached during the test.', inputs: 'Questions', outputs: 'Decisions', connects: 'Test computer', topic: 'security-operations', fails: 'The watch room was not told, and the police are called. Or it was told, and nobody learns whether it would have noticed.' },
      { id: 'bench', name: 'Test computer', purpose: 'Does the testing, and nothing else.', how: 'A fresh machine with a known address, encrypted, without private mail.', technical: 'The client’s logs should show clearly what came from you. A fixed source address makes that possible.', inputs: 'Targets in scope', outputs: 'Questions', connects: 'Tools', topic: 'virtualization', fails: 'It still carries data from the last client.' },
      { id: 'tools', name: 'Tools', purpose: 'Ask much and quickly.', how: 'Each with a limited pace, and only the tests that were agreed.', inputs: 'Targets', outputs: 'Hints', connects: 'Evidence', topic: 'security-assessment', fails: 'A test that was meant to be harmless changes something.' },
      { id: 'proof', name: 'Evidence', purpose: 'Shows that it is true.', how: 'As little as possible: one line, one picture, with the time.', technical: 'Black out names in pictures. Evidence is sensitive data itself.', inputs: 'Hints', outputs: 'Confirmed facts', connects: 'Findings', topic: 'digital-forensics', fails: 'A thousand real records are copied to prove what one test record would have shown.' },
      { id: 'finding', name: 'Findings', purpose: 'Turn facts into repairs.', how: 'Place, steps, cause, effect, remedy, limits.', inputs: 'Facts', outputs: 'Work that can be planned', connects: 'Developers', topic: 'security-assessment', fails: 'Only the name of the tool and a red number.' },
      { id: 'retest', name: 'Retest', purpose: 'Closes the circle.', how: 'The same steps again, after the repair.', inputs: 'A repaired system', outputs: 'Closed, or not', connects: 'Findings', topic: 'security-assessment', fails: 'It is saved to cut costs, and nobody knows whether anything was repaired.' },
      { id: 'clean', name: 'Clean-up', purpose: 'Leaves nothing behind.', how: 'Test accounts, files and access are removed, notes are deleted on the agreed day.', inputs: 'A list of everything that was created', outputs: 'The state from before', connects: 'Paper', topic: 'key-management', fails: 'The account “test” with the password “test” becomes the next finding.' },
    ] },
  ],
  system: [
    'An assessment is a photograph. It shows one week, one scope, and what these people could find in this time. The next day a developer changes a setting. That is why it does not stand alone: automatic checks with every change, watching during operation, and the assessment as the view from outside that asks whether the other two work.',
    { type: 'mermaid', label: 'Four phases according to NIST: planning, discovery, attack with a way back to discovery, and reporting, which accompanies all of them.', caption: 'NIST divides a penetration test into four phases. The eleven steps are the same work, cut more finely.', code: `flowchart LR
  P["Planning<br/>steps 1 to 4"] --> D["Discovery<br/>steps 5 and 6"]
  D --> A["Attack, as far as agreed<br/>steps 7 and 8"]
  A -- "something new to examine" --> D
  A --> R["Reporting, repair, retest<br/>steps 9 to 11"]
  P -.-> R
  D -.-> R` },
  ],
  security: [
    'Whoever tests is a risk as well. A small threat model of the assessment itself:',
    { type: 'concepts', items: [
      { name: 'Something breaks', body: 'Control: slow pace, agreed times, exclusions, a number to call, a backup before the first test.' },
      { name: 'The wrong system is hit', body: 'Control: the scope as a file that every tool reads. A cloud address may belong to somebody else tomorrow.' },
      { name: 'The findings leak', body: 'A report about open holes is a map for burglars. Control: encrypted, few copies, never by ordinary mail.' },
      { name: 'Real burglars are at work at the same time', body: 'Control: a fixed source address and a diary with times, so that one can tell your traces from theirs. If you find foreign traces, stop and call.' },
      { name: 'Too much confidence', body: 'Control: the report says what was not examined. “Nothing found” means nothing was found.' },
    ] },
    'If you take only one thing from this lesson, let it be the order of the first two steps. No scan, no “quick look”, no changed number in an address, before the paper is signed. The laws of most countries do not ask whether you meant well.',
    ...technically('The words for the amount of agreement are worth knowing. Does the watch room know about the test? If so, you test the systems. If not, you test the watch room too, and somebody in the management has to know, so that nobody calls the police in earnest.'),
  ],
  takeaways: [
    'Written permission from the entitled person comes first. Then the scope, with exclusions by name.',
    'Know what should be there and what would hurt, before you start a tool.',
    'Confirm each suspicion with the gentlest test that is enough.',
    'Severity belongs to the hole, risk belongs to your situation. Repair by risk.',
    'A finding names place, steps, cause, effect, remedy and limits.',
    'Without a retest nobody knows whether anything was repaired.',
  ],
  check: { questions: [
    ask('first', 'scenario', 'A friend runs a small shop and says at dinner: “Go ahead, have a look whether my site is secure.” What do you do first?',
      wrong('Start a gentle scan, since the owner has agreed', 'The spoken wish names no range, no time and no limits. And the site probably stands on the server of a provider.'),
      right('Write down scope, time and limits, have it signed, and ask whose server it is', 'It takes half an hour, protects both of you, and the provider often has rules of its own.'),
      wrong('Only look at things that a visitor could see as well', 'That sounds harmless and is hard to delimit. A changed number in an address is already more.')),
    ask('order', 'choice', 'Which finding is repaired first?',
      wrong('A critical hole in a program on a computer without a network, in a locked room', 'Severe by itself, and hardly anybody can reach it.'),
      right('A medium hole on the public web server, which stands in the catalogue of those already being used', 'Reachable for everybody and used in practice. The situation weighs more than the number.'),
      wrong('Whatever the scanner lists at the top', 'It knows the holes, and not your building.')),
    ask('validate', 'concept', 'Why is a finding of a scanner confirmed by hand?',
      wrong('Because scanners are forbidden as proof', 'No such rule exists. They are a good beginning.'),
      wrong('Because the report has to become longer', 'The opposite is the aim. A short report is read.'),
      right('Because version numbers can deceive, and false alarms cost trust', 'Some systems repair a hole without raising the version. After three false alarms, nobody reads the fourth.')),
    ask('proof', 'scenario', 'You can open orders of strangers. How do you prove it?',
      right('With an order of your own second test account', 'It shows the flaw completely, without a single real customer being touched.'),
      wrong('By downloading all orders', 'It proves nothing more, and is a breach of data protection by yourself.'),
      wrong('By changing the price in a real order', 'That does harm, and the agreement hardly allows it.')),
    ponder('home', 'practice', 'Write scope, rules and one possible finding for an assessment of your own network at home. Include a retest.', 'Scope: the network behind my router, 192.168.1.0/24, my computer, the printer, two lamps, the television. Excluded: the work laptop of a member of the household, because it belongs to their employer, and everything at the provider. Rules: Saturday morning, everybody at home knows, at most 20 questions a second, stop if something fails, no guessing of passwords. A finding: the printer offers its settings page without a password. Cause: factory setting. Effect: every guest can change where scans are sent. Remedy: set a password, and move guests into a network of their own. Retest: next Saturday, open the page from the guest network and expect no answer, then from my computer and expect the question for the password. If you noticed that the work laptop does not belong to you, you have understood the lesson.'),
    ponder('report', 'concept', 'A client asks you to leave a finding out of the report, because it is embarrassing. What do you answer?', 'I would not leave it out, and I would offer help with the wording. The report is the record of what was found, and others may rely on it: customers, insurers, the next tester. If the hole leads to harm later, a report without it would mislead them. What I can do is describe the matter without blame, name the cause and not a person, note that the repair is already under way if that is so, and make a short version without details for people outside. If the client insists, I would put into the report that a part was left out at their request, or decline the work. Trust in the paper is the only thing that an assessment sells.'),
  ] },
  related: [
    { label: 'Assess with permission', to: '/lab/defence/assessment-steps', why: 'An invented client, a scope with a trap, and eleven steps to put in order.' },
    { label: 'Nmap', to: '/security/toolkit#nmap', why: 'The best-known tool for step five, with its limits.' },
    { label: 'Examine an application of your own', to: '/security/projects/web-assessment', why: 'All steps with a small shop on your own computer.' },
    { label: 'Subnetting', to: '/learn/subnetting', why: 'Where a /28 begins and ends. Here it decides about legal and illegal.' },
    { label: 'Risk and governance', to: '/learn/risk-and-governance', why: 'How a finding becomes a decision.' },
    { label: 'Testing hardware', to: '/learn/testing-hardware', why: 'The same care, when it is a board that is examined.' },
  ],
  references: [
    cite('nist800115', 'Planning, consent of all parties, exclusions, the four phases, and an outline for rules of engagement.'),
    cite('owaspWstg', 'How to test web applications, topic by topic.'),
    cite('cvss4', 'The groups of metrics, and the borders between low, medium, high and critical.'),
    cite('epss', 'An estimate of how likely a hole is to be used within 30 days.'),
    cite('cisaKev', 'The catalogue of holes that are known to be used.'),
    cite('cvdGuide', 'How finders and makers deal with a newly found hole.'),
    cite('nmapLegal', 'Why even a scan needs permission.'),
  ],
} satisfies Lesson
