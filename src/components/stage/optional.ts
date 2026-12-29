import { lazy, type ComponentType } from 'react'

const Nothing = () => null
/** For decoration that loads on demand. If it cannot be loaded, offline for example or because the page is being left, `Plain` stands there and nobody is alarmed. */
export const optional = <P,>(load: () => Promise<{ default: ComponentType<P> }>, Plain: ComponentType<P> = Nothing) => lazy(() => load().catch(() => ({ default: Plain })))
