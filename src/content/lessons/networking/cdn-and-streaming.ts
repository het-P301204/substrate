import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'cdn-and-streaming',
  intro: {
    what: 'A content delivery network, or CDN, keeps copies of files in many cities and answers each visitor from a near one. Streaming builds on it: a film is cut into pieces of a few seconds, and a player fetches one after the other.',
    why: 'Light needs time, and long lines get full. If a million people in one city watch the same match, it makes no sense to send it a million times across an ocean.',
    problem: 'Copies grow old. Every line has a different speed, and it changes by the minute. A player has to decide every few seconds how good a picture it dares to ask for.',
    where: 'Behind most large websites, all film and music services, software updates, and the pictures in nearly every app.',
    engineer: 'Two skills are in it: saying how long a copy may live, and reading a playlist. Mistakes in the first show old prices or leak private pages. The second tells you why a stream stutters.',
  },
  simple: [
    { type: 'statement', text: 'A bakery in the capital makes the best bread in the country. Should everybody travel there each morning?' },
    'Of course not. Each town has a shop that receives a delivery at night. You walk round the corner. Only if you want something rare does the shop order it for you, and then it puts a second one on the shelf, because somebody else may ask.',
    'The bakery is the **origin**. The shops are the **edge servers** of a CDN. Bread on a shelf has a date after which it must go. A file in the shop has one, too: “good for one hour”, “good for a year”. If the recipe changes, the bakery can call all shops and say: throw it away.',
    'Now the film. Nobody carries two hours of film home at once. It is cut into slices of a few seconds, like a loaf. And each slice is baked in several sizes: small and coarse, medium, large and fine. Your television takes one slice after the other. If the road is free, it asks for the large one. If the road gets slow, it takes the small one, so that there is always something on the plate.',
    'That is why a film starts blurred and turns sharp, and why the picture gets worse before it stops. It is no fault. It is the plan.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Origin', body: 'The server that has the original. It should be asked rarely.' },
      { name: 'Edge server', body: 'A server near the visitors that keeps copies.', term: 'edge-server' },
      { name: 'Hit and miss', body: 'A hit: the copy is there. A miss: it has to be fetched first. The share of hits is the most important number of a CDN.' },
      { name: 'Time to live', body: 'How long a copy may be used without asking again.', term: 'ttl' },
      { name: 'Invalidation', body: 'Telling all edge servers that a copy is no longer valid. Also called purging.' },
      { name: 'Transcoding', body: 'Calculating one video anew in several sizes and qualities.', term: 'transcoding' },
      { name: 'Segment', body: 'A piece of a video, usually two to ten seconds long, as a file of its own.' },
      { name: 'Playlist', body: 'A text file that lists the segments, or the qualities to choose from. Also called a manifest.' },
      { name: 'Adaptive bitrate', body: 'The player picks the quality anew for each segment.' },
      { name: 'Buffer', body: 'The seconds of film that have arrived and have not been shown yet.' },
    ] },
    'Two families of playlists are in use. **HLS** comes from Apple and is described in an open document. **DASH** is an international standard. Both send ordinary files over [[http|HTTP]], so that every web server and every CDN can deliver them without knowing anything about film.',
  ],
  inside: [
    'You press “play”. The service and its numbers are invented, the steps are those of most services.',
    { type: 'walk', title: 'From the button to the picture', diagram: {
      label: 'A television with its buffer, the service that knows the account, a steering part that picks an edge server, the edge itself, and the origin with the transcoded files.',
      nodes: { tv: ['TV app', 0, 0, 'machines'], service: ['Service', 1, 0, 'code'], steer: ['Which copy is near?', 2, 0, 'code'], edge: ['Edge server', 1, 1, 'connection'], origin: ['Origin store', 2, 1, 'logic'], transcode: ['Transcoding', 3, 1, 'code'], buffer: ['Buffer', 0, 1, 'logic'], studio: ['Film from the studio', 3, 0, 'machines'] },
      links: ['tv<>service', 'service<>steer', 'tv<>edge', 'edge<>origin', 'transcode>origin', 'studio>transcode', 'buffer>tv'],
    }, steps: [
      { title: 'Long before', body: 'Weeks ago the film came from the studio. Computers calculated it anew in six qualities and cut each into slices of four seconds.', technical: 'A “ladder” of resolutions and bit rates, for example from 0.4 to 16 Mbit/s, and often several codecs. All slices start with a full picture and are aligned, so that the player can change the quality at every border.', at: ['studio', 'transcode', 'origin'] },
      { title: 'May you watch it?', body: 'The app asks the service. It checks your account, and looks for a server near you that has the film.', technical: 'The answer holds signed addresses that are valid for a short time. Protected films also need a licence with a key, which the device keeps in a protected area.', at: ['tv', 'service', 'steer'] },
      { title: 'The playlist', body: 'The app fetches a list: these qualities exist, and here are their slices.', at: ['tv', 'edge'] },
      { title: 'Small first', body: 'It takes a slice of low quality, so that the picture comes quickly. At the same time it measures how long that took.', technical: 'Four seconds at 1.5 Mbit/s are 750 kB. If they arrive in 0.3 s, the line carries about 20 Mbit/s.', at: ['tv', 'edge', 'buffer'] },
      { title: 'Now better', body: 'The line is good, so the next slices are large. The buffer fills up to perhaps thirty seconds. Then the player pauses, and fetches one slice for each one that it shows.', technical: 'This makes traffic come in bursts. The choice uses the measured throughput, the level of the buffer, or both.', at: ['tv', 'edge', 'buffer'] },
      { title: 'The copy is missing', body: 'Somebody asks for a rare film. The edge server has no copy, fetches it from the origin and keeps one for the next.', technical: 'If a hundred people ask at the same moment, a good edge sends one request to the origin and lets the others wait for its answer.', at: ['edge', 'origin'] },
    ] },
    'The film itself never passes through the service that knows your account. One part decides, another part delivers. That is why a service can fail at the login while running films go on.',
  ],
  deep: [
    ...simply(
      '**How does your request find the near server?** There are three ways, and many services mix them. The [[dns|name server]] can give a different address depending on where the question comes from. Or all edge servers have the **same** address, and the network itself delivers to the nearest. That is [[anycast]]. Or the service writes the name of a certain server into the playlist. “Near” does not always mean kilometres. A server in the next country can be nearer, if the road there is better.',
      '**How long may a copy live?** Ask two questions. Is it the same for everybody? How bad would it be if it were old? A logo is the same for all and changes once in years: keep it for a year. The front page of a newspaper: one minute. Your bank balance: never in a shared copy.',
      'A neat trick helps with files that live long. If the picture changes, give it a **new name**, such as `logo.4f2a.svg`. The old copy may stay where it is, because nobody asks for it any more.',
      '**Why is live television late?** The slices must first be made, then sent, then collected in the buffer. With slices of four seconds and three of them in store, you are easily fifteen seconds behind. Your neighbours with an aerial cheer earlier. Shorter pieces reduce the delay, and leave the player less time to react when the line stumbles.',
    ),
    ...technically(
      '**What the header says.** The origin decides, and the edge obeys, unless its operator has overruled it.',
      { type: 'code', language: 'http', title: 'Four answers, four decisions', code: 'Cache-Control: public, max-age=31536000, immutable\nCache-Control: public, max-age=0, s-maxage=60\nCache-Control: private, no-cache\nCache-Control: no-store', notes: [
        { line: 1, text: 'A file with its version in the name. A year, for everybody, without asking.' },
        { line: 2, text: 'Shared copies for 60 s. The browser has to ask each time.' },
        { line: 3, text: 'Only the browser of this person may keep it, and must ask before each use. Despite its name, “no-cache” does not forbid keeping.' },
        { line: 4, text: 'Keep nothing, anywhere. For what is really private.' },
      ] },
      'The **cache key** decides which requests count as the same. Usually it is the address with its query. If a page depends on the language, the answer has to say so with `Vary`. If a page depends on who is signed in and says nothing, the edge may show one person’s page to the next. This is the worst mistake that can be made with a CDN.',
      '**What a playlist looks like in HLS.** A main list names the qualities, and each of them has a list of its own.',
      { type: 'code', language: 'text', title: 'A main playlist, and one of its media playlists', code: '#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1500000,RESOLUTION=842x480\n480p/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=8000000,RESOLUTION=1920x1080\n1080p/index.m3u8\n\n#EXTM3U\n#EXT-X-TARGETDURATION:4\n#EXTINF:4,\nseg0001.ts\n#EXTINF:4,\nseg0002.ts\n#EXT-X-ENDLIST', notes: [
        { line: 2, text: '`BANDWIDTH` is the peak in bits per second. The player compares it with what it has measured.' },
        { line: 8, text: 'No segment is longer than this, rounded to whole seconds.' },
        { line: 9, text: 'The length of the next segment in seconds.' },
        { line: 13, text: 'The film is complete. In a live stream this line is missing, and the player fetches the list again and again.' },
      ] },
      '**Will it stutter?** For each second of watching, the line brings R divided by b seconds of film. What is above one fills the buffer, what is below empties it.',
      { type: 'formula', tex: 'g = \\frac{R}{b} - 1', inputs: [
        { symbol: 'R', name: 'throughput of the line', unit: 'bit/s', min: 5e5, max: 1e8, value: 6e6, log: true },
        { symbol: 'b', name: 'bit rate of the film', unit: 'bit/s', min: 4e5, max: 2e7, value: 8e6, log: true },
      ], result: { symbol: 'g', name: 'seconds of film gained in each second', unit: 's', of: (v) => v.R / v.b - 1 }, say: (_, g) => (g < 0 ? `The buffer shrinks. With 20 seconds in store the picture stops after about ${Math.round(20 / -g)} s, unless the player changes to a lower quality.` : g < 0.3 ? 'It just works, with nothing to spare for a bad moment.' : 'The buffer fills. The player can try a better quality.') },
      '**Calls are different.** A conversation cannot wait for a buffer of thirty seconds. Telephony and conferences send small packets over [[udp|UDP]] with RTP, and leave out what arrives too late. That is a different trade, described in the lesson on application protocols.',
    ),
  ],
  world: [
    'A worked fault. A museum has put its shop behind a CDN. On the first evening a visitor writes: “I see somebody else’s name and address in my account.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'The account page comes from the program and shows the right data when it is asked directly. The mix-up began with the CDN.' },
      { name: 'What you test', body: '`curl -sI https://shop.example/account` shows two lines: `Cache-Control: public, max-age=600` and `Age: 214`. This copy has been lying in the edge for 214 seconds.' },
      { name: 'What it was', body: 'Somebody had set one rule for all pages. The first visitor’s account was kept for ten minutes and given to others. The page now says `private, no-store`, the copies were purged, and those concerned were informed. Keep only what you have declared safe, and not everything but a few exceptions.' },
    ] },
    { type: 'examples', items: [
      { title: 'A premiere at eight', body: 'The service filled the edge servers during the night before. In the evening the ocean cables hardly notice the premiere.', to: '/how-things-work/scenarios/streaming-video' },
      { title: 'A game update of 80 GB', body: 'Millions of downloads of the same file. Without copies at the providers, every line between networks would be full.', to: '/how-things-work/desktop-pc' },
      { title: 'A budget television', body: 'It can decode only some formats. The app reads what the device can do and takes a suitable ladder.', to: '/how-things-work/case-studies/infinix-32' },
      { title: 'A small site suddenly famous', body: 'A thousand times the usual visitors. If its pages may be kept for one minute, the origin sees one request a minute from each edge, however many people come.', to: '/learn/how-websites-work' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A streaming service: ingest and transcoding, packaging, origin, shield, edges in two cities, and a player with measurement and buffer.',
      nodes: { ingest: ['Camera or studio', 0, 0, 'machines'], trans: ['Transcoder', 1, 0, 'code'], pack: ['Packager', 2, 0, 'code'], origin: ['Origin', 3, 0, 'logic'], shield: ['Middle cache', 3, 1, 'connection'], edgeA: ['Edge, city A', 2, 1, 'connection'], edgeB: ['Edge, city B', 3, 2, 'connection'], player: ['Player', 1, 1, 'machines'], abr: ['Choice of quality', 0, 1, 'code'] },
      links: ['ingest>trans', 'trans>pack', 'pack>origin', 'origin>shield', 'shield>edgeA', 'shield>edgeB', 'edgeA<>player', 'abr<>player'],
    }, components: [
      { id: 'ingest', name: 'Camera or studio', purpose: 'Delivers one picture in the best quality.', how: 'A finished film as a file, or a live signal over a reliable line.', inputs: 'Light and sound', outputs: 'One stream', connects: 'Transcoder', topic: 'smart-tvs' },
      { id: 'trans', name: 'Transcoder', purpose: 'Makes every quality that devices may want.', how: 'It unpacks the picture and packs it again, smaller.', technical: 'The most expensive step. Films are calculated once with much effort, live streams at once with less.', inputs: 'One quality', outputs: 'Several', connects: 'Studio and packager', topic: 'gpu-architecture' },
      { id: 'pack', name: 'Packager', purpose: 'Cuts the streams into segments and writes the playlists.', how: 'It can serve HLS and DASH from the same pieces.', technical: 'Encryption for protected films is added here.', inputs: 'Streams', outputs: 'Small files and lists', connects: 'Transcoder and origin', topic: 'cdn' },
      { id: 'origin', name: 'Origin', purpose: 'Keeps the only complete set.', how: 'Usually an object store.', inputs: 'Files', outputs: 'Files, seldom', connects: 'Middle cache', topic: 'cloud-infrastructure', fails: 'What is already at the edge goes on. Everything rare is gone.' },
      { id: 'shield', name: 'Middle cache', purpose: 'Protects the origin from many edges.', how: 'All edges ask here first, so that the origin is asked once and not from every city.', technical: 'Often called an origin shield or a tiered cache.', inputs: 'Misses of the edges', outputs: 'Copies', connects: 'Origin and edges', topic: 'cdn' },
      { id: 'edgeA', name: 'Edge, city A', purpose: 'Answers the people nearby.', how: 'It keeps what is asked for often, in memory and on fast drives, and drops what nobody wants.', technical: 'It also ends the encryption, so it holds a certificate for the names it serves.', inputs: 'Requests', outputs: 'Segments', connects: 'Homes', topic: 'cdn' },
      { id: 'edgeB', name: 'Edge, city B', purpose: 'The same, elsewhere. It takes over if city A is out of action.', how: 'Visitors are sent here by names, by routes, or by the playlist.', inputs: 'Requests', outputs: 'Segments', connects: 'Homes', topic: 'cdn' },
      { id: 'player', name: 'Player', purpose: 'Turns files into a film without gaps.', how: 'It fetches, decodes, and shows each picture at its time.', inputs: 'Segments', outputs: 'Pictures and sound', connects: 'Edge', common: 'In the app or the browser', topic: 'smart-tvs' },
      { id: 'abr', name: 'Choice of quality', purpose: 'Finds the best picture that will not stop.', how: 'It looks at the last downloads and at the buffer.', technical: 'Each service tunes this itself. Falling quickly and rising slowly looks calmer than jumping.', inputs: 'Times and buffer', outputs: 'The next address', connects: 'Player', topic: 'control-systems' },
    ] },
  ],
  system: [
    'A CDN is a [[cache]] like that beside a processor, only a million times slower and larger. The same questions come up: what to keep, when it is out of date, and what happens when everybody wants the same thing at once.',
    { type: 'mermaid', label: 'State diagram of a video player: starting, playing, filling the buffer, changing quality, and stalled.', caption: 'A good player spends nearly all of its time between the two states in the middle.', code: `stateDiagram-v2
  [*] --> Starting: low quality first
  Starting --> Playing: enough in the buffer
  Playing --> Better: line is fast, buffer full
  Better --> Playing
  Playing --> Lower: line slows down
  Lower --> Playing
  Playing --> Stalled: buffer empty
  Stalled --> Playing: a few seconds in store` },
    'The player itself is a control loop, as in [[pid|control engineering]]: it measures, compares and corrects. Its sensor is the time that a download took.',
    'Large services publish how they work. Netflix, for example, describes that its servers stand at exchange points and inside providers’ networks, and that they are filled at night. How its players choose a quality in detail is its own affair.',
  ],
  security: [
    'A CDN stands in front of the site, sees all traffic in the clear, and speaks in the site’s name. That is a great deal of trust.',
    { type: 'concepts', items: [
      { name: 'It absorbs floods', body: 'An attack that would drown one server is spread over hundreds. Pages that can be kept are answered without the origin.' },
      { name: 'The back door', body: 'If somebody finds the origin’s own address, they can go round the CDN. The origin should accept requests only from the CDN, and prove it with a certificate or a secret header.' },
      { name: 'No private pages in shared copies', body: 'Notice it with a test as two different users. Limit it with short times. Prevent it by keeping nothing unless it is marked as public.' },
      { name: 'Signed addresses', body: 'A link to a paid film carries a signature and an end time. Sharing it helps for minutes only.' },
      { name: 'One company, many sites', body: 'If a large CDN has a bad day, thousands of sites have one too. Decide in advance whether yours can do without it for an hour.' },
    ] },
  ],
  takeaways: [
    'Copies near the visitor beat a faster line, because distance cannot be bought away.',
    'The origin says with Cache-Control how long a copy may live, and who may keep it.',
    'New name for new content: then even a copy for a year is never wrong.',
    'Video travels as small files over HTTP, in several qualities, listed in a playlist.',
    'The player chooses anew for each segment. A worse picture is its way to avoid a stop.',
    'Never keep a personal page in a shared cache.',
  ],
  check: { questions: [
    ask('blur', 'concept', 'Why does a film often start blurred?',
      wrong('The television must warm up', 'Screens are at full quality at once.'),
      right('The player begins with small segments, because it does not know the line yet', 'So the picture comes quickly. After the first downloads it knows what it can afford.'),
      wrong('The edge server stores only bad copies', 'It has all qualities. The player chooses.')),
    ask('ttl', 'choice', 'Which file may be kept for a year?',
      right('`app.9c1e.js`, whose name changes with each version', 'A new version has a new name, so nobody ever needs the old copy to change.'),
      wrong('`index.html`, the front page', 'It refers to the newest files. If it is old, everything is old.'),
      wrong('`/account`, because it is asked for often', 'It is personal and does not belong in a shared copy at all.')),
    ask('buffer', 'scenario', 'The line brings 6 Mbit/s, the film needs 8, and there are 20 seconds in the buffer. What happens if the player changes nothing?',
      wrong('It stops at once', 'The buffer lasts for a while.'),
      wrong('It never stops, because 6 is nearly 8', 'Nearly is not enough. A quarter of a second is missing in each second.'),
      right('It stops after about 80 seconds', 'Each second it gains 0.75 s of film and shows 1 s. The store of 20 s shrinks by 0.25 s a second.')),
    ask('miss', 'choice', 'An edge server receives a request for a film that it does not have. What does it do?',
      wrong('It answers with an error', 'The visitor would be told to go away although the film exists.'),
      right('It fetches it from the origin or a middle cache, passes it on, and keeps a copy', 'The first visitor waits a little longer, the next one does not.'),
      wrong('It tells the player to ask another country', 'That would be possible, but the usual way is to fetch it.')),
    ponder('purge', 'scenario', 'A newspaper publishes a wrong name on its front page and corrects it at once. Readers still see the mistake. What are the possible places of the old copy, and what would you do?', 'There are at least three: the edge servers, perhaps a middle cache behind them, and the browsers of the readers. The first two can be told to throw it away. A browser cannot be reached. It shows its copy until the time is over. That is why pages that may need a correction get a short or no lifetime in the browser and a somewhat longer one at the edge, where it can be recalled. In future: `max-age=0, s-maxage=60` for the page, and long times only for files with a version in the name.'),
    ponder('look', 'practice', 'Run `curl -sI https://example.com/` or look at the headers of a site in the network tab of your browser. Which lines tell you about caches?', '`Cache-Control` and `Expires` say how long a copy may live. `Age` says how many seconds this copy has already been in a shared cache, so if it is there, you did not get it from the origin. `ETag` and `Last-Modified` let a cache ask “has it changed?” and receive a short “no”, status 304. Many CDNs add a line of their own with “hit” or “miss”. Load the page twice, and a miss often turns into a hit.'),
  ] },
  related: [
    { label: 'A film arrives', to: '/visualizations/streaming-journey', why: 'Make the line worse, and watch the buffer.' },
    { label: 'How a streaming video reaches a smart TV', to: '/how-things-work/scenarios/streaming-video', why: 'The whole story, with parts to switch off.' },
    { label: 'How caches work', to: '/learn/how-caches-work', why: 'The same idea beside a processor.' },
    { label: 'How the internet is built', to: '/learn/internet-infrastructure', why: 'Where the copies stand.' },
    { label: 'Send HTTP requests', to: '/lab/internet/http-requests', why: 'Let a cache save you a trip.' },
  ],
  references: [
    cite('httpCaching', 'Rules for shared and private caches, max-age, s-maxage and private.'),
    cite('mdnCaching', 'Versioned names, validation, and what no-cache really means.'),
    cite('hls', 'Playlists, segments and variants of HTTP Live Streaming.'),
    cite('dashIf', 'The industry forum around the DASH standard.'),
    cite('openConnectPdf', 'How one large service places its servers and fills them at quiet hours.'),
    cite('cloudflareAnycast', 'One address in many places, used by a content network.'),
  ],
} satisfies Lesson
