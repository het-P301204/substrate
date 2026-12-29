import type { LabRoom } from '@/labs/experiments'
import { DomainArt } from '@/illustrations/DomainArt'
import { LabArt } from '@/illustrations/LabArt'

/** The picture of a laboratory. */
export const RoomArt = ({ room }: { room: LabRoom }) => (room.id === 'circuit-design' ? <LabArt id="circuit" /> : <DomainArt id={room.domain} />)
