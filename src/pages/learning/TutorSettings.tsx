import { useState } from 'react'
import { useTutor } from '@/learning/tutor/chat'
import { addressOf, DEFAULT_ADDRESS, DEFAULT_MODEL, isHere } from '@/learning/tutor/settings'
import type { ProviderId } from '@/learning/tutor/types'
import { Choice, Field } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, Segmented, Switch } from '@/components/ui/controls'
import l from './learning.module.css'
import s from './tutor.module.css'

export const who: { value: ProviderId; label: string }[] = [{ value: 'lessons', label: 'The lessons' }, { value: 'claude', label: 'Claude' }, { value: 'local', label: 'On this computer' }]
const whoAbout: Record<ProviderId, string> = {
  lessons: 'No AI and no connection. The tutor looks for the places in the lessons that fit your question and quotes them, each with a link. It asks questions from the lessons too.',
  claude: 'An AI model from Anthropic answers, with the lesson in front of it. You need an API key of your own, and Anthropic charges your account for each answer.',
  local: 'An AI model on your own computer answers, through a program such as Ollama or LM Studio that you have installed yourself. Small models make more mistakes than large ones.',
}

/** Who answers, and what it needs for that. */
export function Settings() {
  const { settings, models, checking, found, change, check } = useTutor(), list = models[settings.provider] ?? [], address = addressOf(settings.address)
  const [typed, type] = useState(settings.address), field = settings.provider === 'claude' ? 'claudeModel' : 'localModel', chosen = settings[field]
  const options = [...(chosen && !list.some((m) => m.id === chosen) ? [{ value: chosen, label: chosen === DEFAULT_MODEL ? 'Claude Opus 5.6' : chosen }] : []), ...list.map((m) => ({ value: m.id, label: m.name }))]
  const result = <p className={found && !found.ok ? l.error : 'small muted'} role="status">{checking ? 'Looking for models' : found?.text}</p>
  return (
    <div className={l.form}>
      <Segmented label="Who answers" value={settings.provider} options={who} onChange={(provider) => change({ provider })} />
      <p>{whoAbout[settings.provider]}</p>
      {settings.provider === 'claude' && <>
        <form className={l.form} onSubmit={(e) => { e.preventDefault(); void check() }}>
          <Field label="API key" type="password" autoComplete="off" spellCheck={false} maxLength={400} value={settings.key} onChange={(e) => change({ key: e.target.value.trim() })} hint={<>You make one in the <a className="link" href="https://platform.claude.com/" target="_blank" rel="noopener noreferrer">Claude Console</a>. Give it a spending limit there. It goes only to Anthropic, and never into an export of your data.</>} />
          <Switch label="Remember the key on this device" checked={settings.remember} onChange={(remember) => change({ remember })} />
          <p className="small muted">{settings.remember ? 'The key is written into the storage of this browser as plain text. Anybody who uses this browser profile can read it, and so can its extensions.' : 'The key is kept for this tab only. Reopening a closed tab can bring it back. “Remove the key” deletes it.'}</p>
          <div className={l.actions}><Button type="submit" disabled={!settings.key || checking}>Check the key</Button>{settings.key && <Button variant="quiet" onClick={() => { change({ key: '', remember: false }); toast('Key removed from this browser') }}>Remove the key</Button>}</div>
        </form>
        {result}
        <Choice label="Model" options={options} value={chosen} onValue={(v) => change({ claudeModel: v })} hint="After the key has been checked, this lists every model that is open to you. Newer models may need an account that lets Anthropic keep requests for 30 days, and Claude Opus 5.6 is one of them." />
      </>}
      {settings.provider === 'local' && <>
        <form className={l.form} onSubmit={(e) => { e.preventDefault(); if (addressOf(typed)) { change({ address: addressOf(typed)! }); void check() } }}>
          <Field label="Address of the server" type="url" value={typed} maxLength={300} onChange={(e) => { type(e.target.value); const a = addressOf(e.target.value); if (a) change({ address: a }) }} placeholder={DEFAULT_ADDRESS} error={typed && !addressOf(typed) ? 'An address begins with http:// or https://, and holds no password.' : undefined} hint="Ollama usually listens at http://localhost:11434/v1, LM Studio at http://localhost:1234/v1." />
          <div className={l.actions}><Button type="submit" disabled={!addressOf(typed) || checking}>Look for models</Button></div>
        </form>
        {address && !isHere(address) && <p className={s.warn}>This address is not on this computer. What you write leaves it{address.startsWith('http:') ? ', and without encryption' : ''}.</p>}
        {result}
        {options.length > 0 && <Choice label="Model" options={options} value={chosen || options[0].value} onValue={(v) => change({ localModel: v })} />}
        <p className="small muted">A browser asks the server for permission before a page may use it (this is called CORS). If nothing answers although the program runs, allow this page there: <code>OLLAMA_ORIGINS={location.origin}</code> for Ollama, or the switch in the server settings of LM Studio.</p>
      </>}
      {settings.provider !== 'lessons' && <>
        <Switch label="Let the model know what I have done" checked={settings.progress} onChange={(progress) => change({ progress })} />
        <p className="small muted">Titles of lessons you finished or began, weak topics and skill levels, and what you finished today or this week when you ask about that. Helpful for study plans. No name, no notes, no answers, and no titles that you wrote yourself.</p>
      </>}
    </div>
  )
}
