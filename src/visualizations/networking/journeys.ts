/** Ways through a home, a tunnel, an ocean and a data centre. */
import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type LegendEntry, type SystemPlan } from '../types'

const legend = (...items: [LegendEntry['tone'], string][]): LegendEntry[] => items.map(([tone, text]) => ({ tone, mark: 'dot', text }))

/* ---- A home ---- */
const homePlan: SystemPlan = {
  groups: [{ name: 'The box in the hall', box: [240, 60, 390, 250] }],
  nodes: [
    { id: 'line', name: 'Fibre or cable box', at: [120, 185], size: [170, 62], tone: 'amber' }, { id: 'router', name: 'Router', at: [335, 185], size: [150, 62], tone: 'violet' }, { id: 'switch', name: 'Switch', at: [540, 120], size: [140, 58], tone: 'mint' }, { id: 'wifi', name: 'Wi-Fi', at: [540, 250], size: [140, 58], tone: 'cyan' },
    { id: 'pc', name: 'Computer', at: [760, 50], size: [150, 54], tone: 'plain' }, { id: 'printer', name: 'Printer', at: [760, 125], size: [150, 54], tone: 'plain' }, { id: 'phone', name: 'Phone', at: [760, 215], size: [150, 54], tone: 'plain' }, { id: 'tv', name: 'Television', at: [760, 290], size: [150, 54], tone: 'plain' }, { id: 'world', name: 'Provider and internet', at: [120, 330], size: [190, 58], tone: 'plain' },
  ],
  connections: [{ from: 'world', to: 'line' }, { from: 'line', to: 'router' }, { from: 'router', to: 'switch', path: 'M410 170L440 170L440 120L470 120' }, { from: 'router', to: 'wifi', path: 'M410 200L440 200L440 250L470 250' }, { from: 'switch', to: 'pc', path: 'M610 108L645 108L645 50L685 50' }, { from: 'switch', to: 'printer', path: 'M610 125L685 125' }, { from: 'wifi', to: 'phone', path: 'M610 235L645 235L645 215L685 215' }, { from: 'wifi', to: 'tv', path: 'M610 262L645 262L645 290L685 290' }, { from: 'switch', to: 'wifi', path: 'M540 149L540 221' }],
}
export type Cut = 'none' | 'line' | 'router' | 'wifi' | 'switch'
export function atHome(what: 'film' | 'print', cut: Cut) {
  const off: string[] = cut === 'none' ? [] : [cut], dead = (id: string) => off.includes(id)
  if (what === 'print') {
    const m: Moment[] = [{ text: 'You press “print” on your phone. The printer hangs on a cable, the phone on the radio.', at: ['phone', 'printer'], off, values: { phone: 'wants to print' } }]
    if (dead('wifi')) return tell([...m, { text: 'The radio is off, so the phone reaches nobody at home. Through the mobile network it is on the internet, and the printer is not there.', flows: ['rose phone>xwifi: print'], values: { phone: 'no Wi-Fi' } }])
    m.push({ text: 'The message goes to the access point, by radio.', flows: ['violet phone>wifi: print'] })
    if (dead('switch')) return tell([...m, { text: 'The part that joins the cables is dead. The printer works, the phone works, and nothing joins them.', flows: ['rose wifi>xswitch: print'], values: { printer: 'hears nothing' } }])
    return tell([...m, { text: 'Radio and cable are one network. The switch knows where the printer is.', flows: ['violet wifi>switch: print'] }, { text: `The printer prints. ${dead('line') ? 'The internet is gone, and nobody needed it.' : dead('router') ? 'Even the routing part of the box is dead, and nobody needed it, as long as both devices still have their addresses.' : 'Neither the router nor the internet took part.'}`, flows: ['violet switch>printer: print'], values: { printer: 'prints' } }])
  }
  const m: Moment[] = [{ text: 'The television wants the next piece of a film.', at: ['tv'], off, values: { tv: 'wants a film' } }]
  if (dead('wifi')) return tell([...m, { text: 'Without radio, the television is alone. A computer on a cable would still work. That is a good test.', flows: ['rose tv>xwifi: film?'], values: { tv: 'no network', pc: 'still online' } }])
  m.push({ text: 'By radio to the access point.', flows: ['violet tv>wifi: film?'] })
  if (dead('router')) return tell([...m, { text: 'The routing part is dead. The devices still see each other, and the way out is gone. New devices would not even get an address.', flows: ['rose wifi>xrouter: film?'], values: { tv: 'no internet' } }])
  m.push({ text: 'The destination is not in this network, so it goes to the router.', flows: ['violet wifi>router: film?'] })
  if (dead('line')) return tell([...m, { text: 'The Wi-Fi symbol is full, and nothing loads. The line has no light. Turning the Wi-Fi off and on will not help.', flows: ['rose router>xline: film?'], values: { tv: 'connected, no internet', phone: 'connected, no internet' } }])
  return tell([...m, { text: 'The router replaces the private address by the one public address, and remembers who asked.', at: ['router'], values: { router: 'notes: television' } }, { text: 'The box at the end of the line turns it into light, or into signals for the cable of the provider.', flows: ['violet router>line: film?'] }, { text: 'From here on it is the network of the provider.', flows: ['amber line>world: film?'] }, { text: 'The answer comes to the public address.', flows: ['mint world>line: film'] }, { text: 'The router looks into its list: this is for the television.', flows: ['mint line>router: film'] }, { text: `Back over the radio. ${dead('switch') ? 'The switch is dead, and the devices on cables are cut off. The television does not notice.' : 'The other devices do not notice, except that the radio is busy for a moment.'}`, flows: ['mint router>wifi: film'] }, { text: 'The picture goes on.', flows: ['mint wifi>tv: film'], values: { tv: 'plays' } }])
}
const homeTopology = define<SystemState>({
  id: 'home-topology', size: [860, 380], Scene: systemScene(homePlan),
  look: 'A home as a network. What people call “the router” is one case with several devices in it. Here they are drawn apart.',
  together: 'The switch and the Wi-Fi join everything at home into one network. The router stands between this network and the provider. The box at the line translates into light, or into the signals of a cable or a telephone wire.',
  change: ['Print something, and then watch a film. Which parts take part?', 'Break one part at a time, and note what still works. That is how you find a fault at home.'],
  limits: 'One typical home. In yours, the box of the provider may do everything, or there may be several access points. Lending addresses, names and the firewall also sit in the router, and are left out here.',
  parameters: [{ key: 'what', name: 'You want to', type: 'choice', value: 'film', options: [['film', 'Watch a film'], ['print', 'Print from the phone']] }, { key: 'cut', name: 'What fails', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['line', 'The line'], ['router', 'The routing part'], ['wifi', 'The Wi-Fi'], ['switch', 'The switch']] }],
  model: { kind: 'frames', frames: (p) => atHome(p.what as 'film', p.cut as Cut), pace: 2500 },
  legend: legend(['violet', 'Request'], ['amber', 'On the line of the provider'], ['mint', 'Answer'], ['rose', 'Goes nowhere']),
  components: [
    { id: 'world', name: 'Provider and internet', purpose: 'Everything beyond your walls.', how: 'The provider lends you one public address, or shares one among many homes.', topic: 'internet-backbone' },
    { id: 'line', name: 'Fibre or cable box', purpose: 'Translates between the line and Ethernet.', how: 'For fibre it is called an ONT, for cable or telephone wires a modem.', fails: 'It usually has a light for the line. If that one is red or off, the fault is outside your home.', term: 'modem', topic: 'modems-routers' },
    { id: 'router', name: 'Router', purpose: 'Joins your network to the next one.', how: 'It lends addresses, translates them on the way out, and refuses what nobody asked for.', security: 'Its password and its updates protect everything behind it.', term: 'router', topic: 'modems-routers' },
    { id: 'switch', name: 'Switch', purpose: 'Joins the cables.', how: 'The yellow or numbered sockets at the back belong to it. It works without the internet.', term: 'switch', topic: 'routing-switching' },
    { id: 'wifi', name: 'Wi-Fi', purpose: 'Joins the devices without cables.', how: 'It is an access point: a bridge from radio to cable, in the same network.', fails: 'Walls, distance, and neighbours on the same channel.', term: 'access-point', topic: 'access-points' },
    { id: 'pc', name: 'Computer', purpose: 'Hangs on a cable.', how: 'It is a good witness: if it works and the phone does not, the fault is in the Wi-Fi.', topic: 'ethernet' },
    { id: 'printer', name: 'Printer', purpose: 'Serves everybody at home.', how: 'It has an address of its own, and waits for jobs.', security: 'It is a small computer, and is rarely updated.', topic: 'iot-security' },
    { id: 'phone', name: 'Phone', purpose: 'Is in two networks at once.', how: 'It prefers Wi-Fi, and uses the mobile network when that fails.', topic: 'wifi-communication' },
    { id: 'tv', name: 'Television', purpose: 'Fetches films in small pieces.', how: 'It keeps some seconds in store, so short breaks go unnoticed.', topic: 'smart-tvs' },
  ],
  steps: [
    { title: 'Way out', text: 'A request crosses radio, router and line.', frames: [0, 4] },
    { title: 'And back', text: 'The router remembers who asked.', frames: [5, -1] },
    { title: 'Inside only', text: 'Printing needs neither router nor internet.', set: { what: 'print' }, frames: [0, -1] },
    { title: 'The line is dead', text: '“Connected, no internet”: the phone reaches the Wi-Fi, and the Wi-Fi reaches nobody.', set: { cut: 'line' }, frames: [0, -1] },
    { title: 'Find the broken part', text: 'Break something else, and predict what still works.', set: { cut: 'wifi' }, frames: [0, -1], offer: ['cut', 'what'] },
  ],
})

/* ---- A tunnel ---- */
const vpnPlan: SystemPlan = {
  groups: [{ name: 'The café', box: [12, 50, 400, 180] }, { name: 'The open internet', box: [430, 50, 418, 180] }],
  nodes: [{ id: 'laptop', name: 'Laptop', at: [100, 145], size: [140, 80], tone: 'violet' }, { id: 'cafe', name: 'Wi-Fi of the café', at: [320, 145], size: [150, 80], tone: 'rose' }, { id: 'gate', name: 'VPN gateway', at: [540, 145], size: [150, 80], tone: 'amber' }, { id: 'site', name: 'Website', at: [765, 145], size: [140, 80], tone: 'cyan' }],
  connections: [{ from: 'laptop', to: 'cafe' }, { from: 'cafe', to: 'gate' }, { from: 'gate', to: 'site' }, { from: 'cafe', to: 'site', path: 'M320 185L320 272L765 272L765 185', label: 'the direct way' }],
}
export function tunnelled(mode: 'none' | 'full' | 'broken', https: boolean) {
  const seen = https ? 'the site, not the page' : 'everything'
  if (mode === 'none') return tell([
    { text: 'No tunnel. The laptop makes a packet for the website, with its own address as the sender.', at: ['laptop'], values: { laptop: 'packet for the site' } },
    { text: https ? 'The café passes it on. It can read the addresses, and often the name. The content is encrypted by HTTPS.' : 'The café passes it on, and can read all of it.', flows: [`${https ? 'mint' : 'rose'} laptop>cafe: ${https ? 'encrypted' : 'open'}`], values: { cafe: `sees ${seen}` } },
    { text: 'It goes straight to the website, which sees the public address of the café.', flows: [`${https ? 'mint' : 'rose'} cafe>site: ${https ? 'encrypted' : 'open'}`], values: { site: 'sees the café’s address' } },
    { text: 'The answer comes back the same way.', flows: [`${https ? 'mint' : 'rose'} site>cafe: ${https ? 'encrypted' : 'open'}`] }, { text: 'The laptop has its page.', flows: [`${https ? 'mint' : 'rose'} cafe>laptop: ${https ? 'encrypted' : 'open'}`], values: { laptop: 'has the page' } },
  ])
  const inside: Moment[] = [
    { text: 'The laptop makes the same packet, for the website. It does not send it yet.', at: ['laptop'], values: { laptop: 'packet for the site' } },
    { text: 'It encrypts the whole packet, addresses included, and puts it into a new one. The new one is for the gateway.', at: ['laptop'], values: { laptop: 'packet in a packet' } },
  ]
  if (mode === 'broken') return tell([...inside,
    { text: 'The gateway does not answer any more. The Wi-Fi changed for a moment, and the tunnel is gone.', flows: ['amber laptop>cafe: sealed', 'rose cafe>xgate: sealed'], off: ['gate'], values: { cafe: 'sees the gateway only' } },
    { text: 'The program was told to stay connected, not to stay safe. The laptop simply uses the ordinary way again.', at: ['laptop'], values: { laptop: 'no tunnel' } },
    { text: `The packet goes out in the open. You notice nothing. ${https ? 'HTTPS still hides the content, and the café now learns which site it is.' : 'And the café reads everything.'}`, flows: [`${https ? 'mint' : 'rose'} laptop>cafe: ${https ? 'encrypted' : 'open'}`], values: { cafe: `sees ${seen}` } },
    { text: 'A kill switch prevents this. It forbids everything that does not go through the tunnel, so you would have no connection at all until it is back.', flows: [`${https ? 'mint' : 'rose'} cafe>site: ${https ? 'encrypted' : 'open'}`], values: { site: 'sees the café’s address' } },
  ])
  return tell([...inside,
    { text: 'The café sees that you use a VPN, how much you send, and when. Neither the site nor the content.', flows: ['amber laptop>cafe: sealed'], values: { cafe: 'sees the gateway only' } },
    { text: 'The sealed packet travels like any other.', flows: ['amber cafe>gate: sealed'] },
    { text: `The gateway has the key. It unpacks the inner packet, and now knows what the café knew before: ${https ? 'which site you visit' : 'everything, because this site does not encrypt'}.`, at: ['gate'], values: { gate: `sees ${seen}` } },
    { text: 'It replaces the sender by its own address, and sends the packet on. From here to the website there is no tunnel.', flows: [`${https ? 'mint' : 'rose'} gate>site: ${https ? 'encrypted' : 'open'}`], values: { site: 'sees the gateway’s address' } },
    { text: 'The website answers the gateway. If you sign in there, it knows very well who you are.', flows: [`${https ? 'mint' : 'rose'} site>gate: ${https ? 'encrypted' : 'open'}`] },
    { text: 'The answer is sealed again.', flows: ['amber gate>cafe: sealed'] },
    { text: 'The laptop opens the outer packet, and then the inner one. The café has carried a page without knowing which.', flows: ['amber cafe>laptop: sealed'], values: { laptop: 'has the page' } },
  ])
}
const vpnPacket = define<SystemState>({
  id: 'vpn-packet', size: [860, 300], Scene: systemScene(vpnPlan),
  look: 'A laptop in a café, a gateway that belongs to a company or a VPN provider, and a website. Below each name you read what that place can see.',
  together: 'A tunnel is a packet inside another one. The outer one shows the way to the gateway. The inner one, encrypted, shows where you really want to go. At the gateway the tunnel ends, and what the café could see before is now seen there.',
  change: ['Compare the same packet with and without a tunnel.', 'Switch HTTPS off, as on old websites, and look at what the gateway sees.', 'Let the tunnel break.'],
  limits: 'Names, cookies and the pattern of your traffic are left out, and they say a lot about you. The drawing shows no particular product or protocol. Whether a VPN is allowed, and what a provider has to store, depends on the country.',
  parameters: [{ key: 'mode', name: 'Tunnel', type: 'choice', value: 'full', options: [['none', 'None'], ['full', 'Yes'], ['broken', 'It breaks']] }, { key: 'https', name: 'The website uses HTTPS', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => tunnelled(p.mode as 'full', p.https as boolean), pace: 2800 },
  legend: legend(['amber', 'Sealed by the VPN'], ['mint', 'Encrypted by HTTPS'], ['rose', 'Readable by everyone on the way']),
  components: [
    { id: 'laptop', name: 'Laptop', purpose: 'Builds the tunnel.', how: 'The VPN program adds a network interface. What goes through it is encrypted, and leaves by the real one.', term: 'tunnel', topic: 'vpn-tunnelling' },
    { id: 'cafe', name: 'Wi-Fi of the café', purpose: 'Carries everything you send.', how: 'It stands for everyone on the first part of the way: the café, its provider, and others in the same Wi-Fi.', security: 'You do not know who runs it. With HTTPS on nearly every site, it sees much less than it did years ago.', topic: 'wireless-security' },
    { id: 'gate', name: 'VPN gateway', purpose: 'Opens the outer packet, and sends the inner one on.', how: 'In a company it leads into the inner network. At a VPN provider it leads back out to the internet.', security: 'It sees what the café would have seen. A VPN moves trust. It does not remove it.', fails: 'If it stops answering, everything depends on whether the laptop has a kill switch.', term: 'vpn', topic: 'vpn-tunnelling' },
    { id: 'site', name: 'Website', purpose: 'Answers whoever asks.', how: 'It sees the address of the gateway, your cookies, your browser and your name, if you sign in.', topic: 'http-https' },
  ],
  steps: [
    { title: 'Without a tunnel', text: 'The café carries your packet, and sees where it goes.', set: { mode: 'none' }, frames: [0, 2] },
    { title: 'A packet in a packet', text: 'The laptop seals the whole packet and addresses it to the gateway.', technical: 'Outer IP and UDP headers, the header of the tunnel, and the encrypted inner IP packet. The inner one must be smaller, so the MTU in the tunnel is lower.', frames: [0, 3] },
    { title: 'Where it ends', text: 'The gateway opens it. From here on, the tunnel protects nothing.', frames: [4, 5] },
    { title: 'And if the site does not encrypt?', text: 'Then the gateway reads along, and so does everyone behind it.', set: { https: false }, frames: [4, -1], offer: ['https'] },
    { title: 'It breaks', text: 'Without a kill switch, everything quietly goes the open way.', set: { mode: 'broken' }, frames: [2, -1], offer: ['mode', 'https'] },
  ],
})

/* ---- From India to a server abroad ---- */
interface Leg { from: string; to: string; km: number; gear: number; text: string }
const seaWest: Leg[] = [
  { from: 'coast', to: 'west', km: 9500, gear: 1, text: 'Under the Arabian Sea, past several landing points, and on to Europe. For thousands of kilometres the light is amplified about every 60 to 100 km, and never turned into electricity.' },
  { from: 'west', to: 'exchange', km: 900, gear: 1, text: 'On land again, by fibre along railways and motorways, to a city with a large exchange point.' },
]
const seaEast: Leg[] = [
  { from: 'coast', to: 'east', km: 6000, gear: 1, text: 'The usual cable is cut, so the packets go east, by another cable and another contract.' },
  { from: 'east', to: 'exchange', km: 16000, gear: 2, text: 'From there on, almost once round the other half of the world. It works, and it takes much longer.' },
]
export const legsOf = (cut: boolean): Leg[] => [
  { from: 'home', to: 'street', km: 2, gear: 2, text: 'From the router to a building of the provider in the neighbourhood, by fibre. Dozens of homes share it.' },
  { from: 'street', to: 'city', km: 150, gear: 1, text: 'On to the city, where the provider has its large routers. Here it decides through whom the packet leaves its network.' },
  { from: 'city', to: 'coast', km: 1200, gear: 1, text: 'Across the country to the coast. In a plain building near the beach, the sea cables come ashore.' },
  ...(cut ? seaEast : seaWest),
  { from: 'exchange', to: 'dc', km: 40, gear: 1, text: 'At the exchange, the network of the carrier meets the network of the data centre. A few cables in one room, and the packet changes hands.' },
]
/** Milliseconds one way. Light covers 200 km of fibre in each of them. */
export const takes = (l: Leg) => l.km / 200 + l.gear
const wayPlan = (p: Record<string, unknown>): SystemPlan => ({
  groups: [{ name: 'India', box: [12, 16, 836, 110] }, { name: 'Abroad', box: [12, 254, 836, 110] }],
  nodes: [{ id: 'home', name: 'A home', at: [90, 78], size: [120, 62], tone: 'violet' }, { id: 'street', name: 'Local exchange', at: [290, 78], size: [140, 62], tone: 'cyan' }, { id: 'city', name: 'Provider in the city', at: [520, 78], size: [160, 62], tone: 'cyan' }, { id: 'coast', name: 'Landing station', at: [755, 78], size: [150, 62], tone: 'amber' }, { id: 'west', name: 'Cable to the west', at: [640, 190], size: [170, 58], tone: p.cut ? 'rose' : 'amber' }, { id: 'east', name: 'Cable to the east', at: [300, 190], size: [170, 58], tone: 'amber' }, { id: 'exchange', name: 'Exchange point', at: [470, 316], size: [160, 62], tone: 'mint' }, { id: 'dc', name: 'Data centre', at: [160, 316], size: [150, 62], tone: 'violet' }],
  connections: [{ from: 'home', to: 'street' }, { from: 'street', to: 'city' }, { from: 'city', to: 'coast' }, { from: 'coast', to: 'west', path: 'M755 109L755 190L725 190', tone: p.cut ? 'rose' : 'amber' }, { from: 'coast', to: 'east', path: 'M700 109L700 145L300 145L300 161' }, { from: 'west', to: 'exchange', path: 'M640 219L640 316L550 316' }, { from: 'east', to: 'exchange', path: 'M385 190L470 190L470 285' }, { from: 'exchange', to: 'dc' }],
})
export function travelling(cut: boolean, answer: boolean) {
  const legs = legsOf(cut), m: Moment[] = [{ text: 'A home in India asks a server in another continent for something. The connection stands already, and this is one packet.', at: ['home'], off: cut ? ['west'] : [], values: { home: 'sends' }, note: '0 ms' }]
  let ms = 0
  const add = (l: Leg) => { ms += takes(l); return `${Math.round(ms)} ms, about ${Math.round(legs.slice(0, legs.indexOf(l) + 1).reduce((s, x) => s + x.km, 0)).toLocaleString('en')} km` }
  for (const l of legs) m.push({ text: l.text, flows: [`violet ${l.from}>${l.to}: ${l.km.toLocaleString('en')} km`], values: { [l.to]: `+ ${takes(l) < 1.5 ? takes(l).toFixed(1) : Math.round(takes(l))} ms` }, note: add(l) })
  if (!answer) return tell(m)
  const one = ms
  m.push({ text: 'The server answers. The answer may come back by another way, because every network chooses for itself. Here it takes the same one.', at: ['dc'], values: { dc: 'answers' }, note: `${Math.round(one)} ms` })
  for (const l of [...legs].reverse()) { ms += takes(l); m.push({ text: l.km > 5000 ? 'Most of the time passes here, in the glass under the sea. No faster server and no larger line can shorten it.' : 'And on, back towards the home.', flows: [`mint ${l.to}>${l.from}: answer`], note: `${Math.round(ms)} ms` }) }
  m.push({ text: `There and back: about ${Math.round(ms)} milliseconds. ${cut ? 'With the usual cable it would have been about half as long.' : 'About nine tenths of that is the light on its way through glass.'}`, at: ['home'], values: { home: `${Math.round(ms)} ms` }, note: `${Math.round(ms)} ms` })
  return tell(m)
}
const globalJourney = define<SystemState>({
  id: 'global-journey', size: [860, 400], Scene: systemScene(wayPlan, [22, 390]),
  look: 'A way from a home in India to a server in another continent. It is invented, and it could exist: the kinds of place are real, the route is not one that anybody measured.',
  together: 'Four or five companies carry the packet: the provider at home, the owner of a sea cable, a carrier abroad, and the network of the data centre. Nobody is in charge of the whole way. Each hands it to the next, as their contracts say.',
  change: ['Watch the time at the bottom left. Which part takes the most?', 'Cut the usual cable. The packets still arrive.'],
  limits: 'All distances are round, invented numbers, and the times follow from them: 200 km of fibre for each millisecond, and a little for the equipment at every place. Real ways are different, change without notice, and there and back can differ. The two cables stand for many.',
  parameters: [{ key: 'cut', name: 'The cable to the west is cut', type: 'switch', value: false }, { key: 'answer', name: 'Follow the answer too', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => travelling(p.cut as boolean, p.answer as boolean), pace: 2700 },
  legend: legend(['violet', 'Request, with the length of each part'], ['mint', 'Answer'], ['rose', 'Cable that is cut']),
  components: [
    { id: 'home', name: 'A home', purpose: 'Asks for something.', how: 'Its router sends everything unknown to the provider.', topic: 'modems-routers' },
    { id: 'street', name: 'Local exchange', purpose: 'Collects the lines of a neighbourhood.', how: 'With fibre to the home, one fibre is split among many homes by a small piece of glass, without any power.', topic: 'fiber-optics' },
    { id: 'city', name: 'Provider in the city', purpose: 'Decides how a packet leaves the network.', how: 'Its routers know the prefixes of the whole internet, by BGP. Many popular services have copies right here, and then the journey ends in the city.', term: 'transit', topic: 'internet-backbone' },
    { id: 'coast', name: 'Landing station', purpose: 'Joins the sea cable to the land.', how: 'It also feeds the cable with thousands of volts, for the amplifiers on the sea floor.', security: 'Several cables land in few places. A country with only one landing point can be cut off by one accident.', topic: 'internet-backbone' },
    { id: 'west', name: 'Cable to the west', purpose: 'Carries light through the sea.', how: 'A few pairs of fibres, each with many colours of light, in a cable about as thick as a garden hose in the deep sea.', fails: 'Anchors and fishing nets cut cables, mostly in shallow water. A ship then lifts the ends and joins them, which can take days or weeks.', topic: 'fiber-optics' },
    { id: 'east', name: 'Cable to the east', purpose: 'Another way, by another company.', how: 'Networks pay for several ways, so that one cut slows them down and does not stop them.', topic: 'internet-backbone' },
    { id: 'exchange', name: 'Exchange point', purpose: 'Lets many networks meet in one place.', how: 'At its heart it is a large switch, often spread over several buildings. Members send each other their traffic directly.', term: 'ixp', topic: 'internet-backbone' },
    { id: 'dc', name: 'Data centre', purpose: 'Houses the server.', how: 'It chose its place near an exchange, cheap power and safe ground.', topic: 'data-centres' },
  ],
  steps: [
    { title: 'Out of the house', text: 'Street, city, coast: a thousand kilometres in a few milliseconds.', frames: [0, 3] },
    { title: 'Under the sea', text: 'The longest part, and the slowest. Not because it is a bad line, but because light needs time.', frames: [4, 5] },
    { title: 'Changing hands', text: 'At an exchange, the packet moves from one company to the next.', frames: [6, 6] },
    { title: 'And back', text: 'The answer has the same way before it.', frames: [7, -1] },
    { title: 'A cable is cut', text: 'Routers notice, and other ways are used. Everything still works, more slowly.', technical: 'BGP withdraws the routes that are gone. Other announcements, longer or more expensive, take their place.', set: { cut: true }, frames: [0, -1], offer: ['cut', 'answer'] },
  ],
})

/* ---- Leaf and spine ---- */
const LEAVES = [110, 323, 537, 750]
const fabricPlan: SystemPlan = {
  nodes: [{ id: 'S1', name: 'Spine 1', at: [300, 60], size: [170, 58], tone: 'violet' }, { id: 'S2', name: 'Spine 2', at: [560, 60], size: [170, 58], tone: 'violet' }, ...LEAVES.map((x, i) => ({ id: `L${i + 1}`, name: `Leaf ${i + 1}`, at: [x, 230] as [number, number], size: [140, 56] as [number, number], tone: 'mint' as const })), ...LEAVES.map((x, i) => ({ id: `R${i + 1}`, name: `Rack ${i + 1}`, at: [x, 340] as [number, number], size: [140, 56] as [number, number], tone: 'cyan' as const }))],
  connections: [...LEAVES.flatMap((x, i) => [{ from: `L${i + 1}`, to: 'S1', path: `M${x - 22} 202L${255 + i * 30} 89` }, { from: `L${i + 1}`, to: 'S2', path: `M${x + 22} 202L${515 + i * 30} 89` }]), ...LEAVES.map((_, i) => ({ from: `R${i + 1}`, to: `L${i + 1}` }))],
}
export type FabricFault = 'none' | 'spine' | 'leaf'
export function crossing(fault: FabricFault, both: boolean) {
  const off = fault === 'spine' ? ['S1'] : fault === 'leaf' ? ['L4'] : []
  const m: Moment[] = [{ text: 'A server in rack 1 has something for a server in rack 3.', at: ['R1', 'R3'], off, values: { R1: 'sends', R3: 'waits' } }, { text: 'Its leaf does not know the server. It knows that rack 3 can be reached over any spine that is alive.', flows: ['violet R1>L1: data'], values: { L1: fault === 'spine' ? '1 way left' : '2 equal ways' } }]
  const first = fault === 'spine' ? 'S2' : 'S1'
  if (both) m.push(fault === 'spine' ? { text: 'Two conversations used to share two spines. Now both take the one that is left, and each has half the room.', flows: ['violet L1>S2: A and B'] } : { text: 'Two conversations at once. The leaf calculates a number from addresses and ports, and sends each conversation over its own spine. So the order inside a conversation is kept.', flows: ['violet L1>S1: A', 'amber L1>S2: B'] }, fault === 'spine' ? { text: 'Spine 2 sends both down to leaf 3.', flows: ['violet S2>L3: A and B'] } : { text: 'Each spine sends its own part down. Both ways have the same length.', flows: ['violet S1>L3: A', 'amber S2>L3: B'] })
  else m.push({ text: `The leaf ${fault === 'spine' ? 'takes the only spine that is left' : 'chooses one of them, by a number that it calculates from addresses and ports'}.`, flows: [`violet L1>${first}: data`] }, { text: 'The spine only has to know which leaf is responsible for rack 3.', flows: [`violet ${first}>L3: data`] })
  m.push({ text: 'Leaf, spine, leaf: three switches, always. It would be the same from any rack to any other.', flows: ['violet L3>R3: data'], values: { R3: 'has it' } })
  if (fault === 'leaf') m.push({ text: 'Rack 4 is another matter. Its leaf is dead, and there is no other way in. A second leaf, and a second cable from each server, would have helped.', flows: ['rose S2>xL4: data'], values: { R4: 'cut off' } })
  if (fault === 'spine') m.push({ text: 'Nobody is cut off. A quarter, a third or half of the capacity is missing, depending on how many spines there are.', at: ['S2', 'L1', 'L2', 'L3', 'L4'] })
  return tell(m)
}
const spineLeaf = define<SystemState>({
  id: 'spine-leaf', size: [860, 390], Scene: systemScene(fabricPlan),
  look: 'Four racks of servers. On top of each rack sits a leaf switch. Every leaf has a cable to every spine, and there are no other cables.',
  together: 'From one rack to any other it is always the same distance: up to a spine, and down again. Several spines mean several equal ways, and all of them are used at the same time.',
  change: ['Send two conversations at once, and see them share the spines.', 'Break a spine, and then a leaf. The difference is large.'],
  limits: 'A small model with two spines. Real data centres have more, often a third layer above, and two leaves for each rack. The switches here are perfect, and conversations are always equally large.',
  parameters: [{ key: 'fault', name: 'What fails', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['spine', 'Spine 1'], ['leaf', 'Leaf 4']] }, { key: 'both', name: 'Two conversations at once', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => crossing(p.fault as FabricFault, p.both as boolean), pace: 2500 },
  legend: legend(['violet', 'First conversation'], ['amber', 'Second conversation'], ['rose', 'Cannot be delivered']),
  components: [
    ...[1, 2].map((n) => ({ id: `S${n}`, name: `Spine ${n}`, purpose: 'Joins all leaves.', how: 'It has one cable to every leaf, and none to the other spine.', fails: 'The others take over its share, and everything gets a little tighter.', term: 'spine-leaf', topic: 'data-centres' })),
    ...[1, 2, 3, 4].map((n) => ({ id: `L${n}`, name: `Leaf ${n}`, purpose: `Joins the servers of rack ${n} to the rest.`, how: 'It is a router as well as a switch. It learns from the spines which rack is where, often by BGP.', fails: 'Servers that hang on it alone are gone.', term: 'oversubscription', topic: 'data-centres' })),
    ...[1, 2, 3, 4].map((n) => ({ id: `R${n}`, name: `Rack ${n}`, purpose: 'Holds perhaps twenty to forty servers.', how: 'Servers in the same rack talk over their leaf only. Copies of important data are placed in different racks.', topic: 'data-centre-architecture' })),
  ],
  steps: [
    { title: 'Up and down', text: 'Three switches from any rack to any other.', technical: 'A folded Clos network. Every leaf pair has as many equal-cost paths as there are spines.', frames: [0, 4] },
    { title: 'Two at once', text: 'The spines share the conversations.', technical: 'Equal-cost multipath, with a hash over addresses, protocol and ports.', set: { both: true }, frames: [2, 4], offer: ['both'] },
    { title: 'A spine fails', text: 'Less room, and everyone is still there.', set: { fault: 'spine', both: true }, frames: [1, -1] },
    { title: 'A leaf fails', text: 'A whole rack is gone.', set: { fault: 'leaf' }, frames: [4, -1], offer: ['fault', 'both'] },
  ],
})

export const journeys = [homeTopology, vpnPacket, globalJourney, spineLeaf]
