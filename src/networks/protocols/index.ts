import type { Protocol } from '../types'
import devices from './devices'
import link from './link'
import mailFiles from './mail-files'
import management from './management'
import media from './media'
import names from './names'
import network from './network'
import routing from './routing'
import transport from './transport'
import tunnels from './tunnels'
import web from './web'

/** Every entry of the library, in the order of the catalogue. The page that shows them is the only one that loads them. */
export const protocols: Protocol[] = [...link, ...network, ...routing, ...transport, ...names, ...web, ...mailFiles, ...management, ...media, ...devices, ...tunnels]
