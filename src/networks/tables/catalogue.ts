import type { CompareTable } from '@/systems/types'

type Row = [id: string, name: string, question: string, topic: string, words: string]
/** One line for each table, for search and links. `words` repeats the first column. */
const rows: Row[] = [
  ['network-layers', 'Two models, side by side', 'Which layer does what, and what is a message called there?', 'networking-fundamentals', '7 Application 6 Presentation 5 Session 4 Transport 3 Network 2 Data link 1 Physical'],
  ['network-devices', 'The boxes in a network', 'Which box reads which address?', 'routing-switching', 'Network card (NIC) Repeater Media converter Switch Access point Router Firewall Modem or ONT'],
  ['delivery-kinds', 'One, all, some or the nearest', 'Who receives a message?', 'ip-addressing', 'Unicast Broadcast Multicast Anycast'],
  ['cable-kinds', 'Cables', 'Which cable for which distance?', 'network-media', 'Cat 5e, UTP Cat 6, UTP or STP Cat 6A, UTP or STP Cat 7 (Class F), STP Cat 8, shielded Coaxial cable Multimode fibre Single-mode fibre'],
  ['fibre-plugs', 'Plugs, slots and transceivers', 'What fits where?', 'network-media', 'RJ45 LC SC MPO APC polish SFP SFP+ Direct-attach copper'],
  ['ethernet-speeds', 'Ethernet, from 10 megabits upwards', 'Which speed needs which cable?', 'ethernet', '10 Mbit/s 100 Mbit/s 1 Gbit/s 2.5 and 5 Gbit/s 10 Gbit/s 25 and 40 Gbit/s 100 to 800 Gbit/s'],
  ['wifi-generations', 'Generations of Wi-Fi', 'What did each one add?', 'wifi-standards', 'Wi-Fi 4 Wi-Fi 5 Wi-Fi 6 Wi-Fi 6E Wi-Fi 7'],
  ['wifi-protection', 'Protection for Wi-Fi', 'Which mode is safe, and what does it still not do?', 'wireless-security', 'Open Enhanced Open WEP WPA WPA2 Personal WPA3 Personal WPA2 and WPA3 Enterprise'],
  ['ip-versions', 'IPv4 and IPv6', 'What really changed?', 'ipv4-ipv6', 'Length of an address Written as Header How a device gets one Finding a neighbour Addresses on one interface Usual subnet Cutting packets on the way Checksum in the header Sharing one address Broadcast'],
  ['special-addresses', 'Addresses with a meaning', 'What does this address tell me before I ask anyone?', 'ip-addressing', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 100.64.0.0/10 127.0.0.0/8 and ::1 169.254.0.0/16 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32 224.0.0.0/4 and ff00::/8 255.255.255.255 0.0.0.0 and :: 0.0.0.0/0 and ::/0 2000::/3 fe80::/10 fc00::/7, in use fd00::/8'],
  ['transport-protocols', 'TCP, UDP and QUIC', 'Which one for which work?', 'quic', 'Before the first data Lost data Order Slows down when the network is full Encryption Recognised by Smallest header Where it lives Good for'],
  ['routing-protocols', 'Routing protocols', 'What do routers tell each other?', 'dynamic-routing', 'RIP OSPF IS-IS EIGRP BGP'],
  ['dns-records', 'Records in the DNS', 'What can a name lead to?', 'dns', 'A AAAA CNAME MX TXT NS SOA PTR SRV CAA DS and DNSKEY'],
  ['http-methods', 'Methods of HTTP', 'What may be repeated without harm?', 'http-https', 'GET HEAD POST PUT PATCH DELETE OPTIONS'],
  ['status-codes', 'Status codes', 'Who made the mistake?', 'http-https', '200 201 204 301 and 308 302 and 307 304 400 401 403 404 429 500 502 503 504'],
  ['http-versions', 'Versions of HTTP', 'How do many requests share one connection?', 'http-https', 'HTTP/1.1 HTTP/2 HTTP/3'],
  ['web-servers', 'Boxes in front of a program', 'Which of them does what?', 'web-infrastructure', 'Forward proxy Reverse proxy Load balancer, layer 4 Load balancer, layer 7 API gateway Web server Application server'],
  ['tunnel-protocols', 'Tunnels', 'What is encrypted, and by whom?', 'vpn-tunnelling', 'WireGuard OpenVPN IPsec with IKEv2 L2TP GRE SSH port forwarding SOCKS proxy VXLAN'],
  ['private-ways', 'VPN, proxy, Tor and private network', 'What does each one hide, and from whom?', 'vpn-tunnelling', 'HTTPS alone VPN service Company VPN Proxy Tor Private network'],
  ['firewall-kinds', 'Firewalls and their relatives', 'What can each one see?', 'firewalls', 'Stateless filter Stateful firewall Next-generation firewall Web application firewall Firewall on the computer itself Intrusion detection (IDS) Intrusion prevention (IPS) Security groups in a cloud'],
  ['attacks-and-defences', 'Attacks, and what stops them', 'How do you notice it, limit it, prevent it?', 'network-defence', 'ARP spoofing DNS spoofing IP spoofing Man in the middle Session hijacking Rogue access point Evil twin Denial of service Distributed denial of service Port scanning Lateral movement'],
  ['server-roles', 'What servers do', 'Which server for which work?', 'servers', 'Web server Application server Database server File server Mail server Name server DHCP server Directory server Proxy server Media server Backup server Virtualization server'],
  ['service-models', 'IaaS, PaaS, SaaS', 'Who looks after what?', 'cloud-infrastructure', 'On your own premises IaaS, infrastructure PaaS, platform SaaS, software'],
  ['storage-models', 'Object, block and file storage', 'How do you ask for your data?', 'cloud-infrastructure', 'Object storage Block storage File storage'],
  ['cloud-names', 'The same idea in three clouds', 'What is it called there?', 'cloud-infrastructure', 'Private network Subnet Rules at the machine Virtual machine More and fewer machines by themselves Load balancer, layer 7 Load balancer, layer 4 Object storage Block storage File storage Separate buildings'],
  ['iot-radios', 'Radios for small devices', 'How far, how much, how long on one battery?', 'device-to-device', 'Bluetooth Low Energy Zigbee Thread Z-Wave Wi-Fi LoRaWAN NB-IoT LTE-M'],
  ['industrial-protocols', 'Languages of machines', 'Who speaks what in a factory?', 'industrial-networking', 'Modbus RTU Modbus TCP CAN PROFINET EtherCAT OPC UA MQTT TSN'],
]
export const networkTableList: (Pick<CompareTable, 'id' | 'name' | 'question' | 'topic'> & { words: string })[] = rows.map(([id, name, question, topic, words]) => ({ id, name, question, topic, words }))
export const hasNetworkTable = (id: string) => networkTableList.some((t) => t.id === id)
