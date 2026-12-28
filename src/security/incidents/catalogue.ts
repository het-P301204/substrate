import type { IncidentSummary, Severity } from '../types'

type Row = [id: string, title: string, alert: string, severity: Severity, topic: string]
/** Nine alarms of an invented company, Northwind Bakery, with forty people, two shops and an oven that is online. */
const rows: Row[] = [
  ['phishing', 'A mail that asks for a password', 'Three people reported the same mail', 'medium', 'incident-response'],
  ['suspicious-login', 'A sign-in from nowhere', 'Sign-in from an unusual place, without a second factor', 'high', 'enterprise-security'],
  ['malware-detection', 'Something was stopped', 'Endpoint protection blocked a program on FIN-LT-07', 'medium', 'malware-analysis'],
  ['compromised-endpoint', 'A computer that talks too much', 'Regular connections to an unknown address', 'high', 'security-operations'],
  ['network-access', 'A device that nobody knows', 'New device in the server network', 'high', 'network-defence'],
  ['data-exfiltration', 'Too much going out', 'Forty gigabytes sent to a storage service at night', 'high', 'enterprise-security'],
  ['ransomware', 'Files that cannot be opened', 'Thousands of files renamed within minutes', 'critical', 'incident-response'],
  ['cloud-credentials', 'A key in a public place', 'Cloud key used from an unknown address', 'critical', 'cloud-security'],
  ['iot-compromise', 'The oven that scans the network', 'A device of the bakery tries many addresses', 'high', 'iot-security'],
]
export const incidents: IncidentSummary[] = rows.map(([id, title, alert, severity, topic]) => ({ id, title, alert, severity, topic }))
export const getIncident = (id: string) => incidents.find((x) => x.id === id)
export const incidentHref = (x: { id: string }) => `/security/soc/${x.id}`
