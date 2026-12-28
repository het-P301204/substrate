import { cite } from '@/content/sources'
import { protocol } from './write'

export default [
  protocol('rtp', [
    'A microphone delivers sound. A codec turns 20 milliseconds of it into some bytes.',
    'A header with a number and a time goes in front, and the packet is sent over UDP.',
    'The receiver collects packets for a moment, puts them in order, and plays them by their time.',
    'What is missing is filled in as well as possible. Nothing is sent again.',
    'A companion protocol (RTCP) reports now and then how much was lost.',
  ], [['Version and flags, 1 byte', 'version 2'], ['Marker and type of content, 1 byte', 'which codec'], ['Sequence number, 2 bytes', 'shows what is missing'], ['Time, 4 bytes', 'when to play it'], ['Source, 4 bytes', 'whose voice it is']],
  'In telephone systems, video meetings, and in browsers under the name WebRTC.',
  'The plain form can be listened to. SRTP encrypts it, and WebRTC always uses that.',
  'Broken speech means loss or jitter, and robot voices often the same. If only one side hears something, a firewall or NAT blocks the other direction.',
  [cite('rtp', 'The header and the companion protocol.'), cite('rtc', 'Media in browsers.')], '/lab/internet/tcp-or-udp'),
  protocol('rtsp', [
    'The player asks a camera what it can offer.',
    'The camera describes its streams: codec, size, address.',
    'The player sets up a transport for each stream, over UDP or inside the same TCP connection.',
    'It says play, pause or stop. Sound and pictures travel by RTP.',
  ], [['Request line', 'such as `PLAY rtsp://192.168.1.60/stream1 RTSP/2.0`'], ['`CSeq`', 'number of the request'], ['`Session`', 'which playback is meant'], ['`Transport`', 'ports, or channels inside the connection']],
  'For cameras and recorders. Films for the public use HTTP.',
  'Never open a camera’s port to the internet. Change the login it came with, and put cameras into a network of their own.',
  'If the player connects and shows nothing, the UDP packets of the pictures are blocked. Switch it to TCP.',
  [cite('rtsp', 'Version 2, methods and headers. Many cameras still speak version 1.')], '/learn/application-protocols'),
  protocol('sip', [
    'Your telephone tells its server where it can be reached at the moment.',
    'Somebody calls. An invitation goes to the server, and from there to you.',
    'Your telephone rings, and says so. When you pick up, it answers with 200.',
    'Both now know the other’s address, port and codec, and the sound travels directly or through a relay.',
    'One side says goodbye, and the other confirms.',
  ], [['Request line', 'such as `INVITE sip:ada@example.com SIP/2.0`'], ['`Via`', 'the way the answer has to take'], ['`From`, `To`, `Call-ID`', 'which call this is'], ['Body', 'addresses, ports and codecs for the sound']],
  'In telephone systems of companies and providers, and inside mobile networks.',
  'Open telephone systems are found quickly and misused for expensive calls. Use TLS, strong passwords, and a limit on destinations.',
  'It rings, and nobody hears anything: the call is set up by SIP, but the sound (RTP) does not get through. Look at NAT and firewall.',
  [cite('sip', 'Requests, answers and the course of a call.')], '/learn/application-protocols'),
]
