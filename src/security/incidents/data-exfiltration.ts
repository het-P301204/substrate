import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'data-exfiltration',
  title: 'Too much going out',
  alert: 'Forty gigabytes sent to a storage service at night',
  severity: 'high',
  summary: 'On an ordinary night the company sends about two gigabytes, nearly all of it a backup. Last night it was forty-two. The account belongs to somebody who handed in their notice last week.',
  start: 21 * 60 + 40,
  events: [
    { id: 'vpn', at: 0, source: 'VPN', host: 'FW-01', user: 'recipes', text: 'Signed in from 203.0.113.201 with a second factor. Known laptop OFF-LT-11.', matters: true, why: 'Correct in every respect: right password, right phone, right laptop. No rule about foreign sign-ins helps here.' },
    { id: 'baker', at: 6, source: 'Sign-in log', host: 'SHOP2-TILL', user: 'till2', text: 'Signed out. End of the day.', matters: false, why: 'Shop 2 closes later than shop 1. This is its usual hour.' },
    { id: 'read1', at: 9, source: 'File server log', host: 'FS-01', user: 'recipes', text: '3,400 files opened in “Recipes”, 1,900 in “Purchasing”, 700 in “Customers”.', matters: true, why: 'The account may read all three folders. But on ordinary days it opens about thirty files, and never any in “Customers”.' },
    { id: 'zip', at: 38, source: 'Endpoint protection', host: 'OFF-LT-11', user: 'recipes', text: 'An archive program wrote 8 files of 5 GB each, protected with a password.', matters: true, why: 'Packing is useful for tidying up as well. A password on it means that nobody is supposed to see what is inside.' },
    { id: 'backup', at: 50, source: 'Backup', host: 'BKP-01', text: '1.9 GB sent to the backup in the cloud.', matters: false, why: 'Every night, at this time, to this address, about this much.' },
    { id: 'up1', at: 55, source: 'Web proxy', host: 'OFF-LT-11', user: 'recipes', text: 'Upload to files.cloudshelf.example begins. Private account, not that of the company.', matters: true, why: 'A normal storage service that many people use at home. The proxy lets it through, because nobody ever decided otherwise.' },
    { id: 'dist', at: 71, source: 'Updates', host: 'WSUS-01', text: '12 GB loaded from the maker for next week’s updates.', matters: false, why: 'Large, but the other way: in, not out. The direction matters more than the amount.' },
    { id: 'mail', at: 88, source: 'Mail log', host: 'mail.northwind.example', user: 'recipes', text: '14 messages forwarded to a private address.', matters: true, why: 'A second way out, by the same person, on the same evening.' },
    { id: 'cam', at: 102, source: 'Device network', host: 'CAM-02', text: '600 MB sent to the recorder.', matters: false, why: 'Stays inside the building. Every night the same.' },
    { id: 'up2', at: 214, source: 'Web proxy', host: 'OFF-LT-11', user: 'recipes', text: 'Upload finished: 40 GB in 2 hours 39 minutes.', matters: true, why: 'That is about 34 Mbit/s without a break. The size fits the eight archives exactly.' },
    { id: 'end', at: 219, source: 'VPN', host: 'FW-01', user: 'recipes', text: 'Signed out.', matters: true, why: 'The whole evening took less than four hours, and it was one working session of one person.' },
    { id: 'clean', at: 260, source: 'File server log', host: 'FS-01', user: 'svc-clean', text: '2,100 files deleted in “Temporary”.', matters: false, why: 'The nightly cleaning. Files older than 30 days.' },
    { id: 'report', at: 560, source: 'Report', host: 'FW-01', text: 'Last 24 hours: 42 GB sent out. Average of the last 30 days: 2.1 GB.', matters: true, why: 'Twenty times as much as usual. A single comparison with the average, and it stands out.' },
    { id: 'hr', at: 575, source: 'Staff office', host: 'by telephone', text: 'The owner of the account “recipes” leaves the company in three weeks.', matters: false, why: 'Important, but no proof. Most people who leave take nothing with them. It says whom to ask, not what happened.' },
  ],
  decisions: [
    { phase: 'triage', question: 'Which comparison says most?', answers: [
      { text: 'This account last night, compared with the same account on other days', right: true, why: 'Thirty files on ordinary days, six thousand last night, and a folder that it had never opened before.' },
      { text: 'This account, compared with all others in the company', why: 'Accounts do different work. The backup account sends gigabytes every night, and that is its job. Between different kinds of work a comparison says little. Between different kinds of work a comparison says little.' },
      { text: 'The amount sent out, compared with the speed of the line', why: 'It only shows that the line was able to do it.' },
    ] },
    { phase: 'triage', question: 'Whom do you tell first?', answers: [
      { text: 'The colleague, and ask what that was about', why: 'If it is what it looks like, traces would disappear. If not, you have accused somebody without need.' },
      { text: 'The team in which the person works, so that they can keep an eye open', why: 'A suspicion is not news. It may be wrong, and it stays with the person all the same.' },
      { text: 'The management, the staff office and a lawyer', right: true, why: 'Investigating a person is subject to rules, and in some countries the staff council has a say. Few know of it, and it is written down.' },
    ] },
    { phase: 'containment', question: 'What is stopped at once?', answers: [
      { text: 'The laptop, by deleting everything on it from afar', why: 'That destroys the only evidence, and perhaps the only complete copy of the archives.' },
      { text: 'The account and its sessions, and the way to that storage service', right: true, why: 'Nothing further goes out. The laptop is collected as it is, and its drive is copied.' },
      { text: 'All storage services, and all access from home, for the whole company', why: 'Forty people would stand still because of one account. That is out of proportion.' },
    ] },
    { phase: 'eradication', question: 'The files lie in a private account outside. How do you get them back?', answers: [
      { text: 'Sign in there with the password that the browser on the laptop has stored', why: 'That is entering somebody else’s account. It is forbidden, even if the files are yours.' },
      { text: 'By lawyer: demand the return, and ask the service to preserve the data', right: true, why: 'Services have a procedure for this. Technology cannot bring back what has left.' },
      { text: 'Not at all. What is gone is gone', why: 'In fact much can be done as long as the files have not been passed on. Hours count.' },
    ] },
    { phase: 'recovery', question: 'What has to be cleared up before the case is closed?', answers: [
      { text: 'Whether the 700 customer files contained personal data', right: true, why: 'They did: names, addresses, allergies. Then a duty to report may exist, with a deadline that has already begun.' },
      { text: 'Whether the recipes can be protected by a patent quickly', why: 'A question for another day. It protects no customer.' },
      { text: 'Whether the 2,100 deleted files can be brought back', why: 'They were rubbish. The cleaning runs every night.' },
    ] },
    { phase: 'lessons', question: 'Which change is worth most?', answers: [
      { text: 'Forbid work from home', why: 'It would have been just as easy in the office, with a USB drive.' },
      { text: 'Read the mails of everybody who hands in their notice', why: 'Mostly forbidden, always poisonous, and it would have missed the upload.' },
      { text: 'Rights by task, and a daily limit for uploads that raises an alarm', right: true, why: 'Without the folder “Customers” the damage would have been smaller. With an alarm at five gigabytes the evening would have ended after twenty minutes.' },
    ] },
  ],
  story: 'The recipe developer was moving to a competitor and wanted to “take along their own work”. It became three folders, because the account had collected rights over eight years and nobody had ever taken one away. No protection was broken that evening. That makes this kind of case so hard to see: every single action was allowed. Only the amount, the hour and the destination were not usual. The service kept the files locked at the request of the lawyer, and they were deleted there two weeks later.',
  techniques: [{ id: 'T1078.002', name: 'Valid Accounts: Domain Accounts' }, { id: 'T1039', name: 'Data from Network Shared Drive' }, { id: 'T1560.001', name: 'Archive Collected Data: Archive via Utility' }, { id: 'T1567.002', name: 'Exfiltration Over Web Service: Exfiltration to Cloud Storage' }],
  prevent: ['Rights follow the task, and are checked once a year and at every change of job.', 'One storage service for the company, and a decision about all others.', 'A calm conversation with everybody who leaves, about what belongs to whom.'],
  detect: ['Compare each account with its own past.', 'An alarm when much more goes out than usual, with the direction taken into account.', 'Marks on sensitive files, so that a system for data loss prevention can recognise them.'],
  topic: 'enterprise-security',
  references: [cite('msDlp', 'How a system for data loss prevention recognises sensitive files.'), cite('cisaLog', 'Why each account is compared with its own ordinary days.'), cite('nist80086', 'Collecting evidence in a way that holds later.'), cite('gdpr', 'When and to whom a breach has to be reported.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
