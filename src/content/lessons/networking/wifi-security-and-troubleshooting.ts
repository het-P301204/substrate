import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'wifi-security-and-troubleshooting',
  intro: {
    what: 'Two skills that belong together: choosing a protection that really protects, and finding out why a Wi-Fi is slow, unstable or refuses you.',
    why: 'Radio passes through walls. Whoever is near can listen, call out, and pretend to be a network. And when something fails, there is no cable to look at.',
    problem: 'The menu of a router offers five modes with similar names, and “Wi-Fi does not work” can mean at least four different things.',
    where: 'At home with one password, in offices with a login for each person, and in cafés, trains and hotels with no protection at all.',
    engineer: 'Both skills rest on the same knowledge: the steps in which a device joins. Know them, and an error message tells you which step failed.',
  },
  simple: [
    { type: 'statement', text: 'A club has one password for all members. Whoever knows it gets in. What happens when a member leaves in anger?' },
    'You have to choose a new password and tell everybody. That is the state of affairs in most homes, and there it is fine. The mode is called **Personal**. In a company with five hundred people it would be hopeless. There, everybody shows their own card at the door, and a card can be withdrawn. That mode is called **Enterprise**.',
    'How do you prove that you know a password without saying it? Somebody could be listening. In the older mode, **WPA2**, both sides show the result of a calculation in which the password plays a part. It never travels through the air. But a listener can take this result home and try millions of passwords against it, until one fits. A short password then has no chance.',
    'The newer mode, **WPA3**, takes this away. Its greeting is built so that every guess needs a new conversation with the network. A thief can no longer try at home, only at your door, one after the other, and the door notices.',
    'One trick remains where a network has no password, or one that everybody knows: a stranger opens a network with the same name. Your phone sees a familiar sign and goes in by itself. This is called an **evil twin**. In a company, a check of the login server stops it. Elsewhere the remedy is a habit: use encrypted pages, take warnings seriously, and let your phone forget the networks of hotels.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'WPA2', body: 'Since 2004. Still safe with a long password that is in no dictionary.' },
      { name: 'WPA3', body: 'Since 2018. Protects even a weak password from being tried out at home, and always protects the control messages.', term: 'wpa3' },
      { name: 'Personal', body: 'One password for all, also called a pre-shared key.' },
      { name: 'Enterprise', body: 'A login or certificate for each person or device, checked by a server.' },
      { name: 'Four-way handshake', body: 'Four messages in which both sides prove that they know the key, and make fresh keys for this session.', term: 'fourway' },
      { name: 'Protected management frames', body: 'Control messages such as “you are disconnected” carry a proof of origin. Without it, anybody can throw devices off a network.' },
      { name: 'Captive portal', body: 'The page in a hotel that wants a room number. It decides who may use the internet. It encrypts nothing.' },
      { name: 'Guest network', body: 'A second name with a network of its own. Guests reach the internet and none of your devices.' },
    ] },
    { type: 'table', id: 'wifi-protection' },
    'Two old modes are still offered by some boxes. **WEP** can be broken in minutes, and the first **WPA** with TKIP is outdated as well. If a device knows nothing newer, it belongs in a network of its own, or in the bin.',
  ],
  inside: [
    'You open your laptop in an office. The network is in Enterprise mode. The access point does not know you, and it does not need to.',
    { type: 'walk', title: 'Who are you? Ask the server', diagram: {
      label: 'A laptop, an access point, a login server and a directory of accounts, with the office network behind a closed door.',
      nodes: { laptop: ['Laptop', 0, 0, 'machines'], ap: ['Access point', 1, 0, 'connection'], radius: ['Login server', 2, 0, 'code'], dir: ['Accounts', 3, 0, 'logic'], cert: ['Server’s certificate', 2, 1, 'logic'], door: ['Office network', 1, 1, 'connection'] },
      links: ['laptop<>ap: radio', 'ap<>radius: RADIUS', 'radius<>dir', 'cert>radius', 'ap<>door'],
    }, steps: [
      { title: 'Knocking', body: 'The laptop joins, but the door behind the access point stays shut. Only messages about the login may pass.', technical: 'IEEE 802.1X. The laptop is the supplicant, the access point the authenticator. Until the login is done, nothing but EAP frames goes through.', at: ['laptop', 'ap'] },
      { title: 'The access point passes it on', body: 'It wraps the answers of the laptop into messages for the login server, and understands none of them.', technical: 'EAP over the air, RADIUS over UDP port 1812 behind it. New login methods need no change in the access points.', at: ['laptop', 'ap', 'radius'] },
      { title: 'The server proves itself first', body: 'It shows a [[certificate]]. The laptop checks that it is really the server of this company.', technical: 'A TLS handshake inside EAP. This check is what stops an evil twin. A laptop that accepts any certificate gives its password to anybody.', at: ['radius', 'cert', 'laptop'] },
      { title: 'Now you', body: 'Through this protected channel the laptop shows a certificate of its own, or a name and password.', technical: 'EAP-TLS uses certificates on both sides and no password at all. PEAP and similar methods send a password inside the tunnel.', at: ['laptop', 'radius', 'dir'] },
      { title: 'Yes, and this is your room', body: 'The server says yes, and adds which network the laptop belongs to. Then the door opens.', technical: 'An Access-Accept with key material and, if wanted, the number of a [[vlan]]. After that comes the usual four-way handshake for the session keys.', at: ['radius', 'ap', 'door'] },
    ] },
    'At home the first four steps fall away. The password takes the place of the server, and the four messages at the end are the same.',
  ],
  deep: [
    ...simply(
      '**When it does not work, ask four questions in this order.** Each one can be answered by looking.',
      { type: 'code', language: 'text', title: 'Four questions', code: '1  Do I see the name?         no: distance, band, or switched off\n2  Does it let me in?         no: password, mode, or a full list\n3  Do I have an address?      169.254...: no answer from DHCP\n4  Does the router answer?    yes: the fault is behind the Wi-Fi', notes: [
        { line: 1, text: 'A gadget that knows only 2.4 GHz will never see a network at 5 GHz.' },
        { line: 2, text: 'After a change of password, delete the network on the device and join afresh.' },
        { line: 3, text: 'You are on the Wi-Fi and still have no network. This looks like “connected, no internet”.' },
        { line: 4, text: 'Try `ping` with the address of the router. If the answers come quickly and regularly, the radio is fine, and you can stop looking there.' },
      ] },
      '**When it is slow**, stand beside the router and try again. Is it fast there? Then the air is to blame: distance, walls, or neighbours. Is it slow there, too? Try with a cable. If the cable is slow as well, the Wi-Fi is innocent, and the line is the place to look.',
      '**When it comes and goes**, note the time. Always at noon and in the kitchen: the microwave. Every evening: the neighbours watch films. Every few minutes and everywhere: the router itself, perhaps too hot, perhaps restarting on a radar channel.',
    ),
    ...technically(
      '**Why WPA2 can be tried out offline.** The master key is derived from password and network name with 4,096 rounds of a hash function. Whoever records the four messages can repeat the derivation for each word of a list and compare. The strength is therefore only the number of guesses that the password forces:',
      { type: 'formula', tex: 't = \\frac{N^{L}}{2\\,r}', inputs: [
        { symbol: 'N', name: 'different characters', unit: '', min: 10, max: 94, value: 36, step: 1 },
        { symbol: 'L', name: 'length, chosen at random', unit: '', min: 6, max: 16, value: 8, step: 1 },
        { symbol: 'r', name: 'guesses each second', unit: '1/s', min: 1e4, max: 1e9, value: 1e6, log: true },
      ], result: { symbol: 't', name: 'time until it is found, on average', unit: 's', of: (v) => v.N ** v.L / (2 * v.r) }, say: (v, t) => { const days = t / 86400; return `${days < 1 ? 'Less than a day.' : days < 365 ? `About ${Math.round(days)} days.` : days < 3.65e7 ? `About ${Number((days / 365).toPrecision(2)).toLocaleString('en-GB')} years.` : 'Longer than anybody will wait.'} Each further character multiplies the time by ${v.N}. A word from a dictionary falls in seconds, whatever its length.` } },
      'WPA3 replaces this by SAE, a [[diffie-hellman]] exchange in which the password is mixed in. A listener learns nothing that can be tested offline. An active attacker gets one guess for each attempt. And because the secrets are fresh, a password that leaks later does not open old recordings.',
      '**Transition mode** offers WPA2 and WPA3 under one name, for old devices. It is practical, but the password is then only as well protected as with WPA2, since a listener simply waits for an old device.',
      '**Protected management frames** (802.11w) are required by WPA3. They end the cheapest disturbance of all: forged messages that tell every device to leave. They cannot stop somebody who simply jams the channel. **Enhanced Open** encrypts an open network without a password. It stops people at the next table from listening, and proves nothing about who runs the network.',
      '**Reading the numbers.** Three of them tell most of the story: signal, retries, and channel use. Weak signal and many retries mean distance. Strong signal and many retries mean interference. Strong signal, few retries and a channel that is busy 80% of the time mean too many devices, or neighbours.',
      { type: 'code', language: 'bash', title: 'Commands that only look', code: '# Windows\nnetsh wlan show interfaces\nnetsh wlan show networks mode=bssid\n# Linux\niw dev wlan0 link\niw dev wlan0 station dump\n# Both: the router, once a second (on Windows add -t to go on)\nping 192.168.1.1', notes: [
        { line: 3, text: 'All networks around you with channel and strength. Count how many share your channel.' },
        { line: 6, text: 'Shows signal, rates and “tx retries”. Compare the retries with the packets sent: a few percent are normal, a third is not.' },
        { line: 8, text: 'Replace the address by your router’s. Even times of a few milliseconds are healthy. Jumps to several hundred show that packets wait for the air.' },
      ] },
    ),
  ],
  world: [
    'A worked fault. “In the kitchen the video stops around noon. In the evening it is perfect.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'One place and one time of day. The line to the provider does not know either of them. So it is the air.' },
      { name: 'What you test', body: 'At noon, `ping` to the router jumps from 3 ms to 400 ms and loses every fifth packet. The signal stays at −58 dBm. `netsh wlan show interfaces` says 2.4 GHz, channel 11.' },
      { name: 'What it was', body: 'A strong signal and many losses mean interference. The microwave oven works at about 2.45 GHz. The tablet was moved to 5 GHz, and lunch and film got along.' },
    ] },
    { type: 'examples', items: [
      { title: 'Connected, and no internet', body: 'The radio works. The address is 169.254.x.x, so nobody answered the request for one. The list of the router was full, because every visitor of a year still had a lease.', to: '/networks/troubleshoot/no-internet' },
      { title: 'A printer that refuses WPA3', body: 'It is ten years old and knows only WPA2. A second name in WPA2 for such devices, in a network of its own, is better than lowering the protection for all.' },
      { title: 'Conference in a hotel', body: 'Open network with a portal. The names of the sites you visit can be read by others nearby, the content of `https` pages cannot. A [[vpn]] hides the names as well, from the hotel and not from its own operator.', to: '/learn/vpn-and-tunnels' },
      { title: 'A camera falls off the net', body: 'Each night at three. The router updates itself and restarts, and the camera tries only once to come back. A new firmware for the camera helped.', to: '/how-things-work/security-camera' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Where a Wi-Fi link can fail, from the device over the air to the access point, the address service, the router and the line.',
      nodes: { device: ['Device', 0, 0, 'machines'], air: ['The air', 1, 0, 'connection'], ap: ['Access point', 2, 0, 'connection'], noise: ['Neighbours, ovens', 0, 1, 'matter'], keys: ['Password and mode', 1, 1, 'logic'], dhcp: ['Address service', 2, 1, 'connection'], router: ['Router', 3, 0, 'connection'], line: ['Provider’s line', 3, 1, 'connection'] },
      links: ['device<>air', 'air<>ap', 'noise>air: disturb', 'keys>ap', 'ap<>router', 'dhcp<>router', 'line<>router'],
    }, components: [
      { id: 'device', name: 'Device', purpose: 'Begins every connection.', how: 'It picks a network that it knows, often the strongest, and sometimes one that it should leave.', technical: 'Drivers matter. If one device is slow and its neighbour on the same table is not, look here first.', inputs: 'A saved list of networks', outputs: 'Requests to join', connects: 'The air', topic: 'wifi-communication' },
      { id: 'air', name: 'The air', purpose: 'Carries every frame, one after the other.', how: 'Shared by all on the same channel, including people you have never met.', inputs: 'Signals', outputs: 'Signals, weaker', connects: 'Device and access point', topic: 'signal-propagation', fails: 'Distance shows as weak signal, crowding as long and uneven delay.' },
      { id: 'noise', name: 'Neighbours, ovens', purpose: 'Not part of your network, and still part of your problem.', how: 'Other networks take airtime. Things that are not Wi-Fi do not even wait their turn.', inputs: 'Their own work', outputs: 'Disturbance', connects: 'The air', topic: 'interference' },
      { id: 'ap', name: 'Access point', purpose: 'Decides who gets in.', how: 'It compares proof of the password, or asks a server.', technical: 'It also has a limit of clients. Cheap ones become unreliable after a few dozen.', inputs: 'Frames', outputs: 'Frames', connects: 'Air and cable', topic: 'access-points' },
      { id: 'keys', name: 'Password and mode', purpose: 'Keep strangers out and content private.', how: 'Both sides need the same password and at least one mode in common.', inputs: 'Your settings', outputs: 'Session keys', connects: 'Access point', topic: 'wireless-security', fails: 'A device that knows only an old mode reports “wrong password”, although the password is right.' },
      { id: 'dhcp', name: 'Address service', purpose: 'Gives each device an address.', how: 'Usually inside the router.', inputs: 'A call to everybody', outputs: 'Address, mask, gateway, name server', connects: 'Router', topic: 'dhcp', fails: 'Then the device gives itself an address that begins with 169.254, and reaches nobody outside.' },
      { id: 'router', name: 'Router', purpose: 'The first thing to test.', how: 'If it answers a ping quickly and evenly, everything before it works.', inputs: 'Packets', outputs: 'Packets', connects: 'Access point and line', topic: 'modems-routers' },
      { id: 'line', name: 'Provider’s line', purpose: 'Leads to the rest of the world.', how: 'It is often blamed on the Wi-Fi, and the other way round.', inputs: 'Packets', outputs: 'Packets', connects: 'Router and provider', topic: 'network-performance' },
    ] },
  ],
  system: [
    'The protection of Wi-Fi covers only the stretch between device and access point. Beyond it, packets travel as they were. That is why [[tls|TLS]] is needed as well. The two do not replace each other: one keeps strangers off your network, the other keeps your conversation private along the whole way.',
    { type: 'mermaid', label: 'A flowchart that separates faults of the air from faults of the network behind it, by a ping to the router and a test beside it.', caption: 'Halve the distance first. Two tests separate air, cable and line.', code: `flowchart TB
  A["Slow or unstable"] --> B["Ping the router"]
  B -->|quick and even| C["The air is fine.<br/>Test line and names"]
  B -->|slow or uneven| D["Stand beside the router"]
  D -->|now it is good| E["Distance or walls"]
  D -->|still bad| F["Look at band and channel"]
  F -->|crowded| G["Change band or channel"]
  F -->|quiet| H["Device driver,<br/>or the router itself"]` },
    'The keys live in the radio chip and in the [[firmware]] around it. If there is a flaw in them, even the right mode does not protect you. So updates of routers and phones are part of Wi-Fi security.',
  ],
  security: [
    'For each danger: how you notice it, what limits it, and what prevents it.',
    { type: 'concepts', items: [
      { name: 'Evil twin', body: 'Notice: a known name in the wrong place, a certificate warning, a login page that asks for more than usual. Limit: `https` everywhere. Prevent: in companies, devices that check the certificate of the login server; at home, delete networks you no longer use, and turn off joining by itself.' },
      { name: 'Guessed password', body: 'Notice: unknown devices in the router’s list. Limit: a guest network, so that not everybody needs the main password. Prevent: WPA3, or fifteen random characters and more.' },
      { name: 'Rogue access point', body: 'Notice: a controller reports unknown boxes on the cable. Limit: ports that ask for a login. Prevent: a network good enough that nobody brings their own.' },
      { name: 'Forced disconnections', body: 'Notice: all devices drop at once, again and again. Limit: use a cable for what must not fail. Prevent: protected management frames.' },
      { name: 'Push-button set-up', body: 'WPS lets a device join by a button or a short number. The number can be guessed. Turn that part off.' },
    ] },
    ...technically('Test only networks that are yours. Recording other people’s traffic is forbidden in many countries, even if it is not encrypted.'),
  ],
  takeaways: [
    'WPA2 is as strong as its password. WPA3 no longer lets anybody test guesses at home.',
    'Personal means one password for all, Enterprise an identity for each. Only the second can be withdrawn singly.',
    'In Enterprise mode, a device must check the certificate of the login server.',
    'Wi-Fi encryption ends at the access point. TLS goes the whole way.',
    'Ask in order: seen, let in, address, router. Then you know on which side the fault lies.',
    'Weak signal means distance. Strong signal with many losses means interference.',
  ],
  check: { questions: [
    ask('sae', 'concept', 'What does WPA3-Personal do better than WPA2-Personal?',
      wrong('It makes the signal reach further', 'The mode has no influence on the radio.'),
      right('Somebody who listens cannot try out passwords at home', 'Every guess needs a new exchange with the access point, which is slow and noticeable.'),
      wrong('It needs no password', 'It does. A network without one can use Enhanced Open, which is something else.')),
    ask('leave', 'scenario', 'An employee leaves the company. Which Wi-Fi makes the least work?',
      wrong('WPA2-Personal with a very long password', 'The person knows it, however long it is. Everybody else would need a new one.'),
      wrong('A hidden network name', 'They know the name, and hiding it has never protected anything.'),
      right('Enterprise mode with one account or certificate each', 'One account is closed, and nobody else notices.')),
    ask('169', 'choice', 'A phone shows full bars, and its address begins with 169.254. What is the problem?',
      right('Nobody gave it an address', 'The radio works. DHCP did not answer, so the phone picked a link-local address that leads nowhere.'),
      wrong('The signal is too strong', 'A strong signal is no fault.'),
      wrong('The password was wrong', 'Then it would not have joined at all.')),
    ask('retry', 'scenario', 'The signal is −52 dBm, and a quarter of all frames has to be repeated. What fits best?',
      wrong('The access point is too far away', 'At −52 dBm it is in the same room or the next.'),
      right('Something else uses the same frequencies', 'Strong signal and many repeats is the pattern of interference. Change the channel or, better, the band.'),
      wrong('The password is too short', 'The password has nothing to do with repeats.')),
    ponder('portal', 'concept', 'A café offers a network without a password but with a login page. A friend says that the login makes it safe. What do you answer?', 'The page decides who may use the internet. It does not encrypt the radio. Unless the café uses Enhanced Open, frames travel in the clear, and people nearby can read what is not encrypted by itself. Pages with https stay private, though the names of the sites may be visible. And nobody proves that this network belongs to the café: anyone could offer the same name and the same page. So use encrypted pages or a VPN that you trust, and stop at certificate warnings.'),
    ponder('home', 'practice', 'Open the page of your router and look at three things: the protection mode, the list of devices, and whether there is a guest network. What would you change?', 'The mode should be WPA3, or WPA2 and WPA3 together if old devices need it, and never WEP or TKIP. Go through the list and match each entry to a device you know. Phones may appear with changing random addresses, which is normal. If there is something you cannot place, change the password, and see who complains. A guest network is worth switching on for visitors and for gadgets such as bulbs and televisions. Finally look for the date of the last firmware update.'),
  ] },
  related: [
    { label: 'A Wi-Fi network in depth', to: '/learn/wifi-networks-in-depth', why: 'Signal, noise, channels and airtime.' },
    { label: 'Wi-Fi that comes and goes', to: '/networks/troubleshoot/wifi-interference', why: 'A case to solve with tests of your choice.' },
    { label: 'Drown out a neighbour', to: '/lab/wireless/interference', why: 'Two transmitters and one receiver.' },
    { label: 'TLS and certificates', to: '/learn/tls-and-certificates', why: 'What protects you beyond the access point.' },
  ],
  references: [
    cite('wpa3', 'WPA3, protected management frames and Enhanced Open.'),
    cite('hostapd', 'An open implementation of an access point with WPA2, WPA3, 802.1X, EAP and RADIUS.'),
    cite('eap', 'The framework for logins, and the role of the server behind the access point.'),
    cite('eapTls', 'Login with certificates on both sides.'),
    cite('radius', 'The protocol between access point and login server, on UDP port 1812.'),
    cite('nistWlan', 'Separate networks, fixed configurations and monitoring.'),
  ],
} satisfies Lesson
