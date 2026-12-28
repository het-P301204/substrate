import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'security-operations',
  intro: {
    what: 'The daily work of those who watch: collecting events, recognising the few that matter, deciding quickly whether an alarm is real, and handing over to those who act.',
    why: 'Every wall is passed one day. From then on the damage depends on one number: the time until somebody notices. This lesson is about making that time short.',
    problem: 'A company with a few hundred computers writes millions of log lines a day. A rule that is wrong once in ten thousand cases still raises hundreds of false alarms. People get tired, and the real one drowns.',
    where: 'In a watch room with large screens, in a service that looks after fifty small companies at once, or on the second screen of the only administrator.',
    engineer: 'A good alarm says what happened, to whom, why it is odd, and what to look at first. If it cannot say that, it belongs back to the workshop and not to a tired person at four in the morning.',
  },
  simple: [
    { type: 'statement', text: 'A smoke detector that rings every time somebody makes toast hangs without a battery after a week.' },
    'Watching has two enemies. One is the fire that nobody notices. The other is the toast. Whoever sets the detector so fine that it reports every bit of smoke gets so many false alarms that nobody gets up any more. Whoever sets it too coarsely sleeps well, until it burns.',
    'In a company the smoke is hidden in **logs**. Nearly every program writes a diary: Maria signed in at 8:02. The printer has no paper. Somebody typed a wrong password. Taken alone, each line is harmless. The art is to see which lines belong together. One wrong password is a Monday morning. A wrong password for each of forty names within five minutes, all from the same strange address, is somebody trying doors.',
    'The room in which people do this is called a **security operations centre**, SOC. Their work resembles that of the emergency department in a hospital. Many come in. At the door somebody decides quickly: this can wait, this can go home, this one needs a doctor now. That quick sorting is called [[triage]], here as there.',
    'For it, four questions help: Is it real? How bad could it be? What else belongs to it? What do we have to do now? If you cannot answer one of them, you go and look. You do not guess.',
    'And when the same false alarm has come for the third time, you repair the rule. That is no distraction from the work. It is the most important part of it.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Event', body: 'Anything that can be observed: a sign-in, an update, a request.' },
      { name: 'Alarm', body: 'An event, or a combination of events, for which somebody has written a rule.' },
      { name: 'Incident', body: 'An event that really endangers the confidentiality, integrity or availability of something, or is about to. Only a person decides that it is one.' },
      { name: 'SIEM', body: 'The place where logs from many systems are collected, compared and searched.', term: 'siem' },
      { name: 'False positive', body: 'An alarm without a cause. The opposite, a cause without an alarm, is called a false negative, and it does not announce itself.', term: 'false-positive' },
      { name: 'Detection engineering', body: 'Writing rules like software: with a purpose, a test, a version and an end.' },
      { name: 'Threat hunting', body: 'Searching without an alarm, starting from an assumption: “if somebody were here, what would we see?”' },
      { name: 'Playbook', body: 'The steps for one kind of alarm, written on a quiet day.', term: 'playbook' },
    ] },
    'Which diaries are worth collecting first? Those that tell who did what, and those an intruder must pass: sign-ins and changes to accounts, processes on the devices, refusals by firewalls, questions to the name server, mail, and administration of the cloud. The time must be the same everywhere, otherwise the order of events is a matter of luck.',
    { type: 'table', id: 'watchers' },
  ],
  inside: [
    'Follow one alarm at Northwind Bakery from the first line to a decision. Everything in it is invented.',
    { type: 'walk', title: 'Eleven minutes with one alarm', diagram: {
      label: 'Sign-in service, laptop and mail deliver events to the SIEM. A rule raises an alarm, an analyst looks, asks the owner of the account, and either closes it or hands over to incident response.',
      nodes: { signin: ['Sign-in service', 0, 0, 'logic'], laptop: ['Laptop agent', 0, 1, 'machines'], mail: ['Mail service', 0, 2, 'code'], siem: ['SIEM', 1, 1, 'logic'], rule: ['Rule', 1, 0, 'code'], person: ['Analyst', 2, 1, 'machines'], owner: ['Olga, by phone', 2, 0, 'machines'], team: ['Incident response', 3, 1, 'machines'] },
      links: ['signin>siem', 'laptop>siem', 'mail>siem', 'siem<>rule', 'siem>person: alarm', 'person<>owner', 'person>team'],
      frames: [{ name: 'Watch room', from: [1, 0], to: [2, 1] }],
    }, steps: [
      { title: '09:14 The rule speaks', body: 'Olga signed in from a country in which the bakery has nobody, twenty minutes after a sign-in from her office.', technical: 'The rule compares two places and the time between them. Nobody travels 2,000 km in 20 minutes. Known causes of false alarms are VPN exits and mobile networks.', at: ['signin', 'siem', 'rule'] },
      { title: '09:15 Is it real?', body: 'The analyst looks at the raw line, and not only at the coloured box.', technical: 'New device, a browser that Olga has never used, the second factor confirmed by telephone. The address belongs to a hosting company. A VPN of her own would be possible.', at: ['person', 'siem'] },
      { title: '09:17 What else?', body: 'All events of this account in the last 24 hours, side by side.', technical: 'At 09:02 four requests for confirmation in two minutes, three refused, the fourth accepted. At 09:16 a new forwarding rule in the mailbox. Two independent signs now.', at: ['siem', 'mail', 'person'] },
      { title: '09:19 Ask', body: 'A phone call. “Did you just confirm something?” “Yes, it kept popping up.”', technical: 'By phone, on the number in the directory. Whoever controls the mailbox would read a mail and answer it.', at: ['person', 'owner'] },
      { title: '09:21 Decide', body: 'It is real. The account is locked and its sessions are ended. The playbook allows the analyst to do this alone.', technical: 'Locking an account can be undone in a minute, so no approval is needed. Switching off the mail server would be another matter.', at: ['person'] },
      { title: '09:25 Hand over', body: 'One page: what, when, whose, what has been done, what is not known yet.', technical: 'Open questions: were mails read, did other accounts get the same requests? The search over all accounts has already been started.', at: ['person', 'team'] },
    ] },
    'Eleven minutes. Two things made it fast: the events lay in one place, and it was clear beforehand what the analyst may do.',
  ],
  deep: [
    ...simply(
      '**Why good detectors still raise mostly false alarms.** Suppose a rule recognises 90 of 100 attacks, and errs only once in a thousand harmless events. That sounds excellent. But there are a million harmless events a day and perhaps twenty bad ones. So the rule reports 18 real cases and 1,000 false ones. Fewer than two in a hundred alarms are real. The rule is not bad. The bad thing is just very rare.',
      '**What helps against it.** You join two signs. A sign-in from abroad alone happens often. A sign-in from abroad **and** a new forwarding rule **and** four refused confirmations: that is hardly ever an accident. You also leave out known things, such as the colleague who works in Portugal until April. And you ask at places where honest people have no business at all.',
      '**A bait.** You can put out an account that nobody uses, with a tempting name, or a file called “passwords”. Whoever touches it has no good reason. This alarm is quiet for years, and when it rings, everybody gets up.',
      '**Writing down.** After each alarm there are two sentences: what it was, and how we knew. After three months these sentences are the best textbook that this company can have.',
      '**People.** Nobody can watch alarms with full attention for eight hours. Good teams change tasks: some hours of alarms, some hours of repairing rules, some hours of searching. A person who may say “I am not sure, please have a look” is worth more than another screen.',
    ),
    ...technically(
      '**The base rate decides.** Let b be the share of bad events, d the share of them that is detected, and f the share of harmless events that raises an alarm. The share of alarms that are real then follows from the rule of Bayes:',
      { type: 'formula', tex: 'P = \\frac{d\\,b}{d\\,b + f\\,(1-b)}', inputs: [
        { symbol: 'b', name: 'share of bad events', unit: '', min: 1e-6, max: 0.01, value: 2e-5, log: true },
        { symbol: 'd', name: 'detected of the bad ones', unit: '', min: 0.1, max: 1, value: 0.9, step: 0.05 },
        { symbol: 'f', name: 'false alarms of the harmless ones', unit: '', min: 1e-6, max: 0.01, value: 1e-3, log: true },
      ], result: { symbol: 'P', name: 'share of alarms that are real', unit: '', of: (v) => (v.d * v.b) / (v.d * v.b + v.f * (1 - v.b)) }, say: (_v, r) => `${(100 * r).toPrecision(2)} % of the alarms are real, about 1 in ${Math.max(1, Math.round(1 / r)).toLocaleString('en-GB')}. ${r > 0.5 ? 'Such a rule may wake somebody.' : 'Making f ten times smaller helps far more than detecting the last tenth.'}` },
      'So do not judge a rule by its detection rate alone. For an alarm that wakes people, f must be about as small as b.',
      '**A rule as a small program.** The following one looks for one source that tries many accounts and then gets in. It was run as printed, on invented lines.',
      { type: 'code', language: 'python', title: 'Many names, one source, then a success', code: `from collections import defaultdict
LOG = """\\
08:02:11 failed  maria  192.168.20.14
08:02:19 failed  maria  192.168.20.14
08:02:31 success maria  192.168.20.14
02:10:04 failed  anna   203.0.113.77
02:10:06 failed  ben    203.0.113.77
02:10:09 failed  carla  203.0.113.77
02:10:12 failed  david  203.0.113.77
02:10:15 failed  elif   203.0.113.77
02:10:19 success farid  203.0.113.77"""

seconds = lambda t: sum(int(x) * f for x, f in zip(t.split(":"), (3600, 60, 1)))
rows = sorted((seconds(t), result, user, source)
              for t, result, user, source in (line.split() for line in LOG.splitlines()))

failed = defaultdict(list)                      # source -> [(time, user), ...]
for time, result, user, source in rows:
    recent = {u for t, u in failed[source] if time - t <= 600}
    if result == "failed":
        failed[source].append((time, user))
    elif len(recent) >= 5:                      # five different names, then a success
        print(f"ALARM {source} tried {len(recent)} accounts, then signed in as {user}")
    elif recent:
        print(f"note  {source} {user} signed in after a failure")

# Output:
# ALARM 203.0.113.77 tried 5 accounts, then signed in as farid
# note  192.168.20.14 maria signed in after a failure`, notes: [
        { line: 14, text: 'Sorted by time first. Logs from several machines seldom arrive in order.' },
        { line: 19, text: 'A set of names, so ten failures of one person count as one. That is the difference between forgetting and guessing.' },
        { line: 22, text: 'The threshold is a decision. An office behind one shared address needs a higher one, or an exception with a reason.' },
      ] },
      '**Sigma** is an open format for such rules, in YAML, independent of the product. A rule names its log source, a selection, a condition, known false alarms and a level, and is then translated for the SIEM in use. Even if you never publish one, its fields are a good form for your own: purpose, data, logic, known harmless causes, first steps, author, last test.',
      '**A rule has a life.** Idea from the threat model or a report. Check whether the data are there at all. Write it. Test it against events that you produced yourself in an isolated environment. Let it run silently for two weeks. Switch it on. Look again after three months. The most frequent reason why a rule never speaks is no lack of attackers but a log source that fell silent after an update. So the absence of events needs an alarm as well.',
      '**Which logs, for how long?** Intrusions are often discovered late, so keep the important ones for at least many months, and the last weeks quickly searchable. Protect them from being changed: write once, own access rights, own network zone. And log no passwords, no tokens, no complete card numbers. Logs contain personal data, so purpose, access and deletion need a rule that employees know.',
      '**Hunting** begins with a sentence that can be wrong: “If somebody keeps themselves in our systems by a scheduled task, there is a task that exists on only one or two machines.” You list all tasks, sort by rarity, and look at the rare ones. Whatever the result, two things remain: a baseline, and often a new rule.',
      '**Measuring.** Time until noticing and time until acting are useful, median and worst case. The number of closed alarms is not. It rewards closing.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A service for small companies', body: 'Ten analysts look after sixty customers. They know attacks better than each of them, and each company worse. A contact at the customer who answers at once is worth gold.' },
      { title: 'A bank', body: 'Around the clock, in shifts, with three levels: the first sorts, the second investigates, the third searches and builds rules.' },
      { title: 'One person', body: 'The administrator of a school has thirty minutes a day. Five alarms that are always right are better than a SIEM: new administrator, protection switched off, sign-in from abroad, backup failed, bait touched.' },
      { title: 'A power station', body: 'The normal traffic there is so regular that every new conversation is news.', to: '/learn/industrial-networks' },
    ] },
    'A failure, worked through. It is invented, and the pattern will seem familiar.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'After a break-in, the search in the logs shows: the protection on one server had reported a suspicious program nineteen days earlier. The alarm was closed after 40 seconds, with the note “known”.' },
      { name: 'What it was', body: 'The same rule had raised 60 alarms a day for weeks, because a new inventory tool triggered it. Closing had become a reflex. The one real alarm looked like all others.' },
      { name: 'What had been missing', body: 'Somebody who was allowed to change the rule, and time for it. An exception for the inventory tool, tied to its signature and its server, takes a quarter of an hour.' },
      { name: 'What is done now', body: 'Every rule with more than ten false alarms a week goes to the workshop automatically. And “known” is no longer a reason. The name of the known thing is one.' },
    ] },
  ],
  parts: [
    'The way of an event through a watch room, station by station, and what gets lost at each.',
    { type: 'explorer', diagram: {
      label: 'Sources send logs to a collector, which brings them into one form, stores them, applies rules, and passes alarms to people, whose findings return to the rules.',
      nodes: { sources: ['Sources', 0, 0, 'machines'], collect: ['Collector', 1, 0, 'connection'], norm: ['One form', 2, 0, 'code'], store: ['Store', 3, 0, 'logic'], rules: ['Rules', 3, 1, 'code'], triage: ['Triage', 2, 1, 'machines'], work: ['Investigation', 1, 1, 'machines'], learn: ['Repairing rules', 2, 2, 'machines'] },
      links: ['sources>collect', 'collect>norm', 'norm>store', 'store>rules', 'rules>triage', 'triage>work', 'triage>learn', 'learn>rules'],
    }, components: [
      { id: 'sources', name: 'Sources', purpose: 'Tell what happens on them.', how: 'Sign-in service, devices, firewalls, name server, mail, cloud.', technical: 'On Windows much has to be switched on first, for example the recording of processes with their command line.', inputs: 'Activity', outputs: 'Lines', connects: 'Collector', topic: 'windows-security', fails: 'Silently. A source that sends nothing looks like a peaceful one.' },
      { id: 'collect', name: 'Collector', purpose: 'Receives everything and passes it on.', how: 'It stores for a while if the line is down.', inputs: 'Lines in twenty formats', outputs: 'The same lines, complete', connects: 'Sources, one form', topic: 'network-operations' },
      { id: 'norm', name: 'One form', purpose: 'Makes “user”, “usr” and “account name” the same field.', how: 'Fields are recognised and times are converted to one zone.', technical: 'Convert to UTC, and keep the original line. If the conversion was wrong, you will need it.', inputs: 'Raw lines', outputs: 'Events with fixed fields', connects: 'Store', topic: 'network-operations', fails: 'After an update of the source, a field is suddenly empty and three rules are blind.' },
      { id: 'store', name: 'Store', purpose: 'Is the memory.', how: 'Quickly searchable for weeks, cheaply for months.', inputs: 'Events', outputs: 'Answers to searches', connects: 'Rules, investigation', topic: 'digital-forensics' },
      { id: 'rules', name: 'Rules', purpose: 'Recognise patterns.', how: 'Single events, counts within a time, sequences, deviations from normal.', technical: 'Name the ATT&CK technique for each rule, and the test with which you showed that it works.', inputs: 'Events', outputs: 'Alarms', connects: 'Triage', topic: 'threat-intelligence' },
      { id: 'triage', name: 'Triage', purpose: 'Sorts within minutes.', how: 'Real? How bad? What else? What now?', inputs: 'Alarms', outputs: 'Closed, or an investigation', connects: 'Investigation, repairing rules', topic: 'security-operations', fails: 'When the queue is longer than the shift.' },
      { id: 'work', name: 'Investigation', purpose: 'Finds out how far it goes.', how: 'From one account to all devices it used, from one device to all accounts on it.', inputs: 'One confirmed sign', outputs: 'Scope, timeline, handing over', connects: 'Incident response', topic: 'incident-response' },
      { id: 'learn', name: 'Repairing rules', purpose: 'Makes tomorrow quieter.', how: 'Exceptions with a reason and an end, better combinations, new rules after each incident.', inputs: 'Findings', outputs: 'Better rules', connects: 'Rules', topic: 'security-operations' },
    ] },
  ],
  system: [
    'A watch room is a measuring system, with everything you know from sensors: noise, thresholds, drift, calibration. A rule without a test is a sensor that was never compared with a known value. And as with the smoke detector, there is no setting without errors. You choose which error you prefer, and that depends on what lies behind the door.',
    { type: 'mermaid', label: 'The decisions in triage: real or not, serious or not, and what follows from each answer.', caption: 'Every way ends in a sentence that others can read.', code: `flowchart TD
  A["Alarm"] --> B{"Did it really<br/>happen?"}
  B -- "no" --> C["Repair the source<br/>or the rule"]
  B -- "yes" --> D{"Is there a harmless<br/>reason, with proof?"}
  D -- "yes" --> E["Close with the reason.<br/>Exception with an end?"]
  D -- "no" --> F{"Can it get worse<br/>while we search?"}
  F -- "yes" --> G["Contain what can<br/>be undone, call"]
  F -- "no" --> H["Search for<br/>scope and way in"]
  G --> H` },
    'What comes after “it is real” is a subject of its own, with other people and another rhythm. The lesson on incident response goes on from there.',
  ],
  security: [
    'The watchers are a target themselves. Whoever blinds them can take their time.',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The logs, the rules, the list of exceptions. The last one describes exactly how to remain unnoticed.' },
      { name: 'Deleting traces', body: 'Noticed by gaps and by a special event when a Windows log is cleared. Limited by sending events away at once. Prevented by a store in which nobody can delete.' },
      { name: 'Drowning in noise', body: 'Many harmless alarms hide one real one. A sudden flood is therefore a sign by itself.' },
      { name: 'Too much power', body: 'The tools of the watch room can isolate every device. Their accounts need the strongest proof, and their actions a record that others read.' },
      { name: 'What remains', body: 'An intruder who does only what employees do as well. Baits, and a look at unusual amounts, are the best chance.' },
    ] },
    'Build it in this order:',
    { type: 'concepts', items: [
      { name: '1. The same time everywhere', body: 'It costs nothing and is needed for all that follows.' },
      { name: '2. Sign-ins and changes to accounts', body: 'The most valuable logs for the least volume.' },
      { name: '3. Five sure alarms', body: 'With somebody who receives them, at weekends too.' },
      { name: '4. A sheet for each alarm', body: 'What it means, where to look, what you may do alone.' },
      { name: '5. Devices and name server', body: 'What runs, and what is asked for.' },
      { name: '6. An alarm for silence', body: 'If a source sends nothing for an hour, somebody hears of it.' },
      { name: '7. Hunting', body: 'Two hours a week, with one question.' },
    ] },
    'Produce test events only on your own systems, or in the simulated watch room of this site. A test on a system that belongs to others is an attack.',
  ],
  takeaways: [
    'An event is a line, an alarm is a rule, an incident is a decision.',
    'Rare evil makes even good rules raise mostly false alarms. Join signs, and look where honest people have no business.',
    'Four questions: is it real, how bad, what else, what now?',
    'Ask by phone, contain what can be undone, write down why.',
    'A false alarm that comes three times is a fault in the rule. Repair it.',
    'Silence is no good news until you know that the source is alive.',
  ],
  check: { questions: [
    ask('bayes', 'practice', 'A rule finds all 5 bad events of a day. Among 500,000 harmless ones it errs in 1 of 10,000. About how many alarms are real?',
      wrong('Nearly all, since it finds every attack', 'The detection rate says nothing about the false alarms.'),
      right('About 1 in 11', '50 false alarms and 5 real ones make 55. 5 of 55 is one in eleven.'),
      wrong('1 in 10,000', 'That is the share of harmless events that raise an alarm, not the share of alarms that are real.')),
    ask('silence', 'choice', 'The firewall has sent no lines since Tuesday. All rules are quiet. What does this mean?',
      wrong('A calm week', 'A firewall on the internet refuses something every minute. Nothing at all is not calm.'),
      wrong('That the rules are well adjusted', 'They have had nothing to look at.'),
      right('That the source has failed, and nobody would notice an attack there', 'The absence of expected events needs an alarm of its own.')),
    ask('call', 'scenario', 'An account behaves strangely. How do you ask its owner?',
      right('By phone, on the number in the staff directory', 'If the account has been taken over, mails and chats go to the intruder. The phone number comes from a list they cannot change.'),
      wrong('By mail to the account', 'Whoever controls it reads the question and answers that all is well.'),
      wrong('Not at all, so that nobody is warned', 'Only the owner can say within a minute whether it was them. Not asking costs time.')),
    ask('metric', 'concept', 'Which number says most about how good a watch room is?',
      wrong('Alarms closed per hour', 'It rewards closing quickly. That is how the real alarm in the example was lost.'),
      wrong('Number of rules', 'A hundred untested rules are worth less than five tested ones.'),
      right('The time from the first trace to the first action', 'This is what limits the damage. Look at the worst case as well as the middle one.')),
    ponder('rule', 'practice', 'Write a rule in words for this case: “somebody makes themselves administrator”. Name the data, the logic, two harmless reasons and the first three steps.', 'Data: the events of the directory about changes to groups. Logic: an account is added to one of the groups with the highest rights, at any time, no threshold. Harmless reasons: a new colleague in the administration, for whom there must be a ticket, and an installation program that does it for a short time. First steps: who made the change and from which device, is there a ticket, call the person who made it. If there is no explanation within ten minutes, remove the membership again and lock both accounts. This happens perhaps once a month in a small company, so the alarm may ring at night as well. The test: add a test account to the group on a quiet day, and see whether somebody calls you.'),
    ponder('flood', 'scenario', 'After an update your watch room gets 900 alarms in an hour, all from one rule. What do you do, and what must not happen?', 'First take a sample of ten and look at the raw lines. If they are all of one kind, find the common point: the same program, the same version, the same field. Then set an exception that is as narrow as possible, with the exact program and signature, a reason and an end in two weeks, and never switch the rule off altogether. Next look at whatever is left outside the exception, because a real case may hide in the crowd. Tell the shift what was changed. What must not happen is closing 900 alarms with one click because “it is only the update”. If that is true, the narrow exception proves it. If not, it shows exactly the cases that do not fit.'),
  ] },
  related: [
    { label: 'The watch room', to: '/security/soc', why: 'Nine incidents with invented events, to be judged by you.' },
    { label: 'Investigate an alarm', to: '/lab/defence/siem-alert', why: 'The four questions, with five sources of logs.' },
    { label: 'Watching a network', to: '/learn/network-monitoring', why: 'Baselines, and when to wake somebody.' },
    { label: 'Sensors and accuracy', to: '/learn/sensor-accuracy', why: 'Noise and thresholds, in another trade.' },
    { label: 'Knowing how attackers work', to: '/learn/threat-intelligence', why: 'Where ideas for rules come from.' },
    { label: 'A small SIEM', to: '/security/projects/siem-investigation', why: 'Four rules in Python, with tests.' },
    { label: 'When it has happened', to: '/learn/incident-response', why: 'What follows the decision “it is real”.' },
  ],
  references: [
    cite('nist80061', 'The terms event and incident, and detection as a part of risk management.'),
    cite('cisaLog', 'Advice of several national agencies on logging and detection.'),
    cite('nistLogs', 'Collecting, protecting and keeping logs.'),
    cite('nistIds', 'False alarms, missed events and tuning.'),
    cite('sigma', 'The fields of a portable detection rule.'),
    cite('msEvent4625', 'What Windows writes down for a failed sign-in, and what is worth watching.'),
    cite('owaspLogging', 'What applications should log, and what never belongs into a log.'),
  ],
} satisfies Lesson
