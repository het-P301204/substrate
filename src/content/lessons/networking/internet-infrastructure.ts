import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'internet-infrastructure',
  intro: {
    what: 'The internet is not one network. It is an agreement between tens of thousands of independent networks to carry each other’s packets. This lesson is about what lies between them: cables, buildings, and contracts.',
    why: 'Nobody could have built one network for the whole world, and nobody would have trusted its owner. Joining what already existed was possible, one connection at a time.',
    problem: 'The word “cloud” hides something very solid. If a ship’s anchor cuts a cable in one sea, people in another country notice. To see why, you need to know who carries the traffic and by which way.',
    where: 'Under streets, along railways, on the sea floor, and in plain buildings at the edge of large cities.',
    engineer: 'When a service is slow for one country only, the cause is often neither your server nor the visitor. It is somewhere between two networks that you have no contract with. Knowing how they are joined tells you whom to ask.',
  },
  simple: [
    { type: 'statement', text: 'Who owns the postal service of the whole world? Nobody. And still a letter from Pune arrives in Oslo.' },
    'Each country has a post of its own, with its own vans and offices. The posts have agreed on a few things: how an address is written, where they hand over bags, and who pays for what. No headquarters steers the letter. Each post carries it a part of the way, and hands it to the next.',
    'The internet works like this. Your provider has cables in your town and perhaps in your country. For everything else it has two choices. It can **pay** a larger network to carry its traffic anywhere. This is called [[transit]]. Or it can meet another network and say: “Give me the letters for my customers, I give you those for yours, and neither of us pays.” This is called [[peering]].',
    'For such meetings there are special places, called [[ixp|internet exchange points]]. Imagine a hall in which hundreds of posts each have a table. Instead of a separate road from everybody to everybody, all come to the same hall.',
    'And between the continents lie **cables on the sea floor**, about as thick as a garden hose, with glass threads as fine as hair inside. Nearly all traffic between continents runs through them, not over satellites.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Autonomous system', body: 'A network with a policy of its own and a number by which others know it. A provider, a university, a large company.', term: 'autonomous-system' },
      { name: 'Backbone', body: 'The long, fast links and large routers that join cities and countries. There are many backbones, each with an owner of its own.' },
      { name: 'Transit', body: 'Paying a network for the way to the entire internet.', term: 'transit' },
      { name: 'Peering', body: 'Two networks exchange the traffic of their own customers directly, often without money.', term: 'peering' },
      { name: 'Internet exchange point', body: 'Switches in one or several buildings to which many networks connect, in order to exchange traffic.', term: 'ixp' },
      { name: 'Landing station', body: 'The building on the coast where a sea cable ends and the land network begins.' },
      { name: 'Point of presence', body: 'A room in which a network has equipment, so that others can connect to it there.' },
    ] },
    'People often speak of **tiers**. A tier 1 network reaches every other network without paying anybody for transit. A tier 2 network exchanges with many and pays for the rest. A tier 3 network buys nearly everything and sells to homes and companies. These are habits of speech and no official ranks. No office awards them, and many networks do not fit.',
  ],
  inside: [
    'A student in Pune, India, opens the page of a small shop whose server stands in Norway. The way below is **invented**. It is possible and typical, but no real packet is claimed to take it, and the next one might go differently.',
    { type: 'walk', title: 'One possible way from Pune to Oslo', diagram: {
      label: 'From a home through a provider, a coastal landing station and a sea cable to another continent, an exchange point, a second network and a data centre.',
      nodes: { home: ['Home in Pune', 0, 0, 'machines'], isp: ['Local provider', 1, 0, 'connection'], city: ['Backbone to the coast', 2, 0, 'connection'], land1: ['Landing station', 3, 0, 'connection'], sea: ['Sea cable', 3, 1, 'matter'], land2: ['Landing station', 2, 1, 'connection'], ixp: ['Exchange point', 1, 1, 'connection'], net2: ['Hosting network', 0, 1, 'connection'], dc: ['Data centre in Oslo', 0, 2, 'code'] },
      links: ['home>isp: fibre', 'isp>city', 'city>land1', 'land1>sea', 'sea>land2', 'land2>ixp', 'ixp>net2: peering', 'net2>dc'],
    }, steps: [
      { title: 'To the provider', body: 'The packet leaves the home by fibre and reaches a router in the town. (2 ms)', technical: 'The provider’s router has either a full table of routes or a default route to its own transit provider.', at: ['home', 'isp'] },
      { title: 'To the coast', body: 'A long-distance network carries it to a city by the sea. (3 ms)', technical: 'Land fibre follows roads and railways, so it is longer than the straight line. Many wavelengths share one pair of fibres.', at: ['isp', 'city', 'land1'] },
      { title: 'Under the sea', body: 'Light runs through about 12,000 kilometres of glass. This is most of the time. (about 60 ms one way)', technical: 'Amplifiers sit in the cable every several tens of kilometres and are fed with power from the shore. Light in glass covers about 200 km in a millisecond.', at: ['land1', 'sea', 'land2'] },
      { title: 'Where networks meet', body: 'In a large European city the carrier hands the packet to the network that the shop’s host belongs to. Both are connected to the same exchange.', technical: 'The exchange is a layer 2 fabric. The two routers speak [[bgp|BGP]], either directly or through a route server, and then send packets straight to each other through the switches.', at: ['land2', 'ixp', 'net2'] },
      { title: 'To the server', body: 'The second network carries it north, into a data centre, to the server. (15 ms)', at: ['net2', 'dc'] },
      { title: 'And the way back?', body: 'The answer may take another route altogether. Each network decides for itself how it sends.', technical: 'Paths on the internet are often asymmetric. A trace shows only one direction.', at: ['dc', 'net2', 'ixp'] },
    ] },
    'At no point did a central place decide on the way. Five or six independent companies each took one decision: who gets this packet next?',
  ],
  deep: [
    ...simply(
      '**What happens when a cable is cut?** It happens often: there are about two hundred faults a year in the world’s sea cables, mostly from fishing gear and anchors. Usually nobody notices, because most networks have bought room on several cables. The routers find out within seconds or minutes that one way is gone, and use another. That other way may be longer and more crowded. So a cut shows as slowness, and as an outage only where all the cables take the same narrow road. A repair ship needs days to weeks.',
      '**Who gives out the numbers?** If two networks used the same addresses, chaos would follow. So one thing had to be coordinated for the whole world. The office for it is called **IANA**, and it is run by the non-profit organisation **ICANN**. IANA gives large blocks to five regional registries, one each for Africa, Asia and the Pacific, North America, Latin America, and Europe with the Middle East and Central Asia. They pass them on to providers, and your provider lends you one. ICANN coordinates names and numbers. It does not decide what is on the internet, and it cannot switch it off.',
      '**Who writes the rules?** The **IETF**, a group of engineers in which anybody may take part. Its documents are called RFC, “request for comments”, and they are free. They are not laws. They are followed because a device that does not follow them cannot talk to the others.',
    ),
    ...technically(
      '**Distance sets a floor.** Light in glass moves at about two thirds of its speed in empty space. The way of a cable is longer than the straight line: by perhaps a tenth for a direct ocean cable, and by much more where it goes round a continent or follows roads.',
      { type: 'formula', tex: 'RTT_{min} = \\frac{2\\,d\\,k}{v}', inputs: [
        { symbol: 'd', name: 'straight distance', unit: 'm', min: 1e5, max: 2e7, value: 6.7e6, log: true },
        { symbol: 'k', name: 'how much longer the cable is', unit: '', min: 1, max: 2.5, value: 1.5, step: 0.1 },
        { symbol: 'v', name: 'speed of light in glass', unit: 'm/s', min: 1.9e8, max: 2.1e8, value: 2.0e8, step: 1e6 },
      ], result: { symbol: 'RTT', name: 'shortest possible round trip', unit: 's', of: (v) => (2 * v.d * v.k) / v.v }, say: (_, t) => `${Math.round(t * 1000)} ms, before any router has done anything. No faster contract changes this. ${t > 0.05 ? 'A copy of the content nearby does.' : 'Near enough that you will not feel it.'}` },
      '**The money shapes the map.** A network passes the routes of its customers to everybody, because customers pay. Routes learned from peers or from its own provider it passes to customers only. Otherwise it would carry strangers’ traffic for nothing. These two sentences explain most paths, including those that look absurd on a map. How the rules become announcements is the subject of [[bgp|BGP]].',
      '**Public and private peering.** At an exchange, one port reaches hundreds of networks through shared switches. Where two networks exchange a great deal, they add a direct cable in the same building. In a public database called PeeringDB, networks describe where they are present and with whom they are willing to exchange. Large content companies bring their servers right into the networks of providers, so that much traffic never crosses a backbone at all.',
      '**Anycast.** The same address can be announced from many places. Routers then send each packet to the place that is nearest in terms of routes. The root of the [[dns|domain name system]] works like this: 13 names, run by 12 organisations, and about 2,000 instances in the world. A failure in one place, or a flood, stays local.',
      { type: 'code', language: 'text', title: 'A trace, with invented names and addresses', code: ' 1  192.168.1.1                     2 ms\n 2  100.64.0.1                      5 ms\n 3  core1.pnq.isp-a.example        6 ms\n 4  core2.bom.isp-a.example       10 ms\n 5  * * *\n 6  edge1.mrs.carrier-b.example  128 ms\n 7  edge4.fra.carrier-b.example  142 ms\n 8  peer.fra.host-c.example      143 ms\n 9  198.51.100.20                168 ms', notes: [
        { line: 2, text: 'A shared address: the provider translates addresses.' },
        { line: 5, text: 'This router does not answer. It passes on traffic all the same, as the next lines show.' },
        { line: 6, text: 'A jump of 118 ms. Here is the sea. City codes in names are a habit of operators and no proof of a place.' },
        { line: 8, text: 'From one company to another within a millisecond: they meet in the same city.' },
      ] },
    ),
  ],
  world: [
    'A worked fault. A shop has its server in Mumbai. Since this morning, customers in one country complain that everything takes four times as long. All others are content.',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Server, program and certificate are the same for everybody. So the difference lies on the way to that country.' },
      { name: 'What you test', body: 'A customer there sends a trace. Until yesterday the round trip was 70 ms. Now the trace passes two cities on another continent, and it is 290 ms. No packets are lost.' },
      { name: 'What it was', body: 'A sea cable had failed, and the provider’s traffic went round the other way. Nothing at the shop was broken. It put copies of its pictures into a content network with a site in that country, and the next cut was hardly felt.' },
    ] },
    { type: 'examples', items: [
      { title: 'A video call to the next street', body: 'Both use different providers that do not exchange in their city. The packets travel to a capital and back. That is a matter of contracts and not of cables.' },
      { title: 'A phone in a foreign country', body: 'With roaming, your data often runs to your home network first and enters the internet there. That is why pages feel slower, and why sites think that you are at home.', to: '/how-things-work/smartphone' },
      { title: 'Why the building has no sign', body: 'A plain house with many cables, two power feeds and thick doors can be more important to a country’s internet than any tower.', to: '/how-things-work/data-centre-rack' },
      { title: 'Satellites', body: 'They serve ships, aircraft and places without fibre. Low orbits have made them quick enough for calls. For the mass of the traffic, glass is far cheaper.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Kinds of networks and how they connect: homes, access provider, transit provider, exchange point, content company, and the organisations that coordinate numbers and standards.',
      nodes: { t1: ['Large carrier', 1, 0, 'connection'], t1b: ['Another carrier', 2, 0, 'connection'], isp: ['Access provider', 0, 1, 'connection'], ixp: ['Exchange point', 1, 1, 'connection'], content: ['Content company', 2, 1, 'code'], homes: ['Homes', 0, 2, 'machines'], rir: ['Registries', 3, 0, 'logic'], ietf: ['IETF', 3, 1, 'logic'], cache: ['Copies at the provider', 1, 2, 'code'] },
      links: ['t1<>t1b: peering', 'isp<>t1: transit', 'isp<>ixp', 'ixp<>content: peering', 'content<>t1b: transit', 'isp<>homes', 'cache>homes', 'rir>t1b: addresses'],
    }, components: [
      { id: 't1', name: 'Large carrier', purpose: 'Carries traffic between countries for money.', how: 'It owns or rents long fibres and has routers in many cities.', technical: 'It holds a table of all routes, on the order of a million for IPv4.', inputs: 'Traffic of customers', outputs: 'The same, near its goal', connects: 'Providers and other carriers', topic: 'internet-backbone' },
      { id: 't1b', name: 'Another carrier', purpose: 'Does the same, elsewhere or in competition.', how: 'It exchanges with the first one, because the customers of both want to reach each other.', technical: 'Now and then two carriers quarrel about money and cut the link. Customers who depend on only one of them then lose a part of the internet.', inputs: 'Traffic', outputs: 'Traffic', connects: 'Carriers and customers', topic: 'internet-backbone' },
      { id: 'isp', name: 'Access provider', purpose: 'Brings the line to your door.', how: 'It gathers thousands of homes, exchanges what it can at the exchange, and buys transit for the rest.', inputs: 'Traffic of homes', outputs: 'Traffic to others', connects: 'Homes, carrier, exchange', topic: 'modems-routers', fails: 'In the evening its link to one other network can be full, while all speed tests look good.' },
      { id: 'homes', name: 'Homes', purpose: 'The reason for all of it.', how: 'They mostly receive, and send little.', inputs: 'Films, pages, calls', outputs: 'Requests', connects: 'One provider, usually', topic: 'modems-routers' },
      { id: 'ixp', name: 'Exchange point', purpose: 'One connection instead of hundreds.', how: 'Large switches, often in several buildings of a city. Many are run by associations of their members.', technical: 'Usual ports have 10, 100 or 400 Gbit/s. A route server spares the members a separate session with each other member.', inputs: 'Networks', outputs: 'Short ways', connects: 'Everybody who has a port', topic: 'internet-backbone' },
      { id: 'content', name: 'Content company', purpose: 'Sends most of what homes receive.', how: 'The largest have networks of their own across the world and invest in sea cables.', inputs: 'Requests', outputs: 'Pages and films', connects: 'Exchanges, carriers, providers', topic: 'cdn' },
      { id: 'cache', name: 'Copies at the provider', purpose: 'Keep popular files next to the homes.', how: 'Servers of a content company, placed in the building of the provider.', inputs: 'New files at night', outputs: 'The same films, thousands of times', connects: 'Provider and homes', topic: 'cdn' },
      { id: 'rir', name: 'Registries', purpose: 'Make sure that no address is given out twice.', how: 'Five regional ones, supplied by IANA. Some countries, India among them, have a national registry as well.', inputs: 'Applications', outputs: 'Address blocks and network numbers', connects: 'Networks of their region', topic: 'ip-addressing' },
      { id: 'ietf', name: 'IETF', purpose: 'Writes down how the protocols work.', how: 'Open mailing lists and meetings. Running code counts for much, and is required before a text becomes a full Internet Standard.', inputs: 'Drafts', outputs: 'RFCs', connects: 'All who build devices and programs', topic: 'networking-fundamentals' },
    ] },
  ],
  system: [
    'Everything in the earlier lessons happens inside one network or at its edge. This lesson is about the space between. The routers here do what a router at home does: look up a target and pass the packet to the next. They only have more routes, and the routes come from strangers.',
    { type: 'mermaid', label: 'A path between two networks, with a cut cable, and the traffic moving to a second path.', caption: 'No one steers this from above. Each router notices the loss of a neighbour and uses what else it knows.', code: `flowchart LR
  A["Provider A"] -->|cable 1, cut| B["Network B"]
  A --> C["Carrier C"]
  C -->|cable 2| B
  A --> D["Carrier D"]
  D -->|cable 3| B` },
    'Resilience means that these ways differ in every respect: other cable, other landing, other building, other company. Two contracts that run through the same duct are one risk with two bills.',
    'Light in glass, lasers, amplifiers and the electronics that read them belong to physics and electronics. Without them, the agreements would have nothing to agree on.',
  ],
  security: [
    'There is no central guard, just as there is no central switch. Protection lies with every network and with you.',
    { type: 'concepts', items: [
      { name: 'Assume that others can look', body: 'Your packets pass through companies in several countries. Encryption from end to end makes it unimportant who they are.' },
      { name: 'False claims about routes', body: 'Notice: observers around the world compare announcements. Limit: filters between networks. Prevent: signed statements about who may announce what, which others check.' },
      { name: 'Cables', body: 'Most damage is accidental. Limit it by several separate cables. Protect the shore ends, where the cable is buried and armoured, and mark them on sea charts.' },
      { name: 'Places where much comes together', body: 'If many networks meet in one building, it needs power from two sides, guards, and a second building in the same city.' },
    ] },
    ...technically('Networks should let nobody send with a forged source address. RFC 2827 describes this filter for the edge of a network. It protects everybody else more than the network that installs it, which is one reason why it is still not everywhere.'),
  ],
  takeaways: [
    'The internet consists of independent networks that agreed to carry each other’s packets. It has no owner and no centre.',
    'Transit is bought, peering is exchanged. Contracts decide paths as much as cables do.',
    'At an exchange point, one connection reaches hundreds of networks.',
    'Sea cables carry nearly all traffic between continents. Around two hundred faults a year are repaired, and most go unnoticed.',
    'IANA, ICANN and five regional registries coordinate numbers and names. The IETF writes the standards.',
    'Distance sets the shortest delay. Only a nearer copy can beat it.',
  ],
  check: { questions: [
    ask('owner', 'choice', 'Who can switch off the internet?',
      wrong('ICANN, because it runs the root of names and numbers', 'It coordinates them. It owns no cables and runs no routers of others.'),
      right('Nobody for the whole world, though a government or provider can cut off its own part', 'The networks are independent. Each can disconnect itself, and the rest goes on.'),
      wrong('The owner of the largest backbone', 'It would harm its own customers, and the others would route around it.')),
    ask('peer', 'concept', 'Two providers of similar size exchange traffic without paying. Why do both gain?',
      right('Each saves transit fees, and the way becomes shorter', 'Traffic between their customers no longer passes through a third company.'),
      wrong('Each gets the way to the whole internet for nothing', 'That would be transit. In peering, only the own customers can be reached.'),
      wrong('Their customers get addresses from both', 'Addresses come from the registry and have nothing to do with it.')),
    ask('cut', 'scenario', 'A sea cable between two regions is cut. Websites there still open, but slowly. What does it tell you?',
      wrong('The cable was not important', 'It was, since the ways that are left are full or long.'),
      wrong('The websites have copies on satellites', 'Satellites carry only a very small share.'),
      right('The networks have other ways, which are longer or crowded', 'The routers changed over by themselves. Resilience is not the same as speed.')),
    ask('trace', 'scenario', 'In a trace, step 5 shows only stars, and steps 6 to 9 answer. What does it mean?',
      wrong('The connection is broken at step 5', 'Then nothing after it could answer.'),
      right('That router does not answer such questions, and still passes traffic on', 'Many are set up like this, or answer only rarely. A real break shows as stars to the end.'),
      wrong('Step 5 is an attacker', 'There is no sign of it. Silence is common.')),
    ponder('two', 'practice', 'A hospital wants an internet connection that survives a digger in the street. It orders lines from two providers. What questions should it ask before it feels safe?', 'Do both lines leave the building on different sides, or through the same duct? Do they end in the same street cabinet or exchange building? Does the second provider use the cables of the first? Do both depend on the same power supply? What takes over when one fails, how fast, and has it been tried? Many double lines share one trench. A mobile connection as a third way costs little and shares almost nothing with them. The last question is the most important: a second way that was never tested is a hope.'),
    ponder('dist', 'practice', 'Choose a website that you know is far away and one that is near. Run `ping` for both and compare. What is the shortest possible time for the far one, according to the formula?', 'A near server answers within a few to twenty milliseconds. For 10,000 km and a cable half as long again, light alone needs about 150 ms for the round trip. If your far site answers in 15 ms, it is not far away: its name leads to a copy near you. If it does not answer at all, it may simply ignore pings while its pages open normally. The difference between your value and the floor is what routers, queues and detours add.'),
  ] },
  related: [
    { label: 'From a home to another continent', to: '/visualizations/global-journey', why: 'The invented journey, with the time of every part.' },
    { label: 'BGP and global routing', to: '/learn/bgp-and-global-routing', why: 'How the networks tell each other what they can reach.' },
    { label: 'CDNs and streaming', to: '/learn/cdn-and-streaming', why: 'Why most of it does not come from far away.' },
    { label: 'Cables, fibre and radio', to: '/learn/cables-and-fibre', why: 'What light does in glass.' },
    { label: 'A connection from an internet provider', to: '/how-things-work/case-studies/isp-connection', why: 'The last stretch to your door.' },
  ],
  references: [
    cite('telegeography', 'Numbers, thickness, owners and faults of sea cables, and the small share of satellites.'),
    cite('ituCables', 'Submarine cables carry over 99% of international data exchange.'),
    cite('amsix', 'What an internet exchange is, and how one is run by its members.'),
    cite('ianaNumbers', 'IANA, the five regional registries, and national ones.'),
    cite('rootServers', 'The root server system: 12 operators and their many instances.'),
    cite('ingressFiltering', 'Why a network should drop packets with forged source addresses.'),
  ],
} satisfies Lesson
