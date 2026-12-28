import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'home-network',
  intro: {
    what: 'The network in a home: the line that arrives at the house, the box that translates its signals, the router with four further devices hidden inside, and everything that hangs on it.',
    why: 'It is the network you use most and can touch. Everything that a large network has is here in small: links, addresses, a border, rules, and somebody who has to look after it.',
    problem: 'Because five devices share one case, “the router” gets the blame for everything. And when a second box is added to help, it often makes things worse.',
    where: 'In a flat with one box in the hall, in a house with a mesh on every floor, and in small shops and offices that are built the same way.',
    engineer: 'Half of all support calls about networks concern homes. The same short list of ideas solves most of them: which part does what, where the line ends, and who translates addresses.',
  },
  simple: [
    { type: 'statement', text: 'The box in the hall is a small house with five people in it. We call all of them “the router”.' },
    'The first is an **interpreter**. The line outside speaks its own language, by light, by television cable or by telephone wire. The interpreter turns it into the language of computers. That is the **modem**, or with fibre the **ONT**.',
    'The second is the **porter**. All letters to the outside go over this desk, and all answers come back to it. That is the [[router]] itself. The third, a **receptionist**, gives each new guest a room number: the address service, [[dhcp|DHCP]]. The fourth, a **distributor**, joins everything that has a cable: the [[switch]]. The fifth calls through the rooms by radio: the [[access-point|access point]] for Wi-Fi.',
    'And the porter has one more duty. The house has a single address in the street. So letters leave with the address of the house, and the porter writes down who sent which. Answers are handed to the right guest. A letter that nobody is waiting for stays outside.',
    'Why does it matter to tell them apart? Because each can fail by itself. If the radio dies, the cable still works. If the interpreter loses the line, you can still print. And if you add a second box with five people of its own, you suddenly have two porters who both write down letters.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Modem', body: 'Translates between the provider’s line and Ethernet. Needed for telephone wire, television cable and mobile networks.', term: 'modem' },
      { name: 'ONT', body: 'Optical network terminal. The same job for fibre: light on one side, a network socket on the other.' },
      { name: 'Router', body: 'Joins your network with that of the provider, and shares one public address among all devices.', term: 'router' },
      { name: 'Mesh system', body: 'Several access points that belong together, with one name and one app.' },
      { name: 'Backhaul', body: 'The way from a second access point back to the router. By cable it is the best, by radio the most convenient.', term: 'backhaul' },
      { name: 'Double NAT', body: 'Two routers one behind the other, and both translate addresses.' },
      { name: 'Bridge mode', body: 'A setting that turns off the router inside a modem, so that only the translation of signals is left.' },
      { name: 'Access point mode', body: 'A setting that turns off the router inside a second Wi-Fi box, so that only switch and radio are left.' },
      { name: 'Guest network', body: 'A separate Wi-Fi from which only the internet can be reached.' },
    ] },
    'Two borders matter. The first is where the provider’s responsibility ends, usually at the modem or ONT. The second is where your private addresses end, at the router. Behind the second, everything is yours: your addresses, your rules and your faults.',
  ],
  inside: [
    'A phone in the bedroom opens a page. The house has fibre, and a mesh of two access points.',
    { type: 'walk', title: 'From the bedroom to the street', diagram: {
      label: 'A phone reaches a mesh satellite, which passes on to the router; the router with its services leads to the optical terminal and the provider.',
      nodes: { phone: ['Phone', 0, 0, 'machines'], sat: ['Satellite, upstairs', 1, 0, 'connection'], main: ['Router with Wi-Fi', 2, 0, 'connection'], ont: ['ONT', 3, 0, 'connection'], tv: ['TV on a cable', 1, 1, 'machines'], services: ['DHCP, names, NAT', 2, 1, 'logic'], isp: ['Provider', 3, 1, 'connection'] },
      links: ['phone<>sat: radio', 'sat<>main: backhaul', 'tv<>main', 'main<>services', 'main<>ont', 'ont<>isp: light'],
    }, steps: [
      { title: 'Up to the satellite', body: 'The phone talks to the access point that it hears best. That one is upstairs.', technical: 'Same network name on both. The phone decides by itself when to change, as described in the lesson on Wi-Fi networks.', at: ['phone', 'sat'] },
      { title: 'And on to the router', body: 'The satellite has no line of its own. It passes the frame on to the main box, here by radio.', technical: 'A wireless backhaul on the same channel sends every frame twice, so the usable speed about halves. A third radio only for the backhaul avoids this. A cable avoids it best.', at: ['sat', 'main'] },
      { title: 'A new sender', body: 'The router sees that the target lies outside. It puts its own public address on the packet and remembers the phone.', technical: 'Address and port translation. The table entry holds inner address and port, outer port, and target. More in the lesson on NAT.', at: ['main', 'services'] },
      { title: 'Into light', body: 'The ONT turns the frame into flashes of light and sends them down the fibre.', technical: 'In a passive optical network one fibre from the exchange is split among many homes, often 32 or 64. Light downwards reaches all of them, encrypted for each. Upwards every ONT gets time slots.', at: ['main', 'ont', 'isp'] },
      { title: 'The answer', body: 'It comes back to the public address. The router looks into its notes and sends it upstairs. The television has noticed nothing of it.', at: ['isp', 'ont', 'main', 'sat', 'phone'] },
    ] },
    'If the page does not open, you can walk the same way with your tests: phone, satellite, router, line, name.',
  ],
  deep: [
    ...simply(
      '**One porter is enough.** Your provider’s box is often a router already. If you buy a better one and plug it in behind, there are two. Both give out addresses, and both translate. Most pages still work. But a printer at the first box cannot be found from the second, games and calls complain, and a door that you open at one porter is still shut at the other. The cure is to make one of them simple: set the provider’s box to **bridge mode**, or your own to **access point mode**.',
      '**A repeater, a mesh, or a cable?** A cheap repeater listens and says everything again. It helps in one corner and costs speed. A mesh is a set of access points that know of each other. It is comfortable, and works well if the satellite stands where the signal is still good. Halfway is right, in the dead corner is wrong, because it can only pass on what it receives. A cable to a second access point beats both.',
      '**Where should the box stand?** In the middle, high up, in the open. Not in the cupboard, not behind the television, not in the cellar beside the meter. The line often arrives in the worst place. Then a long network cable from the modem to a better one is the cheapest improvement there is.',
      { type: 'expand', title: 'Does a restart really help?', text: 'Often, yes. The router begins with an empty table, a fresh address and a cool head, and programs with a small fault in their memory start anew. But if you need it every week, something is wrong: heat, an old firmware, or a device at the end of its life.' },
    ),
    ...technically(
      '**Is it really a public address?** Providers have more customers than IPv4 addresses. Many therefore translate once more in their own network, called carrier-grade NAT. A range is reserved for it: 100.64.0.0/10. If the outer address of your router lies in this range, or in a private one, somebody in front of you translates too. Then opening a port at home has no effect. IPv6 avoids the question: the provider hands out a whole prefix, and each device has an address of its own.',
      { type: 'code', language: 'text', title: 'Three ways to read the outer address of a router', code: 'Outer address     What it means\n203.0.113.24      a public one: you are the only translator\n100.71.8.4        shared address space: the provider translates too\n192.168.0.14      private: there is another router in your home\n2001:db8:40::/56  a prefix: 256 networks of your own in IPv6', notes: [
        { line: 2, text: 'Compare it with what a website shows as your address. If both are equal, there is nobody in between. The addresses here are examples.' },
        { line: 3, text: '100.64.0.0 to 100.127.255.255.' },
        { line: 4, text: 'The usual sign of double NAT with a second box.' },
        { line: 5, text: 'A /56 leaves 8 bits for networks of size /64. Many providers give this much to a home, some less.' },
      ] },
      '**How fast is a wireless backhaul?** If the satellite uses one channel for both sides, the two steps share the time:',
      { type: 'formula', tex: 'R = \\frac{1}{\\frac{1}{R_1} + \\frac{1}{R_2}}', inputs: [
        { symbol: 'R_1', name: 'phone to satellite', unit: 'bit/s', min: 2e7, max: 2e9, value: 6e8, log: true },
        { symbol: 'R_2', name: 'satellite to router', unit: 'bit/s', min: 2e7, max: 2e9, value: 3e8, log: true },
      ], result: { symbol: 'R', name: 'what remains for the phone', unit: 'bit/s', of: (v) => 1 / (1 / v.R_1 + 1 / v.R_2) }, say: (v, r) => `${Math.round(r / 1e6)} Mbit/s, less than either of the two steps. ${v.R_2 < v.R_1 / 2 ? 'The way back is the narrow part. Move the satellite closer to the router.' : 'With a cable or a separate radio for the way back, it would be up to ' + Math.round(Math.min(v.R_1, v.R_2) / 1e6) + ' Mbit/s.'}` },
      '**The provider’s side.** With DSL, speed falls with the length of the copper to the cabinet. With television cable, a whole street shares the coaxial line, which is why evenings are slower. With fibre, a group of homes shares the light, at rates where it is rarely noticed. Mobile broadband shares the cell. In each case the line has a shared part, and a contract that says “up to”.',
      '**Services in the box.** A home router usually also forwards DNS questions, keeps the time, filters incoming connections, and offers a page for its settings. A small Linux system runs all of it on a chip of a few watts. In open systems such as OpenWrt you can look at every part.',
    ),
  ],
  world: [
    'A worked fault. “Since we have the new router, the Wi-Fi is great, but I cannot print any more, and the game says: NAT type strict.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Pages open, so line and names are fine. Two things fail that need devices to find each other, or strangers to get in.' },
      { name: 'What you test', body: 'The laptop has 192.168.50.20. The printer’s menu says 192.168.0.31. On the page of the new router, the outer address is 192.168.0.14. That is private.' },
      { name: 'What it was', body: 'The provider’s box is still a router, and the printer hangs on it. The new one translates a second time. It was set to access point mode, and everything was in one network again. Bridge mode on the provider’s box would have been the other way.' },
    ] },
    { type: 'examples', items: [
      { title: 'A house with thick walls', body: 'Two access points, each with a cable to the switch, one on every floor. Less power each, and no dead corner.', to: '/visualizations/wifi-coverage' },
      { title: 'Working from home', body: 'The work computer has a cable, because calls suffer from the smallest interruption. A film in the next room no longer matters.', to: '/how-things-work/laptop' },
      { title: 'Twenty gadgets', body: 'Bulbs, plugs, a vacuum cleaner and a television in a network of their own. They reach the internet, and not the computer with the tax papers.', to: '/visualizations/smart-home-network' },
      { title: 'A student flat', body: 'One line, six people. The rule that small packets go first is worth more than a faster contract, because one upload no longer delays every call.', to: '/learn/bandwidth-and-latency' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Inside a home router: the line side, the routing part with its services, and the switch and radio for the devices.',
      nodes: { line: ['Modem or ONT', 0, 0, 'connection'], route: ['Routing and NAT', 1, 0, 'connection'], fw: ['Firewall', 2, 0, 'logic'], dhcp: ['Address service', 0, 1, 'logic'], lan: ['Switch', 1, 1, 'connection'], radio: ['Wi-Fi radios', 2, 1, 'connection'], dns: ['Name service', 0, 2, 'logic'], guest: ['Guest network', 2, 2, 'logic'], admin: ['Settings page', 1, 2, 'code'] },
      links: ['line<>route', 'route<>fw', 'route<>lan', 'dhcp<>lan', 'lan<>radio', 'dns<>admin', 'radio<>guest', 'lan<>admin'],
    }, components: [
      { id: 'line', name: 'Modem or ONT', purpose: 'Speaks the language of the line.', how: 'It turns light, tones or radio into network frames.', technical: 'DSL uses many narrow tones on a copper pair, DOCSIS channels on a coaxial cable, PON light of different colours for the two directions.', inputs: 'The provider’s signal', outputs: 'Ethernet', connects: 'Street and router', common: 'A light that is steady when the line is up', topic: 'modems-routers', fails: 'The light blinks or is red. Nothing inside the house can repair that.' },
      { id: 'route', name: 'Routing and NAT', purpose: 'Joins inside and outside, and shares one address.', how: 'It rewrites packets and keeps a table.', inputs: 'Packets from both sides', outputs: 'Packets with new addresses', connects: 'Line and switch', topic: 'nat' },
      { id: 'fw', name: 'Firewall', purpose: 'Keeps unasked visitors out.', how: 'It lets answers in, and nothing else, unless you made an exception.', technical: 'It must cover IPv6 as well, where there is no translation that would hide devices by accident.', inputs: 'Packets from outside', outputs: 'Only those that belong to a conversation', connects: 'The routing part', topic: 'firewalls' },
      { id: 'dhcp', name: 'Address service', purpose: 'Lends each device an address.', how: 'It keeps a list with names, addresses and times.', technical: 'Give printers and servers a fixed entry in this list, instead of typing addresses into the devices.', inputs: 'Requests', outputs: 'Address, mask, gateway, name server', connects: 'Everything inside', topic: 'dhcp', fails: 'Two of them in one network hand out settings that contradict each other.' },
      { id: 'dns', name: 'Name service', purpose: 'Passes questions about names on.', how: 'It asks the provider’s server, or one of your choice, and remembers answers.', inputs: 'Names', outputs: 'Addresses', connects: 'Devices and the resolver outside', topic: 'dns' },
      { id: 'lan', name: 'Switch', purpose: 'Joins the sockets at the back.', how: 'It sends each frame only to the cable that it belongs to.', inputs: 'Frames', outputs: 'Frames', connects: 'Cables, radio and routing part', common: 'Four sockets of 1 Gbit/s', topic: 'routing-switching' },
      { id: 'radio', name: 'Wi-Fi radios', purpose: 'Bring the network into the rooms.', how: 'One radio for each band, all at the same time.', inputs: 'Frames', outputs: 'Radio', connects: 'Switch and devices', topic: 'access-points' },
      { id: 'guest', name: 'Guest network', purpose: 'Internet without a view of your devices.', how: 'A second name with addresses of its own, and a rule that forbids the way inside.', inputs: 'Visitors and gadgets', outputs: 'Internet only', connects: 'Radio', topic: 'vlans' },
      { id: 'admin', name: 'Settings page', purpose: 'Where you change all of this.', how: 'A small website inside the box, or an app.', technical: 'It should be reachable from inside only. Switch off access from the internet unless you know why you need it.', inputs: 'Your password', outputs: 'New settings', connects: 'Inside only', topic: 'network-hardware-security' },
    ] },
  ],
  system: [
    'A home network is the smallest complete example of the ideas in this domain. The switch learns addresses, the router chooses a way, the firewall remembers conversations. An office has the same parts in separate boxes, and more of each.',
    { type: 'mermaid', label: 'Three home layouts: a single box, a modem in bridge mode with an own router, and an own access point behind the provider’s router.', caption: 'Three sound arrangements. In each of them exactly one box routes.', code: `flowchart LR
  subgraph A["One box for everything"]
    a1["Line"] --> a2["Modem, router, Wi-Fi"] --> a3["Devices"]
  end
  subgraph B["Your own router"]
    b1["Line"] --> b2["Provider’s box<br/>in bridge mode"] --> b3["Your router"] --> b4["Devices"]
  end
  subgraph C["More Wi-Fi only"]
    c1["Line"] --> c2["Provider’s router"] --> c3["Your box in<br/>access point mode"] --> c4["Devices"]
  end` },
    'Inside, the box is a small computer: a [[soc|system on a chip]], [[ram|memory]], [[flash|flash]] with Linux on it, and radio chips. Everything you have learned about bootloaders and firmware applies to it.',
  ],
  security: [
    'The box in the hall is the first barrier between your devices and everybody else, and for many gadgets the only one. Half an hour a year is enough to look after it.',
    { type: 'concepts', items: [
      { name: 'Its own password', body: 'The password for the settings is not that of the Wi-Fi. Change both from what was printed on the box, if the two are alike or simple.' },
      { name: 'Updates', body: 'Switch on automatic ones. Look once a year whether the maker still provides any. If not, replace the box.' },
      { name: 'No doors that you forgot', body: 'Look at the list of open ports and at automatic opening (UPnP). A camera that opened a door to the world three years ago is still standing in it.' },
      { name: 'Gadgets apart', body: 'What you do not quite trust goes into the guest network, or one of its own.' },
      { name: 'NAT is no wall', body: 'Translation hides devices as a side effect. The firewall is what protects them, and with IPv6 it is the only thing that does.' },
    ] },
    ...technically('NIST describes what a consumer router should be able to do: unique passwords or a forced change at set-up, signed updates, a way to reset it, and information on how long it will be supported. It is a useful list when you buy one.'),
  ],
  takeaways: [
    'A home router is five devices in one case: modem or ONT, router, address service, switch and access point.',
    'Exactly one box should route. Others go into bridge mode or access point mode.',
    'A private outer address means that somebody in front of you translates too.',
    'A satellite can only pass on what it receives. Put it halfway, or give it a cable.',
    'Test along the way of the packet, and you find out which of the five is unhappy.',
    'Own passwords, updates, no forgotten doors, gadgets apart.',
  ],
  check: { questions: [
    ask('parts', 'choice', 'The Wi-Fi is gone, but the computer on the cable works as usual. Which part has failed?',
      wrong('The modem', 'Then the cable computer would have no internet either.'),
      wrong('The router with its address translation', 'The cable computer still uses it.'),
      right('The access point inside the box', 'Only the radio part serves the wireless devices alone.')),
    ask('double', 'scenario', 'You plug a new Wi-Fi router into your provider’s router. Now some devices cannot see each other. What is the simplest cure?',
      right('Set the new one to access point mode', 'Then it is only switch and radio, and all devices are in one network again.'),
      wrong('Buy a third router', 'That would add another border.'),
      wrong('Give both networks the same name', 'The name joins nothing. The addresses still belong to two networks.')),
    ask('sat', 'choice', 'The bedroom has no signal. Where does a mesh satellite with a radio backhaul belong?',
      wrong('In the bedroom, in the farthest corner', 'There it hears the router badly, and passes on a bad signal.'),
      right('About halfway, where the router’s signal is still good', 'It needs a good connection backwards to give one forwards.'),
      wrong('Directly beside the router', 'Then it covers the same rooms as the router.')),
    ask('cgnat', 'concept', 'The outer address of your router is 100.80.3.7. You open a port for a home server, but nobody can reach it. Why?',
      wrong('The address is wrong and will change at once', 'It is correct for a provider that shares addresses.'),
      wrong('Ports can only be opened with IPv6', 'IPv4 can do it as well, if the address is public.'),
      right('The provider translates once more, and knows nothing of your exception', '100.64.0.0/10 is reserved for this. You would need a public address, IPv6, or a tunnel to a server outside.')),
    ponder('map', 'practice', 'Draw your own home network: the line, each box, each cable, and the devices. Mark where the provider’s part ends, and write beside each box which of the five jobs it does.', 'Most homes have a line, one or two boxes and ten to thirty devices. Check yourself with three facts: the outer address on the router’s page, the list of devices there, and the address of your computer (`ipconfig` or `ip addr`). If two boxes hand out addresses, you have found a double NAT. If you cannot say which box is the modem, follow the cable from the wall: the first box is the one that speaks the language of the line.'),
    ponder('half', 'scenario', 'A family pays for 500 Mbit/s and measures 120 in the bedroom. They want to order 1,000. What would you test first?', 'Measure beside the router with a cable. If it shows about 500, the line does what it should, and a faster one would change nothing in the bedroom. Then measure beside the router by Wi-Fi, and again in the bedroom. The place where the number falls is the place to work on: another position, a second access point with a cable, or a move from 2.4 to 5 GHz. Only if the cable measurement is already too low is it a matter for the provider.'),
  ] },
  related: [
    { label: 'A home, drawn as a network', to: '/visualizations/home-topology', why: 'Unplug something, and see who notices.' },
    { label: 'Build a home network', to: '/lab/networking/home-network', why: 'With a guest network and a rule.' },
    { label: 'NAT, ICMP and MTU', to: '/learn/nat-icmp-and-mtu', why: 'How one address serves a whole house.' },
    { label: 'No internet', to: '/networks/troubleshoot/no-internet', why: 'Find the fault in somebody else’s hall.' },
    { label: 'Embedded Linux', to: '/learn/embedded-linux', why: 'What runs inside the box.' },
  ],
  references: [
    cite('nat', 'Translation of addresses and ports for a private network.'),
    cite('privateAddresses', 'The three private ranges.'),
    cite('cgnat', 'The shared range 100.64.0.0/10 for translation at the provider.'),
    cite('nistRouter', 'What a router for homes should be able to do for its own security.'),
    cite('docsis', 'Data over television cable.'),
  ],
} satisfies Lesson
