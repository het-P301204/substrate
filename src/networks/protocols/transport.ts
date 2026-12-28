import { cite } from '@/content/sources'
import { protocol } from './write'

export default [
  protocol('tcp', [
    'Three messages open the connection: each side names its first number, and confirms the other’s.',
    'Every byte has a number. The receiver confirms with the number of the byte it expects next.',
    'What is not confirmed in time is sent again. Three repeated confirmations for the same place trigger that earlier.',
    'The receiver says in every message how much more it can take. The sender also limits itself, and slows down when packets get lost.',
    'Each direction is closed by itself. The side that closed first waits a while, so that late packets cannot disturb a new connection.',
  ], [['Source and destination port, 2 + 2 bytes', 'which programs are talking'], ['Sequence number, 4 bytes', 'position of the first byte in this segment'], ['Acknowledgement number, 4 bytes', 'the next byte that is expected'], ['Header length and flags, 2 bytes', 'SYN, ACK, FIN, RST, PSH and others'], ['Window, 2 bytes', 'how much more fits, multiplied by a factor agreed at the start'], ['Check sum and urgent pointer, 2 + 2 bytes', 'damage, and a leftover'], ['Options, up to 40 bytes', 'largest segment, window factor, selective confirmation']],
  'For everything that must arrive completely: web pages, mail, files, databases.',
  'It has no encryption. TLS goes on top. Floods of half-open connections are met with SYN cookies and limits.',
  'No answer to SYN means a filter or a dead machine. An RST means that the machine lives, and nobody listens at that port. Many repetitions point to loss on the way.',
  [cite('tcp', 'Header, states and rules.'), cite('tcpCongestion', 'Slow start and congestion avoidance.'), cite('tcpSyn', 'Protection against half-open connections.')], '/visualizations/tcp-connection'),
  protocol('udp', [
    'A program hands over some data, with an address and a port.',
    'The system puts eight bytes in front, and sends it.',
    'Whatever arrives is handed to the program at that port, once, twice or not at all.',
    'If nobody listens there, the receiver usually sends an ICMP message back.',
  ], [['Source port, 2 bytes', 'where an answer should go'], ['Destination port, 2 bytes', 'which program it is for'], ['Length, 2 bytes', 'header and data'], ['Check sum, 2 bytes', 'optional in IPv4, required in IPv6 with few exceptions']],
  'For questions with one answer (DNS), for things that are useless when late (calls, games), and as a base for QUIC.',
  'A short question with a long answer can be misused to flood somebody whose address was forged. Services should answer only their own network, or keep answers short.',
  'Nothing tells you that a message is missing. Record at both ends and compare. A firewall that drops UDP does so silently.',
  [cite('udp', 'The whole protocol, on three pages.')], '/lab/networking/udp-messages'),
  protocol('quic', [
    'The client sends its first message in a UDP packet of at least 1,200 bytes. It already contains the beginning of TLS 1.3.',
    'After one round trip both have keys and can send. To a server it knows, a client can send its first data at once.',
    'Data travels in streams. Each stream has its own order, so a lost packet holds up only the streams whose data it carried.',
    'Packets have numbers that are never used twice. A repetition gets a new number, which makes measuring delay exact.',
    'The connection has a name of its own, the connection ID. It survives when a phone changes from Wi-Fi to the mobile network.',
  ], [['Form and type, 1 byte', 'long header for the beginning, short header afterwards'], ['Version, 4 bytes', 'in long headers only'], ['Connection ID, 0 to 20 bytes', 'which connection this is'], ['Packet number, 1 to 4 bytes', 'itself hidden by encryption'], ['Frames', 'pieces of streams, confirmations, limits. All encrypted, with 16 bytes of proof at the end']],
  'Under HTTP/3, in many large websites and apps, and for other uses that need several independent streams.',
  'Encryption cannot be switched off. Data that is sent before the handshake is complete can be replayed by others, so it should only ask for things that change nothing.',
  'If a network blocks UDP 443, browsers fall back to TCP without saying so. Monitoring tools see little, so use the measurements of the browser or the server.',
  [cite('quic', 'Packets, streams and connection IDs.'), cite('quicTls', 'How TLS is built in.'), cite('quicRecovery', 'Loss and congestion.')], '/visualizations/quic-and-tcp'),
  protocol('tls', [
    'The client says hello, and sends its half of a key exchange at once.',
    'The server answers with its own half. Both can now calculate the same secret, and nobody who listens can.',
    'From here on everything is encrypted. The server sends its certificate, and a signature over the conversation so far.',
    'The client checks the chain up to an authority it trusts, the name and the date.',
    'Both confirm that they saw the same handshake, and the data begins.',
  ], [['Content type, 1 byte', 'handshake, data, alert'], ['Version, 2 bytes', 'an old number, kept for the sake of old equipment'], ['Length, 2 bytes', 'of the record. At most 16 KB of data fit in'], ['Encrypted content', 'data, padding, and proof that nothing was changed']],
  'Under HTTPS, mail, databases, MQTT, VPNs, and inside QUIC.',
  'It protects content on the way, and proves the name. It does not say that the owner of the name is honest, and it does not hide which addresses talk to each other. Switch off everything older than 1.2.',
  'Read the exact warning. Expired, wrong name and unknown authority have three different causes. A wrong clock on the computer makes good certificates look bad.',
  [cite('tls', 'TLS 1.3, message by message.'), cite('nistTls', 'Which versions and settings to use.'), cite('pki', 'Certificates and how a chain is checked.')], '/visualizations/tls-handshake'),
]
