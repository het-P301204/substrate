import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'distributed-systems',
  intro: {
    what: 'A distributed system is a group of computers that work on one task and appear from outside as a single machine. They have no shared memory and no shared clock. All they can do is send each other messages.',
    why: 'One computer can fail, and one computer has a limit. Several can share the work and cover for each other, if they manage to agree.',
    problem: 'A message can be late, lost or doubled. If no answer comes, you cannot know whether the other machine has died, is slow, or did the work and only the answer got lost. Everything in this lesson is a consequence of that sentence.',
    where: 'Behind every large website, in banks, in message services, in cloud databases, and in the part of Kubernetes that remembers what should be running.',
    engineer: 'You will use such systems long before you build one. Knowing what they promise and what they cannot promise saves you from faults that appear once a month and leave no trace.',
  },
  simple: [
    { type: 'statement', text: 'Five friends keep one shopping list, but each has a copy at home, and they can only write letters.' },
    'Somebody adds milk. She writes to the four others. Two letters arrive today, one next week, one never. What is on the list now? It depends on whom you ask.',
    'They need a rule. Here is a good one: **a line counts as soon as three of the five have it.** Three out of five is a majority. If you want to know what is on the list, you ask three as well. Any two groups of three have at least one person in common, and that person has seen the newest line. This simple bit of counting holds up a large part of the internet.',
    'It also helps when somebody is ill. With two people missing, three are left, and the list still works. With three missing, the other two must stop. They could write down new lines, but the three might be doing the same elsewhere, and then there would be two lists.',
    'It is easier if one of them is in charge. All new lines go to her, and she writes the letters. But what if she falls silent? Then the others wait a while, one of them asks “shall I do it?”, and if three say yes, there is a new leader. When the old one comes back, she sees from the number on the letters that she has been replaced.',
    'That is all there is to it in principle. Computers do it hundreds of times a second.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Node', body: 'One of the machines or programs that take part.' },
      { name: 'Replication', body: 'Keeping the same data on several nodes.', term: 'replication' },
      { name: 'Partition', body: 'The network between some nodes is broken. Both sides are alive and cannot hear each other.' },
      { name: 'Consistency', body: 'What a reader may expect after somebody has written.' },
      { name: 'Quorum', body: 'As many nodes as are needed for a decision, usually more than half.', term: 'quorum' },
      { name: 'Consensus', body: 'All working nodes settle on the same order of the same changes.', term: 'consensus' },
      { name: 'Leader election', body: 'Choosing one node that decides, until it fails.' },
      { name: 'Idempotent', body: 'Doing it twice has the same effect as doing it once.', term: 'idempotent' },
    ] },
    'Copies can be kept in two ways. **Synchronous**: the writer waits until the other copies have confirmed. Nothing is lost, but every write is as slow as the slowest needed copy. **Asynchronous**: the writer gets an answer at once, and the copies follow. That is quick, and if the first node dies at the wrong moment, the last changes are gone.',
    'What a reader may expect has names. With **strong consistency** everybody sees a change as soon as it is confirmed, as if there were only one copy. With **eventual consistency** copies may differ for a while and become equal when no new changes come. In between lies, for example, “you always see at least your own changes”. A bank account and the number of likes under a photo need different answers.',
  ],
  inside: [
    'Five servers keep the same log. We follow one change through **Raft**, a method that was designed to be understandable.',
    { type: 'walk', title: 'One entry, then a failure', diagram: {
      label: 'A client talks to the leader. The leader sends entries to four followers, two in its own zone group and two in another.',
      nodes: { client: ['Client', 1, 0, 'machines'], leader: ['Server 1, leader', 1, 1, 'code'], b: ['Server 2', 0, 1, 'code'], c: ['Server 3', 2, 1, 'code'], d: ['Server 4', 0, 2, 'code'], e: ['Server 5', 2, 2, 'code'] },
      links: ['client<>leader', 'leader<>b', 'leader<>c', 'leader<>d', 'leader<>e'],
    }, steps: [
      { title: 'All requests go to the leader', body: 'The client wants to set x to 7. If it had asked another server, that one would have sent it to the leader.', at: ['client', 'leader'] },
      { title: 'Written, but not yet valid', body: 'The leader writes the change at the end of its own log and sends it to the four others.', technical: 'An `AppendEntries` message with the number of the current term, the entry, and the position and term of the entry before it. A follower whose log does not fit there refuses, and the leader goes back until it fits.', at: ['leader', 'b', 'c', 'd', 'e'] },
      { title: 'Three are enough', body: 'Servers 2 and 3 confirm. With the leader that makes three of five. Now the entry counts, and the client gets its answer. Servers 4 and 5 may be slow. They will catch up.', technical: 'The entry is committed as soon as a majority has stored it. One slow machine does not hold up the others.', at: ['leader', 'b', 'c', 'client'] },
      { title: 'The leader falls silent', body: 'Server 1 loses its power. The others usually hear from it several times a second, even when there is nothing to do. Now they hear nothing.', technical: 'Each follower waits for a random time, in the paper from 150 to 300 ms. The random part makes it unlikely that two stand up at the same moment.', at: ['b', 'c', 'd', 'e'] },
      { title: 'Vote for me', body: 'Server 3 wakes first. It raises the number of the term by one, votes for itself, and asks the others.', technical: 'A server gives one vote in each term, and only to a candidate whose log is at least as complete as its own. So a server that lacks a committed entry cannot win.', at: ['c', 'b', 'd', 'e'] },
      { title: 'A new leader', body: 'Two others say yes. With its own vote server 3 has three. It begins to send, and the service goes on. The change x = 7 is still there: server 3 had stored it, and a server without it could not have won the vote.', at: ['c', 'b', 'd'] },
      { title: 'The old one returns', body: 'Server 1 starts again and sees messages with a higher term. It understands that it has been replaced, follows, and fetches what it missed.', at: ['leader', 'c'] },
    ] },
    { type: 'code', language: 'text', title: 'What a Raft message to a follower contains', code: 'AppendEntries\n  term          4        the leader’s term\n  leaderId      1        where clients should go\n  prevLogIndex  17       the entry just before the new ones\n  prevLogTerm   4        and the term it was made in\n  entries       [ set x = 7 ]\n  leaderCommit  16       everything up to here counts\n\nanswer: term 4, success true', notes: [
      { line: 2, text: 'If a follower has seen a higher term, it answers no, and the sender steps down.' },
      { line: 4, text: 'With this pair, a follower checks that its log agrees up to here. If the last entry fits, all earlier ones fit too.' },
      { line: 6, text: 'An empty list is the sign of life that the leader sends when nothing happens.' },
      { line: 7, text: 'Entry 18 counts only after a majority has answered. The next message will say so.' },
    ] },
  ],
  deep: [
    ...simply(
      '**What happens when the line between two sites is cut?** Suppose there are three servers in Pune and two in Delhi. Both sides are alive. The three form a majority and go on. The two must refuse to write. If you are in Delhi, you see an error message although “your” servers are running. It feels wrong, and it is right: otherwise the last seat on a flight could be sold twice.',
      'Some services choose differently. A shopping basket should always accept another item, even if the copies have to be tidied up later. If both sides have added something, one joins the two lists. Whoever builds such a service must decide, for each kind of data, which mistake is worse: no answer, or an answer that may be old.',
      '**Why an odd number of servers?** With five, two may fail. With six, a majority is four, so again only two may fail. The sixth costs money and helps nobody.',
      '**What does your app do when nothing comes back?** It waits, and then tries again. But suppose the first request had worked, and only the answer was lost. Then a payment would be made twice. So a good client gives each order a number. The server that sees the same number again repeats the old answer, and does nothing.',
    ),
    ...technically(
      '**Quorums by arithmetic.** With N copies, writes that wait for W and reads that ask R of them, every read meets the newest write if R + W is greater than N. The paper on Dynamo describes this and the values an application can choose:',
      { type: 'formula', tex: 'o = \\min(R,N) + \\min(W,N) - N', inputs: [
        { symbol: 'N', name: 'copies', unit: '', min: 1, max: 9, value: 3, step: 1 },
        { symbol: 'W', name: 'confirmations for a write', unit: '', min: 1, max: 9, value: 2, step: 1 },
        { symbol: 'R', name: 'copies asked by a read', unit: '', min: 1, max: 9, value: 2, step: 1 },
      ], result: { symbol: 'o', name: 'copies that must overlap', unit: '', of: (v) => Math.min(v.R, v.N) + Math.min(v.W, v.N) - v.N }, say: (v, o) => { const w = Math.min(v.W, v.N), r = Math.min(v.R, v.N); return `${o >= 1 ? 'Every read meets at least one copy with the newest write.' : 'A read may miss the newest write. Such a system is quick, and becomes equal later.'} Writes survive ${v.N - w} failed ${v.N - w === 1 ? 'copy' : 'copies'}, reads ${v.N - r}.` } },
      '**CAP, read carefully.** Gilbert and Lynch proved in 2002 that a service in an asynchronous network cannot guarantee both atomic consistency and an answer to every request when messages between parts of it can be lost. It is a statement about the time of a partition. It does not say “choose two of three” for ordinary days. Without a partition you can have both, and the daily choice is another one: consistency costs waiting time.',
      '**Clocks.** Two machines never show exactly the same time, even with NTP. So “the later write wins” can throw away the later write. Systems therefore count events. A **Raft term** is such a counter, and so are the vector clocks of Dynamo, which can tell that two changes were made without knowledge of each other.',
      '**Timeouts, retries, circuit breakers.** A client that waits for ever blocks its own users. One that repeats at once makes an overload worse. The usual recipe: a time limit for every call, a small number of repetitions, a waiting time that doubles, and a random part, so that a thousand clients do not return in the same second. A **circuit breaker** adds a memory: after several failures it stops calling for a while and fails at once, and then lets one call through to test.',
      { type: 'code', language: 'python', title: 'Repeat politely, and only what may be repeated', code: 'import random, time, uuid\n\ndef call(send, order, tries=4, first=0.1, limit=2.0):\n    key = str(uuid.uuid4())\n    for n in range(tries):\n        try:\n            return send(order, key=key, timeout=1.0)\n        except TimeoutError:\n            if n == tries - 1:\n                raise\n            pause = min(limit, first * 2 ** n)\n            time.sleep(random.uniform(0, pause))', notes: [
        { line: 4, text: 'The key is made once, before the loop. All repetitions carry the same one, so the server can recognise them.' },
        { line: 7, text: 'A time limit for each attempt. Without it, one silent machine stops this program.' },
        { line: 10, text: 'Give up in the end, and say so. A failure that is reported can be handled.' },
        { line: 12, text: 'A random pause up to a limit that doubles each time.' },
      ] },
      '**Microservices** cut an application into small programs, each with its own data and its own team. The gain is that one can be changed without stopping the others. The price is that a call inside a program, which never fails on the way, becomes a message that can. They need a **service discovery**, a list of who is alive at which address, often through DNS. And they often talk through a **message queue**: the sender puts a job into it and goes on, and a worker takes it when it has time. The queue smooths peaks, and it delivers most messages once and some twice. So here, too, the work has to be idempotent.',
      '**Observability** means that one can answer questions from outside that nobody thought of beforehand. Its three sources are numbers over time, log lines, and traces that follow one request through all services by a shared identifier.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'The memory of Kubernetes', body: 'The desired state of a cluster is kept in etcd, a store with three or five members that uses Raft.', to: '/explore/infrastructure/kubernetes' },
      { title: 'A basket that never says no', body: 'Amazon described in 2007 how Dynamo keeps the shopping cart writable while machines fail, and settles differences afterwards.' },
      { title: 'A chat on two phones', body: 'Without a connection each phone shows its own state. Later they agree on an order. For chat, eventual consistency is good enough.' },
      { title: 'Two cores and one number', body: 'Caches in a processor have the same problem on a scale of nanoseconds, and solve it with messages as well.', to: '/learn/multicore-and-coherence' },
    ] },
    { type: 'note', title: 'A worked fault: orders that arrive twice', text: 'A shop finds a few orders a day that were delivered twice, always on busy evenings. The log of the web server shows for each of them one request that ended in a timeout after one second, and a second request that succeeded. The log of the order service shows that both were carried out: the first had taken 1.3 seconds. So nothing was lost and nobody did anything wrong by their own light. The client repeated something that may not be repeated. The repair has two parts. Each order gets a key, and the service keeps answered keys for a day and repeats its answer. And the time limit is raised above the time that slow orders really take. Afterwards they test it by delaying the answer on purpose.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A client, a gateway, two services, a queue with a worker, service discovery and a replicated store.',
      nodes: { client: ['Client', 0, 0, 'machines'], gw: ['API gateway', 1, 0, 'connection'], disc: ['Service discovery', 2, 0, 'connection'], orders: ['Order service', 1, 1, 'code'], pay: ['Payment service', 2, 1, 'code'], queue: ['Message queue', 0, 2, 'connection'], store: ['Replicated store', 1, 2, 'logic'], worker: ['Worker', 0, 3, 'code'], trace: ['Logs and traces', 3, 1, 'logic'] },
      links: ['client<>gw', 'gw<>disc', 'gw<>orders', 'orders<>pay', 'orders>queue', 'orders<>store', 'queue>worker', 'pay>trace'],
    }, components: [
      { id: 'client', name: 'Client', purpose: 'Wants something done.', how: 'Sends a request with a time limit and, for orders, with a key.', inputs: 'A person’s wish', outputs: 'Requests', connects: 'Gateway', topic: 'servers' },
      { id: 'gw', name: 'API gateway', purpose: 'One address for many services.', how: 'Checks who asks, limits how often, and passes on to the right service.', inputs: 'Requests from outside', outputs: 'Requests inside', connects: 'Services', fails: 'Without a twin, everything stops with it.', topic: 'web-infrastructure' },
      { id: 'disc', name: 'Service discovery', purpose: 'Knows who is alive and where.', how: 'Services register or are registered, and disappear from the list when they fail a health check.', inputs: 'Signs of life', outputs: 'Addresses', connects: 'All services', topic: 'dns' },
      { id: 'orders', name: 'Order service', purpose: 'One job with its own data.', how: 'Several copies run at once. None keeps anything that another copy would need.', inputs: 'Orders', outputs: 'Answers, jobs', connects: 'Store, queue, payment', topic: 'distributed-systems' },
      { id: 'pay', name: 'Payment service', purpose: 'Another job, another team.', how: 'If it is slow, a circuit breaker in the order service keeps the slowness from spreading.', inputs: 'Amounts', outputs: 'Yes or no', connects: 'Order service', topic: 'distributed-systems' },
      { id: 'queue', name: 'Message queue', purpose: 'Keeps jobs until somebody has time.', how: 'A job disappears only after the worker has confirmed it.', technical: 'If the worker dies before confirming, the job is given out again. That is at-least-once delivery.', inputs: 'Jobs', outputs: 'Jobs', connects: 'Service and worker', topic: 'distributed-systems' },
      { id: 'store', name: 'Replicated store', purpose: 'Remembers, on several machines.', how: 'A leader and followers, or copies with quorums.', inputs: 'Writes and reads', outputs: 'Data', connects: 'Services', fails: 'Without a majority it refuses to write.', topic: 'distributed-systems' },
      { id: 'worker', name: 'Worker', purpose: 'Does what can wait.', how: 'Sends mails, makes thumbnails. More workers empty the queue faster.', inputs: 'Jobs', outputs: 'Results', connects: 'Queue', topic: 'servers' },
      { id: 'trace', name: 'Logs and traces', purpose: 'Tell the story of one request.', how: 'Each service writes the same request number into its lines.', inputs: 'Events', outputs: 'A timeline', connects: 'All services', topic: 'network-operations' },
    ] },
  ],
  system: [
    'From below, a distributed system is only programs and packets. All its difficulties are those of the network that joins them, met again by people who had hoped to be rid of them.',
    { type: 'mermaid', label: 'States of a server in Raft: follower, candidate and leader, with the events that change them.', caption: 'Three states are enough. Every server begins as a follower.', code: `stateDiagram-v2
  [*] --> Follower
  Follower --> Candidate: silence for too long
  Candidate --> Leader: votes from a majority
  Candidate --> Candidate: tie, new term
  Candidate --> Follower: another leader appears
  Leader --> Follower: a higher term is seen` },
    'Before you distribute something, ask whether you must. One good machine with a tested backup is easier to understand, and enough for a surprising number of tasks.',
  ],
  security: [
    'Every node has to decide whom it believes.',
    { type: 'concepts', items: [
      { name: 'Raft trusts its members', body: 'It copes with machines that fail and not with machines that lie. A member that has been taken over can do great harm, so members prove who they are with certificates.' },
      { name: 'Services prove themselves too', body: 'Mutual TLS lets each service check the other. An address inside the network is no proof.', term: 'zero-trust' },
      { name: 'Copies are copies', body: 'Each one holds the same secrets. Encrypt and protect the third as well as the first.' },
      { name: 'Replication is no backup', body: 'A deletion is copied faithfully to all nodes. Keep older states somewhere that the system itself cannot write to.' },
      { name: 'Limits', body: 'Set an upper limit for requests of one client, or a single faulty or hostile one can occupy everybody.' },
    ] },
  ],
  takeaways: [
    'No answer does not mean no effect. You cannot tell a dead machine from a slow one.',
    'Two majorities always share a member. That makes quorums work.',
    'During a partition a system must refuse some requests or risk old answers.',
    'Repeat with a pause and a limit, and only what is safe to do twice.',
    'Replication protects from broken machines and not from mistakes.',
  ],
  check: { questions: [
    ask('five', 'choice', 'A group of five needs a majority. How many may fail while it can still accept changes?',
      wrong('One', 'With one missing there are four left, and three are enough.'),
      right('Two', 'Three of five remain, and three is a majority.'),
      wrong('Four', 'One server alone cannot know whether the others are dead or only unreachable.')),
    ask('timeout', 'scenario', 'A payment request ends in a timeout. What does the client know?',
      wrong('The payment failed', 'It may have been carried out, with only the answer lost.'),
      right('Nothing about whether the payment was made', 'It should ask again with the same key, so that a second attempt does no harm.'),
      wrong('The payment service is down', 'It may only be slow, or the network may be at fault.')),
    ask('six', 'concept', 'A team wants six members and not five “for more safety”. What do you say?',
      right('It does not help: a majority of six is four, so still only two may fail', 'And there is one more machine that can break and one more to wait for. Choose five or seven.'),
      wrong('Good idea, now three may fail', 'With three of six left there is no majority.'),
      wrong('Six is not allowed', 'It works. It is only not worth the money.')),
    ask('rw', 'choice', 'Three copies, writes wait for one, reads ask one. What follows?',
      right('Quick answers that may be out of date for a while', '1 + 1 is not greater than 3, so a read may miss the newest copy.'),
      wrong('Every read sees the newest write', 'For that, R + W has to be greater than N.'),
      wrong('Writes are impossible when one copy fails', 'One confirmation is enough, so writing continues.')),
    ponder('cap', 'concept', 'Why is “a system can have two of consistency, availability and partition tolerance” a misleading sentence?', 'Partition tolerance is not a feature that one may leave out: networks do break, whether one likes it or not. The theorem speaks about the moment in which messages are lost. Then a node that is cut off can either answer with what it has, which may be old, or refuse. Without a partition both are possible. So the honest question is: what should this service do with this kind of data while the line is cut? The answer can differ from one kind of data to the next inside the same system.'),
    ponder('cut', 'practice', 'You have three servers for a store and two buildings. How do you place them, and what happens if one building is lost?', 'Two servers in one building and one in the other. If the building with one is lost, two of three remain and work goes on. If the building with two is lost, the single one has no majority and must stop. No arrangement in two places survives the loss of either, because one of them always holds at least half. For that you need a third place, which can be small: one server there, even a weak one that only votes, makes one server in each and lets any one place fail.'),
  ] },
  related: [
    { label: 'When a server breaks', to: '/visualizations/load-balancing', why: 'Failover with a database that has a copy.' },
    { label: 'Balance the load', to: '/lab/internet/load-balancing', why: 'How quickly should a failure be noticed?' },
    { label: 'Locks and deadlocks', to: '/learn/locks-and-deadlocks', why: 'The same questions inside one computer, with shared memory.' },
    { label: 'TCP in depth', to: '/learn/tcp-in-depth', why: 'What the network already repeats for you, and what it does not.' },
    { label: 'Software-defined networks', to: '/learn/software-defined-networks', why: 'A service mesh does timeouts and retries outside the program.' },
  ],
  references: [
    cite('raft', 'Terms, elections with random timeouts of 150 to 300 ms, and when an entry is committed.'),
    cite('cap', 'The proof, and exactly which promises cannot be kept together.'),
    cite('dynamo', 'Quorums with N, R and W, vector clocks, and a basket that stays writable.'),
    cite('kubernetesParts', 'etcd as the store behind a Kubernetes cluster.'),
    cite('googleSre', 'What to measure in a service, and white-box and black-box monitoring.'),
  ],
} satisfies Lesson
