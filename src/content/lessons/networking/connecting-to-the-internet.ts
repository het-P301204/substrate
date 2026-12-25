import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'connecting-to-the-internet',
  intro: {
    what: 'When you choose a network and open a page, your device goes through a fixed series of steps: join the network, get an address, find the way out, look up a name, open a connection, agree on secrets, and ask for the page.',
    why: 'The internet has no central office that knows where everyone is. Each device has to introduce itself and find its way, using a handful of simple agreements called protocols.',
    problem: 'Your device arrives knowing nothing: not its own address, not the router’s, not where the website lives. In about a second it has to learn all of this, and check that nobody is lying.',
    where: 'Every time a phone joins Wi-Fi, a laptop wakes up, a TV starts an app, or a smart plug is switched on.',
    engineer: '“The internet is not working” can mean ten different things. If you know the steps, you can find the one that failed.',
  },
  simple: [
    { type: 'statement', text: 'You arrive in a strange city, at night, with a letter to deliver to someone you know only by name.' },
    'First you need somewhere to stay, so that replies can reach you. You go to a hotel, and the desk gives you a **room number**. It is yours for now, not for ever.',
    'Then you ask at the desk: “Where do I hand in post for the rest of the world?” They point to the **mail room** downstairs. You do not need to know how it works. You only need to know where it is.',
    'Your letter says “for Alice’s Bookshop”, but the post needs a street address. So you look the name up in a **directory**. Now you can write the address on the envelope.',
    'Before sending anything private, you make sure the shop is really the shop, and agree on a **secret code** so that nobody on the way can read it. Only then do you send your question. The answer comes back to the hotel, and the desk brings it to your room.',
    'Your device does all of that in the time it takes you to blink a few times.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'IP address', body: 'A number that says where a device is on the network. It can change when you move, like a room number.', term: 'ip' },
      { name: 'Router', body: 'The device that joins your network to others. Everything for the outside world goes through it.', term: 'router' },
      { name: 'Packet', body: 'A small parcel of data with a from-address and a to-address. Large things are sent as many packets.', term: 'packet' },
      { name: 'DHCP', body: 'The hotel desk. It lends your device an address and tells it where the router and the directory are.', term: 'dhcp' },
      { name: 'DNS', body: 'The directory. It turns a name into an IP address.', term: 'dns' },
      { name: 'Port', body: 'A number that says which program on a device a packet is for. Secure web pages use 443.', term: 'port' },
    ] },
    'These protocols are stacked in **layers**. Each one does a single job and trusts the one below for the rest. The web page does not care whether the packets went by Wi-Fi or by cable, and Wi-Fi does not know that it is carrying a web page.',
  ],
  inside: [
    { type: 'walk', title: 'From joining to a page', diagram: {
      label: 'A phone, an access point and router with a DHCP service, a DNS server and a web server.',
      nodes: { phone: ['Phone', 0, 1, 'machines'], ap: ['Access point', 1, 0, 'connection'], router: ['Router', 1, 1, 'connection'], dhcp: ['DHCP service', 1, 2, 'connection'], dns: ['DNS server', 2, 0, 'connection'], internet: ['The internet', 2, 1, 'connection'], server: ['Web server', 2, 2, 'code'] },
      links: ['phone<>ap: radio', 'ap<>router', 'phone<>router', 'router<>dhcp', 'router<>internet', 'internet<>dns', 'internet<>server'],
      frames: [{ name: 'Your home', from: [0, 0], to: [1, 2] }],
    }, steps: [
      { title: 'Join the network', body: 'The phone finds the network by name, proves that it knows the password without sending it, and agrees on keys for the radio link.', technical: 'Scanning, authentication and association, then the [[fourway]]. After this, frames can flow, but the phone still has no IP address.', at: ['phone', 'ap'] },
      { title: 'Get an address', body: 'It calls out to everyone: “Is there anybody who can give me an address?” The router answers with one, and says who to ask for names.', technical: 'DHCP discover, offer, request, acknowledge. The first is broadcast, because the phone knows no addresses yet. The lease includes the address, the subnet mask, the [[gateway]], the DNS servers and an expiry time.', at: ['phone', 'router', 'dhcp'] },
      { title: 'Find the router’s hardware address', body: 'On the local network, devices are reached by a different, built-in number. The phone asks: “Who has the router’s address?” and the router replies.', technical: 'ARP maps the gateway’s IPv4 address to its [[mac-address]]. In IPv6, neighbour discovery does the same job.', at: ['phone', 'router'] },
      { title: 'Look up the name', body: 'You typed a name, but packets need a number. The phone asks a name server and gets the web server’s address back.', technical: 'A query to a recursive resolver, usually over UDP port 53, or encrypted over TLS or HTTPS. The resolver walks down from the root unless the answer is already in its cache.', at: ['phone', 'router', 'internet', 'dns'] },
      { title: 'Open a connection', body: 'The phone knocks: “Can we talk?” “Yes, can you hear me?” “Yes.” Both sides now agree that they are connected.', technical: 'The TCP three-way handshake: SYN, SYN-ACK, ACK. It takes one round trip before any data can be sent.', at: ['phone', 'router', 'internet', 'server'] },
      { title: 'Agree on secrets', body: 'The server shows a certificate that proves who it is, and the two agree on a key. From here on, nobody in between can read what they say.', technical: 'A TLS 1.3 handshake: one more round trip, with an ephemeral key exchange and a certificate that chains to an authority the phone already trusts.', at: ['phone', 'internet', 'server'] },
      { title: 'Ask for the page', body: 'At last: “Please send me the front page.” The page arrives in many packets, which the phone puts back in order and draws.', technical: 'An HTTP request inside the encrypted connection. HTTP/3 goes further and runs over QUIC, which merges the transport and TLS handshakes to save a round trip.', at: ['phone', 'router', 'internet', 'server'] },
    ] },
    'Here is the same conversation as a list of messages, from top to bottom.',
    { type: 'mermaid', label: 'A sequence of messages between phone, router, name server and web server, from DHCP to the page.', caption: 'Count the round trips. Each one costs the time it takes to reach the other side and come back.', code: `sequenceDiagram
  participant P as Phone
  participant R as Router
  participant N as Name server
  participant W as Web server
  P->>R: Can anyone give me an address?
  R-->>P: Use 192.168.1.23, for one day
  P->>R: Who has 192.168.1.1?
  R-->>P: I do, here is my hardware address
  P->>N: Where is example.com?
  N-->>P: At 203.0.113.10
  P->>W: Hello, can we talk?
  W-->>P: Yes
  P->>W: Prove who you are, and here is half a key
  W-->>P: My certificate, and the other half
  P->>W: The front page, please (encrypted)
  W-->>P: Here it is (encrypted)` },
  ],
  deep: [
    ...simply(
      'Your home probably has one address on the internet, but ten devices. How can they share? The router plays receptionist. When your phone sends something out, the router writes **its own** address on the envelope and makes a note of who really sent it. When the answer comes, it checks the note and passes it on. This is called [[nat|address translation]].',
      'Why does a page on the other side of the world feel slower, even with a fast connection? Because of distance. Nothing travels faster than light, and light in glass takes about a tenth of a second to go halfway around the world and back twice that. Several of the steps above need a trip there and back, and they cannot be done at the same time.',
      { type: 'expand', title: 'Then how do big websites feel so quick?', text: 'They keep copies all over the world. When you look up the name, you are given the address of a copy near you. Your device also remembers names and connections, so the second page needs far fewer steps than the first.' },
    ),
    ...technically(
      'The time to the first byte of a new secure page is dominated by round trips, not by bandwidth:',
      { type: 'formula', tex: 't = t_{DNS} + 3\\,RTT + \\frac{8\\,S}{B}', inputs: [
        { symbol: 't_DNS', name: 'name lookup', unit: 's', min: 0.001, max: 0.2, value: 0.02, log: true },
        { symbol: 'RTT', name: 'round trip to the server', unit: 's', min: 0.002, max: 0.4, value: 0.04, log: true },
        { symbol: 'S', name: 'size of the page', unit: 'B', min: 1e3, max: 1e7, value: 1e5, log: true },
        { symbol: 'B', name: 'speed of the connection', unit: 'bit/s', min: 1e6, max: 1e9, value: 1e8, log: true },
      ], result: { symbol: 't', name: 'time until the page has arrived', unit: 's', of: (v) => v.t_DNS + 3 * v.RTT + (8 * v.S) / v.B }, say: (v, t) => { const share = Math.round((100 * 8 * v.S) / v.B / t); return share < 30 ? `Moving the data is only ${share}% of it. A faster connection would hardly help. A closer server would.` : `Moving the data is ${share}% of the time, so bandwidth matters here.`; } },
      'The three round trips are TCP, TLS 1.3 and the request itself. The model is optimistic, because TCP starts slowly and speeds up only as acknowledgements return, so large pages need more trips.',
      'Two sets of addresses change in different ways along the path. The **IP** addresses name the two ends and stay the same all the way, apart from translation at your router. The **MAC** addresses name only the next hop, and are replaced at every router. A device decides between “deliver locally” and “send to the gateway” by comparing the destination with its own subnet mask.',
      { type: 'code', language: 'bash', title: 'See each step on your own computer', code: 'ipconfig /all            # your lease (Linux: ip addr)\narp -a                   # hardware addresses you have learned\nnslookup example.com     # ask the name server\nping 192.168.1.1         # can you reach your router?\ntracert example.com      # every router on the way\ncurl -v https://example.com   # connection, TLS and HTTP', notes: [
        { line: 1, text: 'Look for the address, the default gateway, the DNS servers, and when the lease ends. An address starting with 169.254 means that no DHCP server answered.' },
        { line: 2, text: 'The list holds only devices on your own network. Nothing beyond the router will ever be in it.' },
        { line: 4, text: 'Use the gateway address from the first command. If this works and websites do not, the problem is further out.' },
        { line: 5, text: 'On Linux and macOS the command is traceroute. Some routers do not answer, which shows as a star and is normal.' },
      ] },
      { type: 'expand', title: 'What about IPv6?', text: 'IPv6 addresses are long enough for every device to have a public one, so translation is not needed. A device can build its own address from the prefix that the router announces, without DHCP. Most networks today run both versions side by side, and devices try both and keep whichever answers first.' },
    ),
    { type: 'compare', id: 'tcp-udp' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'When you leave home, the phone changes to the mobile network and gets a completely new address. Connections that support it can carry on. Others have to start again.', to: '/how-things-work/smartphone' },
      { title: 'Hotel Wi-Fi', body: 'You are given an address straight away, but every page leads to a login screen until you accept. The network lets DHCP and DNS through, and holds back the rest.' },
      { title: 'Smart home', body: 'A new smart plug has no keyboard. During setup, your phone passes it the network name and password, often over Bluetooth, and then it goes through the same steps.', to: '/how-things-work/smart-bulb' },
      { title: 'Server', body: 'Servers usually have a fixed address instead of a borrowed one, because clients have to find them.' },
    ] },
  ],
  parts: [
    'In a typical home, one box plays several of these roles. Here they are, taken apart.',
    { type: 'explorer', diagram: {
      label: 'The services that a device meets on the way to a web server.',
      nodes: { device: ['Your device', 0, 0, 'machines'], dhcp: ['DHCP server', 1, 0, 'connection'], gateway: ['Default gateway', 1, 1, 'connection'], nat: ['NAT and firewall', 1, 2, 'connection'], resolver: ['DNS resolver', 2, 1, 'connection'], provider: ['Internet provider', 2, 2, 'connection'], server: ['Web server', 2, 3, 'code'] },
      links: ['device<>dhcp', 'device<>gateway', 'gateway<>nat', 'gateway<>resolver', 'nat<>provider', 'provider<>server'],
    }, components: [
      { id: 'device', name: 'Your device', purpose: 'Asks all the questions.', how: 'Its operating system runs through the steps by itself, and remembers the answers for a while.', inputs: 'A name you typed', outputs: 'Packets', connects: 'The local network', common: 'Phone, laptop, TV, light bulb', topic: 'networking-fundamentals' },
      { id: 'dhcp', name: 'DHCP server', purpose: 'Lends out addresses.', how: 'Keeps a list of free addresses. When a loan ends without being renewed, the address goes back on the list.', technical: 'Clients try to renew at half the lease time, which is why most never notice it expiring.', inputs: 'A broadcast request', outputs: 'An address, mask, gateway and DNS servers', connects: 'Everything on the local network', common: 'Built into the home router', topic: 'dhcp' },
      { id: 'gateway', name: 'Default gateway', purpose: 'The way out.', how: 'If the destination is not on your own network, the packet goes here.', technical: 'It looks up the longest matching prefix in its routing table and forwards the packet, reducing its time-to-live by one.', inputs: 'Packets for elsewhere', outputs: 'The same packets, one hop closer', connects: 'Your network and the next', common: 'Often 192.168.1.1 or 192.168.0.1', topic: 'routing-switching' },
      { id: 'nat', name: 'NAT and firewall', purpose: 'Shares one address, and blocks strangers.', how: 'Rewrites the sender’s address on the way out and remembers it for the answer. A packet that nobody asked for has no note, so it is dropped.', technical: 'Entries are keyed by addresses and ports. Translation alone is not a security feature. The stateful firewall is what enforces the policy.', inputs: 'Packets with private addresses', outputs: 'Packets with the public address', connects: 'Gateway and provider', common: 'In almost every home router', topic: 'nat' },
      { id: 'resolver', name: 'DNS resolver', purpose: 'Finds the number behind a name.', how: 'Asks around on your behalf and keeps the answer for the next person.', technical: 'It follows referrals from the root to the top-level domain to the authoritative server, and caches each answer for the time given with it.', inputs: 'A name', outputs: 'An address', connects: 'Your device and the DNS tree', common: 'Run by your provider or a public service', topic: 'dns' },
      { id: 'provider', name: 'Internet provider', purpose: 'Joins your home to the rest.', how: 'Carries your packets to its own network, and from there to others.', technical: 'Networks exchange reachability using the Border Gateway Protocol (BGP), and meet at internet exchanges.', inputs: 'Packets from your router', outputs: 'Packets to other networks', connects: 'Your router and the backbone', common: 'By fibre, cable, or mobile network', topic: 'internet-backbone' },
      { id: 'server', name: 'Web server', purpose: 'Has what you want.', how: 'A computer that waits for requests and answers them.', technical: 'It listens on TCP port 443, and on UDP port 443 for HTTP/3.', inputs: 'Requests', outputs: 'Pages, pictures and data', connects: 'The internet', common: 'In a data centre, often behind a nearby cache', topic: 'servers' },
    ] },
  ],
  system: [
    'All of these steps rest on lessons you have met elsewhere. The radio link is Wi-Fi. The packets are bytes in RAM. The encryption is arithmetic in a CPU.',
    { type: 'mermaid', label: 'Four layers: application, transport, internet and link, each wrapping the one above.', caption: 'Each layer puts the one above it in an envelope of its own. At the other end they are opened in the opposite order.', code: `flowchart TB
  A["Application: HTTP, DNS<br/>what is being said"] --> T["Transport: TCP, UDP<br/>which program, and is it all there?"]
  T --> I["Internet: IP<br/>which device, anywhere"]
  I --> L["Link: Wi-Fi, Ethernet<br/>the next hop"]` },
    'Because the layers do not depend on each other’s details, Wi-Fi can improve without any change to the web, and new kinds of application can be invented without asking anyone who runs a cable.',
  ],
  security: [
    'Several of these protocols come from a time when everyone on the network knew each other. They believe whatever they are told. Modern security assumes that they might be lied to.',
    { type: 'concepts', items: [
      { name: 'A false helper', body: 'On an open network, another device could answer the request for an address and name itself as the router. Managed switches allow such answers from one place only.' },
      { name: 'A false answer to ARP', body: 'Any device can claim to have the router’s address and put itself in the middle. It will still see only scrambled data if the connection uses TLS.' },
      { name: 'A false name', body: 'A forged DNS answer sends you to the wrong server. The certificate check then fails, and your browser warns you. That warning deserves to be taken seriously.' },
      { name: 'What remains visible', body: 'Even with encryption, networks along the way can see which addresses you talk to, when, and how much. Often they see the site’s name as well, but not the page or what you typed.' },
    ] },
  ],
  takeaways: [
    'Getting online is a series of steps: join, get an address, find the router, look up the name, connect, agree on secrets, ask.',
    'DHCP lends your device an address. DNS turns names into addresses.',
    'IP addresses name the two ends of a conversation. MAC addresses name only the next hop.',
    'Distance costs time. Each round trip adds a delay that a faster connection cannot remove.',
    'The network itself is not trusted. TLS checks who is at the far end and keeps the contents private.',
  ],
  check: { questions: [
    ask('no-dns', 'choice', 'Which step turns “example.com” into a number?',
      wrong('DHCP', 'DHCP tells your device where to find a name server. It does not look up names.'),
      right('DNS', 'The Domain Name System is the directory of the internet.'),
      wrong('ARP', 'ARP finds hardware addresses on the local network only.')),
    ask('local', 'choice', 'Your phone sends a packet to a server in another country. Whose hardware (MAC) address is on the Wi-Fi frame?',
      wrong('The server’s', 'MAC addresses matter only on the local link. Your phone never learns the server’s.'),
      right('That of your own router', 'The frame only has to reach the next hop. The IP address inside names the final destination.'),
      wrong('None, only an IP address is needed', 'Wi-Fi and Ethernet both need hardware addresses to deliver a frame.')),
    ask('diagnose', 'scenario', 'You can open a page by typing its IP address, but not by typing its name. What is broken?',
      right('Name lookup', 'The connection itself is clearly fine. Try another DNS server, or check the settings that DHCP gave you.'),
      wrong('The Wi-Fi', 'Then the page would not open by address either.'),
      wrong('The website', 'It has just answered you.')),
    ponder('why-steps', 'concept', 'Why does the server send a certificate, when your device has already looked up its address?', 'An address only says where to go, not who is there. The directory could have been tampered with, or someone on the way could be answering instead. The certificate is signed by an authority that your device already trusts, and only the real owner of the name has the matching secret key.'),
    ponder('own-lease', 'practice', 'Find your computer’s IP address and default gateway. What can you tell from them?', 'The address probably starts with 192.168, 10 or 172.16 to 31. Those ranges are private: they work only inside your own network, and your router translates them. The gateway usually shares the first three numbers with your address, because both are on the same local network.'),
  ] },
  related: [
    { label: 'Packet journey', to: '/lab/packet', why: 'Send a message and see what each stop on the way can read.' },
    { label: 'Wi-Fi router', to: '/how-things-work/wifi-router', why: 'The box that plays half of the roles in this lesson.' },
  ],
  references: [
    cite('dhcp', 'The four messages that lend an address.'),
    cite('arp', 'How a hardware address is found.'),
    cite('dns', 'How names are organised and looked up.'),
    cite('tcp', 'The three-way handshake.'),
    cite('tls', 'The handshake that needs one round trip, and certificates.'),
    cite('nat', 'How one public address is shared.'),
    cite('privateAddresses', 'The address ranges reserved for private networks.'),
    cite('http', 'Requests and responses on the web.'),
  ],
} satisfies Lesson
