import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { domain, getTopic, levels, topicHref } from '@/content'
import { dayOf, hours, nameOf } from '@/learning/days'
import { bucket, buckets, byLevel, estimateAndRecord, improvement, minutesByDomain, retention, scores, total, type Bucket, type Period } from '@/learning/history'
import { domainProgress, subjectProgress, topicScores } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { reportList } from '@/learning/reports'
import { streak } from '@/learning/revision'
import type { Day } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { Columns, Parts, Shares, type Point } from '@/components/learning/charts'
import { Head, Section, Share, Stats } from '@/components/learning/parts'
import { Expand } from '@/components/ui/blocks'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './analytics.module.css'

const periods: { value: Period; label: string; words: string; first: string }[] = [
  { value: '4w', label: '4 weeks', words: 'the last four weeks', first: 'Day' }, { value: '12w', label: '12 weeks', words: 'the last twelve weeks', first: 'Week from' }, { value: '12m', label: '12 months', words: 'the last twelve months', first: 'Month' },
]
const short = { day: 'numeric', month: 'short' } as const, percent = (n: number) => `${Math.round(n * 100)}%`, some = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const naming: Record<Period, (b: Bucket) => Pick<Point, 'label' | 'name'>> = {
  '4w': (b) => ({ label: nameOf(b.from, short), name: nameOf(b.from, { weekday: 'long', ...short }) }),
  '12w': (b) => ({ label: nameOf(b.from, short), name: `${nameOf(b.from, short)} to ${nameOf(b.to, short)}` }),
  '12m': (b) => ({ label: nameOf(b.from, { month: 'short' }), name: nameOf(b.from, { month: 'long', year: 'numeric' }) }),
}

function Topics({ title, list, none }: { title: string; list: { topic: string; note: string }[]; none: string }) {
  return <div><h3 className={s.small}>{title}</h3>{list.length ? <ul className={l.rows}>{list.map((x) => { const t = getTopic(x.topic); return <li key={x.topic}>{t ? <Go to={topicHref(t)} className={l.row}><strong>{t.name}</strong><span>{x.note}</span></Go> : null}</li> })}</ul> : <p className="muted small">{none}</p>}</div>
}

export function Component() {
  usePage('Learning analytics', [{ label: 'My learning', to: '/learning' }, { label: 'Analytics' }])
  const r = useRecords(), [params, setParams] = useSearchParams(), now = periods.find((p) => p.value === params.get('period')) ?? periods[1], today = dayOf()
  const x = useMemo(() => {
    const list = buckets(r, now.value, today), from: Day = list[0].from, since = new Date(`${from}T00:00`).getTime(), whole = bucket(r, from, today), points = list.map((b) => ({ ...b, ...naming[now.value](b) }))
    const topics = topicScores(r, since).filter((t) => t.answers >= 3 && getTopic(t.topic)), spent = minutesByDomain(r, from, today)
    return { points, whole, together: total(list.map((b) => ({ ...b, day: b.from }))), lessons: estimateAndRecord(r, from, today), scores: scores(r).filter((a) => a.at >= since), weak: topics.filter((t) => t.score < 0.6).slice(0, 6), strong: topics.filter((t) => t.score >= 0.85).reverse().slice(0, 6), better: improvement(r).filter((t) => t.after - t.before >= 0.1).slice(0, 6), domains: domainProgress(r).map((d) => ({ ...d, spent: spent.get(d.id) ?? 0 })), other: spent.get('other') ?? 0, levels: byLevel(r), subjects: subjectProgress(r), retention: retention(r), row: streak(r.cards), revised: new Set(r.cards.flatMap((c) => c.history.map((h) => dayOf(h.at))).filter((d) => d >= from)).size }
  }, [r, now.value, today])
  const ownDone = r.portfolio.filter((p) => !p.project && p.status === 'done').length, w = x.whole, doing = w.practice, reading = w.theory, est = x.lessons.reduce((n, y) => n + y.estimated, 0), rec = x.lessons.reduce((n, y) => n + y.recorded, 0), later = w.recalled + w.forgotten, by = now.value === '4w' ? 'day' : now.value === '12w' ? 'week' : 'month', active = (p: Point) => (by === 'day' ? undefined : some(Number(p.days), 'active day'))

  return (
    <>
      <Head title="Learning analytics">What your records say about how you learn. Nothing here is a mark, and nothing leaves this browser.</Head>
      <div className={s.filter}><Segmented label="Period" value={now.value} options={periods.map((p) => ({ value: p.value, label: p.label }))} onChange={(period) => setParams({ period }, { replace: true, preventScrollReset: true })} /><span className="muted small">{nameOf(x.points[0].from, { ...short, year: 'numeric' })} to today</span></div>
      <Stats items={[{ name: 'Recorded time', value: hours(w.minutes) }, { name: 'Active days', value: w.days }, { name: 'Lessons finished', value: w.lessons }, { name: 'Experiments finished', value: w.experiments }, { name: 'Projects finished', value: w.projects, note: ownDone ? `${ownDone} of your own since you began` : undefined }, { name: 'Questions answered', value: w.questions }, { name: 'Cards revised', value: w.reviews }]} />

      <Section title="Recorded time">
        <div className={s.stack}>
          <Columns title={`Time for each ${by}`} say={`${hours(w.minutes)} in ${now.words}, on ${some(w.days, 'active day')}. Time counts only while a page is in front and somebody moves, types or scrolls.`} first={now.first} data={x.points} stacked minutes show={hours} note={active}
            series={[{ key: 'theory', name: 'Reading', color: 1 }, { key: 'practice', name: 'Doing', color: 2 }, { key: 'other', name: 'Everything else', color: 3 }]}
            empty={w.minutes < 1 && (r.preferences.time ? `No time was recorded in ${now.words}. It begins as soon as you spend a minute with a lesson or an experiment.` : <>Recording of time is switched off. You can switch it on in your <Go className="link" to="/learning/preferences">preferences</Go>.</>)} />
          {reading + doing >= 1 && <div className={s.stack} style={{ gap: 'var(--s3)' }}><h3 className={s.small}>Theory and practice</h3><p className="muted small">Reading is lessons, topics and visualizations. Doing is experiments, projects and assessments. Everything else is planning, notes, revision and the other pages.</p><Parts label="Recorded time" show={hours} items={[{ name: 'Reading', value: w.theory, color: 1 }, { name: 'Doing', value: w.practice, color: 2 }, { name: 'Everything else', value: w.other, color: 3 }]} /></div>}
        </div>
      </Section>

      <Section title="Finished lessons, experiments and projects">
        <div className={s.stack}>
          <Columns title={`Finished in each ${by}`} say={`${some(w.lessons, 'lesson')}, ${some(w.experiments, 'experiment')} and ${some(w.projects, 'project')} in ${now.words}.`} first={now.first} data={x.points} show={String} series={[{ key: 'lessons', name: 'Lessons', color: 1 }, { key: 'experiments', name: 'Experiments', color: 2 }, { key: 'projects', name: 'Projects', color: 3 }]} empty={w.lessons + w.experiments + w.projects === 0 && `Nothing was finished in ${now.words}.`} />
          {x.lessons.length > 0 && <div>
            <h3 className={s.small}>Estimated effort and recorded time</h3>
            <p className="muted small">The estimate comes from the lesson plan. The record is what this browser saw, on any day. They measure different things, so neither corrects the other: {hours(est)} estimated, {hours(rec)} recorded.</p>
            <Expand title={`The ${some(x.lessons.length, 'lesson')} one by one`}>
              <div className={s.scroll} tabIndex={0} role="group" aria-label="Estimated effort and recorded time, by lesson"><table className={s.table}><thead><tr><th scope="col">Lesson</th><th scope="col">Estimated</th><th scope="col">Recorded</th></tr></thead><tbody>{x.lessons.map((y) => <tr key={y.id}><th scope="row"><Go to={`/learn/${y.id}`} className="link">{y.title}</Go></th><td>{hours(y.estimated)}</td><td>{y.recorded ? hours(y.recorded) : 'Nothing'}</td></tr>)}</tbody></table></div>
            </Expand>
          </div>}
        </div>
      </Section>

      <Section title="Domains">
        <p className={`muted small ${s.lead}`}>Lessons finished since you began, with the mastered ones in mint, and the time recorded in {now.words}. Lessons that are not written yet are not counted.</p>
        <ul className={s.domains}>{x.domains.map((d) => <li key={d.id}>
          <Go to={`/explore/${d.id}`} className={s.domain}><Share name={domain(d.id).name} share={d.lessons} tone={domain(d.id).stratum} mastered={d.mastered} unit={d.lessons.total === 1 ? 'lesson' : 'lessons'} /></Go>
          <span>{d.spent >= 1 ? `${hours(d.spent)} recorded` : 'No time recorded'}{d.mastered ? `, ${d.mastered} mastered` : ''}</span>
        </li>)}</ul>
        <Expand title="Subject by subject"><ul className={s.domains}>{x.subjects.map((d) => <li key={d.id}><Go to={`/explore/${d.domain}?subject=${d.id}`} className={s.domain}><Share name={d.name} share={d.lessons} tone={domain(d.domain).stratum} mastered={d.mastered} unit={d.lessons.total === 1 ? 'lesson' : 'lessons'} /></Go><span>{domain(d.domain).name}, {d.experiments.done} of {d.experiments.total} experiments</span></li>)}</ul></Expand>
        {x.other >= 1 && <p className="muted small" style={{ marginTop: 'var(--s4)' }}>Another {hours(x.other)} belong to no domain: planning, notes, revision and overview pages.</p>}
      </Section>

      <Section title="From beginner to advanced">
        <p className={`muted small ${s.lead}`}>How much of each level you have finished, over everything that exists today. Mastered lessons are those that answers or cards showed again later.</p>
        <ol className={s.levels}>{x.levels.map((y) => <li key={y.level}><div><h3 className={s.small}>{levels[y.level].name}</h3><p className="muted small">{levels[y.level].meaning}</p></div><div><Share name="Lessons" share={y.lessons} mastered={y.mastered} /><p className="muted small">{y.mastered} mastered</p></div><Share name="Experiments" share={y.experiments} />{y.projects.total ? <Share name="Projects" share={y.projects} /> : <span className="muted small">No projects at this level</span>}</li>)}</ol>
      </Section>

      <Section title="Assessments">
        <div className={s.stack}>
          <Shares title="Right answers over time" first="Assessment" say="The second line leaves out answers that you marked as a guess. The distance between the lines is what luck added." data={x.scores.map((a) => ({ label: nameOf(dayOf(a.at), short), name: `${nameOf(dayOf(a.at), short)}, ${a.title}`, right: a.right, sure: a.sure, questions: a.questions }))} note={(p) => some(Number(p.questions), 'question')}
            series={[{ key: 'right', name: 'All right answers', color: 1 }, { key: 'sure', name: 'Without guesses', color: 2 }]} empty={x.scores.length === 0 && <>No assessment was finished in {now.words}. <Go className="link" to="/learning/assessments">Choose a topic to test</Go>.</>} />
          {x.scores.length > 0 && <div className={l.two}>
            <Topics title="Strong topics" list={x.strong.map((t) => ({ topic: t.topic, note: `${percent(t.score)} of ${t.answers}` }))} none="No topic with at least three answers and 85% right yet." />
            <Topics title="Topics that need another look" list={x.weak.map((t) => ({ topic: t.topic, note: `${percent(t.score)} of ${t.answers}` }))} none="No topic with at least three answers is below 60%." />
          </div>}
          {x.better.length > 0 && <Topics title="Improved" list={x.better.map((t) => ({ topic: t.topic, note: `from ${percent(t.before)} to ${percent(t.after)}` }))} none="" />}
          {x.scores.length > 0 && <p className="muted small">Shares count right answers without guesses, in {now.words}. Improvement compares the older half of all your answers with the newer half, from six answers on. A handful of answers can still mislead.</p>}
        </div>
      </Section>

      <Section title="Revision">
        <div className={s.stack}>
          <Columns title={`Reviews in each ${by}`} say={`${some(w.reviews, 'review')} on ${some(x.revised, 'day')}. A card counts once a day, by its first answer. The very first look at a card says nothing about memory and is counted apart.`} first={now.first} data={x.points} stacked show={String}
            series={[{ key: 'recalled', name: 'Recalled', color: 1 }, { key: 'forgotten', name: 'Not recalled', color: 2 }, { key: 'firstLooks', name: 'First looks', color: 3 }]} empty={w.reviews === 0 && (r.cards.length ? <>No card was revised in {now.words}. <Go className="link" to="/learning/revision">Open the revision center</Go>.</> : 'There are no revision cards yet. They appear when you finish a lesson, or when you keep a question or a word.')} />
          {r.cards.length > 0 && <Stats items={[
            { name: `Recalled in ${now.label}`, value: later >= 10 ? percent(w.recalled / later) : 'Too early', note: later >= 10 ? `${w.recalled} of ${later} answers after a day or more` : `${later} of the 10 answers that a share needs` },
            { name: 'Rough share of recalled cards', value: x.retention ? percent(x.retention.share) : 'Too early', note: x.retention ? `Over sixty days, from ${x.retention.total} answers graded by you. A rough guess, not a measurement.` : 'Shown from ten answers in sixty days on.' },
            { name: 'Days with a revision', value: x.revised, note: x.row > 1 ? `The last ${x.row} of them in a row. A pause costs nothing.` : 'Any day counts the same.' },
          ]} />}
        </div>
      </Section>

      <Section title="Reports" id="reports">
        <p className={`muted small ${s.lead}`}>Pages to read, print, or keep as a file.</p>
        <ul className={l.rows}>{reportList.map((y) => <li key={y.id}><Go to={`/learning/reports/${y.id}`} className={l.row}><div><strong>{y.name}</strong><span>{y.about}</span></div></Go></li>)}</ul>
      </Section>
    </>
  )
}
