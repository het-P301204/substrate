import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'risk-and-governance',
  intro: {
    what: 'How an organisation puts its dangers in order, decides what to do about each, writes the decision down, and shows others that it keeps to it.',
    why: 'A list of dangers is quickly made and never complete. The hard part is to say which of them gets the money this year, and which one you will live with.',
    problem: 'Risks are estimates about the future. They can be made to look exact with numbers, and they can be hidden behind a certificate. Both are common, and both are worse than an honest “we do not know”.',
    where: 'In every company that keeps data for others, in hospitals and power stations, and in the questionnaire that a large customer sends to a small supplier.',
    engineer: 'Governance sounds like paper. At its best it is one page that says who decides, who owns which risk, and what happens when a rule gets in the way. Without it, the loudest person decides.',
  },
  simple: [
    { type: 'statement', text: 'You have 2,000 euros and three leaks in the roof. Which one do you repair?' },
    'You would look at two things. How often does it rain in at this place? And what stands below it: an empty shelf, or the piano? The leak above the piano comes first, even if it only drips in a storm. This is all that the word **risk** means: how likely, and how bad.',
    'Then there are four things you can do. You can repair the leak. You can move the piano, so that nothing stands under it any more. You can pay an insurance, so that somebody else bears the cost. Or you put a bucket there and live with it. All four are sensible answers. It depends on the leak.',
    'After the repair the risk is smaller, and it is not gone. The new tile may break as well. What is left over has a name, **residual risk**, and it needs an owner: somebody who knows about it and says “yes, we can live with that”.',
    'In a company this becomes a little more formal, because many roofs belong to many people. Somebody has to keep a list. Somebody has to decide how much rain is acceptable. And somebody from outside may want to see that you really look after the roof, before they put their own piano into your house. For this there are standards, audits and certificates.',
    'A certificate shows that somebody checked how you work. It does not show that no water will ever come in.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Inherent risk', body: 'The risk before any protection, or before the one you are thinking about.' },
      { name: 'Residual risk', body: 'The risk that is left with the protections in place.', term: 'residual-risk' },
      { name: 'Risk appetite', body: 'How much risk an organisation is willing to bear to reach its goals. The people at the top decide this, and nobody else can.' },
      { name: 'Risk owner', body: 'The person who has to answer for a risk. It is somebody with a budget, rarely somebody from the computer department.' },
      { name: 'Policy', body: 'A short rule with a reason and a name under it: what holds here, and for whom.' },
      { name: 'Control', body: 'What makes the risk smaller: technical, organisational or physical.', term: 'control' },
      { name: 'Audit', body: 'Somebody independent compares what is written with what is done.' },
      { name: 'Management system', body: 'The way in which all of this is planned, done, checked and improved, again and again. For information security it is called ISMS.' },
    ] },
    { type: 'table', id: 'risk-answers' },
    'Governance is the frame around it. It answers who may decide what, how decisions are written down, and how the people at the top learn whether it works. The NIST framework gave it a function of its own, “govern”, when version 2.0 appeared in 2024, and placed it in the middle of the other five.',
  ],
  inside: [
    'Follow one risk of Northwind Bakery through the whole process. The bakery has forty people, two shops, an office, and a program for orders without which nothing gets delivered. The numbers are invented, and the way of working is real.',
    { type: 'walk', title: 'One risk, from the idea to the signature', diagram: {
      label: 'A risk moves from the list to an estimate, to a choice of controls, to the owner who signs, and into watching, while the management sets the limits and an auditor looks on.',
      nodes: { top: ['Management', 0, 0, 'machines'], list: ['Risk register', 1, 0, 'logic'], rate: ['Estimate', 2, 0, 'logic'], choose: ['Choice of controls', 3, 0, 'logic'], audit: ['Auditor from outside', 0, 1, 'connection'], watch: ['Watching', 1, 1, 'logic'], owner: ['Risk owner', 2, 1, 'machines'], work: ['Daily work', 3, 1, 'code'] },
      links: ['top>list: limits', 'list>rate', 'rate>choose', 'choose>work', 'work>owner: evidence', 'owner>watch', 'watch>list', 'audit>watch'],
      frames: [{ name: 'Inside the bakery', from: [1, 0], to: [3, 1] }],
    }, steps: [
      { title: 'Name it as a sentence', body: '“A harmful program encrypts the order server, and we cannot deliver for eight days.” It has a cause, an event and a consequence.', technical: '“Ransomware” alone is a threat, no risk. Without the consequence nobody can rate it, and without the cause nobody can choose a control.', at: ['list'] },
      { title: 'Rate it as it is', body: 'Likelihood 3 of 5, harm 5 of 5. That makes 15, one of the highest entries.', technical: 'Likelihood 3 of 5, harm 5 of 5, product 15. The scale must be described in words. Here 3 means “once in three to ten years”, 5 means “threatens the business”. Otherwise everyone counts on a scale of their own.', at: ['rate'] },
      { title: 'Choose an answer', body: 'The bakery reduces it: a copy that cannot be deleted from the network, a second factor, and updates within two weeks. It also asks for an offer from an insurer.', technical: 'Ask for each control which of the two numbers it changes. A second factor and quick updates lower the likelihood. A copy that cannot be deleted from the network leaves the likelihood alone and lowers the harm from eight days to two.', at: ['choose', 'work'] },
      { title: 'Rate again', body: 'Likelihood 2, harm 3. What remains is 6. The rule of the management says: above 9 something must be done, up to 9 the owner may accept.', technical: 'Likelihood 2, harm 3, product 6. The limit set by the management is 9, so the owner may accept. This second rating is only justified when the copy was restored as a test. Until then the residual risk is an intention.', at: ['rate', 'owner'] },
      { title: 'Sign it', body: 'The head of the shops, who loses the money if it happens, accepts the remaining 6 for one year. Their name and the date stand in the list.', technical: 'The head of the shops accepts the remaining 6 for one year, with name and date. An acceptance without an end date becomes permanent by forgetting.', at: ['owner', 'watch'] },
      { title: 'Look again', body: 'In spring a new shop is added with its own till. The entry is opened again, because the world has changed. An auditor later asks to see the restore test, and not the policy about it.', technical: 'A new shop with its own till reopens the entry. Evidence is what counts in an audit: a dated record made while working, no document written the evening before.', at: ['audit', 'watch', 'list'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Colours can deceive.** Many companies use a square with green, yellow and red fields. That is good for a conversation and bad for arithmetic. Two risks in the same red field can be very different: one costs a thousand euros each month, the other ruins you once in fifty years. Use the colours to begin talking, and then ask for the story behind each.',
      '**Money makes it clearer.** Think of a year as a hundred years. If something happens once in ten years and costs 60,000 euros, it costs 6,000 euros a year on average. If a protection for 900 euros a year brings the harm down to 9,000 euros, the average is 900 euros a year instead of 6,000. You pay 900 and save 5,100. That is worth it. A protection for 8,000 would not be.',
      '**But the average never happens.** Nine years nothing burns, and in the tenth everything does. A company that would not survive the one bad year must not be comforted by an average. For such risks you ask: could we bear it at all?',
      '**Others carry your risks in their pockets.** The bakery’s wages are calculated by an office in the next town, and its orders lie with a cloud service. If they stop, the bakery stops. So before a contract you ask a few questions: what do you do if it breaks, when do you tell us, and how do we get our data back?',
      '**Rules that nobody can follow are no rules.** If a policy demands a new password every month, people write it on a note. The best policy is short, gives a reason, and offers a way to ask for an exception.',
      '**Plan for the bad day.** Which work must run again first, and how long can it wait? For a bakery, ordering flour matters after hours, the website after days, the photo archive after months. Writing this down on a quiet afternoon is most of the work that experts call business continuity.',
    ),
    ...technically(
      '**Qualitative scales.** NIST SP 800-30 describes risk assessment with five levels, from very low to very high, for likelihood and impact, and combines the two in a table. The levels are ranks. A 4 is more than a 2, and nobody has shown that it is twice as much. Multiplying ranks is a habit that sorts a list, with errors in the middle of it. Do not add up the scores of several risks.',
      '**Quantitative estimates.** In the classic form, the expected loss of a year is the loss from one event times the number of events in a year. The value of a control is the loss that it removes, less its price:',
      { type: 'formula', tex: 'V = (f_0 L_0 - f_1 L_1) - C', inputs: [
        { symbol: 'f_0', name: 'events per year, before', unit: '1/year', min: 0.01, max: 2, value: 0.1, log: true },
        { symbol: 'L_0', name: 'loss from one event, before', unit: '€', min: 1000, max: 500000, value: 60000, log: true },
        { symbol: 'f_1', name: 'events per year, with the control', unit: '1/year', min: 0.01, max: 2, value: 0.1, log: true },
        { symbol: 'L_1', name: 'loss from one event, with the control', unit: '€', min: 100, max: 500000, value: 9000, log: true },
        { symbol: 'C', name: 'price of the control per year', unit: '€', min: 100, max: 50000, value: 900, log: true },
      ], result: { symbol: 'V', name: 'value of the control per year', unit: '€', of: (v) => v.f_0 * v.L_0 - v.f_1 * v.L_1 - v.C }, say: (v, r) => `Expected loss falls from ${Math.round(v.f_0 * v.L_0).toLocaleString('en-GB')} to ${Math.round(v.f_1 * v.L_1).toLocaleString('en-GB')} euros a year. ${r > 0 ? 'On average the control pays for itself.' : 'On average it costs more than it saves. That can still be right if one bad year would end the company, or if a law demands it.'}` },
      'All inputs are guesses, so vary them. If the answer stays positive when the frequency is three times smaller, the decision is robust. If it turns with a small change, say so in the report. Ranges are more honest than a figure with two decimals.',
      '**Times that decide the architecture.** The recovery time objective, RTO, says how long a system may be unavailable. The recovery point objective, RPO, says how far back in time the last usable data may lie. With a nightly copy you can lose up to 24 hours of data, whatever RPO the policy states. If the business can lose one hour, the technique has to change, and so does the price. Both come from an analysis of the business and not from the person who runs the servers.',
      '**The ISMS cycle.** ISO/IEC 27001 states requirements for the management system: context, leadership, risk assessment and treatment, competence, internal audit, review by management, improvement. An accredited body can certify it, for a stated scope. Always read the scope: a certificate for one data centre says nothing about the office. ISO/IEC 27002 explains controls and how to apply them. Nobody is certified against it. ISO/IEC 27005 gives guidance on risk management. The texts have to be bought, so this lesson describes them from the public descriptions of certified organisations.',
      '**The others answer other questions.** The NIST framework describes outcomes, leaves the way open, and has four tiers for describing how an organisation deals with risk. The CIS Controls say what to do first, in 18 groups. SOC 2 is a report by an auditor about a service provider, meant for its customers, and no certificate. PCI DSS is a set of contractual requirements for everybody who accepts, transmits or stores card data. OWASP SAMM measures how a team builds software. They overlap, and mapping tables exist, but fulfilling one does not mean fulfilling another.',
      { type: 'table', id: 'standards' },
      '**The certificate of your provider is not yours.** Two large cloud providers say this openly about their own ISO certificates: you can use them in your assessment, and you still answer for your part.',
      '**Risk that comes with a supplier.** Rate a supplier by two things: what could they do to you, through access or through standing still, and could you leave? Put into the contract when they must report an incident, how you get your data back, and what is deleted at the end. A questionnaire with 300 questions produces 300 times “yes”. Five questions with a request for evidence produce knowledge.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A dentist', body: 'The appointments can wait a day, the X-ray archive must be kept for years. Two kinds of data, two targets for recovery.' },
      { title: 'A start-up that sells software', body: 'The first large customer asks for a SOC 2 report or an ISO certificate. Suddenly the question of who may enter the live system is worth money.' },
      { title: 'A web shop', body: 'It never sees card numbers, because a payment service handles them. Not storing them avoids the risk of losing them. The rest is shared by contract: the shop still has duties under PCI DSS, only far fewer.' },
      { title: 'A data centre', body: 'Two power lines, two suppliers of diesel, and a test every month. Availability is a risk like any other.', to: '/learn/data-centre-networks' },
    ] },
    'A failure, worked through. The numbers are invented, the pattern is well known.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'A small factory had a policy: “All data is backed up daily.” Signed, printed, checked in two internal reviews. After a fire in the server room the last complete copy was seven months old.' },
      { name: 'What it was', body: 'The program for copies had been reporting an error since a disk was full. The mails went to a colleague who had left. The reviews compared the policy with the form, and never with a restored file.' },
      { name: 'What it cost', body: 'Orders and drawings of seven months. The factory estimated 11 weeks of work for four people. With 40 hours a week that is 1,760 hours.' },
      { name: 'What would have prevented it', body: 'An owner for the risk with a name that is updated when people leave. An alarm that goes to a team. And one question in every review: “show me a file that you restored last week”.' },
    ] },
  ],
  parts: [
    'What does the whole apparatus consist of in a company with forty people? Less than you think. These seven pieces fit into one folder.',
    { type: 'explorer', diagram: {
      label: 'Seven pieces of governance: goals of the business, policy, list of assets, risk register, controls, evidence and review.',
      nodes: { goals: ['Goals and duties', 0, 0, 'machines'], policy: ['Policy', 1, 0, 'logic'], assets: ['List of assets', 0, 1, 'logic'], register: ['Risk register', 1, 1, 'logic'], controls: ['Controls', 2, 1, 'code'], evidence: ['Evidence', 2, 2, 'logic'], review: ['Review', 1, 2, 'machines'] },
      links: ['goals>policy', 'goals>assets', 'policy>register', 'assets>register', 'register>controls', 'controls>evidence', 'evidence>review', 'review>register'],
    }, components: [
      { id: 'goals', name: 'Goals and duties', purpose: 'Say what the organisation wants and what it must do.', how: 'Deliver bread every morning. Pay wages. Keep the law on personal data. Fulfil the contract with the card company.', technical: 'Laws and contracts set a floor. No risk calculation may go below it.', inputs: 'Business, law, contracts', outputs: 'A measure for harm', connects: 'Policy and assets', topic: 'risk-governance' },
      { id: 'policy', name: 'Policy', purpose: 'States a few rules that hold for everybody.', how: 'Two pages, signed by the management, with a way to ask for an exception.', inputs: 'Goals', outputs: 'Rules, roles, limits for risk', connects: 'Register', topic: 'risk-governance', fails: 'When it is copied from the internet and nobody has read it.' },
      { id: 'assets', name: 'List of assets', purpose: 'Says what there is, and whose it is.', how: 'Devices, programs, accounts, data, suppliers. One line each, with an owner.', inputs: 'Purchases, networks, contracts', outputs: 'Things that can be at risk', connects: 'Register', topic: 'enterprise-security', fails: 'Quickly. A list that is not fed by a program is out of date after a month.' },
      { id: 'register', name: 'Risk register', purpose: 'Keeps all risks in one place, in an order.', how: 'A table: sentence, owner, rating before, controls, rating after, date of the next look.', technical: 'Twenty entries that are read beat two hundred that are filed.', inputs: 'Threats, assets, incidents', outputs: 'Decisions', connects: 'Everything', topic: 'risk-governance' },
      { id: 'controls', name: 'Controls', purpose: 'Change the likelihood or the harm.', how: 'Some are technical, such as a second factor. Some are organisational, such as four eyes on every large payment.', inputs: 'A decision', outputs: 'A smaller risk, and some inconvenience', connects: 'Register, evidence', topic: 'os-security' },
      { id: 'evidence', name: 'Evidence', purpose: 'Shows that a control works.', how: 'The record of the last restore. The list of accounts that were closed. A ticket.', inputs: 'Daily work', outputs: 'Something an outsider can check', connects: 'Review', topic: 'security-operations', fails: 'When it is produced for the auditor instead of by the work.' },
      { id: 'review', name: 'Review', purpose: 'Asks whether it is still true.', how: 'Twice a year for an hour, and after each incident.', inputs: 'Evidence, changes, incidents', outputs: 'New ratings', connects: 'Register', topic: 'incident-response' },
    ] },
  ],
  system: [
    'Governance connects the technical parts with those who pay for them. The same number, a chance of failure, appears in a data sheet of a disk, in the plan of a data centre and in the risk register. And the same mistake appears in all three: believing that two things are independent because they have two names.',
    { type: 'mermaid', label: 'The four answers to a risk as a decision: can it be avoided, reduced at a reasonable price, shared, or accepted by its owner.', caption: 'The order of the questions matters. What you can leave out needs no protection.', code: `flowchart TD
  A["A risk above<br/>the limit"] --> B{"Can we do<br/>without it?"}
  B -- "yes" --> C["Avoid"]
  B -- "no" --> D{"Can a control lower it<br/>for a fair price?"}
  D -- "yes" --> E["Reduce, then<br/>rate again"]
  D -- "no" --> F{"Can somebody else<br/>bear the cost?"}
  F -- "yes" --> G["Share: insurance,<br/>contract"]
  F -- "no" --> H["The owner accepts it,<br/>with a date, or the<br/>activity ends"]` },
    'Sharing moves the bill and leaves the responsibility where it was. An insurer pays money. It does not bring back trust, or a customer’s data.',
  ],
  security: [
    'Governance can itself be attacked and can itself fail. A short threat model of the process:',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The risk register. It is a map of your weak points, sorted by quality. It belongs to few people, and not on a shared drive for everybody.' },
      { name: 'The main threat from outside', body: 'Somebody pretends to have authority: “The director needs this transfer today.” Rules that also hold for the director are the answer.' },
      { name: 'The main threat from inside', body: 'Wishful numbers. A risk is rated 9 because 10 would mean work. A second person who rates independently shows such differences.' },
      { name: 'What remains', body: 'Risks that nobody thought of. Leave some money and some time unplanned.' },
    ] },
    'If you start from nothing, take these steps in this order:',
    { type: 'concepts', items: [
      { name: '1. Who decides', body: 'One person in the management is responsible, by name.' },
      { name: '2. What do we have', body: 'Devices, programs, accounts, data, suppliers.' },
      { name: '3. What must not happen', body: 'Five sentences, written together with those who do the work.' },
      { name: '4. The known basics', body: 'Updates, second factor, copies, few rights. You need no calculation to justify these.' },
      { name: '5. The register', body: 'For whatever remains after step 4, with owners and dates.' },
      { name: '6. A look from outside', body: 'An audit or a test by somebody who does not have to be polite.' },
    ] },
    'Reading this lesson certifies nobody, and no company either. Certification is a formal process with an accredited body and a scope.',
  ],
  takeaways: [
    'A risk is a sentence with a cause, an event and a consequence. A single word cannot be rated.',
    'There are four answers: avoid, reduce, share, accept. Accepting needs a name and a date.',
    'Residual risk is what is left after controls that really work, and that means controls that were tested.',
    'Averages help to compare. For a loss that would end you, the average is no comfort.',
    'Standards answer different questions and do not replace each other. Read the scope of every certificate.',
    'Look for evidence that arises from work. A policy on paper protects nothing.',
  ],
  check: { questions: [
    ask('residual', 'concept', 'What is residual risk?',
      wrong('The risk that was forgotten in the analysis', 'That one is dangerous too, but it is unknown. Residual risk is known.'),
      right('The risk that is left with the controls in place', 'It should be rated like the first one, and somebody has to accept it by name.'),
      wrong('The risk before anything was done', 'That is the inherent risk.')),
    ask('which', 'choice', 'A small company wants to know what it should do first, as a practical list. Which document fits best?',
      wrong('ISO/IEC 27001', 'It states requirements for a management system. It does not tell you to begin with a list of devices.'),
      wrong('A SOC 2 report', 'That is a report by an auditor about a service provider, made for its customers.'),
      right('The CIS Controls', 'They are an ordered list of measures, beginning with the inventory of devices and software.')),
    ask('value', 'practice', 'An event happens about once in five years and costs 20,000 euros. A control costs 1,500 euros a year and halves the harm. What is its value per year on average?',
      right('500 euros', 'Before: 0.2 × 20,000 = 4,000. After: 0.2 × 10,000 = 2,000. The control removes 2,000 and costs 1,500.'),
      wrong('2,000 euros', 'That is the loss it removes. Its price must still be subtracted.'),
      wrong('8,500 euros', 'This would be right for a year in which the event really happens. The question was about the average.')),
    ask('cert', 'scenario', 'A supplier answers every question about security with “we are ISO 27001 certified”. What do you ask next?',
      wrong('Nothing, the certificate covers it', 'It covers what stands in its scope, and that may be a single office.'),
      right('For the scope of the certificate, and for how they would tell you about an incident', 'The scope shows whether the service you buy is included. Reporting is a matter between you and them, and belongs in the contract.'),
      wrong('For a copy of their risk register', 'They would be right to refuse. It is a list of their weak points.')),
    ponder('sentence', 'practice', 'Write one risk of a school as a sentence with cause, event and consequence. Then name one control that lowers the likelihood, and one that lowers the harm.', 'An example: “Because all teachers use one shared password for the marks, a pupil who sees it can change marks, and the school has to declare a whole term invalid.” Lower the likelihood: an own account for each teacher, with a second factor. Lower the harm: every change is recorded with name and time, and a printed list is signed at the end of each month, so that a wrong mark can be found and put right. Notice that the second control does not stop anybody. It makes the event repairable.'),
    ponder('appetite', 'concept', 'Why can the person who runs the servers not decide how much risk is acceptable?', 'Because the harm does not fall on the servers. It falls on deliveries, wages, customers and the good name, and those belong to others. The administrator can say how likely something is, what a control costs and what it does. Whether 20,000 euros and two weeks of delay are bearable, and whether the money would be better spent on a second oven, is a question about the whole business. If the technical person decides alone, two things happen: they protect too much out of fear, or too little because nobody gave them a budget. And after the incident they stand alone. A signature by the owner of the risk prevents all three.'),
  ] },
  related: [
    { label: 'Risk and controls, hands on', to: '/security/risk', why: 'Rate risks, choose measures with a budget, and see what is left.' },
    { label: 'Layers of defence', to: '/visualizations/layers-of-defence', why: 'Which controls lower the likelihood, and which the harm.' },
    { label: 'What is cybersecurity?', to: '/learn/what-is-cybersecurity', why: 'The words that this lesson builds on.' },
    { label: 'Threat modelling', to: '/learn/threat-modelling', why: 'Where the entries of the register come from.' },
    { label: 'When it has happened', to: '/learn/incident-response', why: 'The test of every plan.' },
    { label: 'Distributed systems', to: '/learn/distributed-systems', why: 'Why two copies are only independent if nothing joins them.' },
    { label: 'Standards side by side', to: '/security/tables#standards', why: 'Purpose, audience, and whether there is a certificate.' },
  ],
  references: [
    cite('nist80030', 'Likelihood, impact and risk in five levels, and how an assessment is carried out.'),
    cite('csf2', 'Six functions with govern in the middle, and four tiers.'),
    cite('awsIso27001', 'What ISO/IEC 27001 asks for, and that a provider’s certificate does not pass on to its customers.'),
    cite('cisControls', 'The 18 groups of controls in their order.'),
    cite('msPci', 'To whom PCI DSS applies, and who answers for what.'),
    cite('soc2', 'SOC 2 as a report on the controls of a service organisation.'),
    cite('nist80034', 'Recovery time and recovery point objectives.'),
    cite('owaspSamm', 'A model for how mature the work on software security is.'),
  ],
} satisfies Lesson
