import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'suspicious-login',
  title: 'A sign-in from nowhere',
  alert: 'Sign-in from an unusual place, without a second factor',
  severity: 'high',
  summary: 'The account of the bookkeeper signs in at six in the morning, from an address that nobody knows, over an old way into the mailbox. The password was right.',
  start: 5 * 60 + 38,
  events: [
    { id: 'spray1', at: 0, source: 'Sign-in log', host: 'mail.northwind.example', text: 'Wrong password for 31 accounts, one attempt each, from 198.51.100.77 within 90 seconds.', matters: true, why: 'One attempt for each account keeps below every limit for a single account. Only a view across all accounts shows it.' },
    { id: 'till', at: 4, source: 'Sign-in log', host: 'SHOP1-TILL', user: 'till1', text: 'Signed in at the till. Shop 1.', matters: false, why: 'The shop opens at six. The till signs in at this time on every weekday.' },
    { id: 'spray2', at: 11, source: 'Sign-in log', host: 'mail.northwind.example', text: 'Wrong password for 30 accounts, one attempt each, from 198.51.100.77.', matters: true, why: 'One account fewer than before. Which one is missing?' },
    { id: 'good', at: 11, source: 'Sign-in log', host: 'mail.northwind.example', user: 'bookkeeper', text: 'Correct password from 198.51.100.77. Protocol: IMAP. No second factor asked for.', matters: true, why: 'The missing account. The old mail protocol asks only for a name and a password, so the second factor was never in the way.' },
    { id: 'oven', at: 15, source: 'Device network', host: 'OVEN-02', text: 'Program “rye, 48 loaves” started.', matters: false, why: 'The first batch of the day.' },
    { id: 'read', at: 16, source: 'Mail log', host: 'mail.northwind.example', user: 'bookkeeper', text: '1,140 messages fetched in 5 minutes, folder “Invoices”.', matters: true, why: 'Nobody reads that fast. A mail program does so on its first day, and so does somebody who copies a mailbox.' },
    { id: 'phone', at: 21, source: 'Sign-in log', host: 'mail.northwind.example', user: 'owner', text: 'Sign-in from 203.0.113.190, another country. Second factor confirmed. Known phone.', matters: false, why: 'The owner is at a trade fair, and it stands in the calendar. An unusual place with a known phone and a second factor is explained quickly.' },
    { id: 'rule', at: 27, source: 'Mail log', host: 'mail.northwind.example', user: 'bookkeeper', text: 'New rule: messages with “invoice” or “bank” go to the folder “RSS” and are marked as read.', matters: true, why: 'This hides answers from the real bookkeeper. It is the preparation for a false invoice.' },
    { id: 'patch', at: 33, source: 'Updates', host: 'FS-01', text: 'Restarted after an update.', matters: false, why: 'Planned for this hour, and it stands on the list of changes.' },
    { id: 'send', at: 41, source: 'Mail log', host: 'mail.northwind.example', user: 'bookkeeper', text: 'Reply to customer@cafe.example in an old conversation: “Please note our new bank account.”', matters: true, why: 'The real aim. The mail comes from the right address, in a real conversation, so the customer has no reason to doubt it.' },
    { id: 'expired', at: 48, source: 'Sign-in log', host: 'FS-01', user: 'svc-scan', text: 'Password expired. 14 failed attempts in a row.', matters: false, why: 'The scanner’s account has an old password and tries again every few seconds. That is a job for the morning, not an attack.' },
    { id: 'work', at: 82, source: 'Sign-in log', host: 'FIN-LT-07', user: 'bookkeeper', text: 'Signed in at the laptop in the office. Second factor confirmed.', matters: true, why: 'The real person begins work. The same account was active in two places within the hour, and one of them was not the bookkeeper.' },
    { id: 'usb', at: 85, source: 'Endpoint protection', host: 'FIN-LT-07', user: 'bookkeeper', text: 'USB drive connected, known device.', matters: false, why: 'The weekly copy of the cash book, on a drive that is registered.' },
    { id: 'alarm', at: 88, source: 'Alarm', host: 'mail.northwind.example', user: 'bookkeeper', text: 'Rule “two places at once” raised an alarm.', matters: true, why: 'A good rule, but 77 minutes late. The first pattern, many accounts from one address, had no rule at all.' },
  ],
  decisions: [
    { phase: 'triage', question: 'What tells you most quickly whether this was the bookkeeper?', answers: [
      { text: 'Send the bookkeeper a mail and ask', why: 'The intruder reads this mailbox. You would warn them, and they might answer.' },
      { text: 'Look up in which country the address is registered', why: 'Such maps are often wrong, and a rented server can stand anywhere. The owner’s sign-in today is unusual too, and genuine.' },
      { text: 'Call the bookkeeper on the phone', right: true, why: 'A call goes round the mailbox. “I was asleep at six” settles it.' },
    ] },
    { phase: 'containment', question: 'The bookkeeper was asleep. What do you do now?', answers: [
      { text: 'Lock the account, end its sessions, and switch off the old protocol', right: true, why: 'Locking stops new sign-ins. Sessions that are already open can live on, so they are ended separately. The second measure closes the way by which the other 30 accounts could be next.' },
      { text: 'Block the address 198.51.100.77 at the mail server and at the firewall', why: 'Fine as an extra. The next attempt comes from another address, and the password would still be valid.' },
      { text: 'Watch for a while, to learn what they are after', why: 'You know it already: a false bank account is on its way to a customer. Every minute counts.' },
    ] },
    { phase: 'containment', question: 'And the customer who was told about a new bank account?', answers: [
      { text: 'Write to them in the same conversation that it was a mistake', why: 'From which address will they believe you now? The conversation is exactly what is no longer trustworthy.' },
      { text: 'Call them on a number that you had before', right: true, why: 'A call to a known number is a second way that the intruder does not control. The list of sent mails shows who else has to be called.' },
      { text: 'Wait until the internal work is done', why: 'Money that has been sent is hard to get back. The first hours decide.' },
    ] },
    { phase: 'eradication', question: 'What has to be removed besides the access?', answers: [
      { text: 'The hidden mail rule, and any other rule, phone or app that was added', right: true, why: 'All of these survive a new password. Look at the list of the account itself, not only at the log.' },
      { text: 'All 1,140 messages that were fetched', why: 'They have been copied. Deleting the originals harms only you.' },
      { text: 'The laptop FIN-LT-07', why: 'It was switched off at the time. The intruder went straight to the mail server.' },
    ] },
    { phase: 'recovery', question: 'How does the bookkeeper get back to work?', answers: [
      { text: 'With the old password, now that the address of the intruder is blocked', why: 'It was guessed once, and it is on a list by now.' },
      { text: 'With a new password and a second factor on every way in', right: true, why: 'It was guessable, or it was in an old leak. With a second factor on every way in, a guessed password alone would no longer have been enough.' },
      { text: 'With a new account under another name', why: 'Customers and programs know the old one. It is much work, and the new account would be guessed the same way.' },
    ] },
    { phase: 'lessons', question: 'Which rule would have raised the alarm first?', answers: [
      { text: 'More than 5 wrong passwords for one account', why: 'Each account saw only one attempt in each round. This rule stays silent.' },
      { text: 'Every sign-in outside office hours', why: 'A bakery starts at five. This rule would ring every day, and soon nobody would listen.' },
      { text: 'Wrong passwords for more than 10 accounts from one address', right: true, why: 'It would have rung in the second minute, before a single password was right.' },
    ] },
  ],
  story: 'Somebody took a list of the company’s addresses and tried two or three common passwords on all of them. This is called password spraying. Thirty accounts held. The bookkeeper had chosen the name of a season and a year. The company did use a second factor, but the mail server still accepted the old protocol IMAP with only a name and a password, so nobody asked for one, and it was still open because a retired scanner had once needed it. The intruder copied the invoices, hid the answers with a rule, and changed one bank account in one mail. The customer was called at 07:35 and had not paid yet.',
  techniques: [{ id: 'T1110.003', name: 'Brute Force: Password Spraying' }, { id: 'T1078.004', name: 'Valid Accounts: Cloud Accounts' }, { id: 'T1114.002', name: 'Email Collection: Remote Email Collection' }, { id: 'T1564.008', name: 'Hide Artifacts: Email Hiding Rules' }],
  prevent: ['Switch off old sign-ins that take only a name and a password.', 'Refuse passwords that stand on lists of common or leaked ones.', 'A rule for money: a new bank account is confirmed by a call to a known number.', 'Two people for every payment above a certain amount.'],
  detect: ['Count wrong passwords by address, across all accounts.', 'An alarm for new rules that hide or forward mail.', 'An alarm when an account is active in two places that are too far apart.'],
  topic: 'enterprise-security',
  references: [cite('nist63b', 'Which passwords to refuse, and why a second factor matters.'), cite('cisaMfa', 'Second factors, and the order of their strength.'), cite('cisaLog', 'Which sign-in events are worth keeping.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
