import LatticeLoader from '@/reactbits/LatticeLoader/LatticeLoader'
import s from './workbench.module.css'

/** While a bench is being set up. LatticeLoader of React Bits: cells that come on one after the other. */
export const Waiting = () => <div className={s.waiting}><LatticeLoader label="Setting up the bench" pattern="snake" grid={4} shape="square" cellSize={7} gap={3} color="var(--tone, var(--violet))" showTimer={false} /></div>
