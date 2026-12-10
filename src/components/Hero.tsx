import { useRef } from 'react'
import { hero } from '../content'
import { useScrollProgress } from '../lib/hooks'
import BlackHole from './BlackHole'

// Pinned hero. Scroll flies the camera into the hottest point of the disk;
// the gas floods the screen and settles on the accent red of the next section.
export default function Hero({ ready }: { ready: boolean }) {
  const wrap = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const dive = useRef(0)

  useScrollProgress(wrap, (_, r) => {
    const travel = r.height - window.innerHeight
    const p = Math.min(1, Math.max(0, -r.top / travel))
    dive.current = p
    const flood = Math.min(1, Math.max(0, (p - 0.9) / 0.08))
    pin.current!.style.setProperty('--p', p.toFixed(4))
    pin.current!.style.setProperty('--flood', flood.toFixed(4))
  })

  return (
    <section className={`hero ${ready ? 'is-ready' : ''}`} id="top" ref={wrap}>
      <div className="hero__pin" ref={pin}>
        <BlackHole diveRef={dive} />
        <div className="hero__vignette" aria-hidden />
        <div className="hero__copy">
          <h1 className="hero__title">
            <span className="mask"><span>{hero.titleTop}</span></span>
            <span className="mask"><span>{hero.titleBottom}</span></span>
          </h1>
          <p className="hero__body">{hero.body}</p>
        </div>
        <span className="hero__scroll">{hero.scrollHint}<svg viewBox="0 -960 960 960" aria-hidden><path d="M480-160 240-400l56-56 144 144v-488h80v488l144-144 56 56-240 240Z" /></svg></span>
        <div className="hero__flood" aria-hidden />
      </div>
    </section>
  )
}
