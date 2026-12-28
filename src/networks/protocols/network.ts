import { cite } from '@/content/sources'
import { protocol } from './write'

export default [
  protocol('ipv4', [
    'The sender writes its own address and that of the receiver into the header.',
    'It compares both with its mask. A receiver on its own network gets the packet directly, and everything else goes to the gateway.',
    'Each router looks for the most precise entry in its table, lowers the time to live by one, renews the check sum and passes the packet on.',
    'A packet that is too large for the next link is cut into pieces, or dropped with a message if cutting is forbidden.',
    'Nobody confirms the arrival. IP does its best, and promises nothing.',
  ], [['Version and header length, 1 byte', '4, and usually 20 bytes'], ['Type of service, 1 byte', 'which packets go first, and a mark for a line that is getting full'], ['Total length, 2 bytes', 'at most 65,535 bytes'], ['Identification, flags, offset, 4 bytes', 'for putting pieces together again'], ['Time to live, 1 byte', 'how many routers it may still pass'], ['Protocol, 1 byte', '1 ICMP, 6 TCP, 17 UDP'], ['Header check sum, 2 bytes', 'for the header only'], ['Source and destination, 4 + 4 bytes', 'the two addresses']],
  'Everywhere, still. Many networks run it beside IPv6.',
  'The source address is a claim and no proof. Providers should drop packets whose source cannot be right.',
  'Check four things in this order: address, mask, gateway, name server. An address that begins with 169.254 means that no DHCP server answered.',
  [cite('ipv4', 'The header and what each field is for.'), cite('ingressFiltering', 'Dropping forged source addresses.')], '/lab/networking/ip-addressing'),
  protocol('ipv6', [
    'A device gives each interface a link-local address as soon as it starts.',
    'It asks for routers, and hears a prefix in the answer. Prefix and an ending of its own make a public address.',
    'It asks whether anyone already uses that address, and takes it into use if nobody objects.',
    'Routers pass the packet on by the longest prefix, as with IPv4, but never cut it into pieces.',
    'If a packet is too big, the sender gets a message, and sends smaller ones.',
  ], [['Version, traffic class, flow label, 4 bytes', '6, and hints for treating packets alike'], ['Payload length, 2 bytes', 'everything after the header'], ['Next header, 1 byte', 'TCP, UDP, ICMPv6, or a further header'], ['Hop limit, 1 byte', 'the time to live under a better name'], ['Source and destination, 16 + 16 bytes', 'the two addresses. The header is always 40 bytes long']],
  'Beside IPv4 in most mobile networks and many homes, and alone in some large data centres.',
  'Every device may have a public address, so the firewall has to do what people wrongly expected of NAT. Write rules for both versions.',
  'If a page opens slowly at first and then quickly, IPv6 may be announced but not working. Test both versions separately, with `ping -4` and `ping -6`.',
  [cite('ipv6', 'The header and the rule about fragments.'), cite('ipv6Addresses', 'Kinds of addresses.')], '/lab/internet/ipv6-addressing'),
  protocol('icmp', [
    'A router cannot deliver a packet, or its time to live has reached zero.',
    'It sends a short message to the sender, with the reason and the first bytes of the packet it is about.',
    'The sender’s system finds the conversation from those bytes, and reacts.',
    'A ping uses the same protocol: one side sends an echo request, and the other sends the same data back.',
  ], [['Type, 1 byte', 'in IPv4 0 echo reply, 3 unreachable, 8 echo request, 11 time exceeded'], ['Code, 1 byte', 'the exact reason, such as “packet too big, and must not be cut”'], ['Check sum, 2 bytes', 'finds damage'], ['Rest, 4 bytes and more', 'number of the ping, or the size of the next link, then part of the original packet']],
  'All the time, unseen: for errors, for finding the largest packet size, and for the tools ping and traceroute.',
  'Do not block all of it. Without the message about packets that are too big, connections hang. Limiting how many are answered is enough.',
  'A ping without an answer proves little: many machines are told to be silent. No answer from your own gateway is a different matter, and worth following.',
  [cite('icmp', 'Types and codes in IPv4.'), cite('pmtud', 'Why the message about size matters.')], '/visualizations/router-forwarding'),
  protocol('neighbour-discovery', [
    'A device asks all routers on the link to introduce themselves.',
    'A router answers with an announcement: the prefix, how long it is valid, and whether DHCPv6 should be asked.',
    'To find a neighbour, a device asks a small group that only a few addresses belong to, instead of everybody.',
    'The neighbour answers with its hardware address, and the answer is remembered.',
    'Before a device uses a new address, it asks the same question about it, and takes silence for a yes.',
  ], [['Type 133', 'router solicitation: is there a router?'], ['Type 134', 'router advertisement: here I am, this is the prefix'], ['Type 135', 'neighbour solicitation: who has this address?'], ['Type 136', 'neighbour advertisement: I do, at this hardware address'], ['Type 137', 'redirect: there is a better way for that destination']],
  'On every link with IPv6. It does what ARP and part of DHCP do for IPv4.',
  'Announcements are believed without proof, so switches should accept them only from the ports of real routers. All messages must arrive with hop limit 255, which shows that no router has passed them on.',
  'A device with only a link-local address hears no router. If it has an address but no way out, look at the lifetime of the default route.',
  [cite('neighborDiscovery', 'The five messages and their rules.'), cite('slaac', 'From a prefix to an address.')], '/lab/internet/ipv6-addressing'),
]
