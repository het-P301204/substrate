import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'open-a-website',
  intro: [
    ...simply('You press Enter, and half a second later there is a page. In that time several computers on perhaps two continents have worked for you, and one of them has proved to you who it is.'),
    ...technically('Latency is dominated by round trips. DNS, TCP and TLS 1.3 cost one each before the first byte of the request leaves, unless caches or connection reuse save them. Bandwidth matters only once the large files begin.'),
  ],
  diagram: {
    label: 'From the browser through networks to servers and a database, and back.',
    nodes: { browser: ['Browser', 0, 0, 'code'], cache: ['Browser’s cache', 1, 0, 'logic'], router: ['Your router', 0, 1, 'connection'], dns: ['DNS resolver', 1, 1, 'connection'], net: ['Networks between', 0, 2, 'connection'], edge: ['Web server', 1, 2, 'connection'], app: ['Backend program', 2, 2, 'code'], db: ['Database', 3, 2, 'logic'], cert: ['Certificate authority', 2, 1, 'connection'], screen: ['Your screen', 2, 0, 'machines'] },
    links: ['browser<>cache', 'cache>screen', 'browser<>router', 'router<>dns', 'router<>net', 'net<>edge', 'edge<>app', 'app<>db', 'cert>edge'],
  },
  switches: [{ id: 'dns', name: 'Name service (DNS)' }, { id: 'route', name: 'Usual route' }, { id: 'cert', name: 'Valid certificate' }, { id: 'db', name: 'Database' }],
  stages: [
    { title: 'The browser reads what you typed', place: 'device', at: ['browser', 'cache'], body: 'It splits the address into parts: which protocol, which name, which page. Then it checks whether it still has a fresh copy.', technical: 'URL parsing, the list of sites that must use HTTPS, then the HTTP cache with its expiry times. A hit here costs no network at all.' },
    { title: 'DNS finds the address', place: 'internet', at: ['browser', 'router', 'dns'], body: 'Computers need numbers, not names. The browser asks a directory. If that one does not know, it asks others, from the top downwards.', technical: 'A recursive resolver queries root, top-level domain and authoritative servers, unless the answer is cached. Typically 1 to 100 ms.', protocols: ['DNS'], without: { dns: { text: 'The browser says that it cannot find the server. Server and line are fine, but without a number nobody knows where to go.', stops: true } } },
    { title: 'Packets find their way', place: 'internet', at: ['router', 'net', 'edge'], body: 'Router after router passes the packets on, each knowing only the next step. There may be ten to twenty in between.', technical: 'Longest-prefix match at each hop, with routes exchanged by BGP between networks. Light in fibre covers about 200 km per millisecond, so 6,000 km cost at least 60 ms there and back.', protocols: ['IP', 'BGP'], without: { route: { text: 'A cable has been cut. The routers agree on another way within seconds or minutes. The page loads a little more slowly, and you never learn why.' } } },
    { title: 'A connection opens', place: 'internet', at: ['browser', 'router', 'net', 'edge'], body: 'Browser and server greet each other: “Can you hear me?” “Yes. Can you hear me?” “Yes.”', technical: 'The three-way handshake of TCP: SYN, SYN-ACK, ACK. With HTTP/3, QUIC over UDP joins this step with the next.', protocols: ['TCP', 'QUIC'] },
    { title: 'The server proves who it is', place: 'internet', at: ['cert', 'edge', 'net', 'browser'], body: 'It shows a certificate, signed by an authority that your browser trusts. Then both agree on keys that nobody listening can work out.', technical: 'TLS 1.3: an ephemeral Diffie-Hellman exchange, a certificate chain, and a signature over the handshake. One round trip.', protocols: ['TLS'], without: { cert: { text: 'The certificate has expired, or belongs to another name. The browser shows a full-page warning. This is not a technical nuisance: you may be talking to a stranger. Do not click it away.', stops: true } } },
    { title: 'The request', place: 'internet', at: ['browser', 'router', 'net', 'edge'], body: 'Now, at last, the real question: “Please give me this page.” It includes your language, and cookies if you are signed in.', technical: 'GET, with path, host and headers, compressed and encrypted. Anyone on the way sees only which server you talk to, and how much.', protocols: ['HTTP'] },
    { title: 'The backend builds the page', place: 'cloud', at: ['edge', 'app', 'db'], body: 'A finished page is sent straight away. A personal one is put together by a program that fetches what it needs from the database.', technical: 'Reverse proxy, application, queries over a pool of open connections. Common answers sit in memory caches in front of the database.', without: { db: { text: 'The server answers all the same: error 500 or 503. The connection is perfect, but the kitchen is closed. Good sites show a stored copy instead.', stops: true } } },
    { title: 'The answer comes back', place: 'internet', at: ['edge', 'net', 'router', 'browser'], body: 'First a number that says how it went, 200 for “all is well”, then the text of the page. It names fifty more files, and the browser fetches them side by side.', technical: 'Several streams share one connection in HTTP/2 and HTTP/3. The server starts gently and sends faster as long as nothing gets lost (congestion control).' },
    { title: 'The browser draws it', place: 'device', at: ['browser', 'cache', 'screen'], body: 'It works out where every word goes, runs the page’s own programs and paints. It shows the text before the last picture has arrived.', technical: 'HTML becomes a tree, CSS adds styles, then layout, paint and compositing on the GPU. JavaScript can hold up all of this, and often does.' },
  ],
  after: [
    { title: 'Who does what', blocks: [{ type: 'concepts', items: [{ name: 'DNS', body: 'From name to number.' }, { name: 'IP and BGP', body: 'From network to network.' }, { name: 'TCP or QUIC', body: 'Complete, and in the right order.', term: 'tcp' }, { name: 'TLS', body: 'Secret, unchanged, and from the right sender.', term: 'tls' }, { name: 'HTTP', body: 'Question and answer.', term: 'http' }] }] },
    { title: 'The same thing as a conversation', blocks: [{ type: 'mermaid', label: 'The browser asks DNS for an address, opens a connection to the server, exchanges certificates and keys, then sends an HTTP request. The server asks the backend and database, and returns the page.', caption: 'Each arrow to a distant machine costs a full journey there or back.', code: `sequenceDiagram
  participant B as Browser
  participant D as DNS
  participant S as Web server
  participant A as Backend
  B->>D: Where is example.com?
  D-->>B: 203.0.113.7
  B->>S: Hello (TCP)
  S-->>B: Hello
  B->>S: Keys, please (TLS)
  S-->>B: Certificate and keys
  B->>S: GET /page
  S->>A: Build it
  A-->>S: Done
  S-->>B: 200, here is the page` }] },
  ],
  network: {
    devices: [
      { name: 'Your computer', job: 'Asks for the name, opens the connection, checks the certificate.', to: '/how-things-work/laptop' }, { name: 'Router at home', job: 'Passes the packets on, with its own address on them.', to: '/how-things-work/wifi-router' },
      { name: 'Routers on the way', job: 'Each knows the next step only.', to: '/how-things-work/enterprise-router' }, { name: 'Web server', job: 'Holds the certificate, and answers or asks the program behind it.', to: '/how-things-work/rack-server' },
    ],
    protocols: [
      { name: 'DNS', job: 'From the name to an address.', to: '/networks/protocols#dns' }, { name: 'IP and BGP', job: 'The way there, one network after the other.', to: '/networks/protocols#bgp' }, { name: 'TCP or QUIC', job: 'Everything arrives, and in order.', to: '/networks/protocols#tcp' },
      { name: 'TLS', job: 'Secret, unchanged, and from the right server.', to: '/networks/protocols#tls' }, { name: 'HTTP', job: 'The question and the answer.', to: '/networks/protocols#http' },
    ],
    boundaries: [
      { between: 'Your home and the internet', guard: 'The router. It lets answers in, and no strangers.' }, { between: 'You and everybody on the way', guard: 'TLS. They see which server you talk to and how much, not what.' },
      { between: 'The internet and the program', guard: 'The web server at the front. It passes on only what it understands.' }, { between: 'The program and the database', guard: 'A network of its own, and an account that may do only what the program needs.' },
    ],
    failures: [
      { what: 'The name server does not answer', shows: 'No website opens at all, but a game or a call that is already running goes on.', look: 'Ask for a name with `nslookup`, then ask another resolver.' }, { what: 'The certificate has expired', shows: 'A warning over the whole page.', look: 'The date in the certificate, and the clock of your own computer.' },
      { what: 'The program behind the server fails', shows: 'Error 502, 503 or 500, and it arrives at once.', look: 'Nothing on your side. A number that begins with 5 means that the server is at fault.' }, { what: 'A file is missing', shows: 'Error 404.', look: 'The address you typed, or the link that led you there.' },
    ],
    troubleshooting: ['Does another website open? If so, your line is fine.', 'Does the name lead to an address? If not, look at DNS.', 'Does the address answer on port 443? If not, something on the way or at the server blocks it.', 'Is there a warning about the certificate? Check the date first.', 'Which number came back? 4 at the front concerns your request, 5 the server.'],
  },
  references: [cite('dns', 'From names to addresses.'), cite('tcp', 'The greeting and the order of data.'), cite('tls', 'Certificates and keys.'), cite('http', 'Requests, answers and their numbers.'), cite('quic', 'The newer transport.'), cite('http3', 'HTTP over QUIC.'), cite('bgp', 'How networks exchange routes.')],
} satisfies DeviceScenario
