import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'incident-response',
  intro: {
    what: 'What to do when something has happened: who leads, what is done first, what must be left alone, how to get back to work, and what to learn from it.',
    why: 'The first hour is the most expensive one. A pulled plug can destroy the only trace, a wiped computer the only explanation, and an angry mail to everybody can warn the intruder.',
    problem: 'Three things are wanted at once: stop it, find out how it happened, and get the business going again. They contradict each other, and somebody has to decide in minutes with half of the facts.',
    where: 'In a hospital whose screens are black, in a shop whose customer list appears on the internet, at home when the mail account suddenly belongs to somebody else.',
    engineer: 'You do not rise to the occasion. You fall back on what you have practised. So most of incident response is done on quiet days, and the bad day only shows how well.',
  },
  simple: [
    { type: 'statement', text: 'When a kitchen is on fire, nobody begins by asking who left the pan on the stove.' },
    'First you get everybody out and close the door, so that the fire stays in the kitchen. Then it is put out. Then you look whether something is still glowing behind the wall. Only then do you repair the kitchen, and only at the end do you sit together and ask how it could happen. Whoever changes this order pays for it. If you repaint while it still glows in the wall, you will have a fire again on Sunday.',
    'With computers the order is the same. **Contain**: the affected machine is cut off from the others, so that it does not spread. **Remove**: the way in is closed, and everything the intruder left behind is taken out. **Recover**: the systems come back one after the other, watched closely. **Learn**: what do we change?',
    'Two habits have to be unlearned for it. The first is switching off. A computer that is switched off forgets what was in its memory, and that is often the best trace. Pull the network cable, and leave the power on. The second is cleaning up at once. A freshly installed computer is clean and tells you nothing any more. Whoever does not know how somebody came in will meet them again.',
    'And one thing you do from the first minute: write it down. The time, what you saw, what you did. In three days nobody will remember whether the server was disconnected before or after lunch. And exactly this will be asked, by your boss, by the insurance, perhaps by the police.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Containment', body: 'Keeping it from spreading. The cause may still be there.', term: 'containment' },
      { name: 'Eradication', body: 'Taking away the cause: closing the way in, removing accounts and programs that the intruder created.' },
      { name: 'Recovery', body: 'Bringing systems and data back, in an order that was decided beforehand.' },
      { name: 'Incident lead', body: 'One person who decides and does not type. Without this role, four experts repair four things that hinder each other.' },
      { name: 'Timeline', body: 'All observations and all own actions in one list, with time and source.' },
      { name: 'Evidence', body: 'Traces that are kept so that others can check them later.', term: 'chain-of-custody' },
      { name: 'Out-of-band channel', body: 'A way of talking that does not depend on the affected systems: telephones, a meeting room, an account elsewhere.' },
    ] },
    { type: 'table', id: 'response-phases' },
    'The best-known sequence of phases comes from an older guide by NIST, which was replaced in April 2025. The new version, SP 800-61 Rev. 3, no longer describes a separate process. It spreads the work over the six functions of the Cybersecurity Framework, because preparing and learning belong to everyday business. Both pictures are useful: the old one for the bad day, the new one for the year around it. NIST itself says: take the model that suits you.',
  ],
  inside: [
    'Monday, 06:50, at Northwind Bakery. The first shift cannot open any delivery notes. Files have a strange ending. The case is invented, the steps follow public guidance.',
    { type: 'walk', title: 'The first day', diagram: {
      label: 'An affected office zone with workstations and a file server, a clean zone with the copies and new systems, and an incident lead who decides, documents and talks to those outside.',
      nodes: { desks: ['Workstations', 0, 0, 'machines'], files: ['File server', 1, 0, 'code'], border: ['Firewall', 2, 0, 'connection'], clean: ['Clean zone', 3, 0, 'logic'], lead: ['Incident lead', 1, 1, 'machines'], notes: ['Timeline and traces', 0, 1, 'logic'], outside: ['Police, insurer, customers', 2, 1, 'connection'], copy: ['Separated copies', 3, 1, 'logic'] },
      links: ['desks<>files', 'files<>border', 'border>clean', 'copy>clean', 'lead>files', 'lead>notes', 'lead>outside'],
      frames: [{ name: 'Affected', from: [0, 0], to: [1, 0] }],
    }, steps: [
      { title: '06:55 Somebody takes over', body: 'The head of production is the lead, as the sheet on the wall says. The administrator does the technical work. They use private phones.', technical: 'Assume that mail and chat are being read. An intruder who learns that they were discovered may act faster.', at: ['lead'] },
      { title: '07:05 How far does it go?', body: 'Eleven of 34 workstations and the file server. The ovens and the tills work.', technical: 'Look for the common sign, the strange ending and the ransom note, on all systems, and at which account the files are being changed under.', at: ['desks', 'files'] },
      { title: '07:15 Close the door', body: 'The office zone is cut off at the switch. All machines stay powered.', technical: 'CISA advises taking the network offline at the switch if several systems are affected. Powering down is the last resort, for when nothing else stops the spread, because memory is lost.', at: ['desks', 'files', 'border'] },
      { title: '08:00 Keep the traces', body: 'From two computers and the server, copies are made of memory and disk. The logs of the firewall are saved before they are overwritten.', technical: 'A sample is enough. Fingerprints of the copies, the time, and who made them go into the list. The most fleeting things come first.', at: ['notes', 'files'] },
      { title: '09:30 Talk', body: 'The staff know what to say on the telephone. The insurer and the police are informed. Deliveries are written by hand.', technical: 'Whether an authority for data protection must be told, and within which time, depends on the law of the country and on the data. That question is answered by somebody who knows it, on the first day.', at: ['lead', 'outside'] },
      { title: '14:00 The way in', body: 'A supplier’s remote access, with a password and nothing else. First used on Thursday night.', technical: 'More than three days of time. So the copies from Friday onwards may contain what the intruder installed. Data can be taken from them, programs cannot.', at: ['border', 'notes'] },
      { title: 'Tuesday: rebuild', body: 'New systems are set up in a clean zone. The data come from the copy of Sunday night, checked. The order was written down a year ago: orders, wages, everything else.', technical: 'All passwords are changed when the environment is clean, not before, starting with the administrators. Otherwise the new ones are read along with.', at: ['clean', 'copy'] },
    ] },
    'On Wednesday the bakery works normally again. Two days of orders were typed in from paper. Nobody paid.',
  ],
  deep: [
    ...simply(
      '**When do you cut off, and when do you wait?** If files are being encrypted, every second counts: cut off. If you find a quiet intruder who may have been there for weeks, it can be right to look first how many doors they have. If you close only one, they notice it and use the others. Then you prepare everything and close all doors in the same hour. That is a hard decision, and it is made by the lead together with experienced help.',
      '**Is everything really gone?** Intruders like to leave a second key under the mat: a new account, a task that starts at night, a rule in a mailbox. If you find only the first thing and remove it, they come back in through the second. So the safest way is to set up affected machines from scratch, and not to clean them.',
      '**How long does it take to bring everything back?** Longer than you think. A copy of two terabytes over an ordinary network takes four and a half hours if everything runs at full speed. It never does. With ten servers you are soon at days. Whoever knows this beforehand decides better what comes first.',
      '**What do you say?** The truth, short, and only what you know. “Since this morning our order system has been down. Deliveries are running, please ring us up. We will write again at 4 p.m.” Do not guess, do not play it down, and keep the promised time even if there is nothing new.',
      '**Paying?** Police and authorities in many countries advise against it. You pay criminals, you do not know whether the key works, and the stolen data stay stolen. Whether a payment is allowed at all can depend on the law. This decision is made neither in the first hour nor by one person alone.',
      '**Afterwards.** Two weeks later everybody sits together for an hour and a half. Not to find a guilty person. Whoever is afraid tells nothing, and then you learn nothing. The question is: what made the mistake so easy, and what would have shown it to us sooner?',
    ),
    ...technically(
      '**Criteria for containment.** The older NIST guide names what to weigh: possible damage, need for evidence, availability of the service, effort, effect, and how long the measure is meant to last. Prepare a decision for each kind of incident, with the name of the person who may make it at night. The guide also warns of a surprise: some malicious programs react to losing the network by destroying data. Containment is no proof that nothing more happens on the machine.',
      '**Fleeting evidence first.** RFC 3227 gives the order: registers and cache, then routing and ARP tables, processes and memory, then temporary files, then disks, then logs elsewhere, then copies. In practice: memory, running processes and connections, then the disk. Do not run programs from the suspicious machine for this, since they may have been changed. Details stand in the lesson on forensics.',
      '**Eradication needs the scope.** Before the great day the following must be known: way in, affected accounts, affected machines, ways of staying, connections outwards. Then everything is done in one window: block connections, close the way in, reset accounts, end sessions and tokens, replace machines. For a compromised Windows domain there is a special step: the key of the Kerberos centre has to be changed twice, because the previous one stays valid. Microsoft asks for a wait between the two changes, 10 hours with the usual settings. Otherwise forged tickets survive every change of passwords.',
      '**The time for bringing back data** is simple arithmetic, and hardly any plan contains it:',
      { type: 'formula', tex: 't = \\frac{8\\,D}{r\\,\\eta}', inputs: [
        { symbol: 'D', name: 'amount of data', unit: 'TB', min: 0.1, max: 100, value: 2, log: true },
        { symbol: 'r', name: 'speed of the slowest link', unit: 'Gbit/s', min: 0.1, max: 25, value: 1, log: true },
        { symbol: 'η', name: 'share of it that is really reached', unit: '', min: 0.1, max: 1, value: 0.5, step: 0.05 },
      ], result: { symbol: 't', name: 'time for copying alone', unit: 'h', of: (v) => (v.D * 1e12 * 8) / (v.r * 1e9 * v.η) / 3600 }, say: (_v, t) => `${t < 1 ? `${Math.round(60 * t)} minutes` : t < 48 ? `${t.toFixed(1)} hours` : `${(t / 24).toFixed(1)} days`} for copying alone. Checking, setting up and starting come on top. ${t > 24 ? 'Decide now which part is brought back first.' : 'Compare it with the time your business can wait.'}` },
      'Compare the result with the recovery time objective in the risk register. If the objective says 4 hours and the arithmetic says 9, one of the two has to change before the incident.',
      '**From which copy?** The youngest copy from before the break-in is safe and old. The youngest copy of all is fresh and suspicious. The usual way out: set up systems from original media, take only data from the young copy, scan them, and check samples for changes. For this you need the time of the break-in, and that is one more reason not to wipe anything early.',
      { type: 'code', language: 'text', title: 'A timeline as it is really used (invented)', code: `time (local)      source       what                                              who noted it   certain?
Thu 22:41:07      VPN log      supplier-3 signs in, 203.0.113.140                Ada            yes
Thu 22:58         server log   new task "UpdateCheck" on FILES01                 Ada            yes
Fri 01:10-03:35   firewall     38 GB from FILES01 to 198.51.100.23               Ben            amount yes, content no
Mon 04:02:15      server log   first file renamed                                Ada            yes
Mon 06:50         phone        first report by the early shift                   Carla          about
Mon 07:15         own action   office zone cut off at the switch, SW-2           Ada            yes`, notes: [
        { line: 1, text: 'One time zone for all. Three clocks that differ cost hours otherwise.' },
        { line: 4, text: 'This line changes the case: data left the house. “We only had an encryption” is no longer true.' },
        { line: 7, text: 'Your own actions stand in the same list. Later nobody can tell them apart from those of the intruder.' },
      ] },
      '**Communication has a plan of its own.** Inside: who learns what, and through which channel. Outside: customers, partners, authorities, press, each through one voice. Many laws and contracts set times for reporting, some of only a day or a few days. Find out yours on a quiet day, and write them on the sheet.',
      '**Lessons without a culprit.** The report names causes and not people. For each cause: what would have prevented it, what would have shown it sooner, what would have limited it? At most five measures, each with a name and a date, and they go into the risk register. A list with forty improves nothing.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Your mail account', body: 'Somebody has your password. Contain: change it from a clean device, end all sessions. Remove: look for forwarding rules, unknown devices, a changed recovery number. Recover: warn your friends. Learn: a passkey.' },
      { title: 'A lost laptop', body: 'With an encrypted disk it is an expense. Without one it is an incident with letters to 300 customers.', to: '/security/cases/laptop' },
      { title: 'A camera in the bakery', body: 'It tries addresses all over the network. Its zone is closed, the firmware is kept, the device is replaced.', to: '/security/soc/iot-compromise' },
      { title: 'A flaw in a library', body: 'Nobody has attacked yet, but the hole is known and in use. This is handled as an incident too, with a lead and a timeline.', to: '/security/flaws#log4shell' },
    ] },
    'A failure, worked through. The company is invented, the course of events is typical.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'A carpenter’s workshop with 25 people was encrypted on a Friday. By Sunday evening everything had been reinstalled from the copies. On Wednesday it was encrypted again.' },
      { name: 'What it was', body: 'The way in had been a forgotten user of an old remote access. The administrator had set up all servers anew within one weekend, a great achievement, and connected the same remote access again. The same user was still in it.' },
      { name: 'Why nobody knew', body: 'All machines had been wiped on Friday night, before anybody had looked at the logs. There was nothing left that could have told the way.' },
      { name: 'What it cost', body: 'The first time 3 days, the second time 9, because trust in the copies was gone. One hour of looking at the logs on Friday would have been the cheapest hour of the year.' },
    ] },
  ],
  parts: [
    'What lies ready on the bad day? This is the emergency kit of a small company. Nothing in it is expensive, and all of it must exist beforehand.',
    { type: 'explorer', diagram: {
      label: 'The emergency kit: a sheet with roles, a list of contacts, playbooks, logs elsewhere, separated copies, a clean laptop and exercises.',
      nodes: { sheet: ['Sheet with roles', 0, 0, 'machines'], contacts: ['Contacts', 1, 0, 'connection'], plays: ['Playbooks', 2, 0, 'logic'], order: ['Order of recovery', 2, 1, 'logic'], logs: ['Logs elsewhere', 0, 1, 'logic'], laptop: ['Clean laptop', 1, 1, 'machines'], copies: ['Separated copies', 2, 2, 'logic'], drill: ['Exercise', 1, 2, 'machines'] },
      links: ['sheet>contacts', 'contacts>plays', 'plays>order', 'logs>laptop', 'laptop>order', 'order>copies', 'drill>copies', 'drill>laptop'],
    }, components: [
      { id: 'sheet', name: 'Sheet with roles', purpose: 'Says who leads, who works, who talks, who writes.', how: 'With deputies, printed, on the wall and at home.', technical: 'It also states which steps may be taken without asking: isolating a device, locking an account, cutting off the office zone.', inputs: 'A quiet hour', outputs: 'No discussion on the bad day', connects: 'Contacts', topic: 'incident-response' },
      { id: 'contacts', name: 'Contacts', purpose: 'Reaches help quickly.', how: 'Outside experts, insurer, police, provider, suppliers with access, authorities. Telephone numbers, not mail addresses.', inputs: 'Contracts', outputs: 'Calls', connects: 'Playbooks', topic: 'risk-governance', fails: 'When it is stored on the server that is encrypted.' },
      { id: 'plays', name: 'Playbooks', purpose: 'Give the first ten steps for each kind.', how: 'One page each for: ransomware, stolen account, lost device, data in public, supplier attacked.', technical: 'With points at which somebody has to decide, and the criteria for it. A playbook without decisions is only a list.', inputs: 'Experience', outputs: 'Steps', connects: 'Order of recovery', topic: 'security-operations' },
      { id: 'logs', name: 'Logs elsewhere', purpose: 'Tell what happened.', how: 'Sent away at once, kept for months.', inputs: 'Events', outputs: 'The timeline', connects: 'Clean laptop', topic: 'digital-forensics', fails: 'When they were kept only for seven days, and the intruder was there for thirty.' },
      { id: 'laptop', name: 'Clean laptop', purpose: 'A tool that you can trust.', how: 'Never connected to the office network, with programs for copies and analysis, and two empty disks.', inputs: 'Traces', outputs: 'Copies with fingerprints', connects: 'Logs, exercise', topic: 'digital-forensics' },
      { id: 'order', name: 'Order of recovery', purpose: 'Decides what comes first.', how: 'Name server and identities, then orders, then wages, then the rest.', technical: 'Dependencies decide: without the directory no program starts. Write the chain down, with the time for each step.', inputs: 'Analysis of the business', outputs: 'A sequence', connects: 'Copies', topic: 'risk-governance' },
      { id: 'copies', name: 'Separated copies', purpose: 'Bring the data back.', how: 'Out of reach for all office accounts, with a known time for restoring.', inputs: 'Data', outputs: 'Data of yesterday', connects: 'Order of recovery', topic: 'redundancy', fails: 'When restoring was never tried.' },
      { id: 'drill', name: 'Exercise', purpose: 'Finds the holes in all of this.', how: 'Two hours round a table, twice a year: “It is Saturday, 5 a.m. The phone rings.”', technical: 'Let the usual lead be “on holiday” once. That is when you see what stands only in one head.', inputs: 'An invented case', outputs: 'A short list of repairs', connects: 'Copies, clean laptop', topic: 'incident-response' },
    ] },
  ],
  system: [
    'An incident touches every layer that you know. The first trace lies in a log of the network. The proof lies in the memory of a computer, and whoever understands virtual memory knows why it is gone after switching off. The recovery depends on file systems, on the speed of a line, and on whether the firmware of the machines can still be trusted. And the decisions are made by people who have slept badly.',
    { type: 'mermaid', label: 'The phases of an incident with the way back from recovery to analysis when new traces appear, and from learning to preparation.', caption: 'The way back is normal. While you recover, something new turns up, and you look again.', code: `flowchart LR
  A["Prepare"] --> B["Notice and<br/>understand"]
  B --> C["Contain"]
  C --> D["Remove"]
  D --> E["Recover"]
  E --> F["Learn"]
  C -- "new traces" --> B
  E -- "new traces" --> B
  F --> A` },
    'In very large organisations the same phases exist, with a team for each. The logic stays: scope before cleaning, containing before repairing, learning before forgetting.',
  ],
  security: [
    'The response itself can do harm. A threat model for the bad day:',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'People first, if machines or patients depend on the systems. Then the ability to work, the traces, and trust.' },
      { name: 'The intruder listens', body: 'Noticed by reactions to what you wrote. Prevented by a separate channel from the first minute.' },
      { name: 'Well-meant destruction', body: 'Wiping, switching off, “quickly trying something”. Prevented by one lead and one rule: nothing without an entry in the timeline.' },
      { name: 'False helpers', body: 'Somebody calls and offers to decrypt. Call only numbers that stood on your sheet before.' },
      { name: 'What remains', body: 'Uncertainty. You will never know everything. The lead decides when it is enough, and writes down what stayed open.' },
    ] },
    'In the first hour, in this order:',
    { type: 'concepts', items: [
      { name: '1. Safety of people', body: 'Is a machine, a door or a patient affected?' },
      { name: '2. Name the lead', body: 'And begin the timeline.' },
      { name: '3. Another channel', body: 'Phones, a room.' },
      { name: '4. Find the scope, roughly', body: 'Which systems, which accounts, since when?' },
      { name: '5. Contain', body: 'Separate, do not switch off. Protect the copies.' },
      { name: '6. Save what fades', body: 'Memory, connections, logs with a short life.' },
      { name: '7. Get help', body: 'Early. Every hour that others are called later costs more than their bill.' },
    ] },
    'Do not strike back. Entering the systems of the presumed attacker is illegal in most countries, and the address usually belongs to another victim.',
  ],
  takeaways: [
    'Contain, understand, remove, recover, learn. Whoever wipes first meets the same intruder again.',
    'Cut the network and leave the power on, unless nothing else stops the spread.',
    'One person leads and does not type. Another one writes the timeline.',
    'Talk through a channel that the intruder cannot read.',
    'Calculate the time for restoring before you need it, and decide on the order.',
    'Lessons need five measures with names and dates, and nobody to blame.',
  ],
  check: { questions: [
    ask('first', 'scenario', 'Files on a server are being renamed one after another before your eyes. What do you do first?',
      wrong('Switch the server off', 'It stops the encryption, and the memory with its traces is gone. That is the choice when you cannot separate it.'),
      right('Separate it from the network, and leave it on', 'The spread to others ends, and the traces remain. Then look whether the renaming goes on. If it stops, the changes came from another computer: find it. If it goes on, the program runs on this server and must be stopped here, in the worst case by switching off.'),
      wrong('Install a virus scanner', 'It takes minutes, changes the machine, and does not stop what is happening elsewhere.')),
    ask('wipe', 'concept', 'Why is it dangerous to reinstall all machines on the first evening?',
      wrong('Because reinstalling is not allowed after an incident', 'It is even the usual way, at the right time.'),
      wrong('Because the copies become unusable', 'They do not. The knowledge is lost.'),
      right('Because the traces of the way in are lost, and the way itself stays open', 'Then the same intruder comes back, as in the workshop. First find the way, then rebuild.')),
    ask('copy', 'choice', 'The break-in was on Thursday, the encryption on Monday. Which copy do you use?',
      right('New systems from original media, with the data of the last copy, checked', 'The programs in copies since Thursday are suspicious. The data are needed as fresh as possible, and can be examined.'),
      wrong('The complete copy of Sunday night', 'It may bring back what the intruder installed on Thursday.'),
      wrong('Only the copy of Wednesday, everything since then is lost', 'That is safe, and gives away four days of work without need.')),
    ask('time', 'practice', '3 TB are to be restored over a line of 1 Gbit/s, of which half is really reached. About how long does the copying take?',
      wrong('50 minutes', 'Perhaps you forgot the factor 8 between bytes and bits, and the half.'),
      wrong('6.7 hours', 'That would be the full speed of the line.'),
      right('13 hours', '3 × 10¹² bytes are 2.4 × 10¹³ bits. At 0.5 × 10⁹ bit/s this takes 48,000 seconds, a good 13 hours.')),
    ponder('sheet', 'practice', 'Write the emergency sheet for your family or a small club: roles, contacts, and the first five steps for “somebody has taken over our mail account”.', 'Roles: one person decides, one writes down, one informs the others. Contacts: the provider’s page for account recovery, the bank, the two people who manage the website, all with telephone numbers, on paper. First steps: use a device that is certainly clean; change the password and end all sessions; if you can no longer get in, start the recovery at once, since it takes days; look for forwarding rules, unknown devices and changed recovery data; change the passwords of the services that are reset through this mail account, the bank first. Then tell the contacts by phone or messenger that mails since Tuesday may be false. Write down the times. And as a lesson: a passkey or a security key, and a second person who can get in.'),
    ponder('quiet', 'scenario', 'You find signs that somebody has been in your network for three weeks. They do nothing visible. A colleague wants to lock the one known account at once. What speaks for it, and what against it?', 'For it: every hour gives the intruder more, and if the account can reach something very valuable, you must not watch. Letting it go on may also be a legal problem, especially if others are attacked from your systems. Against it: after three weeks there are probably several ways in. If you close only one, the intruder learns that they were noticed, changes their behaviour, and may destroy something. A good middle way is a short time limit: a few hours, or a day at most, with silent watching, separated copies and a separate channel, in which the scope is found out with experienced help. Then all ways are closed in the same hour. If damage begins in between, everything is cut off at once. The lead decides, and the reason goes into the timeline.'),
  ] },
  related: [
    { label: 'The watch room', to: '/security/soc', why: 'Nine incidents, from the first alarm to the lessons.' },
    { label: 'Ransomware at the bakery', to: '/security/soc/ransomware', why: 'The case of this lesson’s kind, with decisions of your own.' },
    { label: 'Rebuild a timeline', to: '/lab/defence/incident-timeline', why: 'Three machines, three clocks, one story.' },
    { label: 'Digital forensics', to: '/learn/digital-forensics', why: 'How to keep traces so that others can check them.' },
    { label: 'What is RAM?', to: '/learn/what-is-ram', why: 'Why a trace is gone when the power goes.' },
    { label: 'Security operations', to: '/learn/security-operations', why: 'How it was noticed at all.' },
    { label: 'Velociraptor', to: '/security/toolkit#velociraptor', why: 'Asking many machines the same question at once.' },
  ],
  references: [
    cite('msKrbtgt', 'Why the key of the Kerberos centre is changed twice, with a wait in between.'),
    cite('ncscRansomware', 'The position of the British authorities on paying.'),
    cite('nist80061', 'The current recommendations of April 2025, spread over the functions of the Cybersecurity Framework.'),
    cite('nist80061r2', 'The older cycle of phases, and criteria for containment. It has been withdrawn and is still often quoted.'),
    cite('cisaRansomware', 'A checklist for ransomware: isolate, do not switch off without need, separate channel, order of recovery.'),
    cite('rfcEvidence', 'The order in which evidence fades.'),
    cite('nist80086', 'How examining traces fits into the response.'),
    cite('nist80034', 'Plans for keeping a business going, and recovery objectives.'),
    cite('csirt', 'What a team for incidents offers, and to whom.'),
  ],
} satisfies Lesson
