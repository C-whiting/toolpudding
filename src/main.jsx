import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadTool } from './app/tools'
import { normalizePathname } from './app/metadata'
// Keep initial and JavaScript-disabled static pages styled before tool code loads.
import './tools/date-calculator/DateCalculator.css'
import './tools/spin-the-wheel/SpinWheel.css'
import './tools/name-generator/NameGenerator.css'

async function start() {
  const initialPath = normalizePathname(window.location.pathname)
  try {
    // Leave the complete static page visible while the current tool loads.
    const initialTool = await loadTool(initialPath)
    createRoot(document.getElementById('root')).render(<StrictMode><App initialPath={initialPath} initialTool={initialTool} /></StrictMode>)
  } catch {
    const notice = document.createElement('p')
    notice.setAttribute('role', 'alert')
    notice.textContent = 'The tool could not load. Check your connection and reload this page to try again.'
    document.getElementById('main')?.prepend(notice)
  }
}
start()
