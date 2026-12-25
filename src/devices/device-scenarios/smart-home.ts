import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'smart-home',
  intro: [
    ...simply('It is dark. You open the front door, and the hall light is already on. It feels like one thing. It is a chain of five devices, and each of them can break the chain.'),
    ...technically('Two architectures give the same result. In the local one, a hub evaluates the rule, and the path stays inside the building. In the cloud one, the event leaves the house, is evaluated on a server, and the command comes back over a connection that the lamp keeps open.'),
    'This home has a local hub. Switch off the internet first, and then the hub.',
  ],
  diagram: {
    label: 'Sensor, mesh, hub, lamp, router, cloud and phone in a smart home.',
    nodes: { door: ['Door sensor', 0, 0, 'matter'], mesh: ['Low-power radio', 1, 0, 'connection'], hub: ['Hub', 2, 0, 'code'], rules: ['Rules', 3, 0, 'code'], lamp: ['Hall lamp', 1, 1, 'machines'], router: ['Router', 2, 1, 'connection'], cloud: ['Cloud service', 2, 2, 'connection'], phone: ['Your phone', 3, 2, 'machines'] },
    links: ['door>mesh', 'mesh<>hub', 'hub<>rules', 'mesh<>lamp', 'hub<>router', 'router<>cloud', 'cloud>phone'],
  },
  switches: [{ id: 'hub', name: 'Hub' }, { id: 'internet', name: 'Internet' }, { id: 'power', name: 'Lamp switched on at the wall' }],
  stages: [
    { title: 'The door opens', place: 'device', at: ['door'], body: 'A magnet in the door moves away from a sensor in the frame. A chip that has been asleep for hours wakes up.', technical: 'A reed or Hall switch raises an [[interrupt]]. From deep sleep to running takes well under a millisecond.' },
    { title: 'It says so, briefly', place: 'home', at: ['door', 'mesh'], body: 'One tiny encrypted message, and back to sleep. A lamp on the way passes it on, because lamps have power to spare.', technical: 'An IEEE 802.15.4 frame of some tens of bytes. The sensor is a sleepy end device, and mains-powered neighbours route for it.', protocols: ['Zigbee', 'Thread'] },
    { title: 'The hub receives it', place: 'home', at: ['mesh', 'hub'], body: 'The hub translates between the small radio and the home network. It knows this sensor and its key.', technical: 'For Thread, the hub is a border router and forwards IPv6. For Zigbee it is the coordinator, and translates into its own data model.', without: { hub: { text: 'Nobody is listening. The sensor tries three times, then goes back to sleep. No rule runs, and no light comes on.', stops: true } } },
    { title: 'A rule decides', place: 'home', at: ['hub', 'rules'], body: '“When the door opens, if the sun has set, turn on the hall light.” The answers are all inside the house.', technical: 'Trigger, conditions, actions. Sunset is calculated from date and place. A cloud-based system would send the event out here, and wait.', without: { internet: { text: 'Makes no difference here. In a home whose rules live in the cloud, the story would end at this point.' } } },
    { title: 'The lamp gets its order', place: 'home', at: ['hub', 'mesh', 'lamp'], body: '“On, 40%, warm white.”', technical: 'A Matter or Zigbee command, encrypted with a session key, and confirmed. From door to light: about a tenth to a fifth of a second.', protocols: ['Matter', 'Zigbee'], without: { power: { text: 'Somebody has used the old wall switch. The lamp has no electricity, and even the cleverest network cannot reach it. The hub marks it as unreachable.' } } },
    { title: 'Light', place: 'device', at: ['lamp'], body: 'The lamp’s chip starts to pulse its LEDs, and fades in gently.', without: { power: { text: 'It stays dark. This is why smart homes need switches that send a message and do not cut the power.' } } },
    { title: 'Is anyone supposed to be home?', place: 'home', at: ['hub', 'rules', 'router'], body: 'A second rule looks at the same event: if nobody is at home, tell the owner.', technical: 'Presence is guessed from phones on the Wi-Fi, movement and location. It is the least reliable input in the whole house.' },
    { title: 'A message reaches you', place: 'cloud', at: ['router', 'cloud', 'phone'], body: 'Wherever you are, your phone buzzes: “Front door opened, 21:14.”', technical: 'Hub to push service to phone. This part cannot be local, because the phone is not.', protocols: ['TLS', 'MQTT'], without: { internet: { text: 'The light came on, but no message gets out. For an alarm that matters, choose a hub with a mobile connection as a second way.' } } },
  ],
  after: [
    { title: 'The same light, by way of the cloud', blocks: [
      { type: 'walk', title: 'A plug that knows only its maker’s cloud', diagram: { label: 'A cloud-controlled plug: every command leaves the house and comes back.', nodes: { app: ['App', 0, 0, 'machines'], router: ['Router', 1, 0, 'connection'], net: ['Internet', 2, 0, 'connection'], cloud: ['Maker’s cloud', 3, 0, 'connection'], plug: ['Smart plug', 0, 1, 'machines'] }, links: ['app>router', 'router<>net', 'net<>cloud', 'router<>plug'] }, steps: [
        { title: 'You tap “on”', body: 'You are standing next to the plug. Your command first leaves the house.', at: ['app', 'router', 'net', 'cloud'] },
        { title: 'The cloud decides', body: 'It checks your account and finds the open connection to your plug.', at: ['cloud'] },
        { title: 'Back again', body: 'The command returns through the same router.', at: ['cloud', 'net', 'router', 'plug'] },
        { title: 'Click', body: 'It works while internet, cloud and company all exist. If one of them is gone, only the button and any stored schedule remain.', at: ['plug'] },
      ] },
      { type: 'compare', id: 'local-cloud' },
    ] },
    { title: 'What to ask before you buy', blocks: [{ type: 'concepts', items: [{ name: 'Does it work offline?', body: 'Pull out the router’s line for five minutes and try.' }, { name: 'Does it follow a shared standard?', body: 'Then you can change the hub later without changing every lamp.' }, { name: 'How long are there updates?', body: 'A lock should be supported for as long as a door lasts.' }, { name: 'Does the ordinary switch still work?', body: 'Guests, children and tired people will be grateful.' }] }] },
  ],
  references: [cite('thread', 'Sleepy devices and relaying neighbours.'), cite('matter', 'A shared language for devices.'), cite('borderRouter', 'Between the small radio and the home network.'), cite('homeAssistant', 'An open system with local control.'), cite('zigbee', 'A mesh that heals itself.')],
} satisfies DeviceScenario
