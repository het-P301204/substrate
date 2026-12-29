/** The fields of the threat model. */
import { Trash2 } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/controls'
import s from './threat-model.module.css'

export const Add = ({ label, hint, onAdd }: { label: string; hint: string; onAdd: (name: string) => void }) => <form className={s.add} onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget, name = String(new FormData(form).get('name')).trim(); if (name) { onAdd(name); form.reset() } }}><input name="name" aria-label={label} placeholder={hint} maxLength={200} /><Button type="submit">Add</Button></form>
export const Pick = ({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) => <label className={s.choose}>{label}<select value={value} onChange={(e) => onChange(e.target.value)}>{!options.some(([v]) => v === value) && <option value={value}>not named</option>}{options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
export const Remove = ({ name, onClick }: { name: string; onClick: () => void }) => <IconButton label={`Remove ${name}`} onClick={onClick}><Trash2 size={16} strokeWidth={1.75} /></IconButton>
