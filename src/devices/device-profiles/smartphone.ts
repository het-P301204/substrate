import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'smartphone',
  tour: tour('You tap an icon',
    ['The glass notices', 'A grid under the glass senses the change in its electric field and reports a position.', ['display']],
    ['The system responds', 'The operating system decides which app owns that spot and gives it time on the processor.', ['soc']],
    ['The network joins in', 'If the app needs something, the radio sends a request and waits for the reply.', ['radio']],
    ['Pixels change', 'The graphics hardware draws the next frame and the display shows it.', ['soc', 'display']]),
  overview: {
    what: 'A pocket computer that is always connected. It also happens to make phone calls.',
    problem: 'People carried a phone, a camera, a music player, a map and a diary. Each had its own screen, battery and charger.',
    why: 'Three things came together: touchscreens that feel several fingers, chips that hold a whole computer, and mobile networks fast enough for data. Once apps could be added later, one object could replace dozens.',
    where: 'In most pockets on Earth. For many people it is the only computer they own.',
    evolution: evolution(
      ['1973', 'The first call from a handheld mobile phone. Early models weigh about a kilogram.'],
      ['1990s', 'Digital networks bring text messages, and phones shrink. A few combine a phone with a diary.'],
      ['2007 to 2008', 'Phones with one large touchscreen and an app store set the shape that is still used today.'],
      ['2010s', 'Faster networks, better cameras and fingerprint readers. The camera industry shrinks as phones take over.'],
      ['Today', 'Changes have become smaller. Most of the work goes into cameras, special circuits for machine learning, and longer support.']),
  },
  outside: [
    view('Front', [
      spot('Screen', 160, 175, 'Glass on top, then the touch grid, then the light-emitting layer. All of it is glued together, so there is no air gap to scatter light.'),
      spot('Earpiece and front camera', 160, 54, 'A slot for the speaker, a camera and light sensors. On some phones, a dot projector or a fingerprint reader hides under the glass.'),
      spot('Power button', 215, 110, 'It does not cut the power. It asks the system to wake, sleep or show a menu.'),
      spot('Volume buttons', 105, 110, 'Together with the power button they start recovery functions, because they work before the touchscreen does.'),
    ]),
    view('Back', [
      spot('Cameras', 142, 76, 'Several lenses with fixed views: wide, normal, sometimes telephoto. The phone switches between them as you zoom.'),
      spot('Charging coil', 160, 180, 'Behind the glass back, a flat coil takes in energy from a pad. Metal would block it, which is one reason why backs are made of glass or plastic.'),
      spot('Antenna lines', 105, 122, 'Thin plastic gaps divide the metal frame into pieces. Each piece is an antenna.'),
      spot('Charging port', 160, 280, 'USB-C in most phones: power, data and sometimes a picture. The openings beside it are for the speaker and a microphone.'),
    ], 'smartphone-back'),
  ],
  hardware: {
    intro: [
      ...simply('A phone is a computer, a camera, a radio station and a battery, squeezed into something you can lose down the side of a sofa. No part works alone. The main chip is in the middle, and nearly everything else either feeds it information or carries out its orders.'),
      ...technically('Architecturally a phone is a system on a chip surrounded by memory, radios, sensors and power management. Almost every design decision follows from two limits: a battery of around 15 to 20 watt-hours, and a case that can shed only a few watts of heat without a fan.'),
      'This describes phones in general. Real models combine and arrange the parts differently.',
    ],
    diagram: {
      label: 'The architecture of a smartphone, with the system on a chip in the centre.',
      nodes: {
        cameras: ['Cameras', 0, 0, 'machines'], nfc: ['NFC controller', 1, 0, 'connection'], os: ['Operating system', 2, 0, 'code'], sensors: ['Sensors', 3, 0, 'matter'],
        isp: ['Image signal processor', 0, 1, 'logic'], security: ['Security hardware', 1, 1, 'connection'], cpu: ['CPU', 2, 1, 'logic'], flash: ['Flash storage', 3, 1, 'logic'],
        display: ['Display controller', 0, 2, 'machines'], soc: ['System on a chip', 1, 2, 'logic'], ram: ['RAM', 2, 2, 'logic'], gpu: ['GPU', 3, 2, 'logic'],
        modem: ['Cellular modem', 0, 3, 'connection'], touch: ['Touch controller', 1, 3, 'machines'], audio: ['Sound', 2, 3, 'machines'], wireless: ['Wi-Fi and Bluetooth', 3, 3, 'connection'],
        gnss: ['Satellite receiver', 0, 4, 'connection'], firmware: ['Firmware', 1, 4, 'code'], pmic: ['Power management', 2, 4, 'matter'], battery: ['Battery', 3, 4, 'matter'],
      },
      links: ['cameras>isp', 'nfc<>security', 'os<>cpu', 'sensors>cpu', 'isp>soc', 'security<>soc', 'cpu<>soc', 'flash<>soc', 'soc>display', 'soc<>ram', 'gpu<>ram', 'modem<>soc', 'touch>soc', 'soc<>audio', 'wireless<>soc', 'gnss>modem', 'firmware>touch', 'firmware>modem', 'pmic>audio', 'battery<>pmic'],
    },
    components: [
      { id: 'soc', name: 'System on a chip', what: 'Many processors and controllers on one piece of silicon, no larger than a fingernail.', purpose: 'Most of the computer, on one piece of silicon.', how: 'It holds the CPU, the graphics, the camera and video circuits, and often the modem. Being so close together, they can exchange data quickly and with little energy.', technical: 'Blocks are joined by an on-chip network with a shared path to memory. Unused blocks have their power cut completely. Heat limits how many can run at full speed at once.', inputs: 'Data from everywhere, and power', outputs: 'Pictures, sound, messages, decisions', connects: 'Everything', common: 'Arm-based designs with 10 to 20 billion transistors', fails: 'The phone is dead. Data can rarely be saved, because the storage is encrypted with a secret inside this chip.', topic: 'system-on-chip' },
      { id: 'cpu', name: 'CPU', what: 'The general-purpose cores inside the main chip.', purpose: 'Runs the system and the apps.', how: 'A few strong cores handle sudden work, such as opening an app. Several small ones handle quiet tasks for a fraction of the energy.', technical: 'Heterogeneous clusters share one instruction set, and the scheduler moves threads between them according to load and temperature.', inputs: 'Instructions and data from RAM', outputs: 'Results, and orders for other parts', connects: 'RAM, GPU, security hardware', common: 'Six to ten Arm cores', fails: 'It cannot fail on its own, as it is part of the main chip. When it gets too hot, it slows down and the phone feels sluggish.', topic: 'cpu-architecture' },
      { id: 'gpu', name: 'GPU', what: 'Hundreds of small arithmetic units, working in step.', purpose: 'Draws what you see.', how: 'Works out the colour of millions of pixels at once, up to 120 times a second.', technical: 'Mobile GPUs use tile-based rendering: they draw the screen in small squares held in on-chip memory, which saves energy-hungry traffic to RAM.', inputs: 'Descriptions of shapes and images', outputs: 'Finished frames in memory', connects: 'RAM and the display controller', common: 'Integrated in the main chip', fails: 'Wrong colours, blocks or a black screen, usually together with crashes.', topic: 'gpu-architecture' },
      { id: 'ram', name: 'RAM', what: 'Several gigabytes of fast memory, stacked on the main chip.', purpose: 'Holds the apps you are using.', how: 'Fast working memory. When it fills up, the system closes the apps you have not looked at for longest.', technical: 'LPDDR memory is stacked on or beside the main chip. Short wires and low voltages cut the energy for each bit.', inputs: 'Apps and data from storage', outputs: 'The same, quickly', connects: 'The main chip', common: '6 to 16 GB of LPDDR5', fails: 'Random restarts, or no start at all.', topic: 'ram-rom' },
      { id: 'flash', name: 'Flash storage', what: 'The chip that keeps the system, your apps and your photos.', purpose: 'Keeps everything when the power is off.', how: 'Traps tiny amounts of charge in cells that hold it for years.', technical: 'Universal Flash Storage (UFS) combines NAND flash with a controller that spreads writes evenly, corrects errors and replaces worn blocks.', inputs: 'Files and apps', outputs: 'Files and apps', connects: 'The main chip, through its own controller', common: '128 GB to 1 TB', fails: 'Apps crash and files vanish. In the end the phone starts only as far as a recovery screen. A backup is the only cure.', topic: 'storage-systems' },
      { id: 'battery', name: 'Battery', what: 'A flat lithium-ion pouch that fills about half of the case.', purpose: 'Stores the energy for the day.', how: 'Lithium ions move from one side to the other as it empties, and back as it charges. Each round wears it a little.', technical: 'A lithium-ion cell of about 3.6 to 3.85 V nominal, charged to 4.2 V or slightly more. Capacity falls to around 80% after some hundreds of full cycles. Heat and staying full speed that up.', inputs: 'Charging current', outputs: 'Current at 3 to 4.4 V', connects: 'Power management', common: '4,000 to 5,500 mAh', fails: 'Short days, sudden shutdowns in the cold, and a phone that slows itself to avoid them. If it swells, stop using it at once.', topic: 'power-energy' },
      { id: 'pmic', name: 'Power management chip', what: 'A chip with dozens of voltage converters.', purpose: 'Gives each part exactly the voltage it needs.', how: 'The battery’s voltage changes as it empties. This chip turns it into many steady ones and switches off whatever is not in use.', technical: 'Dozens of switching and linear regulators, plus charging control, a fuel gauge and the start-up sequence. The main chip asks for lower voltages when it slows down.', inputs: 'Battery and charger', outputs: 'Twenty or more supplies', connects: 'Battery and every chip', common: 'One or two dedicated chips', fails: 'No charging, or no reaction to the power button, although the battery is full.', topic: 'power-regulation' },
      { id: 'display', name: 'Display controller', what: 'The circuit that feeds the screen, and the screen itself.', purpose: 'Sends the picture to the screen.', how: 'Reads the finished frame from memory and feeds it to the panel, row by row.', technical: 'It blends layers in hardware, so the GPU can rest when only one changes. On organic LED (OLED) panels each pixel gives its own light, and a black pixel is simply off. Variable refresh goes from 120 down to 1 Hz.', inputs: 'Frames from memory', outputs: 'Pixel data', connects: 'Main chip and panel', common: 'OLED panels, or LCD with a backlight', fails: 'Lines, blotches or darkness. The phone behind it often still rings.', topic: 'gpu-architecture' },
      { id: 'touch', name: 'Touch controller', what: 'A chip that watches a grid of invisible wires.', purpose: 'Feels your finger.', how: 'A fine grid under the glass holds a little charge. Your finger draws some of it aside, and the chip works out where.', technical: 'Mutual capacitance is measured at each crossing, so several fingers can be told apart. Filtering rejects water, palms and noise from the charger.', inputs: 'Changes in capacitance', outputs: 'Positions', connects: 'Main chip', common: 'Often combined with the display driver', fails: 'Dead spots, or taps that nobody made.', topic: 'capacitors-inductors' },
      { id: 'cameras', name: 'Cameras', what: 'Small lenses, each with its own light sensor.', purpose: 'Turn light into numbers.', how: 'A lens focuses the scene on a sensor. Each pixel collects light and reports how much. Coloured filters let it tell red, green and blue apart.', technical: 'Back-illuminated CMOS sensors with small pixels, often read in groups of four in low light. Lens and sensor may move to cancel shake.', inputs: 'Light', outputs: 'Raw images', connects: 'The image processor in the main chip', common: 'Two to four on the back, one on the front', fails: 'A black picture or an error in the camera app. The other cameras still work.', topic: 'sensor-integration' },
      { id: 'sensors', name: 'Sensors', what: 'A handful of chips, each smaller than a grain of rice.', purpose: 'Notice movement, light and place.', how: 'Tiny devices sense tilt, turning, direction, brightness and whether the phone is at your ear.', technical: 'A low-power sensor hub collects them while the main CPU sleeps. Combining accelerometer, gyroscope and magnetometer gives a stable orientation.', inputs: 'The world', outputs: 'Streams of numbers', connects: 'A small always-on core', common: 'Accelerometer, gyroscope, magnetometer, light, proximity, pressure', fails: 'The screen no longer turns, or the compass points the wrong way. Little else changes.', topic: 'sensor-integration' },
      { id: 'modem', name: 'Cellular modem', what: 'A radio computer that speaks to the mobile network.', purpose: 'Reaches the mobile network.', how: 'Turns data into radio signals for a mast that may be kilometres away, and hands over to the next one as you move.', technical: 'A processor of its own, running its own real-time software, with front ends for dozens of bands. The SIM, a tiny secure computer, proves who the subscriber is.', inputs: 'Packets', outputs: 'Radio signals', connects: 'Main chip, antennas and SIM', common: '4G and 5G, separate or built in', fails: '“No service”. Wi-Fi and everything on the phone still work.', topic: 'cellular-networks' },
      { id: 'wireless', name: 'Wi-Fi and Bluetooth', what: 'One chip with two short-range radios.', purpose: 'Reach things nearby.', how: 'Wi-Fi moves a lot of data to a router. Bluetooth sips energy to stay in touch with a watch or earbuds.', technical: 'Usually one combined chip. Both use the 2.4 GHz band, so they take turns under shared control.', inputs: 'Packets and audio', outputs: 'Radio signals', connects: 'Main chip and shared antennas', common: 'Wi-Fi 6 or 7, Bluetooth 5 or later', fails: 'Both usually fail together. The mobile network carries on.', topic: 'wifi-communication' },
      { id: 'os', name: 'Operating system', what: 'The software that manages everything else.', purpose: 'Shares the phone among the apps.', how: 'Decides who may run, who may use the camera, and what happens when two things want the same part.', technical: 'Each app runs in its own sandbox with its own identity. Requests pass through system services that check permissions.', inputs: 'Requests from apps', outputs: 'Access, or a refusal', connects: 'Apps above, drivers below', common: 'Android, on the Linux kernel, or iOS', fails: 'The phone restarts, or hangs at the logo. Reinstalling the system usually helps.', topic: 'android-architecture' },
      { id: 'firmware', name: 'Firmware', what: 'Small programs inside the chips themselves.', purpose: 'Starts the phone and runs its smaller chips.', how: 'The first code is built into the main chip and cannot be changed. The modem, touch chip and battery each have small programs of their own.', technical: 'The boot ROM verifies the next stage, and so on up to the system. Android calls this Verified Boot. It also refuses to go back to an older, vulnerable version.', inputs: 'Power', outputs: 'A checked, running system', connects: 'Every chip with a processor', common: 'Updated together with the system', fails: 'If the first stage fails, the phone does not start. A maker’s recovery mode can often restore the rest.', topic: 'bootloaders' },
      { id: 'security', name: 'Security hardware', what: 'A small, separate computer with its own memory.', purpose: 'Keeps secrets that not even the system can read.', how: 'A separate small computer holds your fingerprint data and keys. The rest of the phone may ask, “Is this the owner?” It gets only yes or no.', technical: 'A secure enclave or a dedicated chip with its own memory and random number generator. It limits passcode guesses in hardware. Android exposes such keys through the Keystore, and calls the strongest kind StrongBox.', inputs: 'Fingerprints, passcodes, data to sign', outputs: 'Yes, no, or a signature', connects: 'The CPU, over a narrow, guarded link', common: 'In nearly every recent phone', fails: 'Fingerprint, face and payment stop working, and encrypted data may be lost for good.', topic: 'root-of-trust' },
      { id: 'isp', name: 'Image signal processor', what: 'Circuits in the main chip that do nothing but improve pictures.', purpose: 'Turns raw sensor data into a photo.', how: 'It fills in the missing colours, removes noise, corrects the lens and balances the light, for every one of millions of pixels.', technical: 'A pipeline of fixed-function stages: black level, demosaic, noise reduction, tone mapping, sharpening. It also produces the statistics that drive focus, exposure and white balance.', inputs: 'Raw numbers from the camera', outputs: 'A finished picture or video frame', connects: 'Cameras, RAM, neural and video circuits', fails: 'Part of the main chip, so it does not fail alone. If a camera’s calibration data is lost, pictures turn soft or tinted.', topic: 'computer-vision' },
      { id: 'gnss', name: 'Satellite receiver', what: 'A radio that only listens.', purpose: 'Works out where you are.', how: 'Satellites broadcast the time. The phone measures how late each signal arrives, and only one place fits all the delays.', technical: 'Four or more satellites are needed: three for position and one to correct the phone’s own clock. Newer receivers use two frequencies. Mobile masts and Wi-Fi networks give a rough position first.', inputs: 'Very faint signals from about 20,000 km away', outputs: 'Position, speed and exact time', connects: 'An antenna and the main chip', common: 'Good to about 5 metres under an open sky', fails: 'Maps show you streets away, or not at all indoors. Network-based position still gives a rough idea.', topic: 'gnss' },
      { id: 'nfc', name: 'NFC controller', what: 'A radio with a range of a few centimetres.', purpose: 'Pays, opens doors and reads tags.', how: 'A coil in the phone and one in the terminal act like two halves of a transformer. Holding them close is part of the security.', technical: '13.56 MHz, by magnetic coupling. Payment data comes from a secure element or, with host card emulation, from an app with short-lived keys.', inputs: 'The field of a terminal, or of its own coil', outputs: 'Short messages', connects: 'Secure element, main chip and a coil in the back', fails: 'Contactless payment stops. Thick cases and metal plates are a more common cause than a fault.', topic: 'nfc-rfid' },
      { id: 'audio', name: 'Sound', what: 'Speakers, microphones and the chip between them.', purpose: 'Turns numbers into sound, and sound into numbers.', how: 'A converter makes a voltage from numbers, and an amplifier pushes the speaker. The microphones work the other way around.', technical: 'Several microphones allow noise from other directions to be subtracted. The amplifier watches the speaker’s current, so that it can be driven hard without damage. The vibration motor is steered in much the same way.', inputs: 'Numbers, or sound', outputs: 'Sound, or numbers', connects: 'The main chip and the battery', fails: 'Callers cannot hear you, or everything sounds muffled. Check for lint in the openings first.', topic: 'analog-digital-signals' },
    ],
    tradeoffs: [{ type: 'examples', items: [
    { title: 'Speed or temperature', body: 'The main chip can run at full power for only a short time. After that the phone gets warm in your hand, and it slows down on purpose.' },
    { title: 'Thin or long-lasting', body: 'A bigger battery lasts longer and makes the phone thicker and heavier. No other single choice shapes the design as much.' },
    { title: 'Sealed or repairable', body: 'Glue keeps out water and saves space. It also makes a worn battery harder to replace.' },
  ] }],
  },
  electronics: {
    text: [
      ...simply('The battery gives between 3 and 4.4 volts, depending on how full it is. Nothing in the phone wants exactly that. So a power chip makes twenty or more different voltages, turns them on in the right order, and lowers them whenever a part has little to do.'),
      ...technically('Power scales with voltage squared, so the most effective saving is to lower voltage and frequency together. Each processor cluster has its own supply, changed thousands of times a second, and idle blocks are cut off by power switches on the chip.', 'The radio is the hardest load to feed. A power amplifier draws bursts of an ampere or more, and its supply follows the envelope of the signal to waste less. Analog parts such as microphones and image sensors get quiet linear regulators of their own.'),
      { type: 'formula', tex: 'P = C \\times V^2 \\times f', inputs: [
        { symbol: 'C', name: 'Switched capacitance', unit: 'F', min: 1e-10, max: 2e-9, value: 1e-9, log: true }, { symbol: 'V', name: 'Voltage', unit: 'V', min: 0.55, max: 1.1, value: 0.9, step: 0.01 }, { symbol: 'f', name: 'Clock frequency', unit: 'Hz', min: 3e8, max: 3.5e9, value: 2.5e9, log: true },
      ], result: { symbol: 'P', name: 'Power', unit: 'W', of: ({ C, V, f }) => C * V * V * f }, say: (_, P) => (P > 3 ? 'More than a hand-held case can shed for long. The phone would slow down within a minute or so.' : P > 0.8 ? 'Fine for a short burst.' : 'Gentle enough to keep up all day.') },
    ],
    supplies: supplies(['Battery', '3.0 to 4.4 V', 'Power chip, radio amplifiers, display supply'], ['Processor cores', '0.5 to 1.1 V, changing all the time', 'CPU, GPU, neural circuits'], ['Memory', 'About 0.5 to 1.1 V', 'RAM and its connection'], ['Input and output', '1.8 V', 'Sensors, control lines'], ['Display', 'Several volts above and below zero', 'The pixels'], ['USB', '5 to 20 V, as agreed with the charger', 'The charging circuit']),
    buses: buses(['MIPI CSI', 'Camera and image processor', 'Raw pictures, at gigabits per second'], ['MIPI DSI', 'Display controller and screen', 'Finished frames'], ['LPDDR', 'Main chip and RAM', 'Everything, at tens of gigabytes per second'], ['UFS or NVMe', 'Main chip and storage', 'Files and apps'], ['PCI Express', 'Main chip and Wi-Fi', 'Packets'], ['I2C and SPI', 'Sensors, touch, power chip', 'Small readings and settings']),
  },
  computing: {
    text: [
      ...simply('The main chip is a team of specialists. Strong cores handle sudden work, small ones do the quiet jobs, and special circuits take pictures, play video and recognise speech. A specialist needs a fraction of the energy that a general core would.'),
      ...technically('CPU clusters with different cores run the same instruction set, and the scheduler places threads by load, urgency and temperature. A shared system cache sits in front of the memory controller, since a trip to RAM costs far more energy than an addition.', 'Most of the chip’s area is not CPU at all. GPU, neural engine, image processor, video codecs and modem each have their own memory access, and hand results to one another through shared buffers in RAM without copying.'),
    ],
    units: units(['Performance cores', 'Opening apps, loading pages'], ['Efficiency cores', 'Background work, music, messages'], ['GPU', 'Interface, games'], ['Neural engine', 'Speech, faces, photo effects: huge numbers of small multiplications'], ['Image signal processor', 'Every camera frame'], ['Video codec', 'Recording and playing'], ['Sensor hub', 'Always on: steps, raise to wake'], ['Secure enclave', 'Keys, passcode, fingerprints']),
  },
  software: {
    layers: layers(
      ['Apps', 'Each in its own sealed box. They ask the system for everything else.', 'code'],
      ['Application framework', 'Ready-made buttons, notifications, location, camera access. Android writes it mostly in Java and Kotlin, iOS in Swift, Objective-C and C.', 'code'],
      ['Libraries and runtime', 'Graphics, media and web engines. On Android, the runtime (ART) translates app code into instructions for this processor.', 'code'],
      ['Hardware abstraction', 'Android gives every kind of hardware a fixed interface (HAL), so that the system need not know which camera is fitted. iOS runs on hardware from one maker, and hides the drivers behind its own frameworks.', 'code'],
      ['Kernel', 'Linux in Android, XNU in iOS. It shares out processor time and memory, and keeps apps apart.', 'logic'],
      ['Firmware and boot ROM', 'The first code to run, and the programs inside modem, touch and security chips.', 'logic'],
      ['Hardware', 'The main chip and everything around it.', 'matter']),
    boot: boot(
      ['Boot ROM', 'You hold the button. The first code, fixed in the silicon, starts. It trusts nothing it cannot check.'],
      ['Bootloader', 'Its signature is checked. It starts the memory and looks for a key combination.'],
      ['Kernel', 'Checked in turn. It starts the drivers.'],
      ['System', 'On Android, a first process starts all the services and a template from which every app is copied.'],
      ['First unlock', 'Until you type the passcode, your files stay encrypted. That is why some messages arrive only afterwards.']),
    press: press('You tap an app',
      ['Touch controller', 'Finds the centre of your finger and raises an [[interrupt]].'], ['Kernel driver', 'Reads the position and passes it on as an event.'], ['System service', 'Works out which window is at that point, and tells it.'], ['App', 'Runs its code for this button.'], ['GPU', 'Draws the new picture in memory.'], ['Display controller', 'Shows it at the next refresh. All of this takes roughly 50 to 100 milliseconds.']),
    background: 'With the screen off, the main cores sleep and wake for a moment every so often. One shared connection to the notification service stands in for hundreds of separate ones. Apps that run too much in the background are paused.',
    updates: 'The new system is written to a second area while you use the phone, and it switches over at the next start. If that fails, the old one is still there. Parts such as the browser are updated separately, through the app store.',
  },
  links: [
    via('Mobile network', 'world', 'Calls, messages, data', { technical: '4G and 5G over licensed bands from about 600 MHz to several GHz, and above 24 GHz in some cities.', topic: 'cellular-networks' }),
    via('Satellite positioning', 'world', 'Time signals, received only', { topic: 'gnss' }),
    via('Wi-Fi', 'home', 'Most of the data at home', { technical: 'Bands at 2.4, 5 and 6 GHz, with two antennas.', term: 'wifi', topic: 'wifi-communication' }),
    via('Bluetooth', 'nearby', 'Watches, earbuds, cars', { term: 'bluetooth-le', topic: 'bluetooth-communication' }),
    via('NFC', 'nearby', 'Payments, tickets, tags', { term: 'nfc', topic: 'nfc-rfid' }),
    via('Ultra-wideband', 'nearby', 'Exact distance to a tag or a car key, on some models', { technical: 'Pulses of a few nanoseconds. Their flight time gives the distance to within about 10 centimetres.', topic: 'radio-communication' }),
    via('USB-C', 'nearby', 'Power, files, sometimes a picture', { topic: 'power-regulation' }),
  ],
  exchange: exchange('A message arrives while the phone is asleep', ['App’s server', 'Push service', 'Mobile network', 'Phone'],
    [0, 1, 'Something new for this device', 'An HTTPS request with a device token'],
    [1, 2, 'Deliver this', 'Over the one connection that the phone keeps open'],
    [2, 3, 'Wake up, there is data', 'Paging: the network calls on a slot in which the phone listens'],
    [3, 2, 'I am here. Send it', 'The modem leaves its idle state and asks for a channel'],
    [2, 3, 'A small encrypted note'],
    [3, 3, 'Show it, and wake the app briefly'],
    [3, 0, 'Fetch the full message', 'TLS, end-to-end encrypted content in many messengers'],
    [0, 3, 'Here it is']),
  cloud: {
    text: [
      ...simply('A phone can do a great deal alone. It becomes part of a larger system through your account, which keeps copies, finds a lost phone and moves everything to a new one.'),
      ...technically('Apps talk to servers through APIs over HTTPS, with tokens instead of passwords. The phone maker runs shared services for push, backup, app delivery and device location. Heavier machine learning is split: small models on the device, larger ones on servers.'),
    ],
    local: ['Photos and video', 'Everything already downloaded', 'Dictation and translation, with downloaded languages', 'Unlocking and paying', 'Positioning, though maps must be stored', 'Bluetooth accessories'],
    online: ['Messages and web pages', 'Backup and photo sync', 'New maps and live traffic', 'Finding a lost phone', 'Larger voice and AI functions', 'App and system updates'],
  },
  security: {
    text: ['A phone holds more of a person’s life than their home does, and it gets left in taxis. Its protection is built in layers.'],
    features: [
      guards.storage({ name: 'At rest', defence: 'Storage is encrypted with a key that depends on your passcode and on a secret inside the chip. Removing the storage chip gains nothing.', technical: 'File-based encryption: some files are available after boot, and the rest only after the first unlock. A hardware limit on guesses makes even a six-digit code useful.' }),
      guards.secureBoot({ name: 'At start-up' }),
      guards.permissions({ name: 'Between apps', defence: 'Apps cannot read each other’s data, and have to ask you for the camera, microphone and location.' }),
      guards.updates({ name: 'Over time', defence: 'The strongest protection is a recent update. Check how many years your model will receive them, since known holes stay open afterwards.' }),
      { name: 'Your keys and your face', topic: 'root-of-trust', risk: 'Malicious software copies the fingerprint or the keys.', defence: 'They never leave a separate secure processor. The rest of the phone may ask a question, and gets only yes or no.' },
      { name: 'Payments', topic: 'nfc-rfid', risk: 'A terminal records your card number.', defence: 'It never sees it. The phone hands over a stand-in number and a code that works once.' },
      { name: 'Lost or stolen', topic: 'attack-surfaces', risk: 'Someone has the phone itself, and time.', defence: 'A lock that starts quickly, a long passcode, remote erase, and a link to your account that makes a wiped phone useless to a thief.' },
      guards.transport({ name: 'On strange networks', risk: 'The café’s Wi-Fi is run by someone you do not know.' }),
    ],
  },
  system: {
    diagram: {
      label: 'The whole system around a smartphone, from your finger to a distant server.',
      nodes: { you: ['You', 0, 0], touch: ['Touch and sensors', 1, 0, 'machines'], kernel: ['Kernel and drivers', 2, 0, 'code'], app: ['App', 3, 0, 'code'], screen: ['Display', 0, 1, 'machines'], gpu: ['GPU and image processor', 1, 1, 'logic'], radios: ['Wi-Fi, Bluetooth and mobile', 2, 1, 'connection'], store: ['Encrypted storage', 3, 1, 'logic'], camera: ['Cameras', 0, 2, 'machines'], watch: ['Watch or earbuds', 1, 2, 'machines'], mast: ['Router or mast', 2, 2, 'connection'], secure: ['Secure enclave', 3, 2, 'connection'], server: ['App’s servers', 1, 3, 'connection'], net: ['Internet', 2, 3, 'connection'], push: ['Push service', 3, 3, 'connection'] }, links: ['you>touch', 'touch>kernel', 'kernel<>app', 'app<>store', 'secure<>store', 'app>gpu', 'gpu>screen', 'screen>you', 'app<>radios', 'radios<>watch', 'radios<>mast', 'mast<>net', 'net<>server', 'net<>push', 'camera>gpu'],
    },
    flows: [
      flow('tap', 'You open an app and load a page', steps(
        ['Your finger lands', 'The touch controller reports where.', ['you', 'touch', 'kernel']],
        ['The right app is woken', 'The system knows what is drawn at that spot. If the app is not running, its code is read from storage.', ['kernel', 'app', 'store'], 'A cold start loads and links code and creates a process. A warm start finds it in RAM, and is several times faster.'],
        ['It asks for news', 'The request leaves by whichever radio is best at the moment.', ['app', 'radios', 'mast', 'net', 'server'], 'Name lookup, TCP or QUIC, TLS and HTTP. The first contact costs several round trips. Later ones reuse the connection.'],
        ['The answer is drawn', 'Text and pictures become triangles and textures, and then pixels.', ['app', 'gpu', 'screen', 'you'], 'At 120 frames a second there are 8.3 milliseconds for each frame. A late one is seen as a stutter.'])),
      flow('unlock', 'You unlock it', steps(
        ['A fingerprint, a face or a code', 'The sensor’s data goes straight to the secure enclave.', ['you', 'touch', 'kernel', 'secure']],
        ['Compared in private', 'The enclave compares it with what it stored earlier, and nobody else sees either.', ['secure'], 'The stored template is a mathematical description, not a picture.'],
        ['Keys are released', 'If it matches, the keys to your files become usable.', ['secure', 'store']],
        ['The home screen appears', 'The files can be read, and the system carries on.', ['store', 'app', 'gpu', 'screen']])),
      flow('photo', 'You take a photo', [
      { title: 'A finger on the glass', body: 'The touch controller feels where you pressed and tells the system. The camera app owns that spot, so it is woken.', technical: 'The controller scans a grid of electrodes 60 to 240 times a second and reports coordinates by interrupt.', at: ['touch', 'soc', 'cpu', 'os'] },
      { title: 'Light becomes numbers', body: 'The image sensor counts the light that lands on each of its millions of tiny squares, and pours the numbers into the main chip.', technical: 'Raw data arrives over a fast serial link (MIPI CSI) at gigabits per second. Several frames are captured, some of them before you pressed.', at: ['cameras', 'soc', 'ram'] },
      { title: 'Numbers become a picture', body: 'Specialised circuits in the chip combine several shots, reduce noise and balance the colours. You are looking at a calculation as much as a photo.', technical: 'An image signal processor handles demosaicing and tone mapping. A neural accelerator may segment the scene. The GPU can take part as well.', at: ['soc', 'gpu', 'ram'] },
      { title: 'Kept and protected', body: 'The picture is compressed and written to storage, scrambled with a key that never leaves the phone.', technical: 'File-based encryption uses keys wrapped by a hardware-backed key that is bound to this device and released after the first unlock.', at: ['flash', 'ram', 'security', 'cpu'] },
      { title: 'Off it goes', body: 'You press send. The phone picks Wi-Fi or the mobile network, and the radio is given a burst of power.', technical: 'Transmission is the peak load on the battery. The modem uses the lowest power that the mast can still hear.', at: ['modem', 'wireless', 'soc', 'battery', 'pmic'] },
      ], 'hardware'),
      flow('message', 'A message reaches you', steps(
        ['Somebody writes', 'Their message goes to the app’s servers.', ['net', 'server']],
        ['One bell for all', 'The server asks the phone maker’s push service to ring your phone. That way, hundreds of apps share one open connection.', ['server', 'push', 'net']],
        ['The phone stirs', 'The modem hears its name in a brief listening slot and wakes the main chip.', ['net', 'mast', 'radios']],
        ['You feel it', 'The phone shows it, or passes it on to your watch.', ['radios', 'watch', 'app', 'gpu', 'screen']])),
    ],
  },
  specs: { processor: 'System on a chip with 6 to 10 Arm cores, GPU and neural engine', memory: '6 to 16 GB', storage: '128 GB to 1 TB of flash', power: 'Lithium-ion, 15 to 20 Wh', energy: 'About 1 W in use, a few watts at full load, milliwatts asleep', system: 'Android or iOS', links: '4G and 5G, Wi-Fi, Bluetooth, NFC, GNSS, USB-C', offline: 'Camera, files, payments and downloaded apps', updates: 'Over the air, for several years' },
  learn: {
    first: ['what-is-a-computer', 'ram-rom', 'wifi-standards'], further: ['system-on-chip', 'android-architecture', 'cellular-architecture', 'neural-processing-units'], security: ['secure-boot', 'root-of-trust', 'encryption-hardware'],
    see: [see('What is a CPU?', '/learn/what-is-a-cpu', 'Follow the processor at the centre of the main chip.'), see('Inside a processor', '/lab/cpu', 'Step through a program, one instruction at a time.'), see('How a smartwatch and a smartphone communicate', '/learn/smartwatch-and-smartphone', 'The other side of its Bluetooth link.'), see('Drive between masts', '/lab/wireless/cellular-handover', 'Drive along a road, and choose when the phone changes masts.'), see('Smartphone, part by part', '/visualizations/smartphone-architecture', 'Camera, system, storage and the vault for keys.'), see('How a mobile network works', '/learn/how-mobile-networks-work', 'What the modem is talking to.')],
    terms: ['soc', 'interrupt', 'scheduler', 'nfc', 'antenna', 'root-of-trust', 'wifi', 'kernel'],
  },
  references: [cite('appleM1', 'An example of how many transistors a system on a chip holds.'), cite('ufs', 'The storage interface used in phones.'), cite('lithium', 'Voltages of lithium-ion cells while charging.'), cite('oled', 'OLED pixels make their own light.'), cite('verifiedBoot', 'Checking each stage at start-up on Android.'), cite('keystore', 'Keys kept in hardware on Android.'), cite('androidArchitecture', 'The layers of Android.'), cite('touchController', 'How often a touch controller reports.'), cite('gpsAccuracy', 'About 5 metres under an open sky.'), cite('hce', 'Where payment data comes from.'), cite('fileEncryption', 'Files that open only after the first unlock.'), cite('cameraHal', 'How requests to a camera are processed.')],
} satisfies DeviceProfile
