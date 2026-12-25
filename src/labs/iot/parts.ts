import type { Kind, Kinds, Pin, Prop } from '../engine/types'

const pins: Pin[] = [{ id: 'l', name: 'left', x: 0, y: 40, side: 'l' }, { id: 'r', name: 'right', x: 120, y: 40, side: 'r' }, { id: 't', name: 'top', x: 60, y: 0, side: 't' }, { id: 'b', name: 'bottom', x: 60, y: 80, side: 'b' }]
/** Letters, digits and slashes, with + and # as wildcards where a filter is allowed. */
const checkTopic = (wild: boolean) => (text: string) => (wild ? /^(#|([\w-]+|\+)(\/([\w-]+|\+))*(\/#)?)$/ : /^[\w-]+(\/[\w-]+)*$/).test(text.trim()) ? undefined : `A topic looks like home/kitchen/temperature.${wild ? ' In a filter, + stands for one level and # for everything after it.' : ''}`
const topic = (value: string, name = 'Topic'): Prop => ({ key: 'topic', name, type: 'text', value, check: checkTopic(false) })
const filter = (value: string): Prop => ({ key: 'filter', name: 'Subscribes to', type: 'text', value, check: checkTopic(true) })
const kind = (id: string, name: string, group: string, prefix: string, about: string, props: Prop[]): Kind => ({ id, name, group, prefix, about, props, w: 120, h: 80, turns: false, pins })

const list: Kind[] = [
  kind('thermometer', 'Temperature sensor', 'Sensors', 'TEMP', 'Turns heat into a voltage or a number.', [{ key: 'value', name: 'Temperature', type: 'number', unit: '°C', value: 21, min: -20, max: 50, step: 0.5, live: true }]),
  kind('air', 'Air sensor', 'Sensors', 'AIR', 'Measures how much carbon dioxide is in the air.', [{ key: 'value', name: 'Carbon dioxide', type: 'number', unit: 'ppm', value: 600, min: 400, max: 3000, step: 50, live: true }]),
  kind('lightmeter', 'Light sensor', 'Sensors', 'LUX', 'Measures how bright it is.', [{ key: 'value', name: 'Light', type: 'number', unit: 'lx', value: 200, min: 0, max: 1000, step: 10, live: true }]),
  kind('motion', 'Motion sensor', 'Sensors', 'MOVE', 'Notices something warm that moves.', [{ key: 'value', name: 'Someone is moving', type: 'toggle', value: false, live: true }]),
  kind('door', 'Door sensor', 'Sensors', 'DOOR', 'A magnet and a switch. It knows whether the door is open.', [{ key: 'value', name: 'Door is open', type: 'toggle', value: false, live: true }]),
  kind('device', 'Microcontroller', 'Devices', 'DEV', 'Reads its sensors, writes messages about them, and moves its actuators.', [topic('home/room', 'Name in its topics'), { key: 'every', name: 'Reads its sensors every', type: 'number', unit: 's', value: 2, min: 1, max: 60, step: 1 }, { key: 'qos', name: 'Delivery', type: 'choice', options: [['0', 'Send once (QoS 0)'], ['1', 'Until confirmed (QoS 1)']], value: '0' }]),
  kind('radio', 'Wireless module', 'Devices', 'RAD', 'Carries messages through the air. Each kind has its own delay.', [{ key: 'tech', name: 'Technology', type: 'choice', options: [['wifi', 'Wi-Fi'], ['zigbee', 'Zigbee'], ['ble', 'Bluetooth LE'], ['lora', 'LoRa, long range']], value: 'wifi' }, { key: 'loss', name: 'Messages lost', type: 'number', unit: '%', value: 0, min: 0, max: 80, step: 5, live: true }]),
  kind('lamp', 'Smart lamp', 'Actuators', 'LAMP', 'Switches on and off when it is told to.', [topic('home/lamp/set', 'Listens to')]),
  kind('fan', 'Fan', 'Actuators', 'FAN', 'Moves air when it is told to.', [topic('home/fan/set', 'Listens to')]),
  kind('siren', 'Siren', 'Actuators', 'ALARM', 'Makes noise when it is told to.', [topic('home/siren/set', 'Listens to')]),
  kind('gateway', 'Gateway or hub', 'Hubs', 'HUB', 'Joins the radio network at home with the internet. With its own broker it works alone.', [{ key: 'broker', name: 'Runs its own broker', type: 'toggle', value: false }]),
  kind('cloud', 'Cloud broker', 'Hubs', 'CLOUD', 'A server on the internet that receives every message, and hands it to whoever subscribed.', []),
  kind('db', 'Database', 'Services', 'DB', 'Keeps every message it subscribes to, with its time.', [filter('#')]),
  kind('app', 'Phone app', 'Services', 'APP', 'Shows the latest values, and sends commands.', [filter('#')]),
  kind('rule', 'Automation rule', 'Services', 'RULE', 'When a value crosses a limit, it sends a command.', [filter('home/room/temperature'), { key: 'when', name: 'When the value is', type: 'choice', options: [['>', 'above'], ['<', 'below'], ['=', 'exactly']], value: '>' }, { key: 'limit', name: 'Limit', type: 'text', value: '25' }, topic('home/fan/set', 'Then send to'), { key: 'yes', name: 'This message', type: 'text', value: 'on' }, { key: 'no', name: 'And when it no longer applies', type: 'text', value: 'off' }]),
]
export const iotKinds: Kinds = Object.fromEntries(list.map((k) => [k.id, k]))
export const sensorNames: Record<string, [name: string, unit: string]> = { thermometer: ['temperature', '°C'], air: ['co2', 'ppm'], lightmeter: ['light', 'lx'], motion: ['motion', ''], door: ['door', ''] }
export const isActuator = (kind: string) => kind === 'lamp' || kind === 'fan' || kind === 'siren'
export const techs: Record<string, { name: string; ms: number }> = { wifi: { name: 'Wi-Fi', ms: 5 }, zigbee: { name: 'Zigbee', ms: 15 }, ble: { name: 'Bluetooth LE', ms: 30 }, lora: { name: 'LoRa', ms: 400 } }
