import type { FaultSummary } from '../types'

type Row = [id: string, title: string, report: string, topic: string]
const rows: Row[] = [
  ['no-internet', 'No internet', '“Nothing loads, on any device in the house. The Wi-Fi symbol is full.”', 'network-operations'],
  ['dns-failure', 'Names do not work', '“No website opens, but my game is still connected.”', 'dns'],
  ['wrong-gateway', 'A wrong gateway', '“I can print, and I can open the file server. Nothing outside the office works, and only on my computer.”', 'ip-addressing'],
  ['ip-conflict', 'Two devices, one address', '“It works for a few minutes, then it stops, then it works again.”', 'dhcp'],
  ['packet-loss', 'Packets go missing', '“Calls break up into pieces. Websites are slow, but they do load.”', 'network-performance'],
  ['high-latency', 'Everything takes too long', '“In the evening every click takes a second. The speed test says that all is well.”', 'network-performance'],
  ['wifi-interference', 'Wi-Fi that comes and goes', '“In the kitchen the video stops again and again. Next to the router it is perfect.”', 'interference'],
  ['firewall-blocking', 'Something is blocked', '“The web page of the new server opens on the server itself, and from nowhere else.”', 'firewalls'],
  ['mtu-problem', 'Small things work, large ones do not', '“Since we use the VPN I can log in to the server, but the moment a long list appears it hangs.”', 'nat'],
]
export const faults: FaultSummary[] = rows.map(([id, title, report, topic]) => ({ id, title, report, topic }))
export const getFault = (id: string) => faults.find((f) => f.id === id)
export const faultHref = (f: { id: string }) => `/networks/troubleshoot/${f.id}`
