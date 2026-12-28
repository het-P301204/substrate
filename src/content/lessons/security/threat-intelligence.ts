import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'threat-intelligence',
  intro: {
    what: 'Knowledge about attackers that helps you decide: what they want, how they usually work, which traces they leave, and which flaws they use this month.',
    why: 'Nobody has to make every bad experience alone. If a hospital in another country describes how it was attacked, you can check on the same afternoon whether you would have noticed.',
    problem: 'There is far too much of it. Lists with a hundred thousand addresses, reports with frightening names, daily warnings. Most of it does not concern you, and much of it is out of date when it arrives.',
    where: 'In the emergency teams of states and branches of industry, in the watch rooms of companies, in the question of which update must be installed today.',
    engineer: 'The test for every piece of intelligence is what it changes. If a report leads to no rule, no setting and no decision, it was reading matter.',
  },
  simple: [
    { type: 'statement', text: 'The baker in the next street rings up: “Somebody is going round who claims to be from the gas company. They are not.”' },
    'This one sentence is worth more than a thick book about burglars. It is fresh, it concerns your street, and you know at once what to do. You tell the people at the counter, and you ask the next person from the gas company for their card.',
    'Such knowledge comes in different kinds. “They drive a red van with this number plate” is precise and short-lived: tomorrow they have another van. “They always come at noon, when only the apprentice is there” is less precise and lasts much longer, because people do not change their habits as easily as their cars. And “in this district it is mostly about cash, hardly ever about goods” helps the owner to decide whether to buy a safe.',
    'It is the same with computers. An address on the internet is the number plate. The way of working is the habit. Those who defend themselves collect both, and they value the second more.',
    'The knowledge only helps if it is passed on. So there are rules for it: this you may tell everybody, this only your own people. And there is a common vocabulary, so that the bakery and the hospital mean the same thing when they speak about the same trick.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Threat intelligence', body: 'Information about threats that has been collected, checked and put into context, so that somebody can decide with it. A raw list is no intelligence yet.' },
      { name: 'Indicator of compromise', body: 'A trace that something has happened: an address, a file’s fingerprint, a name. In short IOC.', term: 'indicator' },
      { name: 'Indicator of attack', body: 'A sign that something is happening now: a program for letters that starts a command line. In short IOA. The word is used by makers of products and has no fixed definition.' },
      { name: 'Tactic', body: 'What the attacker wants to reach at this moment, for example to stay after a restart.', term: 'tactic' },
      { name: 'Technique', body: 'How they do it. One tactic can be served by dozens of techniques.' },
      { name: 'Procedure', body: 'How a particular group does it in detail. Tactics, techniques and procedures together are called TTPs.' },
    ] },
    { type: 'table', id: 'intelligence-levels' },
    'The best-known vocabulary is **ATT&CK** by the organisation MITRE. It is a public collection of behaviour that was really observed. In the part for company networks it now has 15 tactics, from reconnaissance to impact, and under them hundreds of numbered techniques. A number such as `T1566` means phishing for everybody who uses it.',
    { type: 'table', id: 'attackers' },
  ],
  inside: [
    'How does a report become a protection? Follow one page of text through Northwind Bakery. The report and the company are invented, the techniques are real entries of ATT&CK.',
    { type: 'walk', title: 'From a report to a rule', diagram: {
      label: 'A report from a partner outside is read, translated into techniques, compared with the own logs, and becomes a rule, a setting and an answer to the partner.',
      nodes: { partner: ['Report from a partner', 0, 0, 'connection'], read: ['Read and rate', 1, 0, 'machines'], map: ['Translate into techniques', 2, 0, 'logic'], look: ['Search the own logs', 2, 1, 'logic'], rule: ['Rule for alarms', 1, 1, 'code'], close: ['Setting changed', 3, 0, 'code'], share: ['Answer to the partner', 0, 1, 'connection'] },
      links: ['partner>read', 'read>map', 'map>close', 'map>look', 'look>rule', 'rule>share'],
      frames: [{ name: 'Inside the bakery', from: [1, 0], to: [3, 1] }],
    }, steps: [
      { title: 'It arrives', body: '“Several food companies got a mail about a cancelled delivery. The link led to a false sign-in page. Two days later, invoices with a new bank account went out from real mailboxes.”', technical: 'A false sign-in page, and two days later invoices with a new bank account from real mailboxes. The report is marked `TLP:GREEN`. That label allows passing it on within the community, but not publishing it.', at: ['partner'] },
      { title: 'Does it concern us?', body: 'Same branch, same mail service, same kind of invoices. Yes. The source has been reliable so far. Four other reports of this week are put aside.', technical: 'Rate source and content separately. A reliable source can pass on an unconfirmed rumour, and will then say so.', at: ['read'] },
      { title: 'Translate', body: 'What happened in the report is taken apart into steps, each with a number.', technical: 'Phishing `T1566`, use of valid accounts `T1078`, collecting mail `T1114`. The addresses in the report go into a list with an end date of 30 days.', at: ['map'] },
      { title: 'Look back', body: 'Has it already happened here? The logs of the last 60 days are searched for the addresses and, more important, for the behaviour: a new forwarding rule in a mailbox shortly after a sign-in from abroad.', technical: 'The logs of 60 days are searched for the addresses and for the behaviour, a new forwarding rule soon after a sign-in from abroad. No hit on the addresses, one on the behaviour. It turns out to be the owner on holiday. Now there is a known exception.', at: ['look'] },
      { title: 'Close and watch', body: 'For all mailboxes a second factor is switched on that cannot be typed into a false page. Forwarding to the outside is blocked. And whoever creates such a rule causes an alarm.', technical: 'A second factor that is bound to the real page removes most of `T1566` as a way to an account. Forwarding to the outside is blocked, and an alarm for new rules covers `T1114` if somebody gets in by another route.', at: ['close', 'rule'] },
      { title: 'Give something back', body: 'The bakery writes: “Not seen here. The search for new forwarding rules was useful, here is how we did it.”', technical: 'A method helps others longer than an address. No names of employees, no internal addresses.', at: ['share'] },
    ] },
    'Three hours of work, one setting, one rule. The list of addresses was the least useful part.',
  ],
  deep: [
    ...simply(
      '**What changes quickly, what slowly.** An address costs an attacker a few cents. A file changes its fingerprint if a single letter in it is different. But whoever has learned to get in by a false delivery note will do it again next month. So rules about behaviour stay useful longer. They are also harder to write, because honest people sometimes behave oddly.',
      '**Which hole first?** Thousands of new flaws are published every month. Nobody repairs all of them at once. Three simple questions put them in order. Do we have it? Can a stranger reach it? Is it already being used? For the third one there is a public list by the American agency CISA. If a program of yours is on it, do not wait for the weekend.',
      '**A map of the way.** Attacks consist of steps: look around, get in, stay, move on, take or destroy. For each step you can write down whether you would notice. The empty fields are your work for the next months. It is better to notice one step well than to have a weak rule for each.',
      '**Names of groups.** Reports give attackers names of animals and weather. The same group often has five names, and it is hard to prove who was behind something. For your defence it hardly matters. The habit counts, whoever has it.',
      '**What you may pass on.** Four colours tell you: red is only for those in the room, amber for your organisation and for clients who need it, green for the community, clear for everybody.',
    ),
    ...technically(
      '**The structure of ATT&CK.** There are three areas: Enterprise, Mobile, and ICS for industrial plants. In each, tactics are the columns: the reason for an action. Techniques are the entries: the way. Many have sub-techniques, such as `T1566.002` for a link in a targeted mail. A technique can stand under several tactics: valid accounts, `T1078`, serve for getting in as well as for staying. The names change with the versions. In 2026 the former “defense evasion” has been divided into stealth and defense impairment, so always note the version when you write a report.',
      'Each page of a technique names examples from public reports, ways of detecting it, and mitigations. It is no measure of frequency: what is described often may simply be easy to observe. And a matrix in which all fields are green usually shows that somebody counted rules without testing them.',
      '**D3FEND** is the counterpart, also from MITRE: a catalogue of defensive techniques, with links to the attack techniques they work against. It answers “what could we do about it?”, not “does our product do it?”.',
      '**The Cyber Kill Chain** by Lockheed Martin describes an intrusion in seven steps, from reconnaissance to the actions on the objective. Its idea: whoever breaks one link stops the attack. It is good for explaining. For intruders who sign in with a stolen password and never use malware, it fits badly, and ATT&CK does not demand an order.',
      '**From behaviour to a query.** The step that matters is the translation into something that a machine can search for:',
      { type: 'code', language: 'text', title: 'One report, taken apart (invented)', code: `sentence in the report           technique   where we would see it         useful for
link to a false sign-in page     T1566.002   mail gateway, web proxy       days (the address)
sign-in with a stolen password   T1078       sign-in log: new country      months
collecting old invoices          T1114       mailbox log: export, search   months
forwarding rule to the outside   T1114.003   mailbox log: new rule         years`, notes: [
        { line: 2, text: 'The address of the page is an indicator. It dies as soon as the page is taken down.' },
        { line: 3, text: 'Needs a baseline: from where do our people normally sign in?' },
        { line: 5, text: 'There are few honest reasons for such a rule. That makes it a good alarm.' },
      ] },
      '**Severity, probability, reality.** For a published flaw, three sources answer three questions. CVSS says how severe it is by itself. EPSS estimates how likely it is that it will be used somewhere within the next 30 days, as a number from 0 to 1, updated daily. The KEV catalogue of CISA lists flaws whose use has been confirmed. Small probabilities add up when you have many of them:',
      { type: 'formula', tex: 'P = 1 - (1 - p)^{\\,n}', inputs: [
        { symbol: 'p', name: 'chance for one flaw in 30 days', unit: '', min: 0.001, max: 0.5, value: 0.02, log: true },
        { symbol: 'n', name: 'open flaws of this kind', unit: '', min: 1, max: 200, value: 40, step: 1 },
      ], result: { symbol: 'P', name: 'chance that at least one is used', unit: '', of: (v) => 1 - (1 - v.p) ** v.n }, say: (v, r) => `${Math.round(100 * r)} % for at least one of the ${v.n}, somewhere in the world. It does not say that it happens to you, and it treats the flaws as independent, which they are not quite.` },
      'With 40 open flaws at 2 % each, the chance is 55 %. That is an argument for regular updates of everything and against a hunt for the single famous one.',
      '**The life of an indicator.** Each entry needs a source, a date, a confidence and an end. Blocking an address of a large cloud for ever will one day block an honest customer. Before you load a list into the firewall, let it only report for two weeks, and count the false alarms.',
      '**Traffic Light Protocol, version 2.0.** Its labels are `TLP:RED`, `TLP:AMBER`, `TLP:GREEN` and `TLP:CLEAR`, and `TLP:AMBER+STRICT` narrows amber to the organisation alone. They are an agreement about passing on, and no encryption and no legal classification. If you want to share more widely than the label says, ask the source.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'The branch', body: 'Banks, hospitals, power companies have groups in which they warn each other. The attackers of one are usually tomorrow’s attackers of the next.' },
      { title: 'A small business', body: 'It needs no feeds. Two subscriptions are enough: the warnings of the national agency, and the security news of the three products it depends on.' },
      { title: 'A plant with controllers', body: 'ATT&CK has a part of its own for industrial systems, because there the aim is often to change a process, not to steal data.', to: '/learn/industrial-networks' },
      { title: 'A maker of devices', body: 'A researcher writes: “your camera has a problem”. This is intelligence of the best kind. It needs an address where it arrives, and somebody who answers.', to: '/security/tables#attackers' },
    ] },
    'A failure, worked through. It is invented, and most watch rooms know it.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'A company subscribed to a free list of 80,000 “bad” addresses and blocked all of them. On Tuesday the payment page stopped working for a third of the customers.' },
      { name: 'What it was', body: 'One address on the list belonged to a content network that serves thousands of websites at once. Nineteen months earlier one of them had been bad.' },
      { name: 'What had been missing', body: 'A date and an end for each entry, a list of addresses that must never be blocked, and a test without blocking.' },
      { name: 'What it taught', body: 'In the same nineteen months the list had never once led to a real finding. The rule about forwarding in mailboxes had led to two.' },
    ] },
  ],
  parts: [
    'The way knowledge takes is usually drawn as a cycle. Follow it, and see where it breaks in practice.',
    { type: 'explorer', diagram: {
      label: 'The intelligence cycle: a question, sources, sorting, analysis, use in rules and decisions, and feedback.',
      nodes: { question: ['The question', 0, 0, 'machines'], sources: ['Sources', 1, 0, 'connection'], sort: ['Sorting', 2, 0, 'logic'], analyse: ['Analysis', 2, 1, 'machines'], use: ['Use', 1, 1, 'code'], back: ['Feedback', 0, 1, 'machines'] },
      links: ['question>sources', 'sources>sort', 'sort>analyse', 'analyse>use', 'use>back', 'back>question'],
    }, components: [
      { id: 'question', name: 'The question', purpose: 'Says what you want to know at all.', how: '“Which attacks on companies like ours led to a standstill last year?”', technical: 'Without a question, the sources decide what you deal with.', inputs: 'The threat model', outputs: 'Two or three questions', connects: 'Sources', topic: 'hardware-threat-modelling', fails: 'Here, most often. Many teams begin with a subscription.' },
      { id: 'sources', name: 'Sources', purpose: 'Deliver raw material.', how: 'Your own incidents, authorities, partners, makers, public reports, paid services.', technical: 'Your own logs are the best source, since everything in them concerns you.', inputs: 'Reports, lists', outputs: 'Raw data with origin and date', connects: 'Sorting', topic: 'threat-intelligence' },
      { id: 'sort', name: 'Sorting', purpose: 'Removes what does not concern you or appears twice.', how: 'By branch, by product, by date.', inputs: 'Raw data', outputs: 'A fraction of it', connects: 'Analysis', topic: 'security-operations' },
      { id: 'analyse', name: 'Analysis', purpose: 'Puts facts into a context and says how certain it is.', how: '“Likely”, “possible”, “not confirmed” are used with a fixed meaning.', technical: 'Separate what was observed from what you conclude. The reader must see where the evidence ends.', inputs: 'Sorted facts', outputs: 'A statement with a degree of confidence', connects: 'Use', topic: 'threat-intelligence' },
      { id: 'use', name: 'Use', purpose: 'Changes something.', how: 'A rule for the SIEM, an update, a hunt through the logs, a decision by the management.', inputs: 'A statement', outputs: 'A changed defence', connects: 'Feedback', topic: 'security-operations' },
      { id: 'back', name: 'Feedback', purpose: 'Says whether it helped.', how: '“Rule 12: three real findings, two false ones.” “The weekly report: nobody reads it.”', inputs: 'Experience', outputs: 'A better question', connects: 'Question', topic: 'incident-response', fails: 'When nobody dares to cancel a source.' },
    ] },
  ],
  system: [
    'Intelligence is the bridge between the threat model and the watch room. The model asks what could happen. Intelligence says what does happen at others. The rules in the watch room look whether it is happening here. If one of the three is missing, the others lose their direction: a model without reality, reports without use, or alarms without a reason.',
    { type: 'mermaid', label: 'Threat model, intelligence, detection and incident response feed each other in a loop.', caption: 'Your own incident is the best report you will ever get.', code: `flowchart LR
  A["Threat model:<br/>what could happen?"] --> B["Intelligence:<br/>what happens elsewhere?"]
  B --> C["Detection:<br/>is it happening here?"]
  C --> D["Incident:<br/>what did happen?"]
  D --> A
  D --> B` },
    'The technical foundation is familiar from the lessons on networks. Whoever wants to recognise something unusual must have measured what is usual.',
  ],
  security: [
    'Intelligence is itself something worth protecting, and it can be misused.',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'What you know about an attack that is still going on. If it becomes public, the attacker learns that you have noticed.' },
      { name: 'Wrong information', body: 'A list can contain honest addresses, by mistake or on purpose. Never act automatically on a source that you have not tested.' },
      { name: 'Questions give something away', body: 'If you upload a suspicious file to a public service, others can see it. It may contain your customers’ data. Search for its fingerprint first.' },
      { name: 'What remains', body: 'The attack that nobody has described yet. For it, few rights, separate zones and tested copies must be enough.' },
    ] },
    'In this order it pays for a small organisation:',
    { type: 'concepts', items: [
      { name: '1. Warnings for your own products', body: 'From the makers and the national agency. One person reads them each week.' },
      { name: '2. The list of flaws in use', body: 'Compared with your list of programs. A hit is repaired within days.' },
      { name: '3. Your own incidents', body: 'Written down in steps, with technique numbers.' },
      { name: '4. Five kinds of behaviour', body: 'Chosen from reports of your branch, each with a rule that was tried.' },
      { name: '5. An exchange with others', body: 'With labels for what may be passed on.' },
      { name: '6. Paid feeds', body: 'Only when somebody has the time to use them.' },
    ] },
    'Gathering knowledge about attackers means reading. Visiting their systems, contacting them or testing others’ machines is neither necessary here nor allowed.',
  ],
  takeaways: [
    'Intelligence is information that changes a decision. A list alone is raw material.',
    'Addresses and files change in hours, habits in months. Build your rules on habits.',
    'ATT&CK gives behaviour a common name. It is a vocabulary, and no list of tasks to be ticked off.',
    'Severity, probability and proven use are three different things: CVSS, EPSS, KEV.',
    'Every indicator needs a source, a date and an end.',
    'Label what you share, and share how you searched. That helps others longest.',
  ],
  check: { questions: [
    ask('lasting', 'concept', 'Which of these will probably still be useful in a year?',
      wrong('The address of a server from which an attack was directed', 'It is changed within hours or days and may later belong to somebody honest.'),
      wrong('The fingerprint of the harmful file', 'One changed byte gives another fingerprint.'),
      right('The observation that a new forwarding rule was created in the mailbox after the break-in', 'This is behaviour. It serves the purpose of the attack and is not easily replaced.')),
    ask('attck', 'choice', 'What does a tactic in ATT&CK describe?',
      right('The reason for an action', 'For example to stay in the system. The way in which it is done is the technique.'),
      wrong('The name of a group of attackers', 'Groups are listed separately, with the techniques that were observed.'),
      wrong('The order in which the steps must happen', 'ATT&CK does not demand an order. An attack may skip tactics or return to them.')),
    ask('order', 'scenario', 'Three updates are waiting. A: CVSS 9.8, on a test server without a network. B: CVSS 7.2, on the VPN gateway, listed in the KEV catalogue. C: CVSS 8.1, EPSS 0.01, on a computer in the office. Which one first?',
      wrong('A, because it has the highest number', 'The number describes the flaw alone. Nobody can reach this machine.'),
      right('B, because it is already being used and faces the internet', 'Confirmed use and reachability outweigh a difference of a few points.'),
      wrong('C, because people work with it', 'It belongs into the normal round of updates, soon after B.')),
    ask('tlp', 'choice', 'A report is marked amber under the Traffic Light Protocol. May you put it on the public website of your association?',
      right('No, only your own organisation and clients who need it may see it', 'If you want to go further, you ask the source for permission.'),
      wrong('Yes, if you name the source', 'The label limits the readers. Naming the source does not change that.'),
      wrong('Yes, because amber is only a warning colour', 'It is no degree of danger. It is an agreement about passing on.')),
    ponder('translate', 'practice', 'A report says: “They called the help desk, pretended to be an employee, and had the second factor reset. Then they signed in from a new device and downloaded the customer files.” Which three observations could you search for in your own organisation, and which measure would you take?', 'First, resets of a second factor at the help desk, followed within a few hours by a sign-in from a new device. Second, a new device for an account that has had the same two devices for years. Third, a download of far more customer files than this person usually opens in a day. The measure is one of organisation: the help desk calls back on the number in the directory of employees, or asks the superior, before it resets anything. No list of addresses would have helped here. The behaviour is quite easy to see, if these three logs lie in the same place.'),
    ponder('cancel', 'scenario', 'Your company pays for a feed that has delivered 1.2 million indicators in a year. How do you find out whether to renew the contract?', 'Count what it changed. How many alarms were caused by it, how many of these were real, and would another rule have found them as well? How many honest connections were blocked? How many hours did people spend on it? Then compare it with one alternative for the same money, for example 100 hours of somebody who looks for behaviour in your own logs. If the feed has produced no real finding, a large number of indicators is a cost. Ask the supplier which entries concern your branch and how old they are. An honest supplier can answer that.'),
  ] },
  related: [
    { label: 'Threat modelling', to: '/learn/threat-modelling', why: 'What could happen, before you ask what does happen.' },
    { label: 'A company under attack', to: '/visualizations/company-under-attack', why: 'The steps of an intrusion, and who notices which.' },
    { label: 'Investigate an alarm', to: '/lab/defence/siem-alert', why: 'Behaviour and indicators in five invented logs.' },
    { label: 'Watching a network', to: '/learn/network-monitoring', why: 'You can only see the unusual if you know the usual.' },
    { label: 'Security operations', to: '/learn/security-operations', why: 'Where the rules are written and judged.' },
    { label: 'Known flaws', to: '/security/flaws', why: 'Documented cases, each with its source and status.' },
    { label: 'Phishing at the bakery', to: '/security/soc/phishing', why: 'A report from three colleagues, and what you make of it.' },
  ],
  references: [
    cite('nist800150', 'What threat information is, indicators and TTPs, and rules for sharing.'),
    cite('attackTactics', 'The tactics for company networks with their reasons, 15 at the time of writing.'),
    cite('attackPhilosophy', 'Tactics, techniques, procedures, and what ATT&CK is used for.'),
    cite('firstTlp', 'The four labels of the Traffic Light Protocol, version 2.0.'),
    cite('epss', 'A probability of use within 30 days, published every day.'),
    cite('cisaKev', 'The catalogue of flaws whose use has been confirmed.'),
    cite('killChain', 'Seven steps of an intrusion, by those who introduced the term.'),
    cite('d3fend', 'Defensive techniques and the attack techniques they answer.'),
  ],
} satisfies Lesson
