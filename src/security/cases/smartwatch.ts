import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { SecurityCase } from '../types'

export default {
  id: 'smartwatch',
  intro: [
    ...simply('A watch feels your pulse, notices when you sleep, and can pay for coffee. It passes most of it on: to the phone, to a service, sometimes to a doctor or an insurer. At each stop somebody new can read it.'),
    ...technically('A wearable is a constrained node with a rich companion. The interesting borders lie between watch and phone, between app and health store, and between the service and those to whom it passes data. The radio link is only one of them, and usually not the weakest.'),
    'The way of a heartbeat is drawn in [watch, phone and cloud](/visualizations/watch-phone-cloud), and a whole day is told in [a scenario](/how-things-work/scenarios/smartwatch-day). Here we follow the same way and ask at each stop who can see it.',
  ],
  diagram: {
    label: 'The heartbeat goes from the sensor through watch, phone and service to other receivers.',
    nodes: { skin: ['Sensor on the skin', 0, 0, 'matter'], watch: ['Watch', 1, 0, 'machines'], pay: ['Secure element', 1, 1, 'connection'], phone: ['Phone app', 2, 0, 'code'], store: ['Health data on the phone', 2, 1, 'logic'], cloud: ['Service', 3, 0, 'code'], others: ['Doctor, insurer, advertiser', 3, 1, 'machines'] },
    links: ['skin>watch: light', 'watch<>pay: payment', 'watch<>phone: Bluetooth', 'phone<>store', 'phone<>cloud: internet', 'cloud>others: passed on'],
    frames: [{ name: 'On your body', from: [0, 0], to: [1, 1] }, { name: 'Out of your hands', from: [3, 0], to: [3, 1] }],
  },
  layers: [
    { name: 'Sensor', role: 'Green light and a light sensor measure the blood under the skin.', protects: 'nothing. It only measures', trusts: 'that a person is wearing it', weak: 'It delivers a number even when it lies on something else. Numbers are not a diagnosis.', control: 'The watch checks whether the signal can come from skin, and marks doubtful values.', to: '/learn/how-sensors-work' },
    { name: 'Watch', role: 'Collects, calculates and shows.', protects: 'the last hours of data and your messages', trusts: 'its checked start and its skin contact', weak: 'A small screen invites a short code, or none.', control: 'It locks when it leaves the wrist, and asks for a code when it is put on again.', to: '/how-things-work/smartwatch' },
    { name: 'Secure element', role: 'A small separate chip for payment.', protects: 'the payment keys', trusts: 'only itself, and the word of the watch that it is unlocked', weak: 'It pays for whoever wears the unlocked watch.', control: 'Skin contact and code. If the watch is lost, the card is removed from afar.', to: '/security/tables#trusted-chips' },
    { name: 'Radio to the phone', role: 'Bluetooth Low Energy carries messages and measurements.', protects: 'the data on the way', trusts: 'a key that both agreed on when they were paired', weak: 'The weakest moment is the pairing, when neither knows the other yet.', control: 'Compare a code or a picture on both screens. Encrypt once more above the radio.', to: '/learn/smartwatch-and-smartphone' },
    { name: 'Phone app', role: 'Collects everything, shows it, and sends it on.', protects: 'the health data on the phone', trusts: 'the phone and its system', weak: 'Other apps may read health data if you once allowed it.', control: 'Look in the health settings: which app reads what, and since when?', to: '/visualizations/app-sandbox' },
    { name: 'Service', role: 'Keeps the history, compares it with that of others, and serves your next watch.', protects: 'years of your life', trusts: 'your account', weak: 'It holds the data of many people, and its business may depend on it.', control: 'Encryption in which only your devices hold the key, where it is offered. Otherwise: send less.', to: '/learn/cloud-security' },
  ],
  boundaries: [
    { between: 'Skin and watch', guard: 'Contact. When it is lost, the watch locks.' },
    { between: 'Watch and phone', guard: 'A shared key from the pairing, and an address that changes, so that nobody can follow you by it.' },
    { between: 'Health store and other apps', guard: 'A permission for each kind of data, for reading and writing separately.' },
    { between: 'Phone and service', guard: 'TLS, and your sign-in. Behind it their rules apply.' },
    { between: 'Service and third parties', guard: 'A contract, and the law of the country. No technology guards this one.' },
  ],
  threats: [
    { threat: 'Your account is taken over with a password that you also used elsewhere', kind: 'Spoofing', at: 'Service', likely: 4, harm: 4, control: 'A password of its own, or a passkey, and a second factor.' },
    { threat: 'The service passes data on to partners', kind: 'Information disclosure', at: 'Service', likely: 4, harm: 4, control: 'Read who receives it, refuse what can be refused, and choose the service by it.' },
    { threat: 'Published running routes show where you live, or where a barracks is', kind: 'Information disclosure', at: 'Phone app', likely: 3, harm: 3, control: 'Routes private by default, and a hidden zone round home and work.' },
    { threat: 'Somebody follows you by the radio address of the watch', kind: 'Information disclosure', at: 'Radio to the phone', likely: 2, harm: 3, control: 'Addresses that change. Apple’s documentation speaks of every 15 minutes for its watch.' },
    { threat: 'A stranger pairs with a watch that is being set up', kind: 'Spoofing', at: 'Radio to the phone', likely: 1, harm: 3, control: 'Compare the code on both screens. Do not pair cheap devices without any check in public.' },
    { threat: 'False measurements reach a health programme', kind: 'Tampering', at: 'Sensor', likely: 2, harm: 2, control: 'Those who base decisions on them compare them with other sources.' },
    { threat: 'The maker stops the service, and the watch loses most of its functions', kind: 'Denial of service', at: 'Service', likely: 3, harm: 2, control: 'Before buying, check whether it works without the service and lets you export your data.' },
  ],
  weaknesses: [
    { name: 'Data that says more than it seems', text: 'Pulse, sleep and steps look harmless one by one. Together and over months they tell of illness, pregnancy, shift work and a new relationship.' },
    { name: 'A device that is hard to update', text: 'Updates come through the phone, on the charger, with enough battery. Many people never meet all three conditions.' },
    { name: 'Cheap copies', text: 'Very cheap trackers often need an account with a service of which one knows little. The hardware may be good. The question is who reads along.' },
    { name: 'Confusion about medicine', text: 'Some functions are approved as a medical device in some countries, most are not. A warning may be wrong, and silence proves nothing.' },
  ],
  recommendations: [
    { who: 'If you wear one', list: ['Switch on the code and wrist detection.', 'Go through the list of apps that may read health data.', 'Routes and profile private.', 'Before you give it away: unpair it, which erases it on many models.'] },
    { who: 'If you build one', list: ['Work out as much as possible on the wrist, and send results instead of raw data.', 'Pair with a comparison that a person can do.', 'Encrypt above the radio layer as well.', 'Say publicly until when there will be updates.'] },
  ],
  references: [cite('watchSecurity', 'Wrist detection, pairing by a picture, and addresses that change every 15 minutes.'), cite('bleSecurity', 'The ways in which two devices agree on a key.'), cite('ppg', 'How light measures the pulse, and what disturbs it.'), cite('etsi303645', 'What a connected consumer device should offer, sensors and personal data included.'), cite('dataProtection', 'How health data can be locked on the phone.')],
} satisfies SecurityCase
