import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { common } from '../device-components'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'smart-tv',
  tour: tour('You press play on a film',
    ['Data arrives in pieces', 'The TV requests a few seconds of video at a time and keeps a small reserve in memory.', ['radio', 'cpu']],
    ['It is decompressed', 'A dedicated decoder rebuilds full frames from data that describes mostly what changed.', ['cpu']],
    ['Each frame is prepared', 'Colour, scaling and motion are adjusted to suit this particular panel.', ['cpu', 'display']],
    ['Light comes out', 'The panel updates row by row, quickly enough that you see continuous movement.', ['display']]),
  overview: {
    what: 'A large display with a computer inside, so that films arrive over the internet without another box.',
    problem: 'Broadcast TV decides what is on and when. Films on discs have to be bought or fetched. Every extra box needs a cable, a socket and a remote.',
    why: 'Two developments met around 2010. Home connections became fast enough for video, and phone chips made a small computer cheap enough to put into every television.',
    where: 'In living rooms, hotel rooms, waiting rooms and meeting rooms. In shops, much the same machine shows advertising.',
    evolution: evolution(
      ['1930s', 'Regular broadcasts begin. A beam of electrons draws the picture on the inside of a glass tube.'],
      ['1960s', 'Colour spreads.'],
      ['2000s', 'Flat LCD and plasma panels replace the tube, and broadcasts become digital.'],
      ['Around 2010', 'Televisions get apps and a network connection.'],
      ['From the mid 2010s', '4K and high dynamic range. OLED panels become affordable.'],
      ['Today', 'The panel gets most of the attention, and advertising in the menus has become part of the business.']),
  },
  outside: [
    view('Front', [
      spot('Panel', 160, 140, 'Glass layers only a few millimetres thick in all. An LCD needs a light behind it. OLED makes its own.'),
      spot('Infrared receiver', 160, 214, 'A dark window in the lower edge. It has to see the remote, so a soundbar in front of it can block it.'),
      spot('Speakers', 92, 214, 'They face down or to the back, because the frame has no room for them. That is why voices can sound dull.'),
      spot('Feet', 96, 236, 'Or a wall mount. The panel bends easily, so carry it upright.'),
    ]),
    view('Back', [
      spot('HDMI inputs', 232, 171, 'Picture and sound from other boxes. One of them, marked ARC or eARC, can also send sound out to a soundbar.'),
      spot('Network socket', 205, 202, 'More reliable than Wi-Fi for a device that never moves.'),
      spot('Wall mount points', 138, 184, 'Four threaded holes at standard distances.'),
      spot('Mains input', 90, 201, 'The power board sits behind it. It can stay charged after you pull the plug, so leave the cover closed.'),
      spot('Ventilation', 110, 130, 'Warm air rises out of these slots. Dust and a tight shelf shorten the life of the backlight.'),
    ], 'smart-tv-back'),
  ],
  hardware: {
    intro: [
      ...simply('Behind the large glass sits a computer about as strong as a modest phone. Its hardest task is a relay race that never stops: fetch a little video, unpack it, polish it, show it, and have the next picture ready before you notice.'),
      ...technically('A television is a real-time media pipeline. At 60 frames a second it has under 17 milliseconds for each frame, all the way from decoder to panel. Fixed-function hardware does this work. The general-purpose CPU only directs it, and runs the menus and apps.'),
      'This describes smart TVs in general.',
    ],
    diagram: {
      label: 'The architecture of a smart TV, from network and remote control to the panel.',
      nodes: {
        streaming: ['Streaming protocols', 0, 0, 'connection'], apps: ['Applications', 1, 0, 'code'], remote: ['Remote control', 2, 0, 'machines'], firmware: ['Firmware', 3, 0, 'code'],
        wifi: ['Wi-Fi module', 0, 1, 'connection'], os: ['Operating system', 1, 1, 'code'], bluetooth: ['Bluetooth', 2, 1, 'connection'], hdmi: ['HDMI inputs', 3, 1, 'connection'],
        ram: ['RAM', 0, 2, 'logic'], soc: ['System on a chip', 1, 2, 'logic'], storage: ['Internal storage', 2, 2, 'logic'], supply: ['Power supply', 3, 2, 'matter'],
        audio: ['Sound', 0, 3, 'machines'], tcon: ['Display controller', 1, 3, 'logic'], panel: ['Display panel', 2, 3, 'machines'], backlight: ['Backlight', 3, 3, 'matter'],
      },
      links: ['streaming<>apps', 'streaming<>wifi', 'apps<>os', 'remote>bluetooth', 'firmware>os', 'wifi>soc', 'os<>soc', 'bluetooth>soc', 'hdmi>soc', 'ram<>soc', 'storage<>soc', 'soc>audio', 'soc>tcon', 'tcon>panel', 'backlight>panel', 'supply>backlight'],
    },
    components: [
      { id: 'soc', name: 'System on a chip', what: 'The computer of the TV on one chip.', purpose: 'Does the thinking and the video work.', how: 'A processor for the menus, plus special circuits that unpack video far more efficiently than any program could.', technical: 'Four Arm cores, a small GPU, multi-format decoders, a picture processing pipeline and secure video paths.', inputs: 'Compressed video, and commands', outputs: 'Finished pictures', connects: 'Memory, network, panel', common: 'A TV-specific chip that must last ten years', fails: 'No picture and no menus, although the standby light may still come on.', topic: 'system-on-chip' },
      { id: 'ram', name: 'RAM', what: 'Working memory for apps and for pictures.', purpose: 'Holds pictures in progress and the video held in reserve.', how: 'To rebuild a picture, the decoder needs several earlier and later ones close at hand.', technical: 'One uncompressed 4K frame is about 12 MB, and a decoder may refer to several. The bandwidth matters as much as the size.', inputs: 'Video and apps', outputs: 'The same, on demand', connects: 'The main chip', common: '1 to 4 GB, less in budget sets', fails: 'Freezes, stutters and restarts. An app that crashes again and again is more often short of memory than broken.', topic: 'ram-rom' },
      { id: 'storage', name: 'Internal storage', what: 'Flash memory for the system and apps.', purpose: 'Keeps the system and apps.', how: 'Flash memory, like a phone’s but smaller. When it is nearly full, apps begin to misbehave.', technical: 'Usually eMMC, simpler and slower than the storage in a phone.', inputs: 'Apps and updates', outputs: 'Programs to run', connects: 'The main chip', common: '8 to 32 GB', fails: 'Updates and apps no longer install. A worn chip leaves the TV stuck at its logo.', topic: 'storage-systems' },
      { id: 'panel', name: 'Display panel', what: 'The glass sheet with millions of coloured points.', purpose: 'Turns numbers into light.', how: 'More than eight million points, each made of a red, a green and a blue part.', technical: 'LCD panels filter a backlight, often with hundreds of zones that dim separately. OLED pixels emit their own light and can be fully dark. The timing controller refreshes one row after another.', inputs: 'Pixel values', outputs: 'Light', connects: 'Main chip, through a timing controller', common: '3,840 × 2,160 points, 50 to 144 Hz', fails: 'Lines, dark patches or cracks. It is by far the most expensive part, so a repair rarely pays.', topic: 'smart-tvs' },
      { id: 'wifi', name: 'Wi-Fi module', what: 'A small radio module near the edge.', purpose: 'Brings the film in without a cable.', how: 'The antenna hides behind the plastic edge, because the metal back would block it.', technical: 'A steady 25 Mbit/s matters more than a high peak. A cable is still the more reliable choice for a TV that never moves.', inputs: 'Radio signals', outputs: 'Packets', connects: 'The main chip', common: 'Wi-Fi 5 or 6, with two antennas', fails: 'Streaming stops. A network cable gets around it.', topic: 'wifi-communication' },
      { id: 'bluetooth', name: 'Bluetooth', what: 'A short-range radio, on the same module as Wi-Fi.', purpose: 'Talks to the remote, headphones and game controllers.', how: 'Works through a cushion, unlike an infrared remote that must be pointed at the TV.', technical: 'Sound over Bluetooth arrives late, so the TV delays the picture to match.', inputs: 'Button presses, or sound', outputs: 'Commands, or sound', connects: 'Main chip', common: 'On the same chip as Wi-Fi', fails: 'Voice remote and headphones stop. A simple infrared remote still works.', topic: 'bluetooth-communication' },
      { id: 'os', name: 'Operating system', what: 'The software that runs menus and apps.', purpose: 'Runs the menus and apps.', how: 'Much like a phone’s, adapted for a remote control and a sofa three metres away.', technical: 'Usually a Linux kernel with the maker’s own layer. Media is handled by a pipeline that apps can start but not look into.', inputs: 'Requests from apps', outputs: 'Pictures, sound, network access', connects: 'Apps and hardware', common: 'Google TV, Tizen, webOS, Fire TV', fails: 'It becomes slow or hangs. Taking the plug out for a minute, or a reset, often helps.', topic: 'linux-internals' },
      { id: 'apps', name: 'Applications', what: 'Programs from the streaming services.', purpose: 'Find you something to watch.', how: 'They show the catalogue, sign you in and choose the quality. The hard work of playing is done by the hardware.', technical: 'Many are web applications in a built-in browser. As the maker stops updating that browser, apps stop working, sometimes years before the panel wears out.', inputs: 'Your choices', outputs: 'Requests for video', connects: 'The system and online services', common: 'From an app store', fails: 'One service stops working while the others go on. An update usually cures it.', topic: 'app-to-hardware' },
      { id: 'firmware', name: 'Firmware', what: 'The software closest to the hardware.', purpose: 'Starts the TV and controls the panel.', how: 'Includes the settings for this exact type of screen. The wrong version could show a scrambled picture.', technical: 'A signed boot chain, plus calibration data. In standby, a small controller listens for the remote while the rest is off.', inputs: 'Updates over the network', outputs: 'A working television', connects: 'All chips', common: 'Updated automatically at night', fails: 'The TV does not start after a failed update. Some can be rescued with a USB stick.', topic: 'ota-updates' },
      { id: 'streaming', name: 'Streaming protocols', what: 'The rules for delivering video in small pieces.', purpose: 'Agree on how video is cut up and delivered.', how: 'Film is stored as short pieces in several qualities. The TV asks for them one by one, like ordinary web pages.', technical: 'HTTP Live Streaming (HLS) and MPEG-DASH. Because segments are plain files over HTTPS, ordinary caches near you can serve them.', inputs: 'A list of pieces', outputs: 'A continuous stream', connects: 'Apps, network and decoder', common: 'Pieces of 2 to 10 seconds', fails: 'The picture turns blurry, or a circle spins. The cause is nearly always the network.', topic: 'http-https' },
      { id: 'remote', name: 'Remote control', what: 'A small battery-powered sender.', purpose: 'Carries your wishes across the room.', how: 'The classic kind blinks an invisible light in a pattern that stands for each button. Newer ones use radio.', technical: 'Infrared remotes pulse a carrier of around 38 kHz, so the receiver can ignore sunlight and lamps. Voice remotes use Bluetooth, since sound needs far more data.', inputs: 'A press, or your voice', outputs: 'A coded signal', connects: 'An infrared receiver or Bluetooth', common: 'Often both, with infrared for power', fails: 'Try new batteries first. A phone camera often shows whether the invisible light still blinks.', topic: 'device-to-device' },
      { id: 'tcon', name: 'Display controller', what: 'A narrow board at the edge of the panel, called the timing controller.', purpose: 'Tells every row and column when to change.', how: 'It takes finished pictures and deals them out: one row is opened, thousands of columns get their voltages, and then comes the next row.', technical: 'It drives gate and source drivers bonded to the glass. For LCDs it alternates the polarity to avoid ageing the crystals, and overshoots briefly to make slow pixels turn faster.', inputs: 'Finished pictures from the main chip', outputs: 'Precise voltages for rows and columns', connects: 'Main chip, by a flat cable, and the panel', fails: 'A picture with stripes, false colours or half of the screen missing, while the sound is fine. This board can often be replaced.', topic: 'clock-signals' },
      { id: 'backlight', name: 'Backlight', what: 'Strips or sheets of small white or blue lights behind an LCD panel.', purpose: 'Gives the light that the panel then filters.', how: 'The panel makes no light. Its pixels are tiny shutters in front of this lamp. If the lamp can be dimmed in zones, dark parts of the picture become really dark.', technical: 'LEDs in series, driven with a constant current and dimmed by [[pwm]] or by current. Full-array local dimming uses hundreds to thousands of zones. OLED needs none of this.', inputs: 'Current from the power board', outputs: 'Even light', connects: 'Power supply, and the main chip for dimming', fails: 'Sound without a picture. Shine a torch at the screen: if you can faintly see the picture, the backlight is dead and the panel is fine.', topic: 'pwm' },
      { id: 'hdmi', name: 'HDMI inputs', what: 'Sockets for other boxes, with a receiver behind them.', purpose: 'Bring in pictures from consoles, players and computers.', how: 'The TV first describes itself: size, colours, speeds. The other device then sends uncompressed pictures and sound that fit.', technical: 'The description (EDID) is read over a slow side channel, and copy protection is negotiated next. A separate single wire carries CEC, by which one remote can control several devices, and switch the TV on when a console starts.', inputs: 'Pictures and sound', outputs: 'The same to the main chip, and commands to other devices', connects: 'Other boxes and the main chip', fails: '“No signal”. Try another cable and another socket. Static or a surge through a long cable can kill one input and leave the others alone.', topic: 'smart-tvs' },
      common.speaker({ id: 'audio', name: 'Sound', what: 'Two or more small speakers, with an amplifier.', purpose: 'Lets you hear the film.', how: 'The sound is unpacked separately from the picture, and delayed so that lips and voices match. An amplifier then drives the speakers.', technical: 'Decoding of compressed multichannel sound, equalising and limiting in a signal processor, then a class-D amplifier of 10 to 20 W for each channel. Over ARC, the undecoded stream can go to a soundbar.', inputs: 'Compressed sound', outputs: 'Moving air, or a stream for a soundbar', connects: 'Main chip, speakers, HDMI', common: '20 to 40 W in all', fails: 'Silence, or a buzz. Check first whether the sound is being sent to headphones or a soundbar.', topic: 'adc-dac' }),
      common.mains({ connects: 'Mains, main board and backlight', common: '50 to 150 W for a medium-sized TV', fails: 'The TV is dead, clicks on and off, or takes many tries to start. Aged capacitors are a common cause. Leave repairs to a professional, because it holds a dangerous charge.' }),
    ],
    tradeoffs: [{ type: 'examples', items: [
    { title: 'Picture or price of the chip', body: 'Most of the money goes into the panel. The computer is modest, and it is usually the first part to feel old.' },
    { title: 'Ready or frugal', body: 'A TV that wakes instantly has been drawing power all night. Standby settings let you choose.' },
    { title: 'Smooth or natural', body: 'Inventing extra pictures in between makes sport smoother, and makes films look like a studio recording. That is a setting too.' },
  ] }],
  },
  electronics: {
    text: [
      ...simply('Most of the power goes into light. The computer needs about as much as a phone charger delivers. The panel needs ten times more, and that is why the picture settings change the electricity bill and the apps do not.'),
      ...technically('The power board first corrects the current drawn from the mains, then makes a standby supply of a few volts that never goes off, and main supplies that the standby controller switches on.', 'The panel is an analog device. Each column driver turns a digital value into one of about a thousand voltages, and a [[transistor]] at each pixel stores it on a small capacitor until the next frame. OLED adds a second transistor that works as a current source, because an OLED’s brightness follows current and not voltage.'),
      { type: 'formula', tex: 'R = w \\times h \\times f \\times b', inputs: [
        { symbol: 'w', name: 'Points across', unit: 'px', min: 1280, max: 7680, value: 3840, step: 640 }, { symbol: 'h', name: 'Points down', unit: 'px', min: 720, max: 4320, value: 2160, step: 360 }, { symbol: 'f', name: 'Pictures per second', unit: 'Hz', min: 24, max: 144, value: 60, step: 1 }, { symbol: 'b', name: 'Bits for each point', unit: 'bit', min: 24, max: 36, value: 30, step: 6 },
      ], result: { symbol: 'R', name: 'Uncompressed picture data', unit: 'bit/s', of: ({ w, h, f, b }) => w * h * f * b }, say: (_, R) => `At 25 Mbit/s, a stream would have to squeeze this ${Math.round(R / 25e6).toLocaleString('en')} times. That is what the video decoder undoes.` },
    ],
    supplies: supplies(['Mains input', '100 to 240 V AC', 'Power board'], ['Standby', '3.3 to 5 V, always on', 'Small controller, infrared receiver'], ['Main board', '12 V, then 5, 3.3 and about 1 V', 'Main chip, memory, radios'], ['Backlight', 'Tens to a few hundred volts, constant current', 'Strings of LEDs'], ['Panel', 'From about -10 to +30 V', 'Row and column drivers']),
    buses: buses(['HDMI', 'Other boxes and main chip', 'Uncompressed pictures and sound'], ['V-by-One or similar', 'Main chip and display controller', 'Finished pictures'], ['DDR', 'Main chip and RAM', 'Many pictures at once'], ['eMMC', 'Main chip and storage', 'System and apps'], ['USB or SDIO', 'Main chip and Wi-Fi', 'Packets'], ['I2S', 'Main chip and amplifier', 'Sound']),
  },
  computing: {
    text: [
      ...simply('Unpacking a film with an ordinary processor would keep it fully busy and warm. The TV has a circuit that can do only this one thing, and does it for a fraction of a watt. The processor is free for menus.'),
      ...technically('The video path is a chain of fixed-function blocks: demultiplexer, decryption in a trusted environment, entropy decoder, motion compensation, deblocking, then scaling, frame interpolation, tone mapping and dithering. Frames pass between them through buffers in RAM that the CPU cannot read when content is protected.', 'The CPU has four modest cores, and the GPU mostly draws the menu, often at a lower resolution than the video beneath it.'),
    ],
    units: units(['CPU cores', 'Apps, menus, network'], ['GPU', 'The interface on top of the picture'], ['Video decoder', 'H.264, HEVC, VP9, AV1 in hardware'], ['Picture processor', 'Scaling, motion, colour for this panel'], ['Trusted environment', 'Keys for protected films'], ['Standby controller', 'Waits for the remote, for well under a watt']),
  },
  software: {
    layers: layers(
      ['Streaming apps', 'Catalogue, account, choice of quality.', 'code'],
      ['Home screen and system services', 'Menus, search, updates, advertising.', 'code'],
      ['Media framework', 'Connects network, decoder and screen into a pipeline, and keeps sound and picture together.', 'code'],
      ['Operating system', 'Google TV, Tizen, webOS and others, nearly all on a Linux kernel.', 'code'],
      ['Drivers and picture settings', 'The maker’s own work, tuned to each panel.', 'logic'],
      ['Bootloader and standby firmware', 'Start the system, and wait for the power button.', 'logic'],
      ['Hardware', 'Main chip, panel, power.', 'matter']),
    boot: boot(
      ['Standby', 'Only a small controller is awake.'],
      ['Power on', 'The remote is recognised, and the main supplies start.'],
      ['Verified start', 'The bootloader checks the system.'],
      ['Picture first', 'The panel gets its timing data, and a logo hides the wait.'],
      ['System and apps', 'Home screen and services. Many TVs avoid all this by only sleeping.']),
    press: press('You press OK on the remote',
      ['Remote', 'Sends a code by infrared or Bluetooth.'], ['Receiver', 'Decodes the pattern and passes on a number.'], ['System', 'Knows which item is highlighted, and tells the app.'], ['App', 'Requests the film’s description from its servers.'], ['Media framework', 'Builds a pipeline and waits for a few seconds of video.'], ['Panel', 'Shows the first picture, usually one to three seconds after you pressed.']),
    background: 'In standby many TVs keep a network connection, so that a phone can wake them, and update themselves at night. While you watch, many also recognise what is on the screen, unless you switch that off.',
    updates: 'Downloaded in the background and installed in standby. How long they continue depends on the maker, and is rarely printed on the box.',
  },
  links: [
    via('Wi-Fi', 'home', 'Streams, apps, casting from a phone', { term: 'wifi', topic: 'wifi-communication' }),
    via('Ethernet', 'home', 'The same, without radio', { term: 'ethernet', topic: 'ethernet' }),
    via('HDMI', 'nearby', 'Pictures and sound from other boxes', { topic: 'smart-tvs' }),
    via('HDMI-CEC', 'nearby', 'Commands between devices, on one wire of the HDMI cable', { technical: 'A slow shared bus. “Active source” makes the TV switch its input by itself.', topic: 'smart-tvs' }),
    via('Bluetooth', 'nearby', 'Remote, headphones, game controllers', { term: 'bluetooth-le', topic: 'bluetooth' }),
    via('Infrared', 'nearby', 'Button codes from a simple remote', { technical: 'Bursts on a carrier near 38 kHz.', topic: 'device-to-device' }),
    via('Aerial, cable or satellite', 'world', 'Broadcast channels, in one direction only', { topic: 'radio-communication' }),
  ],
  exchange: exchange('Starting a film', ['TV', 'Streaming service', 'Nearby video server'],
    [0, 1, 'This account wants film 81, on this kind of screen', 'HTTPS, with device capabilities'],
    [1, 0, 'Allowed. Here is the list of pieces, and where to get them', 'A manifest with several bit rates, and server addresses'],
    [0, 1, 'I need the key', 'A licence request from the protected part of the chip'],
    [1, 0, 'Here it is, locked for your device'],
    [0, 2, 'Piece 1, in medium quality', 'An ordinary HTTPS request'],
    [2, 0, 'Four seconds of video'],
    [0, 0, 'That was quick. Try better quality'],
    [0, 2, 'Piece 2, in high quality'],
    [2, 0, 'Four seconds of video, sharper']),
  cloud: {
    text: [
      ...simply('The TV is a window. Catalogue, account, viewing history and films all live elsewhere. Unplug the network, and it becomes a good monitor again.'),
      ...technically('The control side (sign-in, catalogue, licences) runs in a few cloud regions. The video itself comes from a content delivery network, with caches near you or inside your provider’s network. That separation is why a film may go on playing while the menu cannot load.'),
    ],
    local: ['Broadcast channels', 'Anything on HDMI', 'Films from a USB stick', 'Picture and sound settings', 'Bluetooth headphones'],
    online: ['Streaming apps', 'Voice search, on most models', 'Recommendations and advertising', 'App and system updates'],
  },
  security: {
    features: [
      guards.privacy({ name: 'It watches back', risk: 'Many TVs recognise what is on the screen, even from HDMI, and report it for advertising.', defence: 'Look for “content recognition” or “viewing data” in the settings, and switch it off.' }),
      guards.updates({ name: 'Forgotten updates', risk: 'A TV may hang on the wall for longer than it receives fixes.', defence: 'When updates end, a separate streaming stick keeps the apps current, and you can take the TV itself offline.' }),
      guards.separate({ name: 'On your network', risk: 'It sits beside your laptop on the same network.', defence: 'A guest network keeps them apart.' }),
      { name: 'Microphones', topic: 'iot-security', risk: 'A TV or remote with a microphone could listen at the wrong moment.', defence: 'Voice remotes should listen only while you hold the button. A switch, or a light that shows when it is listening, is a good sign.' },
      guards.secureBoot(),
      { name: 'Protected films', topic: 'encryption-hardware', risk: 'Films would be copied straight from memory.', defence: 'Keys and pictures stay in a protected part of the chip. This protects the studios and not you, but it uses the same technology that guards your phone’s keys.' },
    ],
  },
  system: {
    diagram: {
      label: 'From the remote control to the picture: TV, home network, streaming service and video servers.',
      nodes: {
        remote: ['Remote control', 0, 0, 'machines'], os: ['TV system', 1, 0, 'code'], app: ['Streaming app', 2, 0, 'code'], router: ['Router', 3, 0, 'connection'],
        speakers: ['Speakers', 0, 1, 'machines'], decoder: ['Decoder', 1, 1, 'logic'], buffer: ['Buffer in RAM', 2, 1, 'logic'], net: ['Internet', 3, 1, 'connection'],
        panel: ['Panel', 0, 2, 'machines'], picture: ['Picture processor', 1, 2, 'logic'], cdn: ['Nearby video server', 2, 2, 'connection'], service: ['Streaming service', 3, 2, 'connection'],
      },
      links: ['remote>os', 'os<>app', 'app<>router', 'router<>net', 'net<>service', 'net<>cdn', 'service>cdn', 'app>buffer', 'buffer>decoder', 'decoder>speakers', 'decoder>picture', 'picture>panel'],
      frames: [{ name: 'In your living room', from: [0, 0], to: [2, 1] }],
    },
    flows: [
      flow('play', 'You open an app and play a film', steps(
        ['One press', 'The remote sends a code. The system starts the app, or brings it back from memory.', ['remote', 'os', 'app']],
        ['Who are you?', 'The app signs in with a stored token and asks what it may show.', ['app', 'router', 'net', 'service'], 'DNS, TLS, then API requests over HTTPS.'],
        ['Where is the film?', 'The service answers with a list of pieces and the address of a server near you.', ['service', 'net', 'router', 'app'], 'Server choice depends on network location, load and which files a cache already holds.'],
        ['Pieces arrive', 'A few seconds at a time, they fill the reserve.', ['cdn', 'net', 'router', 'app', 'buffer']],
        ['Unlocked and unpacked', 'The decoder rebuilds complete pictures and sound.', ['buffer', 'decoder'], 'Most frames are stored as differences from earlier or later ones. A full one comes every few seconds, so that you can jump to it.'],
        ['Light and sound', 'Pictures are fitted to this panel. Sound is held back a little, so that both arrive together.', ['decoder', 'picture', 'panel', 'speakers']])),
      flow('slow', 'The network slows down', steps(
        ['Somebody starts a download', 'Pieces of the film arrive more slowly.', ['cdn', 'net', 'router']],
        ['The reserve shrinks', 'You notice nothing yet, since the TV plays from its buffer.', ['buffer', 'decoder', 'picture', 'panel']],
        ['The app reacts', 'It asks for the next piece in a smaller version.', ['app', 'router', 'net', 'cdn'], 'Adaptive bit rate logic: throughput of the last pieces, weighed against seconds in the buffer.'],
        ['Softer, but not stopped', 'The picture loses some detail for a while. When the network recovers, it climbs back.', ['cdn', 'net', 'router', 'app', 'buffer', 'decoder', 'picture', 'panel']])),
      flow('parts', 'A film, part by part', [
      { title: 'A button', body: 'The remote sends a tiny message. The TV wakes the app that is on the screen.', at: ['remote', 'bluetooth', 'soc', 'os', 'apps'] },
      { title: 'A list, not a film', body: 'The app does not receive a film. It gets a list of thousands of short pieces, each in several qualities.', technical: 'A manifest (an HLS playlist or a DASH description) lists segments of a few seconds at different bit rates.', at: ['apps', 'streaming', 'wifi'] },
      { title: 'Fetch ahead', body: 'It fetches the first pieces and keeps some in reserve. If the network slows down, the next piece is requested in a lower quality, and the film does not stop.', technical: 'Adaptive bitrate logic weighs measured throughput against the level of the buffer.', at: ['streaming', 'wifi', 'soc', 'ram'] },
      { title: 'Unlock and unpack', body: 'The pieces are scrambled to prevent copying. A protected part of the chip unlocks them, and a decoder rebuilds full pictures from descriptions of what changed.', technical: 'Digital rights management keys stay in a trusted environment. Hardware decoders handle HEVC or AV1. An uncompressed 4K stream would need around 12 Gbit/s, and arrives here at about 15 to 25 Mbit/s.', at: ['soc', 'ram'] },
      { title: 'Light', body: 'Each picture is adjusted to suit this panel and sent out, row by row, sixty times a second.', technical: 'Scaling, motion handling, tone mapping and local dimming happen before the timing controller drives the rows and columns.', at: ['soc', 'panel'] },
      ], 'hardware'),
    ],
  },
  specs: { processor: 'TV system on a chip: 4 modest cores and video decoders', memory: '1 to 4 GB', storage: '8 to 32 GB of flash', power: 'Mains', energy: '50 to 150 W on, under 0.5 W to a few watts in standby', system: 'Google TV, Tizen, webOS and others', links: 'Wi-Fi, Ethernet, HDMI, Bluetooth, aerial', offline: 'Broadcast, HDMI and USB', updates: 'For a few years, often fewer than the panel lasts' },
  learn: {
    first: ['smart-tvs', 'networking-fundamentals', 'data-representation'], further: ['cdn', 'http-https', 'system-on-chip', 'gpu-architecture'], security: ['iot-security', 'ota-updates'],
    see: [see('Packet journey', '/lab/packet', 'See how a piece of a film is wrapped for its journey.'), see('Understanding binary', '/learn/understanding-binary', 'How numbers become colours.'), see('How Wi-Fi works', '/learn/how-wifi-works', 'Why a film plays on when the connection stutters.'), see('Send HTTP requests', '/lab/internet/http-requests', 'A film is fetched with requests just like these.'), see('A film arrives', '/visualizations/streaming-journey', 'Watch pieces of a film arrive.'), see('CDNs and streaming', '/learn/cdn-and-streaming', 'Why the film comes from a machine near you.')],
    terms: ['soc', 'decibel', 'pwm', 'http', 'tls', 'transistor', 'latency', 'flash'],
  },
  references: [cite('hls', 'Cutting video into segments, and changing quality on the way.'), cite('oled', 'The difference between OLED and backlit panels.'), cite('nistIot', 'What makers of connected devices are advised to do.'), cite('cec', 'Commands on one wire of the HDMI cable.'), cite('hevc', 'About half the data of the previous standard, at the same quality.'), cite('av1', 'How a modern video format saves data.'), cite('widevine', 'Decryption inside a protected part of the chip.'), cite('openConnect', 'Video servers placed inside providers’ networks.')],
} satisfies DeviceProfile
