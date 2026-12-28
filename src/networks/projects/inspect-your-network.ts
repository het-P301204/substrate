import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, test } from '@/systems/projects/write'

export default {
  id: 'inspect-your-network',
  objective: 'Read the network settings of your own computer, and answer five questions: who am I, who gave me this address, who are my neighbours, which way does everything else go, and whom do I ask for names?',
  prerequisites: [need('IPv4 addresses', '/learn/ipv4-addresses'), need('Inside a home network', '/learn/home-network'), need('Tool: ipconfig', '/networks/tools#ipconfig'), need('Tool: ip', '/networks/tools#ip')],
  setup: ['Your own computer, connected to your own network.', 'A terminal. On Windows open PowerShell, on Linux any terminal. No administrator rights are needed.', 'Paper. Do not post a photo of the result: a MAC address and the name of your Wi-Fi can be enough to find where you live.'],
  requirements: ['A drawing of your part of the network, with the address of every box you know.', 'Your address, its prefix and the network it belongs to, worked out by hand.', 'The gateway, the DHCP server and the DNS server, each with its address and a sentence saying what it does.', 'For two destinations, one near and one far, the way your computer would choose.'],
  architecture: {
    label: 'Your computer in the home network, with the router that usually plays gateway, DHCP server and DNS forwarder at the same time.',
    nodes: { me: ['Your computer', 0, 1, 'machines'], near: ['Printer, phone, television', 1, 0, 'machines'], gw: ['Router: gateway, DHCP, DNS', 1, 1, 'connection'], isp: ['Your provider', 2, 1, 'connection'], net: ['The internet', 3, 1, 'connection'] },
    links: ['me<>near', 'me<>gw', 'gw<>isp', 'isp<>net'],
    frames: [{ name: 'Your network', from: [0, 0], to: [1, 1] }],
  },
  steps: [
    { title: 'Who am I?', text: 'Look for the adapter that is in use. The others say “Media disconnected”. Note IPv4 address, mask, and the physical address, which is the MAC address.', code: shell('Windows', 'ipconfig /all'), output: `Wireless LAN adapter Wi-Fi:
   Physical Address. . . . . . . . . : 00-00-5E-00-53-10
   DHCP Enabled. . . . . . . . . . . : Yes
   IPv4 Address. . . . . . . . . . . : 192.168.1.23(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Lease Obtained. . . . . . . . . . : Friday, 25 December 2026 08:12:40
   Lease Expires . . . . . . . . . . : Saturday, 26 December 2026 08:12:40
   Default Gateway . . . . . . . . . : 192.168.1.1
   DHCP Server . . . . . . . . . . . : 192.168.1.1
   DNS Servers . . . . . . . . . . . : 192.168.1.1` },
    { title: 'The same on Linux', text: 'Linux answers with one line for each address, and writes the prefix behind it instead of a mask.', code: shell('Linux', 'ip address\nip route\nip neighbour\nresolvectl status', [['ip address', 'Interfaces, MAC addresses, IPv4 and IPv6 addresses.'], ['ip route', 'The routing table. The line that begins with `default` names the gateway.'], ['ip neighbour', 'The MAC addresses that are known at this moment.'], ['resolvectl status', 'Which DNS server is asked. It exists on systems that use systemd-resolved.']]) },
    { title: 'Work out your network by hand', text: 'Write address and mask below each other. Where the mask says 255, the number belongs to the network. For 192.168.1.23 with 255.255.255.0 that is 192.168.1.0/24, with room for 254 devices. Then decide whether your address is private: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 are.' },
    { title: 'Who gave it to you?', text: 'Look at the lease. It has a beginning and an end. Your computer asks for an extension when half of the time is over, so the address often stays the same for months. The [[dhcp]] server is usually the router. If the address begins with 169.254, no server answered.' },
    { title: 'Who are your neighbours?', text: 'These are not all devices of your network, only those your computer has spoken with lately. The gateway should be among them. Entries from 224 to 239 are [[multicast]] groups, not devices.', code: shell('Windows and Linux', 'arp -a'), output: `Interface: 192.168.1.23 --- 0x9
  Internet Address      Physical Address      Type
  192.168.1.1           00-00-5e-00-53-01     dynamic
  192.168.1.40          00-00-5e-00-53-40     dynamic
  192.168.1.255         ff-ff-ff-ff-ff-ff     static` },
    { title: 'Which way does the rest go?', text: 'Find the line for 0.0.0.0. It fits every address, and it is used when nothing better fits. Then ask for the choice itself, once for a neighbour and once for an address far away. Nothing is sent by this: the computer only tells you what it would do.', code: shell('Windows, PowerShell', 'route print -4\nFind-NetRoute -RemoteIPAddress 192.168.1.1\nFind-NetRoute -RemoteIPAddress 192.0.2.80', [['route print', 'The whole IPv4 table.'], ['192.168.1.1', 'Put the address of your gateway here. The next hop is 0.0.0.0, which means: a neighbour.'], ['192.0.2.80', 'An address kept for examples. The next hop is your gateway. On Linux, `ip route get 192.0.2.80` answers the same question.']]) },
    { title: 'Whom do you ask for names?', text: 'Ask for a name, and look at the first lines of the answer: they name the server. If it is your router, it passes the question on to somebody else, and only the router knows to whom.', code: shell('Windows and Linux', 'nslookup example.com') },
    { title: 'Draw it', text: 'Put your computer, the router and the neighbours you recognise on paper, with addresses. Mark what you do not know. A question mark in a drawing is worth more than a guess.' },
  ],
  explanation: [
    'Four settings are enough to take part in the internet: an address, a mask, a gateway and a DNS server. All four usually arrive together, in the second and fourth message of DHCP.',
    'Everything else is learnt. MAC addresses come from ARP, names from DNS, and the routing table is built from address, mask and gateway.',
    'Looking does not change anything. All commands on this page read tables that your computer keeps anyway, and only `nslookup` sends a message.',
  ],
  tests: [test('Ping your gateway.', 'It answers in a few milliseconds, or refuses to answer pings and appears in `arp -a` all the same.'), test('Compare your address with that of your phone in the same Wi-Fi.', 'Both share the network part. If not, one of them is in the guest network or uses mobile data.'), test('Compare your IPv4 address with the one that a website shows you.', 'They differ. The site sees the public address of your router or of your provider, because of NAT.'), test('Switch off the Wi-Fi, and run the first command again.', 'The adapter now says “Media disconnected”, and address and gateway are gone.')],
  result: 'A drawing of your own network that you can check line by line, and a page of normal values. The day something is broken, you will be glad to have it.',
  real: ['A company adds more: several networks, a server that decides who may join, settings that come from a central place.', 'A VPN adds an adapter and routes of its own. If you use one, run the commands with and without it, and compare.', 'Your computer very likely has several IPv6 addresses as well. They follow other rules, and are the subject of the lesson on IPv6.'],
  checked: 'The Windows commands were run on Windows 11 without administrator rights. The outputs shown are invented, with addresses kept for examples, and follow the form of the real ones. The Linux commands were not run. They were taken from the manual pages.',
  improvements: ['Repeat it on your phone. The settings of the Wi-Fi show address, gateway and DNS server.', 'Open the page of your own router and find the list of leases. Can you name every device?', 'Write down how long the ping to your gateway takes, five times on a good day. That is your first baseline.', 'Do the same for IPv6: which addresses begin with fe80, and which do not?'],
  references: [cite('msIpconfig', 'The command and its options on Windows.'), cite('manIp', 'The `ip` command and its objects.'), cite('manArp', 'The table of neighbours.'), cite('dhcp', 'Leases, their renewal after half the time, and the settings that come with them.'), cite('privateAddresses', 'The three private ranges.')],
} satisfies NetworkProject
