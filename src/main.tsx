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
import { NavigationHistoryProvider } from './utils/navigationHistory'
import { TransitionProvider } from './utils/TransitionProvider'

history.scrollRestoration = 'manual'
const navigationEntry = performance.getEntriesByType('navigation')[0] as
  | PerformanceNavigationTiming
  | undefined
if (navigationEntry?.type === 'reload') {
  sessionStorage.removeItem('portfolio-home-scroll-position')
  sessionStorage.removeItem('portfolio-navigation-history')
}
window.scrollTo(0, 0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SiteMotionProvider>
        <TransitionProvider>
          <NavigationHistoryProvider>
            <App />
          </NavigationHistoryProvider>
        </TransitionProvider>
      </SiteMotionProvider>
    </BrowserRouter>
  </StrictMode>,
)
