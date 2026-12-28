import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'vpn-and-tunnels',
  intro: {
    what: 'A [[tunnel]] carries packets inside other packets. A virtual private network, or [[vpn|VPN]], is a tunnel with encryption and a check of who may enter. It joins two places as if a cable ran between them.',
    why: 'Offices, homes and servers are far apart, and a cable of your own costs a fortune. The internet is already there. With a tunnel you can use it without showing it what you carry.',
    problem: 'VPNs are advertised as a cloak that makes you invisible and safe. That is not what they are. A VPN changes **who** can see your traffic. It does not make seeing impossible.',
    where: 'On laptops of people who work from home, between branches of a company, between a phone and a home server, and in the offers of many commercial services.',
    engineer: 'Tunnels are simple in idea and full of surprises in practice: a list opens, a long page hangs, names go astray. If you can picture the packet inside the packet, you can explain all of them.',
  },
  simple: [
    { type: 'statement', text: 'You want to send a letter to a friend in another branch of your company. You put it into the internal envelope. Then you put this envelope into a second one, addressed to the post room of the branch.' },
    'The public post sees only the outer envelope: from your post room to that post room. It does not know who writes to whom inside, nor what. At the other end the outer envelope is opened, and the inner one continues by internal mail.',
    'This is a VPN. Your computer packs each finished [[packet]] into another one, encrypts the inner one, and sends it to the **gateway** of the company. The gateway unpacks it and passes it on. For the servers inside, you seem to sit in the office.',
    'Now look closely at who knows what. The café with the Wi-Fi sees that you talk to a gateway, and how much. Not what, nor with whom. But the gateway sees everything that the café would have seen before. You have not made the observer disappear. You have **chosen another one**.',
    'So three things have to be kept apart. **Encryption**: nobody on the way can read the content. **Privacy**: as few as possible learn what you do. **Anonymity**: nobody knows that it was you. A VPN gives the first on part of the way. It moves the second to its operator. The third it does not give. You still sign in with your name, and your browser is still recognisable.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Encapsulation', body: 'Putting a whole packet into the payload of another.', term: 'encapsulation' },
      { name: 'Gateway', body: 'The end of the tunnel that unpacks and passes on.' },
      { name: 'Site to site', body: 'Two gateways join two networks. The computers behind them know nothing about it.' },
      { name: 'Remote access', body: 'One device joins a network from outside. A program on it does the packing.' },
      { name: 'Full tunnel', body: 'All traffic goes through the VPN.' },
      { name: 'Split tunnel', body: 'Only traffic for the company goes through it, everything else directly.', term: 'split-tunnel' },
      { name: 'Kill switch', body: 'A rule that lets nothing out if the tunnel is down.' },
      { name: 'Leak', body: 'Traffic that goes beside the tunnel by mistake, often names or IPv6.' },
      { name: 'Proxy', body: 'A computer that makes connections in your name, for one program and not for all. SOCKS is a common language for it.' },
    ] },
    { type: 'table', id: 'private-ways' },
    'A **private network** in the strict sense uses lines that are rented for one customer only. It separates traffic, but separation is not encryption. The operator of the lines could still read it.',
  ],
  inside: [
    'Ada sits in a café and opens the internal page `wiki.corp.example`. Her laptop has a tunnel to the company.',
    { type: 'walk', title: 'A packet in a packet', diagram: {
      label: 'A laptop with a tunnel interface, the café’s Wi-Fi, the internet, the company’s gateway and an internal server.',
      nodes: { app: ['Browser', 0, 0, 'code'], tun: ['Tunnel interface', 1, 0, 'logic'], card: ['Wi-Fi card', 1, 1, 'connection'], cafe: ['Café and provider', 2, 1, 'connection'], gate: ['Company gateway', 2, 2, 'logic'], wiki: ['Wiki server', 2, 3, 'code'], names: ['Company’s name server', 1, 2, 'connection'] },
      links: ['app<>tun', 'tun<>card', 'card<>cafe', 'cafe<>gate', 'gate<>wiki', 'gate<>names'],
    }, steps: [
      { title: 'An ordinary packet', body: 'The browser wants to reach 10.20.0.8 and sends a packet as always. The routing table of the laptop says: this goes to the tunnel interface.', technical: 'The interface looks like a network card, and is only a program. The packet has source 10.99.0.7, the address inside the tunnel, and target 10.20.0.8.', at: ['app', 'tun'] },
      { title: 'Packed and sealed', body: 'The VPN program encrypts the entire packet, with addresses and all. Around it goes a new one: from the laptop in the café to the gateway.', technical: 'In WireGuard: choose the peer by the target address, encrypt with ChaCha20-Poly1305, put a 16-byte header in front, send it by UDP. The outer source is the café’s private address.', at: ['tun', 'card'] },
      { title: 'Past the others', body: 'The café, its provider and all networks after them carry a parcel that they cannot open. They see its target, its size and the time.', technical: 'The outer packet is translated by the café’s router like any other. This is why most tunnels use UDP or TCP: a router with [[nat|NAT]] needs ports.', at: ['card', 'cafe', 'gate'] },
      { title: 'Unpacked and checked', body: 'The gateway has the right key. It checks that the parcel is genuine and that Ada may use this inner address. Then it passes the inner packet on.', technical: 'A packet with an inner source that does not belong to this key is dropped. The firewall behind the gateway decides which servers this person may reach.', at: ['gate'] },
      { title: 'Inside, nothing special', body: 'The wiki sees a packet from 10.99.0.7 and answers. The way back is the same in reverse.', at: ['gate', 'wiki'] },
      { title: 'And the name?', body: 'For all of this, the laptop had to know what `wiki.corp.example` means. It must ask the company’s name server through the tunnel, and not the café’s.', technical: 'If the question goes to the café’s resolver, it fails, and it tells the café which internal name you were looking for. That is a DNS leak.', at: ['app', 'names'] },
    ] },
  ],
  deep: [
    ...simply(
      '**All of it, or only some?** With a full tunnel, even your music goes to the company and from there out into the world. The company sees it, and its line carries it. In return, your traffic is protected from the café as well. With a split tunnel only what belongs to the company goes through. It is faster and more private for you, but your laptop then has one foot in each network.',
      '**What if the tunnel breaks?** The laptop would quietly use the ordinary way again, and you would not notice. For company addresses it simply fails. For everything else it goes out in the open. If that must not happen, a **kill switch** closes everything that does not go through the tunnel.',
      '**VPN, proxy, Tor.** A proxy works for one program, and usually does not encrypt the way to it. A VPN takes the whole computer to **one** place, whose operator sees both ends. **Tor** passes your traffic through **three** volunteers’ computers in a row, wrapped three times. The first knows you and not the target, the last knows the target and not you. That is much closer to anonymity, and slower. It too ends when you sign in with your name.',
      '**What a commercial VPN is good for.** It hides your traffic from the network that you are in, and shows websites another address. It does not stop viruses, does not stop you from giving your password to a false page, and cannot prove that it keeps no records. You have to trust it as you would otherwise trust your provider.',
    ),
    ...technically(
      { type: 'table', id: 'tunnel-protocols' },
      '**WireGuard** knows peers and keys. Each peer has a public key and a list of inner addresses that it may use. There is nothing to negotiate, since the cryptography is fixed. A configuration with invented addresses and without keys:',
      { type: 'code', language: 'ini', title: 'WireGuard on Ada’s laptop, a split tunnel', code: '[Interface]\nPrivateKey = <private key>\nAddress = 10.99.0.7/32\nDNS = 10.20.0.53\n\n[Peer]\nPublicKey = <public key of the gateway>\nEndpoint = 203.0.113.40:51820\nAllowedIPs = 10.20.0.0/16\nPersistentKeepalive = 25', notes: [
        { line: 2, text: 'Made on this laptop and never sent anywhere. The gateway only gets the public key.' },
        { line: 4, text: 'Names are to be asked here. Whether really all go there depends on the system: test it.' },
        { line: 9, text: 'Two meanings in one line: these targets go into the tunnel, and packets that come out of it may have only these sources. `0.0.0.0/0, ::/0` would make it a full tunnel for both families.' },
        { line: 10, text: 'An empty packet every 25 s keeps the entry in the café’s router alive.' },
      ] },
      '**IPsec** protects IP packets themselves, and is a set of standards. IKEv2 agrees on keys over UDP port 500, and moves to 4500 if there is a NAT on the way. ESP then carries the data. In **tunnel mode** the whole packet is wrapped, in **transport mode** only its content. **OpenVPN** uses TLS for the keys and its own format for the data, over UDP or TCP. **GRE** and **L2TP** only wrap and protect nothing. L2TP is therefore combined with IPsec. **SSH** can forward single ports (`ssh -L`) or act as a SOCKS proxy (`ssh -D`), which is enough to reach one web page on a distant server.',
      '**The packet grows.** The outer headers take room, so the inner packet has to be smaller, or it does not fit. If something on the way silently drops what is too large, small things work and long lists hang.',
      { type: 'formula', tex: 'M_{in} = M - h_{IP} - 8 - 32', inputs: [
        { symbol: 'M', name: 'largest packet on the way', unit: 'B', min: 1280, max: 1500, value: 1500, step: 4 },
        { symbol: 'h_IP', name: 'outer IP header (20 for IPv4, 40 for IPv6)', unit: 'B', min: 20, max: 40, value: 40, step: 20 },
      ], result: { symbol: 'M_in', name: 'largest packet inside a WireGuard tunnel', unit: 'B', of: (v) => v.M - v.h_IP - 40 }, say: (_, m) => `8 bytes are for UDP, 32 for WireGuard. ${m} bytes are left. ${m === 1420 ? 'This is the usual setting: it fits over IPv4 and IPv6.' : m < 1280 ? 'IPv6 inside needs at least 1,280, so this tunnel could not carry it whole.' : `Anything larger has to be cut or announced as too large.`}` },
      '**TCP in TCP** is best avoided. If the outer connection loses a packet, it repeats it, and the inner one, which waits in vain, repeats it too. Both slow down together. Use UDP outside, unless a network lets nothing but TCP port 443 through.',
    ),
  ],
  world: [
    'A worked fault. “Since we have the new VPN I can log in to the server. But as soon as a long list appears, the window freezes.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Names, keys and rules work, or there would be no login. Small things pass, large ones do not. That is a pattern with a name.' },
      { name: 'What you test', body: 'On Windows, `ping -f -l 1372 10.20.0.8` through the tunnel answers. With 1,392 nothing comes back, not even an error. 1,372 plus 28 bytes of headers are 1,400.' },
      { name: 'What it was', body: 'On the provider’s line, only 1,460 bytes fit, and a firewall swallowed the message “too large”. The tunnel’s limit was set from 1,420 to 1,380, and the list appeared. The better cure is to let these ICMP messages through.' },
    ] },
    { type: 'examples', items: [
      { title: 'Two offices', body: 'Two gateways, one tunnel, and different address ranges on both sides. If both use 192.168.1.0/24, no router can tell which one is meant.', to: '/networks/projects/vpn-architecture' },
      { title: 'Your own server at home', body: 'A small WireGuard on a Raspberry Pi lets your phone see the photos at home, with a single UDP port open. Far better than opening the photo program to the world.', to: '/how-things-work/case-studies/raspberry-pi-5' },
      { title: 'A technician and a machine', body: 'Access for the maker ends in a zone with one computer, on request and for two hours. A tunnel into the middle of the factory would be a door without a frame.', to: '/learn/industrial-networks' },
      { title: 'A phone that travels', body: 'It changes from Wi-Fi to the mobile network. WireGuard simply continues, because it knows a peer by its key and not by its address.', to: '/how-things-work/smartphone' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Observers along the way, and what each can see: the local network, the provider, the VPN gateway, the website, and the account behind it.',
      nodes: { you: ['Your device', 0, 0, 'machines'], local: ['Local network', 1, 0, 'connection'], isp: ['Its provider', 2, 0, 'connection'], gate: ['VPN gateway', 2, 1, 'logic'], isp2: ['Gateway’s provider', 1, 1, 'connection'], site: ['Website', 0, 1, 'code'], acct: ['Your account there', 0, 2, 'logic'], lookup: ['Name server', 2, 2, 'connection'] },
      links: ['you>local', 'local>isp', 'isp>gate', 'gate>isp2', 'isp2>site', 'site>acct', 'gate<>lookup'],
    }, components: [
      { id: 'you', name: 'Your device', purpose: 'Sees everything in the clear.', how: 'Before the tunnel and after it, all is readable here. Malware on the device sees it too.', inputs: 'What you do', outputs: 'Encrypted parcels', connects: 'Local network', topic: 'vpn-tunnelling' },
      { id: 'local', name: 'Local network', purpose: 'Café, hotel, employer or home.', how: 'It sees one conversation with the gateway: when, how long, how much.', technical: 'Without a VPN it would see the addresses and usually the names of all sites, but not the content of https.', inputs: 'Parcels', outputs: 'Parcels', connects: 'Device and provider', topic: 'wireless-security' },
      { id: 'isp', name: 'Its provider', purpose: 'Carries the parcels on.', how: 'It sees the same as the local network. That you use a VPN is not hidden.', inputs: 'Parcels', outputs: 'Parcels', connects: 'Local network and gateway', topic: 'internet-backbone' },
      { id: 'gate', name: 'VPN gateway', purpose: 'Opens the tunnel.', how: 'It knows who you are and where you go. It takes the place that your provider had before.', technical: 'What is https inside stays closed for it as well. It sees addresses, names and amounts.', inputs: 'Parcels and your key', outputs: 'Your traffic, with its own address', connects: 'Both halves of the way', topic: 'vpn-tunnelling', fails: 'If it stops, so does all that goes through it. If it is dishonest, you will not notice.' },
      { id: 'isp2', name: 'Gateway’s provider', purpose: 'Carries your traffic to its goal.', how: 'It sees the traffic of many people mixed, all from one address.', technical: 'Someone who can watch both sides of the gateway can match times and amounts.', inputs: 'Ordinary traffic', outputs: 'Ordinary traffic', connects: 'Gateway and websites', topic: 'internet-backbone' },
      { id: 'site', name: 'Website', purpose: 'Gets your request.', how: 'It sees the gateway’s address in place of yours. It also sees cookies, language, screen and browser.', technical: 'The combination of such details is often enough to recognise a browser without any address.', inputs: 'Requests', outputs: 'Pages', connects: 'Its owner', topic: 'http-https' },
      { id: 'acct', name: 'Your account there', purpose: 'Knows your name, because you told it.', how: 'No tunnel changes that.', inputs: 'Your login', outputs: 'A history', connects: 'Website', topic: 'tls' },
      { id: 'lookup', name: 'Name server', purpose: 'Learns which sites you look for.', how: 'It should be asked through the tunnel. If not, the names leak to the local network.', inputs: 'Names', outputs: 'Addresses', connects: 'Gateway, if all is set up well', topic: 'dns' },
    ] },
  ],
  system: [
    'A tunnel turns the order of the layers on its head: an IP packet travels as the content of a UDP packet. The layers do not mind. Each only sees its own header, and that is exactly why the trick works.',
    { type: 'mermaid', label: 'Nesting of headers in a WireGuard packet: outer IP, UDP, WireGuard header, and the encrypted inner packet with its own IP and TCP headers.', caption: 'What is in the inner frame can be read only at both ends of the tunnel.', code: `flowchart LR
  subgraph out["Readable by all on the way"]
    A["Outer IP<br/>café to gateway"] --> B["UDP<br/>port 51820"] --> C["Header<br/>16 bytes"]
  end
  subgraph in["Encrypted"]
    D["Inner IP<br/>10.99.0.7 to 10.20.0.8"] --> E["TCP, TLS, HTTP"]
  end
  C --> D
  E --> F["Check value<br/>16 bytes"]` },
    'The same idea without encryption builds the networks of clouds, where thousands of customers share the same cables. There the word is [[overlay]].',
    'The work is done by the processor. ChaCha20 was designed to be quick on processors without special instructions, and AES has such instructions in most of them.',
  ],
  security: [
    'A VPN is a door into a network. A door deserves a good lock, and a hall behind it with further doors.',
    { type: 'concepts', items: [
      { name: 'Stolen access', body: 'Notice: logins from two countries within an hour. Limit: each person reaches only what they need. Prevent: a second factor, and keys that belong to one device and can be withdrawn.' },
      { name: 'The gateway itself', body: 'It faces the internet, and flaws in such devices are used quickly. Update it first. Show its administration to nobody outside.' },
      { name: 'Leaks', body: 'Check with the tunnel up: which address does a website see, over IPv4 and over IPv6? Which resolver is asked? Then cut the tunnel, and look what still goes out.' },
      { name: 'Two networks at once', body: 'With a split tunnel, an infected laptop connects a café with your company. The laptop needs a firewall and updates of its own.' },
      { name: 'Zero trust', body: 'Newer designs give access to single applications and not to a network, and check person and device at each request. The tunnel becomes less important, the identity more.' },
    ] },
    ...technically('Forward secrecy matters here as well. WireGuard makes new session keys every few minutes, so that a key stolen later does not open old recordings. Do not reuse one private key on several devices: you could no longer withdraw one alone.'),
  ],
  takeaways: [
    'A tunnel puts packets into packets. A VPN adds encryption and a check of who may enter.',
    'It moves trust from the local network to the operator of the gateway. The observer changes.',
    'Encryption, privacy and anonymity are three things. A VPN gives the first, on part of the way.',
    'Full tunnel, split tunnel, kill switch: decide what goes where, and what happens when the tunnel breaks.',
    'Test for leaks in names and in IPv6.',
    'If small things work and large ones hang, look at the packet size.',
  ],
  check: { questions: [
    ask('who', 'choice', 'You use a commercial VPN in a hotel and open a page with `https`. Who can see which site you visit?',
      wrong('Nobody', 'Somebody has to pass your request on, and that somebody knows the target.'),
      right('The operator of the VPN, but not the hotel', 'The hotel sees one encrypted conversation with the gateway. The gateway sees where it goes from there.'),
      wrong('The hotel, but not the operator of the VPN', 'It is the other way round.')),
    ask('anon', 'concept', 'Why does a VPN not make you anonymous?',
      right('You sign in with your name, your browser is recognisable, and the operator knows you', 'Only one of many traces changes: the address that websites see.'),
      wrong('Because the encryption is too weak', 'It is strong. It just does not concern who you are.'),
      wrong('Because the address stays the same', 'Websites do see another one. That alone is not anonymity.')),
    ask('hang', 'scenario', 'Through a tunnel, `ping` and login work, but every larger download hangs. What do you suspect?',
      wrong('The wrong key', 'Then nothing at all would pass.'),
      wrong('A firewall that blocks the server', 'The login would not work either.'),
      right('Packets that are too large and are dropped without a message', 'The tunnel’s headers take room. Lower the packet size, or let the ICMP messages through.')),
    ask('split', 'choice', 'Ada works through a split tunnel and watches a film in the evening. Which way does the film take?',
      wrong('Through the company', 'That would be a full tunnel.'),
      right('Directly from the internet to her', 'Only targets on the list go through the tunnel. The company neither sees nor carries the film.'),
      wrong('It is blocked', 'A split tunnel blocks nothing. It only decides about ways.')),
    ponder('ways', 'scenario', 'Three people ask for advice. A journalist wants to look something up without anybody knowing that it was them. An employee needs the file server from home. A traveller does not trust the airport Wi-Fi. What do you suggest to each?', 'The employee needs a remote access VPN of the company, with a second factor and access to that server only. The traveller is already protected by https for most things. A VPN in addition hides the names of the sites from the airport, and moves this knowledge to its operator, so choose one that you trust, or your own at home. The journalist needs more than a VPN: Tor separates who asks from what is asked, as long as they do not sign in anywhere and do not change their usual habits. Even then somebody who watches both ends may match times. No tool alone gives certainty.'),
    ponder('table', 'practice', 'If you have a VPN, look at your routing table before and after switching it on (`route print` on Windows, `ip route show table all` on Linux). What changes, and is it a full or a split tunnel?', 'A new interface with an address of its own appears, and routes that point to it. If there is a route for 0.0.0.0/0, or a pair 0.0.0.0/1 and 128.0.0.0/1 that wins by the longer prefix, all IPv4 traffic goes in: a full tunnel. If there are only entries such as 10.20.0.0/16, it is a split one. On Linux, WireGuard keeps the default route of a full tunnel in a table of its own, which plain `ip route` does not show. `ip route get 192.0.2.1` names the interface that is really used. There is also one special route: the gateway’s own public address must still go out by the ordinary way, or the tunnel would try to run through itself. Look for `::/0` too. If it is missing in a full tunnel, IPv6 goes beside it.'),
  ] },
  related: [
    { label: 'A packet in a tunnel', to: '/visualizations/vpn-packet', why: 'What each observer sees, with and without it.' },
    { label: 'Send a packet through a tunnel', to: '/lab/internet/vpn-tunnel', why: 'Full, split, and one that breaks.' },
    { label: 'TLS and certificates', to: '/learn/tls-and-certificates', why: 'The cryptography behind it.' },
    { label: 'NAT, ICMP and MTU', to: '/learn/nat-icmp-and-mtu', why: 'Why tunnels like UDP, and why size matters.' },
    { label: 'How a VPN protects remote access', to: '/how-things-work/scenarios/vpn-access', why: 'The story of a laptop in a café.' },
    { label: 'Small things work, large ones do not', to: '/networks/troubleshoot/mtu-problem', why: 'Solve the case yourself.' },
  ],
  references: [
    cite('wireguard', 'Tunnel interface, peers, allowed addresses and roaming.'),
    cite('wireguardProtocol', 'Format of the data packet, and new keys every few minutes.'),
    cite('nistVpn', 'Architectures, IKE ports, NAT, and the question of split tunnels.'),
    cite('ipsec', 'Transport mode and tunnel mode.'),
    cite('openvpn', 'Control and data channel of OpenVPN over UDP or TCP.'),
    cite('torAbout', 'Several relays, traffic analysis, and why encryption alone does not hide who talks to whom.'),
  ],
} satisfies Lesson
