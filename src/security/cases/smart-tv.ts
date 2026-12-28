import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { SecurityCase } from '../types'

export default {
  id: 'smart-tv',
  intro: [
    ...simply('Nobody would leave a computer from 2017 without updates in the living room, with a microphone, connected to the internet day and night. With a television many people do exactly that. It is a computer. It only looks different.'),
    ...technically('A TV is a system on a chip with Linux or Android underneath, apps from a shop, a browser engine, and network services for casting. Its replacement cycle is longer than its support. And its maker often has a second business: viewing data and advertising.'),
    'How a TV is built is told in [the device page](/how-things-work/smart-tv) and drawn in [part by part](/visualizations/smart-tv-architecture). A concrete one is examined in [a case study](/how-things-work/case-studies/infinix-32).',
  ],
  diagram: {
    label: 'A TV with its inputs, its system, and three receivers outside.',
    nodes: { remote: ['Remote with microphone', 0, 0, 'machines'], hdmi: ['HDMI devices', 0, 1, 'machines'], usb: ['USB drive', 0, 2, 'matter'], apps: ['Apps', 1, 0, 'code'], system: ['System and firmware', 1, 1, 'code'], net: ['Network services', 1, 2, 'connection'], stream: ['Streaming services', 2, 0, 'connection'], maker: ['Maker: updates, viewing data', 2, 1, 'connection'], home: ['Devices at home', 2, 2, 'machines'] },
    links: ['remote>apps: voice', 'hdmi>system: picture', 'usb>system: files', 'apps<>system', 'apps<>stream: films', 'system<>maker', 'system<>net', 'net<>home: casting'],
    frames: [{ name: 'Outside the house', from: [2, 0], to: [2, 1] }],
  },
  layers: [
    { name: 'Hardware', role: 'A chip with video circuits, memory, radios.', protects: 'the keys for protected films', trusts: 'the factory', weak: 'These keys protect the film companies. Your data gets less care.', control: 'As a buyer: none. As a maker: treat both kinds of secrets alike.', to: '/how-things-work/smart-tv' },
    { name: 'Firmware', role: 'Starts the device, and controls the panel.', protects: 'the system against being replaced', trusts: 'the signature of the maker', weak: 'Updates arrive in the first years, and then no more.', control: 'Automatic updates on. After the end of support: off the network.', to: '/learn/analysing-firmware' },
    { name: 'System', role: 'Menus, apps, search, settings.', protects: 'your accounts and your settings', trusts: 'the firmware', weak: 'It recognises on many models what is on the screen, HDMI included, and reports it.', control: 'Find “content recognition” or “viewing data” in the settings, and switch it off.', to: '/learn/os-security' },
    { name: 'Apps', role: 'Films, music, games.', protects: 'your streaming accounts', trusts: 'the system that separates them', weak: 'Apps for old models are no longer maintained. Unofficial ones can contain anything.', control: 'Only from the official shop, and delete what you do not use.', to: '/learn/secure-development' },
    { name: 'Network services', role: 'Phones send pictures and films to the TV.', protects: 'nothing by themselves. They want to be found', trusts: 'often everybody in the same network', weak: 'Every guest in the Wi-Fi can reach them, and every infected device too.', control: 'Require confirmation of new devices, and put the TV into the network for gadgets.', to: '/learn/firewalls-and-segmentation' },
    { name: 'Services outside', role: 'Films come in. What you watched goes out.', protects: 'their own business', trusts: 'the account', weak: 'Several companies see the same evening: the maker, the app, the advertiser.', control: 'Refuse advertising profiles, and use a separate small box if the TV does not allow it.', to: '/learn/cdn-and-streaming' },
  ],
  boundaries: [
    { between: 'Remote and TV', guard: 'Infrared or Bluetooth. A voice button that has to be held down is better than a microphone that always listens.' },
    { between: 'App and system', guard: 'Separate rooms, as on a phone. How strict they are differs from maker to maker, and is seldom documented.' },
    { between: 'TV and home network', guard: 'Usually none. This is the border that you can draw yourself.' },
    { between: 'TV and maker', guard: 'Encryption on the way, and your consent, often given with one click during the set-up.' },
  ],
  threats: [
    { threat: 'What you watch is recorded and passed on for advertising', kind: 'Information disclosure', at: 'System', likely: 5, harm: 2, control: 'Refuse during the set-up, and check again after large updates.' },
    { threat: 'A known hole stays open after the last update', kind: 'Elevation of privilege', at: 'Firmware', likely: 3, harm: 3, control: 'Take the TV off the network, and use a small box with updates.' },
    { threat: 'A guest or an infected device sends something to the screen', kind: 'Spoofing', at: 'Network services', likely: 3, harm: 1, control: 'Confirmation on the screen, and a network of its own.' },
    { threat: 'An unofficial app reads the passwords that are typed in', kind: 'Information disclosure', at: 'Apps', likely: 2, harm: 3, control: 'Official shop. Sign in with a code on the phone instead of typing.' },
    { threat: 'The TV takes part in an attack on others', kind: 'Denial of service', at: 'Network services', likely: 2, harm: 3, control: 'No ports passed on in the router. Unusual traffic is noticed there.' },
    { threat: 'A false message on the screen asks for a call or a payment', kind: 'Spoofing', at: 'Apps', likely: 3, harm: 3, control: 'A TV never needs to be “unlocked” by telephone. Switch it off and on.' },
    { threat: 'A changed firmware from a forum is installed by USB', kind: 'Tampering', at: 'Firmware', likely: 1, harm: 3, control: 'Signatures are checked. Only files from the page of the maker, for exactly this model.' },
  ],
  weaknesses: [
    { name: 'It lives longer than its support', text: 'A panel lasts ten years and more. Software gets fewer. The European standard EN 303 645 therefore asks makers to publish the period of support in a clear way.' },
    { name: 'Nobody feels responsible', text: 'For the family it is furniture. In a company it hangs in the meeting room, in the internal network, and stands in no list of computers.' },
    { name: 'Consent at the wrong moment', text: 'The questions about data come while everybody is waiting for the film. Few people read them there.' },
    { name: 'Signed in everywhere', text: 'A TV in a holiday flat still knows the accounts of the last guests. So does one that has been sold.' },
  ],
  recommendations: [
    { who: 'If you have one', list: ['Put it into the guest network or a network for gadgets.', 'Switch off content recognition and the advertising profile.', 'After the last update: remove it from the network, and add a small box.', 'Before selling it, or leaving a holiday flat: sign out and reset.'] },
    { who: 'If one hangs in a meeting room', list: ['Its own network, with nothing but the internet.', 'Into the inventory, with the date on which updates end.', 'Casting only with a code that changes.'] },
    { who: 'If you build one', list: ['Ask about viewing data separately, with “No” as easy as “Yes”.', 'Print the end of updates on the box.', 'Close the services in the network that nobody has switched on.'] },
  ],
  references: [cite('etsi303645', 'No common passwords, a published period of support, and as few open services as possible.'), cite('nistIr8259a', 'What a connected device should be able to do so that it can be protected.'), cite('nist800213', 'What an organisation should ask before a device joins its network.'), cite('androidBulletins', 'How holes in a widespread system are announced and repaired.')],
} satisfies SecurityCase
