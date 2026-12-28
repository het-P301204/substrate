import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'network-monitoring',
  intro: {
    what: 'Monitoring means measuring a network all the time: how full its lines are, how long answers take, what gets lost and what the devices report. The numbers are stored, compared with normal days, and turned into an alarm only when somebody has to act.',
    why: 'You can recognise a fault only if you know what the network looks like without one. And a report from a user is the most expensive way of hearing about it.',
    problem: 'Measuring is easy, and there is soon too much of it. A screen full of charts that nobody reads is no use, and an alarm that rings every night is switched off after a week. The skill lies in choosing.',
    where: 'At internet providers and in data centres, in companies and schools, and in small form on your own router, which shows how much each device uses.',
    engineer: 'The same questions come back in every system you will run: what do I measure, what is normal, and who is woken up for what?',
  },
  simple: [
    { type: 'statement', text: 'A nurse measures your temperature even when you feel well, so that tomorrow’s value has something to be compared with.' },
    'A temperature of 37.8 degrees is nothing special after a run, and a warning in the morning in bed. The number alone says little. What counts is how it differs from **your** normal value at **this** time of day.',
    'It is the same in a network. A line that is 80% full at two in the morning is no cause for alarm if the backup runs then. The same 80% on a quiet Sunday afternoon deserves a look. So the first step is always to measure for a few weeks while nothing is wrong. The result is called the **baseline**.',
    'Three kinds of news come from the devices. **Counters** say how much: how many bytes went through this port. **Reports of conversations** say who: which device spoke to which other one, and how long. **Messages** say what happened: a cable was pulled, a password was wrong. For rare cases there is a fourth: a **recording** of the packets themselves.',
    'Then somebody has to decide when to ring the bell. A good alarm fulfils one condition: whoever is woken by it can and must do something at once. Everything else belongs in a list for the morning.',
    'And one thing before you begin: whoever watches a network sees traces of people. So measure what you need for running it, tell people that you do, and delete old records.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Metric', body: 'A number that is measured again and again, with a time and a name.' },
      { name: 'Baseline', body: 'What is normal, for this hour and this day of the week.', term: 'baseline' },
      { name: 'SNMP', body: 'A protocol for reading counters from switches, routers and printers. A manager asks, an agent in the device answers.', term: 'snmp' },
      { name: 'Flow record', body: 'One line about one conversation: from, to, ports, bytes, start and end. No content.' },
      { name: 'Syslog', body: 'Short messages about events, sent from many devices to one place.' },
      { name: 'Packet capture', body: 'A recording of the packets that pass one interface.', term: 'packet-capture' },
      { name: 'Alert', body: 'A message to a person. It should name what suffers, and not merely which value is high.' },
      { name: 'SIEM', body: 'Security information and event management: a system that collects logs from everywhere and looks for connections between them.' },
    ] },
    'If you can measure only four things about a service, take those that Google’s engineers call the **golden signals**: how long answers take, how much is asked, how many answers are errors, and how full the narrowest part is. For a line, that becomes: delay, throughput, errors and lost packets, and use of the capacity.',
    '**Two points of view** complete each other. From inside, a device tells you how it is. From outside, a small program does what a user would do: look up a name, open a page, measure the time. Only the second one notices when every device feels well and still nothing works.',
  ],
  inside: [
    'A small company with one switch, one router and one server. Follow a number from a cable into a chart, and to a telephone.',
    { type: 'walk', title: 'From a counter to an alarm', diagram: {
      label: 'Switch, router and server send counters, flows and messages to collectors. A store feeds charts and alarm rules, and a test from outside checks the service.',
      nodes: { sw: ['Switch', 0, 0, 'connection'], router: ['Router', 1, 0, 'connection'], server: ['Server', 2, 0, 'machines'], probe: ['Test from outside', 3, 0, 'code'], poll: ['Poller', 0, 1, 'code'], flows: ['Flow collector', 1, 1, 'code'], logs: ['Log collector', 2, 1, 'code'], store: ['Store with times', 1, 2, 'logic'], rules: ['Alarm rules', 2, 2, 'code'], chart: ['Charts', 0, 2, 'machines'], person: ['Person on duty', 3, 2, 'machines'] },
      links: ['sw>poll: counters', 'router>flows: flows', 'server>logs: messages', 'poll>store', 'flows>store', 'logs>rules', 'store>rules', 'store>chart', 'probe>person', 'rules>person'],
    }, steps: [
      { title: 'A counter in the switch', body: 'Each port has a counter for all bytes that ever came in. It only goes up. The switch does not know what “per second” means.', technical: 'In SNMP the 64-bit counter is called `ifHCInOctets`. Older 32-bit counters run over after 34 seconds on a full link of 1 Gbit/s.', at: ['sw'] },
      { title: 'Asked every minute', body: 'The poller asks for the value once a minute and subtracts the last one. The difference divided by the time is the throughput.', technical: 'SNMP uses UDP port 161. Many devices can also send their values by themselves, which is called streaming telemetry. Prometheus fetches values over HTTP.', at: ['poll', 'sw'] },
      { title: 'Who was it?', body: 'The line is full. The counter cannot say by whom. The router’s flow records can: one computer has been sending to one address for an hour.', technical: 'NetFlow and IPFIX count each conversation and send the record when it ends or after a time limit. sFlow takes one packet out of, say, every thousand and estimates.', at: ['router', 'flows'] },
      { title: 'What happened before?', body: 'The server had reported at 13:58 that a backup was started. The switch reported nothing.', technical: 'Such a comparison works only if all clocks agree. NTP on every device comes first.', at: ['server', 'logs'] },
      { title: 'Kept with its time', body: 'All values go into a store. Fine values are kept for some weeks and averages for years.', at: ['poll', 'flows', 'store'] },
      { title: 'Rule or no rule?', body: 'The line has been over 90% for ten minutes, and the answer time of the shop has tripled. The rule fires. If only the first were true, it would write a note and let everyone sleep.', at: ['store', 'rules', 'person'] },
      { title: 'And if the monitoring itself is down?', body: 'A test from another place opens the page once a minute. It does not depend on anything in the building, and it is the only one that rings if the whole building is dark.', at: ['probe', 'person'] },
    ] },
    { type: 'code', language: 'text', title: 'One syslog message, taken apart', code: '<165>1 2026-12-25T13:58:03.118Z sw-hall.example.net link 4711 LINKDOWN - port 14 lost carrier\n\n<165>                      20 × 8 + 5: local use 4, notice\n1                          version of the format\n2026-12-25T13:58:03.118Z   time, in UTC\nsw-hall.example.net        who says it\nlink 4711 LINKDOWN         program, number, kind of message\n-                          no structured data\nport 14 lost carrier       the text for people', notes: [
      { line: 1, text: 'An invented message in the form of RFC 5424.' },
      { line: 3, text: 'Eight levels of severity, from 0 “system is unusable” to 7 “debug”. The number in front is the facility times eight plus the severity.' },
      { line: 5, text: 'The Z means UTC. If every device writes its own local time, the order of events is lost.' },
      { line: 6, text: 'Over plain UDP anybody could claim this name, and a lost message is not noticed. TLS on port 6514 helps against both.' },
    ] },
  ],
  deep: [
    ...simply(
      '**Why averages mislead.** Ten people open a page. Nine wait 0.1 seconds, one waits 5 seconds. The average is 0.59 seconds, a time that nobody experienced. It is better to say: “nine of ten waited no more than 0.1 seconds, and the slowest needed 5.” So engineers use **percentiles**. The 95th percentile is the value that 95 of 100 measurements do not exceed.',
      '**Why a short peak disappears.** If you measure every five minutes, you see averages over five minutes. A line can be full for ten seconds, in which calls break up, and the chart shows a harmless 20%. If people complain and the charts say that all is well, then measure more often at this one place for a while.',
      '**What makes a good alarm?** Try to finish the sentence: “It is three in the morning, and somebody must get up, because…” If you find an end such as “customers cannot pay”, then it is a good alarm. If the end is “the processor is at 91%”, then write it into the morning list.',
      '**A map helps more than a hundred charts.** Which device is joined to which, by which port? Switches can tell this themselves, because they introduce themselves to their neighbours. A program that reads these introductions draws the map, and it is right even when the drawing on the wall is from last year.',
    ),
    ...technically(
      '**From two readings to a load.** The use of a link follows from two values of its byte counter:',
      { type: 'formula', tex: 'U = \\frac{8\\,(c_2 - c_1)}{T\\,r}', inputs: [
        { symbol: 'd', name: 'difference of the byte counter, c₂ − c₁', unit: 'bytes', min: 1e6, max: 6e10, value: 5.4e9, log: true },
        { symbol: 'T', name: 'time between the readings', unit: 's', min: 10, max: 300, value: 60, step: 10 },
        { symbol: 'r', name: 'speed of the link', unit: 'bit/s', min: 1e8, max: 1e10, value: 1e9, log: true },
      ], result: { symbol: 'U', name: 'average use of the link', unit: '%', of: (v) => (100 * 8 * v.d) / (v.T * v.r) }, say: (v, u) => (u > 100 ? 'More than the link can carry. One of the three numbers is wrong, or the counter was reset in between.' : `${u.toFixed(0)}% on average over ${v.T} seconds. ${u > 70 ? 'In between there were probably moments when it was full.' : 'Short peaks may still have been much higher.'}`) },
      'Two traps: after a restart the counter begins at zero, and the difference becomes negative. And a 32-bit counter runs over. Good programs recognise both and leave a gap in the chart and do not draw a nonsensical peak.',
      '**A baseline as a small program.** For each hour of the week, keep the median of the past weeks and a measure of how much it varies. A value is unusual if it lies far outside. The median is used because one bad day should not change what counts as normal:',
      { type: 'code', language: 'python', title: 'Is this value unusual for this hour?', code: 'from statistics import median\n\ndef unusual(history, now, factor=4, least=5):\n    normal = median(history)\n    spread = median(abs(x - normal) for x in history)\n    return abs(now - normal) > max(factor * spread, least)\n\nmondays_9h = [41, 44, 39, 42, 97, 43]      # percent, six weeks\nprint(unusual(mondays_9h, 47))   # False\nprint(unusual(mondays_9h, 78))   # True\nprint(unusual(mondays_9h, 12))   # True', notes: [
        { line: 4, text: 'The 97 of the fifth week, a disturbance, hardly changes the median. An average would have moved to 51.' },
        { line: 5, text: 'The median distance from the median. It says how much this hour usually varies.' },
        { line: 6, text: 'The least width keeps very calm hours from ringing at the smallest change.' },
        { line: 11, text: 'Too little is unusual as well. Perhaps the shop cannot be reached, and nobody has said so.' },
      ] },
      '**SNMP in short.** Every value has a number in a tree, its object identifier. A table called MIB gives names to the numbers. Versions 1 and 2c send a “community” as plain text, which is a password that anyone on the way can read. Version 3 brings users, checks and encryption, at the level `authPriv`. Allow reading only, and only from the address of the poller.',
      '**Flows, whole or sampled.** A record is built around seven or so fields: both addresses, both ports, protocol, type of service and input interface. IPFIX is the common standard that grew out of NetFlow version 9. sFlow counts at random: from every N packets one is taken, and its size times N is the estimate. That is accurate for large flows and says little about small ones.',
      '**Recording packets** is the last resort. On a switch you need a mirror port, or you only see your own traffic. `tcpdump -n -c 100 port 53` on your own computer shows a hundred packets to and from name servers. Keep recordings short, limit them with a filter, and treat them as confidential.',
      '**Mapping.** With LLDP, the standard IEEE 802.1AB, neighbours tell each other name and port, about every half minute. From these entries, the address tables of switches and the ARP tables of routers a program draws layer 2 and layer 3.',
      '**Observability** is the wider word from the world of services. It joins metrics, logs and traces, so that one can go from a peak in a chart to a single slow request, and from there to the line in the log.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Your own router', body: 'Most show which device used how much today. An unknown device at the top of the list is worth a question.', to: '/how-things-work/wifi-router' },
      { title: 'A provider', body: 'Looks at the 95th percentile of its links month by month, and orders a second line before the first is full.' },
      { title: 'A school', body: 'Every Monday at eight the Wi-Fi collapses. The chart shows why: eight hundred devices ask for an address within three minutes.' },
      { title: 'A server, seen from inside', body: 'Processor, memory and drives belong to the same picture. Often the network is blamed and a drive is guilty.', to: '/learn/performance-engineering' },
    ] },
    { type: 'note', title: 'A worked fault: slow every day at two', text: 'The file server is slow each day from two until about half past. The chart of the server shows nothing special. The chart of the switch port to the storage room does: from 35% to 98% at 14:00 sharp. The baseline of the last two months shows no such step before 3 December. So something changed on that day. The flow records name the pair: a new camera recorder copies its files to the storage, over the same port. Nobody had done anything wrong, and nobody had talked to anyone. They move the copying to three in the morning. The next day the line stays at 36%. Lesson: “since when?” is often a better question than “why?”, and only somebody who has measured can answer it.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Sources of measurements on the left, collection in the middle, and use on the right.',
      nodes: { counters: ['Counters', 0, 0, 'matter'], flows: ['Flow records', 0, 1, 'connection'], events: ['Messages', 0, 2, 'code'], capture: ['Packet capture', 0, 3, 'connection'], store: ['Time series store', 1, 0, 'logic'], search: ['Log store', 1, 2, 'logic'], base: ['Baseline', 2, 0, 'code'], alert: ['Alarm rules', 2, 1, 'code'], siem: ['SIEM', 2, 2, 'code'], map: ['Network map', 1, 1, 'connection'] },
      links: ['counters>store', 'flows>map', 'events>search', 'store>base', 'base>alert', 'search>siem', 'siem>alert', 'capture>events'],
    }, components: [
      { id: 'counters', name: 'Counters', purpose: 'Say how much.', how: 'Bytes, packets, errors and dropped packets for each port, read by SNMP or sent by the device.', inputs: 'Traffic', outputs: 'Numbers', connects: 'Store', common: 'The cheapest source and the first one to set up', topic: 'network-operations' },
      { id: 'flows', name: 'Flow records', purpose: 'Say who with whom.', how: 'One record for each conversation, or an estimate from samples.', inputs: 'Packets at a router', outputs: 'Records', connects: 'Collector', common: 'NetFlow, IPFIX, sFlow', topic: 'network-operations' },
      { id: 'events', name: 'Messages', purpose: 'Say what happened.', how: 'Syslog from network devices, journals from servers, all to one place.', inputs: 'Events', outputs: 'Lines with times', connects: 'Log store', topic: 'network-operations' },
      { id: 'capture', name: 'Packet capture', purpose: 'Shows exactly what was sent.', how: 'With tcpdump or Wireshark, with a filter and for a short time.', technical: 'Encrypted content stays encrypted. Addresses, sizes and times are visible all the same.', inputs: 'One interface', outputs: 'A file', connects: 'You', topic: 'network-operations' },
      { id: 'store', name: 'Time series store', purpose: 'Keeps numbers with their times.', how: 'Each series has a name and labels, such as device and port. Old values are thinned out.', inputs: 'Numbers', outputs: 'Charts, comparisons', connects: 'Counters, baseline', topic: 'network-operations' },
      { id: 'search', name: 'Log store', purpose: 'Makes messages searchable.', how: 'Indexes the lines of all devices, keeps them for a fixed time and then deletes them.', inputs: 'Messages', outputs: 'Hits', connects: 'SIEM', topic: 'network-operations' },
      { id: 'base', name: 'Baseline', purpose: 'Knows what is normal.', how: 'By hour and day of the week, learned from weeks without trouble.', inputs: 'Older values', outputs: 'Expected range', connects: 'Alarm rules', topic: 'network-operations' },
      { id: 'alert', name: 'Alarm rules', purpose: 'Decide who hears about it.', how: 'A symptom that lasts for some minutes calls a person. Everything else becomes a ticket.', inputs: 'Values, findings', outputs: 'A call or a note', connects: 'People', fails: 'Too many alarms teach people to ignore them.', topic: 'network-operations' },
      { id: 'siem', name: 'SIEM', purpose: 'Finds patterns across many logs.', how: 'For example ten wrong passwords on one server and then a right one on the next.', technical: 'NIST SP 800-92 describes log management and points out how much depends on clocks that agree.', inputs: 'Logs from everywhere', outputs: 'Suspicions', connects: 'Log store, alarm', topic: 'network-defence' },
      { id: 'map', name: 'Network map', purpose: 'Shows what is joined to what.', how: 'Drawn from the neighbour tables of the devices.', inputs: 'LLDP, address tables', outputs: 'A drawing', connects: 'Everybody who looks for a fault', topic: 'network-architecture' },
    ] },
  ],
  system: [
    'Monitoring is a control loop with a person in it: measure, compare with normal, act, and measure again whether it helped.',
    { type: 'mermaid', label: 'A sequence: a poller reads a counter twice, stores the rate, a rule compares it with the baseline and with the user’s experience, then calls a person.', caption: 'Two conditions before somebody is woken: unusual, and felt by users.', code: `sequenceDiagram
  participant S as Switch
  participant P as Poller
  participant R as Rules
  participant H as Person
  P->>S: counter of port 14?
  S-->>P: 81,204,000,000
  Note over P: one minute later
  P->>S: counter of port 14?
  S-->>P: 86,604,000,000
  P->>R: 72% used
  R->>R: normal at this hour: 40%
  R->>R: do pages also load slowly?
  R-->>H: yes, both, for ten minutes` },
    'What you have learned about a fault belongs back into the system: a new rule if nobody noticed, one rule fewer if it rang for nothing.',
    { type: 'note', title: 'What this lesson does not cover', text: 'How to find a fault once the bell has rung is the subject of the next lesson. How a service made of many programs is observed is mentioned in the lesson on distributed systems.' },
  ],
  security: [
    'Monitoring helps to notice intruders, and it is itself worth attacking.',
    { type: 'concepts', items: [
      { name: 'Know the normal, find the strange', body: 'A printer that talks to a foreign address at night, or a computer that suddenly reaches two hundred others, stands out only against a baseline.' },
      { name: 'The watcher’s keys', body: 'The poller can read every device. Give it reading rights only, its own network, and SNMP version 3.' },
      { name: 'Logs out of reach', body: 'Send them to another machine at once. An intruder deletes traces on the machine that they hold.' },
      { name: 'Privacy', body: 'Flow records show who spoke with whom. Limit the time of storage and the number of readers, and tell people. In many countries the law demands it.' },
      { name: 'Recording needs permission', body: 'Capture packets only on your own devices, or where you were asked in writing to do so.' },
    ] },
  ],
  takeaways: [
    'Measure while all is well. Without a baseline no number is high or low.',
    'Counters say how much, flows say who, messages say what happened.',
    'Percentiles tell more than averages, and short peaks hide in long intervals.',
    'An alarm is for a person who must act now. The rest can wait until morning.',
    'One test must come from outside, and all clocks must agree.',
  ],
  check: { questions: [
    ask('source', 'choice', 'A line has been full since ten o’clock. Which source tells you who uses it?',
      wrong('The byte counter of the port', 'It knows only the sum.'),
      right('The flow records of the router', 'Each record names both ends and the number of bytes.'),
      wrong('Syslog', 'It reports events, and a full line is usually not one.')),
    ask('avg', 'concept', 'The average answer time is 120 ms, and yet users complain. What should you look at?',
      wrong('Nothing. 120 ms is good', 'The average can hide that every twentieth request takes seconds.'),
      wrong('The highest value ever measured', 'One outlier in a month says little about today.'),
      right('The 95th and 99th percentiles', 'They show what the slowest five and the slowest one in a hundred experience.')),
    ask('page', 'scenario', 'Which of these should wake somebody at night?',
      right('Customers have been unable to pay for five minutes', 'It is felt outside, and somebody must act now.'),
      wrong('One of eight uplinks has failed, and the others carry the load', 'It must be repaired, but in the morning.'),
      wrong('The processor of a router is at 85%', 'It is a cause that may or may not lead to something. Note it down.')),
    ask('wrap', 'scenario', 'After a restart of a switch, the chart shows a peak of more than two billion gigabits a second on a port of 1 gigabit. Why?',
      wrong('The switch sent out all stored packets at once', 'No port can be faster than its line.'),
      right('The counter began again at zero, and the program treated the negative difference as an overrun', 'A good poller compares with the time since the start and leaves a gap.'),
      wrong('Somebody attacked the switch', 'Physics excludes this value. Look for a mistake in the calculation first.')),
    ponder('three', 'practice', 'You run a network with one router, one switch and a web server for a club. Which five things do you measure, and which one may wake you?', 'Use of the internet line and errors on its port, read from the router every minute. Use and errors of the switch ports. Answer time and error share of the web page, tested from outside. Free space on the server’s drive. And the log messages of router and server in one place. Only the test from outside may wake you, and only if it fails three times in a row, because it stands for what members experience. The others write into a list that you read once a week, with one exception: a drive that will be full within a few days, by its trend, sends a mail.'),
    ponder('privacy', 'concept', 'Flow records contain no content. Why should they be protected all the same?', 'They show who spoke with whom, when, how long and how much. From that one can read off when somebody comes to work, which clinic, newspaper or union they contact and with whom they work together. That is personal, even without a single word of content. So collect only what is needed to run the network, keep it for days or weeks and not for years, let few people read it, record who did, and tell the users openly.'),
  ] },
  related: [
    { label: 'Finding the fault', to: '/learn/network-troubleshooting', why: 'What to do once you know that something is wrong.' },
    { label: 'Watch a network', to: '/networks/projects/monitoring-dashboard', why: 'Write a small program that learns what is normal.' },
    { label: 'Network tools, one by one', to: '/networks/tools', why: 'What each command asks, and how to read the answer.' },
    { label: 'Performance engineering', to: '/learn/performance-engineering', why: 'The same method inside one computer.' },
    { label: 'Sensor accuracy', to: '/learn/sensor-accuracy', why: 'Why every measurement has a spread.' },
    { label: 'Loss, delay and a full buffer', to: '/lab/internet/loss-and-latency', why: 'See which number changes for which cause.' },
  ],
  references: [
    cite('googleSre', 'The four golden signals, symptoms and causes, and when to wake a person.'),
    cite('snmp', 'The structure of SNMP and its security levels.'),
    cite('ipfix', 'What a flow and a flow record are.'),
    cite('sflow', 'Estimating traffic from random samples.'),
    cite('syslog', 'The form of a message, facility and severity.'),
    cite('nistLogs', 'Collecting logs, matching clocks, and what a SIEM does.'),
    cite('prometheus', 'Time series with labels, fetched over HTTP.'),
  ],
} satisfies Lesson
