import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/inter-tight/400.css'
import '@fontsource/inter-tight/400-italic.css'
import '@fontsource/inter-tight/500.css'
import '@fontsource/inter-tight/600.css'
import '@fontsource/inter-tight/700.css'
import '@fontsource/inter-tight/800.css'
import './index.css'
import App from './App.tsx'
import { SiteMotionProvider } from './utils/SiteMotion.tsx'

history.scrollRestoration = 'manual'
const navigationEntry = performance.getEntriesByType('navigation')[0] as
  | PerformanceNavigationTiming
  | undefined
if (navigationEntry?.type === 'reload') {
  sessionStorage.removeItem('portfolio-home-scroll-position')
  if (location.pathname !== '/') {
    history.replaceState(null, '', '/')
  } else if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search)
  }
}
window.scrollTo(0, 0)
if (navigationEntry?.type !== 'reload' && location.hash) {
  history.replaceState(null, '', location.pathname + location.search)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SiteMotionProvider>
        <App />
      </SiteMotionProvider>
    </BrowserRouter>
  </StrictMode>,
)
