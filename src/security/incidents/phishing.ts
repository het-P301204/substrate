import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'phishing',
  title: 'A mail that asks for a password',
  alert: 'Three people reported the same mail',
  severity: 'medium',
  summary: 'On a Tuesday morning, three employees press “Report” on the same message. It says that the mailbox is full and asks them to sign in again. Did anybody do it?',
  start: 8 * 60 + 12,
  events: [
    { id: 'arrive', at: 0, source: 'Mail server', host: 'mail.northwind.example', text: '23 messages accepted from help@northwind-bakery.example. Subject: “Your mailbox is full”. The sender’s domain passes its own checks.', matters: true, why: 'The company’s domain is northwind.example. The one with “-bakery” belongs to somebody else, and its checks only prove that it really is that other domain.' },
    { id: 'news', at: 3, source: 'Mail server', host: 'mail.northwind.example', text: '38 messages accepted from news@flour-mill.example. Subject: “Prices for January”.', matters: false, why: 'A supplier’s newsletter that comes every month. Many recipients alone are no sign of anything.' },
    { id: 'click1', at: 9, source: 'Web proxy', host: 'SHOP2-PC-01', user: 'shop2', text: 'Opened login.northwind-bakery.example, as two others had done before. 1 page read, nothing sent.', matters: true, why: 'Three people clicked, looked, and left. No password went out, but the address of the false page is now known.' },
    { id: 'backup', at: 14, source: 'Backup', host: 'BKP-01', text: 'Nightly backup finished 40 minutes later than usual. 0 errors.', matters: false, why: 'The end of the year brings more invoices. A late backup without errors has nothing to do with a mail.' },
    { id: 'click2', at: 17, source: 'Web proxy', host: 'OFF-PC-03', user: 'office', text: 'Opened login.northwind-bakery.example. A form was sent, 412 bytes.', matters: true, why: 'This is the line that decides everything. A form went to the false page, so the password of the office account has to be counted as stolen.' },
    { id: 'typo', at: 20, source: 'Sign-in log', host: 'mail.northwind.example', user: 'shop1', text: 'Wrong password, then a correct one 12 seconds later. Address 192.168.20.14, shop 1.', matters: false, why: 'One mistake and a success, from the usual place, on the usual computer. That is a typing error.' },
    { id: 'report1', at: 22, source: 'Report button', host: 'mail.northwind.example', user: 'bakery-lead', text: '“This looks odd. We never call it a mailbox.”', matters: true, why: 'The first report comes 22 minutes after the mail. People who report are the fastest sensor that a small company has.' },
    { id: 'signin', at: 24, source: 'Sign-in log', host: 'mail.northwind.example', user: 'office', text: 'Correct password from 203.0.113.61. Second factor asked for, no answer.', matters: true, why: 'Seven minutes after the form was sent, somebody uses the password from an unknown address. The second factor stops them.' },
    { id: 'report2', at: 26, source: 'Report button', host: 'mail.northwind.example', user: 'accounts', text: '“Is this from IT?”', matters: true, why: 'The second report. With one more, the alarm is raised.' },
    { id: 'scan', at: 27, source: 'Printer', host: 'PRN-OFFICE', text: 'Scan sent as mail to office@northwind.example.', matters: false, why: 'The printer sends scans all day, from its own address inside the company.' },
    { id: 'report3', at: 29, source: 'Report button', host: 'mail.northwind.example', user: 'shop1', text: 'Reported without a comment.', matters: true, why: 'With the third report the pattern is clear: the same message went to many.' },
    { id: 'signin2', at: 31, source: 'Sign-in log', host: 'mail.northwind.example', user: 'office', text: 'Correct password from 203.0.113.61, four more times. Second factor asked for each time, no answer.', matters: true, why: 'They keep asking, in the hope that the person presses “Yes” to be left in peace. It is the last moment to act.' },
    { id: 'vpn', at: 33, source: 'VPN', host: 'FW-01', user: 'it-admin', text: 'Signed in from 198.51.100.20 with a second factor.', matters: false, why: 'The administrator works from home on Tuesdays, and this is the address of that home line.' },
    { id: 'update', at: 36, source: 'Endpoint protection', host: 'OFF-PC-03', text: 'New definitions installed.', matters: false, why: 'This happens several times a day. That it is the same computer is chance.' },
  ],
  decisions: [
    { phase: 'triage', question: 'What do you find out first?', answers: [
      { text: 'Who got it, who opened the link, who sent the form', right: true, why: 'The three lists are different, and each needs another measure. The proxy and the mail server answer within minutes.' },
      { text: 'Who is behind the domain northwind-bakery.example', why: 'It may be of interest later. It protects no account now, and the answer is often a stolen name.' },
      { text: 'Whether the three people who reported it had clicked', why: 'Those who report are rarely the ones who fell for it. The person you need to know about has said nothing.' },
    ] },
    { phase: 'containment', question: 'The office account sent the form. What comes first?', answers: [
      { text: 'Write to everybody that nobody should click', why: 'Useful as the third step. But the password is being tried at this very moment, and a mail to all takes time to be read.' },
      { text: 'Switch off the mail server until all is clear', why: 'This stops forty people from working, and does not make the stolen password worthless.' },
      { text: 'Reset its password and end its sessions', right: true, why: 'It makes what was stolen worthless. Ending the sessions matters as well, because a session that is already open can outlive the old password.' },
    ] },
    { phase: 'eradication', question: 'What has to go, so that it does not begin again in an hour?', answers: [
      { text: 'The office computer: wipe it and set it up again from the image', why: 'Nothing was downloaded or started. The password was given away on a web page, and the computer is not the problem.' },
      { text: 'The mail in 23 mailboxes, and the way to the page', right: true, why: 'Nineteen people have not opened the link yet. Remove the message, block the domain at the proxy, and look for rules that forward mail.' },
      { text: 'The accounts of the four people who opened the link', why: 'Opening a page gave nothing away here. Locking people out teaches them not to report next time.' },
    ] },
    { phase: 'recovery', question: 'When may the office account work normally again?', answers: [
      { text: 'After a new password, with a check of its second factor and its mail rules', right: true, why: 'Intruders like to add a phone of their own or a silent forwarding rule. If both lists are clean, the person can work.' },
      { text: 'After a week, to be on the safe side', why: 'Waiting checks nothing. A forwarding rule would still be there after a week.' },
      { text: 'At once. The second factor has stopped them', why: 'It stopped these attempts. Whether something was changed can only be seen by looking.' },
    ] },
    { phase: 'lessons', question: 'What would have helped most?', answers: [
      { text: 'A list of employees who clicked, for the staff meeting', why: 'After that nobody reports anything any more, and you lose your fastest sensor.' },
      { text: 'A longer password for every account', why: 'The longest password can be typed into a false page.' },
      { text: 'Sign-in with passkeys', right: true, why: 'A passkey is tied to the real address. On another domain the browser does not even offer it.' },
    ] },
  ],
  story: 'Somebody registered a domain that looks like the company’s, copied its sign-in page and wrote to 23 addresses that stand on the website and in old mails. Four people opened the link and one, in a hurry, typed the password. Seven minutes later it was tried. A second factor held the door, and five requests on the phone went unanswered, because the person was serving a customer. Had they pressed “Yes” once, the intruder would have read the company’s invoices. From the first mail to the reset it took 41 minutes, and 22 of them passed before the first report.',
  techniques: [{ id: 'T1566.002', name: 'Phishing: Spearphishing Link' }, { id: 'T1078.004', name: 'Valid Accounts: Cloud Accounts' }, { id: 'T1621', name: 'Multi-Factor Authentication Request Generation' }],
  prevent: ['Passkeys or security keys, which refuse to work on a false page.', 'Until then a second factor with a number to type in, so that nobody can confirm by accident.', 'A mark on every mail that comes from outside.', 'A rule that everybody knows: IT never asks for a password by mail.'],
  detect: ['A button for reporting, and thanks for every report, also for the wrong ones.', 'An alarm when a new domain looks almost like your own.', 'An alarm for a correct password without a second factor, several times in a row.'],
  topic: 'incident-response',
  references: [cite('cisaPhishing', 'How such messages look, and why reporting helps.'), cite('cisaMfa', 'Which second factors hold against a false page.'), cite('nist80061', 'How response fits into the management of risks.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
