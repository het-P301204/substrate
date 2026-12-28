import type { Fault } from '../types'

export default {
  id: 'firewall-blocking',
  title: 'Something is blocked',
  report: '“The web page of the new server opens on the server itself, and from nowhere else.”',
  diagram: {
    label: 'A computer reaches a server through a switch. On the server, a firewall stands in front of the web program.',
    nodes: { pc: ['Your computer 10.0.5.40', 0, 0, 'machines'], sw: ['Switch', 1, 0, 'connection'], fw: ['Firewall on the server', 2, 0, 'connection'], web: ['Web program, port 8080', 3, 0, 'code'], ssh: ['Remote login, port 22', 3, 1, 'code'] },
    links: ['pc<>sw', 'sw<>fw', 'fw<>web', 'fw<>ssh'],
    frames: [{ name: 'Server 10.0.5.20', from: [2, 0], to: [3, 1] }],
  },
  tests: [
    { id: 'ping', name: 'Ping the server', command: 'ping -c 4 10.0.5.20', output: '4 packets transmitted, 4 received, 0% packet loss, time 3052ms', says: 'Address and way are right. A ping says nothing about a port, though.', helps: 'some' },
    { id: 'outside', name: 'Ask for the page from your computer', command: 'curl -m 5 -I http://10.0.5.20:8080/', output: 'curl: (28) Connection timed out after 5002 milliseconds', says: 'Silence, not a refusal. A closed port answers at once with “connection refused”. Silence means that something swallows the packets.', helps: 'much' },
    { id: 'local', name: 'Ask for it on the server', command: 'curl -I http://10.0.5.20:8080/', output: 'HTTP/1.1 200 OK\nServer: nginx\nContent-Type: text/html', says: 'The program runs and answers, even under the address that others use.', helps: 'some' },
    { id: 'listen', name: 'Ask the server which ports are open', command: 'ss -ltn', output: 'State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port\nLISTEN  0       128           0.0.0.0:22          0.0.0.0:*\nLISTEN  0       511           0.0.0.0:8080        0.0.0.0:*', says: '0.0.0.0 means “on all interfaces”. With 127.0.0.1 in this place the program itself would be the cause: it would listen only to its own machine.', helps: 'much' },
    { id: 'login', name: 'Log in to the server from your computer', command: 'ssh ada@10.0.5.20', output: 'ada@10.0.5.20’s password:', says: 'Port 22 on the same machine answers. So the way is open for one port and not for the other. Somebody makes a difference between them.', helps: 'much' },
    { id: 'capture', name: 'Watch on the server whether anything arrives', command: 'sudo tcpdump -n -c 3 port 8080', output: '10:14:07.1021 IP 10.0.5.40.51622 > 10.0.5.20.8080: Flags [S], seq 3310, length 0\n10:14:08.1187 IP 10.0.5.40.51622 > 10.0.5.20.8080: Flags [S], seq 3310, length 0\n10:14:10.1346 IP 10.0.5.40.51622 > 10.0.5.20.8080: Flags [S], seq 3310, length 0', says: 'The question arrives three times and gets no answer. The network in between is innocent. What stops it sits on the server, between the interface and the program.', helps: 'much' },
    { id: 'rules', name: 'Read the rules of the server’s firewall', command: 'sudo nft list ruleset', output: 'chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    iif "lo" accept\n    icmp type echo-request accept\n    tcp dport 22 accept\n}', says: 'Everything is dropped unless it is listed. Ping, remote login and the machine itself are. Port 8080 is not.', helps: 'much' },
  ],
  causes: [
    { text: 'The program listens only on 127.0.0.1.', why: 'A good guess, and the commonest other cause. Here the list shows 0.0.0.0. Besides, the answer would then be “refused” and not silence.' },
    { text: 'The switch or a cable is faulty.', why: 'Ping and login work over the same cable, and the recording shows that the questions arrive.' },
    { text: 'The web program has crashed.', why: 'It answers with 200 on the server.' },
    { text: 'The firewall on the server has no rule for port 8080.', right: true, why: 'The packets arrive, the program is ready, and the list of permitted ports ends at 22. On the server itself it works, because its own traffic is allowed by the rule for `lo`.' },
    { text: 'The name of the server is wrong.', why: 'All attempts used the address.' },
  ],
  repair: 'Add one rule that lets port 8080 in, and only from the network that needs it. Test from your computer and from a network that should not get in. Then save the rules, so that they are still there after a restart. Do not switch the firewall off “for a moment”.',
  path: ['Silence from outside, an answer on the server.', 'Another port on the same machine works: somebody tells them apart.', 'The program listens everywhere, so it must be the firewall. Its rules confirm it.'],
  prevent: 'Write the ports a service needs into its description, and create the rule together with the service. Let a check from outside run after every change.',
  topic: 'firewalls',
  lab: '/lab/networking/firewall-rules',
} satisfies Fault
