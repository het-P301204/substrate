import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'cloud-service',
  intro: [
    ...simply('“It is in the cloud” means: on other people’s computers, and on more than one of them. That “more than one” is the whole art. Any of these machines may die at any moment, and nobody should notice.'),
    ...technically('The pattern: stateless application servers behind a load balancer, state in replicated stores, everything spread over failure domains. Availability comes from redundancy plus quick detection, not from machines that never fail.'),
    'Switch off a server, and little happens. Then switch off both databases.',
  ],
  diagram: {
    label: 'One request through a cloud service: client, load balancer, servers, cache, database and storage.',
    nodes: { client: ['Phone or browser', 0, 0, 'machines'], net: ['Internet', 1, 0, 'connection'], lb: ['Load balancer', 2, 0, 'connection'], a: ['App server A', 1, 1, 'code'], b: ['App server B', 2, 1, 'code'], c: ['App server C', 3, 1, 'code'], cache: ['Cache', 0, 2, 'logic'], db: ['Main database', 1, 2, 'logic'], copy: ['Copy of the database', 2, 2, 'logic'], files: ['File storage', 3, 2, 'logic'] },
    links: ['client<>net', 'net<>lb', 'lb<>a', 'lb<>b', 'lb<>c', 'a<>cache', 'a<>db', 'b<>db', 'c<>files', 'db>copy'],
  },
  switches: [{ id: 'a', name: 'Server A' }, { id: 'cache', name: 'Cache' }, { id: 'db', name: 'Main database' }, { id: 'copy', name: 'Copy of the database' }],
  stages: [
    { title: 'Your app sends a request', place: 'device', at: ['client'], body: '“Show my photos from last summer.” It adds a token that proves who you are.', technical: 'An HTTPS call to an API, with a signed, short-lived token. The app does not know how many servers there are, or where.', protocols: ['HTTP', 'TLS'] },
    { title: 'It reaches the data centre', place: 'internet', at: ['client', 'net', 'lb'], body: 'DNS has named the nearest of several locations. All visitors arrive at the same address.', technical: 'Latency-based DNS or an anycast address. Several load balancers share it, so that this door is not a single one either.', protocols: ['DNS'] },
    { title: 'The load balancer chooses', place: 'cloud', at: ['lb', 'a'], body: 'It knows which servers are healthy and who has the least to do. This time it is server A.', technical: 'Health checks every few seconds to half a minute. One large provider’s default is 30 seconds. After a number of failures in a row, a target gets no more requests.', without: { a: { text: 'Server A has not answered the last health checks. The load balancer sends you to B. You wait a few milliseconds longer, or not at all.' } } },
    { title: 'A server deals with it', place: 'cloud', at: ['a', 'cache'], body: 'It checks the token, and finds out what it needs. It remembers nothing about you from earlier. That is on purpose: any server can take your next request.', technical: 'Stateless servers: session data lives in the token or in a shared store. This makes adding, replacing and removing servers trivial.', without: { a: { text: 'Server B does exactly the same, since all are alike.' } } },
    { title: 'First a look into the cache', place: 'cloud', at: ['a', 'cache'], body: 'Did someone ask the same a moment ago? Then the answer is ready in memory.', technical: 'A shared in-memory store answers in well under a millisecond. The difficult part is to know when an entry is out of date.', without: { cache: { text: 'Every question now goes to the database. For one visitor that is no problem. For a million at once, the database can break down under the load. Systems have failed in just this way.' } } },
    { title: 'Then the database', place: 'cloud', at: ['a', 'db', 'copy'], body: 'It finds the list of your photos. Whatever is written here is copied to a second machine in another building before it counts as saved.', technical: 'An indexed query. Writes are replicated synchronously within a region, and asynchronously to others. A monitor promotes the copy when the leader stops answering.', without: { db: { text: 'The main database is gone. Within a minute or two at most, the copy takes over its role. In between, some requests fail and are repeated. No saved photo is lost.' }, copy: { text: 'Everything works, but there is no safety net now. A new copy is being built as fast as possible.' }, 'db+copy': { text: 'Both are gone at the same time. The servers are healthy and have nothing to say. The service is down until a backup from another city has been restored.', stops: true } } },
    { title: 'The pictures come from file storage', place: 'cloud', at: ['a', 'lb', 'c', 'files'], body: 'Large files lie in a separate system. It keeps each of them in several pieces, in several buildings.', technical: 'Object storage with erasure coding across zones. The app receives a signed link and fetches the pictures directly, often from a cache near you.' },
    { title: 'The answer', place: 'internet', at: ['a', 'lb', 'net', 'client'], body: 'Your photos appear, a fifth of a second after you tapped.', technical: 'Several calls inside the data centre, each about a millisecond or a few. Most of the time went into the distance between you and the building.' },
  ],
  after: [
    { title: 'Why two are not enough', blocks: [
      ...simply('Two copies protect against one failure, not against two at once. That sounds unlikely, but the two often share something: the same building, the same power line, or the same faulty update. So there is a third copy in another city, and a backup that nobody can overwrite.'),
      ...technically('The formula assumes independent failures. Correlated ones (shared power, shared network, one bad change on every machine) are what really brings services down. Separate failure domains and staged changes are the defence.'),
      { type: 'formula', tex: 'A = 1 - (1 - a)^n', inputs: [{ symbol: 'a', name: 'Availability of one server', unit: '%', min: 90, max: 99.9, value: 99, step: 0.1 }, { symbol: 'n', name: 'Servers, any one of which is enough', unit: '', min: 1, max: 5, value: 2, step: 1 }], result: { symbol: 'A', name: 'Availability of the group', unit: '%', of: (v) => (1 - (1 - v.a / 100) ** v.n) * 100 }, say: (_, A) => { const minutes = (1 - A / 100) * 525600; return `Out of service for about ${minutes >= 120 ? `${Math.round(minutes / 60)} hours` : minutes >= 1 ? `${Math.round(minutes)} minutes` : 'less than a minute'} a year, if they fail independently of each other. That “if” is the hard part.` } },
    ] },
    { title: 'What distributed systems are good for', blocks: [{ type: 'concepts', items: [{ name: 'More visitors', body: 'Add servers in the evening, remove them at night.' }, { name: 'Failures', body: 'Any single machine is replaceable.' }, { name: 'Updates without a pause', body: 'One server after another gets the new version. If it misbehaves, the old ones are still there.' }, { name: 'Distance', body: 'Copies near the users save time that no faster computer could win back.' }] }, { type: 'note', title: 'And what they cost', text: 'More parts mean more ways to fail, and copies that briefly disagree. Many small services would be better off with one good server and a good backup.' }] },
  ],
  network: {
    devices: [
      { name: 'Phone or browser', job: 'Knows one name, and nothing about the machines behind it.', to: '/how-things-work/smartphone' }, { name: 'Load balancer', job: 'The door for all requests. It sends them to healthy servers. Only the file storage can be reached beside it, and only with a signed link.', to: '/learn/how-websites-work' },
      { name: 'Application servers', job: 'All alike, so each can replace the others.', to: '/how-things-work/rack-server' }, { name: 'Database and its copy', job: 'The part that must not forget.', to: '/learn/distributed-systems' }, { name: 'File storage', job: 'Large files, in several pieces and places.', to: '/how-things-work/storage-array' },
    ],
    protocols: [
      { name: 'DNS', job: 'Leads to the nearest or the healthy location.', to: '/networks/protocols#dns' }, { name: 'TLS', job: 'Ends at the load balancer, and usually begins again behind it.', to: '/networks/protocols#tls' }, { name: 'HTTP', job: 'From the app to the balancer, and on to the servers.', to: '/networks/protocols#http' }, { name: 'TCP', job: 'Long connections to the database, kept open and shared.', to: '/networks/protocols#tcp' },
    ],
    boundaries: [
      { between: 'The internet and the service', guard: 'The load balancer, often with a filter for floods and bad requests in front.' }, { between: 'The balancer and the servers', guard: 'Rules that let only the balancer in.' }, { between: 'The servers and the database', guard: 'A private network without a way to the internet, and an account with few rights.' },
      { between: 'The provider and the customer', guard: 'A contract: the provider guards building and hardware, the customer guards settings and data.' },
    ],
    failures: [
      { what: 'One server stops', shows: 'A few errors for some seconds, then nothing.', look: 'The health checks of the balancer.' }, { what: 'The copy takes over from the database', shows: 'Errors for a minute, then everything is normal.', look: 'The log of the switch-over. Did the servers connect again by themselves?' },
      { what: 'A rule was changed', shows: 'Everything answers with a time-out, although all machines are healthy.', look: 'The list of changes of the last hour.' }, { what: 'A certificate runs out', shows: 'All apps stop at the same second.', look: 'The date. An alarm thirty days before is cheaper.' },
    ],
    troubleshooting: ['Is it one user, one region, or everybody?', 'What does the balancer say: how many healthy servers?', 'Do the servers answer slowly or not at all? Slowly often means that they wait for the database.', 'What was changed last? Take it back first, and look for the reason afterwards.', 'Follow one request through the logs by its number.'],
  },
  references: [cite('healthChecks', 'How a load balancer finds out which servers are healthy.'), cite('closBgp', 'The network inside a large data centre.'), cite('googlePue', 'The energy behind it.'), cite('http', 'Requests and answers.')],
} satisfies DeviceScenario
