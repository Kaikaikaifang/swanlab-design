import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ToastProvider } from '@botiverse/raft-ui'

// Order matters: raft-ui (with Tailwind's preflight) first, then the design system's
// tokens — its compatibility aliases must win over raft-ui's own token values — then the
// components, the fonts and the site chrome.
import './styles/raft-ui.css'
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import '../../../design/tokens/foundation.css'
import '../../../design/tokens/theme-boring.css'
import '@swanlab/ui/styles'
import './styles/showcase.css'

import { App } from './app/App'
import { EmbedView } from './app/views'

const params = new URLSearchParams(window.location.search)
const embed = params.get('embed')

// `index.html?embed=<example>&mode=…` is the phone-width frame an example block opens:
// one composition, nothing else, so media queries see a phone.
if (embed) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ToastProvider>
        <EmbedView path={embed} mode={params.get('mode') === 'dark' ? 'dark' : 'light'} frame={params.get('frame') === 'phone' ? 'phone' : 'island'} />
      </ToastProvider>
    </StrictMode>,
  )
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ToastProvider>
        <HashRouter>
          <App />
        </HashRouter>
      </ToastProvider>
    </StrictMode>,
  )
}
