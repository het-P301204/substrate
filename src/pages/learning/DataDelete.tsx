import { useEffect, useMemo, useState } from 'react'
import { forget } from '@/lib/diagnostics'
import { useStore } from '@/lib/store'
import { useLab } from '@/labs/persistence/store'
import { useSecurity } from '@/security/store'
import { clearPictures } from '@/learning/images'
import { dropCopy, lastCopy, nothing, now, parts, put, without, type Part } from '@/learning/keep'
import { useRecords } from '@/learning/records'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Confirm, Field } from '@/components/learning/parts'
import { damagedKeys, failed } from './data-words'
import s from './learning.module.css'
import d from './data.module.css'

type Target = Part | 'pictures' | 'tutor' | 'all'
const forgetTutor = async () => { const [{ useTutor }, { defaults, TUTOR }] = await Promise.all([import('@/learning/tutor/chat'), import('@/learning/tutor/settings')]); useTutor.getState().clear(); useTutor.getState().change(defaults); localStorage.removeItem(TUTOR); sessionStorage.removeItem(TUTOR) }
/** Apart from everything else, and at the end: what cannot be brought back without a copy. */
export function Delete({ pictures, look }: { pictures: number; look: () => void }) {
  const r = useRecords(), lab = useLab((x) => x.saves), kept = useSecurity(), marks = useStore((x) => x.bookmarks), seen = useStore((x) => x.history), data = useMemo(now, [r, lab, kept, marks, seen])
  const [target, setTarget] = useState<Target>(), [word, setWord] = useState(''), [last, setLast] = useState(false)
  useEffect(() => { if (target) void lastCopy().then((x) => setLast(!!x)) }, [target])
  const close = () => { setTarget(undefined); setWord('') }
  const go = async () => {
    try {
      if (target === 'pictures') { await clearPictures(); look(); toast('Pictures deleted') }
      else if (target === 'tutor') { await forgetTutor(); toast('The tutor forgot its settings') }
      else if (target === 'all') {
        const { remember } = await import('@/components/learning/question/run')
        const pictures = await clearPictures().then(() => true, () => false)
        await forgetTutor(); await dropCopy(); remember(); forget(); localStorage.removeItem('substrate-reminded'); sessionStorage.removeItem('substrate-draft'); damagedKeys()?.forEach((k) => localStorage.removeItem(k))
        const ok = put(nothing(now())); look(); close()
        toast(ok && pictures ? 'Everything is deleted' : ok ? 'Everything is deleted except the pictures. The browser gave no access to them' : 'The browser did not let the app write. Your data is still there')
      } else if (target) { const before = now(), back = () => { if (!put(before)) toast('That did not fit any more') }; if (put(without(before, target))) toast(`${parts[target].name} deleted`, { label: 'Undo', run: back }); else failed()() }
    } catch { failed()() }
  }
  const rows = (Object.keys(parts) as Part[]).map((id) => ({ id: id as Target, name: parts[id].name, what: parts[id].what, n: parts[id].count(data) }))
  const sure = target && target !== 'all' ? (target === 'pictures' ? { name: 'pictures', what: 'Pictures leave your notes and your portfolio. This cannot be undone.' } : target === 'tutor' ? { name: 'settings of the tutor', what: 'The key, the address, the chosen model and the conversation. You can enter them again.' } : { name: parts[target].name.toLowerCase(), what: `${parts[target].what} You can undo this for a few seconds.` }) : undefined
  return (
    <section className={d.danger} id="delete">
      <h2>Delete</h2>
      <p className={d.text}>Save a copy first if you are not certain.</p>
      <ul>
        {[...rows, { id: 'pictures' as Target, name: 'Pictures', what: 'All pictures of notes and projects.', n: pictures }].map((x) => <li key={x.id} className={s.row}><div><strong>{x.name}</strong><span>{x.what}</span></div>{x.n ? <Button aria-label={`Delete ${x.name.toLowerCase()}`} onClick={() => setTarget(x.id)}>Delete</Button> : <span>Nothing there</span>}</li>)}
        <li className={s.row}><div><strong>Settings of the tutor</strong><span>The provider, the key and the conversation.</span></div><Button aria-label="Delete the settings of the tutor" onClick={() => setTarget('tutor')}>Delete</Button></li>
        <li className={s.row}><div><strong>Everything</strong><span>All of the above, together with your preferences. The theme stays, and so do lessons saved for offline use.</span></div><Button aria-label="Delete everything" onClick={() => setTarget('all')}>Delete</Button></li>
      </ul>
      <Confirm title={`Delete ${sure?.name ?? ''}`} open={!!sure} action="Delete" onClose={close} onYes={go}><p>{sure?.what}</p>{last && <p className="muted small">The state from before the last opened copy is still kept, and may hold some of it. “Delete everything” removes that too.</p>}</Confirm>
      <EverythingDialog open={target === 'all'} word={word} onWord={setWord} onClose={close} onYes={go} />
    </section>
  )
}
function EverythingDialog({ open: on, word, onWord, onClose, onYes }: { open: boolean; word: string; onWord: (x: string) => void; onClose: () => void; onYes: () => void }) {
  const right = word.trim().toLowerCase() === 'delete'
  return <Dialog title="Delete everything" open={on} onClose={onClose}><form className={s.form} onSubmit={(e) => { e.preventDefault(); if (right) onYes() }}><p>Everything you made in this app leaves this browser, and cannot be brought back without a copy.</p><Field label="Type the word delete to go on" value={word} onChange={(e) => onWord(e.target.value)} autoComplete="off" autoCapitalize="none" /><div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary" disabled={!right}>Delete everything</Button></div></form></Dialog>
}
