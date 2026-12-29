/** Puts the preferences on the page, as marks on <html> that the styles look for. */
import { useStore } from '@/lib/store'
import { useLearning } from './store'

function put() {
  const { density, contrast, motion, text } = useLearning.getState().preferences, page = document.documentElement
  Object.assign(page.dataset, { density, contrast, motion }); page.style.fontSize = text === 1 ? '' : `${text * 100}%`
}
const light = () => matchMedia('(prefers-color-scheme: light)').matches
const dress = () => { const { theme } = useStore.getState(); document.documentElement.dataset.theme = theme === 'system' ? (light() ? 'light' : 'dark') : theme }
/** Runs once, at the start. It listens to the store itself, so the marks are set before any drawing reads its colours again. */
export function startPreferences() {
  put(); dress(); useLearning.subscribe(put); useStore.subscribe(dress)
  // Paper is white, whatever the screen looks like.
  addEventListener('beforeprint', () => { document.documentElement.dataset.theme = 'light' }); addEventListener('afterprint', dress)
}
