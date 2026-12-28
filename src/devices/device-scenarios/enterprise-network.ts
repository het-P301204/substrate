import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'enterprise-network',
  intro: [
    ...simply('Three people come into the same building in the morning: an employee with a laptop, a visitor with a phone, and a camera over the door, which has been there all night. All three use the same cables and the same access points. Even so, the visitor cannot open the list of salaries. This is how that works.'),
    ...technically('An invented company in one building, with four virtual networks on shared switches, a firewall between them, and access by identity at every port and every radio. A real network of this size often has two of each box at the core. Here they are drawn as one, to keep the picture readable.'),
    'Switch off a part, and see who notices.',
  ],
  diagram: {
    label: 'Laptop, visitor’s phone and camera reach access switch and access point, then the core switch and an inner firewall in front of the servers, and an outer firewall in front of the internet.',
    nodes: { laptop: ['Employee’s laptop', 0, 0, 'machines'], phone: ['Visitor’s phone', 1, 0, 'machines'], camera: ['Camera', 2, 0, 'machines'], id: ['Login server', 3, 2, 'code'], ap: ['Access point', 0, 1, 'connection'], sw: ['Access switch', 1, 1, 'connection'], core: ['Core switch', 1, 2, 'connection'], inner: ['Inner firewall', 2, 2, 'connection'], outer: ['Outer firewall', 1, 3, 'connection'], files: ['File server', 2, 3, 'logic'], recorder: ['Camera recorder', 3, 3, 'logic'], net: ['Internet', 0, 3, 'connection'] },
    links: ['laptop<>ap: Wi-Fi', 'phone<>ap: Wi-Fi', 'camera<>sw: cable', 'ap<>sw: trunk', 'sw<>core: trunk', 'core<>inner', 'core<>outer', 'inner<>id', 'inner<>files', 'inner<>recorder', 'outer<>net'],
  },
  switches: [{ id: 'id', name: 'Login server' }, { id: 'vlan', name: 'Separate networks' }, { id: 'inner', name: 'Inner firewall' }, { id: 'line', name: 'Line to the internet' }],
  stages: [
    { title: 'The camera is already there', place: 'nearby', at: ['camera', 'sw'], body: 'One cable brings it both power and network. The switch knows this socket: whatever is plugged in here belongs to the cameras.', technical: 'Power over Ethernet, and an access port in the VLAN of the cameras. Frames get their 802.1Q tag only when they leave through a trunk.', protocols: ['Ethernet', 'PoE'], without: { vlan: { text: 'Without separate networks the camera is a neighbour of every laptop. Whoever takes the cable off the camera and plugs in a computer is inside.' } } },
    { title: 'The employee joins the Wi-Fi', place: 'nearby', at: ['laptop', 'ap'], body: 'The laptop does not send a shared password. It shows who it is, with a certificate that belongs to this laptop alone.', technical: 'WPA3-Enterprise or WPA2-Enterprise: 802.1X between device and access point, with EAP-TLS inside. No secret is shared by all employees, so none can be passed on.', protocols: ['802.1X', 'EAP'] },
    { title: 'Somebody has to say yes', place: 'nearby', at: ['ap', 'sw', 'core', 'inner', 'id'], body: 'The access point does not decide. It asks the login server, which knows people and devices. The answer contains more than yes or no: “Yes, and put this one into the network for staff.”', technical: 'The access point carries the EAP messages to a RADIUS server. The attributes of its answer name the VLAN.', protocols: ['RADIUS', 'EAP'], without: { inner: { text: 'The login server stands behind this firewall. Without the firewall no question reaches it, so new laptops stay outside, just as if the login server itself had stopped.' }, id: { text: 'Nobody answers the access point. Laptops that arrive now stay outside, although every cable is fine. Those already inside keep working until they have to prove themselves again. That is why real companies have two of these servers.', stops: true } } },
    { title: 'The visitor joins another Wi-Fi', place: 'nearby', at: ['phone', 'ap', 'sw'], body: 'The same box on the ceiling sends out a second name, for guests. The phone gets a different address and lands in a network of its own.', technical: 'A second SSID mapped to a guest VLAN. Client isolation keeps guests from seeing each other. The access point’s own cable is a trunk, because it carries several VLANs.', without: { vlan: { text: 'There is a second name, but both lead into the same network. The guest sees printers, file servers and all the others. The name alone protects nothing.' } } },
    { title: 'Four networks on one cable', place: 'nearby', at: ['sw', 'core'], body: 'Between the switches runs one cable for all. Every message carries a small label that says which network it belongs to, so they never mix.', technical: 'An 802.1Q trunk. Two parallel links bundled with LACP would survive a broken cable, and spanning tree guards against loops.', protocols: ['802.1Q', 'LACP'] },
    { title: 'The employee opens a file', place: 'nearby', at: ['laptop', 'ap', 'sw', 'core', 'inner', 'files'], body: 'The laptop asks for the file server. The core switch sees that this is another network and passes the message to the inner firewall. Staff may use the file server, so it goes through.', technical: 'Routing between VLANs with the firewall in the path. Rule: staff to file server, TCP 445. The reply matches the connection in the state table.', protocols: ['SMB', 'TCP'], without: { inner: { text: 'The firewall was the way between the networks, so there is now no way at all. Laptops see each other and the internet, but no server. If somebody bypasses it with a cable “just for today”, everything works, and all protection is gone.' } } },
    { title: 'The visitor tries the same', place: 'nearby', at: ['phone', 'ap', 'sw', 'core'], body: 'The phone can type the same address. The message gets as far as the boundary of its network and is thrown away there. The phone only sees that nobody answers.', technical: 'No rule permits guest to any inner network, so the default applies: drop, and count. The log line is worth keeping, because many such lines from one device are a sign.', without: { vlan: { text: 'The file server is now in the same network, and no firewall stands in between. Only the password of the server itself still protects the salaries.' } } },
    { title: 'The camera reports to its recorder', place: 'nearby', at: ['camera', 'sw', 'core', 'inner', 'recorder'], body: 'Cameras may do exactly one thing: send pictures to the recorder. They cannot reach the internet, and no laptop.', technical: 'Video over RTSP and RTP to one address. If a flaw is found in the camera’s firmware, this rule decides how much it matters.', protocols: ['RTSP', 'RTP'], without: { inner: { text: 'The pictures no longer reach the recorder. Good cameras store some of them on a card and deliver them later.' } } },
    { title: 'Everybody wants to go outside', place: 'internet', at: ['core', 'outer', 'net'], body: 'Staff and guests both use the same line. The outer firewall gives them one public address, lets answers in, and nothing else.', technical: 'NAT and stateful filtering, with a share of the bandwidth reserved for staff. Some companies send guests through a line of their own.', without: { line: { text: 'The line is cut. Websites and mail from outside stop. Files, printing and the cameras carry on, because they never leave the building.' } } },
    { title: 'In the evening somebody reads the reports', place: 'nearby', at: ['core', 'inner', 'outer'], body: 'Switches and firewalls count and write all day. Forty refused attempts from one phone, or a camera that suddenly wants to go to the internet: that is what someone should look at.', technical: 'SNMP counters, flow records and syslog, collected in one place and compared with a baseline.', protocols: ['SNMP', 'NetFlow', 'Syslog'] },
  ],
  after: [
    { title: 'Who may talk to whom', blocks: [
      { type: 'code', language: 'text', title: 'The whole policy on one page', code: 'from      to file server  to recorder  to internet  to other devices\nstaff     yes             no           yes          printers\nguests    no              no           yes          no\ncameras   no              yes          no           no\nmanagers  yes             yes, watch   yes          switches, by VPN', notes: [
        { line: 3, text: 'Guests have exactly one “yes”. That is easy to check.' },
        { line: 4, text: 'So do the cameras. Everything that is not listed is refused.' },
        { line: 5, text: 'Settings of switches are reached only by a few people, by a separate way.' },
      ] },
      ...technically('Write such a table before the first rule. The firewall rules are then a translation of it, and you can test each cell of the table with one attempt.'),
    ] },
    { title: 'What a second box is for', blocks: [
      ...simply('Look for boxes that everything passes through: the core switch, both firewalls, the line. If one of them fails, many people stop working. Companies buy these twice, and the second one waits, or shares the work.'),
      ...technically('Pairs with a shared virtual address (VRRP or a maker’s own protocol), bundles of links that end on two switches, and two lines from different providers that do not share a duct. The second box is only worth its price if somebody pulls the plug on the first one regularly, on purpose.'),
    ] },
    { title: 'Being inside is not enough any more', blocks: ['A newer idea, called zero trust, goes one step further: the file server asks every time who is there and from which device, even in the network for staff. The separate networks remain useful, because they limit how far trouble can spread.'] },
  ],
  network: {
    devices: [
      { name: 'Access switch', job: 'Gives each socket its network, and power to cameras and access points.', to: '/how-things-work/network-switch' },
      { name: 'Access point', job: 'Two Wi-Fi names on one radio, each leading to another network.', to: '/how-things-work/access-point' },
      { name: 'Core switch', job: 'Joins all floors, and leads from one network to the next.', to: '/how-things-work/enterprise-router' },
      { name: 'Firewalls', job: 'One between the networks inside, one towards the internet.', to: '/how-things-work/firewall' },
      { name: 'Login server', job: 'Knows people and devices, and says which network they get.', to: '/networks/protocols#radius' },
      { name: 'File server and recorder', job: 'What all of this protects.', to: '/how-things-work/rack-server' },
    ],
    protocols: [
      { name: '802.1Q', job: 'A label on each frame between switches.', to: '/networks/protocols#vlan-tag' }, { name: 'Spanning tree and LACP', job: 'Two cables without a loop.', to: '/networks/protocols#spanning-tree' },
      { name: '802.1X and RADIUS', job: 'Who are you, before the port opens.', to: '/networks/protocols#radius' }, { name: 'DHCP', job: 'Another range of addresses for each network.', to: '/networks/protocols#dhcp' },
      { name: 'SMB', job: 'Opening the file.', to: '/networks/protocols#smb' }, { name: 'RTSP and RTP', job: 'Pictures from the camera.', to: '/networks/protocols#rtsp' }, { name: 'Syslog and SNMP', job: 'What happened, and how much.', to: '/networks/protocols#syslog' },
    ],
    boundaries: [
      { between: 'The air and the network', guard: 'The access point, which lets nobody through before the login server has agreed.' },
      { between: 'A wall socket and the network', guard: 'The switch. Unused sockets are off, and the others ask for identity where possible.' },
      { between: 'Staff, guests, cameras and servers', guard: 'The inner firewall, with a rule for each permitted pair.' },
      { between: 'The company and the internet', guard: 'The outer firewall, which lets answers in and no questions.' },
    ],
    failures: [
      { what: 'The login server stops', shows: 'New devices cannot join. Everybody already inside notices nothing.', look: 'Log of the access point: does it get an answer from the server?' },
      { what: 'A port is in the wrong network', shows: 'One desk gets a strange address and reaches no server.', look: 'The address of the computer, then the VLAN of its port.' },
      { what: 'A network is missing on a trunk', shows: 'One network works on every floor except one.', look: 'The list of VLANs allowed on the trunk to that floor, on both ends.' },
      { what: 'Two switches joined by a second cable without a protocol', shows: 'All lights blink wildly, and nothing works at all.', look: 'Unplug the newest cable first. Then check whether spanning tree is on.' },
      { what: 'A new rule is too narrow', shows: 'One program fails since yesterday, and only between two networks.', look: 'The firewall’s log at the moment of the attempt.' },
    ],
    troubleshooting: [
      'One person, one room, one network or everybody? The answer names the box to begin with.',
      'Which address did the device get? It shows at once which network it is in.',
      'Can it reach its gateway? If not, the fault lies between the device and the core.',
      'Can it reach a server in another network by address? If not, look at routes and at the log of the firewall.',
      'Does it work by address but not by name? Then it is the name server.',
      'What was changed last? In a company, that is the cause more often than a broken part.',
    ],
  },
  references: [cite('ieee8021q', 'Virtual networks and their labels.'), cite('ieee8021x', 'Asking for identity at a port.'), cite('radius', 'The question to the login server, and its answer.'), cite('eapTls', 'Proof by certificate.'), cite('nistWlan', 'Advice for wireless networks in organisations.'), cite('nistZeroTrust', 'Checking every request, wherever it comes from.')],
} satisfies DeviceScenario
