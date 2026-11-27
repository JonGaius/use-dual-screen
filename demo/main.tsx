import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useDualScreen } from '../src'
import './demo.scss'

function App() {
  const { spanning, segments, hinge } = useDualScreen()
  return (
    <main className="split">
      <section>
        <h1>use-dual-screen</h1>
        <p>
          Open this page on a foldable or a Surface Duo and span it across both screens. On desktop: Chrome DevTools → device toolbar →
          a dual-screen device, or the "Device posture" panel.
        </p>
        <p className="state">spanning: {spanning}</p>
      </section>
      <section>
        <pre>{JSON.stringify({ segments, hinge }, null, 2)}</pre>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
