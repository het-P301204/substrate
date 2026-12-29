import { useMemo } from 'react'
import { recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { usePage } from '@/lib/hooks'
import { Command } from './home/Command'
import { Descent, Features, Layers, Multitude, Onward, Spotlight, Universe, Workshops } from './home/Sections'

/** The command center: what waits first, then things to discover, then the whole. */
export function Component() {
  usePage('Substrate', [{ label: 'Home' }])
  const records = useRecords(), list = useMemo(() => recommend(records, 5), [records])
  return (
    <>
      <Command r={records} next={list[0]} />
      <Onward list={list.slice(1)} />
      <Spotlight />
      <Features />
      <Workshops />
      <Descent />
      <Multitude />
      <Universe />
      <Layers />
    </>
  )
}
