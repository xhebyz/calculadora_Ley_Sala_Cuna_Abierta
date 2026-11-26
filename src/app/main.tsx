import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import 'katex/dist/katex.min.css'
import '../styles/index.css'
import { App } from './App'

try {
  document.documentElement.dataset.theme =
    localStorage.getItem('sca-theme') === 'light' ? 'light' : 'dark'
} catch {
  /* Dark is the default. */
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
if (window.location.hash) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document
        .getElementById(window.location.hash.slice(1).split('?')[0])
        ?.scrollIntoView({ behavior: 'instant' })
    }),
  )
}
