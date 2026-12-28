import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'cloud-networks',
  intro: {
    what: 'In a cloud you rent computers, storage and networks by the hour. The network you get has no cables that you could touch. It exists as a description: an address range, some subnets, a few routes and rules.',
    why: 'Most new websites and apps run this way. A network that took weeks to buy and install is now a page of text, and can be created and removed in minutes.',
    problem: 'What is easy to create is easy to open too far. One wrong rule can show a database to the whole world, and nobody walks past a cabinet and notices an odd cable.',
    where: 'At the large providers such as Amazon, Microsoft and Google, at smaller ones, and in the private clouds of companies.',
    engineer: 'The ideas are those of any network: prefixes, routes, firewalls, names. Who knows them can read the pages of every provider, although each of them has invented its own words.',
  },
  simple: [
    { type: 'statement', text: 'Renting in the cloud is like renting an office in a large building with a reception.' },
    'The landlord looks after walls, electricity, heating and the front door. You do not know which bricks hold up your floor, and you need not. But who gets a key to your rooms, whether the filing cabinet is locked, and what lies on the desk, is your business alone.',
    'It is the same here. The provider guards buildings and machines and keeps the customers apart. You decide who may reach your servers and who may read your files. If you leave a door open, the landlord will not close it for you.',
    'The buildings are arranged in a certain way. A **region** is a part of the world, such as Mumbai or Frankfurt. In each region there are usually several **availability zones**: separate groups of data centres with their own power and cooling, some kilometres apart. If you put one server into zone A and one into zone B, a fire in A does not stop your service.',
    'Inside a region you draw your own **virtual network**. You choose a range of private addresses and cut it into pieces. One piece may be reached from the internet, for the web server. Another may not, for the database. The provider makes all this true with software, on machines that also work for others.',
    'And if a thousand people come instead of ten? Then the cloud can start more servers by itself, following a rule you wrote, and switch them off again at night. You pay for what was running.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Region', body: 'An area with several separate data centres. You choose it for distance to your users, for price and for the law that applies.', term: 'region' },
      { name: 'Availability zone', body: 'One or more data centres of a region with their own power, cooling and network.', term: 'availability-zone' },
      { name: 'Virtual network', body: 'Your own private network in the cloud. Amazon and Google call it VPC, Microsoft calls it VNet.' },
      { name: 'Subnet', body: 'A part of its address range. Public if its route table leads directly to an internet gateway, private if not. A private one may still reach out through a NAT gateway.' },
      { name: 'Route table', body: 'The list that says where traffic for each prefix goes.', term: 'routing-table' },
      { name: 'Security group', body: 'A stateful firewall around each server or service. What is not allowed is refused.' },
      { name: 'Autoscaling', body: 'Rules that start and stop servers depending on the load.' },
    ] },
    'The words IaaS, PaaS and SaaS say how much of the work you hand over. With infrastructure as a service you rent an empty machine. With a platform you bring only your program. With finished software you bring only your data. The more you hand over, the fewer mistakes you can make, and the less you can choose.',
    { type: 'table', id: 'service-models' },
    '**Who owns it** is another question. A public cloud is open to anyone who pays. A private cloud serves one organisation, in its own building or elsewhere. A hybrid cloud joins the two, for example patient files in the hospital and appointments in the public cloud. Multi-cloud means using several providers. It can reduce dependence, and it doubles what the team has to know.',
  ],
  inside: [
    'A small shop with two web servers and one database. Follow a visitor, and then an update.',
    { type: 'walk', title: 'Through a virtual network', diagram: {
      label: 'A visitor reaches an internet gateway and a load balancer in public subnets. Web servers and the database are in private subnets of two zones. A NAT gateway leads out.',
      nodes: { user: ['Visitor', 0, 0, 'machines'], igw: ['Internet gateway', 1, 0, 'connection'], lb: ['Load balancer', 1, 1, 'connection'], nat: ['NAT gateway', 2, 0, 'connection'], webA: ['Web server, zone A', 1, 2, 'code'], webB: ['Web server, zone B', 2, 2, 'code'], db: ['Database', 1, 3, 'logic'], copy: ['Its copy, zone B', 2, 3, 'logic'], store: ['Object storage', 3, 2, 'logic'] },
      links: ['user<>igw', 'igw<>lb', 'lb<>webA', 'lb<>webB', 'webA<>db', 'webB<>db', 'db>copy', 'webB>store: private link', 'webB>nat', 'nat>igw'],
    }, steps: [
      { title: 'The front door', body: 'The visitor’s packet arrives at the internet gateway. It leads into the network, but only to addresses that are meant to be public. Here that is the load balancer.', technical: 'The public subnet has a route 0.0.0.0/0 to the internet gateway. In AWS that route is what makes a subnet public.', at: ['user', 'igw', 'lb'] },
      { title: 'Sharing the work', body: 'The balancer picks one of the two web servers. Both are in different zones.', technical: 'Its security group allows port 443 from everywhere. The group of the web servers allows port 8080 only from the group of the balancer.', at: ['lb', 'webA', 'webB'] },
      { title: 'A question to the database', body: 'The web server asks the database. The database accepts connections from the web servers and from nobody else, not even from you.', technical: 'The rule names a group and no addresses. New web servers are allowed as soon as they belong to the group.', at: ['webB', 'db'] },
      { title: 'A copy next door', body: 'Every change is also written in zone B. If zone A goes dark, the copy takes over.', technical: 'Between zones the delay is short enough to wait for the second copy before confirming. Microsoft names a goal of less than about 2 ms there and back.', at: ['db', 'copy'] },
      { title: 'Pictures from the storage', body: 'Photos lie in object storage, a service of the provider. A private link leads there without a detour through the internet.', technical: 'An endpoint in the virtual network. The policy on it can allow just this one storage bucket.', at: ['webB', 'store'] },
      { title: 'Out, but not in', body: 'At night the web server fetches updates. It has no public address, so a NAT gateway translates. Answers come back. Nobody outside can begin a conversation.', at: ['webB', 'nat', 'igw'] },
    ] },
    'Notice what the drawing does not show: switches, cables and the machines underneath. The provider describes what the network does, and publishes only a part of how it is done. This lesson stays with what is documented.',
    { type: 'code', language: 'text', title: 'The same network, written down', code: 'network      10.20.0.0/16\n  public-a   10.20.0.0/24    zone A   0.0.0.0/0 -> internet gateway\n  public-b   10.20.1.0/24    zone B   0.0.0.0/0 -> internet gateway\n  app-a      10.20.10.0/24   zone A   0.0.0.0/0 -> NAT gateway\n  app-b      10.20.11.0/24   zone B   0.0.0.0/0 -> NAT gateway\n  data-a     10.20.20.0/24   zone A   (no way out)\n  data-b     10.20.21.0/24   zone B   (no way out)\n\ngroup lb     in: 443 from 0.0.0.0/0\ngroup web    in: 8080 from group lb\ngroup data   in: 5432 from group web', notes: [
      { line: 1, text: 'A /16 is generous. Choose a range that overlaps neither with your office nor with other clouds, or you cannot join them later.' },
      { line: 2, text: 'One subnet for each zone is the way of AWS. In Azure and Google Cloud a subnet spans all zones of a region.' },
      { line: 4, text: 'Servers in here can ask, and cannot be asked from outside.' },
      { line: 6, text: 'Every table also has a route for 10.20.0.0/16 inside the network. It is left out here.' },
      { line: 11, text: 'The most important line. If it said 0.0.0.0/0, only a password would stand between the world and your customers’ data.' },
    ] },
  ],
  deep: [
    ...simply(
      '**What does “99.9%” mean?** Providers promise in their contracts how much of the time a service will be available. 99.9% sounds perfect, and allows almost nine hours of failure in a year. If a page needs three such services one after the other, all three have to work, and the times add up to about a day.',
      '**Two help more than one better one.** If one server works 99% of the time, two independent ones are both broken only 0.01% of the time. The word “independent” carries the whole weight. Two servers in the same zone share power and cooling, so they are not independent. That is why zones exist.',
      '**No servers at all?** With “serverless” services you hand over a function, and the provider runs it when a request arrives. There are servers, of course. You just do not see them, and you do not pay while nobody asks. The first request after a quiet time is slower, because something has to start.',
      '**Why is the bill so high?** Computers are only a part of it. Data that leaves the cloud usually costs money, and data between zones often does too. A service that asks the other zone a thousand times a second pays for each byte.',
    ),
    ...technically(
      '**Availability of a chain.** If a request needs all n parts, their availabilities multiply. If one of k copies is enough, the failures multiply:',
      { type: 'formula', tex: 'A = \\left(1 - (1 - a)^{k}\\right)^{n}', inputs: [
        { symbol: 'a', name: 'availability of one copy', unit: '', min: 0.9, max: 0.9999, value: 0.99, step: 0.0001 },
        { symbol: 'k', name: 'independent copies of each part', unit: '', min: 1, max: 3, value: 2, step: 1 },
        { symbol: 'n', name: 'parts that are all needed', unit: '', min: 1, max: 10, value: 3, step: 1 },
      ], result: { symbol: 'A', name: 'availability of the whole', unit: '', of: (v) => (1 - (1 - v.a) ** v.k) ** v.n }, say: (_, A) => { const h = (1 - A) * 8760; return `${(A * 100).toFixed(4)}%, or about ${h >= 1 ? `${h.toFixed(1)} hours` : `${(h * 60).toFixed(1)} minutes`} without service a year. This holds only if the copies really fail independently, and shared software, shared rules and human mistakes make that rarer than it looks.` } },
      '**Regions and zones, as documented.** AWS says that its zones lie up to about 100 km apart, close enough for synchronous replication within single-digit milliseconds. Azure describes zones as separate groups of data centres, typically several kilometres apart and usually within 100 km. The letter of a zone need not mean the same building for two customers. Regions are isolated from each other, and nothing is copied between them unless you ask for it.',
      '**Joining networks.** Peering joins two virtual networks as if they were one, if their ranges do not overlap. It is usually not transitive: if A is joined to B and B to C, then A does not reach C. For many networks one uses a hub in the middle. To an office leads a VPN over the internet, or a rented line that does not touch it.',
      '**Security group or network list?** Both filter. A security group sits at the network interface of a machine, is stateful, and knows only permissions. AWS also has access lists for a whole subnet. They are stateless, so the answers must be allowed as well, and they are read in order. Use groups for the design, and lists as a coarse second fence.',
      '**Autoscaling** needs three numbers and a signal: the least, the desired and the greatest number of servers, and something to measure, such as processor load or requests per server. Too quick a rule swings up and down. Too slow a rule comes after the rush. New servers must start from a ready image, take work only after a health check, and keep nothing on themselves that would be lost when they disappear.',
      { type: 'code', language: 'python', title: 'The rule of a target: how many servers?', code: 'import math\n\ndef wanted(now, measured, target, least, most):\n    n = math.ceil(now * measured / target)\n    return max(least, min(most, n))\n\nprint(wanted(4, 90, 60, 2, 10))   # 6\nprint(wanted(6, 58, 60, 2, 10))   # 6\nprint(wanted(6, 12, 60, 2, 10))   # 2', notes: [
        { line: 4, text: 'Four servers at 90% carry the same as six at 60%. This is the idea of target tracking, much simplified.' },
        { line: 5, text: 'The upper limit protects your bill, and also a database that cannot stand more connections.' },
        { line: 8, text: 'Close to the target nothing changes. Real systems also wait between two changes.' },
      ] },
      '**Containers and orchestration** move the question one level up. The machines are a pool, and a scheduler decides which container runs where. Each container gets an address of its own from an overlay or from the virtual network.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A photo app', body: 'Balancer, a few small web servers, object storage for the pictures, a managed database with a copy in another zone.', to: '/how-things-work/case-studies/cloud-application' },
      { title: 'A cloud service, switched off piece by piece', body: 'Find out which part nobody misses, and which one takes everything down.', to: '/how-things-work/scenarios/cloud-service' },
      { title: 'A hospital', body: 'Patient records in its own building, the public website in the cloud, joined by a private line. That is a hybrid cloud.' },
      { title: 'A sensor in a field', body: 'It speaks to a message service of the provider. A function starts for each reading, and sleeps between them.', to: '/learn/iot-networks' },
    ] },
    { type: 'table', id: 'cloud-names' },
    { type: 'note', title: 'A worked fault: the new web server gets no answers', text: 'A team adds a third web server. It starts, the balancer calls it unhealthy, and visitors never reach it. On the server itself the page opens. So the program runs, and something on the way refuses. They check in this order: is there a route? The subnet has the same table as the others, so yes. Is the program listening on all addresses, or only on 127.0.0.1? `ss -ltn` shows 0.0.0.0:8080, good. Which security group does the server have? It got the default group, because the template named none. The rule “8080 from group lb” is in another group. They add the right group, and half a minute later the health check is green. Lesson: “reachable from itself and from nowhere else” nearly always means a filter.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The layers of a cloud network: what the provider runs below, and what the customer defines above.',
      nodes: { rules: ['Security groups', 0, 0, 'code'], routes: ['Routes and gateways', 1, 0, 'code'], ids: ['Accounts and rights', 2, 0, 'code'], app: ['Your servers', 0, 1, 'machines'], managed: ['Managed services', 1, 1, 'machines'], keys: ['Keys and logs', 2, 1, 'logic'], hyper: ['Virtualization', 0, 2, 'connection'], fabric: ['Physical network', 1, 2, 'connection'], halls: ['Buildings and power', 2, 2, 'matter'] },
      links: ['rules>app', 'routes>managed', 'ids>keys', 'app>hyper', 'managed>fabric', 'hyper<>fabric', 'halls>fabric'],
    }, components: [
      { id: 'rules', name: 'Security groups', purpose: 'Say who may talk to whom.', how: 'Permissions at each network interface. Everything else is refused, and answers are recognised.', inputs: 'Your rules', outputs: 'Allowed connections', connects: 'Your servers', common: 'Yours', topic: 'firewalls' },
      { id: 'routes', name: 'Routes and gateways', purpose: 'Say which way traffic takes.', how: 'A table for each subnet. Gateways lead to the internet, to other networks or to services.', inputs: 'Your tables', outputs: 'Paths', connects: 'Subnets and services', common: 'Yours', topic: 'cloud-infrastructure' },
      { id: 'ids', name: 'Accounts and rights', purpose: 'Say who may change all this.', how: 'Each person and each program has a role with narrow rights. Administrators use a second factor.', technical: 'The interface of the provider is itself reachable from the internet. That makes the login a part of your border.', inputs: 'Your roles', outputs: 'Permissions', connects: 'Everything', common: 'Yours', topic: 'cloud-architecture' },
      { id: 'app', name: 'Your servers', purpose: 'Run your programs.', how: 'Virtual machines or containers. On a rented machine you also install the updates.', inputs: 'Requests', outputs: 'Answers', connects: 'Virtual network', common: 'Yours', topic: 'virtualization' },
      { id: 'managed', name: 'Managed services', purpose: 'Take over databases, storage, queues.', how: 'The provider installs, updates and copies. You set rights and choose the size.', inputs: 'Your data', outputs: 'Answers', connects: 'Virtual network, often by a private link', common: 'Shared', topic: 'cloud-infrastructure' },
      { id: 'keys', name: 'Keys and logs', purpose: 'Protect data, and tell what happened.', how: 'Encryption keys in a service of their own. Logs of every change to the network and of allowed and refused traffic.', inputs: 'Events', outputs: 'Evidence', connects: 'Accounts', common: 'Yours to switch on and to read', topic: 'cloud-architecture' },
      { id: 'hyper', name: 'Virtualization', purpose: 'Lets many customers share machines without meeting.', how: 'A hypervisor gives each virtual machine its own piece of processor, memory and network.', inputs: 'Physical machines', outputs: 'Virtual ones', connects: 'Physical network', common: 'The provider’s', topic: 'hypervisors' },
      { id: 'fabric', name: 'Physical network', purpose: 'Really moves the packets.', how: 'Switches and fibre, on which each customer’s network exists as an overlay. Details are published only in part.', inputs: 'Packets', outputs: 'Packets', connects: 'All machines', common: 'The provider’s', topic: 'data-centres' },
      { id: 'halls', name: 'Buildings and power', purpose: 'Keep it all alive.', how: 'Zones with separate power and cooling.', inputs: 'Electricity', outputs: 'Running machines', connects: 'Everything above', common: 'The provider’s', topic: 'data-centre-architecture' },
    ] },
  ],
  system: [
    'A cloud network is a network with the lower half handed over. The upper half has not become smaller. It has moved from cables to text, and text can be kept in version control, reviewed by a second person and tested before it is used. The lesson on automation begins there.',
    { type: 'mermaid', label: 'Order of questions when a packet does not arrive in a cloud network: address, route, group of the receiver, listening program.', caption: 'Four checks, in this order, solve most cases.', code: `flowchart TB
  A["No answer"] --> B{"Right address and name?"}
  B -->|yes| C{"Route in both directions?"}
  C -->|yes| D{"Group of the receiver<br/>allows this port from here?"}
  D -->|yes| E{"Program listens<br/>on this address?"}
  E -->|yes| F["Read the logs of the program"]` },
    { type: 'table', id: 'storage-models' },
  ],
  security: [
    'Providers call it **shared responsibility**: they protect the cloud, and you protect what you put into it.',
    { type: 'concepts', items: [
      { name: 'Nothing public by accident', body: 'Databases and storage start private and stay private. Let a program look for rules with 0.0.0.0/0 every day.' },
      { name: 'Narrow rights', body: 'A web server that only reads pictures gets the right to read them, and no right to delete them or to create servers.' },
      { name: 'No keys in the program', body: 'Give servers a role instead of a stored key. Keys in source text are found, often within minutes of being published.' },
      { name: 'Encryption on the way and at rest', body: 'Use TLS between your own services as well. Being inside is no proof of anything.', term: 'zero-trust' },
      { name: 'Switch the logs on', body: 'Who changed which rule, and which traffic was refused? Without a record there is no answer afterwards.' },
    ] },
  ],
  takeaways: [
    'A region has several zones with separate power, and copies belong in different zones.',
    'A virtual network is a description: a range, subnets, routes and rules.',
    'A subnet is public when its route table has a direct route to the internet gateway.',
    'Security groups remember conversations and refuse whatever is not allowed.',
    'The provider protects the building and the machines. Rules, rights and data are yours.',
  ],
  check: { questions: [
    ask('duty', 'choice', 'You rent a virtual machine. Who installs the security updates of its operating system?',
      wrong('The provider, since the machine is theirs', 'The provider looks after the host below it.'),
      right('You do', 'With infrastructure as a service, the guest system is yours. With a managed platform it would be the provider.'),
      wrong('Nobody needs to, because it is virtual', 'A virtual machine has the same weaknesses as any other.')),
    ask('zone', 'concept', 'Two web servers stand in the same zone. What do they protect against?',
      right('The failure of one server, but not of the zone', 'They share power, cooling and network. Put them into two zones to survive the loss of one.'),
      wrong('Any failure, because there are two', 'They have too much in common for that.'),
      wrong('Nothing at all', 'One broken machine is by far the more frequent case, and they do cover it.')),
    ask('dbpublic', 'scenario', 'A colleague cannot reach the database from home and wants to add a rule “5432 from 0.0.0.0/0, just for today”. What is the better answer?',
      wrong('Allow it, and remove it in the evening', 'It will be found by scanners within hours, and forgotten by people within days.'),
      wrong('Change the port to an unusual number first', 'Scanners try all ports. This hides nothing.'),
      right('Give access through a VPN or a protected jump service, for this person only', 'The database stays unreachable from the internet, and the access is tied to somebody’s identity.')),
    ask('nat', 'concept', 'What does the NAT gateway do for servers in a private subnet?',
      wrong('It lets visitors reach them', 'Nobody outside can begin a connection through it.'),
      right('It lets them ask outwards, for example for updates', 'The answers find their way back, and nothing else comes in.'),
      wrong('It encrypts their traffic', 'It only translates addresses.')),
    ponder('three', 'practice', 'You need a virtual network for a site with web servers and a database in two zones. The range is 10.40.0.0/16. Write down the subnets and the three most important rules.', 'Six subnets: public-a 10.40.0.0/24 and public-b 10.40.1.0/24 for the balancer, app-a 10.40.10.0/24 and app-b 10.40.11.0/24 for the web servers, data-a 10.40.20.0/24 and data-b 10.40.21.0/24 for the database. The gaps leave room to grow. Rules: the balancer accepts 443 from everywhere, the web servers accept their port only from the group of the balancer, and the database accepts its port only from the group of the web servers. The data subnets have no route to the internet at all.'),
    ponder('hand', 'concept', 'A small team hesitates between renting machines and using a managed platform. What do they gain and lose with the platform?', 'They gain time and safety in the lower layers: updates, copies and scaling are done for them, and there are fewer settings to get wrong. They lose choice, such as the exact version, special software or a look at the system below, and moving to another provider becomes harder because the services differ. The price for each hour is usually higher, and the price of their own nights is lower. For a small team without a person for operations, the platform is often the better start.'),
  ] },
  related: [
    { label: 'Balance the load', to: '/lab/internet/load-balancing', why: 'Health checks and a failing server, on a bench.' },
    { label: 'Behind a web address', to: '/visualizations/website-request', why: 'The same parts with the time of each.' },
    { label: 'Subnetting', to: '/learn/subnetting', why: 'How to cut the range without waste.' },
    { label: 'Virtual machines', to: '/learn/virtual-machines', why: 'What you really rent.' },
    { label: 'Containers', to: '/learn/containers', why: 'What runs on most rented machines.' },
    { label: 'A cloud network that says no', to: '/networks/projects/secure-cloud-network', why: 'Let a program find the rule that opens too much.' },
  ],
  references: [
    cite('nistCloud', 'The three service models and the four ways to own a cloud.'),
    cite('awsAz', 'Distance, power and connection of availability zones.'),
    cite('msRegions', 'Zones in Azure, their distance and the goal for the delay between them.'),
    cite('awsVpc', 'Subnets, route tables, gateways, endpoints and peering.'),
    cite('gcpVpc', 'Google’s networks, in which a subnet belongs to a region.'),
    cite('awsShared', 'Which duties are the provider’s and which are the customer’s.'),
  ],
} satisfies Lesson
