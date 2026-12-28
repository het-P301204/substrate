import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'firewalls-and-segmentation',
  intro: {
    what: 'A [[firewall]] decides which packets may pass from one network to another. [[segmentation|Segmentation]] decides that there is more than one network in the first place. One is the door, the other the walls.',
    why: 'Something will go wrong one day: a clicked link, an old camera, a stolen laptop. What matters then is how far the trouble can walk.',
    problem: 'Many networks have a strong wall outside and nothing inside. Whoever gets past the wall reaches everything. And the wall itself gets more holes each year, because each exception had a good reason at the time.',
    where: 'In home routers, in front of offices and servers, between the parts of a cloud application, and inside every computer.',
    engineer: 'Writing rules is easy, and writing few and right ones is an art. You need to know what a firewall can see, what it remembers, and what it cannot know.',
  },
  simple: [
    { type: 'statement', text: 'A ship does not sink because of one hole. It sinks if the water can run through the whole ship.' },
    'That is why ships have bulkheads: walls with doors that can be shut. If one chamber fills up, the others stay dry. Dividing a network works in the same way. Visitors in one part, office computers in another, cameras in a third, servers in a fourth. Between them are doors, and at each door stands somebody who knows the rules.',
    'This doorkeeper is the firewall. It has a list and reads it from top to bottom. “People from the office may go to the web server.” “The cameras may go only to their recorder.” And at the end stands the most important line: “**Nobody else, nowhere.**” What is not on the list does not pass.',
    'A good doorkeeper also has a memory. If somebody from inside has gone out to fetch something, they are let in again when they come back with it. A stranger who says “I am an answer” is not on the note, and stays outside. Such a firewall is called [[stateful]].',
    'What can the doorkeeper not do? They see who comes and to which door they want. They do not see what is in the closed envelope. And if you ask a guest in yourself, they stand aside.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Rule', body: 'From where, to where, which protocol and port, and what then: let through or drop.' },
      { name: 'Default deny', body: 'The last rule forbids everything that no rule has allowed.' },
      { name: 'Stateless filter', body: 'Looks at each packet alone. Fast and simple, but it has to believe a packet that claims to be an answer.' },
      { name: 'Stateful firewall', body: 'Keeps a list of conversations and recognises what belongs to them.', term: 'stateful' },
      { name: 'Next-generation firewall', body: 'Also looks at the application, the user and the content, as far as it can read it.' },
      { name: 'Web application firewall', body: 'Understands HTTP and stands in front of websites.' },
      { name: 'Zone', body: 'A part of the network with devices that need the same trust.' },
      { name: 'DMZ', body: 'A zone between outside and inside, for servers that strangers may reach.', term: 'dmz' },
      { name: 'Drop or reject', body: 'Drop: say nothing, the sender waits. Reject: say no, the sender knows at once.' },
    ] },
    { type: 'table', id: 'firewall-kinds' },
  ],
  inside: [
    'A small company has three zones. A web server in the DMZ may be reached by everybody. Behind it are the office and the database. Follow three packets.',
    { type: 'walk', title: 'Three packets at the same door', diagram: {
      label: 'Internet, a firewall in the middle, a DMZ with a web server, an office network and a zone for the database.',
      nodes: { net: ['Internet', 0, 0, 'connection'], fw: ['Firewall', 1, 0, 'logic'], rules: ['Rules', 2, 0, 'logic'], state: ['Known conversations', 3, 0, 'logic'], web: ['Web server, DMZ', 0, 1, 'code'], office: ['Office', 1, 1, 'machines'], db: ['Database zone', 2, 1, 'logic'] },
      links: ['net<>fw', 'fw<>rules', 'rules<>state', 'fw<>web', 'fw<>office', 'fw<>db'],
    }, steps: [
      { title: 'A visitor to the website', body: 'The packet comes from the internet and wants port 443 of the web server. The second rule allows it. The firewall notes the conversation and lets it pass.', technical: 'A TCP packet with SYN. State “new”. The rule matches zone, address, protocol and port. An entry with both addresses and ports is created.', at: ['net', 'fw', 'rules', 'state', 'web'] },
      { title: 'The answer goes back', body: 'It needs no rule of its own. It belongs to a conversation that is on the list.', technical: 'State “established”. This lookup is much cheaper than walking through the rules, so nearly all packets take this path.', at: ['web', 'fw', 'state', 'net'] },
      { title: 'The web server asks the database', body: 'One line allows exactly this: from the web server, to the database, on one port. Nothing else from the DMZ may go inside.', technical: 'For example TCP 5432 to a single address. The database itself may open no connection to the DMZ or to the internet.', at: ['web', 'fw', 'rules', 'db'] },
      { title: 'A stranger wants to go to the office', body: 'A packet from the internet is addressed to a computer in the office. No rule fits, and it is on no list. The last line applies: drop.', technical: 'Drop leaves the sender without an answer. Towards the inside, reject is kinder: programs of your own staff then fail at once and not after a long wait.', at: ['net', 'fw', 'rules'] },
      { title: 'The web server is taken over', body: 'Suppose somebody finds a flaw in the website. From there they try to reach the office. The door is shut. They reach the database on one port, and nothing more.', technical: 'Limiting [[segmentation|lateral movement]] is what the DMZ is for. The attempts appear in the log, because a web server never has a reason to call the office. This is one of the best alarms there is.', at: ['web', 'fw', 'rules', 'office'] },
    ] },
  ],
  deep: [
    ...simply(
      '**How do you divide a network?** Not by floors, but by three questions. Who needs to talk to whom? What would be the damage if this part were taken over? Who looks after it? In a home there are usually three parts: your computers and phones, guests, and gadgets. In a company come servers, telephones, cameras, and the network for administrators.',
      '**How do you write a rule?** As narrow as you can: this source, this target, this port. “Everybody may do everything, for the time being” is how most holes begin. Write beside each rule who wanted it, why, and until when. Once a year, go through the list and ask. Rules that have not been used for months can usually go.',
      '**The order counts.** The first line that fits decides. If “allow all” is at the top, everything after it is decoration.',
      '**And encrypted traffic?** Most of it is encrypted today. The doorkeeper sees the address and, in most cases, the name of the site. The content stays closed. Some companies open the envelopes on their own computers and seal them again. That is technically possible, and it is a decision about trust that people should know of.',
    ),
    ...technically(
      '**Rules in practice.** This set for a Linux web server denies by default, keeps state, and lets administration in from one network only. The syntax is that of nftables, the packet filter of current Linux kernels. It is an example to read. Loading it changes a system, so try it in a virtual machine.',
      { type: 'code', language: 'text', title: 'A small rule set (nftables)', code: 'table inet filter {\n  chain input {\n    type filter hook input priority 0; policy drop;\n    ct state established,related accept\n    ct state invalid drop\n    iif "lo" accept\n    ip protocol icmp accept\n    meta l4proto ipv6-icmp accept\n    tcp dport { 80, 443 } accept\n    ip saddr 10.0.9.0/24 tcp dport 22 accept\n    limit rate 5/minute log prefix "dropped: "\n  }\n}', notes: [
        { line: 1, text: '`inet` means that the rules apply to IPv4 and IPv6. A set for IPv4 alone leaves the other door open.' },
        { line: 3, text: 'Default deny: what no line accepts is dropped.' },
        { line: 4, text: 'The memory. Almost all packets are accepted here.' },
        { line: 8, text: 'IPv6 does not work without ICMPv6. Whoever blocks it breaks neighbour discovery and the finding of the packet size.' },
        { line: 10, text: 'Remote login only from the network of the administrators.' },
        { line: 11, text: 'A log with a limit. Without it, a flood would fill the disk.' },
      ] },
      '**The memory has a price.** Each conversation takes an entry. Many firewalls fail not because of too much data, but because of too many new conversations. Little’s law gives the size of the table:',
      { type: 'formula', tex: 'N = c\\,T', inputs: [
        { symbol: 'c', name: 'new conversations each second', unit: '1/s', min: 1, max: 1e5, value: 800, log: true },
        { symbol: 'T', name: 'how long an entry stays', unit: 's', min: 5, max: 3600, value: 120, log: true },
      ], result: { symbol: 'N', name: 'entries in the table', unit: '', of: (v) => v.c * v.T }, say: (_, n) => `${Math.round(n).toLocaleString('en-GB')} entries. If an entry takes about 300 bytes, which differs between systems, that is ${Number(((n * 300) / 1e6).toPrecision(2))} MB. ${n > 1e6 ? 'More than many devices can hold. New visitors would be turned away while old entries expire.' : 'A shorter time for half-open conversations keeps room free in a flood.'}` },
      '**The same packet, seen by five boxes.** A stateless filter sees source, target, protocol, ports and flags. A stateful one adds “this belongs to that”. A next-generation firewall tries to recognise the application from patterns and from the name in the TLS greeting, and can tie a rule to a user group. An intrusion prevention system compares content with known patterns. A web application firewall sees the whole request, because it ends the encryption itself.',
      '**Between zones and inside one.** A firewall sees only what passes through it. Two computers on the same [[vlan]] talk directly through the switch. If they should not, there are three ways: a zone of its own for each, port isolation on the switch, or a firewall on every computer. The last one, centrally managed, is called microsegmentation.',
      '**Direction matters, too.** Most sets are strict about what comes in and generous about what goes out. Yet stolen data and orders from outside both travel on connections that begin inside. Servers in particular need few targets, and these can be listed.',
    ),
  ],
  world: [
    'A worked fault. “The new web server shows its page on the machine itself, and from nowhere else.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'The program runs. So it is either listening only for itself, or something is in between.' },
      { name: 'What you test', body: 'On the server, `ss -tln` shows `0.0.0.0:8080`, so it listens on all interfaces. From a computer in the office, `curl -v http://10.0.4.20:8080` waits until it gives up. Waiting, and not a quick refusal, is the sign of a dropped packet.' },
      { name: 'What it was', body: 'The rule on the firewall allowed 443 and not 8080. The log confirmed it with a line for each attempt. Instead of opening 8080, the program was moved behind the existing proxy on 443. One hole fewer.' },
    ] },
    { type: 'examples', items: [
      { title: 'A camera in the shop', body: 'It may speak to the recorder, ask for the time, and nothing else. When its firmware was attacked, it tried to reach a hundred addresses in vain, and the log rang.', to: '/how-things-work/security-camera' },
      { title: 'A home router', body: 'It has a stateful firewall with one rule: from inside everything, from outside only answers. For most homes that is right.', to: '/how-things-work/wifi-router' },
      { title: 'A hospital', body: 'Devices for treatment cannot be updated at will. So they live in a zone with very few doors, because the wall has to do what an update cannot.' },
      { title: 'A cloud network', body: 'The firewall is no longer a box but a list attached to each server. The rules are the same, and so are the mistakes.', to: '/learn/cloud-networks' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Zones of a company network around a central firewall: internet, DMZ, office, guests, devices, servers, and the management zone, with a log collector.',
      nodes: { net: ['Internet', 0, 0, 'connection'], dmz: ['DMZ', 1, 0, 'code'], guests: ['Guests', 2, 0, 'machines'], fw: ['Firewall', 1, 1, 'logic'], office: ['Office', 0, 1, 'machines'], devices: ['Cameras, printers', 2, 1, 'machines'], servers: ['Internal servers', 1, 2, 'code'], admin: ['Administration', 0, 2, 'logic'], log: ['Log collector', 2, 2, 'logic'] },
      links: ['net<>fw', 'dmz<>fw', 'guests>fw', 'office<>fw', 'devices<>fw', 'fw<>servers', 'admin>fw', 'fw>log'],
    }, components: [
      { id: 'net', name: 'Internet', purpose: 'Everybody else.', how: 'Trust: none. Whatever can be reached from here is tried out within minutes, by programs that try everything.', inputs: 'Anything', outputs: 'Anything', connects: 'Only the firewall', topic: 'internet-backbone' },
      { id: 'dmz', name: 'DMZ', purpose: 'For what strangers may use.', how: 'Web and mail servers. Reached from outside, and with almost no way further in.', technical: 'Assume that a machine here will be taken over one day, and plan its doors accordingly.', inputs: 'Port 443 and little else', outputs: 'One port to the database', connects: 'Firewall', topic: 'firewalls' },
      { id: 'guests', name: 'Guests', purpose: 'Internet for visitors.', how: 'A way out and none in, not even to each other.', inputs: 'Nothing', outputs: 'Internet', connects: 'Firewall', topic: 'vlans' },
      { id: 'fw', name: 'Firewall', purpose: 'The only way between the zones.', how: 'It reads the rules from the top, and remembers conversations.', technical: 'Two of them share their table, so that conversations survive the failure of one. Its own administration is reachable from one zone only.', inputs: 'Every packet between zones', outputs: 'Those that are allowed', connects: 'All zones', topic: 'firewalls', fails: 'If it stops, every zone is an island. Better than open doors.' },
      { id: 'office', name: 'Office', purpose: 'Where people work, and click.', how: 'Out to the web, in to a few servers. No direct way to devices or databases.', inputs: 'Answers', outputs: 'Requests', connects: 'Firewall', topic: 'network-architecture' },
      { id: 'devices', name: 'Cameras, printers', purpose: 'Things with an old system and a long life.', how: 'Each may speak only to the server that it needs.', inputs: 'Print jobs', outputs: 'Pictures to the recorder', connects: 'Firewall', topic: 'iot-security' },
      { id: 'servers', name: 'Internal servers', purpose: 'What must not be lost.', how: 'Reached on a few ports from a few zones. They may call hardly anybody.', inputs: 'Queries', outputs: 'Answers', connects: 'Firewall', topic: 'servers' },
      { id: 'admin', name: 'Administration', purpose: 'The zone with the keys.', how: 'Only from here can switches, firewalls and servers be changed, with a second proof of identity.', inputs: 'A few people', outputs: 'Settings', connects: 'Everything, over protected protocols', topic: 'network-hardware-security' },
      { id: 'log', name: 'Log collector', purpose: 'Remembers what was refused.', how: 'A refused packet from inside is worth more attention than a thousand from outside.', inputs: 'Messages', outputs: 'Alarms', connects: 'Firewall', topic: 'network-operations' },
    ] },
  ],
  system: [
    'Zones are built from things that you know: a [[vlan]] and a [[cidr|range of addresses]] for each, a [[router]] between them, and rules on that router. That is why a plan of addresses that follows the zones makes the rules short.',
    { type: 'mermaid', label: 'Flow of one packet through a stateful firewall: known conversation, valid packet, rules in order, default drop.', caption: 'The path that nearly every packet takes is the shortest one.', code: `flowchart TB
  A["A packet arrives"] --> B{"Known conversation?"}
  B -->|yes| P["Let it pass"]
  B -->|no| C{"May it open one?"}
  C -->|no| D["Drop"]
  C -->|yes| E{"First rule that fits"}
  E -->|allow| F["Note it, let it pass"]
  E -->|deny| D
  E -->|none fits| D` },
    'On a computer the firewall is a part of the [[kernel]]. Each packet passes its hooks before any program sees it. The same mechanism does address translation at home.',
  ],
  security: [
    'A firewall is one layer. It makes the surface smaller and the logs more useful. It repairs nothing that lies behind an open port.',
    { type: 'concepts', items: [
      { name: 'Outer wall only', body: 'If the inside is one large room, one infected laptop reaches all. Divide first, then polish the outer rules.' },
      { name: 'Forgotten exceptions', body: 'Notice: rules without hits for a year, or without an owner. Limit: an end date for each exception. Prevent: a review twice a year.' },
      { name: 'The guard needs guarding', body: 'Firewalls are computers with flaws of their own, and they face the internet. Update them first, and never show their administration to the world.' },
      { name: 'Two families', body: 'Check each rule for IPv4 and IPv6. A device can be shut on one and wide open on the other.' },
      { name: 'It cannot judge people', body: 'A valid login from the wrong hands looks like any other. That needs a second factor, and somebody who reads the logs.' },
    ] },
    ...technically('Test your own rules from the other side: from each zone, try what should work and, more important, what should not. Keep these tests as a script, and run them after every change. The project “Rules for a firewall” does this on your own computer.'),
  ],
  takeaways: [
    'Segmentation limits how far trouble can go. A firewall controls the doors between the segments.',
    'Deny by default, allow narrowly, and let the first fitting rule decide.',
    'A stateful firewall recognises answers. A stateless one has to believe them.',
    'Servers for strangers live in a DMZ, with almost no way further inside.',
    'It sees addresses, ports and conversations. It does not see intentions, and seldom contents.',
    'Every rule needs an owner, a reason and an end.',
  ],
  check: { questions: [
    ask('order', 'choice', 'A set reads: 1. allow all from the office, 2. deny the office to the database, 3. deny the rest. Can the office reach the database?',
      right('Yes, because the first fitting rule decides', 'Rule 2 is never reached. The narrow rule has to stand before the wide one.'),
      wrong('No, because rule 2 forbids it', 'It would, if it stood at the top.'),
      wrong('No, because a “deny” is always stronger', 'Some products work like that. In the usual kind, the order counts.')),
    ask('state', 'concept', 'What does a stateful firewall know that a stateless one does not?',
      wrong('Who sits at the computer', 'That would be a matter of a login, not of state.'),
      right('Whether a packet belongs to a conversation that began earlier', 'So it can let answers in without opening the port for everybody.'),
      wrong('What is written in encrypted packets', 'Neither of them can read those.')),
    ask('dmz', 'scenario', 'The public web server has been broken into. What should the attacker find when looking for the office computers?',
      wrong('A list of passwords, so that they can be blocked later', 'Passwords do not belong on a public server in any form.'),
      wrong('The office, since both belong to the company', 'Then the DMZ would be worth nothing.'),
      right('A closed door, and an alarm on the other side', 'A web server has no reason to open connections to the office. The rule refuses it, and the refusal is a strong sign.')),
    ask('wait', 'choice', 'A connection does not fail at once, but waits for twenty seconds and then gives up. What fits best?',
      wrong('The program on the server is not running', 'Then the server would refuse at once, and the message would be “connection refused”.'),
      right('A firewall on the way drops the packets without a word', 'The sender hears nothing and repeats itself until its patience ends.'),
      wrong('The page does not exist', 'That would need a connection first, and would give a 404.')),
    ponder('zones', 'practice', 'A dentist has a reception computer, two treatment computers, an X-ray machine, a server with patient data, a card terminal, guest Wi-Fi and a television in the waiting room. Which zones would you make, and which doors?', 'A sound plan has five: guests with the television, which only reach the internet. The card terminal alone, which reaches its payment service only. The X-ray machine, which only sends pictures to the server. The computers of the practice, which reach the server on its one port, and the web. The server, which is called by the computers and the X-ray machine, and itself calls only its backup and update services. The television is the test of the idea: it is cheap and rarely updated, and it must never see a patient record. Administration happens from one computer only.'),
    ponder('any', 'scenario', 'You find a rule: “any to any, allow, temporary, 2019”. The colleague who wrote it has left. What do you do?', 'Do not simply delete it, and do not leave it either. First let the firewall log what uses it, for some weeks that include the end of a month. Then write narrow rules for the traffic that is really needed, each with an owner, and put them above the old one. Watch until the old rule has no more hits. Then deactivate it, announce the day, and keep the way back ready. After another month, remove it. The slowness has a purpose: the first surprise that stops the accounts department would end the whole clean-up.'),
  ] },
  related: [
    { label: 'Firewall, packet by packet', to: '/visualizations/firewall', why: 'With and without a memory.' },
    { label: 'Write firewall rules', to: '/lab/networking/firewall-rules', why: 'Allow the web server, and mind the order.' },
    { label: 'VLANs, trunks and spanning tree', to: '/learn/vlans-and-spanning-tree', why: 'How the zones are built on switches.' },
    { label: 'Attacks, and what stops them', to: '/learn/network-attacks-and-defences', why: 'What the walls are for.' },
    { label: 'How a company network is built', to: '/how-things-work/scenarios/enterprise-network', why: 'A visitor, an employee and a camera on the same cables.' },
    { label: 'Security of operating systems', to: '/learn/os-security', why: 'The walls inside one computer.' },
  ],
  references: [
    cite('nistFirewall', 'Kinds of firewalls, deny by default, zones, and the care of a rule set.'),
    cite('owaspWaf', 'What a web application firewall is, and that it protects servers.'),
    cite('nistIds', 'Sensors that watch, and sensors in the line of traffic.'),
    cite('nistZeroTrust', 'Why being inside a network should not count as proof.'),
  ],
} satisfies Lesson
