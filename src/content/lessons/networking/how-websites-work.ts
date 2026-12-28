import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-websites-work',
  intro: {
    what: 'A website is a chain of programs on several machines. One takes your request, one shares the work, one builds the page, one keeps the data. Your browser then puts the pieces together and draws them.',
    why: 'A single computer could do all of it, and for a small site it does. The chain exists because sites have to survive many visitors, broken machines and hostile strangers.',
    problem: 'You see one address and one page. When it is slow or broken, the cause may lie in any of ten places. Without a picture of the chain, you can only reload and hope.',
    where: 'Behind every shop, newspaper, map and online form, and behind most apps on a phone, which talk to the same kind of servers.',
    engineer: 'The words in this lesson, such as proxy, balancer, gateway and origin, appear in every design discussion and every report of an outage. Each stands for one simple job.',
  },
  simple: [
    { type: 'statement', text: 'Think of a large restaurant. You talk to one waiter, and behind the door ten people work for you.' },
    'At the entrance stands somebody who welcomes guests and sends each to a free table. That is the **load balancer**. The waiter takes your order, brings bread and water at once because they are always ready, and passes the rest on. That is the **web server**. In the kitchen a cook prepares exactly what you ordered. That is the **application**. The ingredients come from the store room, where everything has its place and nothing may get lost. That is the **database**.',
    'If a cook falls ill, the others take over, and you do not notice. If the store room is locked, the waiter can still bring bread, but no meal. And if the door is stuck, the best kitchen is of no use.',
    'A good restaurant also lets no guest walk into the store room. In the same way, the database of a website never talks to strangers. Only the application may ask it.',
    'Your [[http|browser]] has its own share of the work. It does not receive a finished picture. It receives a description, with a list of further parts to fetch, and builds the page from them on your screen.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Browser', body: 'Fetches the description of a page and its parts, and draws them.' },
      { name: 'Web server', body: 'A program that accepts connections, reads requests and sends files. nginx, Apache and Caddy are well-known ones.' },
      { name: 'Forward proxy', body: 'Stands on the side of the visitors and makes requests in their name, for example in a school.' },
      { name: 'Reverse proxy', body: 'Stands on the side of the site, takes all requests, and passes them to the servers behind it.', term: 'reverse-proxy' },
      { name: 'Load balancer', body: 'A reverse proxy whose main job is to share the requests among several equal servers.', term: 'load-balancer' },
      { name: 'Application server', body: 'Runs the program that builds an answer for this visitor and this moment.' },
      { name: 'Database', body: 'Keeps orders, accounts and texts, so that they survive a restart.' },
      { name: 'API', body: 'An agreement on how one program may ask another. A page made for programs instead of eyes.' },
    ] },
    'A box in this list is a **role**, and not always a machine. On a small site one computer plays all of them. On a large one, each role is played by dozens.',
    { type: 'table', id: 'web-servers' },
  ],
  inside: [
    'You open the page of a product at `shop.example`. The names and the times are invented, but of a usual size.',
    { type: 'walk', title: 'One click, all the way and back', diagram: {
      label: 'Browser, name server and content network in front; load balancer and two application servers in the middle; cache, database and file store at the back.',
      nodes: { browser: ['Browser', 0, 0, 'machines'], dns: ['Name server', 1, 0, 'connection'], cdn: ['Content network', 0, 1, 'connection'], lb: ['Load balancer', 1, 1, 'connection'], app1: ['Application 1', 2, 0, 'code'], app2: ['Application 2', 2, 1, 'code'], cache: ['Cache in memory', 3, 0, 'logic'], db: ['Database', 3, 1, 'logic'] },
      links: ['browser<>dns', 'browser<>cdn', 'cdn<>lb', 'lb<>app1', 'lb<>app2', 'app1<>cache', 'app2<>db', 'app1<>db'],
    }, steps: [
      { title: 'A name becomes an address', body: 'The browser asks for the address of `shop.example`. It gets the address of a [[edge-server|server near you]] that belongs to a content network. (20 ms)', technical: 'Often the name points to another name of the content network, which answers according to where the question comes from. Many networks use [[anycast]] instead.', at: ['browser', 'dns'] },
      { title: 'A secure connection', body: 'Browser and nearby server greet each other and agree on keys. Because the server is near, this is quick. (2 trips of 10 ms)', technical: 'TCP and TLS 1.3, or both in one with [[quic|QUIC]]. The certificate is held here, at the edge.', at: ['browser', 'cdn'] },
      { title: 'Is there a copy?', body: 'Pictures and fonts lie here already. The page itself is different for each visitor, so the request goes on to the site. (60 ms there and back)', technical: 'The content network keeps open connections to the origin, so this step needs no new handshake. What may be kept is said by the header `Cache-Control`.', at: ['cdn', 'lb'] },
      { title: 'Who is free?', body: 'The load balancer picks one of the application servers that said a moment ago that they are well.', technical: 'Round robin, or the server with the fewest open requests. Health checks take a server out after some failures, and let it back in later.', at: ['lb', 'app1', 'app2'] },
      { title: 'The program works', body: 'It checks who you are, asks the cache for the product, and the database for the number in stock. Then it writes the page. (30 ms)', technical: 'A session cookie leads to your account. The cache in memory answers in under a millisecond, a query in the database in a few, if there is an index for it.', at: ['app1', 'cache', 'db'] },
      { title: 'Back, and drawn', body: 'The description of the page arrives. The browser reads it, finds twelve further parts, fetches them from nearby, and draws.', technical: 'HTML becomes a tree of elements, CSS the rules for its look. Together they give the layout and then the pixels. Scripts can hold this up if they are loaded in the wrong place.', at: ['cdn', 'browser'] },
    ] },
    'Add it up: 20 ms for the name, 20 ms for the connection, 10 ms to the edge and back, 60 ms to the site, 30 ms of work. After about 140 ms the first bytes arrive. More than half of that is distance, and none of it is your bandwidth.',
  ],
  deep: [
    ...simply(
      'How does the balancer know that a server is ill? It asks. Every few seconds it requests a small test page from each. If the answer fails to come a few times in a row, that server gets no more visitors. When it answers again, it is let back in. Between the failure and the discovery a few people see an error, and that is why a good balancer simply tries again elsewhere.',
      'There is a catch. If your shopping basket were stored in the memory of server 1, it would be gone as soon as you landed on server 2. So the application servers keep nothing of their own. Whatever has to last goes into the database or a shared cache. Then any server can answer any request, and one more can be added on a busy day.',
      'Programs ask each other in the same way as browsers do. A weather app does not want a page with colours. It sends a request to an address such as `/v1/weather/pune` and gets back a few lines of plain data. That is an **API**. The most common style is called **REST**: every thing has an address, and the usual methods of the web say what to do with it. In **GraphQL** there is a single address, and the question itself lists exactly which pieces of data are wanted.',
    ),
    ...technically(
      '**Layer 4 or layer 7.** A balancer at layer 4 sees addresses and ports and passes on whole connections. It is fast and works for any protocol. One at layer 7 ends the connection, decrypts it, and reads the request. It can send `/api` to one group and `/pictures` to another, add headers, and repeat a failed request. It also has to hold the certificate.',
      '**How many servers?** A useful estimate comes from Little’s law: the number of requests in progress is the arrival rate times the time that each one takes.',
      { type: 'formula', tex: 'n = \\left\\lceil \\frac{\\lambda\\,t}{c\\,u} \\right\\rceil', inputs: [
        { symbol: 'λ', name: 'requests each second', unit: '', min: 10, max: 20000, value: 2000, log: true },
        { symbol: 't', name: 'time for one request', unit: 's', min: 0.005, max: 2, value: 0.05, log: true },
        { symbol: 'c', name: 'requests one server handles at once', unit: '', min: 1, max: 200, value: 32, step: 1 },
        { symbol: 'u', name: 'how full a server may be', unit: '', min: 0.3, max: 0.9, value: 0.6, step: 0.05 },
      ], result: { symbol: 'n', name: 'servers needed', unit: '', of: (v) => Math.ceil((v['λ'] * v.t) / (v.c * v.u)) }, say: (v, n) => `${Math.round(v['λ'] * v.t)} requests are in progress at any moment. ${n === 1 ? 'One server is enough, and a second is needed all the same, for the day when the first one fails.' : `Plan ${n + 1}, so that one may fail. If the database becomes slow and each request takes twice as long, the need doubles as well.`}` },
      'The configuration of a reverse proxy is short. This one shares requests among three servers and tells them who asked:',
      { type: 'code', language: 'nginx', title: 'A reverse proxy that balances, in nginx', code: 'upstream shop {\n    least_conn;\n    server 10.0.2.11:8080 max_fails=2 fail_timeout=10s;\n    server 10.0.2.12:8080 max_fails=2 fail_timeout=10s;\n    server 10.0.2.13:8080 backup;\n}\nserver {\n    listen 443 ssl;\n    server_name shop.example;\n    location / {\n        proxy_pass http://shop;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n    }\n}', notes: [
        { line: 2, text: 'The next request goes to the server with the fewest open ones. Without this line they take turns.' },
        { line: 3, text: 'After two failures within ten seconds the server is left out for ten seconds. nginx learns it from real requests. Active test requests are a feature of its paid version, and other balancers have them too.' },
        { line: 5, text: 'Used only when the others are gone.' },
        { line: 8, text: 'The two lines that name the certificate and its key are left out here. nginx does not start without them.' },
        { line: 13, text: 'Without this, every visitor would seem to come from the proxy. The program behind must believe this header only from the proxy, because anybody can write one.' },
      ] },
      '**REST** uses the semantics of HTTP. `GET /orders/17` reads, `DELETE /orders/17` removes, and both can be repeated without a further effect. Answers can be cached because each thing has its address. **GraphQL** describes a schema with types. A client asks for `user(id: 4) { name }` and gets that shape back, no more. It saves trips when a screen needs many small pieces. In return, ordinary HTTP caches help less, and the server must limit how deep and expensive a question may be.',
      'An **API gateway** is a reverse proxy for programs. It checks keys and permissions, limits how often each client may ask, and sends each path to the right service.',
    ),
  ],
  world: [
    'A worked fault from another shop. Its balancer lets three equal servers take turns, and does not try again elsewhere. Visitors report an error about every third time. Reloading helps.',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Every third time is a pattern. Something takes turns, and one of three is ill. The name, the certificate and the line are the same for all requests, so they are fine.' },
      { name: 'What you test', body: 'The log of the balancer shows status 502 only for `10.0.4.23`. Asked directly from inside, `curl -i http://10.0.4.23:8080/` answers that the connection is refused.' },
      { name: 'What it was', body: 'The program on this server had not started again after an update. The health check only tested whether the machine answered a ping. It did. Now the check asks for a page that needs the program and the database.' },
    ] },
    { type: 'examples', items: [
      { title: 'A page with yesterday’s price', body: 'The database is right, but a copy in the content network is old. Somebody set it to be kept for a day. Prices need seconds, pictures can stay for a year.', to: '/learn/cdn-and-streaming' },
      { title: 'Everything is slow at noon', body: 'The application servers are bored, and the database is not. One query without an index reads the whole table each time. More servers in front would make it worse.', to: '/learn/performance-engineering' },
      { title: 'A site on a Raspberry Pi', body: 'One small computer with Caddy or nginx, one program and a file as the database. It plays every role by itself, and serves a family without trouble.', to: '/how-things-work/single-board-computer' },
      { title: 'An app on a phone', body: 'There is no page at all. The app draws its own screen and asks an API for the data. Behind it stands the same chain.', to: '/how-things-work/smartphone' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The roles behind a web address, from the content network over firewall, proxy and application to the database and its copy.',
      nodes: { edge: ['Content network', 0, 0, 'connection'], waf: ['Web firewall', 1, 0, 'logic'], proxy: ['Reverse proxy', 2, 0, 'connection'], gateway: ['API gateway', 3, 0, 'connection'], app: ['Application', 2, 1, 'code'], service: ['Other services', 3, 1, 'code'], cache: ['Cache', 1, 1, 'logic'], db: ['Database', 2, 2, 'logic'], copy: ['Second database', 3, 2, 'logic'] },
      links: ['edge>waf', 'waf>proxy', 'proxy>gateway', 'proxy>app', 'gateway>service', 'app<>cache', 'app<>db', 'db>copy: copies'],
    }, components: [
      { id: 'edge', name: 'Content network', purpose: 'Answers what it can from nearby.', how: 'It keeps copies of files in many cities, and passes on the rest.', inputs: 'All requests', outputs: 'Copies, or a request to the site', connects: 'Visitors and the site', topic: 'cdn' },
      { id: 'waf', name: 'Web firewall', purpose: 'Refuses requests that look like known attacks.', how: 'It compares paths, headers and forms with a set of rules.', technical: 'A web application firewall helps against common patterns and buys time after a flaw becomes known. It does not repair the program behind it.', inputs: 'Requests', outputs: 'Requests, minus some', connects: 'In front of the proxy, or part of it', topic: 'firewalls' },
      { id: 'proxy', name: 'Reverse proxy', purpose: 'One address for many servers.', how: 'It ends the encryption, reads the request and picks a server.', technical: 'It also collects slow uploads, so that a visitor with a bad line does not occupy an application process.', inputs: 'Encrypted requests', outputs: 'Requests to healthy servers', connects: 'Outside and inside', common: 'nginx, Apache, Caddy, or a service of the cloud', topic: 'web-infrastructure', fails: 'If there is only one, everything behind it is unreachable. Large sites run two or more.' },
      { id: 'gateway', name: 'API gateway', purpose: 'The door for programs.', how: 'It checks keys, counts requests and knows which service answers which path.', inputs: 'Requests of apps and partners', outputs: 'Requests to services', connects: 'Proxy and services', topic: 'web-infrastructure' },
      { id: 'app', name: 'Application', purpose: 'Decides what you get to see.', how: 'It runs the rules of the business: who may, how much, what next.', technical: 'Kept without a memory of its own, so that any copy can answer any request.', inputs: 'A request and data', outputs: 'A page or data', connects: 'Proxy, cache and database', topic: 'servers' },
      { id: 'service', name: 'Other services', purpose: 'Do one job each: payment, mail, search.', how: 'They are asked over the network, like small sites of their own.', technical: 'Every such call needs a time limit. Without one, a slow service blocks all who wait for it.', inputs: 'Requests', outputs: 'Answers', connects: 'Gateway and application', topic: 'distributed-systems' },
      { id: 'cache', name: 'Cache', purpose: 'Remembers what was just asked.', how: 'It keeps answers in memory for seconds or minutes.', inputs: 'Results that took effort', outputs: 'The same, at once', connects: 'Application', topic: 'cache-memory', fails: 'If it is emptied on a busy day, all questions hit the database at the same moment.' },
      { id: 'db', name: 'Database', purpose: 'Keeps what must not be lost.', how: 'It writes every change to a log first, and only then says “done”.', technical: 'Usually the hardest part to double, because two copies must agree on every change.', inputs: 'Queries', outputs: 'Rows', connects: 'Application only', topic: 'distributed-systems' },
      { id: 'copy', name: 'Second database', purpose: 'Takes over if the first one fails.', how: 'It receives every change a moment later.', inputs: 'A stream of changes', outputs: 'The same data', connects: 'First database', topic: 'high-availability' },
    ] },
  ],
  system: [
    'Every arrow in these drawings is an ordinary network connection, with an address, a [[port]] and a possible failure. The proxy finds its servers by private IP addresses, the application reaches the database over [[tcp|TCP]], and [[firewall|firewalls]] between the groups say who may talk to whom.',
    { type: 'mermaid', label: 'A decision chart that leads from an error seen in the browser to the part of the chain that is most likely at fault.', caption: 'The error itself says a good deal about where to look.', code: `flowchart TB
  A["The page does not open"] --> B{"What does the browser say?"}
  B -->|name not found| C["DNS"]
  B -->|no answer, times out| D["Line, firewall, or proxy is down"]
  B -->|certificate warning| E["Certificate at the front"]
  B -->|404| F["Wrong address, or the site changed"]
  B -->|500| G["The program itself has failed"]
  B -->|502 or 504| H["The proxy is well, the server behind it is not"]
  B -->|503| I["Overloaded, or closed on purpose"]` },
    'The operating system underneath matters too. Each connection is a [[socket]] with memory, and each program runs as a process. On many sites the application runs in [[container|containers]], so that a new copy can start within seconds.',
  ],
  security: [
    'What faces the internet should do as little as possible. The further back something stands, the fewer may reach it.',
    { type: 'concepts', items: [
      { name: 'Zones', body: 'Only the proxy has a public address. The application accepts requests only from the proxy, and the database only from the application.' },
      { name: 'Never trust input', body: 'Everything that comes from a visitor may be made up, including headers and hidden fields. The application checks it, and hands values to the database separately from the command.' },
      { name: 'Say little', body: 'An error page for visitors needs no version numbers and no lines of code. Those belong in the log.' },
      { name: 'Limit the rate', body: 'A few requests a second are a person. Thousands are not. A limit at the front protects everything behind it.' },
      { name: 'Update the front first', body: 'It is reached by everybody, so a known flaw there is found within hours or days.' },
    ] },
    ...technically('A reverse proxy at layer 7 and a content network end the encryption. A forward proxy usually passes it through, unless the devices were set up to trust its certificate. Whoever ends it can read the traffic. That is a decision, and it belongs in the description of the system. From there to the application the traffic should be encrypted again, unless both run on the same machine.'),
  ],
  takeaways: [
    'A web address leads to a chain: name, content network, proxy, application, cache, database.',
    'Each box is a role. A small site has them all on one machine.',
    'A reverse proxy stands for the servers, a forward proxy for the visitors.',
    'Application servers keep nothing of their own, so that any of them can answer and any may fail.',
    'Most of the waiting time is distance and round trips, not bandwidth.',
    'The number of the error says which part to look at: 500 is the program, 502 and 504 are what stands behind the proxy.',
  ],
  check: { questions: [
    ask('role', 'choice', 'What does a reverse proxy do?',
      wrong('It hides the visitor from the website', 'That would be a forward proxy, on the visitor’s side.'),
      right('It takes the requests for a site and passes them on to the servers behind it', 'Visitors see one address. How many servers there are, and which one answers, is decided behind it.'),
      wrong('It stores the data of the site', 'That is the database.')),
    ask('basket', 'scenario', 'A shop gets a second application server. Since then, baskets are sometimes empty and then full again. Why?',
      right('The basket is stored in the memory of one server', 'Each request may reach the other one, which knows nothing of it. The basket belongs in a shared store.'),
      wrong('The database is too slow', 'A slow database would make pages late and not empty them now and then.'),
      wrong('The browser deletes its cookies', 'Then the basket would not come back.')),
    ask('502', 'choice', 'The browser shows “502 Bad Gateway”. What is certain?',
      wrong('The visitor’s line is broken', 'Then no answer would have arrived at all.'),
      wrong('The page does not exist', 'That would be 404, and it would come from the site itself.'),
      right('The front of the site works, and something behind it gave no proper answer', 'A proxy or gateway wrote this message, so the way to it is fine.')),
    ask('rest', 'concept', 'What is the main difference between REST and GraphQL?',
      wrong('REST works only in browsers', 'Both are used by programs of any kind.'),
      right('REST gives every thing an address, GraphQL has one address and a language for questions', 'So REST answers are easier to cache, and GraphQL can fetch many small pieces in one trip.'),
      wrong('GraphQL is encrypted and REST is not', 'Encryption is the task of TLS, below both.')),
    ponder('health', 'scenario', 'A health check asks each server for `/health`, and the program always answers “ok” to it, whatever happens. What can go wrong, and what would be better?', 'The check then only proves that the program runs. If its connection to the database is broken, it still says “ok”, receives its full share of visitors, and gives each of them an error. A better check does a little real work, such as a tiny query. But it should not depend on everything either: if all servers report ill because one side service is down, the balancer has nobody left. Good practice is to test what this server cannot work without, and nothing more.'),
    ponder('watch', 'practice', 'Open the developer tools of your browser (often with the key `F12`), choose the network tab and reload a page. How many requests do you see, how many different names, and what took longest?', 'A single page often makes dozens of requests to several names: the site itself, its content network, fonts, perhaps measurement services. The first line is the page. Its waiting time shows distance and the work of the server. The files after it come from nearby or from the cache of the browser, which the list marks. The longest bar is usually either the first answer or one large picture.'),
  ] },
  related: [
    { label: 'Behind a web address', to: '/visualizations/website-request', why: 'Follow the request, with the time of each step.' },
    { label: 'Balance the load', to: '/lab/internet/load-balancing', why: 'Break a server and see who notices.' },
    { label: 'HTTP and the web', to: '/learn/http-and-the-web', why: 'The language that all the parts speak.' },
    { label: 'What happens when you open a website', to: '/how-things-work/scenarios/open-a-website', why: 'The same story, with parts to switch off.' },
    { label: 'Containers', to: '/learn/containers', why: 'How the copies of an application are packed and started.' },
  ],
  references: [
    cite('nginx', 'How a web server maps requests to files and to other servers.'),
    cite('nginxLb', 'Ways to share requests, and passive health checks.'),
    cite('nginxProxy', 'Passing headers to the servers behind a reverse proxy.'),
    cite('mdnRendering', 'How a browser turns a page into pixels.'),
    cite('awsElb', 'A balancer that stops sending requests to unhealthy servers and resumes later.'),
    cite('graphql', 'The language, its schema and its types.'),
  ],
} satisfies Lesson
