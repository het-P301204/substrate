import type { DeviceProfile } from '../types'

const files = import.meta.glob<DeviceProfile>(['./*.ts', '!./index.ts', '!./catalogue.ts'], { import: 'default' })
/** The full text of a device. Each is its own file and loads only when opened. */
export const profileIds = Object.keys(files).map((path) => path.slice(2, -3))
export const loadProfile = async (id: string): Promise<DeviceProfile | undefined> => files[`./${id}.ts`]?.()
