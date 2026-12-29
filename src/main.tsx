import '@fontsource-variable/mona-sans/wdth.css'
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/glass.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { startPreferences } from './learning/apply'
import { startTabs } from './learning/tabs'
import { startDiagnostics } from './lib/diagnostics'
import { startOffline } from './offline/offline'
import { router } from './router'

startDiagnostics()
startPreferences()
startTabs()
startOffline()

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
