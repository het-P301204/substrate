import { getTopic, type Topic } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore, type TopicStatus } from '@/lib/store'
import { readyNext } from '@/lib/topics'
import { TopicList } from '@/components/curriculum/TopicRow'
import { Empty } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import s from './library.module.css'

export function Component() {
  usePage('Topics', [{ label: 'Library', to: '/library' }, { label: 'Topics' }])
  const progress = useStore((state) => state.topics)
  const having = (status: TopicStatus) => Object.keys(progress).filter((id) => progress[id] === status).flatMap((id) => getTopic(id) ?? [])
  const group = (title: string, topics: Topic[]) => topics.length > 0 && <section><h2>{title}</h2><TopicList topics={topics} showDomain /></section>
  if (!Object.keys(progress).length)
    return <Empty title="No topics marked yet" action={<ButtonLink variant="primary" to="/explore?needs=none#topics">See where you can start</ButtonLink>}>Mark a topic as started or understood on its page, and it will be listed here with what it makes possible next.</Empty>
  return (
    <div className={s.topics}>
      {group('Started', having('started'))}
      {group('Ready to learn next', readyNext(progress).filter((t) => !progress[t.id]).slice(0, 6))}
      {group('Understood', having('done'))}
    </div>
  )
}
