import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'compromised-endpoint',
  title: 'A computer that talks too much',
  alert: 'Regular connections to an unknown address',
  severity: 'high',
  summary: 'No protection program complains. But one computer calls the same address every sixty seconds, day and night. What is it saying?',
  start: 13 * 60,
  events: [
    { id: 'beat1', at: 0, source: 'Firewall', host: 'OFF-PC-05', text: '192.168.10.45 to 203.0.113.140, port 443, 412 bytes out, 1,020 bytes in.', matters: true, why: 'A single line like a thousand others. Only the next ones make it interesting.' },
    { id: 'beat2', at: 1, source: 'Firewall', host: 'OFF-PC-05', text: 'The same again: 412 bytes out, 1,020 bytes in.', matters: true, why: 'Same address, same size, one minute later. People do not work like that. Programs do.' },
    { id: 'update', at: 3, source: 'Firewall', host: 'OFF-PC-03', text: '192.168.10.43 to 198.51.100.200, port 443, 310 MB in.', matters: false, why: 'A large amount in one go, from the update service of the maker. Loud, but harmless.' },
    { id: 'clock', at: 8, source: 'Firewall', host: 'DC-01', text: '192.168.30.10 to 198.51.100.123, port 123, 76 bytes out and in, every 64 seconds.', matters: false, why: 'Regular as well, and quite right: the server sets its clock. Port 123 is the protocol for time.' },
    { id: 'quiet', at: 15, source: 'Endpoint protection', host: 'OFF-PC-05', text: 'No findings. Last scan today.', matters: false, why: 'It knows nothing about this program. “Nothing found” and “nothing there” are two different sentences.' },
    { id: 'night', at: 22, source: 'Report', host: 'FW-01', text: 'Last 7 days: OFF-PC-05 made 9,870 connections to 203.0.113.140, also at night and on Sunday.', matters: true, why: 'Seven days have 10,080 minutes. So it was almost one a minute, for a whole week. On Sunday nobody was in the office.' },
    { id: 'name', at: 25, source: 'Name server', host: 'DC-01', text: 'The name cdn-static.example points to 203.0.113.140. First asked for 7 days ago, by this one computer only.', matters: true, why: 'A name that looks like any delivery network. But a real one would be asked for by all computers, and not only since last week.' },
    { id: 'music', at: 27, source: 'Firewall', host: 'OFF-PC-07', text: 'Steady stream to a music service, 160 kbit/s for 3 hours.', matters: false, why: 'Long and even, but an ordinary radio programme from a known service.' },
    { id: 'task', at: 31, source: 'Windows log', host: 'OFF-PC-05', user: 'orders', text: 'Seven days ago: “invoice-viewer.exe” was entered in the list of programs that start at sign-in.', matters: true, why: 'The same day on which the connections began. Two traces that share a date usually share a cause.' },
    { id: 'file', at: 34, source: 'Endpoint protection', host: 'OFF-PC-05', text: '“invoice-viewer.exe” is unsigned, and exists on no other computer of the company.', matters: true, why: 'A rare file without a signature is no proof. Together with date and connections it becomes one.' },
    { id: 'usb', at: 38, source: 'Endpoint protection', host: 'OFF-PC-05', text: 'Mouse connected.', matters: false, why: 'The old one was broken.' },
    { id: 'share', at: 50, source: 'File server log', host: 'FS-01', user: 'orders', text: '212 files read in the folder “Customers”.', matters: true, why: 'The person at this desk opens perhaps twenty customer files a day. 212 in one minute is not a person.' },
    { id: 'big', at: 52, source: 'Firewall', host: 'OFF-PC-05', text: '192.168.10.45 to 203.0.113.140: 48 MB out within two minutes.', matters: true, why: 'For the first time much goes out. It fits the 212 files that were read just before. Now the incident also concerns the data of other people.' },
    { id: 'camera', at: 55, source: 'Firewall', host: 'CAM-02', text: 'Connection from the device network to the servers refused.', matters: false, why: 'The camera looks for its recorder, which moved last week. The refusal is right, and the setting is wrong.' },
  ],
  decisions: [
    { phase: 'triage', question: 'What makes the regular connections suspicious?', answers: [
      { text: 'That they are encrypted', why: 'Nearly everything is encrypted today. Port 443 is the most ordinary port there is.' },
      { text: 'The mixture: one computer, a new name, equal sizes, day and night', right: true, why: 'Each point alone has harmless reasons. Together they describe a program that reports for duty and waits for orders.' },
      { text: 'That they are regular', why: 'The clock of the server is just as regular. Many good programs ask for news at fixed times.' },
    ] },
    { phase: 'triage', question: 'You block the address at the firewall now. What could go wrong?', answers: [
      { text: 'Nothing. That can only help', why: 'It helps a little, and warns the other side. Many such programs have a second address.' },
      { text: 'The program may change its address, and you lose sight of it', right: true, why: 'Find out first how far it goes. Then act on everything at once. When data is leaving, as at 13:52, the time for watching is over.' },
      { text: 'The office can no longer send any mail to its customers and suppliers', why: 'This one address has nothing to do with mail.' },
    ] },
    { phase: 'containment', question: 'At 13:52 much goes out. What now?', answers: [
      { text: 'Isolate the computer, block the address, lock the account “orders”', right: true, why: 'All three in the same minute: the program, the way out, and the rights with which it read the files.' },
      { text: 'Ask the person at the computer to close all programs, and then to restart it', why: 'The program is in no window, starts again by itself, and the restart erases the memory.' },
      { text: 'Copy the traffic for another day, to have more evidence', why: 'You have enough evidence. Every hour costs further customer data.' },
    ] },
    { phase: 'eradication', question: 'The computer is isolated. What do you look for elsewhere?', answers: [
      { text: 'Other computers with a slow connection to the internet', why: 'The connections were tiny. Nobody would have noticed them by the speed.' },
      { text: 'The name, the address and the file, on every computer', right: true, why: 'Three marks, one search. If they turn up nowhere else, one new installation solves the problem.' },
      { text: 'All unsigned programs in the whole company, to delete them', why: 'There are dozens, and most do useful work. You would stop the bakery and still not know more.' },
    ] },
    { phase: 'recovery', question: 'Files about customers have left the company. What follows?', answers: [
      { text: 'Nothing, as long as nobody asks', why: 'In many countries the law asks. In the European Union an authority must usually be told within 72 hours of becoming aware.' },
      { text: 'A notice on the website when all is over', why: 'Too late, and it does not reach those concerned.' },
      { text: 'Find out which data it was, and get legal advice today', right: true, why: 'The log of the file server names the 212 files. With that list, somebody who knows the law can decide who has to be told, and by when.' },
    ] },
    { phase: 'lessons', question: 'It ran for a week. What would have shown it on the first day?', answers: [
      { text: 'Scanning all computers twice a day instead of once', why: 'The scan did not know the program. Twice nothing is still nothing.' },
      { text: 'A daily list of new names that only one computer asks for', right: true, why: 'In a company of this size the list is short. A person reads it in five minutes.' },
      { text: 'A faster firewall with room for more connections at a time', why: 'It saw and recorded everything. Nobody read it.' },
    ] },
  ],
  story: 'A week earlier the person who takes orders had installed a “viewer” to open an invoice. It did open invoices. It also asked an address outside every minute whether there was work. This is called a beacon. For seven days there was none. Then came the order to collect the folder “Customers”. The firewall had written down every single connection. The alarm came only when somebody added a rule that counts equal connections.',
  techniques: [{ id: 'T1204.002', name: 'User Execution: Malicious File' }, { id: 'T1547.001', name: 'Boot or Logon Autostart Execution: Registry Run Keys / Startup Folder' }, { id: 'T1071.001', name: 'Application Layer Protocol: Web Protocols' }, { id: 'T1039', name: 'Data from Network Shared Drive' }, { id: 'T1041', name: 'Exfiltration Over C2 Channel' }],
  prevent: ['Only programs from a list may be installed, and asking for another one is quick and friendly.', 'Each account sees only the folders that its work needs. “Orders” did not need all customers.', 'Computers reach the internet through a proxy that refuses names that are only a few days old.'],
  detect: ['Count connections of equal size and distance.', 'List names that only one computer asks for.', 'An alarm when an account reads far more files than usual.'],
  topic: 'security-operations',
  references: [cite('cisaLog', 'Which logs help to find intruders who use ordinary means.'), cite('nistIds', 'What a detector sees, and how often it is wrong.'), cite('nist80061r2', 'Choosing how to contain an incident, with evidence in mind. The guide has since been replaced by its third revision.'), cite('gdpr', 'The duty to report a breach within 72 hours, in Article 33.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
