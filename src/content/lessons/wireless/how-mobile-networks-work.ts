import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-mobile-networks-work',
  intro: {
    what: 'A mobile network covers a country with thousands of small radio areas, called cells, and joins them to a core: a set of computers that knows every subscriber, finds them, and carries their data.',
    why: 'One strong transmitter for a whole city could serve only a few hundred calls at once, for there are only so many frequencies. Many weak ones can use the same frequencies again and again.',
    problem: 'Millions of people move about, and each wants to be reachable, to keep talking while driving, and to pay only their own bill. The network must know where everybody is without asking them all the time, and must not let strangers find out.',
    where: 'In every phone, and also in cars, card terminals, lifts, electricity meters, tablets and home routers with a SIM card.',
    engineer: 'It is one of the largest machines that people have built, and it is specified in public documents. Whoever knows its parts can read a coverage map, plan a product with a modem, and judge which of its promises about security hold.',
  },
  simple: [
    { type: 'statement', text: 'A postman wants to bring you a letter, but you never stay in one house. How does he find you?' },
    'He could run through the whole country and call your name. That would take too long. So you make an arrangement. Whenever you move to another **district**, you send a card to the post office: “I am in the northern district now.” While you stay inside the district, you say nothing. When a letter arrives, the post office has your name called out in that one district only. You answer, and the letter comes to your door.',
    'A mobile network works like that. The houses are **cells**, each with a radio station, the base station. The post office is the **core network**. Your phone reports when it enters another district. The rest of the time it is almost silent, and only listens now and then for its name. That is one reason why a phone can lie in your pocket for days.',
    'Now you are on a call and sitting in a train. This time the network cannot wait until you change the district. It must know your cell at every moment, because your voice has to come out of the right mast. So your phone keeps measuring how well it hears the masts around it, and reports this. When another one becomes clearly better, the old mast hands you over. This is a **handover**, and if all goes well, you notice nothing.',
    'Why so many masts, and not one tall one? Think of a hall in which everybody wants to talk. If one person speaks through a loudspeaker, all others must be silent. If people stand in small groups and speak softly, a hundred conversations fit into the same hall. Small cells are such groups. That is why there are more masts in a city than in the mountains, although the way is shorter.',
    'And who are you to the network? Not your phone and not your number. It knows you by the **SIM card**, or its built-in form, the eSIM. It holds a secret that only the card and your provider share. With this secret, the card proves who you are, and in newer networks the network also proves who it is.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Cell', body: 'The area that one radio unit of a base station serves. A mast often carries three, each covering a third of the circle.' },
      { name: 'Base station', body: 'The radio side of the network. In 4G it is called eNodeB, in 5G gNB.' },
      { name: 'Radio access network', body: 'All base stations together, with the lines between them.' },
      { name: 'Core network', body: 'Computers in a few data centres. They check who you are, remember roughly where you are, and pass your data to and from the internet.' },
      { name: 'SIM', body: 'A small, protected computer with your subscription number and a secret key. The key never leaves it.' },
      { name: 'Paging', body: 'Calling a silent phone in all cells of its district, because something has arrived for it.' },
      { name: 'Handover', body: 'Moving a running connection from one cell to another.' },
      { name: 'Backhaul', body: 'The line from the mast to the core, usually glass fibre, sometimes a radio link.', term: 'backhaul' },
    ] },
    '**Two kinds of traffic.** One is what you want to send: voice, pictures, pages. This is called user data. The other is what the network says to organise itself: who are you, change to that cell, wake up. This is called signalling. From 4G on, the two take different ways through the core, and the separation makes the plan of the network much easier to read.',
    '**The generations share one idea and use other names.** A new generation comes about every ten years. The parts below do nearly the same jobs in 4G and 5G.',
    { type: 'code', language: 'text', title: 'Who does what in 4G and 5G', code: 'job                              4G                     5G\nradio station                    eNodeB                 gNB\nknows where you roughly are      MME                    AMF\nsets up your connection          MME and gateways       SMF\ncarries your data                S-GW and P-GW          UPF\nkeeps the subscriber records     HSS                    UDM\nwaves on the air                 OFDM                   OFDM, more variants', notes: [
      { line: 3, text: 'Mobility Management Entity in 4G, Access and Mobility Management Function in 5G. Your data does not normally pass through it. Only tiny messages of narrowband devices, such as meters, may travel inside the signalling.' },
      { line: 5, text: 'Serving and packet gateway in 4G, User Plane Function in 5G. It can stand close to the mast, which shortens the way.' },
      { line: 6, text: 'Home Subscriber Server in 4G, Unified Data Management in 5G.' },
    ] },
  ],
  inside: [
    'A message arrives for a phone that sleeps in a bag on a train. Shortly afterwards the train leaves the cell. This is the way through a 5G network.',
    { type: 'walk', title: 'Found, woken and handed over', diagram: {
      label: 'The internet leads to the user gateway of the core, which is joined to both masts. Session control and mobility control direct it, and subscriber data stands beside them. The phone can reach both masts by radio.',
      nodes: { net: ['Internet', 0, 0, 'connection'], smf: ['Session control, SMF', 1, 0, 'code'], udm: ['Subscriber data, UDM', 2, 0, 'code'], upf: ['User gateway, UPF', 0, 1, 'connection'], amf: ['Mobility control, AMF', 1, 1, 'code'], a: ['Mast A', 0, 2, 'connection'], b: ['Mast B', 1, 2, 'connection'], phone: ['Phone with SIM', 0, 3, 'machines'] },
      links: ['net<>upf: data', 'upf<>smf', 'smf<>amf', 'amf<>udm', 'upf<>a: data', 'upf<>b', 'amf<>a', 'amf<>b: signalling', 'a<>b: direct line', 'a<>phone: radio', 'b<>phone'],
    }, steps: [
      { title: 'Already known', body: 'When the phone was switched on this morning, SIM and network proved their identity to each other. Since then the core has known the phone and its district.', technical: 'Registration at the AMF, with authentication based on data from the UDM. The AMF assigns a registration area, a list of tracking areas, and a temporary identity.', at: ['phone', 'a', 'amf', 'udm'] },
      { title: 'Something arrives', body: 'The message reaches the gateway. The gateway has no open way to the phone, for it is asleep. It keeps the message and tells the control side.', technical: 'The UPF buffers the packet and notifies the SMF, which turns to the AMF.', at: ['net', 'upf', 'smf', 'amf'] },
      { title: 'Calling the name', body: 'All masts of the district call the phone. It wakes for a few thousandths of a second at agreed moments, and hears its call.', technical: 'Paging with the temporary identity, not with the permanent one. The rhythm, a cycle of typically 0.32 to 2.56 seconds, is a compromise between battery life and delay.', at: ['amf', 'a', 'b', 'phone'] },
      { title: 'Here I am', body: 'The phone answers through the mast that it hears best. Now the network knows the cell. Keys are derived, and the way for the data is opened.', technical: 'Random access, then a service request. The AMF gives the base station the key material, and the SMF has the UPF send to this base station through a tunnel.', at: ['phone', 'a', 'amf', 'smf', 'upf'] },
      { title: 'Delivered, and moving', body: 'The message arrives and you answer with a call. The train is moving, and the phone keeps measuring both masts.', technical: 'Measurement reports. A common trigger is: neighbour better than the serving cell by a set margin, for a set time. The margin is a few decibels.', at: ['net', 'upf', 'a', 'phone', 'b'] },
      { title: 'Handover', body: 'Mast A asks mast B whether it has room. B says yes and reserves a place. A tells the phone: change now. The phone tunes in to B and reports there.', technical: 'Handover request and acknowledgement over the interface between the base stations (Xn in 5G, X2 in 4G). A forwards packets that still arrive. The decision lies with the network, not with the phone.', at: ['a', 'b', 'phone'] },
      { title: 'Moving the way behind it', body: 'B tells the core that the phone is with it now. The gateway sends the data to B, and A may forget the phone.', technical: 'Path switch request to the AMF. The UPF switches the tunnel and marks the end of the old one, so that no packet is out of order. The address of the phone on the internet stays the same.', at: ['b', 'amf', 'smf', 'upf'] },
    ] },
    'At 120 km/h a phone crosses a cell of 2 km in one minute. On an hour’s drive this happens dozens of times.',
  ],
  deep: [
    ...simply(
      '**Low and high frequencies.** A network needs both. Below 1 GHz the waves reach far and pass through walls, but there is little room for data. They cover the countryside. Between 1 and 6 GHz there is a good balance, and most city traffic runs there. Far above 6 GHz there is very much room, but a hand or a window can stop the wave. This is for squares, halls and stadiums.',
      '**Why is there no signal in a full stadium although the mast is right there?** Usually there is a signal. What is missing is time on the air. Everybody in a cell shares its data rate, as guests share one cake. The bars show how well you hear the mast. They do not show how many guests there are. Operators answer with more and smaller cells: dozens of small antennas under the roof, each for a few rows.',
      '**What is really new in 5G?** Three things. It can use much more bandwidth and higher frequencies. The core consists of programs that run on ordinary servers and can be placed close to the user. And one network can be divided into several that do not disturb each other, for example for the emergency services. In many places 5G masts still work with the core of 4G.',
      '**What happens abroad?** The foreign network does not know you. It asks your provider at home. Your provider checks your SIM through the foreign network and says: yes, this is ours, and we will pay. This is roaming.',
      { type: 'expand', title: 'Does the network always know where I am?', text: 'Roughly, yes. It cannot deliver anything without knowing your district, and during a connection it knows your cell. In a city that is an area of a few hundred metres, in the country of several kilometres. Providers must protect this data by law in many countries.' },
    ),
    ...technically(
      '**Capacity.** The rate of a cell is its bandwidth times the bits that fit into each hertz per second. That second figure depends on the signal quality and the number of antennas, and is averaged over all places in the cell. Shared among those who are active at the same time:',
      { type: 'formula', tex: 'R = \\frac{B \\cdot \\eta \\cdot n}{N \\cdot a}', inputs: [
        { symbol: 'B', name: 'bandwidth for the downlink', unit: 'MHz', min: 5, max: 400, value: 75, step: 5 },
        { symbol: 'η', name: 'average bits per second and hertz', unit: '', min: 0.5, max: 15, value: 5, step: 0.5 },
        { symbol: 'n', name: 'cells', unit: '', min: 1, max: 100, value: 1, step: 1 },
        { symbol: 'N', name: 'people', unit: '', min: 100, max: 100000, value: 40000, log: true },
        { symbol: 'a', name: 'share that is active', unit: '%', min: 1, max: 100, value: 10, step: 1 },
      ], result: { symbol: 'R', name: 'rate for each active person', unit: 'Mbit/s', of: (v) => (v.B * v.η * v.n) / (v.N * (v.a / 100)) }, say: (_, r) => `${r >= 1 ? `${r.toFixed(1)} Mbit/s` : `${(r * 1000).toFixed(0)} kbit/s`} each. ${r < 0.3 ? 'Messages get through slowly, pictures hardly.' : r < 3 ? 'Enough for pages and voice, tight for video.' : 'Enough for video.'} The model assumes that cells do not disturb each other, which is never quite true.` },
      '**Worked example.** A stadium with 40,000 people, one of ten of them active. One cell has 100 MHz, of which three quarters of the time go to the downlink, so 75 MHz. With 5 bits per second and hertz, which is an assumed average, it carries 375 Mbit/s. Divided by 4,000 people that is 94 kbit/s each. With 40 cells under the roof it is 3.8 Mbit/s. No other lever has such an effect: bandwidth and modulation might bring a factor of two or three, and more cells brought forty.',
      '**The air interface.** Both 4G and 5G use [[ofdm|OFDM]] and divide time and frequency into a grid. In every slot the base station decides who gets which blocks. So there is no contention as in Wi-Fi, and that is why a full cell becomes slow in an orderly way. A 4G carrier is up to 20 MHz wide and several can be combined. A 5G carrier has up to 100 MHz below about 7 GHz, and up to 400 MHz in the millimetre bands from 24 GHz. From 57 to 71 GHz, Release 17 allows up to 2,000 MHz.',
      '**Timing.** Signals of all phones must arrive at the mast in step. A phone 10 km away is 33 microseconds late, and hears the mast 33 microseconds late as well. The base station therefore tells each phone to send earlier by the round trip, here 67 microseconds. This is called timing advance, and it also reveals the approximate distance.',
      '**Handovers with less risk.** The classic handover fails when the old signal breaks away before the command arrives. In a conditional handover (Release 16) the network prepares several cells in advance and gives the phone a condition. When the condition is met, the phone changes without waiting for a further command.',
      '**Two ways to 5G.** In the non-standalone form, 5G radio is an addition to a 4G base station, and the core is that of 4G. Only the standalone form has the 5G core, and with it slicing and the new protection of identities. The label on the screen does not distinguish between them on most phones.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A dead zone on a map', body: 'A coverage map is calculated from a model, for a phone outdoors. Behind coated windows, 20 dB or more can be missing. A call over Wi-Fi then helps.', to: '/learn/antennas-and-range' },
      { title: 'A phone that gets warm in the country', body: 'Far from the mast it must send with more power, and slower. A bad signal therefore costs much more battery than a good one.', to: '/how-things-work/smartphone' },
      { title: 'A water meter in a cellar', body: 'It uses a narrow variant of 4G with many repetitions. It sends a few bytes a day, and its battery lasts for years.', to: '/learn/iot-networks' },
      { title: 'A power cut', body: 'Many masts have batteries for some hours, but not all, and the line behind them needs power too. Do not plan an alarm that relies on a mobile network alone.' },
    ] },
    'Look at your own phone: the settings or a service menu often show the cell number, the band and the signal strength in dBm. On a bus ride you will see the cell change while the page goes on loading.',
  ],
  parts: [
    'A typical 5G site, opened up. The 3GPP standard splits the base station into two parts, and the operator decides where they stand.',
    { type: 'explorer', diagram: {
      label: 'An antenna panel and a radio unit on the mast are joined by fibre to a distributed unit at the foot, and that to a central unit, which leads to the core. A power supply with battery feeds the site, and a satellite receiver gives the time.',
      nodes: { panel: ['Antenna panel', 0, 0, 'connection'], ru: ['Radio unit', 1, 0, 'matter'], du: ['Distributed unit', 2, 0, 'logic'], cu: ['Central unit', 3, 0, 'code'], battery: ['Battery', 0, 1, 'matter'], power: ['Power supply', 1, 1, 'matter'], clock: ['Satellite clock', 2, 1, 'logic'], core: ['Core network', 3, 1, 'code'] },
      links: ['panel<>ru: radio signals', 'ru<>du: fibre', 'du<>cu: midhaul', 'cu<>core: backhaul', 'battery<>power', 'power>ru: 48 V', 'power>du', 'clock>du: time'],
    }, components: [
      { id: 'panel', name: 'Antenna panel', purpose: 'Sends into its third of the circle, and listens there.', how: 'Behind the plastic stand rows of small antennas. If they send slightly shifted in time, their waves add up in one direction. So the beam can follow a phone without anything moving.', technical: 'Panels with 64 paths and about 200 antenna elements are common around 3.5 GHz. The same array serves several phones at once in different directions (massive MIMO).', inputs: 'Radio signals', outputs: 'Beams', connects: 'The radio unit, often in the same housing', topic: 'antennas' },
      { id: 'ru', name: 'Radio unit', purpose: 'Makes strong radio signals from numbers, and numbers from faint ones.', how: 'It sits up on the mast next to the antennas, because every metre of cable would cost power.', technical: 'Converters, filters, power and low-noise amplifiers for each path. It takes most of the electricity of the site.', inputs: 'Samples over fibre', outputs: 'Radio signals', connects: 'Panel and distributed unit', topic: 'rf-fundamentals' },
      { id: 'du', name: 'Distributed unit', purpose: 'Decides in each slot who sends and who receives.', how: 'It shares out the blocks of time and frequency and repeats what was lost. This must happen in under a thousandth of a second, so it stands near the mast.', technical: 'Lower part of the gNB: scheduling, retransmission, coding. It is joined to the central unit by the interface `F1`.', inputs: 'Data and radio samples', outputs: 'A plan for each slot', connects: 'Radio unit, central unit and clock', topic: 'cellular-architecture' },
      { id: 'cu', name: 'Central unit', purpose: 'Handles what is less urgent: connections, encryption, handovers.', how: 'One can serve many sites, and may run on ordinary servers in a regional building.', technical: 'Upper part of the gNB. Encryption between phone and network ends here, so the line further on needs protection of its own. The line to the distributed units is called midhaul, the one to the core backhaul.', inputs: 'Data and signalling', outputs: 'Tunnels to the core', connects: 'Distributed units and core', topic: 'virtualization' },
      { id: 'core', name: 'Core network', purpose: 'Knows the subscribers and leads to the internet.', how: 'AMF, SMF, UPF and UDM from the walk above, as programs in data centres.', technical: 'In 5G the control functions call each other through web interfaces over HTTP/2, and find each other through a register.', inputs: 'Tunnels from all sites', outputs: 'Packets to the internet', connects: 'Central units and other networks', topic: 'cellular-architecture', fails: 'A fault here affects whole regions, although every mast is working. That is why all parts exist more than once.' },
      { id: 'power', name: 'Power supply', purpose: 'Turns mains power into 48 volts.', how: 'Telephone systems have long used 48 volts, because batteries can be joined to them directly.', inputs: 'Mains, or battery', outputs: 'Direct current', connects: 'All units of the site', topic: 'power-regulation' },
      { id: 'battery', name: 'Battery', purpose: 'Bridges a power cut.', how: 'It takes over without a gap. For how long depends on its size, the load and the rules of the country.', inputs: 'Charge', outputs: '48 volts', connects: 'Power supply', topic: 'battery-systems', fails: 'An old battery looks healthy until the mains fail. It has to be tested under load.' },
      { id: 'clock', name: 'Satellite clock', purpose: 'Keeps all masts in step.', how: 'Many 5G bands use the same frequency for both directions, one after the other. If one mast sends while its neighbour listens, it drowns out the phones. So all must change at the same moment.', technical: 'In such time division bands, neighbouring cells have to agree within a few microseconds. If the satellite signal fails, a good oscillator or time over the network carries on.', inputs: 'Signals of navigation satellites', outputs: 'An exact pulse every second', connects: 'Distributed unit', topic: 'gnss' },
    ] },
  ],
  system: [
    'To your apps, all this is just one more way to the internet, like Wi-Fi.',
    { type: 'mermaid', label: 'A sequence of a call to a moving phone: the caller’s network reaches the core, the core pages the phone through the masts, the phone answers, voice flows, and during the call the phone is handed over from mast A to mast B.', caption: 'A call to a phone on the move. In 4G and 5G, voice travels as data packets too.', code: `sequenceDiagram
  participant C as Caller
  participant N as Core network
  participant A as Mast A
  participant P as Phone
  participant B as Mast B
  C->>N: call for this number
  N->>A: page the phone
  A->>P: your name is called
  P->>A: here I am
  A->>N: phone is in my cell
  N->>P: ring, through mast A
  P-->>C: voice as packets
  P->>A: I hear mast B better
  A->>B: can you take it?
  B-->>A: yes
  A->>P: change to B
  P->>B: here I am
  B->>N: send the data to me` },
    'For a product with a modem, three things follow. Its address usually cannot be reached from outside, so the device has to call its server. Networks are switched off after twenty to thirty-five years, as is happening with 3G and 2G, so a device that should last longer needs a modem that can be replaced. And the SIM is an identity: a stolen one can be used, unless the provider ties it to the device.',
  ],
  security: [
    'The network has to trust the phone, and the phone the network. The second half was forgotten at first. The **false base station** shows what follows from that.',
    { type: 'concepts', items: [
      { name: 'What it is', body: 'Somebody runs a radio station that claims to belong to your provider. A phone looks for a strong signal with the right network number, and may try to join it. In 2G only the phone had to prove its identity, and never the network. Encryption there is weak, and may be switched off by the network.' },
      { name: 'What it can and cannot do', body: 'It can try to learn which SIM cards are near, and to push phones down to 2G. In 2G it can read calls and text messages or send false ones. It cannot read what your apps encrypt themselves.' },
      { name: 'How it is noticed', body: 'By you, hardly. Some phones warn of an unencrypted connection. The operator can see it: phones keep reporting which cells they hear, and a cell that is not in the plan, or is far too strong, stands out. 3GPP describes this use of the reports.' },
      { name: 'How it is limited', body: 'From 3G on, the network has to prove that it knows the secret of your SIM. In 5G, the permanent number can be encrypted before it is sent.' },
      { name: 'What you can do', body: 'Switch off 2G if your phone offers it. Many Android phones do, and emergency calls still work. For codes and logins use an app or a security key and not a text message.' },
    ] },
    ...technically(
      '**Mutual authentication.** SIM and home network share a key K. The home network sends a random number and a token that can be made only with K and that contains a sequence number. The SIM checks the token first. If it is wrong or old, the SIM refuses, and this is how the network proves its identity. Then the SIM calculates its answer, and both sides derive session keys. K itself never crosses the air.',
      '**The gap that remained.** Before the authentication, a phone must say who it is. In 4G a network, or somebody who pretends to be one, can ask for the permanent number (IMSI) in clear text. In 5G the phone encrypts the changing part of it with the public key of its home operator, and the result is different every time. The number is then called SUPI, its concealed form SUCI. This protection must be supported by standard equipment, but operators decide whether to use it, and the SIM has to be prepared for it. It does not exist when the phone falls back to 4G. A paper by the US institute NIST shows how to switch it on, and asks operators to weigh the risk of leaving it off.',
      '**Remaining tasks.** Some messages are sent before keys exist, for example a refusal to register, and can be forged. Protection of user data against change on the air is optional to use in 5G, as encryption is. So treat the mobile network as a transport and encrypt from end to end with [[tls|TLS]] or a tunnel. Operators protect the lines between mast and core with IPsec, watch for unknown cells, and withdraw 2G where it is no longer needed. Transmitting in licensed bands without a licence is illegal. Tests belong to those who run the network.',
    ),
  ],
  takeaways: [
    'Small cells allow the same frequencies to be used again and again. More cells mean more capacity.',
    'The core knows the district of a sleeping phone and calls it there. During a connection it knows the cell.',
    'In a handover the phone measures, the network decides, and the data path is moved behind the phone.',
    'Everyone in a cell shares its data rate. Full bars say nothing about how many are sharing.',
    'The SIM proves who you are. Since 3G the network has to prove itself as well, and 2G lacks this.',
    'Encrypt from end to end. The protection of the radio link ends inside the network.',
  ],
  check: { questions: [
    ask('sleeping-phone', 'choice', 'A phone lies unused in your pocket. What does the network know about its place?',
      wrong('The exact cell, at every moment', 'That would need constant reports and empty the battery. It is known only during a connection.'),
      right('The district it last reported, made of several cells', 'The phone reports when it leaves this area, and can be called in all its cells.'),
      wrong('Nothing, until you make a call', 'Then nobody could reach you.')),
    ask('who-decides', 'concept', 'Who decides in an ordinary handover during a call, and on what basis?',
      right('The network, based on measurements by the phone', 'Only the phone can say how well it hears each mast, and only the network knows whether the other cell has room.'),
      wrong('The phone alone, as with most Wi-Fi networks', 'In Wi-Fi the device decides. In a mobile network it follows a command, or in newer networks a condition set by the network.'),
      wrong('The nearest mast, based on its distance', 'Distance is not what counts. A near mast behind a hill can be worse than a far one.')),
    ask('festival', 'scenario', 'At a festival your phone shows full bars, but messages take minutes. At night, at the same spot, all is fast. What would help most?',
      wrong('A stronger transmitter on the mast', 'The signal is good already. More power adds no room on the air.'),
      wrong('A phone with a better antenna', 'It would hear the mast better. The queue would stay as long.'),
      right('Additional small cells on the site', 'Each has its own share of air for fewer people. This is why operators bring mobile base stations to such events.')),
    ask('false-mast', 'concept', 'Why does a false base station prefer to push phones down to 2G?',
      right('In 2G the network does not have to prove who it is', 'The phone has no way to check. From 3G on, a station without the secret of the SIM fails the check.'),
      wrong('2G has a longer range', 'Range depends on frequency and power. Such a station stands close to its target anyway.'),
      wrong('Modern phones have no 2G receiver', 'If that were so, the trick would be impossible. Most phones still have one, and that is the problem.')),
    ponder('trace-call', 'practice', 'Trace an incoming call to a phone on a moving train, from the core network to the ear, including one change of mast.', 'The call reaches the core. Mobility control looks up in which district the phone last reported, and has all masts there call its temporary number. The phone wakes at its agreed moment, hears the call, and answers through the best mast. SIM and network already know each other from the registration, so keys are derived and a data path is opened through the gateway to this mast. The phone rings, and voice flows as packets. On the way, the phone reports that another mast is better by a few decibels. The old mast asks the new one for room, and then tells the phone to change. The phone reports to the new mast, that mast informs the core, and the gateway sends the packets there. The address of the phone has not changed, so the call goes on.'),
  ] },
  related: [
    { label: 'From mast to mast', to: '/visualizations/cellular-handover', why: 'Three masts on a road, and a margin you can set.' },
    { label: 'Drive between masts', to: '/lab/wireless/cellular-handover', why: 'Find the margin at which a phone neither hesitates nor jumps about.' },
    { label: 'Will it reach? Antennas and range', to: '/learn/antennas-and-range', why: 'Why low bands cover the country and high ones a square.' },
    { label: 'Software-defined networks', to: '/learn/software-defined-networks', why: 'The idea behind a core made of programs.' },
    { label: 'Mobile security', to: '/learn/mobile-security', why: 'What protects the phone itself.' },
    { label: 'IoT networks', to: '/learn/iot-networks', why: 'The narrow variants of 4G for small devices.' },
  ],
  references: [
    cite('gpp5g', 'Parts of the 5G system, frequency ranges, bandwidths, and the two ways to introduce it.'),
    cite('gppRan', 'Paging states, the steps of a handover, and conditional handover.'),
    cite('gppSecurity', 'Authentication in both directions, concealed identities, what is optional, and detection of false base stations by measurement reports.'),
    cite('nistLte', 'Architecture of a 4G network, its keys, and the threat of rogue base stations.'),
    cite('nistSuci', 'How the subscriber number is concealed in 5G, and that operators must switch this on.'),
    cite('android2g', 'Switching off 2G on Android, with emergency calls unaffected.'),
  ],
} satisfies Lesson
