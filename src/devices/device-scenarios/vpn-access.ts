import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'vpn-access',
  intro: [
    ...simply('You sit in a café and need a document from the server at work. The server has no address on the internet, and the Wi-Fi belongs to strangers. A VPN solves both problems at once: it puts your messages into sealed envelopes and lets them out again behind the company’s door.'),
    ...technically('Remote access with a gateway at the edge of the company. The protocol shown is close to WireGuard. IPsec and OpenVPN negotiate more and differ in detail, but the packet inside a packet is the same. Company and addresses are invented.'),
    'Switch something off and see what is still protected, and what never was.',
  ],
  diagram: {
    label: 'A laptop in a café sends encrypted packets through the café’s network and the internet to a VPN gateway, which passes them to a server inside.',
    nodes: { app: ['Program', 0, 0, 'code'], vpn: ['VPN on the laptop', 1, 0, 'code'], ap: ['Café’s Wi-Fi', 2, 0, 'connection'], other: ['Someone listening', 3, 0, 'machines'], server: ['Company’s server', 0, 2, 'logic'], fw: ['Rules for VPN users', 1, 2, 'connection'], gw: ['VPN gateway', 2, 2, 'connection'], net: ['Internet', 2, 1, 'connection'], web: ['An ordinary website', 3, 1, 'connection'], id: ['Login with second factor', 3, 2, 'code'] },
    links: ['app<>vpn', 'vpn<>ap', 'ap<>other: hears everything', 'ap<>net', 'net<>web', 'net<>gw', 'gw<>id', 'gw<>fw', 'fw<>server'],
  },
  switches: [{ id: 'tunnel', name: 'VPN' }, { id: 'kill', name: 'Kill switch' }, { id: 'mfa', name: 'Second factor' }, { id: 'rules', name: 'Rules for VPN users' }],
  stages: [
    { title: 'The laptop joins the café’s Wi-Fi', place: 'nearby', at: ['ap', 'other'], body: 'It gets an address like everybody else here. You do not know who runs this network, or who else is on it.', technical: 'Open or with a password on the wall. With WPA2 and a shared password, someone who recorded your joining can read your frames. WPA3 prevents that, and still says nothing about who runs the access point.', protocols: ['Wi-Fi', 'DHCP'] },
    { title: 'The VPN calls its gateway', place: 'internet', at: ['vpn', 'ap', 'net', 'gw'], body: 'The laptop holds the public key of the gateway, put there by the company beforehand. The two greet each other and agree on fresh keys for this conversation.', technical: 'A handshake of one round trip with ephemeral Diffie-Hellman, authenticated by static public keys. Rekeying every few minutes gives forward secrecy.', protocols: ['WireGuard', 'UDP'], without: { tunnel: { text: 'There is no conversation with the gateway. The server at work has no public address, so there is no way to it at all. Only ordinary websites are left.', stops: true } } },
    { title: 'The gateway asks who you are', place: 'internet', at: ['gw', 'id'], body: 'The key shows which laptop this is. A code from your phone shows that you are the person sitting at it.', technical: 'WireGuard itself knows only keys. Login and second factor come from the software around it. IKEv2 and OpenVPN can carry them in their own exchange.', without: { mfa: { text: 'A stolen laptop, or a copied key or password, is now enough. The gateway cannot tell the thief from you. Everything after this works perfectly, for both of you.' } } },
    { title: 'The laptop gets a second address', place: 'device', at: ['vpn'], body: 'It now has one address in the café and one in the company. A small table says which messages go through the tunnel.', technical: 'A virtual interface with, for example, 10.20.0.15/32, and routes. With a full tunnel everything goes that way. With a split tunnel only the company’s ranges do.' },
    { title: 'A message goes into an envelope', place: 'device', at: ['app', 'vpn'], body: 'The program writes to the server as if both stood in the same room. The VPN takes the whole message, address included, encrypts it and puts it into a new one addressed to the gateway.', technical: 'Inner packet: 10.20.0.15 to 10.10.0.5. Outer packet: the café address to the gateway, UDP. The extra headers cost 60 bytes over IPv4 and 80 over IPv6, so the MTU inside is smaller, usually 1,420.' },
    { title: 'It crosses the café', place: 'nearby', at: ['vpn', 'ap', 'other'], body: 'Someone who listens sees envelopes: how large, how many, and to which gateway. Not what is inside, and not which server you mean.', technical: 'Visible: the address of the gateway, sizes and times. Hidden: inner addresses, ports, names and contents.' },
    { title: 'The connection breaks for a moment', place: 'device', at: ['vpn', 'ap'], body: 'The café’s router restarts. The kill switch lets nothing out until the tunnel is back.', technical: 'A local firewall rule that permits only the tunnel’s own packets on the real interface. Without it, the default route falls back to the café, including DNS.', without: { kill: { text: 'For half a minute the laptop sends everything directly through the café: names of websites, mail, whatever is running. Nobody told you. The websites with HTTPS are still encrypted, the names you asked for may not be.' } } },
    { title: 'The gateway opens the envelope', place: 'internet', at: ['net', 'gw'], body: 'It checks the seal, decrypts, and finds the original message. From here on it travels unprotected by the VPN, like any other message in the company.', technical: 'Each packet is authenticated. The gateway also checks that the inner source address belongs to this key. WireGuard calls the list behind it “allowed IPs”.' },
    { title: 'Not every room is open', place: 'nearby', at: ['gw', 'fw', 'server'], body: 'VPN users land in a network of their own. You may reach the document server, and not the machines in the workshop.', technical: 'A policy for each group of users, as narrow as for any other zone. This limits what a stolen laptop can do.', without: { rules: { text: 'Whoever is in the tunnel is in everywhere. One infected laptop at home can now try every machine in the company. Most of the damage in such cases comes from this, and not from broken encryption.' } } },
    { title: 'The document arrives', place: 'device', at: ['server', 'fw', 'gw', 'net', 'ap', 'vpn', 'app'], body: 'The same way back, in envelopes again. It feels as if you were in the office, only a little slower.', technical: 'The delay is the way to the gateway plus the way from there to the server. With a full tunnel, even a website round the corner takes the detour through the company.' },
    { title: 'And the ordinary website?', place: 'internet', at: ['vpn', 'ap', 'net', 'web'], body: 'It depends on the table. In a split tunnel it goes directly, and the café sees which site you visit. In a full tunnel the café sees nothing, but the company does, and the website still knows you by your login.', technical: 'A tunnel moves the point where your traffic comes out. It does not make it vanish. Cookies, accounts and the fingerprint of the browser are the same as before.' },
  ],
  after: [
    { title: 'What it gives you, and what not', blocks: [
      { type: 'table', id: 'private-ways' },
      { type: 'concepts', items: [
        { name: 'Encryption', body: 'Yes, between your laptop and the gateway. Behind the gateway you need HTTPS as well.' },
        { name: 'Privacy', body: 'It moves. The café sees less, and whoever runs the gateway sees more.' },
        { name: 'Anonymity', body: 'No. The gateway knows who you are. That is its job.' },
      ] },
    ] },
    { title: 'The arithmetic of the envelope', blocks: [
      { type: 'formula', tex: 'e = \\frac{p}{p + h + t}', inputs: [{ symbol: 'p', name: 'Data in the packet', unit: 'B', min: 20, max: 1380, value: 1380, step: 20 }, { symbol: 'h', name: 'Headers inside (IPv4 and TCP)', unit: 'B', min: 28, max: 60, value: 40, step: 4 }, { symbol: 't', name: 'Added by the tunnel', unit: 'B', min: 40, max: 80, value: 60, step: 10 }], result: { symbol: 'e', name: 'Share that is really your data', unit: '%', of: ({ p, h, t }) => (100 * p) / (p + h + t) }, say: ({ p }) => (p > 1000 ? 'With large packets the envelope hardly matters.' : p > 200 ? 'Noticeable, and still fine.' : 'Tiny messages, such as key presses, travel mostly as wrapping.') },
    ] },
  ],
  network: {
    devices: [
      { name: 'Laptop with VPN software', job: 'Two addresses, one real and one inside the tunnel.', to: '/how-things-work/laptop' }, { name: 'Café’s access point', job: 'Carries envelopes it cannot read.', to: '/how-things-work/access-point' },
      { name: 'VPN gateway', job: 'The only part of the company that can be reached from the internet here, so it needs updates first.', to: '/how-things-work/firewall' }, { name: 'Login service', job: 'Name, second factor, and which group you belong to.', to: '/networks/protocols#radius' }, { name: 'Server inside', job: 'Has no public address at all.', to: '/how-things-work/rack-server' },
    ],
    protocols: [
      { name: 'WireGuard', job: 'The tunnel in this story.', to: '/networks/protocols#wireguard' }, { name: 'IPsec with IKEv2', job: 'The same job, built into many systems.', to: '/networks/protocols#ipsec' }, { name: 'UDP', job: 'Carries the envelopes.', to: '/networks/protocols#udp' },
      { name: 'DNS', job: 'Has to go through the tunnel too, or the names leak.', to: '/networks/protocols#dns' }, { name: 'TLS', job: 'Still protects the last part, from gateway to server.', to: '/networks/protocols#tls' },
    ],
    boundaries: [
      { between: 'The laptop and the café', guard: 'The tunnel, and the kill switch for the moment when it breaks.' }, { between: 'The internet and the company', guard: 'The gateway, which does not answer anyone without a known key.' },
      { between: 'VPN users and the inner networks', guard: 'Rules for each group. Being in the tunnel is not a permission.' }, { between: 'A lost laptop and the company', guard: 'The second factor, an encrypted drive, and an administrator who can withdraw the key.' },
    ],
    failures: [
      { what: 'The café blocks UDP', shows: 'The VPN stays at “connecting”, although websites open.', look: 'Try another network, such as your phone. If it works there, the first one filters.' },
      { what: 'Packets are too big for the tunnel', shows: 'Login works, long lists and downloads hang.', look: 'The MTU of the tunnel. The case about MTU shows how to find the right one.' },
      { what: 'Names inside do not resolve', shows: 'The server opens by address, and not by name.', look: 'Which name server the laptop asks while the tunnel is up.' },
      { what: 'Café and company use the same private range', shows: 'The tunnel is up, and one server is unreachable, only here.', look: 'Compare your café address with the address of the server. If both begin with 192.168.1, the laptop looks for it in the café.' },
      { what: 'The clock of the laptop is wrong', shows: 'The login fails since the battery was empty.', look: 'Date and time, before anything else.' },
    ],
    troubleshooting: [
      'Does the internet work without the VPN? Many cafés first want you to accept a page.',
      'Does the VPN connect at all? If not: network, key, clock, login, in this order.',
      'Is there a route to the server, and does it lead into the tunnel?',
      'Does the server answer by its address? Then only names are the trouble.',
      'Do small things work and large ones not? Then look at the packet size.',
      'Does it fail only for you, or for everybody? If for all, the gateway is the place to look.',
    ],
  },
  references: [cite('wireguardProtocol', 'Handshake, keys and the form of the packets.'), cite('wireguardPaper', 'Why it is built this way, and the check of inner addresses.'), cite('ikev2', 'The exchange that IPsec uses.'), cite('nistVpn', 'Advice on planning and running a VPN.'), cite('mtuTunnels', 'Packet sizes and tunnels.'), cite('nistZeroTrust', 'Why being inside should not be enough.')],
} satisfies DeviceScenario
