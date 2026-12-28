import { define } from '../types'
import { envelopes, FILES, film, FILM, media, QUALITIES, share, streams, type Line, type Medium, type Moment, type Packed, type Streams } from './carry'
import { EnvelopeScene, FilmScene, MediaScene, StreamScene, type Screen } from './carry-scenes'

const encapsulation = define<Packed>({
  id: 'encapsulation', size: [840, 350], Scene: EnvelopeScene,
  look: 'A message at the top, with everything that is wrapped around it at this moment. The numbers in the corners count bytes. Below you see where it is.',
  together: 'Each layer adds a header for its own work, and treats everything inside as sealed goods. On the other side, the same layer takes that header off again. So a browser never needs to know whether the way was cable or radio.',
  change: ['Follow the message down through the layers, over a router, and up again.', 'Send one byte, and look at how much of the cable is used for wrapping.'],
  limits: 'The headers have their smallest size. Very short frames are filled up to 64 bytes. TCP usually carries 12 bytes more for time stamps. HTTPS would add another envelope between TCP and the data. The hardware addresses are only named here, not written out.',
  parameters: [{ key: 'data', name: 'Bytes of data', type: 'range', value: 100, min: 1, max: 1460, step: 1, show: (v) => `${v}` }],
  model: { kind: 'frames', frames: (p) => envelopes(p.data as number), pace: 2800 },
  readings: (x, p) => [['Size now', `${x.size} bytes`], ['Data', `${p.data} bytes`], ['Data as a share of the cable time', `${Math.round(share(p.data as number) * 100)}%`]],
  legend: [{ tone: 'mint', mark: 'fill', text: 'Data of the program' }, { tone: 'violet', mark: 'fill', text: 'TCP: for the right program' }, { tone: 'cyan', mark: 'fill', text: 'IP: for the right computer' }, { tone: 'amber', mark: 'fill', text: 'Ethernet: for the next stretch' }],
  components: [
    { id: 'data', name: 'Data', purpose: 'What the program wants to say.', how: 'Here it is the beginning of a request for a web page. Layers below never look at it.', security: 'With HTTPS this part is encrypted, and all the headers in front of it stay readable.', term: 'http', topic: 'http-https' },
    { id: 'tcp', name: 'TCP header', purpose: 'Leads to the right program, and keeps the order.', how: 'It has at least 20 bytes: two ports, two numbers, flags, a window and a checksum.', term: 'segment', topic: 'tcp-udp' },
    { id: 'ip', name: 'IP header', purpose: 'Leads to the right computer.', how: 'It has at least 20 bytes in IPv4, and 40 in IPv6. Both addresses stay the same all the way, unless somebody translates them.', term: 'packet', topic: 'ip-addressing', now: (x: Packed) => `Time to live: ${x.ttl}` },
    { id: 'eth', name: 'Ethernet frame', purpose: 'Leads to the next device on this stretch.', how: 'It has 14 bytes in front and 4 behind. The 4 at the end are a check: if they do not fit, the frame is thrown away.', fails: 'A damaged frame disappears without a word. TCP notices the gap later.', term: 'frame', topic: 'ethernet' },
    { id: 'bits', name: 'Bits', purpose: 'All that a cable knows.', how: 'Voltage, light or radio. Before each frame there are 8 bytes to get in step, and after it a pause as long as 12.', topic: 'network-media' },
    { id: 'path', name: 'The way', purpose: 'Two stretches, with a router between them.', how: 'The router opens only the outer envelope. A switch does not even do that. It only reads the address on it.', term: 'router', topic: 'data-across-internet' },
  ],
  steps: [
    { title: 'Down through the layers', text: 'Data, segment, packet, frame. Each one is the last one with something in front of it.', technical: 'This is encapsulation. The protocol data unit of each layer becomes the payload of the one below.', frames: [0, 3] },
    { title: 'Bits', text: 'The cable does not know any of these names.', frames: [4, 4] },
    { title: 'At the router', text: 'The outer envelope comes off, and a new one goes on. The packet inside is the same, except for one number.', technical: 'The time to live drops by one, so the IPv4 header checksum is worked out again. Source and destination IP address do not change.', frames: [5, 7] },
    { title: 'Up again', text: 'Layer by layer, until the program has exactly what was sent.', frames: [8, -1] },
    { title: 'What wrapping costs', text: 'With one byte of data, the wrapping is 83 times as large as the content. With 1,460 bytes, hardly anything is lost.', set: { data: 1 }, frames: [3, 3], offer: ['data'] },
  ],
})

const far = (v: number) => (v < 1000 ? `${Math.round(v)} m` : `${(v / 1000).toFixed(v < 10000 ? 1 : 0)} km`)
const mediaSignals = define<Medium[]>({
  id: 'media-signals', size: [860, 390], Scene: MediaScene, calm: true,
  look: 'The same ten bits, sent in three ways: as voltage on a pair of wires, as light in a thread of glass, and as a radio wave. On the left as they leave, on the right as they arrive.',
  together: 'Every medium weakens the signal, and adds some disturbance. As long as the receiver can tell a one from a zero, nothing is lost at all. That is the strength of digital signals. Beyond a certain length, everything is lost at once.',
  change: ['Make the way longer, and see which one gives up first.', 'Compare the lost decibels: copper loses for each metre what glass loses for more than half a kilometre.'],
  limits: 'Typical values: 0.2 dB for each metre of cable at a high frequency, 0.35 dB for each kilometre of fibre plus 1 dB for plugs, and radio at 5 GHz without a wall. Real signals use more than two levels, so that each step carries several bits. For Ethernet the limit of 100 m is written in the standard, and does not come from this estimate.',
  parameters: [{ key: 'far', name: 'Length of the way', type: 'range', value: 1.7, min: 0, max: 5, step: 0.02, show: (v) => far(10 ** v) }],
  model: { kind: 'still', state: (p) => media(10 ** (p.far as number)) },
  readings: (x) => x.map((m) => [m.id === 'copper' ? 'Copper' : m.id === 'glass' ? 'Fibre' : 'Radio', `${m.loss > 150 ? 'over 150' : m.loss.toFixed(1)} dB lost, reaches about ${far(m.reach)}`]),
  says: (x, p) => { const ok = x.filter((m) => m.ok).map((m) => (m.id === 'copper' ? 'copper' : m.id === 'glass' ? 'fibre' : 'radio')); return `Over ${far(10 ** (p.far as number))}, ${ok.length === 3 ? 'all three can be read' : ok.length ? `only ${ok.join(' and ')} can be read` : 'none of them can be read without an amplifier'}.` },
  legend: [{ tone: 'amber', mark: 'line', text: 'Voltage' }, { tone: 'mint', mark: 'fill', text: 'Light' }, { tone: 'cyan', mark: 'line', text: 'Radio wave' }],
  components: [
    { id: 'bits', name: 'The bits', purpose: 'The same for all three.', how: 'A one and a zero have to become something that a receiver can tell apart.', term: 'bit', topic: 'data-representation' },
    { id: 'copper', name: 'Twisted pair', purpose: 'Joins devices in a building.', how: 'The two wires carry opposite voltages, and the receiver looks at the difference. A disturbance hits both alike, and cancels out.', fails: 'Resistance and the insulation eat up the signal, high frequencies first. That is why faster Ethernet needs better cable.', security: 'Whoever can touch the cable can tap it.', term: 'twisted-pair', topic: 'network-media' },
    { id: 'glass', name: 'Single-mode fibre', purpose: 'Joins cities and continents.', how: 'Light on, light off, billions of times each second. The core is so thin that light has only one way through it.', fails: 'Dirt on a plug and tight bends cost more than kilometres of glass.', security: 'It gives off no radio. Tapping it is possible, and needs access to the fibre.', term: 'single-mode', topic: 'fiber-optics' },
    { id: 'air', name: 'Radio', purpose: 'Joins what moves.', how: 'The wave turns over for a zero, and not for a one. The power spreads in all directions, so most of it is lost in the first metres.', fails: 'Walls, distance, and everybody else on the same frequency.', security: 'Everybody nearby receives it. So it has to be encrypted.', term: 'modulation', topic: 'modulation' },
  ],
  steps: [
    { title: 'Three ways for one bit', text: 'Voltage, light or a wave. What matters is that both sides agree.', lit: ['bits'] },
    { title: 'Copper: a building', text: 'After about a hundred metres it becomes hard to read.', set: { far: 2.1 }, lit: ['copper'] },
    { title: 'Radio: a street', text: 'In the open, a few hundred metres. With walls, much less.', technical: 'Free-space loss grows by 20 dB for every tenfold distance. Cable loss grows with the length itself, in decibels, so it wins at first and loses later.', set: { far: 2.6 }, lit: ['air'], offer: ['far'] },
    { title: 'Glass: a country', text: 'Fibre goes on for tens of kilometres. Under the sea, amplifiers follow each other in the cable.', set: { far: 4.5 }, lit: ['glass'], offer: ['far'] },
  ],
})

const quicAndTcp = define<Streams>({
  id: 'quic-and-tcp', size: [840, 360], Scene: StreamScene,
  look: 'Three files for one web page. Each is cut into four parts, and they arrive mixed on one connection. A solid green box is one that the browser may use.',
  together: 'HTTP/2 mixes the files on one TCP connection. TCP knows nothing about files, only about one long row of bytes, and it hands them over strictly in order. QUIC knows the files as separate streams, so a gap in one of them does not concern the others.',
  change: ['Change the protocol, with the same lost part.', 'Lose an early part, a late one, or none.'],
  limits: 'Parts arrive at a steady pace, and a repeat comes six places later, or right after the last part if fewer are left. In reality, the sender also slows down after a loss, with both protocols. QUIC packets can hold parts of several files, and then a single loss touches more than one.',
  parameters: [{ key: 'proto', name: 'Protocol', type: 'choice', value: 'tcp', options: [['tcp', 'HTTP/2 over TCP'], ['quic', 'HTTP/3 over QUIC']] }, { key: 'lost', name: 'Lost part', type: 'range', value: 5, min: 0, max: 12, step: 1, show: (v) => (v ? `number ${v}` : 'none') }],
  model: { kind: 'frames', frames: (p) => streams(p.proto === 'quic', p.lost as number), pace: 1500 },
  readings: (x) => [['Given to the browser', `${x.given} of 12`], ['Arrived, and waiting', String(x.waiting)], ...FILES.map((f, i): [string, string] => [`File ${f} complete`, x.done[i] !== undefined ? `after ${x.done[i]} places` : 'not yet'])],
  legend: [{ tone: 'mint', mark: 'fill', text: 'Given to the browser' }, { tone: 'amber', mark: 'dash', text: 'Has arrived, and has to wait' }, { tone: 'rose', mark: 'fill', text: 'Lost' }],
  components: [
    { id: 'line', name: 'The connection', purpose: 'Carries all three files at once.', how: 'Opening a connection costs round trips. So browsers prefer one connection with many files to many connections.', term: 'quic', topic: 'quic' },
    ...FILES.map((f, i) => ({ id: `file${f}`, name: `File ${f}`, purpose: ['Perhaps the text of the page.', 'Perhaps a picture.', 'Perhaps a small program.'][i], how: 'The browser can begin to use the first parts before the last ones are there.', term: 'head-of-line', topic: 'http-https' })),
  ],
  steps: [
    { title: 'Well mixed', text: 'All three files make progress side by side.', set: { lost: 0 }, frames: [0, 6] },
    { title: 'TCP waits for everybody', text: 'One part of file B is missing. The parts of A and C are there, and may not be used.', technical: 'Head-of-line blocking at the transport layer. HTTP/2 removed it between requests, and TCP put it back.', frames: [4, 10] },
    { title: 'And then all at once', text: 'The part comes again, and everything that waited is handed over.', frames: [11, -1] },
    { title: 'QUIC waits for one', text: 'The same loss. Only file B is held up.', set: { proto: 'quic' }, frames: [4, -1], offer: ['proto', 'lost'] },
  ],
})

const runs = new Map<string, Moment[]>()
const watched = (line: Line, adapt: boolean) => { const key = `${line} ${adapt}`; if (!runs.has(key)) runs.set(key, film(line, adapt)); return runs.get(key)! }
const streamingJourney = define<Screen>({
  id: 'streaming-journey', size: [840, 370], Scene: FilmScene,
  look: 'A server near you, your line, the store of the player, and the picture. The chart shows how much film is in store, and how fast the line is.',
  together: 'The film exists in several qualities, each cut into pieces of four seconds. After every piece the player looks at how long it took, and chooses the quality of the next one. The store bridges the time until the choice has an effect.',
  change: ['Choose a line that collapses after 40 seconds.', 'Forbid the player to choose, and watch the same film again.'],
  limits: 'The qualities, their bit rates and the rule are simple examples. Real players look at many pieces and at the size of the screen, and each service has its own rule. The lines are invented too.',
  parameters: [{ key: 'line', name: 'The line', type: 'choice', value: 'dip', options: [['steady', 'Good all the time'], ['dip', 'Collapses for 40 seconds'], ['weak', 'Weak all the time']] }, { key: 'adapt', name: 'The player may change the quality', type: 'switch', value: true }],
  model: { kind: 'clock', state: (p, t) => { const all = watched(p.line as Line, p.adapt as boolean), i = Math.min(all.length - 1, Math.max(0, Math.round(t * 10))); return { now: all[i], past: all.slice(0, i + 1), end: FILM } }, length: FILM, rate: 4, step: 4, show: (t) => `${Math.round(t)} s` },
  readings: ({ now }) => [['Picture', now.playing ? `${QUALITIES[now.quality].name}, ${QUALITIES[now.quality].mbit} Mbit/s` : 'stopped'], ['In store', `${now.buffer.toFixed(0)} s`], ['Stopped so far', `${now.stalls.toFixed(0)} s`], ['Pieces fetched', String(now.pieces)]],
  says: ({ now }) => (now.playing ? `The film plays in ${QUALITIES[now.quality].name}, with ${now.buffer.toFixed(0)} seconds in store.` : now.t < 5 ? 'The first piece is on its way.' : 'The store is empty. The film stands still.'),
  legend: [{ tone: 'amber', mark: 'line', text: 'Film in store' }, { tone: 'cyan', mark: 'dash', text: 'Speed of the line' }, { tone: 'mint', mark: 'dot', text: 'The film plays' }],
  components: [
    { id: 'edge', name: 'Server nearby', purpose: 'Has every piece in every quality.', how: 'It belongs to a content network, and often stands at your own provider. The original is far away, and is hardly ever asked.', term: 'edge-server', topic: 'cdn' },
    { id: 'line', name: 'Your line', purpose: 'Decides how good the picture can be.', how: 'Its speed changes all the time: other people at home, neighbours on the Wi-Fi, a full network in the evening.', term: 'throughput', topic: 'network-performance' },
    { id: 'buffer', name: 'The store', purpose: 'Bridges bad moments.', how: 'The player fetches ahead, up to some limit. More would be wasted if you stop watching.', fails: 'For live sport it must be short, so short breaks are noticed there sooner.', topic: 'cdn' },
    { id: 'player', name: 'The player', purpose: 'Shows the film, and chooses the quality.', how: 'It takes a quality that needs clearly less than the line has just delivered. With little in store it is more careful.', topic: 'smart-tvs' },
    { id: 'chart', name: 'The course of time', purpose: 'Shows store and line together.', how: 'The store falls only when the line brings less film than you watch.', topic: 'network-performance' },
  ],
  steps: [
    { title: 'A careful beginning', text: 'The player knows nothing about the line yet, so it starts with the smallest quality. That is why films often begin blurred.', time: 0, lit: ['player'] },
    { title: 'Up to the best', text: 'The first pieces came quickly. The next ones may be larger.', time: 8, lit: ['buffer'] },
    { title: 'The line collapses', text: 'The store shrinks. The player breaks off the piece that would come too late, and asks for a small one.', technical: 'Adaptive bitrate streaming, as with HLS and DASH. A list names all pieces in all qualities, and the player does the rest with ordinary HTTP requests.', time: 38, lit: ['line', 'buffer'] },
    { title: 'Without a choice', text: 'The same line, and always the same quality. The film stops.', set: { adapt: false }, time: 40, lit: ['player'], offer: ['adapt', 'line'] },
  ],
})

export const carried = [encapsulation, mediaSignals, quicAndTcp, streamingJourney]
