import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'testing-hardware-security',
  intro: {
    what: 'A security assessment of a device is an orderly examination with a beginning and an end. Permission, scope and a plan come first. Then you look, compare, try out what is allowed, and write down what you found so that somebody can repair it.',
    why: 'Whoever only “pokes around a bit” finds something or nothing, and cannot say afterwards what was examined. Nobody can build on that. A plan makes a small examination more useful than a long one without.',
    problem: 'Beginners look for the spectacular hole. Buyers and makers need something else: a list of what was checked, what was good, what was not, how bad it is, and what to do first.',
    where: 'Before a product is sold, before a hospital buys a hundred of them, after a repair by strangers, and on your own desk with a device that you built.',
    engineer: 'The report is the product, and the examination only the way to it. If the person who reads it can repair the first fault on the same day, you have done good work.',
  },
  simple: [
    { type: 'statement', text: 'Before a car is approved for the road, somebody walks round it with a list. Lights, brakes, tyres, steering. They do not race it against a wall.' },
    'An assessment of a device works like this inspection. There is a list, and it is worked through calmly. Some points are only looked at. Some are measured. And at the end stands a sheet of paper with ticks, crosses and one sentence for each cross.',
    'Three things distinguish a good inspection from a curious evening.',
    { type: 'concepts', items: [
      { name: 'It is allowed', body: 'The device is yours, or its owner has written down that you may do it. The same goes for the server behind it. That usually belongs to somebody else.' },
      { name: 'It has an edge', body: 'You decide beforehand what belongs to it and what does not. “The controller and its firmware, not the app, not the cloud.”' },
      { name: 'It can hurt nobody', body: 'The device lies on a bench of its own, in a network of its own, with no water, no mains voltage and no strangers at the other end.' },
    ] },
    'Then you begin with the easiest thing: **asking**. What do the documents say? What does the maker promise? Then **looking**: which connectors, which chips, which labels? Then **listening**: what does it say when it starts, with whom does it talk? Only at the end do you **try**: does it accept an old version, does it lock after ten wrong codes?',
    'Many are surprised how much comes out before the first attempt. In most devices, the most important findings are visible in the documents: no date for updates, one password for all, an open service. No hole has to be drilled for that.',
    'And finally you write. For each finding, one paragraph: what is it, how do I know, why does it matter, what would help? Without exaggeration, and with what was **good**. A maker who only reads reproaches stops reading.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Scope', body: 'What is examined, and expressly what is not.' },
      { name: 'Rules of engagement', body: 'The written agreement: who, what, when, by which means, whom to call if something goes wrong.' },
      { name: 'Finding', body: 'A statement with evidence: this is so, here is how I know it, and this follows from it.' },
      { name: 'Evidence', body: 'Photo, recording, output, page of a document. With date and version, so that others can check it.' },
      { name: 'Severity', body: 'How bad a flaw is by itself. A common scale is CVSS, from 0 to 10.', term: 'cvss' },
      { name: 'Risk', body: 'Severity together with likelihood and value, in this particular place.', term: 'risk' },
      { name: 'Retest', body: 'Examining again after the repair, only the findings, with the same steps.' },
      { name: 'Coordinated disclosure', body: 'Telling the maker first, giving time for a repair, and informing others afterwards.' },
      { name: 'Residual uncertainty', body: 'What was not examined. It belongs in the report as well.' },
    ] },
    'Severity and risk are easily confused. A flaw that somebody can only use with the device in hand is less severe than one that works over the internet. But if the device hangs on a fence beside a road, everybody has it in hand. The scale knows the flaw, and only you know the fence.',
    'For setting an order, a simple product is enough: how likely, from 1 to 5, times how harmful, from 1 to 5. The numbers are opinions. Their use is that people can argue about them.',
  ],
  inside: [
    'A small assessment from start to finish. The device is an invented flood sensor for cellars, which a housing cooperative wants to buy 300 times. The seller has agreed in writing and supplied two units and the firmware file.',
    { type: 'walk', title: 'Five days with a flood sensor', diagram: {
      label: 'Agreement and documents, a bench with the device, a test network of its own with a recording computer, a stand-in server, a notebook and the report.',
      nodes: { paper: ['Agreement and scope', 0, 0, 'logic'], docs: ['Documents', 1, 0, 'code'], device: ['Flood sensor', 1, 1, 'machines'], bench: ['Bench with limit', 0, 1, 'matter'], net: ['Test network', 2, 1, 'connection'], fake: ['Stand-in server', 3, 1, 'code'], notes: ['Notebook', 2, 0, 'logic'], report: ['Report', 3, 0, 'code'] },
      links: ['paper>docs', 'docs>device', 'bench>device: supply', 'device<>net', 'net<>fake', 'device>notes: evidence', 'net>notes', 'notes>report'],
      frames: [{ name: 'Isolated from everything else', from: [0, 1], to: [3, 1] }],
    }, steps: [
      { title: 'Day 1, morning: the paper', body: 'What may be done, with which units, until when? Who is called if something is found that cannot wait?', technical: 'Excluded: the real cloud of the maker, denial of service, and any attempt to get round protections of the chip. One unit may be opened, the other stays intact for comparison.', at: ['paper'] },
      { title: 'Day 1, afternoon: the model', body: 'Five things are worth protecting. The most important: that the alarm arrives.', technical: 'Assets, borders, entry points and the ten most likely threats. They decide the order of the tests, because five days are not enough for everything.', at: ['docs', 'paper'] },
      { title: 'Day 2: reading and looking', body: 'The manual names no date for updates. Inside: a known microcontroller, a radio, four pads.', technical: 'Inventory of parts and interfaces with the method from the lesson on reading hardware. For each chip: known flaws, available protections, and which of them the datasheet says must be switched on.', at: ['docs', 'device', 'notes'] },
      { title: 'Day 3: listening', body: 'In its own network, the sensor speaks with one address, encrypted. At each start it asks a name server for two names.', technical: 'Record in a network that has no way out. The stand-in server plays the other end. It turns out that the sensor also accepts a certificate for another name. That is a finding of weight.', at: ['device', 'net', 'fake', 'notes'] },
      { title: 'Day 4: trying what is allowed', body: 'An older firmware version, properly signed: it is accepted. A file with one changed byte: it is refused. Good and bad, side by side.', technical: 'The supplied image is read as well: version, components, readable secrets. Each attempt has an expected result that was written down beforehand.', at: ['device', 'bench', 'notes'] },
      { title: 'Day 5: writing', body: 'Six findings, four things done well, a list of what was not examined.', technical: 'Root causes rather than single symptoms: two of the six findings come from the same missing check of names.', at: ['notes', 'report'] },
      { title: 'Eight weeks later: the retest', body: 'The seller sends a new version. The same steps, only the six findings. Five are closed, one is accepted in writing.', at: ['device', 'report'] },
    ] },
    'Nobody opened a chip, and nobody needed a laboratory. The most important finding came from a cable and a stand-in server.',
  ],
  deep: [
    ...simply(
      '**How do you build a safe bench?** Take an old router without a connection to the internet. The device and an old laptop go into it, and nothing else. For power, a supply that limits the current. On the table: a mat, good light, a phone for photos. On the wall: a note with the words “not connected to anything that matters”.',
      '**What do you check first?** Twelve questions go a long way, whatever the device is. Does each unit have its own password? Is there a date for updates? Does it accept only genuine updates? And no old ones? Is the workshop door closed? Does it say too much when it starts? Is every connection encrypted? Does it check with whom it is speaking? Does it lock after wrong attempts? Which services does it offer? What does it do when the network is gone? Can it be erased?',
      '**How do you write a finding?** So that somebody who was not there can repeat it. “The device is insecure” helps nobody. “Version 1.4 accepts the older version 1.1, although 1.2 closed a known flaw. Seen on 14 May with both units” helps. And add one sentence with what would help: “refuse versions below 1.2”.',
      '**What if you find something in a device that you simply bought?** Do not publish it straight away, and do not try it on the devices of others. Look for an address for reports on the maker’s website. Describe it calmly, offer a period for the repair, and ask for an answer. If none comes, there are public bodies that mediate. It is a good feeling to have made a hundred thousand devices safer with one polite mail.',
      { type: 'expand', title: 'What if I find nothing?', text: 'Then you write what you checked and how, and that it was in order. This is a real result. A reader learns that updates are checked, that passwords are unique, and that the port is locked. They also learn what you did not look at. “No findings” without a list of checks, on the other hand, says nothing at all.' },
    ),
    ...technically(
      '**Phases.** NIST SP 800-115 divides technical assessments into planning, execution and what follows, and distinguishes review, identification of targets and validation of weaknesses. The order has a reason: review is cheap and harmless, validation costs time and can break something. It also asks for a root cause for each finding, and offers a template for the rules of engagement.',
      { type: 'code', language: 'text', title: 'Scope statement on half a page (example)', code: 'object        flood sensor FS-1, hardware rev. C, firmware 1.4, two units\nowner         Example Sensors Ltd., agreement of 4 May, signed\nquestion      may 300 of these be installed in cellars of tenants?\nin scope      board, interfaces, supplied firmware file, radio, local network\nout of scope  maker\'s cloud, app, denial of service, bypassing chip protections\nplace         isolated network without internet, one test server\ntime          11 to 15 May\nstop if       a device overheats, data of other people appear\nurgent        phone call to the named contact, not by mail\nresult        report, raw data for 90 days, then deleted', notes: [
        { line: 1, text: 'Version and revision. A result holds for exactly this and for nothing else.' },
        { line: 3, text: 'The question decides what matters. A museum would ask a different one.' },
        { line: 5, text: 'What is excluded is named, so that nobody assumes it was checked.' },
        { line: 8, text: 'Conditions for stopping are settled before anybody is excited.' },
      ] },
      '**Twelve checks with the evidence they need.** Identity: two units compared, credentials differ. Updates: a changed file refused, an older version refused, an interrupted update survived. Debug: state of each lock as documented and as observed. Console: recording of a start, searched for personal data. Services: list of open ports in the test network. Transport: certificate checked for name, date and issuer. Storage: which secrets lie where, according to design and image. Attempts: limit and waiting time. Default state: what is on after a reset. Outage: behaviour without network and without power. Erasure: what is left after a reset. Reports: address and policy of the maker.',
      '**Rating.** CVSS 4.0 describes a flaw by its properties, for example the attack vector: network, adjacent, local or physical. The result is mapped to words: up to 3.9 low, up to 6.9 medium, up to 8.9 high, from 9.0 critical. This base score rates the flaw by itself. The standard also has metrics for threat and environment, with which you adapt it to your own place. For the order of repairs, add the number of units as well.',
      { type: 'formula', tex: 'R = L \\cdot I', inputs: [
        { symbol: 'L', name: 'likelihood in this place', unit: '1 to 5', min: 1, max: 5, value: 3, step: 1 },
        { symbol: 'I', name: 'harm if it happens', unit: '1 to 5', min: 1, max: 5, value: 5, step: 1 },
      ], result: { symbol: 'R', name: 'place in the order', unit: 'of 25', of: (v) => v.L * v.I }, say: (_, r) => `${r >= 15 ? 'Before the purchase, or not at all.' : r >= 8 ? 'With the next version, with a date.' : r >= 4 ? 'Plan it, together with other work.' : 'Write it down and accept it, with a name beside it.'} The borders between these groups are an agreement and no law of nature.` },
      'Apply it to the flood sensor. The missing check of the server’s name: whoever sits in the same network could swallow the alarm. In a tenant’s cellar with a shared network, likelihood 3, harm 5, so 15: before the purchase. The old version that is still accepted: likelihood 2, since somebody must be able to deliver it, harm 4, so 8: next version. Without a rating both would stand side by side as “medium”.',
      '**A finding in seven lines.** Title. Affected version. Observation with evidence. Why it matters here. Rating with reasons. Recommendation, first the cause, then a stopgap. State after the retest. Sensitive details, such as keys that were found, do not belong in a report that travels by mail. Write that they exist, and hand them over separately.',
      '**Limits of the method.** Five days find what five days can find. Statements like “secure” are not a result. The honest sentence is: “With these methods, in this time, on this version, we found the following.”',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A buyer', body: 'Asks twelve questions before the order, and tests two units. A bad answer costs one day, a bad purchase ten years.', to: '/learn/iot-security-lifecycle' },
      { title: 'A maker', body: 'Has a stranger look at each new product, because nobody finds their own assumptions.', to: '/learn/testing-hardware' },
      { title: 'A workshop', body: 'Compares a returned device with an untouched one. Differences are looked at first.', to: '/learn/hardware-reverse-engineering' },
      { title: 'You', body: 'Take your own ESP32 project and give it to a friend with the twelve questions. What they find is worth more than praise.', to: '/security/projects/hardware-assessment' },
    ] },
    'A worked failure, invented and typical. An assessor examines a networked scale for a food market, in a hurry, without a scope.',
    { type: 'concepts', items: [
      { name: 'What happened', body: 'The scale was still connected to the network of the market. A scan with many connections at once made the old tills restart, on a Saturday morning.' },
      { name: 'What followed', body: 'An hour of standstill, an angry call, and a report that nobody wanted to read. Two real findings in it stayed open for a year.' },
      { name: 'What would have prevented it', body: 'A network of its own, a time outside opening hours, a contact, and permission from the person who is responsible for the tills. Four lines on paper.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What an assessment consists of: agreement, threat model, inventory, bench, test network, checklist, evidence, rating, report, retest.',
      nodes: { agree: ['Agreement', 0, 0, 'logic'], model: ['Threat model', 1, 0, 'logic'], inventory: ['Inventory', 2, 0, 'code'], check: ['Checklist', 2, 1, 'code'], bench: ['Bench and network', 1, 1, 'machines'], evidence: ['Evidence', 0, 1, 'matter'], rating: ['Rating', 0, 2, 'logic'], report: ['Report', 1, 2, 'code'], retest: ['Retest', 2, 2, 'machines'] },
      links: ['agree>model', 'model>inventory', 'inventory>check', 'check>bench', 'bench>evidence', 'evidence>rating', 'rating>report', 'report>retest'],
    }, components: [
      { id: 'agree', name: 'Agreement', purpose: 'Makes it work and not an offence.', how: 'Owner, object, time, means, limits, contact. Signed.', inputs: 'A question', outputs: 'Permission', connects: 'Everybody involved', topic: 'security-assessment', fails: 'A spoken “go ahead” is worth nothing if something breaks.' },
      { id: 'model', name: 'Threat model', purpose: 'Says where to look first.', how: 'Assets, borders, entry points, likely threats.', inputs: 'Documents, talks', outputs: 'An order', connects: 'Checklist', topic: 'hardware-threat-modelling' },
      { id: 'inventory', name: 'Inventory', purpose: 'Names what is there.', how: 'Chips, versions, interfaces, services.', inputs: 'Device and image', outputs: 'A list', connects: 'Public lists of flaws', topic: 'hardware-reverse-engineering' },
      { id: 'check', name: 'Checklist', purpose: 'Makes sure that nothing is forgotten.', how: 'Each line has an expected result, written before the test.', inputs: 'Standards, the model', outputs: 'Tests', connects: 'Bench', topic: 'defensive-analysis', fails: 'A list without thinking finds only what others already thought of.' },
      { id: 'bench', name: 'Bench and network', purpose: 'Keeps trouble in.', how: 'Limited supply, a network without a way out, a stand-in for the server.', inputs: 'The device', outputs: 'Behaviour', connects: 'Nothing else', topic: 'defensive-analysis' },
      { id: 'evidence', name: 'Evidence', purpose: 'Lets others check you.', how: 'Photos, recordings, files with a fingerprint, each with date and version.', inputs: 'Observations', outputs: 'Proof', connects: 'Findings', topic: 'digital-forensics' },
      { id: 'rating', name: 'Rating', purpose: 'Puts findings in order.', how: 'Severity by a public scale, then place and number of units.', inputs: 'Findings', outputs: 'An order of repairs', connects: 'Those who decide', topic: 'risk-governance', fails: 'If everything is “high”, nothing is.' },
      { id: 'report', name: 'Report', purpose: 'Brings about a repair.', how: 'One page for those who decide, details for those who repair.', inputs: 'All of the above', outputs: 'Decisions', connects: 'Owner, maker', topic: 'security-assessment' },
      { id: 'retest', name: 'Retest', purpose: 'Shows that it was repaired.', how: 'The same steps on the new version.', inputs: 'A new version', outputs: 'Closed, open or accepted', connects: 'Report', topic: 'security-assessment', fails: 'Without it, “repaired” is a claim.' },
    ] },
  ],
  system: [
    'The assessment of a device is one of several looks at a whole. The board, the firmware, the radio, the app and the server each have their own method, and each its own owner who must agree. The flood sensor was in order at the board, and weak at the border to the network. If you examine only what you know best, you find the faults that you know best.',
    { type: 'mermaid', label: 'The way of a finding: observed, repeated, rated, reported, repaired, retested, closed or accepted.', caption: 'A finding is finished only in one of the two last boxes.', code: `stateDiagram-v2
  [*] --> Observed
  Observed --> Confirmed: repeated on the second unit
  Observed --> Dropped: could not be repeated
  Confirmed --> Rated
  Rated --> Reported
  Reported --> Repaired
  Repaired --> Closed: retest passed
  Repaired --> Reported: retest failed
  Reported --> Accepted: signed by the owner of the risk` },
    'You already know the neighbours of this method: the test plan of hardware development asks “does it do what it should?”. The assessment asks “does it do something that it should not?”. Both need an expected result before the test.',
  ],
  security: [
    'Assessors are a risk themselves. They hold open devices, secrets and lists of unrepaired flaws. A small threat model for your own work:',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The report, found secrets, data of third parties, the trust of those who allowed it.' },
      { name: 'Main threats', body: 'A laptop with all reports is stolen. A test reaches a real system. A finding becomes known before the repair.' },
      { name: 'Controls, in order', body: 'Written permission. A separate network. Encrypted storage. Only necessary data, with a date for deletion. One channel for urgent matters. Two people for steps that cannot be undone.' },
      { name: 'What remains', body: 'A device that breaks although you were careful. That is why there are two units, and a sentence about it in the agreement.' },
    ] },
    ...simply('For your first assessment, take something you built yourself. You are owner, maker and assessor in one, and nobody can be harmed. Give yourself two evenings, use the twelve questions, and write one page. After that, you will read the reports of others with different eyes.'),
    ...technically('Publishing: the CERT guide on coordinated disclosure describes roles and typical difficulties, and RFC 9116 a file, `security.txt`, in which an organisation names its contact for reports. Look there first. Keep dates and copies of all messages. If a maker does not answer, a national CERT can mediate. What does not help anybody is a demonstration on devices of strangers.'),
  ],
  takeaways: [
    'Permission, scope and an isolated bench come before the first cable.',
    'Ask, look, listen, and only then try. Most findings come before the trying.',
    'Write the expected result before each test. Repeat a finding on a second unit.',
    'Severity belongs to the flaw, risk to the place. The order of repairs follows the risk.',
    'A finding needs evidence, a version, a reason and a recommendation.',
    'Say what was good and what was not examined. A finding is finished after the retest, or when somebody accepts it by name.',
  ],
  check: { questions: [
    ask('scope', 'scenario', 'You are examining a sensor for a client. In a recording you discover the address of the maker’s server. May you scan it?',
      wrong('Yes, since it belongs to the device', 'Technically perhaps. Legally it belongs to somebody else, who has not agreed.'),
      right('No, it is outside the scope unless its owner agrees in writing', 'Use a stand-in server on your bench. If the real one matters, ask the maker.'),
      wrong('Yes, if I do it slowly', 'Speed changes nothing about permission.')),
    ask('order', 'choice', 'Which step comes first in a five-day assessment?',
      wrong('Open the device', 'Without a model you do not know what you are looking for, and perhaps not even whether you may.'),
      wrong('Start an automatic scanner', 'It produces a long list, without an answer to the client’s question.'),
      right('Settle permission, scope and the question', 'They decide what is examined and what counts as a result.')),
    ask('rating', 'practice', 'Finding A: likelihood 2, harm 5. Finding B: likelihood 5, harm 3. Finding C: likelihood 1, harm 5. In which order do you repair?',
      right('B, A, C', 'The products are 15, 10 and 5. But read the reasons as well: with a harm of 5, one asks whether the likelihood is really known.'),
      wrong('A, C, B', 'That is the order by harm alone.'),
      wrong('C, A, B', 'C is the least likely. It may be accepted or planned.')),
    ask('claim', 'concept', 'Which sentence belongs in an honest report?',
      wrong('“The device is secure.”', 'No examination can show that. It can only fail to find something.'),
      right('“On version 1.4, with the listed checks, in five days, we found six weaknesses.”', 'Version, method and time make the result usable, and show its limits.'),
      wrong('“The device can be hacked by anyone.”', 'It names no condition and no evidence, and helps nobody to repair it.')),
    ponder('finding', 'practice', 'Write a finding in seven lines: a smart plug prints the name of the Wi-Fi network and its password on a console at each start.', 'Title: Wi-Fi password in the messages at start. Affected: plug SP-2, firmware 2.0, both units. Observation: the recording of the console from 14 May shows name and password in line 31, see file 3. Why it matters: whoever holds a used or discarded plug learns how to get into the previous owner’s network. Rating: medium, needs the device in hand, but plugs are often passed on. Recommendation: remove this message, switch off the console in products, erase the settings at a reset. As a stopgap: tell owners to change the password after passing one on. State: open. The password itself is not in the report.'),
    ponder('maker', 'scenario', 'You find a serious flaw in a device that you bought for yourself. Describe your next three weeks.', 'On the first day I write down exactly what I saw, on which version, and repeat it with my own device only. I look for a contact for reports: a security page, a security.txt, otherwise customer service. I send a short, polite report without a public link, say how I can be reached, and propose a period for the repair. After a few days I ask whether it arrived. If I get an answer, we agree on a date and I test the repaired version. If none comes after two or three weeks, I turn to a national CERT, which can mediate. In the meantime I protect my own device, for example by taking it off the network, and I tell nobody details that would endanger other owners.'),
  ] },
  related: [
    { label: 'A framework for examining hardware', to: '/security/projects/hardware-assessment', why: 'Build your own plan with twelve checks and a scale.' },
    { label: 'Eleven steps in order', to: '/lab/defence/assessment-steps', why: 'The same order for a whole company, with a trap or two.' },
    { label: 'Threat model workspace', to: '/security/threat-model', why: 'The model that decides where to look.' },
    { label: 'Testing hardware', to: '/learn/testing-hardware', why: 'Does it do what it should? The other half.' },
    { label: 'Reading a board', to: '/learn/hardware-reverse-engineering', why: 'How the inventory of day two comes about.' },
    { label: 'Kinds of assessment', to: '/security/tables#assessment-kinds', why: 'What is special about web, network or mobile.' },
  ],
  references: [
    cite('nist800115', 'Phases of a technical assessment, rules of engagement with a template, root causes and reporting.'),
    cite('cvss4', 'Properties of a flaw, the attack vector, and the words for ranges of numbers.'),
    cite('etsi303645', 'What a consumer device has to fulfil, usable as a checklist.'),
    cite('owaspFstm', 'Nine stages for examining firmware.'),
    cite('cvdGuide', 'Roles and steps in reporting and publishing a flaw.'),
    cite('rfcSecurityTxt', 'A file in which an organisation names its contact for reports.'),
  ],
} satisfies Lesson
