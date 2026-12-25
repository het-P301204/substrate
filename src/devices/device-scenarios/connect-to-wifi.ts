import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'connect-to-wifi',
  intro: [
    ...simply('You type a password, a symbol appears, and you are “connected”. But connected to what? First to a box in the hallway. Whether that box can reach the rest of the world is another question.'),
    ...technically('Joining is a sequence of independent state machines: 802.11 scan, authentication and association, key agreement, then DHCP, ARP, DNS and finally transport. Each can fail alone, and each failure looks different.'),
  ],
  diagram: {
    label: 'A phone, the access point and router at home, and the internet beyond.',
    nodes: { you: ['You', 0, 0], phone: ['Phone', 1, 0, 'machines'], ap: ['Access point', 2, 0, 'connection'], keys: ['Fresh keys', 3, 0, 'connection'], dhcp: ['DHCP', 2, 1, 'code'], router: ['Router', 3, 1, 'connection'], dns: ['DNS server', 2, 2, 'connection'], net: ['Provider and internet', 3, 2, 'connection'], site: ['Website', 3, 3, 'machines'] },
    links: ['you>phone', 'phone<>ap', 'ap<>keys', 'ap<>dhcp', 'dhcp<>router', 'ap<>router', 'router<>net', 'net<>dns', 'net<>site'],
  },
  switches: [{ id: 'password', name: 'Correct password' }, { id: 'dhcp', name: 'Address service (DHCP)' }, { id: 'line', name: 'Line to the provider' }, { id: 'dns', name: 'Name service (DNS)' }],
  stages: [
    { title: 'The phone looks for networks', place: 'nearby', at: ['phone', 'ap'], body: 'About ten times a second, every access point announces its name. The phone listens on one channel after another and makes a list.', technical: 'Beacon frames every 102.4 ms. The phone may also ask actively with probe requests, which reveal less if its address is random.', protocols: ['IEEE 802.11'] },
    { title: 'You choose one', place: 'device', at: ['you', 'phone'], body: 'You tap a name. The name proves nothing: anyone can give their access point the same one.', technical: 'An SSID is up to 32 bytes and is not authenticated. Phones remember the security type along with the name, so an open twin does not match a protected original.' },
    { title: 'Both prove that they know the password', place: 'nearby', at: ['phone', 'ap', 'keys'], body: 'Neither side says the password aloud. Each solves a puzzle that can be solved only by someone who knows it. Then both work out fresh keys for this visit.', technical: 'WPA3 uses SAE, so that a recorded handshake does not allow guessing offline. A four-way handshake then installs the session keys.', protocols: ['WPA2', 'WPA3'], without: { password: { text: 'The puzzle comes out wrong. The access point sends you away and says little about the reason. The phone reports “wrong password”, or just tries again and again.', stops: true } } },
    { title: 'The wireless connection stands', place: 'nearby', at: ['phone', 'ap'], body: 'The symbol appears. From now on everything through the air is encrypted. But the phone has no address yet, and cannot really say anything.', technical: 'The link layer is up: association complete, controlled port open. At this point there is no IP configuration.' },
    { title: 'It gets an address', place: 'home', at: ['phone', 'ap', 'dhcp', 'router'], body: '“Has anyone an address for me?” The router lends one for a day or so, and adds: send everything for outside to me, and ask this server about names.', technical: 'DHCP discover, offer, request, acknowledge. With IPv6 the router announces a prefix instead, and the phone builds its own address.', protocols: ['DHCP'], without: { dhcp: { text: 'No answer. After some seconds the phone gives itself an emergency address that starts with 169.254. It is connected to the Wi-Fi, and can reach practically nothing.', stops: true } } },
    { title: 'A name becomes an address', place: 'internet', at: ['phone', 'ap', 'router', 'net', 'dns'], body: 'The phone wants to know whether the internet is there. It quietly asks for a tiny test page. Like every page, this one has a name, and the phone first needs the number behind it.', technical: 'A query over UDP, or encrypted over HTTPS or TLS. The answer is cached for as long as its owner allows.', protocols: ['DNS'], without: { line: { text: 'This is “connected, no internet”. Wi-Fi is perfect: you can print and cast to the TV. Only the road out of the house is closed.', stops: true }, dns: { text: 'The road is open, but nobody knows the house number. The phone shows “no internet” as well, although the line works. Every website fails, and only apps that remember an address may still run.', stops: true } } },
    { title: 'Is the internet there?', place: 'internet', at: ['phone', 'ap', 'router', 'net'], body: 'The test page arrives, exactly as expected. The phone shows a normal symbol. If something else comes back, it shows a sign-in page, as in a hotel.', technical: 'A captive portal check: an HTTP request with a known answer. A redirect or a different answer means that a portal wants something from you first.', protocols: ['HTTP'] },
    { title: 'You are online', place: 'internet', at: ['phone', 'ap', 'router', 'net', 'site'], body: 'The phone contacts the website. Your packets now cross networks that belong to many different companies.', technical: 'TCP or QUIC, then TLS and HTTP. The router replaces the phone’s private address with its public one on the way.', protocols: ['TCP', 'QUIC', 'TLS'] },
  ],
  after: [
    { title: 'Wi-Fi is not the internet', blocks: [
      { type: 'concepts', items: [{ name: 'Wi-Fi connected', body: 'You can talk to the box in the hallway. That takes a radio and a password.' }, { name: 'Network connected', body: 'You have an address, and can reach printer, TV and router. That takes DHCP.' }, { name: 'Internet connected', body: 'The router can reach your provider, and the provider the world. That takes a working line, and it has nothing to do with Wi-Fi.' }] },
      'So full bars tell you only that the first few metres are fine.',
    ] },
    { title: 'Finding the fault', blocks: [{ type: 'examples', items: [
      { title: 'Nobody is online', body: 'Look at the internet light on router or modem. If it is off or red, the problem is outside your home.' },
      { title: 'Only one device', body: 'Switch its Wi-Fi off and on again. It then asks for a new address.' },
      { title: 'Printing works, websites do not', body: 'The network is fine. Suspect the line or the name service. A restart of the router often helps with the second.' },
    ] }] },
  ],
  references: [cite('wpa3', 'What WPA3 improves.'), cite('dhcp', 'How addresses are lent.'), cite('dns', 'How names are resolved.'), cite('ieee80211', 'The group behind the Wi-Fi standard.')],
} satisfies DeviceScenario
