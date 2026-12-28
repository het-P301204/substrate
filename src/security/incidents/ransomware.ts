import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'ransomware',
  title: 'Files that cannot be opened',
  alert: 'Thousands of files renamed within minutes',
  severity: 'critical',
  summary: 'Saturday, ten past four in the morning. On the file server the names of files change, hundreds every second. In two hours the first batch has to go out.',
  start: 3 * 60 + 22,
  events: [
    { id: 'vpn', at: 0, source: 'VPN', host: 'FW-01', user: 'extern-heating', text: 'Signed in from 198.51.100.33. No second factor, exception from 2024.', matters: true, why: 'An account for the company that looks after the heating. The exception was meant for one afternoon.' },
    { id: 'mill', at: 4, source: 'Device network', host: 'OVEN-01', text: 'Preheating started by the timetable.', matters: false, why: 'As on every Saturday.' },
    { id: 'rdp', at: 7, source: 'Windows log', host: 'BKP-01', user: 'svc-backup', text: 'Remote desktop session from the address of the VPN.', matters: true, why: 'The backup account never works at a screen. Somebody has found its password, on a server that the heating company was able to reach.' },
    { id: 'scan', at: 13, source: 'Network sensor', host: 'SW-02', text: 'BKP-01 asked 60 machines whether they share files.', matters: true, why: 'Looking for everything that can be reached. The backup server may reach everything, and that is why it was chosen.' },
    { id: 'clean', at: 20, source: 'File server log', host: 'FS-01', user: 'svc-clean', text: '1,960 files deleted in “Temporary”.', matters: false, why: 'The nightly cleaning. Many deletions in a short time, and all of them in order.' },
    { id: 'vss', at: 31, source: 'Windows log', host: 'FS-01', user: 'svc-backup', text: 'All shadow copies deleted.', matters: true, why: 'Shadow copies are earlier versions of files. Whoever deletes all of them does not want anybody to go back. This is the last warning before the real thing.' },
    { id: 'stop', at: 33, source: 'Windows log', host: 'FS-01', user: 'svc-backup', text: 'Services stopped: database, mail archive, backup agent.', matters: true, why: 'Files that a running program keeps locked cannot be overwritten. So the programs that hold them are stopped first.' },
    { id: 'till', at: 40, source: 'Updates', host: 'SHOP1-TILL', text: 'Restarted after an update.', matters: false, why: 'Planned for Saturday night. No connection with the server.' },
    { id: 'ren', at: 48, source: 'File server log', host: 'FS-01', user: 'svc-backup', text: '9,300 files changed and renamed within 60 seconds. New ending: “.locked”.', matters: true, why: 'This raises the alarm. At this speed all 400,000 files will be encrypted in three quarters of an hour.' },
    { id: 'note', at: 49, source: 'File server log', host: 'FS-01', user: 'svc-backup', text: 'File “READ_ME.txt” created in 212 folders.', matters: true, why: 'The demand. It says how to pay, and claims that data was copied as well.' },
    { id: 'bak', at: 52, source: 'Backup', host: 'BKP-01', text: 'The copy on the second drive cannot be read.', matters: true, why: 'That drive was always connected. What is always connected is encrypted along with the rest.' },
    { id: 'offsite', at: 54, source: 'Backup', host: 'cloud store', text: 'Copy of Friday, 23:10, complete. Protected against change for 30 days.', matters: false, why: 'Not a part of the attack, but the best line of the night. This copy cannot be deleted by anybody, not even by the administrator.' },
    { id: 'shop', at: 57, source: 'Telephone', host: 'shop 1', text: '“The till says that it cannot find the server.”', matters: true, why: 'A consequence of the stopped database, not a second attack. It shows how far the harm already reaches.' },
    { id: 'cam', at: 59, source: 'Device network', host: 'CAM-01', text: 'Recording runs.', matters: false, why: 'The camera works, because it lives in a network of its own.' },
  ],
  decisions: [
    { phase: 'triage', question: 'Files are being renamed at this moment. What do you find out first?', answers: [
      { text: 'Which family of ransomware it is', why: 'It helps later, perhaps there is even a free tool. Now every minute costs 9,300 files.' },
      { text: 'Which machine does it, and with which account', right: true, why: 'Both stand in the log of the file server: BKP-01, `svc-backup`. This tells you what to cut off.' },
      { text: 'How much is being demanded, and until when', why: 'A question for the management in an hour. It stops nothing.' },
    ] },
    { phase: 'containment', question: 'It is ten past four. What do you do?', answers: [
      { text: 'Restart the file server and hope that it stops', why: 'The files are changed over the network by another machine. After the restart it goes on.' },
      { text: 'Cut off the server network at the switch', right: true, why: 'One step, and nothing reaches the files any more. Leave the machines running: the memory of BKP-01 may hold traces that a shutdown would erase.' },
      { text: 'Start restoring the files from the cloud, since that copy is good', why: 'Into a network in which it is still raging. The restored files would be the next ones.' },
    ] },
    { phase: 'containment', question: 'How do you talk to each other from now on?', answers: [
      { text: 'By mail, as always, so that everything is written down', why: 'The intruder may be reading along. A guide by the American agency CISA advises against it for this reason.' },
      { text: 'By phone, and somebody keeps the notes', right: true, why: 'Assume that everything that hangs on the network has ears, until the opposite is proven.' },
      { text: 'Not at all, until it is clear what has happened', why: 'The bakers arrive at five and will switch everything on.' },
    ] },
    { phase: 'eradication', question: 'What has to be gone before the first file comes back?', answers: [
      { text: 'Every server that was reached, and every password', right: true, why: 'The servers are set up again, and the passwords changed, including those of the services and of the directory. Otherwise the same person comes back tomorrow with the same key.' },
      { text: 'The files with the ending “.locked”, to make room for the good ones', why: 'Keep them. Some months later a tool to decrypt them may appear, and until then they are evidence.' },
      { text: 'The account “extern-heating”', why: 'It was the way in, and it must go. But by now the intruder has better ones.' },
    ] },
    { phase: 'recovery', question: 'In which order do you restore?', answers: [
      { text: 'By size, the small systems first, because that gives quick successes', why: 'Good for the mood. But shop and ovens wait for something else.' },
      { text: 'Everything at the same time, to save as many hours as possible', why: 'The line and the people are not enough for that, and mistakes creep in.' },
      { text: 'Directory first, then the orders and tills, then the rest', right: true, why: 'Without the directory nobody can sign in. After that comes what the company lives on. This list is made in quiet times.' },
    ] },
    { phase: 'lessons', question: 'What saved the company?', answers: [
      { text: 'The copy that nobody can change or delete', right: true, why: 'It lost five hours of work instead of twelve years of it. Everything else only decided how long it took.' },
      { text: 'The quick alarm at 04:10', why: 'It saved most of the files on the server. But without the copy the lost ones would be gone.' },
      { text: 'The second drive in the backup server', why: 'It was encrypted along with the rest. A copy that is always connected is no backup.' },
    ] },
  ],
  story: 'An old account of a service company, its password known from a leak elsewhere, an exception without an end: that was the door. On the backup server the password of a powerful account lay in a script. From there it took 41 minutes to the first encrypted file. The hour was no accident: on a Saturday before dawn nobody looks at a screen. The bakery sold bread that Saturday with a cash box and paper. On Monday evening the most important systems were back, a week later the rest. Nothing was paid. Paying guarantees neither the key nor the silence.',
  techniques: [{ id: 'T1133', name: 'External Remote Services' }, { id: 'T1078.002', name: 'Valid Accounts: Domain Accounts' }, { id: 'T1552.001', name: 'Unsecured Credentials: Credentials In Files' }, { id: 'T1021.001', name: 'Remote Services: Remote Desktop Protocol' }, { id: 'T1490', name: 'Inhibit System Recovery' }, { id: 'T1489', name: 'Service Stop' }, { id: 'T1486', name: 'Data Encrypted for Impact' }],
  prevent: ['One copy that is offline or cannot be changed, and a rehearsal of the restore twice a year.', 'A second factor for every way in from outside, without exceptions. If there must be one, it carries an end date.', 'The accounts of service companies are open only while somebody works, and reach only their own device.', 'The backup server pulls the data. No other machine may write to it, and its account may not sign in at a screen.'],
  detect: ['An alarm when shadow copies are deleted. It would have come 17 minutes before the first encrypted file.', 'An alarm when a service account opens a session at a screen.', 'A few bait files on the server that nobody has a reason to change.'],
  topic: 'incident-response',
  references: [cite('cisaRansomware', 'The checklist for the first hours: isolate, talk on other channels, keep evidence, restore in order.'), cite('nist80061', 'How response and recovery are prepared.'), cite('nist80034', 'Which systems come back first, decided beforehand.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
