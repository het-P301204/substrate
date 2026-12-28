import { cite } from '@/content/sources'
import { protocol } from './write'

export default [
  protocol('mqtt', [
    'A device connects to a broker, and names itself.',
    'It says which topics it wants to hear, such as `home/+/temperature`.',
    'A sensor publishes a message to a topic. It does not know who is listening.',
    'The broker passes the message to everyone whose subscription fits.',
    'If a device disappears without goodbye, the broker can publish a last message on its behalf.',
  ], [['Kind and flags, 1 byte', 'connect, publish, subscribe, ping. For publish also the level of delivery'], ['Remaining length, 1 to 4 bytes', 'how much follows'], ['Topic', 'a path with slashes'], ['Packet identifier, 2 bytes', 'for levels 1 and 2 only'], ['Payload', 'any bytes. The protocol does not look inside']],
  'For sensors, smart homes, vehicles and factories, also over bad lines.',
  'A broker without login shows everything to everyone who finds it. Use TLS, a login for each device, and rules for who may use which topic.',
  'If a device is thrown out again and again, two of them use the same name. If messages do not arrive, compare the topics letter by letter: upper and lower case differ.',
  [cite('mqtt5', 'Packets, topics and levels of delivery.'), cite('mosquitto', 'Settings of a common broker.')], '/lab/iot/mqtt-messaging'),
  protocol('coap', [
    'A client sends a request in one UDP packet: get this, put that.',
    'If it matters, it asks for confirmation, and repeats with growing pauses until one comes.',
    'The server answers, often together with the confirmation.',
    'A client can also ask to be told of every change.',
  ], [['Version, type, token length, 1 byte', 'confirmable or not'], ['Code, 1 byte', 'method, or answer such as 2.05, which means content'], ['Message ID, 2 bytes', 'finds repetitions'], ['Token, 0 to 8 bytes', 'joins answer and question'], ['Options and payload', 'path, format, data']],
  'For devices with little memory and little power, and inside Thread and some meters.',
  'Use DTLS or protected messages. Open servers can be misused to flood others, since a short question may bring a long answer.',
  'If answers come twice, a confirmation was lost. If nothing gets through NAT after a while, the device has been silent for too long.',
  [cite('coap', 'The message and its repetition.')], '/learn/iot-networks'),
  protocol('modbus', [
    'The controller sends a request: device 17, read three registers from number 107.',
    'All devices on the line hear it, and only the one that is addressed answers.',
    'It sends the values, two bytes for each register.',
    'If the request made no sense, it answers with an error code.',
    'Over Ethernet the same request travels in a TCP connection, with another header.',
  ], [['Device address, 1 byte', 'on a serial line: 1 to 247'], ['Function, 1 byte', '3 reads registers, 6 writes one, 16 writes several'], ['Data', 'first register, how many, or values'], ['CRC, 2 bytes', 'check sum, on a serial line'], ['Header over TCP, 7 bytes', 'transaction, protocol, length and unit, in place of address and check sum']],
  'For meters, pumps, drives, solar inverters and heating systems, since 1979.',
  'In its usual form there is no login and no encryption. Whoever reaches port 502 can write. Keep it in a closed network, and let others read through a gateway.',
  'Values that are off by one register, or have their halves swapped, are the commonest trouble: makers count from 0 or from 1, and order the two halves of a large number differently.',
  [cite('modbus', 'Functions and registers.'), cite('modbusTcp', 'The header over TCP, and port 502.')], '/learn/industrial-networks'),
  protocol('opc-ua', [
    'A client asks a server which ways of connecting it offers, and how each is protected.',
    'Both check each other’s certificates, and open a secure channel.',
    'The client opens a session, and walks through a tree of things: a machine, its parts, their values.',
    'It reads values together with unit, time and quality, or asks to be told of changes.',
    'In a second form, machines publish and others subscribe, over UDP or MQTT.',
  ], [['Message type, 3 characters', '`HEL`, `ACK`, `OPN`, `MSG`, `CLO`'], ['Size, 4 bytes', 'of this piece'], ['Secure channel', 'its number and the keys in use'], ['Service', 'browse, read, write, subscribe']],
  'Between machines, control rooms and offices, where a value should bring its meaning along.',
  'It offers signing and encryption. They have to be switched on, and unknown certificates have to be refused.',
  'If a connection is refused, look at the list of trusted certificates on both sides first, then at the clock.',
  [cite('opcua', 'What the architecture offers.')], '/learn/industrial-networks'),
]
