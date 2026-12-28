import { cite } from '@/content/sources'
import type { Incident } from '../types'

export default {
  id: 'cloud-credentials',
  title: 'A key in a public place',
  alert: 'Cloud key used from an unknown address',
  severity: 'critical',
  summary: 'The web shop runs in a rented cloud. A program uses the key of the shop, but from an address that has never appeared before, and it begins by asking who it is.',
  start: 16 * 60 + 2,
  events: [
    { id: 'push', at: 0, source: 'Code platform', host: 'northwind/shop-demo', user: 'web-developer', text: 'New public project, 41 files. One of them is called “.env”.', matters: true, why: 'Files with this name usually hold settings and passwords. In a public project anybody can read them, and programs look for such files all day.' },
    { id: 'deploy', at: 3, source: 'Cloud log', host: 'shop', user: 'web-deploy', text: 'New version of the shop started, from the company’s address 192.0.2.44.', matters: false, why: 'Every Thursday a new version goes out. The address is that of the office.' },
    { id: 'who', at: 9, source: 'Cloud log', host: 'shop', user: 'web-deploy', text: 'Asked: “Which account am I?” From 203.0.113.99.', matters: true, why: 'Nine minutes after the publication. The shop knows who it is. Only somebody who has just found a key asks this.' },
    { id: 'pay', at: 10, source: 'Shop', host: 'shop', text: '32 orders, 1 payment refused.', matters: false, why: 'Usual for a Thursday afternoon.' },
    { id: 'list', at: 12, source: 'Cloud log', host: 'shop', user: 'web-deploy', text: '180 questions within a minute: servers, stores, users, regions. 121 refused.', matters: true, why: 'Somebody is trying all doors. The many refusals are a warning sign, and also good news: the key may not do everything.' },
    { id: 'scan', at: 14, source: 'Web server', host: 'shop', text: 'Many requests for pages that do not exist, from 198.51.100.8.', matters: false, why: 'Background noise of the internet. Every public server sees this every hour. It has nothing to do with the key.' },
    { id: 'store', at: 15, source: 'Cloud log', host: 'shop', user: 'web-deploy', text: 'Store “shop-images”: 2,300 files listed, 0 fetched.', matters: true, why: 'Pictures of cakes. They looked, and were not interested.' },
    { id: 'run', at: 19, source: 'Cloud log', host: 'region overseas', user: 'web-deploy', text: '16 large machines with graphics processors started, in a region that the company never uses.', matters: true, why: 'Such machines calculate cryptocurrency, at somebody else’s cost. A region that nobody watches is chosen on purpose.' },
    { id: 'cert', at: 21, source: 'Certificate', host: 'shop', text: 'New certificate for shop.northwind.example, valid for 90 days.', matters: false, why: 'Renewed automatically, as planned.' },
    { id: 'key2', at: 23, source: 'Cloud log', host: 'shop', user: 'web-deploy', text: 'Tried to create a new user with administrator rights. Refused.', matters: true, why: 'They wanted a second key, in case the first is blocked. That would have made everything harder.' },
    { id: 'key3', at: 24, source: 'Cloud log', host: 'shop', user: 'web-deploy', text: 'Created a second access key for “web-deploy”. Succeeded.', matters: true, why: 'The account was allowed to do this to itself. Whoever blocks only the first key locks the wrong door.' },
    { id: 'cost', at: 41, source: 'Cost alarm', host: 'account', text: 'Expected cost of the day: 40 times the usual amount.', matters: true, why: 'In many companies this alarm is the first and only one. It comes 22 minutes after the machines were started.' },
    { id: 'bot', at: 44, source: 'Code platform', host: 'northwind/shop-demo', text: 'Automatic notice: “This project contains a key.”', matters: true, why: 'True and helpful, and it names the cause. But it comes 44 minutes after the publication.' },
    { id: 'backup', at: 47, source: 'Cloud log', host: 'shop', user: 'svc-backup', text: 'Copy of the database written, from within the cloud.', matters: false, why: 'Another account, its usual work, its usual place.' },
  ],
  decisions: [
    { phase: 'triage', question: 'What proves that it is not the shop itself?', answers: [
      { text: 'The number of requests', why: 'On busy days the shop sends more. Numbers alone prove little.' },
      { text: 'The address, the question “who am I?”, and a region that nobody uses', right: true, why: 'Each of the three would be odd. Together they leave no room for a harmless explanation.' },
      { text: 'That 121 requests were refused by the cloud', why: 'After a careless change the shop’s own program can run into refusals as well.' },
    ] },
    { phase: 'containment', question: 'What do you do in the first minute?', answers: [
      { text: 'Delete the project from the code platform', why: 'It was public for more than half an hour, and it has been copied. Deleting it changes nothing about the key.' },
      { text: 'Deactivate both keys of “web-deploy”', right: true, why: 'The one from the file, and the one that was made at 16:26. Deactivate them, but do not delete them: then the log still knows whose they were. The shop itself keeps running, because it uses a role of its own.' },
      { text: 'Close the whole cloud account until the matter has been cleared up', why: 'The shop would be gone, and with it Christmas. And blocked accounts are hard to examine.' },
    ] },
    { phase: 'containment', question: 'Sixteen machines are running overseas, at your cost. What now?', answers: [
      { text: 'Stop them, and keep a copy of one of their drives', right: true, why: 'Stopping ends the cost. The copy shows what they did, and helps in the talk with the provider about the bill.' },
      { text: 'Delete them all at once, together with their drives and settings', why: 'Quick, and nobody can later say what ran on them.' },
      { text: 'Let them run, to find out who is behind it', why: 'You would pay for that by the minute, and learn nothing.' },
    ] },
    { phase: 'eradication', question: 'What do you look for in the log now?', answers: [
      { text: 'All changes by this account, in every region', right: true, why: 'Users, keys, roles, machines, rules. The log of the cloud writes down every change of this kind. Who read which file is recorded only if that was switched on beforehand. Look at the regions that you do not use, too.' },
      { text: 'All requests of the web server during the last 24 hours, by address', why: 'The attack never touched the web server. It went to the controls of the cloud.' },
      { text: 'Who in the team made the mistake', why: 'You know it already, and it repairs nothing.' },
    ] },
    { phase: 'recovery', question: 'How does the new version get to the cloud from now on?', answers: [
      { text: 'With a new key, in a file that is better hidden', why: 'The next copy, the next laptop, the next project: a key in a file always finds its way out.' },
      { text: 'By hand, from the administrator’s computer', why: 'Then the most powerful account is used every week.' },
      { text: 'With a role that lasts a few minutes', right: true, why: 'The pipeline takes it on, does its work, and it expires. There is no lasting key any more. What does not exist cannot be published.' },
    ] },
    { phase: 'lessons', question: 'What kept the damage small?', answers: [
      { text: 'That the provider noticed it', why: 'Providers do help, but you cannot count on it. In the division of duties, the keys are yours to look after.' },
      { text: 'That the account had few rights', right: true, why: '121 refusals. With administrator rights the database would have been gone as well, along with the copies.' },
      { text: 'That there was a cost alarm', why: 'It helps, but it comes when the cost is already there.' },
    ] },
  ],
  story: 'The developer wanted to show a friend how the shop is built, and published a copy. The file “.env” went along. Programs search new public projects for keys without a pause, so nine minutes were enough. The key could start machines, and that was the damage: sixteen of them for half an hour. The database lay behind another role, and the log had been kept in a second account that this key could not reach. From the publication to the block it took 49 minutes. The next day nobody at the company had a lasting key any more.',
  techniques: [{ id: 'T1552.001', name: 'Unsecured Credentials: Credentials In Files' }, { id: 'T1078.004', name: 'Valid Accounts: Cloud Accounts' }, { id: 'T1580', name: 'Cloud Infrastructure Discovery' }, { id: 'T1098.001', name: 'Account Manipulation: Additional Cloud Credentials' }, { id: 'T1535', name: 'Unused/Unsupported Cloud Regions' }, { id: 'T1496.001', name: 'Resource Hijacking: Compute Hijacking' }],
  prevent: ['Roles with short-lived access instead of lasting keys.', 'A check on the developer’s computer that refuses to store a key in a project.', 'Few rights for each account, and none to create keys.', 'Regions that you do not need are switched off.'],
  detect: ['An alarm when a key is used from a new address.', 'An alarm for the first machine in an unused region.', 'A cost alarm at twice the usual amount.', 'The log of all requests goes to a separate account.'],
  topic: 'cloud-security',
  references: [cite('awsIam', 'Why roles are preferred to lasting keys.'), cite('awsCloudtrail', 'What the log of a cloud account records.'), cite('gitleaks', 'A check that finds keys before they are published.'), cite('owaspSecrets', 'How secrets are kept, handed out and replaced.'), cite('attack', 'The names and numbers of the techniques.')],
} satisfies Incident
