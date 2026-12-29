import { useEffect, useState } from 'react'
import { usePage } from '@/lib/hooks'
import { listPictures } from '@/learning/images'
import { Head } from '@/components/learning/parts'
import { Copies } from './DataCopies'
import { Delete } from './DataDelete'
import { Faults, Offline, Room, ToRead } from './DataParts'
import d from './data.module.css'

export function Component() {
  usePage('Your data', [{ label: 'My learning', to: '/learning' }, { label: 'Your data' }])
  const [pictures, setPictures] = useState(0), look = () => void listPictures().then((l) => setPictures(l.length), () => setPictures(0))
  useEffect(look, [])
  return (
    <>
      <Head title="Your data">Everything you do here stays in this browser, on this device. There is no account, and nobody else can see it. One thing can leave it: what you ask the tutor, and only after you have chosen a provider for it.</Head>
      <Copies pictures={pictures} look={look} />
      <div className={d.columns}>
        <ToRead />
        <div><Offline /><Room /></div>
      </div>
      <Faults />
      <Delete pictures={pictures} look={look} />
    </>
  )
}
