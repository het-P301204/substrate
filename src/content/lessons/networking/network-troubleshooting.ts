import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'network-troubleshooting',
  intro: {
    what: 'Troubleshooting is the art of finding, with few and simple tests, the one place between here and there where a message stops. It rests on a method, and the tools only serve it.',
    why: 'Between your screen and a website lie perhaps twenty devices and a dozen protocols. Trying things at random can take a day, and leaves you with five changes that nobody remembers.',
    problem: 'All faults sound alike at first: “the internet does not work”. Behind this sentence can be a loose plug, a full lease table, a wrong name server, or a site that is really down. Each needs another repair, and most repairs make the other cases worse.',
    where: 'At home, on every help desk, in the control rooms of providers, and at three in the morning beside a rack.',
    engineer: 'The method works far beyond networks. Whoever learns to halve a problem, to change one thing at a time, and to write down what they saw, will find faults in circuits and programs in the same way.',
  },
  simple: [
    { type: 'statement', text: 'If a string of a hundred lights is dark, you do not test bulb number one, then number two. You test in the middle.' },
    'If there is power in the middle, the fault lies in the second half. If not, it lies in the first. One test, and fifty bulbs are innocent. Test in the middle of the rest, and after seven tests you hold the culprit in your hand.',
    'A network is such a string: your computer, the Wi-Fi, the router, the line, the provider, other networks, the server. Ask first: **does the router answer?** It stands in the middle. If it answers, your side is fine and you look outside. If it does not, you need not think about the provider at all.',
    'Before that, three questions cost nothing. **What exactly does not work?** One site or all? **For whom?** Only you, or the neighbour in the next room as well? **Since when, and what was changed then?** The answers often exclude more than any command.',
    'Then change **one** thing, and look again. If you restart the router, pull the cable and switch off the firewall all at once, and it works afterwards, then you know nothing. Next week it will happen again.',
    'And at the end write one line: what was seen, what it was, what helped. The next person will thank you, and it will probably be you.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Symptom', body: 'What somebody sees. “The page does not load.”' },
      { name: 'Cause', body: 'Why it is so. There is nearly always one, even if there are many symptoms.' },
      { name: 'Scope', body: 'Who and what is affected. The common point of all who are affected is the first suspect.' },
      { name: 'Ping', body: 'A small question to another device: are you there? It also measures the time until the answer.', term: 'icmp' },
      { name: 'Traceroute', body: 'A list of the routers on the way, made with packets that are allowed only one, two, three steps.', term: 'ttl' },
      { name: 'Known good', body: 'Something that certainly works, to compare with: another device, another cable, another name server.' },
    ] },
    'The layers give an order for the questions. From below: is there a link, is there an address, does the gateway answer, does something outside answer, do names work, does the program answer? Each step rests on those before it. If a later step succeeds, all earlier ones are proven as well, so one may begin in the middle and save time.',
    { type: 'code', language: 'text', title: 'Eighteen tools and their questions', code: 'What is set here?          ip, ipconfig, ifconfig\nWho are my neighbours?     arp, ip neigh\nDoes it answer?            ping\nWhich way does it go?      traceroute, tracert, mtr\nWhat does the name say?    nslookup, dig\nDoes the web server talk?  curl, wget\nWho listens, who speaks?   ss, netstat\nWhat is on the wire?       tcpdump, Wireshark\nHow much fits through?     iperf3, between two machines of mine\nWhat does my server offer? nmap, on machines of mine only', notes: [
      { line: 1, text: 'Begin here. Many faults are visible in the first ten seconds, such as an address that starts with 169.254.' },
      { line: 4, text: '`tracert` is the name under Windows. `mtr` repeats the list and counts losses.' },
      { line: 9, text: 'It fills the line on purpose. Agree with those who share it, and never aim it at servers of others without permission.' },
      { line: 10, text: 'A scan can disturb devices and can be against the law elsewhere. Keep to your own.' },
    ] },
  ],
  inside: [
    'A person calls: “The internet is broken.” Here is one way through, with five commands.',
    { type: 'walk', title: 'Halving the way', diagram: {
      label: 'From a laptop over the access point and router to the provider, a name server and a web server.',
      nodes: { laptop: ['Laptop', 0, 0, 'machines'], ap: ['Wi-Fi', 1, 0, 'connection'], router: ['Router', 2, 0, 'connection'], isp: ['Provider', 2, 1, 'connection'], dns: ['Name server', 1, 1, 'connection'], net: ['Other networks', 2, 2, 'connection'], web: ['Web server', 1, 2, 'code'] },
      links: ['laptop<>ap', 'ap<>router', 'router<>isp', 'isp<>dns', 'isp<>net', 'net<>web'],
    }, steps: [
      { title: 'First listen', body: '“All pages, or one?” All. “Also on your phone in the same Wi-Fi?” Yes. So it is not the laptop. That was free.', technical: 'Two devices with the same symptom shift the suspicion to what they share: Wi-Fi, router, line, name server.', at: ['laptop', 'ap'] },
      { title: 'What is set?', body: 'The laptop has the address 192.168.1.34 and the gateway 192.168.1.1. That looks healthy.', technical: '`ip addr` and `ip route`, or `ipconfig /all`. An address from 169.254.0.0/16 would mean that no DHCP server had answered.', at: ['laptop'] },
      { title: 'Test the middle', body: 'The router answers in 2 milliseconds. Laptop, Wi-Fi and router are innocent.', technical: '`ping 192.168.1.1`. If it stayed silent, the ARP table would be the next look: is there a hardware address for the gateway?', at: ['laptop', 'ap', 'router'] },
      { title: 'Test the second half', body: 'A well-known address outside answers in 14 milliseconds. So the line is up, and the way out and back works.', technical: 'Ping to an address, not to a name. Use the name server of your provider or a public one that is known to answer.', at: ['router', 'isp', 'net'] },
      { title: 'Now a name', body: 'The question for a name gets no answer. All pages begin with a name, and so none opens.', technical: '`nslookup example.com` runs into a timeout. The same question to another name server, `nslookup example.com 192.0.2.53`, tells whether the network or only this server is at fault. The address here is a placeholder.', at: ['laptop', 'dns'] },
      { title: 'One change, then look', body: 'In the router they enter another name server. The page opens. They write down what was done, and tell the provider that its server does not answer.', at: ['router', 'dns', 'web'] },
    ] },
    { type: 'code', language: 'text', title: 'Reading a ping (example)', code: '64 bytes from 203.0.113.9: icmp_seq=1 ttl=54 time=14.1 ms\n64 bytes from 203.0.113.9: icmp_seq=2 ttl=54 time=13.8 ms\n64 bytes from 203.0.113.9: icmp_seq=4 ttl=54 time=212 ms\n\n--- 203.0.113.9 ping statistics ---\n4 packets transmitted, 3 received, 25% packet loss, time 3004ms\nrtt min/avg/max/mdev = 13.8/80.0/212.0/93.4 ms', notes: [
      { line: 1, text: 'The answer arrived with a TTL of 54. If the sender started with 64, as many systems do, ten routers lie on the way back.' },
      { line: 3, text: 'Number 3 is missing, and number 4 took fifteen times as long. Loss and delay together point to a full queue or a bad radio link.' },
      { line: 6, text: 'Four packets are far too few to speak of 25%. Send a hundred before you believe a percentage.' },
      { line: 7, text: 'mdev says how much the times differ from each other. On a quiet line it is small.' },
    ] },
  ],
  deep: [
    ...simply(
      '**What silence means.** If a ping gets no answer, there are three possibilities: the device is not there, the way is broken, or somebody has decided not to answer pings. Many servers do that. So “no answer to a ping” is a hint and no proof. If the web page opens, the ping is not important.',
      '**What an error message means.** An answer that says “no” is better than silence. “Connection refused” means: the way works and something answered. Usually the machine is there and only the program does not run. A firewall that rejects can say the same. “No route to host” often means: your own network does not find it. “Name not known” means: do not blame the server, ask the name server.',
      '**When only large things fail.** Small messages get through, and long ones hang. That is an odd fault with one frequent cause: somewhere on the way fits less than usual, and the notice about it is being blocked. It often happens with a VPN.',
      '**When it only happens sometimes.** Write down when. Every day at two? Whenever it rains? As soon as the microwave runs? A pattern in time is the strongest clue you can get.',
      '**When you are stuck.** Explain the problem aloud to somebody, or to a rubber duck. In doing so you often notice the assumption that you have never tested.',
    ),
    ...technically(
      '**How many tests?** If each test halves the number of suspects, a few are enough:',
      { type: 'formula', tex: 'k = \\left\\lceil \\log_2 n \\right\\rceil', inputs: [
        { symbol: 'n', name: 'places where the fault could be', unit: '', min: 2, max: 1000, value: 20, step: 1 },
      ], result: { symbol: 'k', name: 'tests, if each one halves the rest', unit: '', of: (v) => Math.ceil(Math.log2(v.n)) }, say: (v, k) => `Testing one after the other would take ${Math.round(v.n / 2)} tests on average, and ${v.n - 1} at worst. Halving needs ${k}. Real suspects are not equally likely, so begin with what was changed last.` },
      '**Reading a traceroute.** Each line is a router that reported “time exceeded”. Three things are often misread. A line with stars is a router that does not answer, and harmless if later lines appear. A high time in the middle that is not there at the end is a router with low priority for such reports, and no delay for traffic. And only loss that **continues up to the last line** is loss on the way. The way back is not shown at all, and may be another.',
      { type: 'code', language: 'text', title: 'mtr after 100 rounds (example)', code: 'Host                 Loss%   Snt   Last    Avg   Best   Wrst\n1. 192.168.1.1        0.0%   100    1.9    2.1    1.4    9.8\n2. 198.51.100.1       0.0%   100    9.2    9.6    8.1   21.0\n3. 198.51.100.77     62.0%   100   10.1   10.4    9.0   18.3\n4. 203.0.113.5        0.0%   100   12.8   13.0   11.9   25.4\n5. 203.0.113.9        0.0%   100   14.0   14.2   13.1   27.7', notes: [
        { line: 4, text: 'It looks alarming and is not. Router 3 answers only some of the questions about itself. It passes on everything, or lines 4 and 5 would show loss as well.' },
        { line: 6, text: 'The last line counts. No loss and 14 ms: the way is healthy.' },
      ] },
      '**The states of a connection tell where it stops.** `ss -tn` on your computer shows `SYN-SENT` while the first packet waits for an answer: a firewall drops it, or the way back is missing. `ESTAB` with bytes in the send queue means that the other side has stopped confirming. On a server, `ss -ltn` shows whether a program listens at all, and on which address. `127.0.0.1:8080` can be reached only from the machine itself.',
      '**Timing a page.** `curl -o /dev/null -s -w "%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer}\\n" https://example.com` prints the time after the name, after TCP, after TLS and until the first byte. A large step says where to look: before the first number at the name server, between the third and the fourth at the program on the server.',
      '**The size of a packet.** On Linux, `ping -M do -s 1472 203.0.113.9` sends exactly 1,500 bytes: 1,472 of data, 8 of ICMP and 20 of IPv4, with the order not to cut it up. If that fails and `-s 1372` works, the smallest MTU on the way lies in between. Under Windows it is `ping -f -l 1472`.',
      '**A recording** settles arguments. If a SYN leaves your interface and nothing returns, the network or the other side is to blame. If a SYN-ACK arrives and your computer answers with RST, look at your own computer. Record at both ends if you can, and compare.',
      '**Escalating well.** When the fault lies in somebody else’s network, they need: source and destination address, time with time zone, what works and what does not, and a trace in both directions if possible. “It is slow” cannot be worked on.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Nine cases to practise', body: 'Somebody calls, you choose the tests, and at the end you see the shortest way.', to: '/networks/troubleshoot' },
      { title: 'A classroom', body: 'Thirty tablets, and only the last five get no address. The range for guests is used up. One look at the DHCP server is enough.', to: '/networks/troubleshoot/no-internet' },
      { title: 'A new firewall', body: 'Since Tuesday the printer is silent. On Tuesday something was changed. The rest is quickly done.', to: '/networks/troubleshoot/firewall-blocking' },
      { title: 'A circuit board', body: 'The same method with a multimeter: measure the supply first, then the middle of the signal path.', to: '/learn/debugging-hardware' },
    ] },
    { type: 'note', title: 'A worked fault: the login works, the list hangs', text: 'Since a company uses a VPN, people can log in to a server from home. But as soon as a long list should appear, the window freezes. What works? Name, ping, connection, login: all small packets. What fails? The first answer that fills a whole packet. So the suspicion is size. `ping -M do -s 1472` through the tunnel gets no answer, `-s 1352` does. The tunnel wraps each packet in another header, so less fits inside. The server sends packets of full size, a device on the way cannot pass them on and should report it, and a strict firewall drops the report. The sender waits and repeats for ever. They test one change: the tunnel tells both sides a smaller segment size. The list appears. Afterwards they also permit the ICMP message in the firewall, because that was the real mistake.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Six questions from the link up to the program, each with what may be at fault there.',
      nodes: { link: ['1 Link', 0, 0, 'matter'], address: ['2 Address', 1, 0, 'connection'], gateway: ['3 Gateway', 2, 0, 'connection'], outside: ['4 Outside', 2, 1, 'connection'], name: ['5 Name', 1, 1, 'connection'], program: ['6 Program', 0, 1, 'code'], size: ['Size and quality', 0, 2, 'connection'], notes: ['Your notes', 1, 2, 'logic'], change: ['The last change', 2, 2, 'logic'] },
      links: ['link>address', 'address>gateway', 'gateway>outside', 'outside>name', 'name>program', 'program>size', 'size>notes', 'change>notes'],
    }, components: [
      { id: 'link', name: '1 Link', purpose: 'Is there a connection at all?', how: 'The light at the plug, the Wi-Fi symbol, `ip link` or `ipconfig`.', technical: 'Also look at speed and error counters. A cable with a broken pair often still works, at 100 Mbit/s and not at 1 Gbit/s.', inputs: 'Cable or radio', outputs: 'Up or down', connects: 'Address', topic: 'network-media' },
      { id: 'address', name: '2 Address', purpose: 'Is the address right?', how: 'Address, mask and gateway must fit together. 169.254 at the front means: nobody has given me one.', inputs: 'DHCP or typed in', outputs: 'An address', connects: 'Gateway', topic: 'dhcp' },
      { id: 'gateway', name: '3 Gateway', purpose: 'Does the router answer?', how: '`ping` to the gateway. It is the middle of the way and the best first test.', technical: 'If it is silent, `ip neigh` or `arp -a` shows whether its hardware address was found.', inputs: 'Ping', outputs: 'Answer or silence', connects: 'Outside', topic: 'routing-switching' },
      { id: 'outside', name: '4 Outside', purpose: 'Does the way out work?', how: '`ping` to an address that is known to answer, then traceroute.', inputs: 'Ping', outputs: 'Times and losses', connects: 'Name', topic: 'data-across-internet' },
      { id: 'name', name: '5 Name', purpose: 'Is the name found, and correctly?', how: '`nslookup` or `dig`, first with your own name server and then with another.', inputs: 'A name', outputs: 'An address', connects: 'Program', topic: 'dns' },
      { id: 'program', name: '6 Program', purpose: 'Does the service itself answer?', how: '`curl -v` shows connection, certificate and status code line by line.', inputs: 'A request', outputs: 'An answer', connects: 'Server', topic: 'http-https' },
      { id: 'size', name: 'Size and quality', purpose: 'Is it only bad, and not dead?', how: 'Loss, delay, variation and the largest packet. This needs many measurements and some minutes.', inputs: 'A hundred pings', outputs: 'A distribution', connects: 'Notes', topic: 'network-performance' },
      { id: 'notes', name: 'Your notes', purpose: 'Keep you from walking in circles.', how: 'Time, test, result, conclusion. One line for each.', inputs: 'Observations', outputs: 'A way through', connects: 'Everybody after you', topic: 'network-operations' },
      { id: 'change', name: 'The last change', purpose: 'Is the first suspect.', how: 'New device, new rule, update, moved furniture. Ask kindly, or people will say “nothing was changed”.', inputs: 'Conversation', outputs: 'A suspicion', connects: 'Notes', topic: 'network-operations' },
    ] },
  ],
  system: [
    'The order in one picture. Enter at “gateway”, and go up or down from there.',
    { type: 'mermaid', label: 'A flowchart: ask for the scope, test the gateway, then outside, then the name, then the service, each with the next place to look.', caption: 'Four tests separate six places.', code: `flowchart TB
  A["One device or all?<br/>What was changed?"] --> B{"Gateway answers?"}
  B -->|no| C["Link, address, ARP,<br/>Wi-Fi, cable"]
  B -->|yes| D{"Address outside answers?"}
  D -->|no| E["Router, line, provider:<br/>traceroute"]
  D -->|yes| F{"Name is found?"}
  F -->|no| G["Name server"]
  F -->|yes| H{"curl gets an answer?"}
  H -->|no| I["Firewall, port,<br/>service, size of packets"]
  H -->|yes| J["Browser, proxy,<br/>or it is slow: measure"]` },
    'Every arrow is an “if”. Whoever keeps to them never repairs something that was not broken.',
  ],
  security: [
    'Looking for faults gives you a deep view into a network. Some rules protect others, and you.',
    { type: 'concepts', items: [
      { name: 'Only where you are responsible', body: 'Scan and record only on your own devices, or with written permission that names time and scope.' },
      { name: 'Do not switch protection off “to test”', body: 'If you suspect the firewall, read its log or add one narrow rule for a few minutes. Set an alarm so that you remove it again.' },
      { name: 'Recordings are confidential', body: 'They contain addresses, names and sometimes passwords. Delete them when the fault is found.' },
      { name: 'A fault can be an attack', body: 'Two devices with the same address, a name that leads to another place, or a sudden flood can have harmless reasons, or not. If something does not fit, keep the logs and ask somebody.', term: 'spoofing' },
      { name: 'Mind the caller', body: 'Somebody who asks for passwords, “because of the fault”, is not from the help desk.' },
    ] },
  ],
  takeaways: [
    'Ask first: what exactly, for whom, since when, and what was changed?',
    'Test in the middle. One success proves everything below it.',
    'Change one thing, look again, and write it down.',
    'Silence is a hint, and an error message is a clue. Only loss up to the last hop counts.',
    'Scan and record only where you are responsible.',
  ],
  check: { questions: [
    ask('first', 'choice', 'Nothing loads on your laptop, and the phone in the same Wi-Fi works. Where do you look first?',
      wrong('At the provider', 'The phone uses the same line and works.'),
      wrong('At the router', 'It serves the phone without trouble.'),
      right('At the laptop: address, gateway, name server', 'The difference between the two devices is the suspect.')),
    ask('stars', 'concept', 'In a traceroute, line 5 shows only stars, and lines 6 to 9 answer normally. What does it mean?',
      wrong('Packets are lost at router 5', 'Then nothing could arrive behind it.'),
      right('Router 5 does not report, but it passes traffic on', 'Many routers send few or no such reports, and no harm is done.'),
      wrong('The route has a loop', 'In a loop, the same routers would appear again and again.')),
    ask('refused', 'choice', 'curl says “connection refused”. What do you know?',
      right('The way works, and most likely nothing listens on this port', 'The refusal is an answer. Look at the service first, then for a firewall that rejects.'),
      wrong('The name is wrong', 'A name was found, or there would be another message.'),
      wrong('The internet line is down', 'Then no answer at all would come back.')),
    ask('three', 'scenario', 'A colleague has restarted the router, changed the cable and switched off the firewall. Now it works. What now?',
      wrong('Leave it like that and be glad', 'The firewall is off, and nobody knows the cause.'),
      right('Switch the firewall on again and test. Then undo the other changes one by one', 'Only so do you learn which change helped, and the protection comes back first.'),
      wrong('Restart everything once more', 'That would wipe out the last traces.')),
    ponder('order', 'practice', 'On your own computer, answer in five commands: which address, which gateway, does it answer, does a name resolve, does a web server answer? Write down what a healthy result looks like.', 'On Linux: `ip addr`, `ip route`, `ping -c 4` with the gateway, `dig example.com`, `curl -I https://example.com`. On Windows: `ipconfig`, `ping` with the gateway, `nslookup example.com`, `curl -I https://example.com`, where the first shows both address and gateway. Healthy is: a private address that fits the mask, a gateway in the same network, answers within a few milliseconds and without loss, an address for the name with status NOERROR, and a status line that begins with 200 or 301. Keep the results. They are your baseline for the day when something fails.'),
    ponder('sometimes', 'concept', 'A video call breaks up once or twice an hour. How do you proceed, if everything looks fine whenever you test?', 'Let something measure for you: a ping every second to the gateway and another to an address outside, both with times and written to a file, for a few hours. Note the moments when the call breaks up. If both pings show loss at that moment, the fault lies at home, probably in the Wi-Fi. If only the outer one does, it lies behind the router: a full line or the provider. Then look for what happens at the same time: a backup, a microwave, a neighbour. A rare fault is found by recording and not by watching.'),
  ] },
  related: [
    { label: 'Repair a broken network', to: '/lab/networking/broken-network', why: 'Three faults on one bench, with few tests.' },
    { label: 'Nine cases', to: '/networks/troubleshoot', why: 'Choose the tests yourself.' },
    { label: 'The tools, one by one', to: '/networks/tools', why: 'Commands, example outputs, and what they do not say.' },
    { label: 'NAT, ICMP and MTU', to: '/learn/nat-icmp-and-mtu', why: 'Why large packets vanish without a word.' },
    { label: 'Wi-Fi that fails', to: '/learn/wifi-security-and-troubleshooting', why: 'When the first hop is made of air.' },
    { label: 'Linux tools', to: '/learn/linux-tools', why: 'When the server is slow and not the network.' },
  ],
  references: [
    cite('manPing', 'What ping measures, its options for size, and the summary with mdev.'),
    cite('manTraceroute', 'How a trace works, and why some routers stay silent.'),
    cite('mtr', 'Tracing and pinging combined.'),
    cite('manSs', 'Sockets with states and queues.'),
    cite('curlMan', 'Printing the times of a request.'),
    cite('nmapLegal', 'Why scanning networks of others can have legal consequences.'),
  ],
} satisfies Lesson
