import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'network-attacks-and-defences',
  intro: {
    what: 'About ten well-known ways to deceive or flood a network, seen from the side of the person who has to protect it. For each one: how you notice it, what limits the harm, and what prevents it.',
    why: 'Many protocols come from a time when all who used a network knew each other. They believe what they are told. Knowing which ones do so tells you where to put a check.',
    problem: 'Lists of attacks are long and frightening, and every seller has a box against each. But most of them use the same few weaknesses, and a handful of habits closes most of the gaps.',
    where: 'In homes and schools with a shared Wi-Fi, in offices where one click is enough, and at every server that faces the internet.',
    engineer: 'Protection is never finished and never perfect. The useful question is not “are we safe?” but “would we notice, how far could it go, and how quickly are we back?”.',
  },
  simple: [
    { type: 'statement', text: 'Somebody in a yellow vest walks through an office building with a ladder. Nobody asks who sent them.' },
    'Most attacks on networks are of this kind. No lock is broken. Somebody says something false, and the others believe it, because they always have. “I am the router.” “The bank is at this address.” “I am the café’s Wi-Fi.” Each time the cure is the same: **ask for proof**.',
    'A second group needs no lie at all. It is the crowd in front of the shop. If ten thousand people block the door and nobody wants to buy anything, the shop is closed, although nothing is broken. That is a flood of traffic, in short a **denial of service**. The cure is a wider door, a second shop, and somebody who recognises the crowd before it reaches the street.',
    'The third group begins when somebody is already inside. A laptop has caught something. Now it looks around: what else can be opened from here? This wandering from room to room is where the great damage is done. The cure is walls inside, and a guard who finds it odd that a printer is trying doors.',
    'So for each attack you ask three questions. How would I **notice** it? What **limits** the harm, if it works? What **prevents** it? If you have an answer to only one of them, you depend on luck for the rest.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Spoofing', body: 'Pretending to be another address, name or device.', term: 'spoofing' },
      { name: 'Man in the middle', body: 'Somebody sits between two who believe that they talk directly.' },
      { name: 'Denial of service', body: 'Making a service unusable by using it up. If many computers take part, it is distributed: [[ddos]].' },
      { name: 'Port scan', body: 'Asking a machine at many doors which of them are open. The same tool serves owners and burglars.' },
      { name: 'Lateral movement', body: 'Going on from one taken computer to the next.' },
      { name: 'Detection', body: 'Finding out that something happens. An intrusion detection system, IDS, watches and reports.' },
      { name: 'Prevention in the line', body: 'An intrusion prevention system, IPS, stands in the way of the traffic and can stop it. So it can also stop the wrong thing.' },
      { name: 'Network access control', body: 'A port or a Wi-Fi asks who you are, and perhaps whether your device is up to date, before it lets you in. NAC for short.' },
      { name: 'Zero trust', body: 'Being inside proves nothing. Every request is checked.', term: 'zero-trust' },
    ] },
    'One rule stands above all tools. **Test only what is yours**, or what you were asked in writing to examine. A scan of a stranger’s network can be a crime, and it can bring an old machine to a halt.',
    { type: 'table', id: 'attacks-and-defences' },
  ],
  inside: [
    'Follow one incident in a small company from the first click to the end. Everything in it is invented. Watch what is noticed at each step, and by whom.',
    { type: 'walk', title: 'An incident, seen from the defence', diagram: {
      label: 'A laptop in the office, a file server, a firewall between zones, sensors, a collector of logs, a person on duty, and the internet.',
      nodes: { laptop: ['Laptop', 0, 0, 'machines'], sw: ['Switch', 1, 0, 'connection'], fw: ['Firewall', 2, 0, 'logic'], net: ['Internet', 3, 0, 'connection'], server: ['File server', 0, 1, 'code'], ids: ['Sensor', 1, 1, 'logic'], siem: ['Log collector', 2, 1, 'logic'], person: ['On duty', 3, 1, 'machines'] },
      links: ['laptop<>sw', 'sw<>fw', 'fw<>net', 'server<>laptop', 'sw>ids: copy', 'ids>siem', 'fw>siem', 'siem>person'],
    }, steps: [
      { title: 'It begins', body: 'Somebody opens a file from a mail. A program starts and calls a machine outside.', technical: 'The connection goes out on port 443 and looks ordinary. Rules for outgoing traffic, or a list of known bad names at the resolver, may stop it here.', at: ['laptop', 'sw', 'fw', 'net'] },
      { title: 'It looks around', body: 'The program tries which other computers answer.', technical: 'A laptop that contacts eighty addresses in the office within a minute is unusual. This is where the sensor should speak.', at: ['laptop', 'sw', 'ids'] },
      { title: 'It meets a wall', body: 'Cameras, servers and the network for administrators lie in other zones. The firewall refuses, and writes down each attempt.', technical: 'Forty refused connections from one inside address. On its own a weak sign, together with the scan a strong one.', at: ['laptop', 'sw', 'fw', 'siem'] },
      { title: 'It finds the file server', body: 'That one must be reachable. The program uses the rights of the person at the laptop. It can change their files, and not those of others.', technical: 'Rights as narrow as possible, on the server. Copies of the files that nobody can change from the network make the damage repairable.', at: ['laptop', 'server'] },
      { title: 'The picture comes together', body: 'The collector sees three small things from one address and makes one alarm of them.', technical: 'This is the job of a SIEM: bring logs to one place with one clock, connect them, and rank them. Without correct time on all devices, the order of events is lost.', at: ['ids', 'fw', 'siem', 'person'] },
      { title: 'Somebody acts', body: 'The person on duty isolates the laptop with one click, then calls its owner. After that comes the slow part: what was changed, which passwords were used, and how did it get in?', technical: 'The port is moved into a quarantine network. Do not wipe the machine at once: it is evidence. Restore files, change passwords, close the way in, and write down what was learned.', at: ['person', 'sw', 'laptop'] },
    ] },
    'The attack was not prevented. It was noticed after minutes, and it reached one laptop and one folder. That is a success.',
  ],
  deep: [
    ...simply(
      '**Lies on the local network.** Your computer asks aloud: “Who has the address of the router?” Anybody can answer. If a false answer is believed, all your letters go to the liar first. You would notice it because two addresses suddenly have the same hardware address, or because browsers warn. Managed switches can compare each answer with the list of addresses that were really given out.',
      '**Lies about names.** A false answer to “where is my bank?” leads you to a copy of the page. The browser then finds that the certificate does not fit. That is why the warning matters, and why nobody should click it away.',
      '**A stolen pass.** After you sign in, a website gives your browser a small note, the session cookie. Whoever has this note is you, as far as the site is concerned. It must travel only over encrypted connections, end after a while, and become invalid when you sign out.',
      '**A Wi-Fi with a familiar name.** Described in the lesson on Wi-Fi security. In short: check certificates, and let devices forget old networks.',
      '**The flood.** One computer is easily shut out. A hundred thousand cameras and routers that somebody has taken over are not. A single site cannot win this alone, because its line is full before its firewall can decide anything. The help must come from upstream: from the provider or from a large network that spreads the flood over many places. And you can help the others: a camera with a new password and updates does not take part.',
    ),
    ...technically(
      '**ARP and its relatives.** ARP has no proof of origin, and neither has neighbour discovery in IPv6. Notice: a change of the gateway’s [[mac-address]], reported by a sensor or by the hosts. Limit: small broadcast domains, TLS everywhere. Prevent: DHCP snooping with dynamic ARP inspection on the switch, router advertisement guard for IPv6, and 802.1X, so that strangers do not get onto the cable.',
      '**DNS.** Notice: answers that differ between two resolvers, sudden short lifetimes. Limit: HSTS and certificate checks. Prevent: random source ports and query numbers, [[dnssec|DNSSEC]] validation in the resolver, encrypted DNS on the last stretch, and strong protection of the account at the registrar. The last one is often forgotten.',
      '**Forged source addresses.** The receiver cannot recognise them. Only the network where they start can. Prevent: every network lets out only packets with its own source addresses, as RFC 2827 asks. This matters for floods by **reflection**: small questions with a forged sender go to open servers, and their large answers all go to the victim. How much a server multiplies the flood is a simple ratio:',
      { type: 'formula', tex: 'F = r\\,\\frac{A}{Q}', inputs: [
        { symbol: 'r', name: 'forged questions, together', unit: 'bit/s', min: 1e6, max: 1e10, value: 1e8, log: true },
        { symbol: 'Q', name: 'size of a question', unit: 'B', min: 40, max: 200, value: 64, step: 1 },
        { symbol: 'A', name: 'size of the answer', unit: 'B', min: 64, max: 4000, value: 1280, log: true },
      ], result: { symbol: 'F', name: 'traffic that reaches the victim', unit: 'bit/s', of: (v) => (v.r * v.A) / v.Q }, say: (v, f) => `Each byte becomes ${Number((v.A / v.Q).toPrecision(2))}. ${f > 1e10 ? 'More than most companies’ lines can carry.' : f > 1e9 ? 'Enough to fill the line of a medium-sized company.' : 'A nuisance, and not yet a disaster.'} As the owner of a server you help by answering only your own clients, and by limiting how often you answer.` },
      '**SYN flood.** Half-open connections fill a table. Notice: many connections in the state `SYN-RECEIVED` (`ss -tan state syn-recv`). Limit: shorter times, a larger table. Prevent: SYN cookies, where the server keeps nothing and hides what it needs in its own sequence number.',
      '**Large floods.** Three kinds need three answers. Volume: only upstream can help, by spreading with [[anycast]], by filtering at a provider, and as the last resort by giving up the target address (a black hole). Protocol: stateless filters and SYN cookies. Requests that look real: limits for each client, caches, and tests that a person passes easily. Agree on contacts and steps with the provider **before** the bad day.',
      '**Port scans.** On the internet they are weather, not an attack: every address is tried all day. Inside your own network, one is an alarm. Prevent: close what is not needed. Scan your own machines yourself, regularly, and compare the result with your list.',
      { type: 'code', language: 'text', title: 'Four log lines, one story (invented)', code: '09:14:02 dhcp   lease 10.0.4.57 00:00:5e:00:53:2c laptop-ada\n09:31:10 ids    10.0.4.57 contacted 83 hosts in 60 s\n09:31:12 fw     DROP 10.0.4.57 > 10.0.9.5:22 (admin zone)\n09:33:40 files  10.0.4.57 user=ada 412 files renamed in 30 s', notes: [
        { line: 1, text: 'Who had this address at that time? Without this line, the others only name a number.' },
        { line: 2, text: 'A baseline makes it an alarm: normally this laptop talks to eleven hosts a day.' },
        { line: 3, text: 'A refusal from inside. There is no harmless reason for it on this laptop.' },
        { line: 4, text: 'The fact that decides. Now isolate first and ask later.' },
      ] },
      '**Detection has two faults.** It reports what is harmless, or it misses what is not. Less of one means more of the other. A sensor with a thousand alarms a day is as good as none, because nobody reads them. Suricata is an open example that can work both as a watcher and in the line.',
      '**Zero trust in one paragraph.** Access is given to a single resource, for one session, after checking the person, the device and the circumstances. The place in the network plays no part. A policy engine decides, and a gate in front of each resource obeys. It is an architecture that is built step by step and not a product, and it does not replace segments, updates or backups.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A school', body: 'Pupils plug in what they like. Ports that ask for a login, a network for guests, and switches that check ARP and DHCP keep a joke from becoming an outage.', to: '/how-things-work/network-switch' },
      { title: 'A shop before a holiday', body: 'It has a content network in front, a phone number at the provider, and a plain page that needs no database. If the flood comes, visitors still see the opening hours.', to: '/learn/cdn-and-streaming' },
      { title: 'A camera at home', body: 'New password, no open port, a network of its own. So it can neither be used against others nor look at your computer.', to: '/how-things-work/security-camera' },
      { title: 'A factory', body: 'A scan that an office computer survives can stop an old controller. There one listens, and does not knock.', to: '/learn/industrial-networks' },
    ] },
    'A worked case that was no attack. “Somebody is in our Wi-Fi: there are three devices I do not know.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Three entries without a name. Their hardware addresses all have a second digit of 2, 6, A or E.' },
      { name: 'What you test', body: 'That digit marks addresses that a device has made up itself. Phones and laptops do so on purpose, for privacy. You switch off your own phone, and one of the entries disappears.' },
      { name: 'What it was', body: 'Two phones and a tablet of the family. The list now has names. If one entry had been left over, a new Wi-Fi password would have been the next step. First check, then worry.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Layers of defence for one network, from identity over access, walls and watching to backup and people.',
      nodes: { ident: ['Identity', 0, 0, 'logic'], nac: ['Access control', 1, 0, 'connection'], seg: ['Segments', 2, 0, 'connection'], crypt: ['Encryption', 3, 0, 'logic'], patch: ['Updates', 0, 1, 'code'], ids: ['Watching', 1, 1, 'logic'], siem: ['Logs in one place', 2, 1, 'logic'], people: ['People and plan', 1, 2, 'machines'], backup: ['Copies', 2, 2, 'logic'] },
      links: ['ident>nac', 'nac>seg', 'seg>siem', 'ids>siem', 'seg<>crypt', 'patch>ids', 'siem>backup', 'people<>backup'],
    }, components: [
      { id: 'ident', name: 'Identity', purpose: 'Knows who and what is allowed.', how: 'One account for each person, a certificate for each device, and a second factor for everything important.', technical: 'Many break-ins use valid logins. A second factor that cannot be passed on, such as a security key, takes away their value.', inputs: 'Proof', outputs: 'Yes or no, with rights', connects: 'All doors', topic: 'network-defence' },
      { id: 'nac', name: 'Access control', purpose: 'Asks at the socket and at the Wi-Fi.', how: 'Until the answer comes, only the login passes.', technical: 'IEEE 802.1X with a RADIUS server. Devices that cannot do it, such as printers, are put into a narrow zone.', inputs: 'A new device', outputs: 'A place in the right zone', connects: 'Switches, access points, identity', topic: 'network-hardware-security' },
      { id: 'seg', name: 'Segments', purpose: 'Limit how far trouble goes.', how: 'Zones with few doors, and default deny between them.', inputs: 'Traffic between zones', outputs: 'What is allowed', connects: 'Switches and firewalls', topic: 'firewalls', fails: 'One forgotten “allow all” joins two zones again.' },
      { id: 'crypt', name: 'Encryption', purpose: 'Makes it useless to sit in the middle.', how: 'TLS for every service, inside as well.', inputs: 'Content', outputs: 'Content that only the ends can read', connects: 'Programs', topic: 'tls' },
      { id: 'patch', name: 'Updates', purpose: 'Close known holes.', how: 'A list of all devices, with the date of their last update. What faces the internet comes first.', technical: 'Lists of flaws that are already being used, such as the one of CISA, help to decide what cannot wait.', inputs: 'Reports of makers', outputs: 'Fewer holes', connects: 'Everything', topic: 'firmware-security' },
      { id: 'ids', name: 'Watching', purpose: 'Notices what is unusual.', how: 'Sensors look at copies of the traffic and compare with patterns and with what is normal.', inputs: 'Traffic', outputs: 'Alarms, some of them false', connects: 'Log collector', topic: 'network-operations' },
      { id: 'siem', name: 'Logs in one place', purpose: 'Makes one story of many lines.', how: 'All devices send their messages, with the same clock.', technical: 'An attacker deletes local logs first. Those that have already been sent remain.', inputs: 'Messages', outputs: 'Ranked alarms and a memory', connects: 'All sources', topic: 'network-operations' },
      { id: 'backup', name: 'Copies', purpose: 'Bring you back when all else has failed.', how: 'At least one copy that cannot be reached or changed from the network.', inputs: 'Data', outputs: 'The same data, later', connects: 'Servers', topic: 'redundancy', fails: 'A copy that was never restored as a test is a hope.' },
      { id: 'people', name: 'People and plan', purpose: 'Decide and act.', how: 'Who is called, who may cut the line, who talks to customers. On one page, on paper.', inputs: 'An alarm', outputs: 'The next step', connects: 'Everything', topic: 'network-defence' },
    ] },
  ],
  system: [
    'Look at the attacks by layer and you see why no single box is enough. False ARP lives on the link, forged addresses in IP, half-open connections in TCP, false names in DNS, stolen cookies in HTTP. Each layer needs a check of its own, and TLS, which sits near the top, makes many of the lies below harmless, because they lead to a connection that proves nothing.',
    { type: 'mermaid', label: 'The cycle of handling an incident: prepare, detect, contain, repair, recover, learn, and back to preparing.', caption: 'Most of the work lies in the first box and in the last one.', code: `flowchart LR
  A["Prepare:<br/>list, zones, copies, plan"] --> B["Notice"]
  B --> C["Contain:<br/>isolate, not erase"]
  C --> D["Remove the cause"]
  D --> E["Restore and watch"]
  E --> F["Learn"]
  F --> A` },
    'The same thinking applies one level lower. A device that starts only signed [[firmware]] cannot easily be made part of a flood, and an operating system that separates programs keeps a bad attachment in its own room.',
  ],
  security: [
    'If you do only seven things, do these. They need no special equipment.',
    { type: 'concepts', items: [
      { name: '1. Know what you have', body: 'A list of devices, with an owner and a date of the last update. What is not on the list cannot be protected.' },
      { name: '2. Update what faces outwards', body: 'Router, firewall, VPN gateway, web server. Within days, not months.' },
      { name: '3. Second factor', body: 'For mail, remote access and administration.' },
      { name: '4. Separate', body: 'Guests, gadgets, servers, administration.' },
      { name: '5. Close', body: 'No open port without a reason. Default deny between zones.' },
      { name: '6. Copy and try it', body: 'A backup out of reach, and a restore twice a year.' },
      { name: '7. Collect logs, with the right time', body: 'Even if nobody reads them daily. After an incident they are what tells you the truth.' },
    ] },
    ...technically('Write down who may test what. For a professional assessment, permission in writing, the exact range, the time and a contact for emergencies come first. Everything in this app runs inside simulations or on your own machine, and that is where such exercises belong.'),
  ],
  takeaways: [
    'For each attack ask three questions: how do I notice it, what limits it, what prevents it?',
    'Most deceptions work because an old protocol believes without proof. Add the proof: certificates, signatures, checked tables.',
    'A flood must be stopped upstream. Agree on the help before you need it.',
    'The great damage comes from moving on inside. Zones and narrow rights stop it.',
    'Being inside proves nothing about a person or a device.',
    'Detection that nobody reads is no detection. A backup that nobody tried is no backup.',
  ],
  check: { questions: [
    ask('upstream', 'concept', 'Why can a firewall in your own cellar not stop a large flood?',
      wrong('Because firewalls do not see floods', 'It sees every packet that arrives. That is not the problem.'),
      right('Because the line in front of it is already full', 'Packets of real visitors get lost before they reach the firewall. The filter has to stand where the line is wider.'),
      wrong('Because floods are encrypted', 'Encryption does not matter here. The amount does.')),
    ask('cert', 'scenario', 'On hotel Wi-Fi your bank’s page suddenly shows a certificate warning. What do you do?',
      right('Stop, and use the mobile network or wait', 'The warning means that the other side could not prove that it is the bank. On a strange network this is exactly the sign to look for.'),
      wrong('Continue, since hotels often have technical problems', 'It may be harmless. You cannot tell, and the price of a mistake is high.'),
      wrong('Restart the browser and accept the warning on the second try', 'A repeated warning is no proof of innocence.')),
    ask('inside', 'choice', 'Which log line deserves attention first?',
      wrong('An address on the internet was refused on port 23', 'This happens all day to every public address.'),
      wrong('A guest’s phone asked for an address', 'That is what guests’ phones do.'),
      right('The printer was refused when it tried to reach the server with the accounts', 'A printer has no reason to do that. A refusal from inside is rare and says much.')),
    ask('mix', 'concept', 'What is the difference between an IDS and an IPS?',
      wrong('An IDS is for homes, an IPS for companies', 'Both exist in all sizes.'),
      right('The IDS watches a copy and reports, the IPS stands in the way and can stop traffic', 'So a wrong decision of an IDS costs attention, and one of an IPS costs a working connection.'),
      wrong('The IPS needs no rules', 'Both need patterns, or a picture of what is normal.')),
    ponder('three', 'practice', 'Take ARP spoofing and answer the three questions for your school or office: how would you notice it, what limits it, what prevents it?', 'Notice: the hardware address of the gateway changes, or one hardware address answers for several IP addresses. A sensor or a small program that watches the table of neighbours can report it. Users may see certificate warnings. Limit: small networks, so that only a few devices are within reach, and encryption for every service, so that the traffic is worth little to a listener. Prevent: a managed switch that compares ARP answers with the addresses given out by DHCP, and ports that let only known devices in. If you have only a cheap switch, the first two are what you can do today.'),
    ponder('laptop', 'scenario', 'At 17:50 on a Friday you see the four log lines from this lesson. What do you do in the first ten minutes, and what do you leave alone?', 'Isolate the laptop from the network at once, by its switch port or by the management program, because files are being changed. Leave it switched on and do not wipe it: its memory and its drive tell how it happened. Call the owner by telephone, not by mail. Block the account, since its password must be treated as known. Look whether other machines show the same pattern. Check that the backup is out of reach and complete, and stop tonight’s backup from overwriting good files with bad ones. Then inform the person who has to decide on the rest. Repair, search for the cause and lessons come afterwards.'),
  ] },
  related: [
    { label: 'Firewalls and segments', to: '/learn/firewalls-and-segmentation', why: 'How the walls inside are built.' },
    { label: 'Follow an ARP request', to: '/lab/networking/arp-resolution', why: 'See why an answer is believed without proof.' },
    { label: 'Firewall', to: '/visualizations/firewall', why: 'Why an answer may come in, and a stranger not.' },
    { label: 'Watching a network', to: '/learn/network-monitoring', why: 'How to know what is normal.' },
    { label: 'Security of operating systems', to: '/learn/os-security', why: 'The walls inside a computer.' },
    { label: 'Designing secure hardware', to: '/learn/designing-secure-hardware', why: 'Devices that do not let themselves be used.' },
  ],
  references: [
    cite('nistIds', 'Detection and prevention systems, false alarms and missed events, and sensors in the line.'),
    cite('nistZeroTrust', 'No trust because of a place in the network, and the parts of such an architecture.'),
    cite('ingressFiltering', 'Filtering forged source addresses where they enter.'),
    cite('tcpSyn', 'SYN floods and their mitigations, among them SYN cookies.'),
    cite('cloudflareDdos', 'Three kinds of floods and the usual answers to them.'),
    cite('owaspTop', 'How session tokens are lost.'),
    cite('nistLogs', 'Collecting, storing and reading logs.'),
    cite('nmapLegal', 'Why permission comes before every scan.'),
  ],
} satisfies Lesson
