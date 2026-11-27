import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useDualScreen } from '../src'
import './demo.scss'

function App() {
  const { spanning, segments, hinge } = useDualScreen()
  return (
    <>
      <main className="split">
        <section className="pane">
          <p className="label">screen 1</p>
          <h1>use-dual-screen</h1>
          <p>
            Open this page on a foldable or a Surface Duo and span it across both screens. On desktop: Chrome DevTools → device toolbar → a
            dual-screen device, or the "Device posture" panel.
          </p>
          <p className="state">spanning: {spanning}</p>
        </section>
        <section className="pane">
          <p className="label">{segments.length === 2 ? 'screen 2' : 'same screen'}</p>
          <pre>{JSON.stringify({ segments, hinge }, null, 2)}</pre>
        </section>
      </main>
      {/* the hinge, drawn where the hook says it is */}
      {hinge && <div className="hinge" style={{ left: hinge.x, top: hinge.y, width: hinge.width || 2, height: hinge.height || 2 }} />}
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
