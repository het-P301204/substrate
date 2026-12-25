import type { Comparison } from '@/content/types'

/** Pairs of devices that are easy to mix up. Shown on the comparison page and at the end of each device they name. */
export const deviceComparisons: (Comparison & { devices: string[] })[] = [
  {
    id: 'watch-tracker', title: 'Smartwatch or fitness tracker?', names: ['Smartwatch', 'Fitness tracker'], devices: ['smartwatch', 'fitness-tracker'],
    rows: [
      ['Inside', 'A phone-class chip, with a small controller beside it', 'One microcontroller with a radio'],
      ['Made for', 'Doing things on the wrist: apps, calls, payment', 'Measuring, and showing a few numbers'],
      ['Battery', 'One to three days', 'One to three weeks, from a much smaller cell'],
      ['Connections', 'Bluetooth, Wi-Fi, NFC, often its own positioning and mobile network', 'Bluetooth to the phone, and little else'],
      ['Without a phone', 'Most functions carry on', 'It records, but cannot show much'],
      ['Security', 'More to protect: payment, messages, apps. Also more tools to do it', 'Little on the device. The account that holds your history matters most'],
    ],
    cases: [
      { need: 'Follow your sleep for months', pick: 1, why: 'It is light, and it can stay on your wrist for weeks. A watch has to come off to charge, often at night.' },
      { need: 'Leave the phone at home when you run', pick: 0, why: 'You need positioning, music and perhaps calls. That takes a stronger processor and more radios.' },
      { need: 'Count steps and measure your pulse', pick: 'both', why: 'The sensors are much the same. You are paying for what surrounds them.' },
    ],
  },
  {
    id: 'phone-tablet', title: 'Smartphone or tablet?', names: ['Smartphone', 'Tablet'], devices: ['smartphone'],
    rows: [
      ['Inside', 'A system on a chip, packed around a tall battery', 'The same kind of chip, sometimes a laptop-class one, with room to spare'],
      ['Heat', 'A few watts, in the palm of your hand', 'More surface, so it can stay fast for longer'],
      ['Battery', '15 to 20 Wh', '25 to 40 Wh, most of which goes to the larger screen'],
      ['Connections', 'Mobile network always, with positioning and NFC', 'Wi-Fi, with a mobile network only on some models'],
      ['Used for', 'Everything short, at any moment', 'Reading, drawing, watching and longer work'],
      ['Security', 'Locked and carried by one person', 'Often shared at home, so separate profiles matter more'],
    ],
    cases: [
      { need: 'Edit video for an hour', pick: 1, why: 'The larger case sheds more heat, so the same chip slows down later. The screen helps too.' },
      { need: 'Find your way in a strange city', pick: 0, why: 'It has positioning and a mobile connection, and it fits in one hand.' },
    ],
  },
  {
    id: 'laptop-desktop', title: 'Laptop or desktop?', names: ['Laptop', 'Desktop PC'], devices: ['laptop', 'desktop-pc'],
    rows: [
      ['Inside', 'One board made for this model, with much soldered down', 'Standard boards, slots and screws'],
      ['Processor power', '15 to 45 W for long, more in short bursts', '65 to 250 W, for as long as you like'],
      ['Cooling', 'Thin pipes and small, fast fans', 'Large heatsinks and slow, quiet fans'],
      ['Power', 'A battery and an efficient adapter', 'Mains only. A power cut ends the session'],
      ['Repair', 'Often only the drive and battery can be changed', 'Nearly every part can be replaced'],
      ['Security', 'Easily stolen, so disk encryption is essential', 'Rarely leaves the room. Encryption still helps when a drive is thrown away'],
    ],
    cases: [
      { need: 'Render 3D scenes all night', pick: 1, why: 'Hours at full load are a question of cooling. The larger machine never has to slow down.' },
      { need: 'Study in the library', pick: 0, why: 'It carries its own power, screen and keyboard. That is its whole purpose.' },
      { need: 'Keep one computer for ten years', pick: 1, why: 'You can replace one part at a time as each grows old.' },
    ],
  },
  {
    id: 'router-ap', title: 'Wi-Fi router or access point?', names: ['Wi-Fi router', 'Access point'], devices: ['wifi-router', 'access-point'],
    rows: [
      ['Function', 'Joins your network to the internet, and usually offers Wi-Fi too', 'Offers Wi-Fi, as an extension of a wired network'],
      ['Works at', 'The network layer: it looks at IP addresses', 'The link layer: it passes frames between air and cable'],
      ['Hands out addresses', 'Yes, by DHCP', 'No. It passes the question on to the router'],
      ['How many', 'One for each internet connection', 'As many as the building needs'],
      ['Powered by', 'An adapter', 'Often the network cable itself (Power over Ethernet)'],
      ['Security', 'It faces the internet, so its firewall and updates matter most', 'It guards the air: encryption, and who may join'],
    ],
    cases: [
      { need: 'Better Wi-Fi in the attic', pick: 1, why: 'You already have a router. What is missing is a radio closer to the attic, on the same network.' },
      { need: 'Connect a new home to the internet', pick: 0, why: 'Something has to share the one public address and keep strangers out. That is routing.' },
      { need: 'Cover a school', pick: 'both', why: 'One strong router or firewall at the edge, and an access point in nearly every room.' },
    ],
  },
  {
    id: 'mcu-sbc', title: 'Microcontroller or single-board computer?', names: ['Microcontroller board', 'Single-board computer'], devices: ['single-board-computer', 'iot-sensor'],
    rows: [
      ['Inside', 'Processor, memory and pins on one chip', 'A system on a chip with separate RAM and storage'],
      ['Memory', 'Hundreds of kilobytes', 'Gigabytes'],
      ['Runs', 'One program, with nothing underneath', 'Linux, and many programs at once'],
      ['Timing', 'Exact, to the microsecond', 'Good on average. The system may be busy just when you need it'],
      ['Power', 'Microwatts asleep, under a watt awake', 'Several watts, all the time'],
      ['Connections', 'Pins, and Wi-Fi or Bluetooth on some', 'USB, Ethernet, Wi-Fi, HDMI and pins'],
      ['Security', 'Little to attack, and seldom updated', 'A whole operating system that needs regular updates'],
    ],
    cases: [
      { need: 'Water plants from a solar cell', pick: 0, why: 'It wakes for a second an hour. A small computer would empty the battery on the first cloudy day.' },
      { need: 'Recognise birds in a camera picture', pick: 1, why: 'Pictures need memory and a real operating system with camera drivers.' },
      { need: 'A robot that sees and balances', pick: 'both', why: 'The computer looks at the pictures. The microcontroller keeps the motors in step, whatever else is going on.' },
    ],
  },
  {
    id: 'tv-box', title: 'Smart TV or streaming box?', names: ['Smart TV', 'Streaming box or stick'], devices: ['smart-tv', 'streaming-box'],
    rows: [
      ['Inside', 'A panel, a power supply, speakers and a computer', 'The computer alone'],
      ['Speed', 'Modest: most of the price went into the panel', 'Often faster than the TV it plugs into'],
      ['Lifetime', 'The panel lasts longer than its software', 'Cheap to replace when updates end'],
      ['Power', '50 to 150 W while on', '2 to 5 W, plus the TV'],
      ['Connections', 'Wi-Fi, Ethernet, aerial, several HDMI inputs', 'Wi-Fi in, HDMI out'],
      ['Security', 'Updates may stop while it still hangs on the wall', 'Easier to keep current. The TV itself can stay offline'],
    ],
    cases: [
      { need: 'An old TV without apps, but with a fine picture', pick: 1, why: 'The panel is the expensive part, and it is still good. Replace only the computer.' },
      { need: 'As few cables and remotes as possible', pick: 0, why: 'Everything is in one case, with one remote.' },
    ],
  },
  {
    id: 'local-cloud', title: 'Local or cloud processing?', names: ['On the device', 'In the cloud'], devices: ['smart-speaker', 'security-camera', 'smart-home-hub'],
    rows: [
      ['Where the work happens', 'On a chip in front of you', 'On servers, sometimes far away'],
      ['Delay', 'A few milliseconds, always the same', 'Tens to hundreds of milliseconds, depending on the network'],
      ['Strength', 'Limited by battery, heat and price', 'As much as you pay for'],
      ['Without the internet', 'Carries on', 'Stops'],
      ['Power', 'Uses the device’s own energy', 'Costs radio energy to send, and a data centre’s energy to compute'],
      ['Privacy', 'The data can stay with you', 'Somebody else holds a copy, and has to protect it'],
    ],
    cases: [
      { need: 'Notice the words that wake a speaker', pick: 0, why: 'It has to listen all the time. Sending every sound in your home elsewhere would be slow, costly and an invasion of privacy.' },
      { need: 'Search a million photos', pick: 1, why: 'The photos and the computing power are already there.' },
      { need: 'Turn on a light when someone walks past', pick: 0, why: 'Half a second of delay is annoying, and the light should also work when the internet does not.' },
      { need: 'Tell a person from a cat, and send an alert', pick: 'both', why: 'The camera decides. The cloud delivers the alert to wherever you are.' },
    ],
  },
  {
    id: 'embedded-general-os', title: 'Embedded or general-purpose operating system?', names: ['Embedded system', 'General-purpose system'], devices: ['plc', 'laptop'],
    rows: [
      ['Structure', 'A small kernel, or none, built together with one application', 'A large kernel with drivers for thousands of devices, and any program you like'],
      ['Promise', 'It will respond within a known time', 'It will share fairly, and be quick on average'],
      ['Size', 'Kilobytes to a few megabytes', 'Gigabytes'],
      ['Start', 'Milliseconds to seconds', 'Seconds to a minute'],
      ['Power', 'Can sleep between tasks for years', 'Hundreds of background jobs keep it busy'],
      ['Security', 'Small and simple, often without memory protection. Updates are rare', 'Strong separation between programs, with new holes and new fixes each month'],
    ],
    cases: [
      { need: 'Control the brakes of a car', pick: 0, why: 'Late is the same as wrong. Only a real-time system can promise a time.' },
      { need: 'Write, browse and play', pick: 1, why: 'You want to install anything, and a delay of a few milliseconds hurts nobody.' },
      { need: 'A machine with a touchscreen in a factory', pick: 'both', why: 'A general system draws the screen. A real-time controller moves the machine, and carries on if the screen freezes.' },
    ],
  },
]
