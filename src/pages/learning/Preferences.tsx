import type { ReactNode } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { paths as curriculumPaths } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore, type ThemeChoice } from '@/lib/store'
import { useNotifySwitch } from '@/learning/reminders'
import { defaults } from '@/learning/read'
import { useLearning } from '@/learning/store'
import { tracks } from '@/learning/tracks'
import type { Pace, UserPreferences } from '@/learning/types'
import { Expand, toast } from '@/components/ui/blocks'
import { Button, Segmented, Slider, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Field, Head, Section } from '@/components/learning/parts'
import s from './learning.module.css'
import own from './preferences.module.css'

const days = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [0, 'Sunday']] as const
const parts: [id: string, name: string, about: string][] = [
  ['next', 'What comes next', 'The recommended step, with its reason'], ['path', 'Current path', 'Where you are on the path that you follow'], ['revision', 'Revision', 'Cards that are due'], ['goals', 'Goals', 'What you set yourself'], ['project', 'Project in progress', 'The project that you began last'],
  ['milestones', 'Milestones', 'The next dates and stages'], ['activity', 'Recent activity', 'What you did last'], ['overview', 'Numbers', 'Totals over the whole time'], ['charts', 'This week', 'Recorded minutes, day by day'],
]
const paces: Record<Pace, string> = { gentle: 'Recommendations stay on the level that you know, and questions begin with the basics.', steady: 'Recommendations reach one level higher when everything before is done.', steep: 'Recommendations reach two levels higher, and questions begin harder. Prerequisites still come first.' }

const groups = [['looks', 'How it looks'], ['learn', 'How you learn'], ['revision', 'Revision'], ['time', 'Time and reminders'], ['today', 'Today page']] as const

const Line = ({ title, about, children }: { title: string; about: ReactNode; children: ReactNode }) => <div className={own.line}><div><h3>{title}</h3><p>{about}</p></div><div className={own.control}>{children}</div></div>

export function Component() {
  usePage('Preferences', [{ label: 'My learning', to: '/learning' }, { label: 'Preferences' }])
  const p = useLearning((x) => x.preferences), prefer = useLearning((x) => x.prefer), profile = useLearning((x) => x.profile), setProfile = useLearning((x) => x.setProfile)
  const { theme, setTheme, mode, setMode } = useStore(), { notify, permission, turn } = useNotifySwitch()
  const flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]), revision = (x: Partial<UserPreferences['revision']>) => prefer({ revision: { ...p.revision, ...x } })
  const reset = () => { const before = { p, theme, mode }; prefer(defaults); setTheme('dark'); setMode('simple'); toast('Back to the defaults', { label: 'Undo', run: () => { prefer(before.p); setTheme(before.theme); setMode(before.mode) } }) }
  const icon = (I: typeof Sun, name: string) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--s2)' }}><I size={16} strokeWidth={1.6} aria-hidden />{name}</span>
  const chosen = (list: { id: string; name: string }[]) => <div className={s.chips}>{list.map((t) => <button key={t.id} type="button" className={`${s.chip} ${own.chip}`} aria-pressed={p.paths.includes(t.id)} onClick={() => prefer({ paths: flip(p.paths, t.id) })}>{t.name}</button>)}</div>
  return (
    <>
      <Head title="Preferences" actions={<Button variant="quiet" onClick={reset}>Back to the defaults</Button>}>Nothing here is required. Every change works at once, and is kept in this browser.</Head>
      <div className={own.page}>
        <nav className={own.rail} aria-label="On this page"><ul>{groups.map(([id, name]) => <li key={id}><Go to={`#${id}`} replace viewTransition={false}>{name}</Go></li>)}</ul><p>Copies, exports, offline use and deletion are on the page <Go to="/learning/data" className="link">Your data</Go>. The tutor has its settings <Go to="/learning/tutor" className="link">on its own page</Go>.</p></nav>
        <div className={own.groups}>
      <Section title="How it looks" id="looks">
        <Line title="Theme" about="Follow the system, or decide for yourself."><Segmented<ThemeChoice> label="Theme" value={theme} onChange={setTheme} options={[{ value: 'dark', label: icon(Moon, 'Dark') }, { value: 'light', label: icon(Sun, 'Light') }, { value: 'system', label: icon(Monitor, 'System') }]} /></Line>
        <Line title="Text size" about="Everything grows with it, in addition to the zoom of the browser."><Segmented label="Text size" value={String(p.text)} onChange={(v) => prefer({ text: Number(v) as UserPreferences['text'] })} options={[{ value: '1', label: 'Normal' }, { value: '1.125', label: 'Larger' }, { value: '1.25', label: 'Largest' }]} /></Line>
        <Line title="Density" about="Compact takes space away between things, not from the text."><Segmented label="Density" value={p.density} onChange={(density) => prefer({ density })} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} /></Line>
        <Line title="Contrast" about="Stronger text and lines."><Segmented label="Contrast" value={p.contrast} onChange={(contrast) => prefer({ contrast })} options={[{ value: 'normal', label: 'Normal' }, { value: 'more', label: 'More' }]} /></Line>
        <Line title="Movement" about="With less movement, pages change at once and drawings stand still until you press Play."><Segmented label="Movement" value={p.motion} onChange={(motion) => prefer({ motion })} options={[{ value: 'system', label: 'As the system says' }, { value: 'less', label: 'Less' }]} /></Line>
      </Section>
      <Section title="How you learn" id="learn">
        <Line title="Lessons open as" about="You can change it in any lesson. The last choice stays."><Segmented label="Lessons open as" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} /></Line>
        <Line title="Difficulty" about={paces[p.difficulty]}><Segmented<Pace> label="Difficulty" value={p.difficulty} onChange={(difficulty) => prefer({ difficulty })} options={[{ value: 'gentle', label: 'Gentle' }, { value: 'steady', label: 'Steady' }, { value: 'steep', label: 'Steep' }]} /></Line>
        <Line title="Days for learning" about="The calendar suggests sessions on these days. None is a good answer too."><div className={s.chips} role="group" aria-label="Days for learning">{days.map(([n, name]) => <button key={n} type="button" className={`${s.chip} ${own.chip}`} aria-pressed={p.days.includes(n)} onClick={() => prefer({ days: flip(p.days, n as number) })}><span aria-hidden>{name.slice(0, 3)}</span><span className="sr-only">{name}</span></button>)}</div></Line>
        <Line title="Time on such a day" about="Used for suggestions in the calendar and for estimates."><Slider label="Minutes" value={p.minutes} min={5} max={240} step={5} show={(m) => `${m} min`} onChange={(minutes) => prefer({ minutes })} /></Line>
        <div className={own.block}>
          <h3>Paths you like</h3><p>They stand first on the page of paths.</p>
          {chosen(tracks)}
          <Expand title="Shorter paths of the curriculum">{chosen(curriculumPaths)}</Expand>
        </div>
        <p className="small"><Go to="/learning/goals" className="link">Set goals for a day, a week or a month</Go></p>
      </Section>
      <Section title="Revision" id="revision">
        <Line title="Most cards on one day" about="What is over the limit waits for the next day."><Slider label="Cards" value={Math.min(100, p.revision.most)} min={5} max={100} step={5} show={(n) => `${n} cards`} onChange={(most) => revision({ most })} /></Line>
        <Line title="Pauses between revisions" about="Longer pauses mean fewer cards a day, and a little more forgetting."><Slider label="Pauses" value={p.revision.pace} min={0.7} max={1.5} step={0.1} show={(n) => (n === 1 ? 'Normal' : n < 1 ? `${Math.round((1 - n) * 100)}% shorter` : `${Math.round((n - 1) * 100)}% longer`)} onChange={(x) => revision({ pace: Math.round(x * 10) / 10 })} /></Line>
        <Line title="Cards from lessons" about="Finishing a lesson adds its questions and words. You can remove any of them."><Switch label="Add them by themselves" checked={p.revision.auto} onChange={(auto) => revision({ auto })} /></Line>
      </Section>
      <Section title="Time and reminders" id="time">
        <Line title="Record time" about="Counts while a page is in front and you use it, and stops after two quiet minutes. Without it, goals and charts about time stay empty."><Switch label="Record my time" checked={p.time} onChange={(time) => prefer({ time })} /></Line>
        <Line title="Reminders" about={permission === 'unsupported' ? 'This browser cannot show notifications.' : permission === 'denied' ? 'This browser blocks notifications for this page. You can allow them in its settings for the site.' : 'They come only while the app is open in a tab, because there is no server that could send them.'}>
          {permission !== 'unsupported' && <><Switch label="Cards that are due, once a day" checked={notify.revision && permission === 'granted'} onChange={(on) => turn('revision', on)} />
          <Switch label="Planned sessions, ten minutes before" checked={notify.sessions && permission === 'granted'} onChange={(on) => turn('sessions', on)} /></>}
        </Line>
      </Section>
      <Section title="Today page" id="today">
        <div className={own.block}><p>Choose what the page “Today” shows. The parts stand here as they stand there.</p><ul className={own.map}>{parts.map(([id, name, about]) => <li key={id} data-part={id} data-on={!p.hidden.includes(id)}><Switch label={<span>{name}<small>{about}</small></span>} checked={!p.hidden.includes(id)} onChange={() => prefer({ hidden: flip(p.hidden, id) })} /></li>)}</ul></div>
        <div className={own.name}><Field label="Your name" hint="Only for the greeting on “Today”. Leave it empty if you like." value={profile.name} maxLength={80} autoComplete="off" onChange={(e) => setProfile({ name: e.target.value })} /></div>
      </Section>
        </div>
      </div>
    </>
  )
}
