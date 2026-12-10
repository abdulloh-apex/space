import { useEffect, useRef, useState } from 'react'
import { brand, departures, skies } from '../content'
import { illumination } from '../lib/moon'
import { onFrame } from '../lib/ticker'
import Ph from './Ph'
import MoonIcon from './MoonIcon'

const site = (id: string) => skies.list.find((s) => s.id === id)!
const day = (d: Date) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(d)

export default function Departures() {
  const [hover, setHover] = useState(-1)
  const preview = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const sec = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const hoverRef = useRef(-1)
  const listRef = useRef<HTMLUListElement>(null)
  hoverRef.current = hover

  // preview pictures load only when the table gets close
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '100% 0px' })
    io.observe(sec.current!)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const move = (e: PointerEvent) => { pos.current.tx = e.clientX; pos.current.ty = e.clientY }
    window.addEventListener('pointermove', move)
    const off = onFrame(() => {
      // scrolled away with the cursor still: the list is no longer under it
      if (hoverRef.current >= 0 && listRef.current) {
        const b = listRef.current.getBoundingClientRect()
        if (pos.current.ty < b.top || pos.current.ty > b.bottom) setHover(-1)
      }
      if (hoverRef.current < 0 && Math.abs(pos.current.tx - pos.current.x) < 0.5) return
      const p = pos.current
      const dx = p.tx - p.x
      p.x += dx * 0.14; p.y += (p.ty - p.y) * 0.14
      if (preview.current) preview.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) rotate(${Math.max(-8, Math.min(8, dx * 0.08))}deg)`
    })
    return () => { off(); window.removeEventListener('pointermove', move) }
  }, [])

  return (
    <section className="deps" id="departures" ref={sec}>
      <div className="wrap">
        <div className="deps__head">
          <h2 className="display display--sm">{departures.title} <em>{departures.titleEm}</em></h2>
        </div>
      </div>
      <ul className="deps__list" ref={listRef} onPointerLeave={() => setHover(-1)}>
          <li className="deps__row deps__row--head" aria-hidden>
            <span>Dates</span><span>Sky</span><span>Moon</span><span>From</span><span />
          </li>
          {departures.rows.map((r, i) => {
            const s = site(r.site)
            const a = new Date(r.start + 'T00:00:00Z'), b = new Date(r.end + 'T00:00:00Z')
            const mid = new Date((a.getTime() + b.getTime()) / 2)
            return (
              <li key={i} className={`deps__row ${r.seats === 0 ? 'is-full' : ''} ${hover === i ? 'is-hover' : ''}`} onPointerEnter={() => setHover(i)}>
                <span className="deps__date">{day(a)} — {day(b)}</span>
                <span className="deps__site">{s.name}<small>{s.country}</small></span>
                <span className="deps__moon"><MoonIcon date={mid} size={26} /> {Math.round(illumination(mid) * 100)}%</span>
                <span className="deps__price">{r.price}</span>
                <a className="deps__go" href={`mailto:${brand.email}?subject=${encodeURIComponent(`${s.name} ${r.start}`)}`}>{r.seats ? 'Reserve' : 'Join list'} <span>→</span></a>
              </li>
            )
          })}
      </ul>
      <div className={`deps__preview ${hover >= 0 ? 'is-on' : ''}`} ref={preview} aria-hidden>
        {near && departures.rows.map((r, i) => {
          const s = site(r.site)
          return <Ph key={i} tone={s.ph.tone} label={s.ph.label} src={s.ph.src} className={hover === i ? 'is-on' : ''} />
        })}
      </div>
    </section>
  )
}
