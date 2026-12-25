import type { ProjectLevel, ProjectMode, ProjectSummary } from '../types'

type Row = [id: string, title: string, level: ProjectLevel, mode: ProjectMode, board: string, hours: number, summary: string, topics: string[], experiment?: string]
const rows: Row[] = [
  ['led-circuit', 'LED circuit', 'beginner', 'both', 'No board', 1, 'A battery, a resistor and a light. The first circuit, done properly.', ['ohms-law', 'diodes-transistors'], 'led-circuit'],
  ['button-led', 'Button-controlled LED', 'beginner', 'both', 'Arduino Uno', 2, 'One press, one change. A button that never counts twice.', ['gpio', 'relays-switches'], 'read-button'],
  ['dimmable-led', 'Variable brightness LED', 'beginner', 'both', 'Arduino Uno', 2, 'A knob that sets the brightness evenly, the way the eye sees it.', ['pwm', 'adc-dac'], 'pwm-brightness'],
  ['digital-thermometer', 'Digital temperature monitor', 'beginner', 'both', 'Arduino Uno', 3, 'A sensor, a display, and a reading that can be trusted.', ['sensor-integration', 'adc-dac', 'i2c'], 'temperature-sensor'],
  ['night-lamp', 'Light-sensitive automatic lamp', 'beginner', 'both', 'Arduino Uno', 3, 'A lamp that comes on at dusk and does not flicker.', ['sensor-integration', 'op-amps'], 'automation-rule'],
  ['buzzer-alarm', 'Buzzer alarm', 'beginner', 'both', 'Arduino Uno', 2, 'A door alarm with four states, and no way to get stuck in between.', ['finite-state-machines', 'timers-interrupts'], 'motion-detection'],
  ['voltage-monitor', 'Simple voltage monitor', 'beginner', 'both', 'Arduino Uno', 3, 'Measure a 12 V battery with a chip that survives only 5 V.', ['adc-dac', 'resistors-potentiometers'], 'voltage-divider'],
  ['wifi-sensor', 'ESP32 Wi-Fi sensor', 'intermediate', 'physical', 'ESP32', 5, 'Temperature on a small web page in your own network.', ['esp32', 'sensor-integration', 'http-https'], 'sensor-to-cloud'],
  ['bluetooth-control', 'Bluetooth-controlled device', 'intermediate', 'physical', 'ESP32', 5, 'Switch a lamp from your phone, without a network.', ['bluetooth-communication', 'esp32'], 'bluetooth-hopping'],
  ['environment-station', 'Environmental monitoring system', 'intermediate', 'physical', 'ESP32', 8, 'Temperature, humidity and pressure, sent to a broker and kept through an outage.', ['mqtt', 'i2c', 'iot-architecture'], 'environment-monitoring'],
  ['smart-light', 'Smart lighting controller', 'intermediate', 'physical', 'ESP32', 8, 'A 12 V LED strip that fades, follows a schedule and keeps its wall button.', ['transistor-circuits', 'pwm', 'mqtt'], 'smart-lighting'],
  ['oled-dashboard', 'OLED sensor dashboard', 'intermediate', 'physical', 'ESP32', 5, 'Two sensors and a display on the same two wires.', ['i2c', 'sensor-integration'], 'show-readings'],
  ['servo-mechanism', 'Servo-controlled mechanism', 'intermediate', 'both', 'Arduino Uno', 4, 'A lid that opens smoothly, stops when blocked and closes by itself.', ['motors-servos', 'pwm', 'finite-state-machines'], 'servo'],
  ['basic-iot', 'Basic IoT device', 'intermediate', 'physical', 'ESP32', 8, 'A small device with settings, an encrypted connection and a way back from mistakes.', ['device-to-cloud', 'tls', 'iot-security'], 'mqtt-messaging'],
  ['sensor-pcb', 'Custom sensor PCB', 'advanced', 'physical', 'ESP32-C3', 20, 'Your own board: schematic, layout, order, assembly and first power-on.', ['pcb-design', 'pcb-manufacturing', 'power-regulation'], 'design-supply'],
  ['battery-sensor', 'Battery-powered IoT device', 'advanced', 'physical', 'ESP32', 12, 'A sensor that sleeps for ten minutes at a time and lasts for months.', ['battery-systems', 'iot-power', 'clocks-sleep-dma'], 'sensor-to-cloud'],
  ['rtos-application', 'RTOS-based embedded application', 'advanced', 'physical', 'ESP32', 10, 'Four tasks, one queue and a proof that none of them is ever late.', ['rtos', 'firmware-architecture'], 'state-machine'],
  ['linux-device', 'Embedded Linux project', 'advanced', 'physical', 'Raspberry Pi', 12, 'A button and a light under Linux: a program, a service and a small system image.', ['embedded-linux', 'raspberry-pi', 'device-drivers']],
  ['secure-update', 'Secure firmware update system', 'advanced', 'both', 'ESP32', 14, 'Updates that are checked, tried out and undone if they fail.', ['ota-updates', 'secure-boot', 'firmware-security'], 'firmware-update'],
  ['security-monitor', 'Connected hardware security monitoring device', 'advanced', 'physical', 'ESP32', 14, 'A device that watches its own case, supply and firmware, and reports with proof.', ['hardware-security', 'device-identity', 'defensive-analysis'], 'device-identity'],
]
export const projects: ProjectSummary[] = rows.map(([id, title, level, mode, board, hours, summary, topics, experiment], i) => ({ id, number: i + 1, title, level, mode, board, hours, summary, topics, experiment, difficulty: level === 'beginner' ? 2 : level === 'intermediate' ? 3 : 4 }))
export const projectLevels: Record<ProjectLevel, { name: string; about: string }> = {
  beginner: { name: 'Beginner', about: 'Low voltage, few parts, one idea each. All of them can be tried in the lab first.' },
  intermediate: { name: 'Intermediate', about: 'Radios, buses and motors, and programs with more than one thing to do.' },
  advanced: { name: 'Advanced', about: 'Whole products in small: boards, batteries, tasks, updates and protection.' },
}
export const projectModes: Record<ProjectMode, { name: string; about: string }> = {
  virtual: { name: 'In the lab', about: 'Can be finished in the browser.' },
  both: { name: 'Lab first, then real parts', about: 'Works in the browser, and continues on a breadboard.' },
  physical: { name: 'Needs real hardware', about: 'The lab shows the idea. The project itself needs parts on a table.' },
}
const byId = new Map(projects.map((x) => [x.id, x]))
export const getProject = (id: string) => byId.get(id)
export const projectHref = (x: Pick<ProjectSummary, 'id'>) => `/engineering/projects/${x.id}`
export const projectsOn = (topic: string) => projects.filter((x) => x.topics.includes(topic))
