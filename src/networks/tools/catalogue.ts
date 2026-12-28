import type { NetworkTool } from '../types'

type Row = [id: string, name: string, system: NetworkTool['system'], purpose: string, topic: string]
const rows: Row[] = [
  ['ping', 'ping', 'Linux and Windows', 'Does it answer, and how long does that take?', 'network-operations'],
  ['traceroute', 'traceroute', 'Linux', 'Which routers lie on the way?', 'data-across-internet'],
  ['tracert', 'tracert', 'Windows', 'Which routers lie on the way?', 'data-across-internet'],
  ['ip', 'ip', 'Linux', 'Which addresses, routes and neighbours does this computer have?', 'ip-addressing'],
  ['ipconfig', 'ipconfig', 'Windows', 'Which addresses does this computer have, and who gave them?', 'dhcp'],
  ['ifconfig', 'ifconfig', 'Linux', 'Which interfaces are there? The older way to ask.', 'ip-addressing'],
  ['arp', 'arp', 'Linux and Windows', 'Which hardware address belongs to which neighbour?', 'arp'],
  ['nslookup', 'nslookup', 'Linux and Windows', 'What does the name server answer?', 'dns'],
  ['dig', 'dig', 'Linux', 'What exactly does the name server answer, and for how long?', 'dns'],
  ['curl', 'curl', 'Linux and Windows', 'What does the web server send, line by line?', 'http-https'],
  ['wget', 'wget', 'Linux', 'Can this file be fetched?', 'http-https'],
  ['netstat', 'netstat', 'Linux and Windows', 'Which connections are open? The older way to ask.', 'tcp-udp'],
  ['ss', 'ss', 'Linux', 'Which ports are open, and in which state is each connection?', 'tcp-udp'],
  ['tcpdump', 'tcpdump', 'Linux', 'Which packets really pass this interface?', 'network-operations'],
  ['wireshark', 'Wireshark', 'Linux and Windows', 'What is inside these packets, layer by layer?', 'network-operations'],
  ['nmap', 'nmap', 'Linux and Windows', 'Which services does a machine of mine offer to the network?', 'network-defence'],
  ['mtr', 'mtr', 'Linux', 'Where on the way are packets lost, over several minutes?', 'network-performance'],
  ['iperf3', 'iperf3', 'Linux', 'How much can the line between two machines of mine carry?', 'network-performance'],
]
export const networkTools: Pick<NetworkTool, 'id' | 'name' | 'system' | 'purpose' | 'topic'>[] = rows.map(([id, name, system, purpose, topic]) => ({ id, name, system, purpose, topic }))
export const hasNetworkTool = (id: string) => networkTools.some((t) => t.id === id)
