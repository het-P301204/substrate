import type { SecurityCaseSummary } from '../types'

export const securityCases: SecurityCaseSummary[] = [
  { id: 'smartphone', title: 'The security of a smartphone', question: 'Why is a lost phone usually not a lost diary?', summary: 'From a key burnt into the chip to an app that asks for your contacts: six layers, each resting on the one below.', device: 'smartphone', study: 'iphone-15', topics: ['mobile-security', 'secure-boot', 'root-of-trust'] },
  { id: 'smartwatch', title: 'The security of a smartwatch', question: 'Who else learns how you slept?', summary: 'A small processor, a radio, a phone, a service: your heartbeat passes through many hands.', device: 'smartwatch', topics: ['iot-security', 'bluetooth', 'device-to-cloud'] },
  { id: 'smart-tv', title: 'The security of a smart TV', question: 'Does the television watch back?', summary: 'A computer that nobody thinks of as one, with apps, a microphone, and updates that stop one day.', device: 'smart-tv', study: 'infinix-32', topics: ['smart-tvs', 'iot-security', 'firmware-security'] },
  { id: 'laptop', title: 'The security of a laptop', question: 'What does a thief get, if they take it from a train?', summary: 'Processor, TPM, firmware, system, encryption: a chain that holds only as a whole.', device: 'laptop', study: 'rog-strix-g15', topics: ['tpm', 'secure-boot', 'os-security'] },
  { id: 'iot-sensor', title: 'The security of a connected sensor', question: 'How can a thermometer become a problem for a whole company?', summary: 'From a sensor for a few euros through a gateway to the cloud, and to the person who watches.', device: 'iot-sensor', study: 'esp32-devices', topics: ['iot-security', 'device-identity', 'ota-updates'] },
  { id: 'enterprise', title: 'The security of a company', question: 'What happens after somebody has clicked?', summary: 'One stolen password on its way through identities, networks and logs, and the places where it should be noticed.', topics: ['enterprise-security', 'security-operations', 'incident-response'] },
]
export const getSecurityCase = (id: string) => securityCases.find((x) => x.id === id)
export const securityCaseHref = (x: { id: string }) => `/security/cases/${x.id}`
