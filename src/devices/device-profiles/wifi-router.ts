import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { common } from '../device-components'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'wifi-router',
  tour: tour('Your phone asks for a web page',
    ['A frame arrives', 'The radio picks up a Wi-Fi frame, checks that it is undamaged and decrypts it.', ['antenna', 'radio']],
    ['The address is read', 'The processor looks at the destination and sees that it is outside your home.', ['cpu']],
    ['It is translated', 'On many home connections the router replaces the private address with its public one, and notes who asked.', ['cpu', 'memory']],
    ['It leaves', 'The packet goes out through the wired port to your provider. The reply follows the same steps in reverse.', ['ports']]),
  overview: {
    what: 'The box between your home and the internet. It gives your devices a network of their own and passes their messages in and out.',
    problem: 'A provider usually gives each home one connection and one address. A home has ten or fifty devices, and most have no socket for a cable.',
    why: 'In the 1990s homes began to have more than one computer. A device was needed that could share a single line, and that ordinary people could set up without knowing how networks work. Wi-Fi was added soon after.',
    where: 'In nearly every home with an internet connection, in cafés and in small offices.',
    evolution: evolution(
      ['1980s', 'Routers join university and research networks. They are expensive boxes, run by specialists.'],
      ['Late 1990s', 'Small boxes for the home share one line between several computers.'],
      ['From 1999', 'Wi-Fi arrives in homes, at 11 megabits a second and with weak encryption.'],
      ['2009', 'Several antennas work together (Wi-Fi 4), and speeds multiply.'],
      ['Mid 2010s', 'Sets of small stations cover large homes as one network.'],
      ['Since 2021', 'The 6 GHz band opens in many countries, giving Wi-Fi more room than ever before.']),
  },
  outside: [
    view('Front', [
      spot('Antennas', 160, 108, 'Often rods that can be turned, or flat pieces inside the case. More of them does not mean a stronger signal, but more ways to shape it.'),
      spot('Status lights', 76, 212, 'Power, internet, Wi-Fi. A red or blinking internet light means that the trouble is outside your home.'),
      spot('Ventilation slots', 200, 224, 'There is no fan. Air has to pass by itself, so do not put the router in a closed cupboard.'),
    ]),
    view('Back', [
      spot('Power socket', 72, 196, 'Usually 12 volts from an adapter. The dangerous voltage never enters the case.'),
      spot('Internet port', 100, 195, 'Often in another colour. This is the only port that faces outwards.'),
      spot('Home ports', 172, 195, 'For devices that stay in one place, such as a TV or a printer. A cable takes them out of the crowded air.'),
      spot('USB', 247, 195, 'On some models: shares a drive or a printer. Leave it unused unless you need it.'),
      spot('Reset button', 247, 168, 'Hold it for about ten seconds, and all the settings return to those on the label.'),
    ], 'wifi-router-back'),
  ],
  hardware: {
    intro: [
      ...simply('The box in the corner is really five or six devices in one case: a radio, a post-sorting office, a receptionist, a directory and a guard. It is also a computer that is switched on day and night, facing the whole internet. That makes it worth knowing.'),
      ...technically('A home router combines an access point, an Ethernet switch, an IP router with address translation, a stateful firewall and several small servers on one Linux-class system. Fast forwarding is done in dedicated hardware. The CPU handles set-up, exceptions and services.'),
      'This describes home routers in general. In many homes the same case also holds the modem.',
      'Choose “The main board” under the model above to see the chips on their own.',
    ],
    diagram: {
      label: 'The architecture of a home router: hardware and network functions.',
      nodes: {
        antennas: ['Antennas', 0, 0, 'connection'], radio: ['Wireless radio', 1, 0, 'connection'], processor: ['Processor', 2, 0, 'logic'], ram: ['RAM', 3, 0, 'logic'],
        encryption: ['Wireless encryption', 0, 1, 'connection'], switching: ['Switching', 1, 1, 'connection'], routing: ['Routing', 2, 1, 'connection'], power: ['Power supply', 3, 1, 'matter'],
        phy: ['Ethernet controllers', 0, 2, 'connection'], dhcp: ['DHCP', 1, 2, 'code'], nat: ['NAT', 2, 2, 'code'], flash: ['Flash storage', 3, 2, 'logic'],
        ports: ['Ethernet ports', 0, 3, 'matter'], dns: ['DNS', 1, 3, 'code'], firewall: ['Firewall', 2, 3, 'code'], firmware: ['Firmware', 3, 3, 'code'],
      },
      links: ['antennas<>radio', 'radio<>encryption', 'radio<>switching', 'processor<>ram', 'processor<>routing', 'power>processor', 'switching<>routing', 'phy<>switching', 'ports<>phy', 'dhcp<>switching', 'routing<>nat', 'flash>firmware', 'nat<>firewall', 'dns<>dhcp', 'firmware>firewall'],
    },
    components: [
      { id: 'processor', name: 'Processor', what: 'The main chip: processor cores with a packet engine beside them.', purpose: 'Runs the router’s software.', how: 'It sets up connections and serves the settings page. For simple forwarding, it leaves the work to faster, dedicated circuits.', technical: 'Two to four Arm or MIPS cores at 1 to 2 GHz, with a packet engine that applies stored rewrite rules at line rate.', inputs: 'Packets and settings', outputs: 'Decisions', connects: 'RAM, flash, radio, switch', common: 'A networking system on a chip', fails: 'The router restarts, or the lights stay on while nothing gets through.', topic: 'cpu-architecture' },
      { id: 'ram', name: 'RAM', what: 'A few hundred megabytes of fast memory.', purpose: 'Holds the notes about every conversation.', how: 'Each open connection takes a line in a table. If the table fills up, new connections fail, and a restart “fixes” it.', technical: 'It holds the connection table, packet buffers and running services. Overlarge buffers add delay under load, a problem known as bufferbloat.', inputs: 'Connections and packets', outputs: 'Quick answers', connects: 'The processor', common: '256 MB to 1 GB', fails: 'Random restarts. When it is only full, new connections fail until the router is restarted.', topic: 'ram-rom' },
      { id: 'flash', name: 'Flash storage', what: 'A small chip that keeps its contents without power.', purpose: 'Keeps the software and your settings.', how: 'Small, because the software is small. A reset button wipes the settings, not the software.', technical: 'Often split into two system areas, so that a failed update can be undone.', inputs: 'Updates and settings', outputs: 'The program at start-up', connects: 'The processor', common: '16 to 256 MB', fails: 'The router forgets its settings, or never gets past its first light.', topic: 'storage-systems' },
      { id: 'ports', name: 'Ethernet ports', what: 'Sockets for network cables, each with a small transformer.', purpose: 'Join wired devices and the way out.', how: 'One port faces your provider. The others are for things in your home.', technical: 'Each port has a small transformer that isolates the cable electrically, and a transceiver that negotiates speed.', inputs: 'Electrical signals', outputs: 'Frames', connects: 'Cables and the switch', common: 'One outward, three or four inward, 1 to 2.5 Gbit/s', fails: 'One socket goes dead. Moving the cable to another one often helps.', topic: 'ethernet' },
      { id: 'radio', name: 'Wireless radio', what: 'One or more radio chips that speak Wi-Fi.', purpose: 'Speaks Wi-Fi.', how: 'Usually two or three radios, one for each band, working at the same time.', technical: 'Each combines medium access, baseband and transceiver, with separate amplifiers. Up to four spatial streams for each band.', inputs: 'Frames, or faint waves', outputs: 'Waves, or frames', connects: 'Antennas and the switch', common: '2.4 and 5 GHz, and 6 GHz in newer ones', fails: 'The network name disappears from the list. Cabled devices carry on.', topic: 'wifi-communication' },
      { id: 'antennas', name: 'Antennas', what: 'Metal shapes, on the outside or printed inside the case.', purpose: 'Send and catch the waves.', how: 'Several together can strengthen the signal towards your phone and carry more than one stream at once.', technical: 'The most common type radiates sideways and hardly at all along its axis. A vertical antenna therefore serves one floor well and the floor above poorly.', inputs: 'Current, or waves', outputs: 'Waves, or current', connects: 'The radio', common: 'Two to eight, some of them inside the case', fails: 'Wi-Fi reaches only the same room.', topic: 'antennas' },
      { id: 'firmware', name: 'Firmware', what: 'The operating system of the router and its settings page.', purpose: 'The software that makes it a router.', how: 'A small Linux system, with a web page for its settings.', technical: 'The maker’s own, often built on an open project such as OpenWrt. Images should be signed and checked before they are installed.', inputs: 'Updates', outputs: 'Everything the router does', connects: 'All parts', common: 'Best set to update itself', fails: 'After a broken update it may hang. Most makers offer a rescue mode over a cable.', topic: 'firmware-security' },
      { id: 'routing', name: 'Routing', what: 'The rule that decides which way a packet leaves.', purpose: 'Chooses where each packet goes next.', how: 'At home the choice is simple: is it for us, or for everyone else? If it is for elsewhere, send it to the provider.', technical: 'Longest-prefix match in the routing table. A home router usually has one local route for each network and one default route.', inputs: 'Packets with a destination', outputs: 'Packets on the right side', connects: 'Home network and provider', common: 'One default route', fails: 'Devices at home still see each other, but nothing beyond.', topic: 'routing-switching' },
      { id: 'switching', name: 'Switching', what: 'The part that passes frames between devices at home.', purpose: 'Joins the devices in your home to each other.', how: 'It learns which device is on which port, and sends each message only there.', technical: 'A table of MAC addresses, filled by watching where frames come from. Traffic between two home devices never reaches the routing function.', inputs: 'Frames', outputs: 'The same frames, on one port', connects: 'Ports, radios and router', common: 'A hardware switch on the main chip', fails: 'Devices cannot reach each other or the router.', topic: 'routing-switching' },
      { id: 'nat', name: 'NAT', what: 'A table of who asked for what.', purpose: 'Lets the whole home share one address.', how: 'Swaps the private address of each device for the public one, and swaps it back in the answers.', technical: 'Port address translation, with a timer for each entry. Some providers translate a second time in their own network, which prevents incoming connections altogether.', inputs: 'Private addresses', outputs: 'One public address', connects: 'Routing and firewall', common: 'For IPv4. IPv6 does not need it', fails: 'With a full or broken table, web pages stop loading, although “connected” is still shown.', topic: 'nat' },
      { id: 'dhcp', name: 'DHCP', what: 'A small service that lends out addresses.', purpose: 'Gives each device an address.', how: 'When something joins, the router lends it an address for a day or so, and tells it where to send things.', technical: 'A reservation ties an address to a MAC address, which is useful for printers and servers.', inputs: 'A request from a new device', outputs: 'Address, gateway, name server', connects: 'The home network', common: 'Addresses such as 192.168.1.2 to 254', fails: 'New devices connect to the Wi-Fi but get no address. Those that already have one carry on for a while.', topic: 'dhcp' },
      { id: 'dns', name: 'DNS', what: 'A small service that answers questions about names.', purpose: 'Passes on questions about names.', how: 'Your devices ask the router. It asks a larger server, and remembers the answer for the next one who asks.', technical: 'A forwarder with a cache. It can encrypt questions to the upstream resolver, and is a handy place to block unwanted names.', inputs: 'Names', outputs: 'Addresses', connects: 'Devices and the provider’s resolver', common: 'dnsmasq on many routers', fails: 'Names stop working, but numeric addresses still do. It looks exactly like “the internet is down”.', topic: 'dns' },
      { id: 'firewall', name: 'Firewall', what: 'A list of rules, checked for every connection.', purpose: 'Decides what may come in.', how: 'Answers to your own questions may pass. Strangers may not. Every exception you add is a door.', technical: 'Stateful filtering with default deny for inbound connections. UPnP lets devices open ports by themselves, and is best switched off unless something needs it.', inputs: 'Packets and rules', outputs: 'Pass or drop', connects: 'NAT and routing', common: 'On by default. Leave it on', fails: 'If it blocks too much, things stop working. If it lets too much in, you notice nothing, and that is worse.', topic: 'firewalls' },
      { id: 'encryption', name: 'Wireless encryption', what: 'Circuits in the radio that scramble every frame.', purpose: 'Keeps your radio traffic private.', how: 'Every device has its own changing key, although all of them use the same password.', technical: 'AES in CCMP or GCMP mode, computed in the radio hardware. WPA3 replaces the vulnerable password handshake with one called SAE. WEP and WPA with TKIP are broken and should not be used.', inputs: 'Frames and session keys', outputs: 'Scrambled frames', connects: 'The radio', common: 'WPA3, or WPA2 with a long password', fails: 'Devices cannot join. Old gadgets that know only outdated methods fail in the same way.', topic: 'wireless-security' },
      common.phy({ name: 'Ethernet controllers', connects: 'The sockets on one side, the switch on the other', common: 'Four or five, often inside the main chip', fails: 'One port goes dead, often after a lightning storm. The others carry on.' }),
      { id: 'power', name: 'Power supply', what: 'An adapter in the wall, and small converters on the board.', purpose: 'Keeps the router running day and night.', how: 'The adapter makes 12 volts from the mains. On the board, coils and switches bring that down to what each chip needs.', technical: 'Switching regulators for 5, 3.3, 1.8 and about 1 V. Consumption is 5 to 15 W around the clock, which adds up to roughly 45 to 130 kWh a year.', inputs: 'Mains voltage', outputs: 'Several steady low voltages', connects: 'Every chip', fails: 'Dead, or restarting now and then. The adapter wears out long before the router does, and is cheap to replace.', topic: 'power-regulation' },
    ],
    tradeoffs: [{ type: 'examples', items: [
    { title: 'Reach or speed', body: '2.4 GHz goes through more walls. 5 and 6 GHz are faster and fade sooner. Good routers offer all of them and guide each device to one.' },
    { title: 'One box or several', body: 'A single strong router is simple. In a large home, two or three smaller ones joined by cable give better coverage than any single one can.' },
    { title: 'Easy or strict', body: 'A button that joins new devices, and ports that open themselves, are convenient. Each is also one more way in.' },
  ] }],
  },
  electronics: {
    text: [
      ...simply('One part of the board handles neat ones and zeros. Another handles radio waves, which are millions of times weaker by the time they arrive. The two are kept apart by metal covers, or the first would drown out the second.'),
      ...technically('The radio section works across an enormous range: transmitting at around 100 milliwatts, and receiving signals below a billionth of a milliwatt on the same antenna moments later. A fast switch, filters and a low-noise amplifier make that possible.', 'Clock harmonics from memory and Ethernet can fall right into the Wi-Fi bands. Shield cans, ground planes and spread-spectrum clocks keep them out.'),
    ],
    supplies: supplies(['Adapter', '12 V', 'All regulators'], ['Input and output', '3.3 V and 1.8 V', 'Flash, Ethernet, control lines'], ['Main chip', 'About 0.9 V', 'Processor and switch'], ['Memory', '1.1 to 1.5 V', 'RAM'], ['Radio amplifiers', '3.3 to 5 V', 'The final push to the antennas']),
    buses: buses(['PCI Express', 'Main chip and Wi-Fi radios', 'Packets'], ['DDR', 'Main chip and RAM', 'Connections and waiting packets'], ['SPI or parallel NAND', 'Main chip and flash', 'Firmware at start-up'], ['SGMII and similar', 'Main chip and Ethernet', 'Frames at 1 to 2.5 Gbit/s'], ['MDIO', 'Main chip and Ethernet', 'Settings and link status']),
  },
  computing: {
    text: [
      ...simply('The first packet of every conversation gets the full treatment: the processor looks at it, checks the rules and writes a note. All the following ones are waved through by a special circuit that simply reads the note. That is how a modest chip can keep up with a fast connection.'),
      ...technically('This is the split between a slow path in software and a fast path in hardware. The kernel’s connection tracking decides, then installs a flow entry with the header rewrite. Later packets are matched and rewritten at line rate by the packet engine, without an [[interrupt]].', 'Features that must look into every packet, such as traffic shaping or intrusion detection, disable that shortcut. It is why a router advertised at a gigabit may manage a fraction of it once they are switched on.'),
    ],
    units: units(['Processor cores', 'First packets, settings page, DHCP, DNS'], ['Packet engine', 'Repeated work: match, rewrite, forward'], ['Switch', 'Traffic between devices at home'], ['Radio processors', 'Timing in the air, down to microseconds'], ['Crypto unit', 'VPN connections']),
  },
  software: {
    layers: layers(
      ['Settings page and app', 'What you see. It only edits files that the rest reads.', 'code'],
      ['Services', 'DHCP, DNS, Wi-Fi access control, updates.', 'code'],
      ['Firewall and NAT rules', 'Part of the kernel, filled in by the services.', 'code'],
      ['Linux kernel', 'Network stack and drivers. It is used in most home routers.', 'logic'],
      ['Bootloader', 'Starts the system, or a rescue mode if the button is held.', 'logic'],
      ['Radio firmware', 'A separate program inside each Wi-Fi chip, with strict timing.', 'logic'],
      ['Hardware', 'Main chip, switch, radios.', 'matter']),
    boot: boot(
      ['Power', 'The converters start, and the main chip leaves reset.'],
      ['Bootloader', 'Sets up the memory and checks the system image.'],
      ['Kernel', 'Loads drivers for switch and radios.'],
      ['Outside', 'It asks the provider for a public address.'],
      ['Inside', 'DHCP, DNS and firewall start.'],
      ['Wi-Fi', 'The radios scan for a quiet channel and announce the name. One to three minutes have passed.']),
    press: press('You change the Wi-Fi password on the settings page',
      ['Browser', 'Sends the new value to the router’s small web server.'], ['Web server', 'Checks that you are logged in, and that the password is long enough.'], ['Configuration', 'The value is written to flash.'], ['Access control service', 'Restarts with the new password.'], ['Radios', 'Everyone is disconnected for a moment. Devices with the old password cannot return.']),
    background: 'It renews its own address, measures how busy the channels are, removes old notes from its table and looks for updates.',
    updates: 'Good routers fetch and install updates at night by themselves. The new version goes into a second area of flash, and the old one stays until the new one has started properly.',
  },
  links: [
    via('Wi-Fi', 'home', 'Frames to and from every wireless device', { technical: 'IEEE 802.11 on 2.4, 5 and 6 GHz.', term: 'wifi', topic: 'wifi-communication' }),
    via('Ethernet', 'home', 'Frames to wired devices', { technical: 'Up to 100 metres of twisted pair at 1 Gbit/s.', term: 'ethernet', topic: 'ethernet' }),
    via('Internet line', 'world', 'Everything for the outside', { technical: 'Ethernet to a modem or fibre terminal, or a modem in the same case.', topic: 'modems-routers' }),
    via('Mesh link', 'home', 'Traffic between several stations of one network', { technical: 'Over the air on a separate band, or better, by cable.', topic: 'access-points' }),
  ],
  exchange: exchange('A phone gets its first page', ['Phone', 'Router', 'Provider and internet'],
    [0, 1, 'May I join? Here is proof that I know the password', 'SAE or a four-way handshake'],
    [1, 0, 'You are in. These are your keys'],
    [0, 1, 'Has anyone an address for me?', 'DHCP discover, as a broadcast'],
    [1, 0, 'Take 192.168.1.23. Ask me for everything else', 'Offer and acknowledgement, with gateway and DNS'],
    [0, 1, 'Where is example.com?'],
    [1, 2, 'Where is example.com?', 'Forwarded, unless it is in the cache'],
    [2, 1, 'At this address'],
    [1, 0, 'At this address'],
    [0, 1, 'Please carry this to that address'],
    [1, 2, 'The same packet, from the router’s own address', 'Source address and port rewritten by NAT'],
    [2, 1, 'The answer'],
    [1, 0, 'The answer, addressed to the phone again']),
  cloud: {
    text: [
      ...simply('A router works without any cloud. Some makers add an app that reaches your router through their servers. That is convenient when you are away, and it means that their servers can reach into your home network too.'),
      ...technically('Providers manage their boxes remotely with a protocol made for that purpose, to set them up and to update them. Cloud-managed systems keep the configuration on a server and push it to the devices. Forwarding stays local and continues when the server is out of reach.'),
    ],
    local: ['Wi-Fi and wired connections at home', 'Printing and casting to a TV', 'Addresses for new devices', 'Settings, through its own page'],
    online: ['Everything on the web', 'Updates', 'The maker’s app when you are away from home', 'Accurate time'],
  },
  security: {
    text: ['Everything you do at home passes through this box, and anyone on the internet can knock on its door. A few minutes of care go a long way.', ...technically('NIST has published recommended requirements for consumer routers (IR 8425A). They cover unique identity, secure configuration, protected updates, logging and a declared support period, and make a useful checklist when you choose one.')],
    features: [
      guards.password({ name: 'Change the admin password', defence: 'This password protects the settings. The Wi-Fi password is a separate one. Change both if they are not already unique to your router.' }),
      guards.updates({ name: 'Turn on automatic updates', risk: 'Router holes are found all the time and used quickly, often by automatic scanners.', defence: 'Let it update itself. If the maker no longer offers updates, it is time for a new router.' }),
      guards.wireless({ name: 'Use WPA3 or WPA2', defence: 'Choose a long password, and switch off joining by a PIN (WPS). Without the password, a listener hears noise.' }),
      { name: 'Keep outsiders out', topic: 'firewalls', risk: 'Something on the internet reaches the settings page or a device at home.', defence: 'Settings should not be reachable from outside. Remove port forwards you no longer need, and switch off UPnP unless something depends on it.' },
      guards.separate({ name: 'Give guests and gadgets their own network', defence: 'A cheap camera then cannot reach your laptop.' }),
      guards.secureBoot({ risk: 'Altered firmware watches or redirects everything you do.' }),
    ],
  },
  system: {
    diagram: {
      label: 'A packet’s way through a home router, between your devices and the internet.',
      nodes: {
        phone: ['Phone', 0, 0, 'machines'], tv: ['TV on a cable', 0, 1, 'machines'], printer: ['Printer', 0, 2, 'machines'],
        radio: ['Radio', 1, 0, 'connection'], switch: ['Switch', 1, 1, 'connection'], services: ['DHCP and DNS', 1, 2, 'code'],
        engine: ['Packet engine', 2, 0, 'logic'], cpu: ['Processor', 2, 1, 'logic'], table: ['Connection table', 2, 2, 'logic'],
        wan: ['Internet port', 3, 0, 'matter'], modem: ['Modem', 3, 1, 'connection'], net: ['Internet', 3, 2, 'connection'],
      },
      links: ['phone<>radio', 'tv<>switch', 'printer<>switch', 'radio<>switch', 'switch<>cpu', 'switch<>services', 'switch<>engine', 'cpu<>engine', 'cpu<>table', 'engine<>wan', 'wan<>modem', 'modem<>net'],
      frames: [{ name: 'Inside the router', from: [1, 0], to: [2, 2] }],
    },
    flows: [
      flow('first', 'The first packet of a conversation', steps(
        ['Received', 'The radio catches the frame, checks it and removes the encryption.', ['phone', 'radio']],
        ['Not for us', 'The address belongs to another network, so the frame is handed up to the processor.', ['radio', 'switch', 'cpu'], 'The destination MAC address is the router’s own. The IP destination is not. Together that means “route this”.'],
        ['Rules and a note', 'The firewall allows it. The processor picks a free port number, writes down who asked, and puts the public address on the packet.', ['cpu', 'table'], 'The entry holds both address pairs, the protocol and a timer. A TCP entry lives for hours, and a UDP entry for seconds to minutes.'],
        ['The engine learns', 'The rewrite rule is copied into the packet engine, for all that follow.', ['cpu', 'engine']],
        ['Out', 'The packet leaves for the modem.', ['engine', 'wan', 'modem', 'net']])),
      flow('rest', 'All the packets that follow', steps(
        ['An answer arrives', 'The packet engine compares it with its list of rules.', ['net', 'modem', 'wan', 'engine']],
        ['Rewritten in passing', 'It matches. The phone’s own address goes back in, and the processor sleeps on.', ['engine'], 'Header fields and checksums are updated in hardware, at full line speed.'],
        ['Sorted by urgency', 'A video call may go ahead of a download, if the router is set up for that.', ['engine', 'switch', 'radio']],
        ['Back through the air', 'Encrypted again, with this phone’s key.', ['switch', 'radio', 'phone']])),
      flow('stranger', 'A packet nobody asked for', steps(
        ['A knock', 'A computer somewhere tries an address and a port. This happens to every home connection, many times a day.', ['net', 'modem', 'wan', 'engine']],
        ['No rule matches', 'The engine does not know it and asks the processor.', ['engine', 'cpu']],
        ['No note either', 'Nobody at home started this conversation.', ['cpu', 'table']],
        ['Dropped', 'The packet is thrown away without an answer. Your devices never learn of it.', ['cpu']])),
      flow('local', 'You print from the phone', steps(
        ['Same network', 'The phone sees from the printer’s address that it is close by, and speaks to it directly.', ['phone', 'radio'], 'It compares the network part of both addresses, then asks for the printer’s MAC address with ARP.'],
        ['Straight through the switch', 'No routing, no translation, no internet.', ['radio', 'switch', 'printer']])),
      flow('page', 'Somebody opens a web page', [
      { title: 'Out of the air', body: 'The antennas pick up a faint wave. The radio turns it into data, and the encryption is taken off.', at: ['antennas', 'radio', 'encryption'] },
      { title: 'Inside, or outside?', body: 'The router looks at the destination. A printer at home would be a job for the switch. A website is outside, so it is a job for routing.', technical: 'Frames addressed to the router’s own MAC address go up to the IP layer. All others are switched directly.', at: ['radio', 'switching', 'routing'] },
      { title: 'Rewrite the sender', body: 'The phone’s private address means nothing on the internet. The router puts its own in its place, and notes who asked.', technical: 'A new entry in the connection table maps the inside address and port to an outside port.', at: ['routing', 'nat', 'processor', 'ram'] },
      { title: 'Past the guard', body: 'Outgoing requests are normally allowed, and the guard remembers them, so that the answers may come in.', at: ['nat', 'firewall'] },
      { title: 'The answer comes back', body: 'The router finds the note, restores the phone’s address, and sends it through the air. A packet nobody asked for has no note, and is dropped.', technical: 'Once a flow is known, hardware offload handles the rest of its packets without troubling the CPU.', at: ['firewall', 'nat', 'routing', 'switching', 'radio', 'antennas', 'encryption'] },
      ], 'hardware'),
    ],
  },
  specs: { processor: '2 to 4 Arm or MIPS cores with a packet engine', memory: '256 MB to 1 GB', storage: '16 to 256 MB of flash', power: '12 V adapter', energy: '5 to 15 W, day and night', system: 'Linux, adapted by the maker', links: 'Wi-Fi, Ethernet, and a line to the provider', offline: 'The home network carries on', updates: 'Automatic at best. Support ends after some years' },
  learn: {
    first: ['networking-fundamentals', 'modems-routers', 'ip-addressing'], further: ['nat', 'routing-switching', 'dhcp', 'wifi-communication'], security: ['firewalls', 'wireless-security', 'network-hardware-security'],
    see: [see('Packet journey', '/lab/packet', 'Send a message and see what each stop on the way can read.'), see('How Wi-Fi works', '/learn/how-wifi-works', 'Move a sender and watch the waves spread.'), see('How your phone connects to the internet', '/learn/connecting-to-the-internet', 'The router’s part, from the phone’s side.'), see('Share one address with NAT', '/lab/networking/nat-gateway', 'Watch the router rewrite addresses and keep its list.'), see('A home router, opened up', '/visualizations/router-model', 'Look at the parts of a router in space.'), see('Inside a home network', '/learn/home-network', 'How the box and everything behind it fit together.')],
    terms: ['router', 'nat', 'dhcp', 'dns', 'arp', 'mac-address', 'gateway', 'packet', 'wpa3'],
  },
  references: [cite('nistRouter', 'Recommended security requirements for home routers.'), cite('nat', 'How address translation works.'), cite('dhcp', 'How addresses are lent.'), cite('wpa3', 'What WPA3 improves.'), cite('ciscoRf', 'Bands, channels and antennas.')],
} satisfies DeviceProfile
