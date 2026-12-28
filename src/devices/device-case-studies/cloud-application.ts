import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy, DeviceReference } from '../types'

const aws = (page: string, title: string, supports: string): DeviceReference => ({ title, publisher: 'Amazon Web Services', url: `https://docs.aws.amazon.com/${page}`, supports })

export default {
  id: 'cloud-application',
  intro: [
    ...simply('A small shop on the internet, with a web page, a program and a database. It runs “in the cloud”, and that sounds like nowhere. In fact it runs in two buildings of one city, on machines whose number nobody will ever tell you.'),
    ...technically('The application is invented. The building blocks are described by their providers, and the facts below come from that documentation, with one provider as the example. How the provider builds them inside is mostly not published, and is marked so.'),
  ],
  facts: [
    { title: 'Where it is', list: [
      { name: 'Region', value: 'A part of the world with several separate locations, called zones', evidence: 'verified', source: 1 },
      { name: 'Zone', value: 'One or more data centres, joined to the others and up to about 100 km apart', evidence: 'verified', source: 2 },
      { name: 'This application', value: 'One region, two zones', evidence: 'representative', note: 'A common choice for a small service. A copy of the data in a second region would come next.' },
      { name: 'The machine it runs on', value: 'Unknown, and it may change', evidence: 'unknown' },
    ] },
    { title: 'Its network', list: [
      { name: 'Virtual network', value: 'A range of private addresses that you choose, cut into subnets. Each subnet lies in one zone', evidence: 'verified', source: 3 },
      { name: 'Rules at each server', value: 'A security group: only what is listed gets in, and answers are recognised as answers', evidence: 'verified', source: 4 },
      { name: 'Way out for private servers', value: 'Through address translation. Nobody outside can begin a conversation with them', evidence: 'verified', source: 5 },
      { name: 'The door', value: 'A load balancer in both zones that sends requests only to healthy servers', evidence: 'verified', source: 6 },
    ] },
    { title: 'What keeps it running', list: [
      { name: 'A server dies', value: 'It is replaced by a new one from the same template', evidence: 'verified', source: 7 },
      { name: 'The database dies', value: 'A copy in the other zone takes over. Each change was written to both', evidence: 'verified', source: 8, note: 'You have to order this. A single database is the cheaper default for a test.' },
      { name: 'Files', value: 'In object storage, designed by the provider for eleven nines of durability', evidence: 'claim', source: 9, note: 'A design goal of the provider, not a measurement. And it does not protect from deleting a file yourself.' },
    ] },
    { title: 'Who does what', list: [
      { name: 'The provider', value: 'Buildings, hardware, the network between them, and the layer that makes virtual machines', evidence: 'verified', source: 10 },
      { name: 'You', value: 'Your system, your program, your rules, your keys, your data', evidence: 'verified', source: 10 },
      { name: 'Most accidents', value: 'Happen on your side of that line: a rule too wide, a key in a public place', evidence: 'principle' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'An ordinary arrangement for a small application, drawn with general names. It is an example, not the network of a real company.', drawing: {
    label: 'Visitors reach a load balancer in public subnets. Servers and database sit in private subnets of two zones.',
    nodes: { user: ['Visitors', 0, 0, 'machines'], gw: ['Internet gateway', 1, 0, 'connection'], files: ['Object storage', 2, 0, 'logic'], nat: ['Way out (NAT)', 0, 1, 'connection'], lb: ['Load balancer', 1, 1, 'connection'], logs: ['Logs and alarms', 2, 1, 'code'], a: ['Server, zone A', 0, 2, 'code'], b: ['Server, zone B', 1, 2, 'code'], db: ['Database, zone A', 0, 3, 'logic'], copy: ['Copy, zone B', 1, 3, 'logic'] },
    links: ['user<>gw', 'gw<>lb', 'gw<>files', 'lb>a', 'lb>b', 'a>nat', 'nat>gw', 'lb>logs', 'a<>db', 'b<>db', 'db>copy: every change'],
  } },
  lessons: [
    { title: 'Three doors, one after the other', blocks: [
      ...simply('Strangers may reach the load balancer, and nothing else. The load balancer may reach the servers. The servers may reach the database. Each door opens only for the one before it. Somebody who breaks into a server still does not hold the keys to everything.'),
      { type: 'code', language: 'text', title: 'The rules, written as a table', code: 'group      may be reached by      on port\nbalancer   everyone               443\nserver     balancer               8080\ndatabase   server                 5432', notes: [
        { line: 2, text: 'The only line with “everyone”. Search your own rules for that word first.' },
        { line: 3, text: 'The source is a group and not an address. When a server is replaced, the rule still fits.' },
        { line: 4, text: 'The database has no address that the internet could reach, and no rule for it either.' },
      ] },
      ...technically('Security groups are stateful and contain only permissions, so the order of rules does not matter. Management goes through a separate way with its own identity check, and not through a port that is open to the world.'),
    ] },
    { title: 'A request at the moment of a failure', blocks: [
      { type: 'walk', title: 'Zone A loses power', diagram: { label: 'A request while one zone is failing.', nodes: { user: ['Visitor', 0, 0, 'machines'], lb: ['Load balancer', 1, 0, 'connection'], a: ['Server A', 0, 1, 'code'], b: ['Server B', 1, 1, 'code'], db: ['Database A', 0, 2, 'logic'], copy: ['Copy B', 1, 2, 'logic'] }, links: ['user<>lb', 'lb>a', 'lb<>b', 'a>db', 'b<>copy', 'db>copy'] }, steps: [
        { title: 'Before', body: 'Both servers work, and both use the database in zone A.', at: ['user', 'lb', 'a', 'b', 'db'] },
        { title: 'The lights go out', body: 'Requests that were on their way to server A are lost. Their visitors see an error or wait.', at: ['a', 'db'] },
        { title: 'The balancer notices', body: 'After a few checks without an answer it sends everything to B.', technical: 'Detection time is the interval multiplied by the number of failures you allow. Shorter means quicker, and more false alarms.', at: ['lb', 'b'] },
        { title: 'The copy becomes the database', body: 'Its name now leads to zone B. The servers have to connect again, and good programs do that by themselves.', at: ['b', 'copy'] },
        { title: 'A new server starts', body: 'In the zone that is left. Later, when zone A is back, everything spreads out again.', at: ['lb', 'b', 'copy'] },
      ] },
    ] },
    { title: 'When is the cloud not the answer?', blocks: [{ type: 'concepts', items: [
      { name: 'A steady, small load', body: 'One rented server with a good backup is cheaper and easier to understand.' },
      { name: 'Data that must stay where it is', body: 'By law, by contract, or because it is needed when the line is down.' },
      { name: 'Nobody to look after it', body: 'A cloud account needs somebody who reads the bill and the alarms.' },
    ] }] },
  ],
  unknown: [
    { what: 'The hardware and the switches underneath', why: 'Providers describe some of it in talks and papers, and not what serves your application today.' },
    { what: 'Exactly where the buildings are', why: 'The region is public. Addresses are usually kept quiet, for reasons of security.' },
    { what: 'How the load balancer is built inside', why: 'You see its behaviour and its settings. The rest belongs to the provider.' },
    { what: 'What it will cost next year', why: 'Prices, traffic and your own success all change.' },
  ],
  references: [
    cite('awsRegions', 'Regions, zones and what they are for.'), cite('awsAz', 'What a zone consists of, and how far apart zones are.'), cite('awsVpc', 'The virtual network and its subnets.'),
    aws('vpc/latest/userguide/vpc-security-groups.html', 'Control traffic to your AWS resources using security groups', 'Rules for each resource, and that they are stateful.'), aws('vpc/latest/userguide/vpc-nat-gateway.html', 'NAT gateways', 'Connections that can only begin inside.'),
    cite('awsElb', 'Load balancer, health of servers and zones.'), cite('awsAutoscaling', 'How a failed server is replaced.'), aws('AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html', 'Multi-AZ DB instance deployments for Amazon RDS', 'A copy in another zone that every change is written to.'),
    cite('awsStorage', 'Kinds of storage, and the durability the provider designs for.'), cite('awsShared', 'Which duties are the provider’s and which are yours.'), cite('msHubSpoke', 'The same ideas in another cloud.'),
  ],
} satisfies CaseStudy
