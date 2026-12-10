import { useEffect, useState } from 'react'
import { reducedMotion } from '../lib/hooks'
import { CAPTURE } from '../lib/env'
import { intro } from '../lib/intro'

// Preloader over the hero's own black hole (drawn small and centred meanwhile):
// a thin progress bar and a percentage. Real readiness (fonts + window load)
// caps the bar at 90% until everything is in. At 100% the hole grows into the hero.
export default function Loader({ onDone }: { onDone?: () => void }) {
  const [pct, setPct] = useState(0)
  const [phase, setPhase] = useState('run') // run → out → gone

  useEffect(() => {
    const fast = reducedMotion()
    const total = fast ? 400 : CAPTURE ? 1300 : 1800
    let ready = false, id = 0, t0 = 0, shown = 0, finished = false
    const loaded = new Promise<void>((r) => (document.readyState === 'complete' ? r() : addEventListener('load', () => r(), { once: true })))
    Promise.all([document.fonts ? document.fonts.ready : null, loaded]).then(() => { ready = true })

    const finish = () => {
      if (finished) return
      finished = true
      setTimeout(() => {
        intro.done = true
        setPhase('out')
        // title and navigation come in once the hole has mostly grown
        setTimeout(() => onDone?.(), fast ? 0 : 950)
        setTimeout(() => setPhase('gone'), 900)
      }, fast ? 0 : 220)
    }
    const tick = () => {
      const tp = Math.min(1, (performance.now() - t0) / total)
      const eased = 1 - Math.pow(1 - tp, 2)
      const target = ready ? eased : Math.min(eased, 0.9)
      shown += (target - shown) * 0.25
      if (target >= 1 && 1 - shown < 0.004) shown = 1
      setPct(shown)
      if (shown >= 1) finish()
      else id = requestAnimationFrame(tick)
    }
    const begin = () => { t0 = performance.now(); id = requestAnimationFrame(tick) }
    if (CAPTURE) window.__go = begin
    else begin()
    return () => cancelAnimationFrame(id)
  }, [])

  if (phase === 'gone') return null
  return (
    <div className={`loader ${phase === 'out' ? 'is-out' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)}>
      <div className="loader__bottom">
        <span className="loader__pct">{Math.round(pct * 100)}%</span>
        <span className="loader__bar"><i style={{ transform: `scaleX(${pct})` }} /></span>
      </div>
    </div>
  )
}
