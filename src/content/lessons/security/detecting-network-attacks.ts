import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'detecting-network-attacks',
  intro: {
    what: 'How a network notices that something does not belong there. Which kinds of watchers there are, what each can see, how a rule is written, and why most alarms are wrong even when the watcher is good.',
    why: 'No protection holds for ever. The time between the first step of an intruder and the moment somebody notices decides whether you lose a laptop or a company. Shortening this time is worth as much as a better wall.',
    problem: 'A network with forty people has millions of packets a day. The few that matter look much like the others, and more and more of them are encrypted. Whoever collects everything drowns, and whoever collects nothing is blind.',
    where: 'At the border of a company, between its zones, in data centres and clouds, in factories where a watcher may listen but never interfere, and in a small form in a good home router.',
    engineer: 'People who write detections decide what counts as unusual, how often an alarm may be wrong, and what the person who receives it needs to know. The last question is the one that is most often forgotten.',
  },
  simple: [
    { type: 'statement', text: 'A caretaker does not know what is in the letters. But the caretaker knows that nobody rings at forty doors in one minute.' },
    'There are two ways to notice a burglar. You can have a **list of faces**: whoever is on it is stopped. This works well for known burglars, and not at all for a new one. Or you know **what is normal** in this house: who comes when, who talks to whom. Then you notice the unusual, even if you have never seen it before. And you will often be wrong, because the unusual is usually a new tenant.',
    'Networks are watched in the same two ways. A **signature** is a face on the list: a certain pattern in the traffic. An **anomaly** is something that does not fit the habits.',
    'What does the caretaker see, if all letters are sealed? More than you think. Who writes to whom, how often, how long the letters are, and at what time. A device that sends the same small letter to the same address every five minutes, day and night, is either a very reliable thermometer or a problem.',
    'The most important thing is what happens after the alarm. If it rings forty times a day because of the postman, nobody looks up at the forty-first. A good alarm is rare, and it says what happened, where, and what to look at next.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'IDS', body: 'Intrusion detection system. It watches a copy of the traffic and reports.' },
      { name: 'IPS', body: 'Intrusion prevention system. It stands in the way and can drop traffic. Its mistakes break connections.' },
      { name: 'Signature', body: 'A description of a known pattern. Precise, and blind for what is new.' },
      { name: 'Anomaly', body: 'A deviation from what is normal here. It needs a [[baseline]].' },
      { name: 'Flow record', body: 'One line for each conversation: who, with whom, which port, when, how long, how many bytes. No content.' },
      { name: 'Sensor', body: 'The place where traffic is watched, usually at a switch port that receives copies.' },
      { name: 'False alarm', body: 'An alarm without a cause, called a false positive. The opposite, a missed event, is a false negative.', term: 'false-positive' },
      { name: 'Indicator', body: 'A trace that points to a known attack: an address, a name, the fingerprint of a file.', term: 'indicator' },
    ] },
    'NIST names a third method: checking whether a conversation follows the rules of its protocol. A mail server that suddenly speaks like a web browser is odd, even if neither the pattern nor the amount is.',
    'What each watcher in a company sees, in the network and on the computers, is compared here:',
    { type: 'table', id: 'watchers' },
  ],
  inside: [
    'At Northwind Bakery, an invented company, a laptop has been taken over by a harmful program. Follow what the network can notice, and which watcher notices it.',
    { type: 'walk', title: 'Four signs in one morning', diagram: {
      label: 'A laptop, a switch that copies traffic to a sensor, a firewall, a name server, the internet, a store for flow records and logs, and a person on duty.',
      nodes: { lap: ['Laptop 10.0.4.33', 0, 0, 'machines'], sw: ['Switch', 1, 0, 'connection'], fw: ['Firewall', 2, 0, 'connection'], net: ['Internet', 3, 0, 'connection'], dns: ['Name server', 0, 1, 'code'], ids: ['Sensor', 1, 1, 'logic'], store: ['Flows and logs', 2, 1, 'machines'], duty: ['Person on duty', 3, 1, 'machines'] },
      links: ['lap<>sw', 'sw<>fw', 'fw<>net', 'lap>dns: names', 'sw>ids: copy', 'ids>store', 'fw>store', 'store>duty: alarm'],
      frames: [{ name: 'Trust boundary: the office', from: [0, 0], to: [1, 1] }],
    }, steps: [
      { title: 'Odd names', body: 'The program looks for its owner and asks for names that nobody has registered. Most answers say: does not exist.', technical: 'A normal computer gets such answers for typing errors. Two hundred in ten minutes, for names without vowels, is unusual. The log of the resolver shows it. No sensor is needed.', at: ['lap', 'dns', 'store'] },
      { title: 'A heartbeat', body: 'It finds an address and reports there: a short message every five minutes.', technical: 'Encrypted on port 443, so the content says nothing. The regularity does. People are never this punctual.', at: ['lap', 'sw', 'fw', 'net'] },
      { title: 'Many doors', body: 'It tries which computers in the office answer.', technical: 'Sixty addresses in less than a minute on port 445, the port for shared folders. A rule that counts targets for each sender finds it at once.', at: ['lap', 'sw', 'ids'] },
      { title: 'Refusals', body: 'It tries the zone with the servers. The firewall refuses, and writes it down.', technical: 'A refusal from inside is rare, if the rules are good. So it is worth an alarm. Refusals from outside are not.', at: ['sw', 'fw', 'store'] },
      { title: 'One story', body: 'Four weak signs from one address within an hour become one strong alarm.', technical: 'This joining is the work of a SIEM. It works only if all clocks agree and if one knows which person had 10.0.4.33 at that time.', at: ['ids', 'store', 'duty'] },
      { title: 'A decision', body: 'The person on duty opens the alarm. It names the laptop, its owner, the four signs, and the first step: isolate it.', technical: 'An alarm without these details costs ten minutes of searching, each time.', at: ['duty'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Why are most alarms false, although the watcher is good?** Imagine a watcher that recognises 99 of 100 attacks, and is wrong only once in 100 harmless conversations. That sounds excellent. Now 200,000 conversations pass in a day, and 20 of them are bad. It finds all 20, or nearly. But it also rings for one in a hundred of the others, and that is 2,000 times. So of a hundred alarms, one is real.',
      'The watcher is not at fault. Attacks are rare, and when something is rare, even small errors outnumber it. The same is true of medical tests. The way out: ask narrower questions, and combine several weak signs into one.',
      '**What if everything is encrypted?** Then you see the envelope and not the letter. That is good, because nobody else sees the letter either. The computers themselves know the content, so a second watcher sits there. Network and computer together see more than either alone, and an intruder who switches off the one on the laptop is still seen by the network.',
      '**Are odd names always bad?** No. Some services use long random names for good reasons, such as the networks that deliver films. That is why a list of what is known and harmless belongs to every rule, with a date and a name next to each entry.',
    ),
    ...technically(
      '**The arithmetic of false alarms.** With the share of bad events, the detection rate and the false alarm rate, one can calculate how many alarms are real:',
      { type: 'formula', tex: 'P = \\frac{p\\,d}{p\\,d + (1-p)\\,f}', inputs: [
        { symbol: 'p', name: 'share of bad events', unit: '', min: 1e-6, max: 0.1, value: 1e-4, log: true },
        { symbol: 'd', name: 'detected of the bad ones', unit: '', min: 0.1, max: 1, value: 0.99, step: 0.01 },
        { symbol: 'f', name: 'wrongly reported of the good ones', unit: '', min: 1e-6, max: 0.1, value: 0.01, log: true },
      ], result: { symbol: 'P', name: 'share of alarms that are real', unit: '', of: (v) => (v.p * v.d) / (v.p * v.d + (1 - v.p) * v.f) }, say: (_, P) => `${P >= 0.1 ? `${Math.round(P * 100)} of 100 alarms are real.` : `One in ${Math.round(1 / P).toLocaleString('en-GB')} alarms is real.`} ${P < 0.05 ? 'Making the detection rate better hardly helps. Lower the rate of false alarms by a factor of ten and look again.' : P < 0.5 ? 'Workable, if checking one takes a minute.' : 'People will trust this alarm.'}` },
      '**Flow records** are the cheapest good source. A router or sensor sends one line for each conversation, in a format such as IPFIX. Tools like Zeek write richer lines: for each connection its duration, the bytes in both directions, and a code that says how it ended. They can be kept for months, while recorded packets fill a drive in hours. Two questions are answered by a page of Python. It was run on invented traffic of two hours, 884 records:',
      { type: 'code', language: 'python', title: 'Two detections on flow records', code: 'def scans(flows, window=60, limit=25):\n    seen = defaultdict(list)\n    for t, src, dst, port, _ in flows:\n        seen[src].append((t, dst))\n    for src, list_ in seen.items():\n        for t, _ in list_:\n            hosts = {d for u, d in list_ if t <= u < t + window}\n            if len(hosts) >= limit:\n                yield src, len(hosts)\n                break\n\ndef beacons(flows, least=10, spread=0.1):\n    times = defaultdict(list)\n    for t, src, dst, port, _ in flows:\n        times[src, dst, port].append(t)\n    for key, ts in times.items():\n        gaps = [b - a for a, b in zip(ts, ts[1:])]\n        if len(ts) >= least and pstdev(gaps) / mean(gaps) < spread:\n            yield key, len(ts), mean(gaps), pstdev(gaps) / mean(gaps)\n\n# many targets: 10.0.4.33 contacted 60 hosts within 60 s\n# clockwork:    10.0.4.71 > 198.51.100.9:443, 24 times, every 300 s, spread 0.013', notes: [
        { line: 1, text: 'How many different targets does one sender contact within a minute? The limit comes from your own baseline. Ordinary laptops in this example reach four at most.' },
        { line: 7, text: 'A set counts each target once. A thousand packets to one server are no scan.' },
        { line: 17, text: 'The pauses between two contacts with the same target.' },
        { line: 18, text: 'Spread divided by average. For a person it is near 1 or above, for a clock near 0.' },
        { line: 22, text: 'A finding, not a verdict. 10.0.4.71 may be a thermostat. Ask who owns it, then put it on the list of known clocks or isolate it.' },
      ] },
      '**A signature, read aloud.** Rules for Suricata have three parts: what to do, for which traffic, and under which conditions. This one is our own, for our own network:',
      { type: 'code', language: 'text', title: 'A rule that counts attempts at administration from inside (one line, wrapped here)', code: 'alert tcp $HOME_NET any -> $HOME_NET 22 (\n  msg:"Many SSH attempts from inside";\n  flags:S;\n  threshold: type both, track by_src, count 20, seconds 60;\n  classtype:attempted-recon; sid:1000001; rev:1;)', notes: [
        { line: 1, text: 'Report, and let it pass. Any port of any inside machine, towards port 22 of any other.' },
        { line: 3, text: 'Only the first packet of a connection, the one with SYN alone.' },
        { line: 4, text: 'At least 20 in a minute from one sender, and then only one alarm a minute. Without this line, one event would produce hundreds of alarms.' },
        { line: 5, text: 'A number of its own for each rule, and a version. So one can say which rule it was, and when it was changed.' },
      ] },
      'The administrator’s own management server will set it off on the first evening. That is not a failure of the rule. It is the moment to write an exception for exactly this address, with a reason.',
      '**Unusual name lookups.** Three measures help: the share of answers “does not exist” for each client, the length and randomness of names, and the number of different subdomains under one domain. The last one shows when data are carried out inside questions, slowly and past every firewall. Limit: only your own resolvers may ask the internet, and they keep a log. That alone does not stop such questions, because the resolver passes them on. But now they can be seen, and the domain can be blocked there.',
      '**Where to put sensors.** One at the border sees arrivals and departures. It does not see laptop to laptop. The most useful second place is between the zones, since traffic there should be little and well known. Inside a cloud, flow logs of the virtual network take this role.',
      '**In the way or beside it?** An IPS saves the seconds that a person would need. It also cuts connections when it is wrong, and it is one more thing that can fail. A sensible order: watch for weeks, correct the rules, then block only with those that were never wrong. In a factory, one stays with watching.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A home router', body: 'Some routers show how much each device sends. A camera that uploads all night although nobody is at home is worth a look.', to: '/how-things-work/wifi-router' },
      { title: 'A university', body: 'Thousands of strange devices, and no rule about what is normal. There one looks for the effects: scans, floods, and names from known lists.' },
      { title: 'A factory', body: 'Machines talk to the same partners for years. A single new connection is an event, and an anomaly is nearly always right.', to: '/learn/industrial-networks' },
      { title: 'A shop in a cloud', body: 'No cable to listen on. Flow logs, records of changes and the name server together give the same picture.', to: '/learn/cloud-security' },
    ] },
    'An alarm worked through that was no attack. “10.0.4.71 contacts 198.51.100.9 every 300 seconds.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Very regular, always 512 bytes, for as long as the records go back: eight months.' },
      { name: 'What you ask', body: 'Who owns this address? The list of devices says: the controller of the new oven. Who owns the target? The maker’s contract names it.' },
      { name: 'What it was', body: 'The oven reports its temperature. The clock was a machine, as suspected, and a harmless one.' },
      { name: 'What remains', body: 'An entry in the list of exceptions: this device, this target, this port, until the contract ends. If the oven ever speaks to somebody else, the alarm will ring. That is worth more than the first alarm was.' },
    ] },
  ],
  parts: [
    'The chain from a packet to a decision. It is as good as its weakest link, and that is often the last one.',
    { type: 'explorer', diagram: {
      label: 'From the copy of the traffic through sensor, flow records, name server log and firewall log to a store, rules, an alarm and a person, with a list of devices and a baseline as aids.',
      nodes: { tap: ['Copy of traffic', 0, 0, 'connection'], ids: ['Sensor, IDS', 1, 0, 'logic'], flow: ['Flow records', 0, 1, 'machines'], dns: ['Name server log', 0, 2, 'code'], store: ['Store', 1, 1, 'machines'], rules: ['Rules and baseline', 2, 1, 'logic'], list: ['List of devices', 1, 2, 'machines'], alarm: ['Alarm', 3, 1, 'logic'], person: ['Person', 3, 2, 'machines'] },
      links: ['tap>ids', 'tap>flow', 'ids>store', 'flow>store', 'dns>store', 'store<>rules', 'list>store', 'rules>alarm', 'alarm>person'],
    }, components: [
      { id: 'tap', name: 'Copy of traffic', purpose: 'Lets somebody listen without standing in the way.', how: 'A switch sends copies to one port, or a small box in the cable does.', technical: 'A mirror port drops copies when it is overloaded, and tells nobody. Compare the counters now and then.', inputs: 'Packets', outputs: 'The same packets again', connects: 'Sensor', topic: 'network-operations' },
      { id: 'ids', name: 'Sensor, IDS', purpose: 'Compares traffic with rules.', how: 'It puts conversations together again, understands common protocols, and checks thousands of patterns.', inputs: 'Copies', outputs: 'Alarms and records', connects: 'Store', topic: 'network-defence', common: 'Suricata for rules, Zeek for records', fails: 'Rules from three years ago find the attacks of three years ago.' },
      { id: 'flow', name: 'Flow records', purpose: 'Remember every conversation in one line.', how: 'Addresses, ports, times, amounts.', inputs: 'Packets', outputs: 'Lines', connects: 'Store', topic: 'network-operations' },
      { id: 'dns', name: 'Name server log', purpose: 'Shows whom devices want to reach.', how: 'One line for each question.', technical: 'It also shows which sites people visit. Decide who may read it, how long it is kept, and tell the staff.', inputs: 'Questions', outputs: 'Lines', connects: 'Store', topic: 'dns' },
      { id: 'store', name: 'Store', purpose: 'Brings everything to one place, with one clock.', how: 'It turns different formats into one, so that addresses from three sources can be compared.', inputs: 'Lines', outputs: 'Answers to questions', connects: 'Rules', topic: 'security-operations' },
      { id: 'rules', name: 'Rules and baseline', purpose: 'Say what deserves attention.', how: 'Patterns, limits, and combinations of weak signs.', technical: 'Rules are text with a history. Each has a purpose, an owner, a test with a harmless example, and a date on which somebody asks whether it is still useful.', inputs: 'Lines', outputs: 'Findings', connects: 'Alarm', topic: 'security-operations' },
      { id: 'list', name: 'List of devices', purpose: 'Turns an address into a name.', how: 'Which device, whose, where, what for.', technical: 'Addresses change. The log of the DHCP server says who had one at a given time.', inputs: 'Address and time', outputs: 'Device and owner', connects: 'Store', topic: 'network-operations', fails: 'Without it, half of the time of every investigation goes into finding out what 10.0.4.71 is.' },
      { id: 'alarm', name: 'Alarm', purpose: 'Asks for a decision.', how: 'What, where, since when, how sure, and what next.', inputs: 'A finding', outputs: 'A message', connects: 'Person', topic: 'security-operations' },
      { id: 'person', name: 'Person', purpose: 'Judges and acts.', how: 'With a short instruction for each kind of alarm.', inputs: 'An alarm', outputs: 'A decision, and a note about it', connects: 'Everything', topic: 'incident-response', fails: 'Nobody is on duty at night, and nobody has said so.' },
    ] },
  ],
  system: [
    'Detection is one of three answers to an attack, next to limiting and preventing. [Network attacks and their defences](/learn/network-attacks-and-defences) goes through ten attacks with all three. The better your zones are, the easier it is to detect, because less is allowed, and what is refused stands out.',
    { type: 'mermaid', label: 'A detection is improved in a circle: question, data, rule, test, alarm, judgement, and back to the question.', caption: 'A rule that is never judged gets worse by itself, because the network changes.', code: `flowchart LR
  Q["Question:<br/>what would we see?"] --> D["Do we have<br/>the data?"]
  D --> R["Rule"]
  R --> T["Test with a<br/>harmless example"]
  T --> A["Alarm"]
  A --> J["Judgement:<br/>right or wrong?"]
  J --> Q` },
    'How do you know which questions to ask? From others. Descriptions of how attackers work, such as those in ATT&CK, name for many techniques the data in which they can be seen. [Threat intelligence](/learn/threat-intelligence) shows how to use them.',
  ],
  security: [
    'The watchers deserve protection too. A sensor sees everything, so it is a worthwhile target, and a store with all logs is a map of the company.',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The records themselves, the rules, and the privacy of the people whose traffic is recorded.' },
      { name: 'From whom', body: 'An intruder who wants to erase traces. A curious colleague. A program that sends harmful data on purpose to the program that reads all data.' },
      { name: 'How', body: 'A network of its own for sensors, no address on the side that listens, records that can be added and not changed, few readers, and a record of who read.' },
      { name: 'What remains', body: 'A patient intruder who does everything slowly and with ordinary tools. They are found by the unusual combination, or by chance, or by a bait: an account or file that nobody uses, and whose use is therefore always an alarm.' },
    ] },
    'If you want to build it up, take this order:',
    { type: 'concepts', items: [
      { name: '1. The right time everywhere', body: 'Without it, nothing fits together.' },
      { name: '2. A list of devices', body: 'With owners.' },
      { name: '3. Logs of firewall, name server and logins', body: 'In one place, for at least some months.' },
      { name: '4. Flow records', body: 'At the border and between zones.' },
      { name: '5. Five rules', body: 'Refusals from inside, many targets, a new administrator, a login from a strange place, a bait that was touched.' },
      { name: '6. A person', body: 'With time to look, and the right to disconnect a machine.' },
      { name: '7. Then a sensor with signatures', body: 'It is the best-known part, and the one that needs the most care.' },
    ] },
    'Record only in a network of your own, or with written permission. In many countries it is not enough that you run the network: staff have to know, and there may be rules about how long you keep what.',
  ],
  takeaways: [
    'Signatures know what is known. Anomalies know what is normal here. You need both.',
    'Encryption hides the content. Who, when, how often and how much remain visible.',
    'When attacks are rare, even a good detector is mostly wrong. Narrow questions and combined signs help.',
    'Flow records are cheap, can be kept for a long time, and answer most first questions.',
    'An exception needs a reason, an owner and an end date.',
    'An alarm that does not say what to do next is only a noise.',
  ],
  check: { questions: [
    ask('new', 'concept', 'An attack uses a method that nobody has described yet. Which watcher has the best chance?',
      wrong('One with signatures, if it is updated daily', 'A signature needs somebody who has seen it before.'),
      right('One that knows what is normal here', 'It does not know the attack, but it notices that a printer suddenly asks for names abroad.'),
      wrong('A firewall with more rules', 'It decides about what is allowed, and does not notice that something allowed is odd.')),
    ask('rate', 'choice', 'Your alarm is right in one case of a hundred. What helps most?',
      wrong('Finding 99.9 instead of 99 of 100 attacks', 'That changes almost nothing in the share of real alarms.'),
      right('Lowering the false alarms from 1 in 100 to 1 in 10,000 events', 'Then about half of all alarms are real, in the example of the lesson.'),
      wrong('Doubling the number of people who read alarms', 'They get twice as many false ones to read.')),
    ask('ips', 'scenario', 'In a bakery’s production network, somebody wants to switch the sensor from watching to blocking. What do you say?',
      right('Not there: a wrong block could stop a line, so watch and let a person decide', 'In a network with machines, a missing message can do more harm than most attacks.'),
      wrong('Yes, because blocking is always safer', 'It is safer against attacks, and riskier for the work.'),
      wrong('It makes no difference', 'It does: a sensor that blocks stands in the way, and can fail there.')),
    ask('clock', 'concept', 'What does great regularity in connections tell you?',
      wrong('That it is an attack', 'Most clocks are harmless: updates, thermometers, time servers.'),
      wrong('That a person is at work', 'People are irregular.'),
      right('That a program is behind it, and that somebody should be able to say which', 'The finding begins the question. It does not answer it.')),
    ponder('rule', 'practice', 'Write a rule in plain words for this case: “A laptop should never act as a server for other laptops.” Which data do you need, when does it ring, what exceptions do you expect, and what should the alarm say?', 'Data: flow records from inside the office zone, or the firewall logs of the laptops, plus the list of devices with their kind. It rings when a machine of kind “laptop” receives a connection from another laptop and answers it, so when both sides sent data. Exceptions: file sharing in the room for training, a program for video meetings that connects people directly, the computer of the person who does remote support. Each gets an entry with a name and a date, or better, is replaced by a proper service. The alarm says: laptop X, owner, was contacted by laptop Y, owner, on port Z, first at this time, so many times. Next step: ask whether one of them shares something. If not, look for other signs from Y, and isolate it if there are any. Test: let two of your own laptops do it once on purpose, and see whether the alarm arrives.'),
    ponder('tunnel', 'scenario', 'In the name server’s log you see that one computer asked for 9,000 different names under the same domain last night, each about 60 characters long. What might this be, what harmless explanation is possible, and what do you do first?', 'It may be data that are carried out inside questions: each name contains a piece, and the server of that domain puts the pieces together. 9,000 names with perhaps 40 useful characters each are some hundred kilobytes, enough for passwords and small documents. Harmless explanations exist: some virus scanners and mail filters ask their maker about each file by such a name, and some content networks use long names. So first look up whose domain it is and whether other computers do the same. If all computers with the same scanner do it, it is probably the scanner. If it is only this one, isolate it, keep the log, and find out which program asked, which only the computer itself can tell you. Block the domain at the resolver in the meantime.'),
  ] },
  related: [
    { label: 'Network attacks and their defences', to: '/learn/network-attacks-and-defences', why: 'What the signs in this lesson belong to.' },
    { label: 'Watching a network', to: '/learn/network-monitoring', why: 'How to learn what is normal.' },
    { label: 'Examine a prepared recording', to: '/lab/defence/read-a-capture', why: 'Forty packets, and three conversations that do not belong there.' },
    { label: 'A detector for your own network', to: '/security/projects/network-detector', why: 'Extend the two functions, and measure how often they are wrong.' },
    { label: 'Suricata', to: '/security/toolkit#suricata', why: 'The tool that the rule in this lesson was written for.' },
    { label: 'Security operations', to: '/learn/security-operations', why: 'What the person on duty does next.' },
  ],
  references: [
    cite('nistIds', 'Signature, anomaly and protocol analysis, sensors beside and in the way, and the balance between false and missed alarms.'),
    cite('ipfix', 'What a flow record is, and how it is sent.'),
    cite('zeekConn', 'One line for each connection, with duration, amounts and the way it ended.'),
    cite('suricataRules', 'Action, header and options of a rule.'),
    cite('suricataThreshold', 'Counting events before an alarm, and limiting how many alarms follow.'),
    cite('nistLogs', 'Collecting logs in one place, protecting them, and deciding how long to keep them.'),
    cite('cisaLog', 'An agreed starting point of several national agencies for logging and detection.'),
  ],
} satisfies Lesson
