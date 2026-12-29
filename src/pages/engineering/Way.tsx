import { useState } from 'react'
import { product, stages14 } from '@/engineering/lifecycle'
import { Go } from '@/components/ui/Go'
import s from './hub.module.css'

/** The same frost warner four times: thought of, calculated, laid out, and hung beside its pipe. */
const states = (
  <svg viewBox="0 0 1300 230" className="art" aria-hidden>
    <g transform="translate(40 14)" strokeDasharray="7 6"><path d="M18 106C2 66 34 22 92 24s92 40 74 82-52 58-92 54-46-20-56-54Z" /><path className="tone" d="M92 44v52M69.500 57l45 26M114.500 57l-45 26M84 49l8 7 8-7M84 91l8-7 8 7" strokeDasharray="none" /><path d="M44 116h100M44 136h100" /><path d="M172 40l24-18M180 64l30-6M166 24l12-18" className="faint" /></g>
    <g transform="translate(362 20)">
      <path className="tone flow" d="M18 78V22h190v30M208 128v44H18v-46" /><path d="M2 78h32M9 88h18M2 98h32M9 108h18M18 108v18" /><path d="M208 52l-9 6 18 11-18 11 18 11-18 11 9 6v14" /><path d="M190 124h12l24-42" />
      <rect x="78" y="58" width="76" height="78" rx="5" className="wash tone" />{[74, 97, 120].map((y) => <path key={y} d={`M64 ${y}h14M154 ${y}h14`} />)}<path className="tone flow" d="M168 97h22M116 58V22M116 136v36" /><circle cx="116" cy="22" r="3" className="fill" /><circle cx="116" cy="172" r="3" className="fill" />
    </g>
    <g transform="translate(700 24)">
      <rect width="222" height="152" rx="13" className="wash tone" />{[[14, 14], [208, 14], [14, 138], [208, 138]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" className="solid" />)}
      <rect x="82" y="50" width="54" height="54" rx="3" className="solid" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${88 + i * 10.5} 50v-7M${88 + i * 10.5} 104v7M82 ${56 + i * 10.5}h-7M136 ${56 + i * 10.5}h7`} />)}
      <path className="tone" d="M143 56h22V30h26M143 77h52M143 98h20v26h28M75 66H44V40M75 87H40v30M109 111v18" /><path d="M156 14h10v10h10V14h10v10h10V14" /><rect x="30" y="26" width="26" height="14" /><rect x="28" y="117" width="26" height="16" /><rect x="190" y="70" width="18" height="14" className="solid" /><rect x="188" y="116" width="16" height="16" className="solid" />{[[165, 56], [163, 98], [44, 66]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.4" className="fill" />)}
    </g>
    <g transform="translate(1032 10)">
      <path d="M-20 176h270M-20 206h270" /><rect x="66" y="58" width="108" height="98" rx="17" className="wash tone" /><path d="M72 156v20M168 156v20" /><rect x="84" y="76" width="72" height="34" rx="6" className="solid" /><path className="tone" d="M120 82v22M110.500 87.500l19 11M129.500 87.500l-19 11" /><circle cx="120" cy="132" r="5" className="fill breathe" />
      <path className="tone" d="M186 62c10 11 10 25 0 36M200 50c17 18 17 42 0 60" /><path className="faint" d="M214 38c24 26 24 58 0 84" />
    </g>
    {[250, 606, 946].map((x) => <path key={x} className="faint" d={`M${x} 104h70m-9-7 9 7-9 7`} />)}
  </svg>
)

/** Fourteen pads on one copper trace. Each leads to its stage. */
export function Way() {
  const [near, setNear] = useState<number>()
  return (
    <div className={s.way} tabIndex={0} role="region" aria-label="The fourteen stages">
      <p className="sr-only">{product.name}: {product.about}</p>
      <div className={s.states}>{states}</div>
      <ol onPointerLeave={() => setNear(undefined)}>
        {stages14.map((x, i) => <li key={x.id} data-lit={near !== undefined && i <= near}><Go to={`/engineering/lifecycle?stage=${x.id}`} onPointerEnter={() => setNear(i)} onFocus={() => setNear(i)} onBlur={() => setNear(undefined)}><i aria-hidden /><b className="data">{i + 1}</b><span>{x.title}</span></Go></li>)}
      </ol>
    </div>
  )
}
