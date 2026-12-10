import { useEffect, useMemo, useRef, useState } from 'react'
import { notes } from '../content'
import { rng } from '../lib/rng'
import { onFrame } from '../lib/ticker'
import { getLenis } from '../lib/lenis'

// Scroll timeline inside the pinned layer, in viewport heights:
//   0 → ~1.15  accent floods out of The week, content rises
//   ROT0 → ROT0 + (n-1)·STEP  the wheel turns one card per STEP
export const ROT0 = 1.25
export const STEP = 0.32

function Sky({ seed }: { seed: number }) {
  const { pts, path } = useMemo(() => {
    const r = rng(seed * 97 + 5)
    const pts = Array.from({ length: 5 + Math.floor(r() * 3) }, () => ({ x: 14 + r() * 72, y: 14 + r() * 72, s: 1 + r() * 2.2 }))
    const sorted = [...pts].sort((a, b) => a.x - b.x)
    return { pts, path: sorted.slice(0, 4 + Math.floor(r() * 2)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') }
  }, [seed])
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <path d="M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100" className="sky__grid" />
      <circle cx="50" cy="50" r="38" className="sky__ring" />
      <polyline points={path} className="sky__line" />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.s} className="sky__star" />)}
    </svg>
  )
}

const cardSize = (vw: number, vh: number): number => vw < 760 ? Math.min(vw * 0.44, vh * 0.27) : clamp(Math.min(vw * 0.16, vh * 0.3), 140, 280)
const pad = (v: number) => String(v).padStart(2, '0')
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
// rests on every card for a while, then glides to the next one
const settle = (x: number) => { const i = Math.floor(x), f = clamp((x - i - 0.18) / 0.64, 0, 1); return i + f * f * (3 - 2 * f) }

interface Drag { x: number; y0: number; moved: boolean; id: number }

export default function Notes() {
  const n = notes.list.length
  const [i, setI] = useState(0)
  const ref = useRef<HTMLElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const flood = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const wheel = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const drag = useRef<Drag | null>(null)

  const yFor = (k: number) => {
    const top = ref.current!.getBoundingClientRect().top + window.scrollY
    return top + (ROT0 + k * STEP) * window.innerHeight
  }
  const goTo = (k: number, fast?: boolean) => {
    k = clamp(k, 0, n - 1)
    const l = getLenis()
    if (l) l.scrollTo(yFor(k), { duration: fast ? 0.7 : clamp(0.7 + Math.abs(k - i) * 0.12, 0.8, 1.6) })
    else window.scrollTo({ top: yFor(k), behavior: 'smooth' })
  }
  const go = (d: number) => goTo(i + d, true)

  useEffect(() => {
    let disp = 0, cur = 0, last = performance.now()
    return onFrame((now) => {
      if (!ref.current || !inner.current) return
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const vh = window.innerHeight, vw = window.innerWidth
      const box = ref.current.getBoundingClientRect()
      if (box.top > vh * 1.2 || box.bottom < -vh * 0.2) return
      const t = -box.top / vh

      // the accent opens from the centre of The week's last frame
      const g = clamp(t / 0.95, 0, 1)
      const r = clamp((t - 0.7) / 0.45, 0, 1)
      const shot = document.querySelector<HTMLElement>('.shot')
      const b = shot && shot.offsetParent ? shot.getBoundingClientRect() : null
      const x = b ? b.left + b.width / 2 : vw / 2
      const y = b ? b.top + b.height / 2 : vh / 2
      const R = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 2
      const e = g * g * (3 - 2 * g)
      flood.current!.style.clipPath = g >= 1 ? 'none' : `circle(${(e * R).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`
      inner.current.style.setProperty('--r', (r * r * (3 - 2 * r)).toFixed(3))
      pin.current!.style.pointerEvents = r > 0.5 ? 'auto' : 'none'

      // wheel
      const raw = clamp((t - ROT0) / STEP, 0, n - 1)
      const target = drag.current ? raw : settle(raw)
      const prev = disp
      disp += (target - disp) * (1 - Math.exp(-dt * 9))
      if (Math.abs(target - disp) < 1e-4) disp = target
      const vel = (disp - prev) / Math.max(dt, 1e-3)
      const near = Math.round(raw)
      if (near !== cur) { cur = near; setI(near) }

      const mobile = vw < 760
      const S = cardSize(vw, vh)
      const H = S * 1.22
      const gap = S * 1.32
      const Rw = Math.max(S * 4.2, vw * 0.75)
      const cy = vh * (mobile ? 0.68 : 0.635) + Rw
      const cx = vw / 2
      const bend = clamp(vel * 5, -8, 8)
      const enter = r * r * (3 - 2 * r)
      cards.current.forEach((el, k) => {
        if (!el) return
        const th = ((k - disp) * gap) / Rw + (1 - enter) * 0.35
        const px = cx + Math.sin(th) * Rw
        const py = cy - Math.cos(th) * Rw
        if (Math.abs(px - cx) > vw / 2 + S * 1.2 || Math.abs(th) > 1.4) { el.style.visibility = 'hidden'; return }
        const a = 1 - Math.min(1, Math.abs(k - disp))
        const s = 1 + a * 0.08
        el.style.visibility = 'visible'
        el.style.width = `${S.toFixed(1)}px`
        el.style.height = `${H.toFixed(1)}px`
        el.style.transform = `translate3d(${(px - S / 2).toFixed(1)}px, ${(py - H / 2).toFixed(1)}px, 0) rotate(${(th * 57.2958).toFixed(2)}deg) skewX(${(-bend).toFixed(2)}deg) scale(${s.toFixed(3)})`
        el.style.zIndex = String(100 - Math.round(Math.abs(k - disp) * 10))
        el.classList.toggle('is-on', k === near)
      })
    })
  }, [n])

  // drag the wheel sideways: it scrolls the page under the hood, so the
  // wheel, the scrollbar and the quote never disagree
  useEffect(() => {
    const el = wheel.current!
    const gapPx = () => {
      return cardSize(window.innerWidth, window.innerHeight) * 1.32
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      drag.current = { x: e.clientX, y0: window.scrollY, moved: false, id: e.pointerId }
    }
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      const dx = e.clientX - d.x
      if (!d.moved && Math.abs(dx) < 6) return
      if (!d.moved) { d.moved = true; el.setPointerCapture(e.pointerId); el.classList.add('is-drag') }
      const y = d.y0 - (dx / gapPx()) * STEP * window.innerHeight
      const l = getLenis()
      if (l) l.scrollTo(y, { immediate: true }); else window.scrollTo(0, y)
    }
    const up = (e: PointerEvent) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      drag.current = null
      el.classList.remove('is-drag')
      if (d.moved) {
        const t = (window.scrollY - (ref.current!.getBoundingClientRect().top + window.scrollY)) / window.innerHeight
        goTo(Math.round((t - ROT0) / STEP), true)
        const stop = (ev: Event) => { ev.stopPropagation(); ev.preventDefault() }
        el.addEventListener('click', stop, { capture: true, once: true })
        setTimeout(() => el.removeEventListener('click', stop, { capture: true }), 0)
      }
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = ref.current!.getBoundingClientRect()
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const q = notes.list[i]
  const nx = notes.list[Math.min(n - 1, i + 1)]
  return (
    <section className="notes" ref={ref} aria-label={notes.title}>
      <div className="notes__pin" ref={pin}>
        <div className="notes__flood" ref={flood} aria-hidden />
        <div className="notes__inner" ref={inner}>
          <p className="notes__ghost" aria-hidden>{notes.title}</p>

          <div className="notes__top wrap">
            <h2 className="notes__title">{notes.title}</h2>
            <p className="notes__cap">{notes.caption}</p>
          </div>

          <div className="notes__side notes__side--l">
            <span className="notes__big" key={`n${i}`} aria-hidden>{pad(i + 1)}</span>
            <span className="notes__small" aria-hidden>of {pad(n)}</span>
            <div className="notes__ctrl">
              <button onClick={() => go(-1)} aria-label="Previous note" disabled={i === 0}>←</button>
              <button onClick={() => go(1)} aria-label="Next note" disabled={i === n - 1}>→</button>
            </div>
            <p className="notes__hint">{notes.hint}</p>
            {i < n - 1 && <span className="notes__big notes__big--next" key={`nn${i}`} aria-hidden>{pad(i + 2)}</span>}
          </div>
          <div className="notes__side notes__side--r" aria-hidden>
            <span className="notes__big" key={`y${i}`}>{q.year}</span>
            <span className="notes__small" key={`s${i}`}>{q.site} · {q.month}</span>
            {i < n - 1 && <span className="notes__big notes__big--next" key={`ny${i}`}>{nx.year}</span>}
          </div>

          <blockquote className="notes__quote" key={i} aria-live="polite">
            <p>“{q.q}”</p>
            <cite>{q.who} <span>· {q.from}</span></cite>
          </blockquote>

          <div className="wheel" ref={wheel} role="tablist" aria-label="Notes">
            {notes.list.map((x, k) => (
              <button key={k} ref={(el) => { cards.current[k] = el }} role="tab" aria-selected={k === i}
                aria-label={`Note ${k + 1} from ${x.who}`} className="wcard" onClick={() => goTo(k)}>
                <span className="wcard__sky"><Sky seed={k + 1} /></span>
                <span className="wcard__foot"><b>No. {pad(k + 1)}</b><span>{x.who}</span></span>
              </button>
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}
