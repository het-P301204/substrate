import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy, DeviceReference } from '../types'

const file = (path: string, title: string, supports: string): DeviceReference => ({ title, publisher: 'OpenWrt project', url: `https://github.com/openwrt/openwrt/blob/main/${path}`, supports })

export default {
  id: 'home-wifi-router',
  intro: [
    ...simply('Makers rarely say what runs inside a home router. One system for such routers is open, though: OpenWrt. Its settings are plain text files that anybody can read. They show what a router has to do before you change anything.'),
    ...technically('This study describes no single product. It uses the default files of OpenWrt, an open Linux distribution for routers, as one implementation, and marks what is common practice. The firmware of your own router may be built quite differently.'),
  ],
  facts: [
    { title: 'What nearly every home router contains', list: [
      { name: 'Jobs in one box', value: 'Router, switch, access point, firewall, address server, name forwarder', evidence: 'principle' },
      { name: 'Hardware', value: 'A chip with processor and network parts, flash memory, RAM, one or more radios', evidence: 'representative', note: 'Which chip, how much memory and which radios is different for each model, and often not on the box.' },
      { name: 'Two sides', value: 'One socket for the line, several for the home', evidence: 'principle' },
    ] },
    { title: 'What one open system sets by default', list: [
      { name: 'Its own address at home', value: '192.168.1.1', evidence: 'verified', source: 1 },
      { name: 'Addresses for devices', value: '150 of them, beginning at number 100, lent for 12 hours', evidence: 'verified', source: 2 },
      { name: 'Names', value: 'Answers questions itself, passes the rest on, and keeps up to 1,000 answers', evidence: 'verified', source: 2 },
      { name: 'From home to the internet', value: 'Allowed, with address translation', evidence: 'verified', source: 3 },
      { name: 'From the internet to home', value: 'Refused, apart from a short list such as ping to the router', evidence: 'verified', source: 3 },
      { name: 'Between cable and Wi-Fi', value: 'One bridge, so both belong to the same network', evidence: 'verified', source: 1 },
      { name: 'Answers with private addresses from outside', value: 'Dropped, as a protection against a trick called rebinding', evidence: 'verified', source: 2 },
    ] },
    { title: 'The radio', list: [
      { name: 'The program that admits devices', value: 'On Linux routers often hostapd, which knows WPA2 and WPA3, with a password or with a server', evidence: 'verified', source: 4, note: 'What the program can do is documented. Whether your router uses it is not.' },
      { name: 'Speed on the box', value: 'The sum of several radios under ideal conditions', evidence: 'principle', note: 'One device never gets the sum.' },
    ] },
    { title: 'Its life', list: [
      { name: 'How long it gets updates', value: 'Look it up before you buy', evidence: 'unknown', note: 'Some makers publish a date, many do not.' },
      { name: 'Its power', value: 'Stated on the power supply as a maximum, not as what it uses', evidence: 'principle', note: 'It runs day and night, so a cheap plug-in meter is worth a look.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The usual parts of a home router and the programs on it. In many routers most of the hardware blocks are one chip.', drawing: {
    label: 'Line, routing with firewall and address translation, bridge, switch and radios, with an address server and a name forwarder.',
    nodes: { wan: ['Socket for the line', 0, 0, 'connection'], fw: ['Firewall and NAT', 1, 0, 'code'], dns: ['Name forwarder', 2, 0, 'code'], dhcp: ['Address server', 0, 1, 'code'], bridge: ['Bridge', 1, 1, 'connection'], web: ['Settings page', 2, 1, 'code'], sw: ['Switch', 0, 2, 'connection'], r2: ['Radio, 2.4 GHz', 1, 2, 'connection'], r5: ['Radio, 5 GHz', 2, 2, 'connection'], dev: ['Devices by cable', 0, 3, 'machines'], wdev: ['Devices by Wi-Fi', 1, 3, 'machines'] },
    links: ['wan<>fw', 'fw<>dns', 'fw<>bridge', 'bridge<>web', 'dhcp<>bridge', 'bridge<>sw', 'bridge<>r2', 'bridge<>r5', 'sw<>dev', 'r2<>wdev', 'r5<>wdev'],
  } },
  lessons: [
    { title: 'Reading the firewall of a real system', blocks: [
      ...simply('The file has two groups: `lan` is your home, `wan` is everything else. Home may send wherever it likes. Outside may not begin a conversation. Answers to what you asked for come back all the same, because the firewall remembers the question.'),
      { type: 'code', language: 'text', title: 'Two zones and one way between them, shortened from the default file', code: "config zone\n        option name     lan\n        option input    ACCEPT\n        option forward  ACCEPT\n\nconfig zone\n        option name     wan\n        option input    REJECT\n        option forward  REJECT\n        option masq     1\n\nconfig forwarding\n        option src      lan\n        option dest     wan", notes: [
        { line: 3, text: 'Devices at home may talk to the router itself, for example to its settings page.' },
        { line: 8, text: 'From outside nobody may. A short list of exceptions follows in the full file.' },
        { line: 10, text: 'Address translation: packets that leave carry the address of the router.' },
        { line: 12, text: 'The only way that exists goes from home to outside. There is no entry for the other direction.' },
      ] },
      ...technically('`input` concerns packets for the router itself, `forward` packets that pass through. The rules are stateful: replies match an entry in the table of the kernel for open connections. A full table is one reason why an old router stumbles when a program opens thousands of connections.'),
    ] },
    { title: 'What happens when you switch it on', blocks: [
      { type: 'walk', title: 'From power to the first website', diagram: { label: 'The start of a home router.', nodes: { boot: ['Bootloader', 0, 0, 'code'], linux: ['Kernel and services', 1, 0, 'code'], line: ['Provider', 2, 0, 'connection'], wifi: ['Radios', 0, 1, 'connection'], dhcp: ['Address server', 1, 1, 'code'], you: ['Your phone', 0, 2, 'machines'] }, links: ['boot>linux', 'linux<>line', 'linux>wifi', 'linux>dhcp', 'wifi<>you'] }, steps: [
        { title: 'A small computer starts', body: 'It loads its system from flash memory, like any other computer.', at: ['boot', 'linux'] },
        { title: 'It asks the provider', body: 'On the side of the line it is itself a customer and asks for an address.', technical: 'DHCP, or a session with name and password (PPPoE), depending on the provider.', at: ['linux', 'line'] },
        { title: 'The radios begin', body: 'Your Wi-Fi name appears. On some 5 GHz channels it first has to listen for radar, which takes a minute or more.', at: ['linux', 'wifi'] },
        { title: 'Devices come back', body: 'Each proves that it knows the password, then asks for an address.', at: ['wifi', 'you', 'dhcp'] },
      ] },
      'That is why a phone can show full Wi-Fi while nothing loads: the radio is often ready before the line.',
    ] },
    { title: 'Settings worth ten minutes', blocks: [{ type: 'concepts', items: [
      { name: 'A password of its own for the settings page', body: 'Whoever opens that page owns your network. It is a different password from that of the Wi-Fi.' },
      { name: 'Automatic updates', body: 'If the router offers them, switch them on. If the last update is years old, plan a new router.' },
      { name: 'WPA3, or WPA2 and WPA3 mixed', body: 'WPA2 alone is still acceptable for old devices. Anything older is not.' },
      { name: 'No settings page towards the internet', body: 'It is usually off. Check it.' },
      { name: 'A second network for guests and gadgets', body: 'They get to the internet, and not to your computer.' },
    ] }] },
  ],
  unknown: [
    { what: 'What your router runs', why: 'Many are built on Linux, and makers then have to publish the parts under the GNU licence. A list of licences in the settings is a good hint.' },
    { what: 'How well its radios work in your rooms', why: 'No table can say it. Walls and neighbours decide.' },
    { what: 'What it reports to its maker', why: 'Some routers send usage data or need an account. The privacy statement says it, sometimes.' },
  ],
  references: [
    file('package/base-files/files/bin/config_generate', 'config_generate, the script that writes the first network settings', 'The address of the router and the bridge for the home side.'),
    file('package/network/services/dnsmasq/files/dhcp.conf', 'dhcp.conf, default settings for addresses and names', 'Range, lease time, cache and protection against rebinding.'),
    file('package/network/config/firewall/files/firewall.config', 'firewall.config, default rules', 'The two zones, address translation and the exceptions.'),
    cite('hostapd', 'What the access point program supports.'), cite('specialAddresses', 'The private ranges used at home.'),
  ],
} satisfies CaseStudy
