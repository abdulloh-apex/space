import { useEffect, useMemo, useRef, useState } from 'react'
import { why, type PhSpec } from '../content'
import { useScrollProgress } from '../lib/hooks'
import { rng } from '../lib/rng'
import Ph from './Ph'
import Odometer from './Odometer'

export default function Why() {
  return (
    <section className="why" id="why">
      <Statement />
      <Tunnel />
    </section>
  )
}

type Token = { w: string } | { img: PhSpec } | { count: number; unit: string }

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const [countOn, setCountOn] = useState(false)
  const tokens = useMemo<Token[]>(() => why.statement.flatMap((t): Token[] => (typeof t === 'string' ? t.split(' ').map((w) => ({ w })) : [t])), [])
  const countIndex = tokens.findIndex((t) => 'count' in t && t.count)

  useScrollProgress(ref, (p) => {
    const lit = Math.min(1, Math.max(0, (p - 0.12) / 0.42)) * tokens.length
    ref.current!.querySelectorAll<HTMLElement>('[data-t]').forEach((el, i) => {
      el.style.setProperty('--o', Math.min(1, Math.max(0, lit - i)))
    })
    if (lit > countIndex && !countOn) setCountOn(true)
  }, [countOn])

  return (
    <div className="why__statement wrap">
      <p className="why__text" ref={ref}>
        {tokens.map((t, i) =>
          'w' in t ? <span data-t key={i} className="w">{t.w} </span>
          : 'img' in t ? <span data-t key={i} className="w w--img"><Ph tone={t.img.tone} src={t.img.src} alt={t.img.label} className="why__chip" />{' '}</span>
          : <span data-t key={i} className="w w--count"><Odometer value={String(t.count).padStart(5, '0')} active={countOn} /> {t.unit} </span>
        )}
      </p>
    </div>
  )
}

// Pinned stage. Frames are born at the centre, out of nothing, and fly
// outwards toward the viewer, growing, then dissolve before any edge.
function Tunnel() {
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  // pictures start loading only when the tunnel is about a screen away
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '120% 0px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  const items = useMemo(() => {
    const r = rng(29)
    // the same frames twice, in the same order: a copy starts 10 slots later
    // (after the first has dissolved) and on the opposite side of the screen
    const base = why.photos.length
    const list = [...why.photos, ...why.photos]
    const n = list.length
    const angles = why.photos.map((_, i) => (i / base) * Math.PI * 2 * 2.618 + r() * 0.9)
    return list.map((ph, i) => {
      const th = angles[i % base] + (i >= base ? Math.PI + (r() - 0.5) * 0.6 : 0)
      return {
        ...ph,
        th,
        rad: 0.55 + r() * 0.55,                                  // × half viewport
        t0: (i / n) * 0.78 + r() * 0.04,
        rot: (r() - 0.5) * 10,
        w: 15 + r() * 10,                                        // vw
        ratio: r() > 0.5 ? '4/5' : '3/2',
      }
    })
  }, [])

  useScrollProgress(ref, (_, rect) => {
    const travel = rect.height - window.innerHeight
    const p = Math.min(1, Math.max(0, -rect.top / travel))
    const vw = window.innerWidth, vh = window.innerHeight
    stage.current!.style.setProperty('--k', Math.min(1, p / 0.1).toFixed(3))
    stage.current!.querySelectorAll<HTMLElement>('.tun__ph').forEach((el, i) => {
      const it = items[i]
      const q = (p - it.t0) / 0.32
      if (q <= 0 || q >= 1) { el.style.opacity = '0'; el.style.visibility = 'hidden'; return }
      const z = -3200 + q * 4000
      const x = Math.cos(it.th) * it.rad * vw * 0.5
      const y = Math.sin(it.th) * it.rad * vh * 0.5
      const fadeIn = Math.min(1, q / 0.25)
      const fadeOut = 1 - Math.min(1, Math.max(0, (q - 0.78) / 0.2))
      el.style.visibility = 'visible'
      el.style.opacity = (fadeIn * fadeIn * fadeOut).toFixed(3)
      el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotate(${it.rot}deg)`
      el.style.zIndex = String(Math.round(q * 100))
    })
  })

  return (
    <div className="tun" ref={ref}>
      <div className="tun__stage" ref={stage}>
        <div className="tun__space">
          {items.map((ph, i) => (
            <Ph key={i} tone={ph.tone} label={near ? ph.label : ''} src={near ? ph.src : undefined} alt={ph.label} className="tun__ph" style={{ width: `${ph.w}vw`, aspectRatio: ph.ratio }} />
          ))}
        </div>
        <p className="tun__text"><b>{why.scatterIntro}</b>{why.scatterBody}</p>
      </div>
    </div>
  )
}
