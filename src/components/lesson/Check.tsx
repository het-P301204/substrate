import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { Question, QuestionKind } from '@/content'
import { useStore } from '@/lib/store'
import { Button } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import s from './check.module.css'

const kinds: Record<QuestionKind, string> = { choice: 'Choose one', concept: 'Explain it', scenario: 'A real situation', practice: 'Try it yourself' }

function Item({ lesson, q }: { lesson: string; q: Question }) {
  const key = `${lesson}.${q.id}`
  const given = useStore((state) => state.answers[key])
  const answer = useStore((state) => state.answer)
  const [shown, setShown] = useState(false)
  if ('model' in q) return (
    <div className={s.item}>
      <span className={s.kind}>{kinds[q.kind]}</span>
      <h3>{q.prompt}</h3>
      {shown
        ? <div className={s.model}><p><Rich text={q.model} /></p><button type="button" className="link small" onClick={() => setShown(false)}>Hide the answer</button></div>
        : <div><Button onClick={() => setShown(true)}>Compare with an answer</Button></div>}
    </div>
  )
  const chosen = q.answers[given]
  return (
    <fieldset className={s.item}>
      <legend><span className={s.kind}>{kinds[q.kind]}</span>{q.prompt}</legend>
      {q.answers.map((a, i) => (
        <label key={a.text} data-state={i === given ? (a.right ? 'right' : 'wrong') : undefined}>
          <input type="radio" name={key} checked={given === i} onChange={() => answer(key, i)} />
          <span>{a.text}</span>
        </label>
      ))}
      <p className={s.why} aria-live="polite">{chosen && <><strong>{chosen.right ? 'Yes.' : 'Not quite.'}</strong> <Rich text={chosen.why} />{!chosen.right && ' Try another answer.'}</>}</p>
    </fieldset>
  )
}

export function Check({ lesson, questions }: { lesson: string; questions: Question[] }) {
  const { answers, answer } = useStore()
  const mine = questions.map((q) => `${lesson}.${q.id}`).filter((key) => key in answers)
  return (
    <div className={s.check}>
      {questions.map((q) => <Item key={q.id} lesson={lesson} q={q} />)}
      {mine.length > 0 && <div><Button variant="quiet" onClick={() => mine.forEach((key) => answer(key))}><RotateCcw size={16} strokeWidth={1.75} />Clear my answers</Button></div>}
    </div>
  )
}
